/**
 * Deaw School Fighter (นักสู้โรงเรียนเดียว) — v0.9.11
 * Module: classes-and-weapons-v0.9.11.js
 * Canonical class registry (post-swap), weapon chains (12 weapons),
 * 8 offensive teacher stands, and server-authoritative Team Rally (รวมพล).
 * Pure ES Module — no DOM, no Canvas, no audio synthesis, no external deps.
 *
 * Finalized character-to-class mapping (v0.9.11):
 * - ผู้หญิงผมสั้น (col 0)   -> classId: 'archer',   display: 'นักธนู (Archer)'
 * - ผู้ชายผมตั้ง (col 1)    -> classId: 'sword',    display: 'ไฟต์เตอร์ (Fighter)'
 * - ผู้หญิงผมหางม้า (col 2) -> classId: 'mage',     display: 'นักเวท (Mage)'
 * - ผู้ชายหัวเกรียน (col 3)  -> classId: 'guardian', display: 'แทงค์ (Tank)'
 */

export const GAME_VERSION = '0.9.11';
export const MAX_LEVEL = 99;
export const MAX_UPGRADE_LEVEL = 10;

export const CLASS_SWAP_MAP = Object.freeze({
  // legacyId -> canonical v0.9.11 classId
  guardian: 'mage',     // สายเวท (เดิมเรียก guardian) -> mage
  tank: 'guardian',     // ชายหัวเกรียน (สายรับแรง เดิมเรียก tank) -> guardian (แสดงผล: แทงค์)
  fighter: 'sword',     // ชายผมตั้ง (สายประชิด เดิมเรียก fighter) -> sword (แสดงผล: ไฟต์เตอร์)
  archer: 'archer',     // หญิงผมสั้น (สายระยะไกล) -> archer (แสดงผล: นักธนู)
  // idempotent entries for already-migrated records
  mage: 'mage',
  sword: 'sword'
});

export function normalizeClassId(rawClassId) {
  if (typeof rawClassId !== 'string') {
    throw new Error(`Invalid classId type: ${typeof rawClassId}`);
  }
  const key = rawClassId.trim().toLowerCase();
  const mapped = CLASS_SWAP_MAP[key];
  if (!mapped) {
    throw new Error(`Unknown classId: ${rawClassId}`);
  }
  return mapped;
}

/**
 * Class definitions (v0.9.11 finalized mapping & display names).
 */
export const CLASS_REGISTRY = Object.freeze({
  archer: {
    id: 'archer',
    legacyId: 'archer',
    prototypeCol: 0,
    appearanceRef: 'ผู้หญิงผมสั้น (คอลัมน์ 1)',
    modelSlotHint: 'shortHairFemale',
    nameTh: 'นักธนู (Archer)',
    nameEn: 'Archer',
    role: 'ranged_single',
    attackStyle: 'ranged_projectile',
    baseStats: { hp: 112, mp: 105, atk: 32, matk: 16, def: 13, spd: 1.12, crit: 0.18 },
    growthPerLevel: { hp: 15, mp: 8, atk: 4.1, matk: 1.5, def: 1.5, spd: 0.003 },
    meleeArcDeg: 180,
    tiers: [
      { tier: 1, minLevel: 1, nameTh: 'มือขว้างเบสบอล', statMult: 1.0, assetKey: 'pending:archer_c1' },
      { tier: 2, minLevel: 10, nameTh: 'นักแม่นหนังสติ๊ก', statMult: 1.29, assetKey: 'pending:archer_c2' },
      { tier: 3, minLevel: 30, nameTh: 'จ้าวธนูประจำโรงเรียน', statMult: 1.66, assetKey: 'pending:archer_c3' }
    ],
    comboPattern: [
      { hit: 1, powerMult: 0.95, rangePx: 320, recoveryMs: 230, projectileSpeed: 640 },
      { hit: 2, powerMult: 1.05, rangePx: 340, recoveryMs: 245, projectileSpeed: 680 },
      { hit: 3, powerMult: 1.4, rangePx: 380, recoveryMs: 340, projectileSpeed: 760, pierceCount: 2 }
    ],
    chargeAttack: { minHoldMs: 400, maxHoldMs: 1350, powerMultMin: 1.45, powerMultMax: 2.55, pierceCount: 4, mpCost: 15 },
    assetKey: 'pending:char_archer_sheet',
    sfxKey: 'pending:sfx_archer_attack'
  },
  sword: {
    id: 'sword',
    legacyId: 'fighter',
    prototypeCol: 1,
    appearanceRef: 'ผู้ชายผมตั้ง (คอลัมน์ 2)',
    modelSlotHint: 'spikyHairMale',
    nameTh: 'ไฟต์เตอร์ (Fighter)',
    nameEn: 'Fighter',
    role: 'melee_striker',
    attackStyle: 'melee_combo',
    baseStats: { hp: 135, mp: 90, atk: 34, matk: 12, def: 18, spd: 1.08, crit: 0.12 },
    growthPerLevel: { hp: 20, mp: 7, atk: 4.4, matk: 1.2, def: 2.2, spd: 0.0025 },
    meleeArcDeg: 180,
    tiers: [
      { tier: 1, minLevel: 1, nameTh: 'นักกวาดสนามประชิด', statMult: 1.0, assetKey: 'pending:sword_c1' },
      { tier: 2, minLevel: 10, nameTh: 'จอมฟาดไม้บรรทัดเหล็ก', statMult: 1.3, assetKey: 'pending:sword_c2' },
      { tier: 3, minLevel: 30, nameTh: 'ยอดฝีมือไม้เรียวพิฆาต', statMult: 1.68, assetKey: 'pending:sword_c3' }
    ],
    comboPattern: [
      { hit: 1, powerMult: 1.0, rangePx: 92, recoveryMs: 220, aoeRadiusPx: 0 },
      { hit: 2, powerMult: 1.15, rangePx: 102, recoveryMs: 250, aoeRadiusPx: 0 },
      { hit: 3, powerMult: 1.55, rangePx: 118, recoveryMs: 360, aoeRadiusPx: 36, knockback: 120 }
    ],
    chargeAttack: { minHoldMs: 380, maxHoldMs: 1250, powerMultMin: 1.4, powerMultMax: 2.45, dashPx: 96, mpCost: 14 },
    assetKey: 'pending:char_sword_sheet',
    sfxKey: 'pending:sfx_sword_attack'
  },
  mage: {
    id: 'mage',
    legacyId: 'guardian',
    prototypeCol: 2,
    appearanceRef: 'ผู้หญิงผมหางม้า (คอลัมน์ 3)',
    modelSlotHint: 'ponytailFemale',
    nameTh: 'นักเวท (Mage)',
    nameEn: 'Mage',
    role: 'aoe_magic',
    attackStyle: 'ranged_aoe',
    baseStats: { hp: 105, mp: 140, atk: 24, matk: 34, def: 12, spd: 1.0, crit: 0.08 },
    growthPerLevel: { hp: 14, mp: 12, atk: 2.2, matk: 4.5, def: 1.4, spd: 0.002 },
    meleeArcDeg: 180,
    tiers: [
      { tier: 1, minLevel: 1, nameTh: 'นักเรียนสายเวทฝึกหัด', statMult: 1.0, assetKey: 'pending:mage_c1' },
      { tier: 2, minLevel: 10, nameTh: 'ผู้ใช้สมุดเวท ท.ทหาร', statMult: 1.28, assetKey: 'pending:mage_c2' },
      { tier: 3, minLevel: 30, nameTh: 'จอมเวทประจำโรงเรียน', statMult: 1.65, assetKey: 'pending:mage_c3' }
    ],
    comboPattern: [
      { hit: 1, powerMult: 0.9, rangePx: 210, recoveryMs: 260, aoeRadiusPx: 64 },
      { hit: 2, powerMult: 1.1, rangePx: 230, recoveryMs: 300, aoeRadiusPx: 78 },
      { hit: 3, powerMult: 1.45, rangePx: 250, recoveryMs: 390, aoeRadiusPx: 108, knockback: 95 }
    ],
    chargeAttack: { minHoldMs: 420, maxHoldMs: 1400, powerMultMin: 1.35, powerMultMax: 2.6, aoeRadiusPx: 135, mpCost: 18 },
    assetKey: 'pending:char_mage_sheet',
    sfxKey: 'pending:sfx_mage_attack'
  },
  guardian: {
    id: 'guardian',
    legacyId: 'tank',
    prototypeCol: 3,
    appearanceRef: 'ผู้ชายหัวเกรียน (คอลัมน์ 4)',
    modelSlotHint: 'crewCutMale',
    nameTh: 'แทงค์ (Tank)',
    nameEn: 'Tank',
    role: 'tank_knockback',
    attackStyle: 'melee_shield_bash',
    baseStats: { hp: 185, mp: 85, atk: 27, matk: 10, def: 30, spd: 0.95, crit: 0.06 },
    growthPerLevel: { hp: 29, mp: 6, atk: 3.1, matk: 1.0, def: 3.8, spd: 0.0015 },
    meleeArcDeg: 180,
    tiers: [
      { tier: 1, minLevel: 1, nameTh: 'นักรบฝาถังขยะ', statMult: 1.0, assetKey: 'pending:guardian_c1' },
      { tier: 2, minLevel: 10, nameTh: 'ผู้พิทักษ์แฟ้มเอกสาร', statMult: 1.32, assetKey: 'pending:guardian_c2' },
      { tier: 3, minLevel: 30, nameTh: 'ปราการโล่หนาม', statMult: 1.72, assetKey: 'pending:guardian_c3' }
    ],
    comboPattern: [
      { hit: 1, powerMult: 0.95, rangePx: 84, recoveryMs: 290, knockback: 90 },
      { hit: 2, powerMult: 1.15, rangePx: 90, recoveryMs: 320, knockback: 120 },
      { hit: 3, powerMult: 1.5, rangePx: 106, recoveryMs: 420, knockback: 185, stunMs: 450 }
    ],
    chargeAttack: { minHoldMs: 450, maxHoldMs: 1400, powerMultMin: 1.3, powerMultMax: 2.25, guardDamageReduction: 0.65, knockback: 220, mpCost: 14 },
    assetKey: 'pending:char_guardian_sheet',
    sfxKey: 'pending:sfx_guardian_attack'
  }
});

/**
 * 12 Canonical Weapons (3 tiers per class), usable by older class tiers once unlocked/owned.
 * Weapon icons require side-view held orientation in later graphics phase.
 */
export const WEAPON_CATALOG = Object.freeze([
  // MAGE (legacy guardian — ผู้หญิงผมหางม้า)
  { id: 'wpn_paper_plane', classId: 'mage', tierReq: 1, rarity: 'white', nameTh: 'จรวดกระดาษพับ', power: 14, rangePx: 230, speed: 1.08, angleDeg: 180, basePrice: 120, bossBadgeReq: 0, gripView: 'side', effectType: 'aoe_small', assetKey: 'pending:wpn_paper_plane', iconKey: 'pending:ico_paper_plane' },
  { id: 'wpn_spellbook_tho', classId: 'mage', tierReq: 2, rarity: 'green', nameTh: 'สมุดเวทอักษร “ท” ทหาร', power: 34, rangePx: 260, speed: 1.0, angleDeg: 180, basePrice: 680, bossBadgeReq: 0, gripView: 'side', effectType: 'aoe_medium', assetKey: 'pending:wpn_spellbook_tho', iconKey: 'pending:ico_spellbook_tho' },
  { id: 'wpn_mage_staff', classId: 'mage', tierReq: 3, rarity: 'red', nameTh: 'ไม้เท้าจอมเวท', power: 68, rangePx: 300, speed: 0.96, angleDeg: 180, basePrice: 2400, bossBadgeReq: 1, gripView: 'side', effectType: 'aoe_burst', assetKey: 'pending:wpn_mage_staff', iconKey: 'pending:ico_mage_staff' },

  // FIGHTER / sword (legacy fighter — ผู้ชายผมตั้ง)
  { id: 'wpn_broom', classId: 'sword', tierReq: 1, rarity: 'white', nameTh: 'ไม้กวาดโรงเรียน', power: 16, rangePx: 96, speed: 1.08, angleDeg: 180, basePrice: 120, bossBadgeReq: 0, gripView: 'side', effectType: 'sweep', assetKey: 'pending:wpn_broom', iconKey: 'pending:ico_broom' },
  { id: 'wpn_steel_ruler', classId: 'sword', tierReq: 2, rarity: 'green', nameTh: 'ไม้บรรทัดเหล็ก', power: 38, rangePx: 112, speed: 1.02, angleDeg: 180, basePrice: 700, bossBadgeReq: 0, gripView: 'side', effectType: 'slash_dash', assetKey: 'pending:wpn_steel_ruler', iconKey: 'pending:ico_steel_ruler' },
  { id: 'wpn_teacher_cane', classId: 'sword', tierReq: 3, rarity: 'red', nameTh: 'ไม้เรียวครู', power: 72, rangePx: 128, speed: 1.12, angleDeg: 180, basePrice: 2500, bossBadgeReq: 1, gripView: 'side', effectType: 'whip_crit', assetKey: 'pending:wpn_teacher_cane', iconKey: 'pending:ico_teacher_cane' },

  // ARCHER (ผู้หญิงผมสั้น)
  { id: 'wpn_baseball', classId: 'archer', tierReq: 1, rarity: 'white', nameTh: 'ลูกเบสบอล', power: 15, rangePx: 320, speed: 1.1, angleDeg: 180, basePrice: 120, bossBadgeReq: 0, gripView: 'side', effectType: 'single_fast', assetKey: 'pending:wpn_baseball', iconKey: 'pending:ico_baseball' },
  { id: 'wpn_slingshot', classId: 'archer', tierReq: 2, rarity: 'green', nameTh: 'หนังสติ๊ก', power: 36, rangePx: 360, speed: 1.05, angleDeg: 180, basePrice: 690, bossBadgeReq: 0, gripView: 'side', effectType: 'pierce_double', assetKey: 'pending:wpn_slingshot', iconKey: 'pending:ico_slingshot' },
  { id: 'wpn_bow', classId: 'archer', tierReq: 3, rarity: 'red', nameTh: 'ธนู', power: 70, rangePx: 420, speed: 1.0, angleDeg: 180, basePrice: 2450, bossBadgeReq: 1, gripView: 'side', effectType: 'pierce_multi', assetKey: 'pending:wpn_bow', iconKey: 'pending:ico_bow' },

  // TANK / guardian (legacy tank — ผู้ชายหัวเกรียน)
  { id: 'wpn_trash_lid', classId: 'guardian', tierReq: 1, rarity: 'white', nameTh: 'ฝาถังขยะ', power: 13, rangePx: 84, speed: 0.96, angleDeg: 180, basePrice: 120, bossBadgeReq: 0, gripView: 'side', effectType: 'parry_knock', assetKey: 'pending:wpn_trash_lid', iconKey: 'pending:ico_trash_lid' },
  { id: 'wpn_vertical_folder', classId: 'guardian', tierReq: 2, rarity: 'green', nameTh: 'แฟ้มเอกสาร (ถือแนวตั้งตบ)', power: 33, rangePx: 98, speed: 0.94, angleDeg: 180, basePrice: 680, bossBadgeReq: 0, gripView: 'side', orientation: 'vertical_slap', effectType: 'slap_stun', assetKey: 'pending:wpn_vertical_folder', iconKey: 'pending:ico_vertical_folder' },
  { id: 'wpn_spiked_shield', classId: 'guardian', tierReq: 3, rarity: 'red', nameTh: 'โล่มีหนาม', power: 65, rangePx: 110, speed: 0.9, angleDeg: 180, basePrice: 2400, bossBadgeReq: 1, gripView: 'side', effectType: 'reflect_slam', assetKey: 'pending:wpn_spiked_shield', iconKey: 'pending:ico_spiked_shield' }
]);

export function getWeaponById(weaponId) {
  return WEAPON_CATALOG.find((w) => w.id === weaponId) ?? null;
}

export function canEquipWeapon(character, weaponId) {
  const weapon = getWeaponById(weaponId);
  if (!weapon) return { ok: false, reason: 'WEAPON_NOT_FOUND' };
  const canonicalClass = normalizeClassId(character.classId);
  if (weapon.classId !== canonicalClass) {
    return { ok: false, reason: 'CLASS_MISMATCH', requiredClass: weapon.classId, actualClass: canonicalClass };
  }
  return { ok: true, weapon };
}

export function canBuyWeapon(character, weaponId, inventory = {}) {
  const weapon = getWeaponById(weaponId);
  if (!weapon) return { ok: false, reason: 'WEAPON_NOT_FOUND' };
  const canonicalClass = normalizeClassId(character.classId);
  if (weapon.classId !== canonicalClass) {
    return { ok: false, reason: 'CLASS_MISMATCH' };
  }
  if ((character.classTier ?? 1) < weapon.tierReq) {
    return { ok: false, reason: 'CLASS_TIER_TOO_LOW', requiredTier: weapon.tierReq };
  }
  const bossBadges = inventory.materials?.boss_badge ?? 0;
  if (weapon.bossBadgeReq > 0 && bossBadges < weapon.bossBadgeReq) {
    return { ok: false, reason: 'INSUFFICIENT_BOSS_BADGE', required: weapon.bossBadgeReq, have: bossBadges };
  }
  const coins = inventory.coins ?? 0;
  if (coins < weapon.basePrice) {
    return { ok: false, reason: 'INSUFFICIENT_COINS', required: weapon.basePrice, have: coins };
  }
  return { ok: true, weapon };
}

export function canPromoteClass(character, targetTier) {
  const currentTier = character.classTier ?? 1;
  const level = character.level ?? 1;
  if (targetTier !== currentTier + 1) {
    return { ok: false, reason: 'INVALID_TIER_SEQUENCE', currentTier, targetTier };
  }
  const cls = CLASS_REGISTRY[normalizeClassId(character.classId)];
  const tierDef = cls.tiers.find((t) => t.tier === targetTier);
  if (!tierDef) return { ok: false, reason: 'TIER_NOT_FOUND' };
  if (level < tierDef.minLevel) {
    return { ok: false, reason: 'LEVEL_TOO_LOW', requiredLevel: tierDef.minLevel, level };
  }
  const prevStats = computeCharacterStats(character);
  const nextStats = computeCharacterStats({ ...character, classTier: targetTier });
  return { ok: true, tierDef, diffPreview: diffStats(prevStats, nextStats) };
}

export function computeCharacterStats(character, weaponBonus = null) {
  const cls = CLASS_REGISTRY[normalizeClassId(character.classId)];
  const level = Math.max(1, Math.min(MAX_LEVEL, character.level ?? 1));
  const tier = Math.max(1, Math.min(3, character.classTier ?? 1));
  const tierMult = cls.tiers.find((t) => t.tier === tier)?.statMult ?? 1.0;

  const base = {
    hp: Math.round((cls.baseStats.hp + cls.growthPerLevel.hp * (level - 1)) * tierMult),
    mp: Math.round((cls.baseStats.mp + cls.growthPerLevel.mp * (level - 1)) * tierMult),
    atk: Math.round((cls.baseStats.atk + cls.growthPerLevel.atk * (level - 1)) * tierMult),
    matk: Math.round((cls.baseStats.matk + cls.growthPerLevel.matk * (level - 1)) * tierMult),
    def: Math.round((cls.baseStats.def + cls.growthPerLevel.def * (level - 1)) * tierMult),
    spd: Number((cls.baseStats.spd + cls.growthPerLevel.spd * (level - 1)).toFixed(3)),
    crit: Number(cls.baseStats.crit.toFixed(3))
  };

  if (weaponBonus) {
    base.atk += weaponBonus.atk ?? 0;
    base.matk += weaponBonus.matk ?? 0;
    base.def += weaponBonus.def ?? 0;
    base.hp += weaponBonus.hp ?? 0;
    base.crit = Number(Math.min(0.85, base.crit + (weaponBonus.crit ?? 0)).toFixed(3));
  }
  return base;
}

function diffStats(prev, next) {
  return Object.fromEntries(
    Object.keys(next).map((k) => [k, Number((next[k] - (prev[k] ?? 0)).toFixed(3))])
  );
}

/**
 * 8 Offensive Teacher Stands (v0.9.11: all offensive, no default element).
 */
export const STAND_REGISTRY = Object.freeze([
  { id: 'stand_math', subjectTh: 'คณิตศาสตร์', role: 'offensive', defaultElement: null, skillNameTh: 'สมการพิฆาต', pattern: 'geometry_triple_blast', hits: 3, basePower: 85, cooldownMs: 14000, assetKey: 'pending:stand_math_4f', vfxKey: 'pending:vfx_math_geom' },
  { id: 'stand_science', subjectTh: 'วิทยาศาสตร์', role: 'offensive', defaultElement: null, skillNameTh: 'ปฏิกิริยาลูกโซ่', pattern: 'flask_chain_poison_zone', hits: 2, basePower: 78, poisonDps: 18, zoneMs: 4500, cooldownMs: 15000, assetKey: 'pending:stand_science_4f', vfxKey: 'pending:vfx_sci_flask' },
  { id: 'stand_thai', subjectTh: 'ภาษาไทย', role: 'offensive', defaultElement: null, skillNameTh: 'อักขระพิฆาต', pattern: 'thai_glyph_fan_stun', hits: 5, basePower: 62, stunMs: 1100, fanStyle: 'fan_spread_v2', cooldownMs: 14500, assetKey: 'pending:stand_thai_4f', vfxKey: 'pending:vfx_thai_glyphs' },
  { id: 'stand_social', subjectTh: 'สังคมศึกษา', role: 'offensive', defaultElement: null, skillNameTh: 'ธรณีพิโรธ', pattern: 'fissure_stone_pillars', hits: 3, basePower: 88, armorBreakPct: 20, cooldownMs: 15500, assetKey: 'pending:stand_social_4f', vfxKey: 'pending:vfx_social_pillar' },
  { id: 'stand_pe', subjectTh: 'สุขศึกษาและพลศึกษา', role: 'offensive', defaultElement: null, skillNameTh: 'ลูกบอลทะลวงสนาม', pattern: 'ricochet_ball', maxBounces: 6, basePower: 74, cooldownMs: 13000, assetKey: 'pending:stand_pe_4f', vfxKey: 'pending:vfx_pe_ball' },
  { id: 'stand_art', subjectTh: 'ศิลปะ', role: 'offensive', defaultElement: null, skillNameTh: 'พายุพู่กัน', pattern: 'radial_paint_360', hits: 4, basePower: 70, radiusPx: 230, cooldownMs: 14000, assetKey: 'pending:stand_art_4f', vfxKey: 'pending:vfx_art_brush' },
  { id: 'stand_agri', subjectTh: 'การงานอาชีพ (ครูเกษตร)', role: 'offensive', defaultElement: null, skillNameTh: 'พฤกษาพิโรธ', pattern: 'roots_vines_giant_tree', basePower: 82, giantTreeUnlockPlus: 5, props: ['หมวกฟาง', 'ผ้าขาวม้า', 'จอบ'], cooldownMs: 16000, assetKey: 'pending:stand_agri_4f', vfxKey: 'pending:vfx_agri_vine' },
  { id: 'stand_english', subjectTh: 'ภาษาต่างประเทศ', role: 'offensive', defaultElement: null, skillNameTh: 'Alphabet Storm', pattern: 'homing_letters_az', hits: 8, basePower: 42, cooldownMs: 15000, assetKey: 'pending:stand_english_4f', vfxKey: 'pending:vfx_eng_az' }
]);

export function computeStandPower(standId, ownerLevel = 1, ownerClassTier = 1, standUpgrade = 0, requestedElement = null, featureFlags = {}) {
  const stand = STAND_REGISTRY.find((s) => s.id === standId);
  if (!stand) throw new Error(`Unknown standId: ${standId}`);
  const lvl = Math.max(1, Math.min(MAX_LEVEL, ownerLevel));
  const tierMult = 1 + (Math.max(1, Math.min(3, ownerClassTier)) - 1) * 0.25;
  const upg = Math.max(0, Math.min(MAX_UPGRADE_LEVEL, standUpgrade));
  const upgMult = 1 + upg * 0.14;
  const power = Math.round(stand.basePower * (1 + (lvl - 1) * 0.045) * tierMult * upgMult);
  const activeElement = featureFlags.teacherElements ? requestedElement : null;
  return {
    standId: stand.id,
    role: 'offensive',
    power,
    upgradeLevel: upg,
    element: activeElement,
    unlocksGiantTree: stand.id === 'stand_agri' && upg >= (stand.giantTreeUnlockPlus ?? 5)
  };
}

/**
 * Team Rally (รวมพล) — server-authoritative 3 -> 2 -> 1 sync controller.
 */
export class TeamRallyController {
  constructor(options = {}) {
    this.cooldownMs = options.cooldownMs ?? 180_000;
    this.retryCooldownMs = options.retryCooldownMs ?? 10_000;
    this.windowMs = options.windowMs ?? 3_000;
    this.graceLatencyMs = options.graceLatencyMs ?? 450;
    this.activeSession = null;
    this.nextAllowedAt = 0;
  }

  startOrPress({ mode, alivePlayerIds, playerId, nowMs, featureFlags = {} }) {
    if (mode === 'pvp') return { ok: false, reason: 'DISABLED_IN_PVP' };
    if (featureFlags.teamRally === false) return { ok: false, reason: 'FEATURE_DISABLED' };
    if (!alivePlayerIds.includes(playerId)) return { ok: false, reason: 'PLAYER_NOT_ALIVE' };

    if (!this.activeSession) {
      if (nowMs < this.nextAllowedAt) {
        return { ok: false, reason: 'ON_COOLDOWN', remainingMs: this.nextAllowedAt - nowMs };
      }
      this.activeSession = {
        startedAt: nowMs,
        deadlineAt: nowMs + this.windowMs + this.graceLatencyMs,
        requiredIds: [...new Set(alivePlayerIds)],
        pressedIds: new Set([playerId])
      };
    } else {
      if (nowMs > this.activeSession.deadlineAt) {
        this.activeSession = null;
        this.nextAllowedAt = nowMs + this.retryCooldownMs;
        return { ok: false, reason: 'WINDOW_EXPIRED', retryAfterMs: this.retryCooldownMs };
      }
      if (!this.activeSession.pressedIds.has(playerId)) {
        this.activeSession.pressedIds.add(playerId);
      }
    }

    const pressed = this.activeSession.pressedIds.size;
    const total = this.activeSession.requiredIds.length;
    const countdownSec = Math.max(0, Math.ceil((this.activeSession.deadlineAt - this.graceLatencyMs - nowMs) / 1000));

    if (pressed >= total) {
      const participants = [...this.activeSession.pressedIds];
      this.activeSession = null;
      this.nextAllowedAt = nowMs + this.cooldownMs;
      return {
        ok: true,
        triggered: true,
        pressed,
        total,
        participants,
        cooldownMs: this.cooldownMs,
        effect: {
          killNormalEnemies: true,
          eliteDamageRatio: 0.6,
          bossHpPercentDamage: 0.18
        }
      };
    }

    return { ok: true, triggered: false, pressed, total, countdownSec };
  }

  tick(nowMs) {
    if (this.activeSession && nowMs > this.activeSession.deadlineAt) {
      this.activeSession = null;
      this.nextAllowedAt = nowMs + this.retryCooldownMs;
      return { expired: true, retryAfterMs: this.retryCooldownMs };
    }
    return { expired: false };
  }
}
