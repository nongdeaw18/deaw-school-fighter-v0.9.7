/**
 * Deaw School Fighter (นักสู้โรงเรียนเดียว) — v0.9.11
 * Module: admin-dashboard-controller-v0.9.11.js
 * Headless Admin Dashboard & Sandbox Test Lab controller (no Canvas/DOM dependency).
 * Enforces strict separation between realAdmin (live config) and sandboxLab (local test flags only).
 */

import { validateDropTables } from './combat-ai-drops-v0.9.11.js';

export const DEFAULT_FEATURE_FLAGS = Object.freeze({
  waveMode: true,
  coopMode: true,
  pvpNormalBet: true,
  equipmentUpgrade: true,
  petUpgrade: true,
  standUpgrade: true,
  teamRally: true,
  coreElements4: true,
  seasonsAndTime: true,
  goldMasterArmorSale: false,
  artifact: false,
  teacherElements: false,
  specialElementWeapons: false,
  lightDarkElementalStones: false,
  directTransfer: false,
  marketplace: false,
  playerTrade: false,
  targetedSale: false,
  pvpItemSnatch: false,
  demonLordInPvp: false
});

export const MANAGED_COLLECTIONS = Object.freeze([
  'players', 'classes', 'weapons', 'coopItems', 'stands', 'pets',
  'upgradeTables', 'shopPrices', 'elements', 'skills', 'monsters',
  'minibosses', 'bosses', 'stages', 'spawnPoints', 'bounds',
  'obstacles', 'camera', 'layers', 'dropTables', 'weather',
  'demonLord', 'rally', 'pvpRules', 'rankings', 'marketRules',
  'assets', 'audio', 'animations', 'featureFlags'
]);

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

export class AdminDashboardController {
  constructor(initialState = {}) {
    this.collections = {};
    for (const key of MANAGED_COLLECTIONS) {
      this.collections[key] = clone(initialState[key] ?? (key === 'featureFlags' ? DEFAULT_FEATURE_FLAGS : {}));
    }
    this.adminLogs = [];
    this.backups = [];
    this.sandboxState = {
      invincible: false,
      fullEnergy: false,
      noCooldown: false,
      freezeEnemies: false,
      showHitboxes: false,
      showFps: false,
      speedMult: 1.0
    };
  }

  _requireAdmin(actor) {
    if (!actor || actor.role !== 'realAdmin' || !actor.uid) {
      throw new Error('PERMISSION_DENIED: sandbox/player actors cannot modify live Admin Dashboard data');
    }
  }

  _log(actor, action, collection, targetId, diff = null) {
    this.adminLogs.push({
      logId: `adm_${this.adminLogs.length + 1}`,
      timestamp: new Date().toISOString(),
      actorUid: actor?.uid ?? 'sandbox',
      role: actor?.role ?? 'sandboxLab',
      action,
      collection,
      targetId,
      diff
    });
  }

  setFeatureFlag(actor, flagKey, enabled) {
    this._requireAdmin(actor);
    if (!(flagKey in DEFAULT_FEATURE_FLAGS)) {
      return { ok: false, reason: 'UNKNOWN_FLAG' };
    }
    if (flagKey === 'demonLordInPvp' && enabled === true) {
      return { ok: false, reason: 'POLICY_VIOLATION_DEMON_LORD_FORBIDDEN_IN_PVP' };
    }
    const prev = this.collections.featureFlags[flagKey];
    this.collections.featureFlags[flagKey] = Boolean(enabled);
    this._log(actor, 'toggle_flag', 'featureFlags', flagKey, { from: prev, to: Boolean(enabled) });
    return { ok: true, flagKey, value: this.collections.featureFlags[flagKey] };
  }

  getFeatureUiState(flagKey) {
    const enabled = Boolean(this.collections.featureFlags[flagKey]);
    return enabled
      ? { key: flagKey, enabled: true, locked: false, badgeText: null }
      : { key: flagKey, enabled: false, locked: true, badgeText: 'รอเปิดใช้งาน', readOnlyDetails: true };
  }

  upsertEntity(actor, collection, id, payload) {
    this._requireAdmin(actor);
    if (!MANAGED_COLLECTIONS.includes(collection)) return { ok: false, reason: 'UNKNOWN_COLLECTION' };
    if (collection === 'dropTables') {
      const check = validateDropTables({ [id]: payload });
      if (!check.ok) return { ok: false, reason: 'VALIDATION_FAILED', errors: check.errors };
    }
    const prev = this.collections[collection][id] ?? null;
    this.collections[collection][id] = clone(payload);
    this._log(actor, prev ? 'update' : 'create', collection, id, { from: prev, to: payload });
    return { ok: true, collection, id };
  }

  cloneEntity(actor, collection, sourceId, newId) {
    this._requireAdmin(actor);
    const src = this.collections[collection]?.[sourceId];
    if (!src) return { ok: false, reason: 'SOURCE_NOT_FOUND' };
    return this.upsertEntity(actor, collection, newId, { ...clone(src), id: newId });
  }

  deleteEntity(actor, collection, id) {
    this._requireAdmin(actor);
    if (!(id in (this.collections[collection] ?? {}))) return { ok: false, reason: 'NOT_FOUND' };
    const prev = this.collections[collection][id];
    delete this.collections[collection][id];
    this._log(actor, 'delete', collection, id, { removed: prev });
    return { ok: true, collection, id };
  }

  search(collection, queryText = '', filterFn = null) {
    const bucket = this.collections[collection] ?? {};
    const q = queryText.trim().toLowerCase();
    return Object.entries(bucket)
      .filter(([id, val]) => {
        const textHit = !q || id.toLowerCase().includes(q) || JSON.stringify(val).toLowerCase().includes(q);
        return textHit && (filterFn ? filterFn(val, id) : true);
      })
      .map(([id, val]) => ({ id, ...clone(val) }));
  }

  createBackup(actor, label = 'manual') {
    this._requireAdmin(actor);
    const snap = {
      backupId: `cfgbak_${this.backups.length + 1}`,
      label,
      createdAt: new Date().toISOString(),
      collections: clone(this.collections)
    };
    this.backups.push(snap);
    this._log(actor, 'backup', 'system', snap.backupId, { label });
    return { ok: true, backupId: snap.backupId };
  }

  restoreBackup(actor, backupId) {
    this._requireAdmin(actor);
    const snap = this.backups.find((b) => b.backupId === backupId);
    if (!snap) return { ok: false, reason: 'BACKUP_NOT_FOUND' };
    this.collections = clone(snap.collections);
    this._log(actor, 'restore', 'system', backupId);
    return { ok: true, backupId };
  }

  exportJson(actor) {
    this._requireAdmin(actor);
    return JSON.stringify({ schemaVersion: '0.9.11', exportedAt: new Date().toISOString(), collections: this.collections }, null, 2);
  }

  importJson(actor, jsonString) {
    this._requireAdmin(actor);
    const parsed = JSON.parse(jsonString);
    if (!parsed?.collections || typeof parsed.collections !== 'object') {
      return { ok: false, reason: 'INVALID_IMPORT_FORMAT' };
    }
    if (parsed.collections.featureFlags?.demonLordInPvp === true) {
      return { ok: false, reason: 'POLICY_VIOLATION_DEMON_LORD_FORBIDDEN_IN_PVP' };
    }
    if (parsed.collections.dropTables && Object.keys(parsed.collections.dropTables).length > 0) {
      const check = validateDropTables(parsed.collections.dropTables);
      if (!check.ok) return { ok: false, reason: 'DROP_TABLE_VALIDATION_FAILED', errors: check.errors };
    }
    this.createBackup(actor, 'pre-import-auto');
    for (const key of MANAGED_COLLECTIONS) {
      if (parsed.collections[key]) {
        this.collections[key] = clone(parsed.collections[key]);
      }
    }
    this._log(actor, 'import_json', 'system', 'all');
    return { ok: true };
  }

  /**
   * Test Lab toggles — isolated from live DB & never grant admin privileges.
   */
  setSandboxOption(optionKey, value) {
    if (!(optionKey in this.sandboxState)) return { ok: false, reason: 'UNKNOWN_SANDBOX_OPTION' };
    this.sandboxState[optionKey] = value;
    return { ok: true, sandboxState: clone(this.sandboxState), writesLiveDb: false };
  }

  resetSandbox() {
    this.sandboxState = {
      invincible: false,
      fullEnergy: false,
      noCooldown: false,
      freezeEnemies: false,
      showHitboxes: false,
      showFps: false,
      speedMult: 1.0
    };
    return { ok: true, sandboxState: clone(this.sandboxState) };
  }
}
