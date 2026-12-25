/**
 * Deaw School Fighter (นักสู้โรงเรียนเดียว) — v0.9.11
 * Module: combat-ai-drops-v0.9.11.js
 * Attack priority & charge rules, elemental cycle & status caps,
 * 12 enemy archetypes, constrained Monster Generator, 6 stages,
 * Demon Lord 3-phase boss state machine, seasonal/night modifiers,
 * and strict 100%-verified drop table resolver.
 */

import { CLASS_REGISTRY, normalizeClassId } from './classes-and-weapons-v0.9.11.js';
import { ELEMENTS_CORE_4 } from './coop-economy-honor-v0.9.11.js';

/**
 * Attack button resolution order (Master Prompt Sec. 07):
 * revive -> parry -> pickup -> use/throw held item -> attack
 */
export function resolveAttackButtonAction(ctx) {
  if (ctx.nearbyDownedAllyId) return { action: 'revive', targetId: ctx.nearbyDownedAllyId };
  if (ctx.canParryIncoming) return { action: 'parry', windowMs: 220 };
  if (!ctx.heldObjectId && ctx.nearbyPickableId) return { action: 'pickup', targetId: ctx.nearbyPickableId };
  if (ctx.heldObjectId) return { action: 'use_or_throw', objectId: ctx.heldObjectId };
  return { action: 'attack' };
}

/**
 * Hold-to-charge input tracker (NO auto-repeat attack when holding button).
 */
export class AttackInputState {
  constructor() {
    this.isDown = false;
    this.pressedAtMs = 0;
    this.comboStep = 0;
    this.lastReleaseAtMs = 0;
  }

  onPress(nowMs) {
    if (this.isDown) return { ignored: true }; // never auto-repeat on hold
    this.isDown = true;
    this.pressedAtMs = nowMs;
    return { started: true };
  }

  onRelease(nowMs, classId) {
    if (!this.isDown) return { action: 'none' };
    this.isDown = false;
    const holdMs = Math.max(0, nowMs - this.pressedAtMs);
    const cls = CLASS_REGISTRY[normalizeClassId(classId)];
    const minHold = cls.chargeAttack.minHoldMs;

    if (holdMs >= minHold) {
      this.comboStep = 0;
      const ratio = Math.min(1, (holdMs - minHold) / Math.max(1, cls.chargeAttack.maxHoldMs - minHold));
      const mult = cls.chargeAttack.powerMultMin + ratio * (cls.chargeAttack.powerMultMax - cls.chargeAttack.powerMultMin);
      this.lastReleaseAtMs = nowMs;
      return { action: 'heavy_charge_release', holdMs, powerMult: Number(mult.toFixed(3)), mpCost: cls.chargeAttack.mpCost };
    }

    const comboWindowMs = 650;
    if (nowMs - this.lastReleaseAtMs <= comboWindowMs) {
      this.comboStep = (this.comboStep % cls.comboPattern.length) + 1;
    } else {
      this.comboStep = 1;
    }
    this.lastReleaseAtMs = nowMs;
    const move = cls.comboPattern[this.comboStep - 1];
    return { action: 'combo_hit', step: this.comboStep, move };
  }
}

/**
 * Elemental cycle: fire > wind > earth > water > fire (130% / 100% / 70%)
 */
export const ELEMENT_ADVANTAGE = Object.freeze({
  fire: 'wind',
  wind: 'earth',
  earth: 'water',
  water: 'fire'
});

export function getElementalMultiplier(atkElem, defElem, adv = 1.3, neutral = 1.0, dis = 0.7) {
  if (!atkElem || !defElem) return neutral;
  if (ELEMENT_ADVANTAGE[atkElem] === defElem) return adv;
  if (ELEMENT_ADVANTAGE[defElem] === atkElem) return dis;
  return neutral;
}

export const ALL_ABILITY_POOL = Object.freeze([
  'stun', 'lifesteal', 'poison', 'burn', 'slow', 'bleed', 'armor_break', 'atk_down',
  'knockback', 'knockdown', 'silence', 'blind', 'reflect', 'regen', 'berserk', 'dodge',
  'crit', 'shield', 'summon', 'clone', 'dash', 'warp', 'death_explode', 'counter',
  'elem_resist', 'stand_dampen'
]);

const HARD_CC_ABILITIES = new Set(['stun', 'silence', 'blind', 'knockdown']);

export const ENEMY_ARCHETYPES_12 = Object.freeze([
  { id: 'enn_ban_boy', nameTh: 'ผู้บ่าวไทบ้าน', role: 'grunt' },
  { id: 'enn_mech', nameTh: 'ทรงช่าง', role: 'bruiser' },
  { id: 'enn_song_a', nameTh: 'ทรงเอ', role: 'skirmisher' },
  { id: 'enn_biker', nameTh: 'เด็กแว้น', role: 'dasher' },
  { id: 'enn_gangster', nameTh: 'นักเลง', role: 'grunt' },
  { id: 'enn_gamble', nameTh: 'แก๊งเว็บพนัน', role: 'ranged_debuff' },
  { id: 'enn_beggar', nameTh: 'ขอทาน', role: 'trickster' },
  { id: 'enn_skoy', nameTh: 'สก๊อย/ทรงซ้อ', role: 'support_speed' },
  { id: 'enn_truant', nameTh: 'เด็กโดดเรียน', role: 'evader' },
  { id: 'enn_revver', nameTh: 'สายบิด', role: 'rush' },
  { id: 'enn_parade', nameTh: 'แก๊งรถแห่', role: 'aoe_buffer' },
  { id: 'enn_cart', nameTh: 'รถเข็นหน้าโรงเรียน', role: 'heavy_tank' }
]);

export const STAGES_6 = Object.freeze([
  { id: 1, nameTh: 'ลานเสาธง', recLevel: [1, 10], allowElite: false, miniboss: 'หัวโจกประจำห้อง', boss: 'หัวหน้าแก๊งนักเลง', hasRoofCover: false },
  { id: 2, nameTh: 'อาคารเรียน', recLevel: [10, 20], allowElite: true, miniboss: 'แอดมินแก๊งบัตรเติมเงิน', boss: 'เจ้าพ่อเว็บพนัน', hasRoofCover: true },
  { id: 3, nameTh: 'ห้องสมุด', recLevel: [20, 30], allowElite: true, miniboss: 'หัวหน้าแก๊งท่อดัง', boss: 'เด็กแว้นตัวตึง', hasRoofCover: true },
  { id: 4, nameTh: 'โรงอาหาร', recLevel: [30, 45], allowElite: true, miniboss: 'เจ้าพ่อรถเข็น', boss: 'ทรงช่างใหญ่', hasRoofCover: true },
  { id: 5, nameTh: 'สนามบาส', recLevel: [45, 65], allowElite: true, miniboss: 'ดีเจหน้าเสาธง', boss: 'หัวหน้าแก๊งรถแห่', hasRoofCover: false },
  { id: 6, nameTh: 'ดาดฟ้าอาคารเก่า', recLevel: [65, 99], allowElite: true, miniboss: 'รองหัวหน้าแก๊งโดดเรียน', boss: 'จอมมาร', hasRoofCover: false }
]);

function makeSeededRng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

/**
 * Constrained Monster Generator with field locks and unfair-CC limiter.
 */
export function generateMonster({ seed = 42, tier = 'normal', locks = {}, maxAbilities = 2, featureFlags = {} }) {
  const rng = makeSeededRng(seed);
  const pick = (arr) => arr[Math.floor(rng() * arr.length)];
  const archetype = locks.archetypeId
    ? ENEMY_ARCHETYPES_12.find((a) => a.id === locks.archetypeId) ?? pick(ENEMY_ARCHETYPES_12)
    : pick(ENEMY_ARCHETYPES_12);

  const elemPool = featureFlags.specialElementWeapons
    ? [...ELEMENTS_CORE_4, 'light', 'dark', 'ice', 'lightning']
    : ELEMENTS_CORE_4;

  const pickedAbilities = [];
  let hardCcCount = 0;
  const maxHardCc = tier === 'boss' || tier === 'major_boss' ? 2 : 1;

  const desiredCount = locks.abilities ? locks.abilities.length : Math.min(maxAbilities, tier === 'normal' ? 0 : tier === 'strong' ? 1 : 2);
  const pool = locks.abilities ? [...locks.abilities] : [...ALL_ABILITY_POOL];

  for (let i = 0; i < 40 && pickedAbilities.length < desiredCount && pool.length > 0; i++) {
    const idx = locks.abilities ? 0 : Math.floor(rng() * pool.length);
    const ab = pool.splice(idx, 1)[0];
    if (HARD_CC_ABILITIES.has(ab) && hardCcCount >= maxHardCc) continue;
    if (!pickedAbilities.includes(ab)) {
      pickedAbilities.push(ab);
      if (HARD_CC_ABILITIES.has(ab)) hardCcCount += 1;
    }
  }

  return {
    id: `mob_${seed}_${archetype.id}`,
    archetypeId: archetype.id,
    nameTh: archetype.nameTh,
    tier,
    bodyType: locks.bodyType ?? pick(['slim', 'normal', 'bulk']),
    skinTone: locks.skinTone ?? pick(['light', 'medium', 'tan', 'dark']),
    hairStyle: locks.hairStyle ?? pick(['short', 'spiky', 'undercut', 'bob', 'ponytail']),
    shirtColor: locks.shirtColor ?? pick(['#2f4858', '#6b2737', '#355c4a', '#4a4e69', '#8c5a3c']),
    weaponType: locks.weaponType ?? pick(['pipe', 'plank', 'chain', 'bat', 'none']),
    vehicle: locks.vehicle ?? (archetype.id === 'enn_biker' ? 'scooter' : 'none'),
    scale: locks.scale ?? Number((0.92 + rng() * 0.24).toFixed(2)),
    element: locks.element ?? pick(elemPool),
    abilities: pickedAbilities,
    hardCcCapped: hardCcCount <= maxHardCc,
    assetKey: `pending:mob_${archetype.id}`
  };
}

/**
 * Seasonal / Weather + Night modifiers (Master Prompt Sec. 10).
 * Rain never passes through roof cover.
 */
export function computeEnvironmentModifiers({ season = 'summer', weather = 'clear', isNight = false, underRoof = false }) {
  const mod = {
    enemyHpMult: 1.0,
    enemyAtkMult: 1.0,
    expMult: 1.0,
    coinMult: 1.0,
    firePowerMult: 1.0,
    waterPowerMult: 1.0,
    playerSpeedMult: 1.0,
    groundSlippery: false,
    rainVisible: false,
    windPushX: 0,
    fogVisionMult: 1.0,
    lightningWarningRadiusPx: 0
  };
  if (weather === 'sunny' || season === 'summer') mod.firePowerMult = 1.15;
  if (weather === 'rain') {
    mod.rainVisible = !underRoof;
    if (!underRoof) {
      mod.groundSlippery = true;
      mod.waterPowerMult = 1.2;
    }
  }
  if (weather === 'storm') {
    mod.rainVisible = !underRoof;
    mod.lightningWarningRadiusPx = underRoof ? 0 : 75;
    mod.waterPowerMult = underRoof ? 1.0 : 1.25;
  }
  if (weather === 'snow') mod.playerSpeedMult = 0.86;
  if (weather === 'gust') mod.windPushX = underRoof ? 0 : 38;
  if (weather === 'fog') mod.fogVisionMult = 0.65;

  if (isNight) {
    mod.enemyHpMult = 1.15;
    mod.enemyAtkMult = 1.2;
    mod.expMult = 1.25;
    mod.coinMult = 1.2;
  }
  return mod;
}

/**
 * Demon Lord 3-Phase Boss State Machine (disabled in PvP).
 * Outfit note: khaki short-sleeve shirt & LONG pants ONLY, no official insignia.
 */
export function evaluateDemonLordPhase({ mode, hp, maxHp, currentPhase = 1, rng = Math.random }) {
  if (mode === 'pvp') return { allowed: false, reason: 'DEMON_LORD_FORBIDDEN_IN_PVP' };
  const ratio = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
  let phase = 1;
  if (ratio < 0.35) phase = 3;
  else if (ratio < 0.70) phase = 2;

  const elementPool = ['fire', 'wind', 'earth', 'water'];
  return {
    allowed: true,
    phase,
    phaseChanged: phase !== currentPhase,
    telegraphMs: phase === 1 ? 1400 : phase === 2 ? 1100 : 850,
    canSummonAdds: phase >= 2,
    canElementShift: phase >= 2,
    comboAttackUnlocked: phase === 3,
    nextElement: phase >= 2 ? elementPool[Math.floor(rng() * elementPool.length)] : 'fire',
    outfitPolicy: 'khaki_long_pants_no_insignia'
  };
}

/**
 * Drop rarity tables (Master Prompt Sec. 11) — order: white / green / red / gold
 * Must sum to 100%; major_boss & final_demon_lord guaranteed >= 30% gold.
 */
export const DROP_TABLES_PCT = Object.freeze({
  normal:           { white: 85, green: 15, red: 0,  gold: 0  },
  strong:           { white: 65, green: 30, red: 5,  gold: 0  },
  elite:            { white: 35, green: 45, red: 20, gold: 0  },
  miniboss:         { white: 0,  green: 65, red: 30, gold: 5  },
  boss:             { white: 0,  green: 30, red: 55, gold: 15 },
  major_boss:       { white: 0,  green: 0,  red: 65, gold: 35 },
  final_demon_lord: { white: 0,  green: 0,  red: 50, gold: 50 }
});

export function validateDropTables(tables = DROP_TABLES_PCT) {
  const errors = [];
  for (const [tier, dist] of Object.entries(tables)) {
    const sum = (dist.white ?? 0) + (dist.green ?? 0) + (dist.red ?? 0) + (dist.gold ?? 0);
    if (sum !== 100) errors.push(`Drop table "${tier}" sums to ${sum}%, expected 100%.`);
    if ((tier === 'major_boss' || tier === 'final_demon_lord') && (dist.gold ?? 0) < 30) {
      errors.push(`Drop table "${tier}" gold rate ${dist.gold}% violates >= 30% rule.`);
    }
  }
  return { ok: errors.length === 0, errors };
}

export function rollMonsterDrop({ tier, enemyLevel = 1, featureFlags = {}, rng = Math.random, alreadyClaimedDropIds = null, dropEventId = null }) {
  if (alreadyClaimedDropIds && dropEventId) {
    if (alreadyClaimedDropIds.has(dropEventId)) {
      return { ok: false, reason: 'DROP_ALREADY_CLAIMED' };
    }
    alreadyClaimedDropIds.add(dropEventId);
  }
  const dist = DROP_TABLES_PCT[tier];
  if (!dist) throw new Error(`Unknown enemy tier: ${tier}`);

  const roll = rng() * 100;
  let rarity = 'white';
  if (roll < dist.white) rarity = 'white';
  else if (roll < dist.white + dist.green) rarity = 'green';
  else if (roll < dist.white + dist.green + dist.red) rarity = 'red';
  else rarity = 'gold';

  const allowedElements = featureFlags.specialElementWeapons
    ? [...ELEMENTS_CORE_4, 'light', 'dark', 'ice', 'lightning']
    : [...ELEMENTS_CORE_4];

  const isMinibossPlus = ['miniboss', 'boss', 'major_boss', 'final_demon_lord'].includes(tier);
  const pickedElement = allowedElements[Math.floor(rng() * allowedElements.length)];

  return {
    ok: true,
    coins: Math.round(18 + enemyLevel * (isMinibossPlus ? 14 : 4)),
    guaranteedEquipment: isMinibossPlus ? { rarity, level: enemyLevel, element: pickedElement } : null,
    bossBadge: isMinibossPlus ? 1 : 0,
    expBookChance: rng() < (isMinibossPlus ? 0.65 : 0.14) ? (enemyLevel >= 40 ? 'book_exp_lv3' : enemyLevel >= 15 ? 'book_exp_lv2' : 'book_exp_lv1') : null
  };
}
