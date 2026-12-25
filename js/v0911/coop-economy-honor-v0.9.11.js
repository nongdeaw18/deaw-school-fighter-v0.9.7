/**
 * Deaw School Fighter (นักสู้โรงเรียนเดียว) — v0.9.11
 * Module: coop-economy-honor-v0.9.11.js
 * School cooperative (สหกรณ์) catalog including 13 new v0.9.10-v0.9.11 items,
 * locked gold armor showcase, 6 elemental stones + 4 special locked weapon elements,
 * Honor Point (แต้มเกียรติยศ) ledger, +0..+10 upgrade & resale tables,
 * arbitrage guard, 6 pets, and EXP books Lv.1-3 with Lv.99 waste guard.
 */

import { MAX_LEVEL, MAX_UPGRADE_LEVEL } from './classes-and-weapons-v0.9.11.js';

export const RARITY_ORDER = Object.freeze(['white', 'green', 'red', 'gold']);

export const UPGRADE_SUCCESS_RATES_PCT = Object.freeze([
  // index 0 = +0 -> +1, ..., index 9 = +9 -> +10
  100, 100, 100, 90, 80, 70, 60, 45, 30, 15
]);

export const UPGRADE_FEE_RATIO = Object.freeze([
  // fee as % of base price per attempt (ensures +3 resale = 100% base price, never profitable loop)
  0.10, 0.15, 0.20, 0.30, 0.40, 0.55, 0.70, 0.90, 1.15, 1.50
]);

export const RESALE_REFUND_PCT_BY_PLUS = Object.freeze([
  // index 0 (+0) .. index 10 (+10)
  50, 65, 80, 100, 115, 135, 160, 190, 225, 270, 330
]);

export const ELEMENTS_CORE_4 = Object.freeze(['fire', 'wind', 'earth', 'water']);
export const ELEMENTS_LOCKED_SPECIAL = Object.freeze(['light', 'dark', 'ice', 'lightning']);

/**
 * 6 Elemental Stones (4 core unlocked, Light/Dark locked behind featureFlag).
 * Gold rarity stones cannot be purchased with regular coins — Honor Points only.
 */
export const ELEMENTAL_STONES = Object.freeze([
  { id: 'stone_fire', element: 'fire', nameTh: 'หินธาตุไฟ', unlockedByDefault: true, pricesByRarity: { white: 150, green: 350, red: 900, gold: null }, goldHonorCost: 500, iconKey: 'pending:stone_fire' },
  { id: 'stone_wind', element: 'wind', nameTh: 'หินธาตุลม', unlockedByDefault: true, pricesByRarity: { white: 150, green: 350, red: 900, gold: null }, goldHonorCost: 500, iconKey: 'pending:stone_wind' },
  { id: 'stone_earth', element: 'earth', nameTh: 'หินธาตุดิน', unlockedByDefault: true, pricesByRarity: { white: 150, green: 350, red: 900, gold: null }, goldHonorCost: 500, iconKey: 'pending:stone_earth' },
  { id: 'stone_water', element: 'water', nameTh: 'หินธาตุน้ำ', unlockedByDefault: true, pricesByRarity: { white: 150, green: 350, red: 900, gold: null }, goldHonorCost: 500, iconKey: 'pending:stone_water' },
  { id: 'stone_light', element: 'light', nameTh: 'หินธาตุแสง', unlockedByDefault: false, featureFlag: 'lightDarkElementalStones', pricesByRarity: { white: 250, green: 550, red: 1400, gold: null }, goldHonorCost: 500, iconKey: 'pending:stone_light' },
  { id: 'stone_dark', element: 'dark', nameTh: 'หินธาตุความมืด', unlockedByDefault: false, featureFlag: 'lightDarkElementalStones', pricesByRarity: { white: 250, green: 550, red: 1400, gold: null }, goldHonorCost: 500, iconKey: 'pending:stone_dark' }
]);

/**
 * Showcase-only gold armor item (Master Prompt Sec. 09: show in coop, do not allow purchase until ordered open).
 */
export const GOLD_SHOWCASE_ITEM = Object.freeze({
  id: 'armor_master_legend',
  nameTh: 'เสื้อเกราะตำนานมาสเตอร์',
  category: 'armor',
  rarity: 'gold',
  basePrice: 99999,
  featureFlag: 'goldMasterArmorSale',
  stats: { def: 120, hp: 900, allElemResistPct: 18 },
  iconKey: 'pending:armor_master_legend'
});

/**
 * 13 New Cooperative Items (v0.9.10-v0.9.11):
 * Split across: permanent cooperative stat items, temporary cooperative buffs, throwables, and collectibles.
 * NOTE: All 13 cooperative items finalized and confirmed by owner in v0.9.11.
 */
export const COOP_NEW_13_ITEMS = Object.freeze([
  // Throwables (4 confirmed examples)
  { id: 'coop_chalk', group: 'throwable', nameTh: 'ชอล์กโรงเรียน', rarity: 'white', price: 35, stackable: true, maxStack: 99, effect: { type: 'throw_blind', dmg: 24, blindMs: 1200 }, assumption: false, gripView: 'side', iconKey: 'pending:ico_coop_chalk' },
  { id: 'coop_water_balloon', group: 'throwable', nameTh: 'ลูกโป่งน้ำ', rarity: 'white', price: 45, stackable: true, maxStack: 99, effect: { type: 'throw_wet_slow', dmg: 30, element: 'water', slowPct: 25, durationMs: 2500 }, assumption: false, gripView: 'side', iconKey: 'pending:ico_coop_water_balloon' },
  { id: 'coop_powder_bag', group: 'throwable', nameTh: 'ถุงแป้งฝุ่น', rarity: 'green', price: 65, stackable: true, maxStack: 99, effect: { type: 'throw_aoe_blind', dmg: 20, radiusPx: 95, blindMs: 1800 }, assumption: false, gripView: 'side', iconKey: 'pending:ico_coop_powder_bag' },
  { id: 'coop_spray_can', group: 'throwable', nameTh: 'สเปรย์ก่อกวน', rarity: 'green', price: 85, stackable: true, maxStack: 50, effect: { type: 'throw_poison_cone', dmg: 28, poisonDps: 10, durationMs: 3000 }, assumption: false, gripView: 'side', iconKey: 'pending:ico_coop_spray_can' },

  // Temporary cooperative stat items (2 confirmed + 2 assumption slots)
  { id: 'coop_soda', group: 'temp_stat', nameTh: 'น้ำอัดลมสหกรณ์', rarity: 'white', price: 55, stackable: true, maxStack: 50, effect: { type: 'temp_buff', spdPct: 12, atkPct: 6, durationMs: 30000 }, assumption: false, gripView: 'side', iconKey: 'pending:ico_coop_soda' },
  { id: 'coop_ice_bar', group: 'temp_stat', nameTh: 'ไอศกรีมแท่ง', rarity: 'white', price: 50, stackable: true, maxStack: 50, effect: { type: 'temp_buff', mpRegenPct: 20, healHpPct: 12, durationMs: 25000 }, assumption: false, gripView: 'side', iconKey: 'pending:ico_coop_ice_bar' },
  { id: 'coop_hp_milk', group: 'temp_stat', nameTh: 'นมกล่องสหกรณ์ (HP Milk)', rarity: 'white', price: 40, stackable: true, maxStack: 99, effect: { type: 'heal_hp', healHp: 140 }, assumption: false, sourceNote: 'Drive coop record', gripView: 'side', iconKey: 'pending:ico_coop_hp_milk' },
  { id: 'coop_energy_drink', group: 'temp_stat', nameTh: 'เครื่องดื่มเพิ่มพลัง (Buff Drink)', rarity: 'green', price: 90, stackable: true, maxStack: 50, effect: { type: 'temp_buff', atkPct: 15, defPct: 10, durationMs: 35000 }, assumption: false, sourceNote: 'Drive coop record', gripView: 'side', iconKey: 'pending:ico_coop_energy_drink' },

  // Permanent cooperative stat / collectible items (2 confirmed + 3 assumption slots)
  { id: 'coop_school_mug', group: 'perm_stat', nameTh: 'แก้วสหกรณ์โรงเรียน', rarity: 'green', price: 420, stackable: false, uniquePerCharBonusCap: 1, effect: { type: 'perm_stat', hp: 25, mp: 10 }, assumption: false, gripView: 'side', iconKey: 'pending:ico_coop_school_mug' },
  { id: 'coop_school_emblem', group: 'perm_stat', nameTh: 'ตราโรงเรียน (ไม่ใช้ตราหลวง)', rarity: 'red', price: 1100, stackable: false, uniquePerCharBonusCap: 1, effect: { type: 'perm_stat', atk: 6, def: 6, honorBonusPct: 5 }, assumption: false, gripView: 'side', iconKey: 'pending:ico_coop_school_emblem' },
  { id: 'coop_whistle', group: 'perm_stat', nameTh: 'นกหวีดสารวัตรนักเรียน', rarity: 'green', price: 480, stackable: false, uniquePerCharBonusCap: 1, effect: { type: 'perm_stat', spdPct: 3, crit: 0.02 }, assumption: false, sourceNote: 'Drive coop record', gripView: 'side', iconKey: 'pending:ico_coop_whistle' },
  { id: 'coop_iron_pencil_case', group: 'perm_stat', nameTh: 'กล่องดินสอเหล็ก', rarity: 'white', price: 280, stackable: false, uniquePerCharBonusCap: 1, effect: { type: 'perm_stat', def: 5 }, assumption: false, sourceNote: 'Drive coop record', gripView: 'side', iconKey: 'pending:ico_coop_iron_pencil_case' },
  { id: 'coop_physics_notebook', group: 'perm_stat', nameTh: 'สมุดสรุปฟิสิกส์สหกรณ์', rarity: 'red', price: 980, stackable: false, uniquePerCharBonusCap: 1, effect: { type: 'perm_stat', matk: 8, expGainPct: 4 }, assumption: false, sourceNote: 'Drive coop record', gripView: 'side', iconKey: 'pending:ico_coop_physics_notebook' }
]);

export const EXP_BOOKS = Object.freeze([
  { id: 'book_exp_lv1', nameTh: 'หนังสือเรียน Lv.1', expGrant: 250, price: 120, rarity: 'white' },
  { id: 'book_exp_lv2', nameTh: 'หนังสือเรียน Lv.2', expGrant: 1200, price: 480, rarity: 'green' },
  { id: 'book_exp_lv3', nameTh: 'หนังสือเรียน Lv.3', expGrant: 5000, price: 1650, rarity: 'red' }
]);

export const PET_CATALOG = Object.freeze([
  { id: 'pet_dog', nameTh: 'สุนัข', behavior: 'assist_attack', bonusPerPlus: { atkPct: 2.5 }, basePrice: 900, iconKey: 'pending:pet_dog' },
  { id: 'pet_cat', nameTh: 'แมว', behavior: 'boost_crit', bonusPerPlus: { critPct: 1.5 }, basePrice: 950, iconKey: 'pending:pet_cat' },
  { id: 'pet_bird', nameTh: 'นก', behavior: 'boost_speed', bonusPerPlus: { spdPct: 1.8 }, basePrice: 880, iconKey: 'pending:pet_bird' },
  { id: 'pet_turtle', nameTh: 'เต่า', behavior: 'boost_def', bonusPerPlus: { defPct: 3.0 }, basePrice: 920, iconKey: 'pending:pet_turtle' },
  { id: 'pet_rabbit', nameTh: 'กระต่าย', behavior: 'regen_hp', bonusPerPlus: { hpRegenPct: 1.0 }, basePrice: 1000, iconKey: 'pending:pet_rabbit' },
  { id: 'pet_monkey', nameTh: 'ลิง', behavior: 'auto_loot', bonusPerPlus: { lootRadiusPct: 8 }, basePrice: 960, iconKey: 'pending:pet_monkey' }
]);

export const HONOR_RULES_DEFAULT = Object.freeze({
  goldStoneExchangeCost: 500, // proposed baseline from prior chat
  dailyEarnCap: 600,
  rewards: {
    stageClear: 25,
    minibossKill: 15,
    bossKill: 45,
    demonLordKill: 120,
    pvpWin: 35,
    pvpParticipation: 8
  },
  minPvpMatchSeconds: 30
});

export function awardHonorPoints(ledger, { source, amountOverride = null, matchSeconds = 60, dateKey, rules = HONOR_RULES_DEFAULT }) {
  const day = dateKey ?? new Date().toISOString().slice(0, 10);
  if (!ledger.dailyEarned) ledger.dailyEarned = {};
  const used = ledger.dailyEarned[day] ?? 0;

  if ((source === 'pvpWin' || source === 'pvpParticipation') && matchSeconds < rules.minPvpMatchSeconds) {
    return { ok: false, reason: 'MATCH_TOO_SHORT', awarded: 0 };
  }
  const baseAmt = amountOverride ?? rules.rewards[source] ?? 0;
  if (baseAmt <= 0) return { ok: false, reason: 'INVALID_SOURCE', awarded: 0 };

  const remaining = Math.max(0, rules.dailyEarnCap - used);
  const granted = Math.min(baseAmt, remaining);
  if (granted <= 0) {
    return { ok: false, reason: 'DAILY_HONOR_CAP_REACHED', awarded: 0 };
  }

  ledger.balance = (ledger.balance ?? 0) + granted;
  ledger.dailyEarned[day] = used + granted;
  return { ok: true, awarded: granted, balance: ledger.balance, dailyUsed: ledger.dailyEarned[day], dailyCap: rules.dailyEarnCap };
}

export function exchangeGoldElementalStone({ honorLedger, inventory, stoneId, featureFlags = {}, rules = HONOR_RULES_DEFAULT }) {
  const stone = ELEMENTAL_STONES.find((s) => s.id === stoneId);
  if (!stone) return { ok: false, reason: 'STONE_NOT_FOUND' };
  if (!stone.unlockedByDefault && !featureFlags[stone.featureFlag]) {
    return { ok: false, reason: 'ELEMENT_LOCKED', badgeText: 'รอเปิดใช้งาน' };
  }
  const cost = stone.goldHonorCost ?? rules.goldStoneExchangeCost;
  if ((honorLedger.balance ?? 0) < cost) {
    return { ok: false, reason: 'INSUFFICIENT_HONOR', required: cost, have: honorLedger.balance ?? 0 };
  }
  honorLedger.balance -= cost;
  if (!inventory.stones) inventory.stones = {};
  const key = `${stone.id}_gold`;
  inventory.stones[key] = (inventory.stones[key] ?? 0) + 1;
  return { ok: true, stoneKey: key, spentHonor: cost, remainingHonor: honorLedger.balance };
}

export function canPurchaseCoopItem(itemId, inventory, featureFlags = {}, charPermCount = {}) {
  if (itemId === GOLD_SHOWCASE_ITEM.id) {
    if (!featureFlags.goldMasterArmorSale) {
      return { ok: false, reason: 'SHOWCASE_ONLY_LOCKED', badgeText: 'รอเปิดใช้งาน' };
    }
    if ((inventory.coins ?? 0) < GOLD_SHOWCASE_ITEM.basePrice) return { ok: false, reason: 'INSUFFICIENT_COINS' };
    return { ok: true, item: GOLD_SHOWCASE_ITEM, cost: GOLD_SHOWCASE_ITEM.basePrice };
  }
  const item = COOP_NEW_13_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, reason: 'ITEM_NOT_FOUND' };
  if (item.group === 'perm_stat' && (charPermCount[item.id] ?? 0) >= (item.uniquePerCharBonusCap ?? 1)) {
    return { ok: false, reason: 'PERM_ITEM_CAP_REACHED' };
  }
  if ((inventory.coins ?? 0) < item.price) return { ok: false, reason: 'INSUFFICIENT_COINS' };
  return { ok: true, item, cost: item.price };
}

export function consumeExpBook(character, bookId, inventory) {
  if ((character.level ?? 1) >= MAX_LEVEL) {
    return { ok: false, reason: 'MAX_LEVEL_REACHED_BOOK_PRESERVED' };
  }
  const book = EXP_BOOKS.find((b) => b.id === bookId);
  if (!book) return { ok: false, reason: 'BOOK_NOT_FOUND' };
  const owned = inventory.books?.[bookId] ?? 0;
  if (owned <= 0) return { ok: false, reason: 'BOOK_NOT_OWNED' };

  inventory.books[bookId] = owned - 1;
  character.exp = (character.exp ?? 0) + book.expGrant;
  let levelsGained = 0;
  while (character.level < MAX_LEVEL) {
    const needed = expRequiredForLevel(character.level);
    if (character.exp >= needed) {
      character.exp -= needed;
      character.level += 1;
      levelsGained += 1;
    } else {
      break;
    }
  }
  if (character.level >= MAX_LEVEL) {
    character.level = MAX_LEVEL;
    character.exp = 0;
  }
  return { ok: true, expGranted: book.expGrant, levelsGained, newLevel: character.level, remainingBooks: inventory.books[bookId] };
}

export function expRequiredForLevel(level) {
  return Math.round(100 + (level - 1) * 65 + Math.pow(level - 1, 1.45) * 18);
}

/**
 * Compute deterministic upgrade fee and execute +0 -> +10 attempt.
 * Failure NEVER breaks or downgrades item level (Master Prompt Sec. 09).
 */
export function attemptUpgrade({ item, inventory, rng = Math.random, featureFlags = {}, targetKind = 'equipment' }) {
  const flagMap = { equipment: 'equipmentUpgrade', pet: 'petUpgrade', stand: 'standUpgrade' };
  const flagKey = flagMap[targetKind] ?? 'equipmentUpgrade';
  if (featureFlags[flagKey] === false) return { ok: false, reason: 'FEATURE_DISABLED' };

  const cur = Math.max(0, Math.min(MAX_UPGRADE_LEVEL, item.upgradeLevel ?? 0));
  if (cur >= MAX_UPGRADE_LEVEL) return { ok: false, reason: 'ALREADY_MAX_UPGRADE' };

  const basePrice = Math.max(1, item.basePrice ?? 100);
  const fee = Math.round(basePrice * UPGRADE_FEE_RATIO[cur]);
  if ((inventory.coins ?? 0) < fee) {
    return { ok: false, reason: 'INSUFFICIENT_COINS', requiredFee: fee, have: inventory.coins ?? 0 };
  }

  inventory.coins -= fee;
  const successRatePct = UPGRADE_SUCCESS_RATES_PCT[cur];
  const roll = rng() * 100;
  const success = roll < successRatePct;
  if (success) {
    item.upgradeLevel = cur + 1;
  }
  return {
    ok: true,
    success,
    previousLevel: cur,
    newLevel: item.upgradeLevel ?? cur,
    feePaid: fee,
    successRatePct,
    remainingCoins: inventory.coins
  };
}

export function computeResaleValue(item) {
  const basePrice = Math.max(0, item.basePrice ?? 0);
  const plus = Math.max(0, Math.min(MAX_UPGRADE_LEVEL, item.upgradeLevel ?? 0));
  return Math.floor((basePrice * RESALE_REFUND_PCT_BY_PLUS[plus]) / 100);
}

/**
 * Anti-exploit audit: confirms buying at basePrice and upgrading with fees
 * CANNOT yield a net positive profit on guaranteed/expected resale.
 */
export function verifyNoInfiniteMoneyLoop(basePrice = 1000) {
  const report = [];
  let cumulativeFee = 0;
  let hasExploit = false;
  for (let plus = 0; plus <= MAX_UPGRADE_LEVEL; plus++) {
    if (plus > 0) {
      const rate = UPGRADE_SUCCESS_RATES_PCT[plus - 1] / 100;
      const expectedAttempts = 1 / rate;
      cumulativeFee += basePrice * UPGRADE_FEE_RATIO[plus - 1] * expectedAttempts;
    }
    const expectedCost = basePrice + cumulativeFee;
    const resale = computeResaleValue({ basePrice, upgradeLevel: plus });
    const profit = resale - expectedCost;
    if (profit > 0) hasExploit = true;
    report.push({
      plus,
      expectedTotalCost: Math.round(expectedCost),
      resaleValue: resale,
      expectedNetProfit: Math.round(profit)
    });
  }
  return { ok: !hasExploit, hasExploit, report };
}

export function changeItemElement({ item, targetElement, inventory, changeFee = 200, featureFlags = {} }) {
  if (ELEMENTS_LOCKED_SPECIAL.includes(targetElement) && !featureFlags.specialElementWeapons) {
    return { ok: false, reason: 'ELEMENT_LOCKED', badgeText: 'รอเปิดใช้งาน' };
  }
  if (!ELEMENTS_CORE_4.includes(targetElement) && !ELEMENTS_LOCKED_SPECIAL.includes(targetElement)) {
    return { ok: false, reason: 'INVALID_ELEMENT' };
  }
  if ((inventory.coins ?? 0) < changeFee) {
    return { ok: false, reason: 'INSUFFICIENT_COINS', required: changeFee, have: inventory.coins ?? 0 };
  }
  inventory.coins -= changeFee;
  item.element = targetElement;
  return { ok: true, element: targetElement, feePaid: changeFee, remainingCoins: inventory.coins };
}
