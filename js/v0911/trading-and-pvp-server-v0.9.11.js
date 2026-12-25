/**
 * Deaw School Fighter (นักสู้โรงเรียนเดียว) — v0.9.11
 * Module: trading-and-pvp-server-v0.9.11.js
 * Server-authoritative PvP bet escrow, PvP item snatch (default OFF),
 * marketplace, 2-phase trade, targeted sale, friend gifting (default OFF),
 * and idempotent TransactionJournal preventing double payouts or item duplication.
 */

export class TransactionJournal {
  constructor() {
    this.processedKeys = new Set();
    this.logs = [];
  }

  has(idempotencyKey) {
    return this.processedKeys.has(idempotencyKey);
  }

  record(idempotencyKey, entry) {
    if (this.processedKeys.has(idempotencyKey)) {
      return { ok: false, reason: 'DUPLICATE_TRANSACTION' };
    }
    this.processedKeys.add(idempotencyKey);
    const full = {
      txId: `tx_${this.logs.length + 1}_${Date.now()}`,
      idempotencyKey,
      timestamp: new Date().toISOString(),
      ...entry
    };
    this.logs.push(full);
    return { ok: true, tx: full };
  }
}

/**
 * 1v1 PvP bet formula (Master Prompt Sec. 12): 100 + |lvlA - lvlB| * 10, max 1000.
 */
export function computePvpBetAmount(levelA, levelB, minBet = 100, perLevelDiff = 10, maxBet = 1000) {
  const diff = Math.abs(Math.max(1, levelA) - Math.max(1, levelB));
  return Math.min(maxBet, minBet + diff * perLevelDiff);
}

export class PvpBetEscrow {
  constructor(journal = new TransactionJournal()) {
    this.journal = journal;
    this.matches = new Map();
  }

  createLobby({ matchId, participants, normalizeStats = false }) {
    if (!Array.isArray(participants) || participants.length < 2 || participants.length > 8) {
      return { ok: false, reason: 'INVALID_PLAYER_COUNT' };
    }
    const avgLevel = participants.reduce((s, p) => s + p.level, 0) / participants.length;
    const stakes = {};
    participants.forEach((p) => {
      stakes[p.accountId] = participants.length === 2
        ? computePvpBetAmount(participants[0].level, participants[1].level)
        : computePvpBetAmount(p.level, Math.round(avgLevel));
    });
    const match = {
      matchId,
      rosterVersion: 1,
      status: 'confirming',
      normalizeStats,
      participants: participants.map((p) => ({ ...p, stake: stakes[p.accountId], confirmedVersion: 0 })),
      escrowed: {}
    };
    this.matches.set(matchId, match);
    return { ok: true, match };
  }

  updateRoster(matchId, participants) {
    const m = this.matches.get(matchId);
    if (!m || m.status !== 'confirming') return { ok: false, reason: 'CANNOT_UPDATE_ROSTER' };
    const nextVersion = m.rosterVersion + 1;
    const res = this.createLobby({ matchId, participants, normalizeStats: m.normalizeStats });
    if (!res.ok) return res;
    res.match.rosterVersion = nextVersion; // invalidates all prior confirmations
    return { ok: true, reconfirmRequired: true, match: res.match };
  }

  confirmParticipant(matchId, accountId, rosterVersion, accountsById) {
    const m = this.matches.get(matchId);
    if (!m || m.status !== 'confirming') return { ok: false, reason: 'MATCH_NOT_CONFIRMING' };
    if (rosterVersion !== m.rosterVersion) return { ok: false, reason: 'STALE_ROSTER_VERSION' };
    const p = m.participants.find((x) => x.accountId === accountId);
    if (!p) return { ok: false, reason: 'NOT_IN_MATCH' };
    const acct = accountsById[accountId];
    if ((acct?.sharedInventory?.coins ?? 0) < p.stake) {
      return { ok: false, reason: 'INSUFFICIENT_COINS', required: p.stake };
    }
    p.confirmedVersion = rosterVersion;
    return { ok: true, allConfirmed: m.participants.every((x) => x.confirmedVersion === m.rosterVersion) };
  }

  lockEscrowAndStart(matchId, accountsById, idempotencyKey) {
    const m = this.matches.get(matchId);
    if (!m || m.status !== 'confirming') return { ok: false, reason: 'INVALID_STATE' };
    if (!m.participants.every((x) => x.confirmedVersion === m.rosterVersion)) {
      return { ok: false, reason: 'CONFIRMATIONS_INCOMPLETE' };
    }
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_START' };
    for (const p of m.participants) {
      if ((accountsById[p.accountId]?.sharedInventory?.coins ?? 0) < p.stake) {
        return { ok: false, reason: 'INSUFFICIENT_COINS', accountId: p.accountId };
      }
    }
    for (const p of m.participants) {
      accountsById[p.accountId].sharedInventory.coins -= p.stake;
      m.escrowed[p.accountId] = p.stake;
    }
    m.status = 'active';
    this.journal.record(idempotencyKey, { type: 'pvp_escrow_lock', matchId, escrowed: { ...m.escrowed } });
    return { ok: true, match: m };
  }

  settle(matchId, { winnerAccountIds = [], outcome = 'win', accountsById, idempotencyKey }) {
    const m = this.matches.get(matchId);
    if (!m || m.status !== 'active') return { ok: false, reason: 'MATCH_NOT_ACTIVE' };
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_SETTLEMENT' };

    const totalPot = Object.values(m.escrowed).reduce((s, v) => s + v, 0);
    const payouts = {};

    if (outcome === 'draw' || outcome === 'cancel' || winnerAccountIds.length === 0) {
      // Zero loss on draw or cancel
      for (const [accId, stake] of Object.entries(m.escrowed)) {
        accountsById[accId].sharedInventory.coins += stake;
        payouts[accId] = stake;
      }
    } else {
      const share = Math.floor(totalPot / winnerAccountIds.length);
      let remainder = totalPot - share * winnerAccountIds.length;
      for (const wId of winnerAccountIds) {
        const gain = share + (remainder > 0 ? 1 : 0);
        if (remainder > 0) remainder -= 1;
        accountsById[wId].sharedInventory.coins += gain;
        payouts[wId] = gain;
      }
    }

    m.status = 'settled';
    this.journal.record(idempotencyKey, { type: 'pvp_settle', matchId, outcome, totalPot, payouts });
    return { ok: true, outcome, totalPot, payouts };
  }
}

/**
 * Advanced economy modules — ALL gated behind Feature Flags (default OFF).
 */
export class AdvancedEconomyService {
  constructor(journal = new TransactionJournal(), config = {}) {
    this.journal = journal;
    this.marketFeePct = config.marketFeePct ?? 5;
    this.maxSnatchValue = config.maxSnatchValue ?? 5000;
    this.listings = new Map();
    this.trades = new Map();
  }

  listOnMarket({ featureFlags, seller, itemInstanceId, price, targetedBuyerId = null, idempotencyKey }) {
    const flag = targetedBuyerId ? 'targetedSale' : 'marketplace';
    if (!featureFlags[flag]) return { ok: false, reason: 'FEATURE_LOCKED', badgeText: 'รอเปิดใช้งาน' };
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_TX' };

    const item = seller.sharedInventory.items.find((i) => i.instanceId === itemInstanceId);
    if (!item) return { ok: false, reason: 'ITEM_NOT_OWNED' };
    if (item.locked) return { ok: false, reason: 'ITEM_LOCKED' };
    if (item.equippedByCharId) return { ok: false, reason: 'ITEM_CURRENTLY_EQUIPPED' };
    if (!Number.isInteger(price) || price <= 0) return { ok: false, reason: 'INVALID_PRICE' };

    const listingId = `mkt_${this.listings.size + 1}_${itemInstanceId}`;
    item.inEscrowListingId = listingId;
    const listing = { listingId, sellerId: seller.accountId, targetedBuyerId, itemInstanceId, price, status: 'open', createdAt: new Date().toISOString() };
    this.listings.set(listingId, listing);
    this.journal.record(idempotencyKey, { type: 'market_list', listing });
    return { ok: true, listing };
  }

  buyListing({ featureFlags, listingId, buyer, seller, idempotencyKey }) {
    const listing = this.listings.get(listingId);
    if (!listing || listing.status !== 'open') return { ok: false, reason: 'LISTING_UNAVAILABLE' };
    const flag = listing.targetedBuyerId ? 'targetedSale' : 'marketplace';
    if (!featureFlags[flag]) return { ok: false, reason: 'FEATURE_LOCKED', badgeText: 'รอเปิดใช้งาน' };
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_TX' };
    if (listing.targetedBuyerId && listing.targetedBuyerId !== buyer.accountId) {
      return { ok: false, reason: 'NOT_TARGETED_BUYER' };
    }
    if (buyer.accountId === seller.accountId) return { ok: false, reason: 'SELF_PURCHASE_BLOCKED' };
    if ((buyer.sharedInventory.coins ?? 0) < listing.price) return { ok: false, reason: 'INSUFFICIENT_COINS' };

    const idx = seller.sharedInventory.items.findIndex((i) => i.instanceId === listing.itemInstanceId);
    if (idx === -1) return { ok: false, reason: 'ITEM_MISSING_FROM_SELLER' };
    const item = seller.sharedInventory.items[idx];
    if (item.locked) return { ok: false, reason: 'ITEM_LOCKED' };

    const fee = Math.floor((listing.price * this.marketFeePct) / 100);
    const sellerReceives = listing.price - fee;

    // Atomic swap
    seller.sharedInventory.items.splice(idx, 1);
    delete item.inEscrowListingId;
    buyer.sharedInventory.coins -= listing.price;
    seller.sharedInventory.coins += sellerReceives;
    buyer.sharedInventory.items.push(item);
    listing.status = 'sold';

    this.journal.record(idempotencyKey, { type: 'market_buy', listingId, buyerId: buyer.accountId, sellerId: seller.accountId, price: listing.price, fee, sellerReceives, itemInstanceId: item.instanceId });
    return { ok: true, price: listing.price, fee, sellerReceives, transferredItemId: item.instanceId };
  }

  directTransfer({ featureFlags, sender, recipient, coins = 0, itemInstanceId = null, idempotencyKey }) {
    if (!featureFlags.directTransfer) return { ok: false, reason: 'FEATURE_LOCKED', badgeText: 'รอเปิดใช้งาน' };
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_TX' };
    if (sender.accountId === recipient.accountId) return { ok: false, reason: 'SELF_TRANSFER_BLOCKED' };
    if (coins < 0 || (sender.sharedInventory.coins ?? 0) < coins) return { ok: false, reason: 'INSUFFICIENT_COINS' };

    let movedItem = null;
    if (itemInstanceId) {
      const idx = sender.sharedInventory.items.findIndex((i) => i.instanceId === itemInstanceId);
      if (idx === -1) return { ok: false, reason: 'ITEM_NOT_OWNED' };
      const candidate = sender.sharedInventory.items[idx];
      if (candidate.locked || candidate.equippedByCharId || candidate.inEscrowListingId) {
        return { ok: false, reason: 'ITEM_PROTECTED_OR_IN_USE' };
      }
      movedItem = sender.sharedInventory.items.splice(idx, 1)[0];
      recipient.sharedInventory.items.push(movedItem);
    }
    if (coins > 0) {
      sender.sharedInventory.coins -= coins;
      recipient.sharedInventory.coins += coins;
    }
    this.journal.record(idempotencyKey, { type: 'direct_transfer', from: sender.accountId, to: recipient.accountId, coins, itemInstanceId: movedItem?.instanceId ?? null });
    return { ok: true, coinsMoved: coins, itemMoved: movedItem?.instanceId ?? null };
  }

  cancelListing({ featureFlags, listingId, requesterAccountId, seller, idempotencyKey }) {
    const listing = this.listings.get(listingId);
    if (!listing || listing.status !== 'open') return { ok: false, reason: 'LISTING_UNAVAILABLE' };
    if (listing.sellerId !== requesterAccountId) return { ok: false, reason: 'NOT_LISTING_OWNER' };
    const flag = listing.targetedBuyerId ? 'targetedSale' : 'marketplace';
    if (!featureFlags[flag] && requesterAccountId !== listing.sellerId) {
      return { ok: false, reason: 'FEATURE_LOCKED', badgeText: 'รอเปิดใช้งาน' };
    }
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_TX' };

    const item = seller.sharedInventory.items.find((i) => i.instanceId === listing.itemInstanceId);
    if (item && item.inEscrowListingId === listingId) {
      delete item.inEscrowListingId;
    }
    listing.status = 'cancelled';
    this.journal.record(idempotencyKey, { type: 'market_cancel', listingId, sellerId: listing.sellerId, itemInstanceId: listing.itemInstanceId });
    return { ok: true, listingId, returnedItemId: listing.itemInstanceId };
  }

  proposeTrade({ featureFlags, accountA, accountB, offerA = {}, offerB = {}, expiresInMs = 120_000, nowMs = Date.now(), idempotencyKey }) {
    if (!featureFlags.playerTrade) return { ok: false, reason: 'FEATURE_LOCKED', badgeText: 'รอเปิดใช้งาน' };
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_TX' };
    if (accountA.accountId === accountB.accountId) return { ok: false, reason: 'SELF_TRADE_BLOCKED' };

    const itemsA = [...new Set(offerA.itemInstanceIds ?? [])];
    const itemsB = [...new Set(offerB.itemInstanceIds ?? [])];
    const coinsA = Math.max(0, offerA.coins ?? 0);
    const coinsB = Math.max(0, offerB.coins ?? 0);

    const validateSide = (acct, itemIds, coins) => {
      if ((acct.sharedInventory.coins ?? 0) < coins) return 'INSUFFICIENT_COINS';
      for (const id of itemIds) {
        const it = acct.sharedInventory.items.find((x) => x.instanceId === id);
        if (!it) return 'ITEM_NOT_OWNED';
        if (it.locked || it.equippedByCharId || it.inEscrowListingId || it.inTradeId) return 'ITEM_PROTECTED_OR_IN_USE';
      }
      return null;
    };

    const errA = validateSide(accountA, itemsA, coinsA);
    if (errA) return { ok: false, reason: `SIDE_A_${errA}` };
    const errB = validateSide(accountB, itemsB, coinsB);
    if (errB) return { ok: false, reason: `SIDE_B_${errB}` };

    const tradeId = `trd_${this.trades.size + 1}_${nowMs}`;
    itemsA.forEach((id) => { accountA.sharedInventory.items.find((x) => x.instanceId === id).inTradeId = tradeId; });
    itemsB.forEach((id) => { accountB.sharedInventory.items.find((x) => x.instanceId === id).inTradeId = tradeId; });

    const trade = {
      tradeId,
      accountAId: accountA.accountId,
      accountBId: accountB.accountId,
      offerA: { coins: coinsA, itemInstanceIds: itemsA },
      offerB: { coins: coinsB, itemInstanceIds: itemsB },
      acceptedBy: new Set(),
      status: 'open',
      expiresAtMs: nowMs + expiresInMs
    };
    this.trades.set(tradeId, trade);
    this.journal.record(idempotencyKey, { type: 'trade_propose', tradeId, accountAId: trade.accountAId, accountBId: trade.accountBId });
    return { ok: true, tradeId, expiresAtMs: trade.expiresAtMs };
  }

  acceptTrade({ featureFlags, tradeId, actorAccountId, accountA, accountB, nowMs = Date.now(), idempotencyKey }) {
    if (!featureFlags.playerTrade) return { ok: false, reason: 'FEATURE_LOCKED', badgeText: 'รอเปิดใช้งาน' };
    const trade = this.trades.get(tradeId);
    if (!trade || trade.status !== 'open') return { ok: false, reason: 'TRADE_UNAVAILABLE' };
    if (nowMs > trade.expiresAtMs) {
      return this.cancelTrade({ tradeId, accountA, accountB, reason: 'EXPIRED', idempotencyKey: `${idempotencyKey}_exp` });
    }
    if (actorAccountId !== trade.accountAId && actorAccountId !== trade.accountBId) {
      return { ok: false, reason: 'NOT_TRADE_PARTICIPANT' };
    }
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_TX' };

    trade.acceptedBy.add(actorAccountId);
    if (trade.acceptedBy.size < 2) {
      return { ok: true, completed: false, acceptedCount: trade.acceptedBy.size };
    }

    // Re-check balances & ownership right before atomic swap
    if ((accountA.sharedInventory.coins ?? 0) < trade.offerA.coins || (accountB.sharedInventory.coins ?? 0) < trade.offerB.coins) {
      return { ok: false, reason: 'BALANCE_CHANGED_BEFORE_COMMIT' };
    }
    const pullItems = (acct, ids) => ids.map((id) => {
      const idx = acct.sharedInventory.items.findIndex((x) => x.instanceId === id && x.inTradeId === tradeId && !x.locked);
      if (idx === -1) throw new Error(`ITEM_MISSING_OR_LOCKED:${id}`);
      return acct.sharedInventory.items.splice(idx, 1)[0];
    });

    let movedA = [];
    let movedB = [];
    try {
      movedA = pullItems(accountA, trade.offerA.itemInstanceIds);
      movedB = pullItems(accountB, trade.offerB.itemInstanceIds);
    } catch (e) {
      // Restore partial pulls
      movedA.forEach((it) => accountA.sharedInventory.items.push(it));
      movedB.forEach((it) => accountB.sharedInventory.items.push(it));
      return { ok: false, reason: e.message };
    }

    movedA.forEach((it) => { delete it.inTradeId; accountB.sharedInventory.items.push(it); });
    movedB.forEach((it) => { delete it.inTradeId; accountA.sharedInventory.items.push(it); });
    accountA.sharedInventory.coins = accountA.sharedInventory.coins - trade.offerA.coins + trade.offerB.coins;
    accountB.sharedInventory.coins = accountB.sharedInventory.coins - trade.offerB.coins + trade.offerA.coins;
    trade.status = 'completed';

    this.journal.record(idempotencyKey, {
      type: 'trade_complete',
      tradeId,
      offerA: trade.offerA,
      offerB: trade.offerB
    });
    return { ok: true, completed: true, tradeId };
  }

  cancelTrade({ tradeId, accountA, accountB, reason = 'CANCELLED', idempotencyKey }) {
    const trade = this.trades.get(tradeId);
    if (!trade || trade.status !== 'open') return { ok: false, reason: 'TRADE_UNAVAILABLE' };
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_TX' };

    const release = (acct, ids) => {
      ids.forEach((id) => {
        const it = acct.sharedInventory.items.find((x) => x.instanceId === id && x.inTradeId === tradeId);
        if (it) delete it.inTradeId;
      });
    };
    release(accountA, trade.offerA.itemInstanceIds);
    release(accountB, trade.offerB.itemInstanceIds);
    trade.status = reason === 'EXPIRED' ? 'expired' : 'cancelled';
    this.journal.record(idempotencyKey, { type: 'trade_cancel', tradeId, reason });
    return { ok: true, tradeId, status: trade.status };
  }

  executePvpItemSnatch({ featureFlags, winner, loser, wagerItemInstanceId, consentedAccountIds = [], idempotencyKey }) {
    if (!featureFlags.pvpItemSnatch) return { ok: false, reason: 'FEATURE_LOCKED', badgeText: 'รอเปิดใช้งาน' };
    if (this.journal.has(idempotencyKey)) return { ok: false, reason: 'DUPLICATE_TX' };
    if (!consentedAccountIds.includes(winner.accountId) || !consentedAccountIds.includes(loser.accountId)) {
      return { ok: false, reason: 'EXPLICIT_CONSENT_REQUIRED' };
    }
    const idx = loser.sharedInventory.items.findIndex((i) => i.instanceId === wagerItemInstanceId);
    if (idx === -1) return { ok: false, reason: 'ITEM_NOT_OWNED' };
    const item = loser.sharedInventory.items[idx];
    if (item.locked) return { ok: false, reason: 'LOCKED_ITEM_EXEMPT_FROM_SNATCH' };
    if ((item.basePrice ?? 0) > this.maxSnatchValue) {
      return { ok: false, reason: 'EXCEEDS_SNATCH_VALUE_CAP', maxSnatchValue: this.maxSnatchValue };
    }
    loser.sharedInventory.items.splice(idx, 1);
    winner.sharedInventory.items.push(item);
    this.journal.record(idempotencyKey, { type: 'pvp_item_snatch', winnerId: winner.accountId, loserId: loser.accountId, itemInstanceId: item.instanceId });
    return { ok: true, snatchedItemId: item.instanceId };
  }
}
