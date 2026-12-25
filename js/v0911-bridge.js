/**
 * Deaw School Fighter (นักสู้โรงเรียนเดียว) — v0.9.11 Integration Bridge
 * เชื่อมต่อโมดูลทั้ง 6 ตัวจาก js/v0911/ เข้ากับโค้ดฐาน v0.9.10
 */

import {
  GAME_VERSION,
  MAX_LEVEL,
  MAX_UPGRADE_LEVEL,
  CLASS_SWAP_MAP,
  CLASS_REGISTRY,
  WEAPON_CATALOG,
  STAND_REGISTRY,
  TeamRallyController,
  normalizeClassId,
  getWeaponById,
  canEquipWeapon,
  canBuyWeapon,
  canPromoteClass,
  computeCharacterStats,
  computeStandPower
} from "./v0911/classes-and-weapons-v0.9.11.js";

import {
  COOP_NEW_13_ITEMS,
  ELEMENTAL_STONES,
  GOLD_SHOWCASE_ITEM,
  EXP_BOOKS,
  PET_CATALOG,
  HONOR_RULES_DEFAULT,
  UPGRADE_SUCCESS_RATES_PCT,
  UPGRADE_FEE_RATIO,
  RESALE_REFUND_PCT_BY_PLUS,
  awardHonorPoints,
  exchangeGoldElementalStone,
  canPurchaseCoopItem,
  consumeExpBook,
  attemptUpgrade,
  computeResaleValue,
  changeItemElement
} from "./v0911/coop-economy-honor-v0.9.11.js";

import {
  resolveAttackButtonAction,
  AttackInputState,
  ELEMENT_ADVANTAGE,
  getElementalMultiplier,
  ENEMY_ARCHETYPES_12,
  STAGES_6,
  generateMonster,
  computeEnvironmentModifiers,
  evaluateDemonLordPhase,
  DROP_TABLES_PCT,
  validateDropTables,
  rollMonsterDrop
} from "./v0911/combat-ai-drops-v0.9.11.js";

import {
  TransactionJournal,
  computePvpBetAmount,
  PvpBetEscrow,
  AdvancedEconomyService
} from "./v0911/trading-and-pvp-server-v0.9.11.js";

import {
  DEFAULT_FEATURE_FLAGS,
  MANAGED_COLLECTIONS,
  AdminDashboardController
} from "./v0911/admin-dashboard-controller-v0.9.11.js";

import {
  TARGET_SCHEMA_VERSION,
  createBackupSnapshot,
  rollbackFromSnapshot,
  migrateAccountToV0911
} from "./v0911/migration-v0.9.0-to-v0.9.11.js";

export const V0911_FEATURE_FLAGS = Object.freeze({
  ...DEFAULT_FEATURE_FLAGS
});

export const V0911_LOCKED_UI = Object.freeze({
  locked: true,
  badgeText: "รอเปิดใช้งาน",
  readOnlyDetails: true
});

export const V0911_PENDING_ASSETS = Object.freeze({
  sprites: {
    archer: "pending:char_archer_sheet",
    sword: "pending:char_sword_sheet",
    mage: "pending:char_mage_sheet",
    guardian: "pending:char_guardian_sheet"
  },
  stands: [
    "pending:stand_math",
    "pending:stand_science",
    "pending:stand_thai",
    "pending:stand_social",
    "pending:stand_pe",
    "pending:stand_art",
    "pending:stand_agri",
    "pending:stand_english"
  ],
  monsters: "pending:stage1_monsters_4x3",
  vfx: "pending:transparent_vfx_layers",
  bossDemonLord: "pending:demon_lord_long_khaki_pants_no_insignia"
});

/**
 * แปลงเซฟผู้เล่นเดิมแบบ dryRun ก่อนเขียนจริงเสมอ
 */
export function dryRunMigrateSave(rawAccount) {
  return migrateAccountToV0911(rawAccount, { dryRun: true });
}

export function commitMigrateSave(rawAccount) {
  const preview = migrateAccountToV0911(rawAccount, { dryRun: true });
  if (!preview?.ok) return preview;
  return migrateAccountToV0911(rawAccount, { dryRun: false });
}

/**
 * สร้างชุด Service ของ v0.9.11 สำหรับใช้งานร่วมกันทั้ง Client และ Admin
 */
export function createV0911Services(initialFeatureFlags = V0911_FEATURE_FLAGS) {
  const flags = { ...V0911_FEATURE_FLAGS, ...(initialFeatureFlags || {}) };
  const journal = new TransactionJournal();
  const escrow = new PvpBetEscrow({ journal, featureFlags: flags });
  const economyService = new AdvancedEconomyService({ journal, featureFlags: flags });
  const adminController = new AdminDashboardController({ featureFlags: flags });
  const rallyController = new TeamRallyController();

  return {
    version: GAME_VERSION,
    featureFlags: flags,
    lockedUi: V0911_LOCKED_UI,
    pendingAssets: V0911_PENDING_ASSETS,
    journal,
    escrow,
    economyService,
    adminController,
    rallyController
  };
}

export {
  GAME_VERSION,
  MAX_LEVEL,
  MAX_UPGRADE_LEVEL,
  CLASS_SWAP_MAP,
  CLASS_REGISTRY,
  WEAPON_CATALOG,
  STAND_REGISTRY,
  TeamRallyController,
  normalizeClassId,
  getWeaponById,
  canEquipWeapon,
  canBuyWeapon,
  canPromoteClass,
  computeCharacterStats,
  computeStandPower,
  COOP_NEW_13_ITEMS,
  ELEMENTAL_STONES,
  GOLD_SHOWCASE_ITEM,
  EXP_BOOKS,
  PET_CATALOG,
  HONOR_RULES_DEFAULT,
  UPGRADE_SUCCESS_RATES_PCT,
  UPGRADE_FEE_RATIO,
  RESALE_REFUND_PCT_BY_PLUS,
  awardHonorPoints,
  exchangeGoldElementalStone,
  canPurchaseCoopItem,
  consumeExpBook,
  attemptUpgrade,
  computeResaleValue,
  changeItemElement,
  resolveAttackButtonAction,
  AttackInputState,
  ELEMENT_ADVANTAGE,
  getElementalMultiplier,
  ENEMY_ARCHETYPES_12,
  STAGES_6,
  generateMonster,
  computeEnvironmentModifiers,
  evaluateDemonLordPhase,
  DROP_TABLES_PCT,
  validateDropTables,
  rollMonsterDrop,
  TransactionJournal,
  computePvpBetAmount,
  PvpBetEscrow,
  AdvancedEconomyService,
  DEFAULT_FEATURE_FLAGS,
  MANAGED_COLLECTIONS,
  AdminDashboardController,
  TARGET_SCHEMA_VERSION,
  createBackupSnapshot,
  rollbackFromSnapshot,
  migrateAccountToV0911
};
