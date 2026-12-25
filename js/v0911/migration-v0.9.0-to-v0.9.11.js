/**
 * Deaw School Fighter (นักสู้โรงเรียนเดียว) — v0.9.11
 * Module: migration-v0.9.0-to-v0.9.11.js
 * Idempotent, dry-run capable, snapshot-reversible data migration engine
 * from v0.9.0..v0.9.10 -> v0.9.11 schema.
 */

import { CLASS_SWAP_MAP, getWeaponById, normalizeClassId } from './classes-and-weapons-v0.9.11.js';

export const TARGET_SCHEMA_VERSION = '0.9.11';

const LEGACY_WEAPON_REMAP = Object.freeze({
  wpn_guardian_plane: 'wpn_paper_plane',
  wpn_guardian_book: 'wpn_spellbook_tho',
  wpn_guardian_staff: 'wpn_mage_staff',
  wpn_fighter_broom: 'wpn_broom',
  wpn_fighter_ruler: 'wpn_steel_ruler',
  wpn_fighter_cane: 'wpn_teacher_cane',
  wpn_tank_lid: 'wpn_trash_lid',
  wpn_tank_folder: 'wpn_vertical_folder',
  wpn_tank_shield: 'wpn_spiked_shield'
});

function deepClone(obj) {
  return typeof structuredClone === 'function'
    ? structuredClone(obj)
    : JSON.parse(JSON.stringify(obj));
}

function stableHash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function createBackupSnapshot(accountDoc, nowIso = new Date().toISOString()) {
  const payload = deepClone(accountDoc);
  const checksum = stableHash(JSON.stringify(payload));
  return {
    backupId: `bak_${payload.accountId ?? 'unknown'}_${checksum}`,
    schemaVersion: payload.schemaVersion ?? '0.9.0',
    createdAt: nowIso,
    checksum,
    payload
  };
}

export function rollbackFromSnapshot(snapshot) {
  if (!snapshot?.payload || !snapshot?.checksum) {
    throw new Error('Invalid backup snapshot');
  }
  const actual = stableHash(JSON.stringify(snapshot.payload));
  if (actual !== snapshot.checksum) {
    throw new Error(`Snapshot checksum mismatch: expected ${snapshot.checksum}, got ${actual}`);
  }
  return deepClone(snapshot.payload);
}

/**
 * Migrate a single account record safely without mutating the original object.
 * Supports dryRun=true to preview every field change before committing.
 */
export function migrateAccountToV0911(rawAccount, options = {}) {
  const dryRun = options.dryRun ?? false;
  const nowIso = options.nowIso ?? new Date().toISOString();
  const idFactory = options.idFactory ?? ((prefix, idx) => `${prefix}_${stableHash(`${rawAccount?.accountId ?? 'acc'}_${idx}_${nowIso}`)}`);

  if (!rawAccount || typeof rawAccount !== 'object') {
    return { ok: false, reason: 'INVALID_ACCOUNT_OBJECT' };
  }

  const backup = createBackupSnapshot(rawAccount, nowIso);
  const fromVersion = rawAccount.schemaVersion ?? '0.9.0';

  if (fromVersion === TARGET_SCHEMA_VERSION && rawAccount.classSwapApplied === true) {
    return {
      ok: true,
      alreadyMigrated: true,
      dryRun,
      fromVersion,
      toVersion: TARGET_SCHEMA_VERSION,
      account: deepClone(rawAccount),
      backup,
      changes: [],
      warnings: []
    };
  }

  const doc = deepClone(rawAccount);
  const changes = [];
  const warnings = [];

  // 1. Account-level official naming & currency/honor defaults
  doc.projectId = 'deaw-school-fighter';
  if (!doc.authType) {
    doc.authType = doc.hasPassword ? 'password' : 'guest';
    changes.push({ path: 'authType', from: null, to: doc.authType });
  }
  if (!doc.sharedInventory) doc.sharedInventory = {};
  if (typeof doc.sharedInventory.coins !== 'number') {
    doc.sharedInventory.coins = typeof doc.coins === 'number' ? doc.coins : 0;
    changes.push({ path: 'sharedInventory.coins', from: doc.coins ?? null, to: doc.sharedInventory.coins });
  }
  if (typeof doc.sharedInventory.honorPoints !== 'number') {
    doc.sharedInventory.honorPoints = 0;
    changes.push({ path: 'sharedInventory.honorPoints', from: null, to: 0 });
  }
  if (!doc.honorLedger || typeof doc.honorLedger !== 'object') {
    doc.honorLedger = { balance: doc.sharedInventory.honorPoints, dailyEarned: {} };
    changes.push({ path: 'honorLedger', from: null, to: doc.honorLedger });
  }
  if (!doc.sharedInventory.materials || typeof doc.sharedInventory.materials !== 'object') {
    doc.sharedInventory.materials = { boss_badge: 0 };
    changes.push({ path: 'sharedInventory.materials', from: null, to: { boss_badge: 0 } });
  }
  if (!doc.sharedInventory.books || typeof doc.sharedInventory.books !== 'object') {
    doc.sharedInventory.books = { book_exp_lv1: 0, book_exp_lv2: 0, book_exp_lv3: 0 };
    changes.push({ path: 'sharedInventory.books', from: null, to: doc.sharedInventory.books });
  }
  if (!doc.sharedInventory.stones || typeof doc.sharedInventory.stones !== 'object') {
    doc.sharedInventory.stones = {};
    changes.push({ path: 'sharedInventory.stones', from: null, to: {} });
  }
  if (!Array.isArray(doc.sharedInventory.items)) {
    doc.sharedInventory.items = [];
  }
  if (!Array.isArray(doc.sharedInventory.pets)) {
    doc.sharedInventory.pets = [];
  }
  if (!Array.isArray(doc.sharedInventory.stands)) {
    doc.sharedInventory.stands = [];
  }

  // 2. Ensure unique instanceId, lock flag, upgrade, element, and basePrice per item
  const seenIds = new Set();
  doc.sharedInventory.items = doc.sharedInventory.items.map((item, idx) => {
    const next = { ...item };
    const oldTpl = next.templateId ?? next.itemId;
    if (oldTpl && LEGACY_WEAPON_REMAP[oldTpl]) {
      changes.push({ path: `sharedInventory.items[${idx}].templateId`, from: oldTpl, to: LEGACY_WEAPON_REMAP[oldTpl] });
      next.templateId = LEGACY_WEAPON_REMAP[oldTpl];
    }
    if (!next.instanceId || seenIds.has(next.instanceId)) {
      const generated = idFactory('itm', idx);
      changes.push({ path: `sharedInventory.items[${idx}].instanceId`, from: next.instanceId ?? null, to: generated });
      next.instanceId = generated;
    }
    seenIds.add(next.instanceId);

    if (typeof next.locked !== 'boolean') next.locked = false;
    if (typeof next.upgradeLevel !== 'number') next.upgradeLevel = 0;
    if (next.element === undefined) next.element = null;
    if (typeof next.basePrice !== 'number') {
      const tpl = getWeaponById(next.templateId);
      next.basePrice = tpl?.basePrice ?? 100;
      changes.push({ path: `sharedInventory.items[${idx}].basePrice`, from: null, to: next.basePrice });
    }
    if (next.boundClassId && CLASS_SWAP_MAP[next.boundClassId]) {
      const mapped = normalizeClassId(next.boundClassId);
      if (mapped !== next.boundClassId) {
        changes.push({ path: `sharedInventory.items[${idx}].boundClassId`, from: next.boundClassId, to: mapped });
        next.boundClassId = mapped;
      }
    }
    return next;
  });

  // 3. Migrate up to 3 character slots; apply v0.9.11 class swap ONLY once if not yet applied
  const characters = Array.isArray(doc.characters) ? doc.characters : [];
  if (characters.length > 3) {
    warnings.push(`Account has ${characters.length} characters (> 3 limit); keeping records intact for manual review.`);
  }
  const shouldSwapClasses = doc.classSwapApplied !== true;

  doc.characters = characters.map((char, idx) => {
    const next = { ...char };
    const oldClass = next.classId ?? next.job ?? 'sword';
    if (shouldSwapClasses) {
      const canonical = normalizeClassId(oldClass);
      if (canonical !== oldClass) {
        changes.push({ path: `characters[${idx}].classId`, from: oldClass, to: canonical });
      }
      next.legacyClassId = oldClass;
      next.classId = canonical;
    }
    next.level = Math.max(1, Math.min(99, next.level ?? 1));
    next.exp = Math.max(0, next.exp ?? 0);
    next.classTier = Math.max(1, Math.min(3, next.classTier ?? 1));
    if (!next.equipment || typeof next.equipment !== 'object') {
      next.equipment = {};
    }
    // Check equipped weapon binding matches migrated class
    if (next.equipment.weaponInstanceId) {
      const wItem = doc.sharedInventory.items.find((i) => i.instanceId === next.equipment.weaponInstanceId);
      if (wItem) {
        const wDef = getWeaponById(wItem.templateId);
        if (wDef && wDef.classId !== next.classId) {
          warnings.push(`characters[${idx}] equipped weapon ${wDef.id} expects ${wDef.classId}, found ${next.classId}; unequipped to sharedInventory.`);
          next.equipment.weaponInstanceId = null;
          wItem.equippedByCharId = null;
        }
      }
    }
    // Ensure teacher stand remains offensive with no forced default element
    if (next.selectedStandElement && !options.teacherElementsEnabled) {
      changes.push({ path: `characters[${idx}].selectedStandElement`, from: next.selectedStandElement, to: null });
      next.selectedStandElement = null;
    }
    return next;
  });

  // 4. Prevent duplicate item instance equipped by two characters simultaneously
  const equippedInstances = new Map();
  doc.characters.forEach((char, cIdx) => {
    const charId = char.characterId ?? `slot_${cIdx}`;
    Object.entries(char.equipment ?? {}).forEach(([slot, instId]) => {
      if (!instId) return;
      if (equippedInstances.has(instId)) {
        warnings.push(`Duplicate equipment instance ${instId} on ${charId}.${slot} (already on ${equippedInstances.get(instId)}); cleared duplicate.`);
        char.equipment[slot] = null;
      } else {
        equippedInstances.set(instId, `${charId}.${slot}`);
      }
    });
  });

  doc.classSwapApplied = true;
  doc.schemaVersion = TARGET_SCHEMA_VERSION;
  doc.migratedAt = nowIso;
  doc.migratedFrom = fromVersion;

  return {
    ok: true,
    alreadyMigrated: false,
    dryRun,
    fromVersion,
    toVersion: TARGET_SCHEMA_VERSION,
    account: doc,
    backup,
    changes,
    warnings
  };
}
