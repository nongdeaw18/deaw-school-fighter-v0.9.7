import {applyStatus,elementalStatusPassives} from "./status-effects.js";
import {stoneRules,stoneId,STONE_ELEMENTS,stoneAvailable} from "./elemental.js";
import {matchingRules,ruleTargets,sheetFor,visualLife} from "./sprite-effects.js";
import {
  level,
  grant,
  give,
  normalize,
  byId,
  enabled,
  clone,
  itemStats,
  owned,
  CLASSES,
  LOOKS,
  STANDS,
} from "./data.js";
export const W = 1280,
  H = 720;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  unit = (x, y) => {
    const d = Math.hypot(x, y) || 1;
    return { x: x / d, y: y / d };
  },
  rand = (a, b) => a + Math.random() * (b - a),
  pick = (a) => a[Math.floor(Math.random() * a.length)];
export function facingHit(a, b, range, angle = 180) {
  const dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy);
  if (d > range) return false;
  if (d < 1) return true;
  const f = unit(a.fx ?? 1, a.fy ?? 0);
  return (dx * f.x + dy * f.y) / d >= Math.cos((angle * Math.PI) / 360) - 1e-8;
}
export function combatant(profile, cfg, opts = {}) {
  const st = itemStats(profile, cfg),
    look = byId(cfg.looks, profile.look) || LOOKS[0],
    cls = byId(cfg.classes, profile.cls) || CLASSES[0],
    weapon = byId(cfg.items, profile.equipped?.weapon),
    auraItem = byId(cfg.items, profile.equipped?.aura),
    wEl = profile.gear?.[profile.equipped?.weapon]?.element,
    aEl = profile.gear?.[profile.equipped?.aura]?.element || auraItem?.element || (auraItem?.id === "aura" ? "light" : null);
  return {
    id: profile.username,
    name: profile.nickname || profile.username,
    element: (wEl && cfg.flags[wEl]) ? wEl : (aEl && cfg.flags[aEl] ? aEl : null),
    auraElement: (aEl && cfg.flags[aEl]) ? aEl : null,
    god: String(profile?.nickname || profile?.username || "").trim() === "999",
    team: 0,
    profile: clone(profile),
    look: clone(look),
    hair: profile.hair || look.hair,
    hairColor: profile.hairColor,
    avatar: profile.avatar,
    cls: cls.id,
    weapon: weapon?.id,
    style: weapon?.style || "melee",
    range:
      weapon?.range ||
      105,
    angle: weapon?.angle ?? 180,
    stand: profile.stand || STANDS[1].id,
    hp: st.hp,
    maxHp: st.hp,
    atk: st.atk,
    def: st.def,
    baseHp: st.hp,
    baseAtk: st.atk,
    baseDef: st.def,
    speed: st.speed,
    aspd:st.aspd,crit:st.crit,pierce:st.pierce,lifesteal:st.lifesteal,knockbackResist:st.knockbackResist,hpRegen:st.hpRegen,energyRegen:st.energyRegen,
    x: 150,
    y: 390,
    fx: 1,
    fy: 0,
    energy: 100,
    scale: 1,
    down: false,
    revive: 0,
    cd: 0,
    scd: 0,
    dash: 0,
    dashCd: 0,
    dashFx: 1,
    dashFy: 0,
    anim: 0,
    walk: 0,
    jump: 0,
    status: {},
    holding: null,
    bot: false,
    score: 0,
    ...opts,
  };
}
function enemy(cfg, m, boss, stage, i, n) {
  let b = boss ? byId(cfg.bosses, boss) : null,
    hp = (b?.hp || m.hp) * stage.difficulty;
  return {
    id: "enemy-" + n + "-" + i,
    name: b?.name || m.name,
    team: 1,
    enemy: true,
    boss: !!b,
    identity: b?.id,
    weapon: b?.weapon || m.weapon,
    look: {
      hair: m.hair,
      skin: "#e8ac7b",
      shirt: m.color,
      bottom: m.bottom,
      female: m.id === "sao",
    },
    hair: m.hair,
    hairColor: m.hairColor,
    element: b?.element || m.element,
    traits: m.abilities || [],
    chance: m.chance,
    duration: m.duration,
    potency: m.power,
    hp,
    maxHp: hp,
    atk: (b?.atk || m.atk) * stage.difficulty,
    def: b?.def || m.def,
    speed: b?.speed || m.speed,
    x: rand(860, 1190),
    y: rand(260, 595),
    fx: -1,
    fy: 0,
    style: m.style,
    range: m.style === "ranged" ? 320 : 75,
    angle: 180,
    scale: b?.scale || m.scale || 1,
    cd: 0,
    scd: 3,
    anim: 0,
    walk: 0,
    jump: 0,
    down: false,
    status: {},
    loot: b?.loot || m.loot,
    dropChance: b ? 1 : m.dropChance || 0.4,
    monster: m.id,
    skill1: b?.skill1,
    skill2: b?.skill2,
    sprite: b?.sprite || m.sprite,
    portrait: b?.portrait || m.portrait,
    frameUrls: b?.frameUrls || m.frameUrls,
    rows: b?.rows || m.rows,
    cols: b?.cols || m.cols,
    revive: 0,
  };
}
export function newMatch(cfg, stageId, mode, players, options = {}) {
  const stage = clone(
    byId(cfg.stages, stageId) || enabled(cfg.stages)[0] || cfg.stages[0],
  );
  if (stage.layout === "route" && mode !== "pvp" && stage.bounds.maxX === 1225)
    stage.bounds.maxX = 1740;
  const p = players.map((p, i) =>
    combatant(p, cfg, {
      x: 170 + i * 55,
      y: Math.max(stage.bounds.minY + 20, Math.min(stage.bounds.maxY - 20, 460 + i * 38)),
      team: mode === "pvp" ? i : 0,
      bot: !!p.bot,
    }),
  );
  if (options.balance && mode === "pvp")
    for (const a of p) {
      a.hp = a.maxHp = 130;
      a.atk = 22;
      a.def = 7;
      a.speed = 210;
      for(const k of ["aspd","crit","pierce","lifesteal","knockbackResist","hpRegen","energyRegen"])a[k]=0;
    }
  if (mode === "pvp")
    p.forEach((a, i) => {
      a.x = i % 2 ? 1050 : 220;
      a.y = 290 + Math.floor(i / 2) * 100;
      a.fx = i % 2 ? -1 : 1;
    });
  for (const [i, a] of p.entries()) {
    if (stage.playerSpawns?.[i] && mode !== "pvp")
      Object.assign(a, {
        x: stage.playerSpawns[i].x,
        y: stage.playerSpawns[i].y,
      });
    bound({ stage }, a);
  }
  let m = {
    cfg,
    stage,
    mode,
    players: p,
    enemies: [],
    loot: [],
    props: [],
    projectiles: [],
    effects: [],
    wave: 1,
    waves: Math.max(1, stage.waves || 3),
    clock: 0,
    transition: Math.max(1, stage.tipSeconds || 3),
    ended: false,
    winner: null,
    rewards: {},
    seq: 0,
    options,
    feed: [],
    overlayQueue: [],
    activeOverlays: [],
  };
  for (const a of p)
    m.rewards[a.id] = { coins: 0, loot: {}, used: {}, kills: 0 };
  const t = cfg.settings;
  m.season =
    t.season === "auto" ? pick(["summer", "rainy", "winter"]) : t.season;
  const availWeathers = (cfg.weathers || []).filter(
    (w) => w.enabled !== false && (!Array.isArray(w.stages) || !w.stages.length || w.stages.includes(stage.id)),
  );
  m.resolvedViewMode = "2d";
  m.activeTemplate = null;
  m.allyBase = null;
  m.enemyBase = null;
  m.pendingQuiz = null;
  let chosenWeatherId = "rain";
  if (cfg.flags.weather !== false && stage.allowWeather !== false && mode !== "pvp") {
    const abnormal = availWeathers.filter((w) => !["clear", "sun"].includes(w.id) && !["clear", "sun"].includes(w.effectType));
    if (t.weather === "auto" || ["clear", "sun"].includes(t.weather)) {
      const seasonList = {
        summer: ["wind", "storm"],
        rainy: ["rain", "storm"],
        winter: ["snow", "fog"],
      }[m.season] || ["rain", "storm", "snow", "wind", "fog"];
      const pool = abnormal.filter((w) => seasonList.includes(w.effectType || w.id) || !["wind", "rain", "storm", "snow", "fog"].includes(w.id));
      const picked = pick(pool.length ? pool : abnormal);
      chosenWeatherId = picked?.id || pick(["rain", "storm", "snow", "wind", "fog"]);
    } else {
      const exact = availWeathers.find((w) => w.id === t.weather);
      chosenWeatherId = exact ? exact.id : t.weather;
    }
  }
  const weatherObj = (cfg.weathers || []).find((w) => w.id === chosenWeatherId);
  m.weatherId = chosenWeatherId;
  m.weather = weatherObj?.effectType || chosenWeatherId;
  m.night =
    mode !== "pvp" &&
    cfg.flags.night &&
    (t.time === "night" || (t.time === "auto" && Math.random() < 0.3));
  m.rally = { until: 0, ready: 0, ids: [] };
  m.bet =
    mode === "pvp" && cfg.flags.wager ? wager(cfg, players.map(level)) : 0;
  if (mode !== "pvp") spawnWave(m);
  else m.waves = 1;
  return m;
}
function applyStageTemplate(m) {
  const chain = [m.stage.template1, m.stage.template2, m.stage.template3].filter(Boolean);
  if (!chain.length) {
    m.activeTemplate = null;
    m.allyBase = null;
    m.enemyBase = null;
    m.pendingQuiz = null;
    return;
  }
  const tplId =
    m.stage.templateSequenceMode === "random"
      ? pick(chain)
      : chain[(m.wave - 1) % chain.length];
  const tpl = (m.cfg?.templates || []).find((x) => x.id === tplId && x.enabled !== false);
  m.activeTemplate = tpl || null;
  if (!tpl) return;
  if (tpl.viewMode) {
    m.resolvedViewMode = "2d";
  }
  if (tpl.gravity > 0) m.stage.gravity = tpl.gravity;
  if (tpl.windDirection) m.stage.windDirection = tpl.windDirection;
  if (tpl.windStrength >= 0) m.stage.windStrength = tpl.windStrength;
  for (const flag of ["allowJump", "allowThrow", "allowStand", "allowSkill", "allowWeather", "allowDrop"]) {
    if (typeof tpl[flag] === "boolean") m.stage[flag] = tpl[flag];
  }
  m.allyBase = null;
  m.enemyBase = null;
  m.pendingQuiz = null;
  m.resolvedViewMode = "2d";
}
function spawnWave(m) {
  applyStageTemplate(m);
  const pool = enabled(m.cfg.monsters);
  if (!pool.length) return;
  const minLv = Math.max(1, Number(m.stage.monsterMinLv || 1));
  const maxLv = Math.max(minLv, Number(m.stage.monsterMaxLv || 10));
  let list = pool.filter((x) => m.stage.pool?.includes(x.id));
  if (!list.length) list = pool;
  const lvFiltered = list.filter((x) => {
    const xl = Number(x.level || 1);
    return xl >= minLv && xl <= maxLv;
  });
  const waveFrac = Math.min(1, m.wave / Math.max(1, m.waves || 5));
  const botStepMul = [0.65, 0.80, 0.95, 1.10, 1.25][Math.min(4, Math.max(0, (m.wave || 1) - 1))];
  const humanLead = m.players.find((pl) => !pl.bot);
  for (const pl of m.players) {
    if (pl.bot && !pl.enemy && pl.baseAtk) {
      const targetAtk = humanLead ? Math.min(pl.baseAtk * botStepMul, Math.max(pl.baseAtk * 0.65, humanLead.atk * botStepMul * 0.85)) : pl.baseAtk * botStepMul;
      pl.atk = Math.max(4, Math.round(targetAtk));
      pl.def = Math.max(1, Math.round((pl.baseDef || pl.def) * botStepMul));
      const newMax = Math.max(60, Math.round((pl.baseHp || pl.maxHp) * botStepMul));
      const ratio = pl.maxHp > 0 ? pl.hp / pl.maxHp : 1;
      pl.maxHp = newMax;
      if (!pl.down) pl.hp = Math.min(newMax, Math.max(1, Math.round(newMax * ratio)));
    }
  }
  const waveCapLv = Math.max(minLv, Math.round(minLv + (maxLv - minLv) * waveFrac));
  const waveFloorLv = Math.max(minLv, Math.round(minLv + (maxLv - minLv) * Math.max(0, waveFrac - 0.25)));
  const pickPool = lvFiltered.length ? lvFiltered : list;
  if (m.mode === "boss_hunt") {
    const miniTpl = byId(pool, "enemy_mini") || pick(pool);
    const miniCount = m.wave < m.waves ? Math.min(3, 1 + Math.floor(m.wave / 2)) : 1;
    m.enemies = Array.from({ length: miniCount }, (_, i) => {
      const a = enemy(m.cfg, miniTpl, null, m.stage, i, m.wave);
      const rolledLv = maxLv;
      const lvMul = 1 + (rolledLv - 1) * 0.08;
      a.rank = "mini";
      a.boss = true;
      a.skill1 = "พุ่งชน";
      a.scale = 1.25;
      a.hp = a.maxHp = Math.round(a.hp * lvMul * 2.6);
      a.atk = Math.round(a.atk * lvMul * 1.35);
      a.def = Math.round(a.def * lvMul);
      a.name = (m.stage.mini || miniTpl.name || "มินิบอส") + " Lv." + rolledLv;
      return a;
    });
    if (m.wave === m.waves) {
      const bossId = m.stage.randomBoss || m.stage.bossMode === "random"
        ? pick(enabled(m.cfg.bosses).filter((b) => b.random !== false))?.id
        : m.stage.boss;
      const b = byId(m.cfg.bosses, bossId) || enabled(m.cfg.bosses)[0];
      if (b && b.enabled !== false) {
        m.enemies.push(enemy(m.cfg, byId(pool, b.monster) || pool[0], b.id, m.stage, miniCount, m.wave));
      }
    }
    return;
  }
  const newMobPool = pool.filter((x) => /^enemy_\d+$/.test(String(x.id || "")));
  const wavePool = m.wave <= 2 && newMobPool.length ? newMobPool : pickPool;
  const baseCount = Number(m.stage.monsterSpawnCount || (1 + m.wave + m.players.length));
  const n = Math.min(12, Math.max(1, baseCount));
  m.enemies = Array.from({ length: n }, (_, i) => {
    const baseMon = m.stage.randomMonsters !== false ? pick(wavePool) : pick(wavePool.slice(0, m.wave));
    const eObj = enemy(m.cfg, baseMon, null, m.stage, i, m.wave);
    const rolledLv = waveFloorLv + Math.floor(Math.random() * (waveCapLv - waveFloorLv + 1));
    const lvMul = 1 + (rolledLv - 1) * 0.08;
    eObj.level = rolledLv;
    eObj.hp = eObj.maxHp = Math.round(eObj.hp * lvMul);
    eObj.atk = Math.round(eObj.atk * lvMul);
    eObj.def = Math.round(eObj.def * lvMul);
    eObj.name = `${eObj.name} Lv.${rolledLv}`;
    return eObj;
  });
  if ((m.stage.randomMiniBoss !== false && m.wave >= 2 && (m.wave === 3 || Math.random() < 0.45)) && m.enemies.length) {
    const a = m.enemies[0];
    a.rank = "mini";
    a.name = (m.stage.mini || "มินิบอส") + " Lv." + maxLv;
    a.scale = 1.4;
    a.boss = true;
    a.skill1 = "พุ่งชน";
    a.hp = a.maxHp = Math.round(a.hp * 3.5);
    a.atk = Math.round(a.atk * 1.45);
  }
  if (m.wave === 4)
    for (let a of m.enemies.slice(0, m.stage.eliteCap)) {
      a.rank = "elite";
      a.hp *= 2;
      a.scale = 1.3;
      a.name = "Elite " + a.name;
    }
  if (m.activeTemplate?.genre === "boss_rush" && m.cfg.bosses?.length) {
    const b = pick(enabled(m.cfg.bosses));
    if (b) {
      m.enemies.push(enemy(m.cfg, byId(pool, b.monster) || pool[0], b.id, m.stage, n + 1, m.wave));
    }
  }
  if (m.wave === m.waves) {
    let id =
      m.stage.randomBoss || m.stage.bossMode === "random"
        ? pick(enabled(m.cfg.bosses).filter((b) => b.random !== false))?.id
        : m.stage.boss;
    let b = byId(m.cfg.bosses, id);
    if (b && b.enabled !== false)
      m.enemies.push(
        enemy(
          m.cfg,
          byId(pool, b.monster) || pool[0],
          b.id,
          m.stage,
          n,
          m.wave,
        ),
      );
  }
  for (const a of m.enemies) {
    const v = byId(pool, a.monster),
      k = v?.strength || 1;
    a.hp *= k * (m.night ? m.cfg.settings.nightHP : 1);
    a.maxHp = a.hp;
    a.atk *= k * (m.night ? m.cfg.settings.nightAtk : 1);
    a.rank ??= a.boss
      ? a.identity === "b6"
        ? "final"
        : m.stage.boss === "b5"
          ? "big"
          : "boss"
      : "normal";
    if (a.rank === "normal" && m.wave < 3) a.traits = [];
    if (a.boss && m.stage.bossSpawn) {
      a.x = m.stage.bossSpawn.x;
      a.y = m.stage.bossSpawn.y;
    }
    if (a.rank === "mini")
      a.traits =
        [
          ["knockback"],
          ["teleport"],
          ["stun"],
          ["slow"],
          ["silence"],
          ["lifesteal"],
        ][+m.stage.id.slice(1) - 1] || [];
    if (!m.cfg.flags[a.element]) a.element = null;
  }
  if (
    m.cfg.events?.some(
      (x) => x.id === "demon" && x.enabled && Math.random() < x.chance,
    )
  )
    hazard(m, true);
  const spots = m.stage.spawns || [];
  for (let i = 0; i < m.enemies.length; i++) {
    let pt = spots[i % spots.length];
    if (pt && Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
      m.enemies[i].x = pt.x + (i % 3) * 22;
      m.enemies[i].y = pt.y + (i % 2) * 18;
    }
  }
}
const targets = (m, a) =>
  [...m.players, ...m.enemies].filter(
    (b) => b !== a && !b.down && b.hp > 0 && b.team !== a.team,
  );
const allies = (m, a) => m.players.filter((b) => b.team === a.team && b !== a);
const effect = (m, e) => m.effects.push({ life: 0.35, maxLife: 0.35, ...e });

export function wager(c, levels) {
  let t = c.settings;
  return Math.min(
    t.maxBet,
    t.baseBet + (Math.max(...levels) - Math.min(...levels)) * t.levelBet,
  );
}
const cycle = ["fire", "wind", "earth", "water"];
export function factor(a, b, t) {
  let i = cycle.indexOf(a),
    j = cycle.indexOf(b);
  if (i < 0 || j < 0) return 1;
  return [1, t.strong, 1, t.weak][(j - i + 4) % 4];
}
export function hazard(m, demon = false) {
  return;
}
export function reward(m, a, b) {
  let r = m.rewards[a.id];
  if (!r) return;
  r.kills++;
  if (!b.enemy) return;
  let t = m.cfg.settings;
  r.coins += Math.round((b.boss ? 180 : 20) * (m.night ? t.nightGold : 1));
  if (b.boss) m.feed.push("กำจัด " + b.name);
  return;
  function drop(item, extra = {}) {
    m.loot.push({
      id: "drop" + ++m.seq,
      item,
      x: b.x + rand(-16, 16),
      y: b.y,
      quantity: 1,
      ...extra,
    });
  }
  drop("coins", {
    quantity: Math.round((b.boss ? 180 : 20) * (m.night ? t.nightGold : 1)),
  });
  t.bookRates.forEach((v, i) => {
    if (Math.random() < v) drop("book" + (i + 1));
  });
  if (Math.random() < t.potionRate)
    drop(pick(["juice", "energy", "milk", "snack", "elixir"]));
  if (b.boss) {
    drop("seal");
    if(m.stage.level>=30&&Math.random()<stoneRules(m.cfg).goldBossDropChance){
      const choices=Object.keys(STONE_ELEMENTS).map(e=>byId(m.cfg.items,stoneId(e,3))).filter(it=>stoneAvailable(m.cfg,it));
      if(choices.length)drop(pick(choices).id);
    }
    m.feed.push("กำจัด " + b.name);
  }
  if (b.boss || Math.random() < b.dropChance) {
    let roll = Math.random() * 100,
      rarity = (t.drop[b.rank] || t.drop.normal).findIndex(
        (v) => (roll -= v) < 0,
      );
    const pool = enabled(m.cfg.items).filter(
      (x) =>
        ["weapon", "outfit"].includes(x.category) &&
        !x.showOnly && !x.legacyWeapon &&
        (!x.tier || (x.requiredLevel||1)<=m.stage.level),
    );
    const it = pick(pool);
    if (it)
      drop(it.id, {
        gear: true,
        rarity: Math.max(0, rarity),
        element: "",
      });
  }
}
function collect(m) {
  for (const l of [...m.loot]) {
    let p = m.players
      .filter(
        (a) =>
          !a.down &&
          dist(a, l) <
            (a.profile?.equipped?.pet?.startsWith("monkey") ? 130 : 64),
      )
      .sort((a, b) => dist(a, l) - dist(b, l))[0];
    if (!p) continue;
    let r = m.rewards[p.id];
    if (l.item === "coins") r.coins += l.quantity;
    else if (l.gear) (r.gear ??= []).push(l);
    else r.loot[l.item] = (r.loot[l.item] || 0) + l.quantity;
    m.loot.splice(m.loot.indexOf(l), 1);
    m.feed.push(
      p.name +
        " + " +
        (byId(m.cfg.items, l.item)?.name || l.quantity + " เหรียญ"),
    );
  }
}
function damage(m, a, b, power, passives = []) {
  if (b.hp <= 0) return;
  if (b.immune > m.clock || b.god || (b.status.dodge && Math.random() < 0.25)) return;
  let atk =
      power *
      factor(a.element, b.element, m.cfg.settings) *
      (a.status.weak?.power || 1) *
      (b.status.break ? 1.3 : 1) *
      (b.status.resist?.power || 1),
    crit = false;
  if (
    (a.element === "fire" && m.weather === "sun") ||
    (a.element === "water" && m.weather === "rain")
  )
    atk *= 1.2;
  if (a.element && b.profile && !m.options.balance)
    atk *=
      1 -
      Math.min(
        0.55,
        Object.entries(b.profile.equipped || {}).filter(
          ([k, id]) =>
            !["weapon", "pet"].includes(k) &&
            b.profile.gear?.[id]?.element === a.element,
        ).length * 0.07,
      );
  if (a.profile?.equipped?.pet?.startsWith("cat") && Math.random() < 0.15)
    atk *= 1.6;
  if (a.status.berserk && a.hp < a.maxHp * 0.4) atk *= 1.6;
  const p = passives.filter((x) => Math.random() * 100 < (x.chance ?? 100));
  for (const t of p) {
    if (t.type === "critical") {
      atk *= t.power || 1.6;
      crit = true;
    }
    if (t.type === "pierce") atk += b.def * (t.power || 0.5);
  }
  atk = Math.max(1, Math.round(atk - b.def - (b.status.shield?.power || 0)));
  const dealt=Math.min(b.hp,atk);
  b.hp = Math.max(0, b.hp - atk);
  b.anim = -0.18;
  b.hitStop = 0.036;
  const pushDir = b.x >= a.x ? 1 : -1;
  b.x += pushDir * 16;
  bound(m, b);
  effect(m, {
    kind: "rbo-hit",
    x: b.x + (Math.random() - 0.5) * 14,
    y: b.y - 38 + (Math.random() - 0.5) * 12,
    angle: Math.random() * Math.PI,
    scale: crit ? 1.35 : 1,
    color: crit ? "#facc15" : "#fb7185",
    life: 0.22,
    maxLife: 0.22,
  });
  effect(m, { kind: "dust", x: b.x, y: b.y, vx: pushDir * 1.2, life: 0.32, maxLife: 0.32 });
  if (m.cfg.flags.damageNumbers)
    effect(m, {
      kind: "number",
      x: b.x + (Math.random() - 0.5) * 32,
      y: b.y - 54,
      text: String(atk),
      color: crit ? "#fde047" : "#ffffff",
      life: 0.72,
      maxLife: 0.72,
    });
  if (dealt > 0 && b && !b._hurtFxGuard) {
    b._hurtFxGuard = true;
    applySpriteRules(m, b, "hurt", a);
    b._hurtFxGuard = false;
  }
  // One lifesteal recovery per hit, calculated from actual HP removed, not overkill.
  // A stand casts via a positional copy; resolve its true owner to heal the correct actor.
  const healer=[...m.players,...m.enemies].find(x=>x.id===a.id)||a;
  const rate=Math.min(.5,Math.max(0,healer.status?.lifesteal?.power||0,...p.filter(t=>t.type==="lifesteal").map(t=>t.power??.2)));
  if(rate>0&&healer.hp>0&&!healer.down){
    const healed=Math.min(healer.maxHp-healer.hp,dealt*rate);
    if(healed>0){
      healer.hp+=healed;
      applyStatus(healer,"lifestealGlow",rate,.9,healer.id);
      if(m.cfg.flags.healNumbers)effect(m,{kind:"number",x:healer.x,y:healer.y-5,text:"+"+Number(healed.toFixed(1)),color:"#e6b5ff",life:.8,maxLife:.8});
    }
  }
  for (const t of p) {
    if (t.type === "lifesteal") continue;
    else if (
      [
        "poison",
        "stun",
        "slow",
        "burn",
        "weak",
        "break",
        "silence",
        "blind",
        "bleed",
        "knockdown",
      ].includes(t.type)
    )
      applyStatus(b,t.type,t.power??1,t.duration||2,a.id);
    else if (t.type === "knockback") {
      let v = unit(b.x - a.x, b.y - a.y);
      b.x += v.x * (t.power || 45)*(1-(b.knockbackResist||0));
      b.y += v.y * (t.power || 45)*(1-(b.knockbackResist||0));
    } else if (t.type === "drain") b.energy = Math.max(0, b.energy - 25);
    else if (t.type === "shield")
      a.status.shield = { time: 3, power: t.power || 10 };
    else if (t.type === "blast") {
      effect(m, { kind: "burst", x: b.x, y: b.y, r: 65, color: "#ce8df8" });
      for (const other of targets(m, a))
        if (other !== b && dist(other, b) < 65)
          damage(m, a, other, t.power || 20, []);
    }
  }
  if (
    a.hp > 0 &&
    b.traits?.some((k) => k === "reflect" || k === "counter") &&
    Math.random() < 0.25
  )
    a.hp = Math.max(0, a.hp - atk * 0.2);
  const bw = byId(m.cfg.items, b.weapon);
  if (
    a.hp > 0 &&
    bw?.passives?.some(
      (t) => t.type === "reflect" && Math.random() * 100 < t.chance,
    )
  )
    a.hp = Math.max(0, a.hp - atk * 0.25);
  if (!a.hp && !a.down) {
    a.down = true;
    reward(m, b, a);
  }
  if (b.hp <= 0) {
    if (b.traits?.includes("explosion"))
      effect(m, {
        kind: "trap",
        x: b.x,
        y: b.y,
        r: 100,
        life: 3.5,
        maxLife: 3.5,
        color: "#f77",
        damage: 22,
      });
    b.down = true;
    b.revive = 0;
    reward(m, a, b);
  }
  return true;
}
// Custom gameplay effects run authoritatively in the existing engine (not on the canvas).
function applySpriteRule(m,a,r,hit){
 if(Math.random()*100>=r.chance)return;
 const sheet=sheetFor(m.cfg,r.sheetId),targets=ruleTargets(m,a,r,hit);
 const life=visualLife(sheet,r);
 if(life>0){
  const actors=r.visualOn==="source"?[a]:targets;
  for(const b of actors){
   // Restart identical visuals instead of stacking the same atlas indefinitely.
   m.effects=m.effects.filter(e=>e.kind!=="sprite-sheet"||e.ruleId!==r.id||e.owner!==b.id);
   effect(m,{kind:"sprite-sheet",sheetId:sheet.id,ruleId:r.id,owner:b.id,x:b.x,y:b.y,fx:a.fx,fy:a.fy,life,maxLife:life});
  }
 }
 for(const b of targets){
  if(r.effectType==="damage"&&r.power>0)damage(m,a,b,r.power,[]);
  else if(r.effectType==="heal")b.hp=Math.min(b.maxHp,b.hp+r.power);
  else if(r.effectType!=="visual"&&r.effectType!=="damage"){
   applyStatus(b,r.effectType,r.power,r.duration,a.id);
  }
 }
}
function applySpriteRules(m,a,trigger,hit=null){
 if(a.down||a.hp<=0)return;
 m.overlayQueue ??= [];
 for (const ov of m.cfg?.overlays || []) {
   if (ov && ov.enabled !== false && ov.trigger === trigger) {
     m.overlayQueue.push(ov);
   }
 }
 for(const r of matchingRules(m,a,trigger))applySpriteRule(m,a,r,hit);
}
function attackDamage(m,a,b,power,passives){
 // Status/area effects do not recursively trigger another weapon hit.
 const landed=damage(m,a,b,power,passives);
 if(landed)applySpriteRules(m,a,"hit",b);
}
function tickSpriteAura(m,a){
 const rules=matchingRules(m,a,"aura");
 if(!rules.length)return;
 a.spriteAuraNext??={};
 for(const r of rules){
  if(m.clock<(a.spriteAuraNext[r.id]||0))continue;
  a.spriteAuraNext[r.id]=m.clock+r.interval;
  applySpriteRule(m,a,r,null);
 }
}
function passiveList(m, a) {
  const it = byId(m.cfg.items, a.weapon);
  if (!it && a.enemy)
    return [...(a.traits || []).map((type) => ({
      type,
      chance: a.chance ?? 20,
      power:
        ({
          poison: 5,
          burn: 6,
          bleed: 4,
          lifesteal: 0.2,
          weak: 0.65,
          slow: 0.55,
          critical: 1.5,
          knockback: 50,
          shield: 10,
        }[type] || 1) * (a.potency || 1),
      duration: a.duration || 1.5,
    })),...elementalStatusPassives(m.cfg,a)];
  let lv = m.cfg.flags.enhancement
    ? a.profile?.gear?.[a.profile.equipped?.weapon]?.level || 0
    : 0;
  const p = (it?.passives || []).map((t) => ({
    ...t,
    chance: Math.min(100, t.chance + lv * 2),
    power: t.power * (1 + lv * 0.05),
  }));
  if (lv >= 5)
    p.push({ type: "critical", chance: 10 + lv, power: 1.5, duration: 0 });
  if(a.crit)p.push({type:"critical",chance:a.crit*100,power:1.5});
  if(a.pierce)p.push({type:"pierce",chance:100,power:a.pierce});
  if(a.lifesteal&&a.element!=="dark")p.push({type:"lifesteal",chance:100,power:a.lifesteal});
  p.push(...elementalStatusPassives(m.cfg,a));
  let elem = {
    wind: ["knockback", 38],
    earth: ["break", 1],
  }[a.element];
  if (elem) p.push({ type: elem[0], power: elem[1], chance: 30, duration: 2 });
  return p;
}
function attack(m, a, force = false) {
  if (a.down || a.cd > 0 || a.status.stun) return;
  const b = allies(m, a).find((x) => x.down && dist(x, a) < 90);
  if (b) {
    a.cd = 0.18;
    b.revive = Math.min(1, b.revive + 0.12);
    a.anim = 0.25;
    effect(m, { kind: "heal", x: b.x, y: b.y - 8, r: 24, color: "#86fa92" });
    if (b.revive >= 1) {
      b.down = false;
      b.immune = m.clock + 2;
      b.hp = b.maxHp * 0.4;
      b.status={};
      b.revive = 0;
      m.feed.push(b.name + " ฟื้นคืนชีพ");
    }
    return;
  }
  const near = targets(m, a).find((x) => dist(x, a) < 36 && x.anim > 0);
  if (near && !a.holding && !force) {
    a.cd = 0.25;
    a.status.shield = { time: 0.7, power: 16 };
    effect(m, { kind: "burst", x: a.x, y: a.y - 20, r: 34, color: "#b3d8ff" });
    return;
  }
  if (!a.enemy && !a.holding && !force) {
    const prop = m.stage?.allowThrow !== false ? m.props.find((p) => dist(p, a) < 65 && !p.broken) : null;
    if (prop) {
      a.holding = prop.type;
      a.holdingPassives = Array.isArray(prop.passives) ? prop.passives : [];
      m.props = m.props.filter((p) => p !== prop);
      a.cd = 0.28;
      return;
    }
  }
  a.combo = a.lastHit + 1 > m.clock ? (a.combo % 3) + 1 : 1;
  a.lastHit = m.clock;
  a.cd = (a.style === "ranged" ? 0.46 : a.style === "magic" ? 0.65 : 0.43)/(1+(a.aspd||0));
  a.anim = 0.28;
  let pow =
      a.atk *
      (a.boost || 1) *
      (1 + (a.combo - 1) * 0.1) *
      (a.jump ? 1.3 : 1) *
      (a.status.attack?.power || 1),
    passives = passiveList(m, a);
  if (!a.holding) applySpriteRules(m,a,"attack");
  if (a.holding) {
    m.projectiles.push({
      id: ++m.seq,
      owner: a.id,
      x: a.x,
      y: a.y,
      fx: a.fx,
      fy: a.fy,
      speed: 520,
      life: 0.7,
      r: 16,
      power: pow + 22,
      style: "prop",
      color: "#f1c480",
      icon: a.holding,
      passives: [...(passives || []), ...(a.holdingPassives || []), ...(m.stage?.passives || [])],
    });
    a.holding = null;
    a.holdingPassives = null;
    applySpriteRules(m, a, "throw");
    return;
  }
  if (["ranged", "magic"].includes(a.style)) {
    m.projectiles.push({
      id: ++m.seq,
      owner: a.id,
      x: a.x,
      y: a.y - 20,
      fx: a.fx,
      fy: a.fy,
      speed: a.style === "ranged" ? 680 : 440,
      life: (a.range || 350) / 440,
      r: a.style === "magic" ? 15 : 8,
      power: pow,
      style: a.style,
      spriteAttack: true,
      color: a.style === "magic" ? "#b88aff" : "#67d9ff",
      passives,
    });
  } else {
    effect(m, {
      kind: "slash",
      x: a.x,
      y: a.y,
      fx: a.fx,
      fy: a.fy,
      r: a.range || 100,
      angle: a.angle || 180,
      color: a.style === "guard" ? "#9ed6fb" : "#ffd15c",
    });
    for (const v of targets(m, a))
      if (facingHit(a, v, a.range || 105, a.angle || 180)) {
        attackDamage(m, a, v, pow, passives);
        if (a.style === "guard") {
          let d = unit(v.x - a.x, v.y - a.y);
          v.x += d.x * 60;
          v.y += d.y * 60;
        }
      }
  }
}
function stand(m, a) {
  if (
    m.cfg?.flags?.standCrew === false ||
    m.stage?.allowStand === false ||
    a.down ||
    a.scd > 0 ||
    a.energy < 100 ||
    a.status.stun ||
    a.status.silence
  )
    return;
  const s = byId(m.cfg.stands, a.stand) || STANDS[1],
    g = a.profile.gear?.[a.stand],
    lv = g?.level || 0;
  a.energy = 0;
  a.scd = s.cooldown;
  a.standTime = 1.1;
  a.pendingStand={at:m.clock+.47,id:s.id,lv,element:g?.element,x:a.x,y:a.y,fx:a.fx,fy:a.fy};
  applySpriteRules(m, a, "skill");
  applySpriteRules(m, a, "stand");
  effect(m, {
    kind: "stand",
    x: a.x,
    y: a.y,
    fx: a.fx,
    fy: a.fy,
    r: 300+lv*10,
    color: s.color,
    stand: s.id,
    owner: a.id,
    life: 1.1,
    maxLife: 1.1,
  });
}
function finishCast(m,owner){
  const g=owner.pendingStand;delete owner.pendingStand;
  const s=byId(m.cfg.stands,g.id),lv=g.lv;
  if(!s||owner.down)return;
  const a={...owner,x:g.x,y:g.y,fx:g.fx,fy:g.fy};
  const list = targets(m, a).sort((b, c) => dist(a, b) - dist(a, c));
  let last = a;
  const src = { ...a, lifesteal:0, element: m.cfg.flags.standElement&&m.cfg.flags[g?.element] ? g.element : null };
  for (const [i, b] of list.entries()) {
    if (
      (s.id === "pe" && (i >= 5 || dist(last, b) > 400)) ||
      (s.id === "language" && i >= 6)
    )
      continue;
    if (!["language", "pe"].includes(s.id) && dist(a, b) > 300 + lv * 10)
      continue;
    last = b;
    const type = {
      science: "poison",
      thai: "stun",computer:"stun",
      art: "slow",
      career: lv >= 3 ? "stun" : "slow",
      social: "knockback",
    }[s.id];
    for (
      let j = 0;
      j < (s.id === "math" ? 3 : s.id === "career" && lv >= 6 ? 2 : 1);
      j++
    )
      damage(
        m,
        src,
        b,
        s.power *
          (1 + lv * 0.1 + level(a.profile) * 0.015 + a.profile.tier * 0.1),
        [...elementalStatusPassives(m.cfg,src),...(type
          ? [
              {
                type,
                power: s.id === "science" ? 7 : s.id === "social" ? 85 : 0.5,
                duration: 2,
              },
            ]
          : [])],
      );
    effect(m, { kind: "burst", stand:s.id, x: b.x, y: b.y, r: 70, color: s.color });
  }
}
function team(m, inputs) {
  if (!m.cfg.flags.rally || m.mode === "pvp" || m.players.length < 2) return;
  const r = m.rally,
    t = m.cfg.settings,
    alive = m.players.filter((p) => !p.down);
  if (r.ready > m.clock) return;
  if (r.until && m.clock >= r.until) {
    r.ids = [];
    r.until = 0;
    r.ready = m.clock + 10;
    return;
  }
  for (let p of alive)
    if (inputs[p.id]?.rally) {
      r.until ||= m.clock + t.rallyTime;
      if (!r.ids.includes(p.id)) r.ids.push(p.id);
    }
  if (r.until)
    for (let p of alive)
      if (p.bot && !r.ids.includes(p.id)) r.ids.push(p.id);
  if (r.until && alive.length && alive.every((p) => r.ids.includes(p.id))) {
    for (let p of alive) {
      p.standTime = 1.5;
      applySpriteRules(m, p, "stand");
      effect(m, {
        kind: "stand",
        stand: p.stand,
        owner: p.id,
        x: p.x,
        y: p.y,
        fx: p.fx,
        fy: p.fy,
        r: 400,
        life: 1.5,
        maxLife: 1.5,
        color: byId(m.cfg.stands, p.stand)?.color || "#fff",
      });
    }
    for (let b of targets(m, alive[0])) {
      b.hp = Math.max(
        0,
        b.hp - b.maxHp * (b.boss ? t.rallyBoss : 1),
      );
      if (!b.hp) {
        b.down = true;
        reward(m, alive[0], b);
      }
    }
    r.ids = [];
    r.until = 0;
    r.ready = m.clock + (t.rallyCD || 60);
    m.feed.push("รวมพลสำเร็จ");
  }
}
function controls(m, a, input, dt) {
  if (a.enemy || a.bot) {
    if (input.attack) {
      attack(m, a, a.enemy);
      if (a.bot && !a.enemy && m.wave <= 2) a.cd *= m.wave === 1 ? 1.55 : 1.25;
    }
    return;
  }
  const help = allies(m, a).some((b) => b.down && dist(a, b) < 90);
  if ((help || a.helping) && (input.attack || input.tap)) {
    a.helping = true;
    a.charge = 0;
    if (help) attack(m, a);
    return;
  }
  if (a.helping) {
    a.helping = false;
    return;
  }
  if (input.attack) a.charge = Math.min(1.5, (a.charge || 0) + dt);
  else if (a.charge || input.tap) {
    a.boost =
      a.charge >= 1.49
        ? 2.5
        : a.charge >= 0.8
          ? 1.75
          : a.charge >= 0.3
            ? 1.3
            : 1;
    attack(m, a);
    a.boost = 1;
    a.charge = 0;
  }
}
function quick(m, a, i) {
  if (a.down || a.enemy || a.quickCd > 0) return;
  const id = a.profile.quick?.[i],
    it = byId(m.cfg.items, id),
    r = m.rewards[a.id];
  if (!it || owned(a.profile, id) + (r.loot[id] || 0) - (r.used[id] || 0) <= 0)
    return;
  r.used[id] = (r.used[id] || 0) + 1;
  a.quickCd = 0.5;
  if (it.effect === "heal") {
    a.hp = Math.min(a.maxHp, a.hp + it.power);
    effect(m, { kind: "heal", x: a.x, y: a.y, r: 40, color: "#60fb95" });
    if (m.cfg.flags.healNumbers)
      effect(m, {
        kind: "number",
        x: a.x,
        y: a.y - 70,
        text: "+" + it.power,
        color: "#7efb8e",
        life: 0.8,
        maxLife: 0.8,
      });
  } else if (it.effect === "all") {
    for (const k of ["stun", "poison", "slow", "burn", "bleed", "weak", "break", "silence", "blind", "knockdown"]) delete a.status[k];
    a.hp = Math.min(a.maxHp, a.hp + (it.hp || 35));
    const dur = it.duration || 15;
    a.status.attack = { time: dur, power: it.power || 1.3 };
    a.status.shield = { time: dur, power: it.def || 10 };
    a.status.speed = { time: dur, power: it.power || 1.3 };
    effect(m, { kind: "heal", x: a.x, y: a.y, r: 50, color: "#dcb1ff" });
  } else if (it.effect === "cleanse") {
    for (const k of ["stun", "poison", "slow", "burn", "bleed", "weak", "break", "silence", "blind", "knockdown"]) delete a.status[k];
    effect(m, { kind: "heal", x: a.x, y: a.y, r: 50, color: "#dcb1ff" });
  } else
    a.status[it.effect === "defense" ? "shield" : it.effect] = {
      time: it.duration || 12,
      power: it.power,
    };
}
function ai(m, a) {
  let dead = !a.enemy && allies(m, a).find((b) => b.down);
  let t = dead || targets(m, a).sort((a1, b) => dist(a, a1) - dist(a, b))[0];
  if (!t) {
    if (!a.enemy) {
      return { dx: Math.cos(m.clock * 1.4) * 0.5, dy: Math.sin(m.clock * 1.4) * 0.5 };
    }
    return {};
  }
  let d = dist(a, t),
    v = unit(t.x - a.x, t.y - a.y),
    range = dead
      ? 55
      : ["ranged", "magic"].includes(a.style)
        ? a.range * 0.82
        : a.range * 0.75;
  let dx = 0, dy = 0, dodgeJump = false;
  if (d > range) {
    dx = v.x;
    dy = v.y;
  } else if (!a.enemy) {
    if (a.cd <= 0.1) {
      dx = v.x * 0.08;
      dy = v.y * 0.08;
    } else {
      const strafe = Math.sin(m.clock * 2.6 + (a.x % 7)) > 0 ? 1 : -1;
      dx = -v.y * 0.55 * strafe;
      dy = v.x * 0.55 * strafe;
    }
  }
  if (!a.enemy) {
    const threat = (m.projectiles || []).find((p) => p.owner !== a.id && dist(p, a) < 120);
    if (threat) {
      const tv = unit(a.x - threat.x, a.y - threat.y);
      dx = tv.x * 0.9 - tv.y * 0.4;
      dy = tv.y * 0.9 + tv.x * 0.4;
      if (a.jump === 0 && Math.random() < 0.2) dodgeJump = true;
    }
  } else {
    const monCfg = byId(m.cfg?.monsters || [], a.kind) || byId(m.cfg?.bosses || [], a.kind);
    if (monCfg?.smartDodge || m.stage?.smartDodge) {
      const pThreat = (m.projectiles || []).find((p) => p.owner !== a.id && dist(p, a) < 130);
      if (pThreat) {
        const tv = unit(a.x - pThreat.x, a.y - pThreat.y);
        dx = -tv.y * 0.85;
        dy = tv.x * 0.85;
        if (a.jump === 0 && Math.random() < 0.3) dodgeJump = true;
      }
    }
  }
  a.fx = v.x;
  a.fy = v.y;
  const needHeal = !a.enemy && a.hp < a.maxHp * 0.55;
  const quickSlot = needHeal ? (a.quick?.[0] ? 0 : a.quick?.[1] ? 1 : undefined) : undefined;
  return {
    dx,
    dy,
    attack: d < range + 28,
    tap: d < range + 28 && Math.random() < 0.4,
    jump: dodgeJump,
    stand: !a.enemy && !dead && a.energy >= 100 && a.scd <= 0 && d < 320,
    quick: quickSlot,
  };
}
function bound(m, a) {
  let b = m.stage.bounds || { minX: 55, maxX: 1225, minY: 220, maxY: 640 };
  const oob = a.x < b.minX || a.x > b.maxX || a.y < b.minY || a.y > b.maxY;
  if (oob && m.stage?.outOfBoundsMode && m.stage.outOfBoundsMode !== "clamp" && !a.down) {
    if (m.stage.outOfBoundsMode === "ko") {
      a.hp = 0;
      a.down = true;
    } else if (m.stage.outOfBoundsMode === "damage") {
      const dmg = Math.max(1, Number(m.stage.outOfBoundsDamage ?? 20));
      a.hp = Math.max(0, a.hp - dmg);
      if (a.hp <= 0) a.down = true;
    }
  }
  a.x = clamp(a.x, b.minX, b.maxX);
  a.y = clamp(a.y, b.minY, b.maxY);
  for (const r of m.stage.obstacles || []) {
    if (a.x > r.x && a.x < r.x + r.w && a.y > r.y && a.y < r.y + r.h) {
      const d = [a.x - r.x, r.x + r.w - a.x, a.y - r.y, r.y + r.h - a.y];
      const idx = d.indexOf(Math.min(...d));
      if (idx === 0) a.x = r.x - 1;
      if (idx === 1) a.x = r.x + r.w + 1;
      if (idx === 2) a.y = r.y - 1;
      if (idx === 3) a.y = r.y + r.h + 1;
    }
  }
}
export function step(m, dt, inputs = {}) {
  if (m.ended) return;
  m.clock += dt;
  m.effects = m.effects.filter((e) => (e.life -= dt) > 0);
  m.transition = Math.max(0, m.transition - dt);
  if (m.allyBase && m.allyBase.hp > 0) {
    for (const eObj of m.enemies) {
      if (!eObj.down && dist(eObj, m.allyBase) < 95 && Math.floor(m.clock) > Math.floor(m.clock - dt)) {
        m.allyBase.hp = Math.max(0, m.allyBase.hp - Math.max(5, Math.round(eObj.atk * 0.4)));
        if (m.allyBase.hp <= 0) {
          m.ended = true;
          m.winner = "enemies";
        }
      }
    }
  }
  if (m.activeTemplate?.genre === "base_assault" && m.enemyBase && m.enemyBase.hp > 0) {
    for (const pl of m.players) {
      if (!pl.down && dist(pl, m.enemyBase) < 105 && pl.anim > 0.15) {
        m.enemyBase.hp = Math.max(0, m.enemyBase.hp - Math.max(6, Math.round(pl.atk * 0.35 * dt * 8)));
        if (m.enemyBase.hp <= 0) {
          m.ended = true;
          m.winner = "team";
        }
      }
    }
  }
  if (m.activeTemplate?.genre === "minigame_dodge" && Math.floor(m.clock * 1.2) > Math.floor((m.clock - dt) * 1.2)) {
    m.projectiles.push({
      id: ++m.seq,
      owner: m.enemies[0]?.id || "hazard",
      x: 120 + Math.random() * 1040,
      y: 120,
      fx: 0,
      fy: 1,
      speed: 240,
      life: 2.2,
      r: 18,
      power: 14,
      style: "magic",
      color: "#ef4444",
      passives: [],
    });
  }
  if (m.transition <= 0) {
    team(m, inputs);
    collect(m);
  }
  if (
    m.weather === "storm" &&
    Math.floor(m.clock / 7) > Math.floor((m.clock - dt) / 7)
  )
    hazard(m);
  for (const trap of m.effects.filter(
    (e) => e.kind === "trap" && e.life < 2.5 && !e.triggered,
  )) {
    trap.triggered = true;
    for (const p of m.players)
      if (!p.down && p.jump <= 0 && dist(p, trap) < trap.r) {
        if (trap.status)
          applyStatus(p,trap.status,trap.status === "burn" ? 5 : .5,1.2);
        p.hp = Math.max(0, p.hp - trap.damage);
        if (!p.hp) {
          p.down = true;
          p.revive = 0;
        }
      }
  }
  for (const a of [...m.players, ...m.enemies]) {
    a.cd = Math.max(0, a.cd - dt);
    a.scd = Math.max(0, a.scd - dt);
    a.dash = Math.max(0, (a.dash || 0) - dt);
    a.dashCd = Math.max(0, (a.dashCd || 0) - dt);
    a.quickCd = Math.max(0, (a.quickCd || 0) - dt);
    if(a.pendingStand&&m.clock>=a.pendingStand.at)finishCast(m,a);
    a.cast=Math.max(0,(a.cast||0)-dt);
    a.standTime = Math.max(0, (a.standTime || 0) - dt);
    a.energy = Math.min(100, (a.energy || 0) + dt * 9*(1+(a.energyRegen||0)));
    if(!a.down && a.hp>0 && a.hpRegen)a.hp=Math.min(a.maxHp,a.hp+a.hpRegen*dt);
    a.hitStop=Math.max(0,(a.hitStop||0)-dt);
    a.anim = a.anim > 0 ? Math.max(0, a.anim - dt) : Math.min(0, a.anim + dt);
    const wObj = (m.cfg?.weathers || []).find((w) => w.id === (m.weatherId || m.weather));
    const entMeta = a.enemy ? (byId(m.cfg?.monsters || [], a.kind) || byId(m.cfg?.bosses || [], a.kind)) : a.look;
    const effView = "2d";
    const fallOk = entMeta?.fallable !== false && m.stage?.fallable !== false;
    const gravOn = entMeta?.useGravity !== false && m.stage?.useGravity !== false && wObj?.useGravity !== false;
    const gravScale = Number(entMeta?.gravityScale ?? 1);
    const baseGrav = Math.max(0.3, Math.min(2.5, Number(m.stage?.gravity > 0 ? m.stage.gravity : wObj?.gravity > 0 ? wObj.gravity : (m.cfg?.settings?.gravity ?? 1))));
    const grav = gravOn && fallOk ? baseGrav * gravScale : 0.15;
    const wDir = entMeta?.windPushDir || m.stage?.windDirection || wObj?.windDirection || m.cfg?.settings?.windDirection || "side";
    const wStr = Number(entMeta?.windPushDir ? (entMeta.windPushPower ?? 55) : m.stage?.windStrength >= 0 ? m.stage.windStrength : wObj?.windStrength >= 0 ? wObj.windStrength : (m.cfg?.settings?.windStrength ?? 55));
    const windActive = Boolean(entMeta?.windPushDir) || m.weather === "wind" || m.weather === "storm" || (wObj && wObj.windDirection && wObj.windDirection !== "none" && wStr > 0);
    const jumpDecay = grav + (windActive && wDir === "down" ? wStr / 80 : windActive && wDir === "up" ? -Math.min(grav * 0.65, wStr / 110) : 0);
    a.jump = Math.max(0, a.jump - dt * Math.max(0.1, jumpDecay));
    for (const k of Object.keys(a.status)) {
      let s = a.status[k];
      const activeTime=Math.max(0,Math.min(dt,s.time));
      s.time -= dt;
      if (!a.down && a.hp>0 && (k === "poison" || k === "burn" || k === "bleed")) {
        a.hp = Math.max(0, a.hp - s.power * activeTime);
        if (!a.hp && !a.down) {
          a.down = true;
          a.revive = 0;
          let src = [...m.players, ...m.enemies].find((p) => p.id === s.source);
          if (src) reward(m, src, a);
        }
      }
      if (s.time <= 0) delete a.status[k];
    }
    if ((a.hp <= 0 || a.down) && m.options.god && !a.enemy) {
      a.down = false;
      a.hp = a.maxHp;
    }
    if (a.hp <= 0) a.down = true;
    if(a.down)a.status={};
    if (!a.down && m.transition<=0)tickSpriteAura(m,a);
    if (a.down || a.hitStop>0 || m.transition > 0 || (a.enemy && m.options.freeze)) continue;
    if(a.down)continue;
    const input = a.bot || a.enemy || inputs[a.id]?.auto ? ai(m, a) : inputs[a.id] || {};
    let dx = clamp(Number(input.dx) || 0, -1, 1),
      dy = clamp(Number(input.dy) || 0, -1, 1);
    if (a.status.stun || a.status.knockdown) {
      a.charge = 0;
      continue;
    }
    if (windActive && wDir !== "none" && (!a.enemy || entMeta?.windPushDir)) {
      if (wDir === "left") a.x += wStr * 0.55 * dt;
      else if (wDir === "right") a.x -= wStr * 0.55 * dt;
      else if (wDir === "side") a.x += Math.sin(m.clock) * wStr * dt;
      else if (wDir === "up") a.y -= wStr * 0.45 * dt;
      else if (wDir === "down") a.y += wStr * 0.45 * dt;
      bound(m, a);
    }
    if (a.enemy) {
      for (const k of ["berserk", "resist", "dodge"])
        if (a.traits.includes(k)) a.status[k] = { time: 1, power: 0.8 };
      if (a.traits.includes("regen")) a.hp = Math.min(a.maxHp, a.hp + dt * 2);
      if (a.rank === "final") {
        a.phase = a.hp > a.maxHp * 0.7 ? 1 : a.hp > a.maxHp * 0.35 ? 2 : 3;
        a.element = cycle[Math.floor(m.clock / (8 - a.phase * 2)) % 4];
      }
      if (a.scd <= 0) {
        a.scd = a.phase ? 7 - a.phase : 6;
        const t = targets(m, a)[0];
        if (t) {
          if(a.boss)a.cast=.72;
          if(a.identity==="b6"){
            const total=1+2*(a.phase||1),base=Math.atan2(t.y-a.y,t.x-a.x);
            for(let i=0;i<total;i++){
              const angle=base+(i-(total-1)/2)*.25;
              m.projectiles.push({id:++m.seq,owner:a.id,x:a.x,y:a.y-20,fx:Math.cos(angle),fy:Math.sin(angle),power:a.atk*.75,life:1.9,r:15,speed:290+a.phase*50,style:"ranged",dark:true,color:"#bd63fa",passives:[]})
            }
          }
          if (a.identity === "b1") {
            a.x += a.fx * 110;
            a.y += a.fy * 110;
            if (a.hp < a.maxHp * 0.4) a.status.speed = { time: 5, power: 1.5 };
          }
          if (a.identity === "b2" || a.identity === "b5") {
            for (let i = -2; i <= 2; i++) {
              let angle = Math.atan2(a.fy, a.fx) + i * 0.3;
              m.projectiles.push({
                id: ++m.seq,
                owner: a.id,
                x: a.x,
                y: a.y - 20,
                fx: Math.cos(angle),
                fy: Math.sin(angle),
                r: 14,
                power: a.atk,
                speed: 300,
                life: 1.9,
                color: "#f8ca75",
                passives: [],
              });
            }
          }
          if (a.identity === "b3") {
            a.x += a.fx * 150;
            a.y += a.fy * 130;
            if (a.x < 100 || a.x > m.stage.bounds.maxX - 50)
              a.status.stun = { time: 1.5 };
          }
          if (a.identity === "b4") {
            a.status.shield = { time: 2, power: 15 };
            a.hp = Math.min(a.maxHp, a.hp + a.maxHp * 0.035);
          }
          if (a.identity === "b6" && a.phase >= 2) hazard(m, true);
          if (a.traits.includes("dash")) a.x += a.fx * 95;
          if (a.traits.includes("teleport")) {
            a.x = t.x + 95;
            a.y = t.y;
          }
          if (a.boss) {
            m.feed.push(
              a.name +
                " • " +
                ((a.swap = !a.swap), a.swap ? a.skill1 : a.skill2 || "พุ่งชน"),
            );
            effect(m, {
              kind: "trap",
              r: a.rank === "mini" ? 70 : 110,
              life: 3.6,
              maxLife: 3.6,
              x: t.x,
              y: t.y,
              color: "#ff6255",
              damage: a.atk,
              status: ["stun", "slow", "burn", "weak", "stun", "burn"][
                +m.stage.id.slice(1) - 1
              ],
            });
          }
          if (
            (a.phase >= 2 ||
              a.traits.some((x) => ["clone", "summon"].includes(x)) ||
              (a.boss && ["s2", "s5"].includes(m.stage.id))) &&
            m.enemies.length < 14
          )
            m.enemies.push(
              enemy(
                m.cfg,
                enabled(m.cfg.monsters)[0],
                null,
                m.stage,
                ++m.seq + 100,
                m.wave,
              ),
            );
        }
      }
    }

    const moving = Math.hypot(dx, dy) > 0.08;
    if (a.dash > 0) {
      const dashSpeed = Math.max(540, a.speed * 2.55);
      a.x += (a.dashFx ?? a.fx ?? 1) * dashSpeed * dt;
      a.y += (a.dashFy ?? 0) * dashSpeed * dt * 0.85;
      bound(m, a);
      a.running = true;
      a.walk += dt * 16;
      if (Math.random() < dt * 18) {
        effect(m, { kind: "dust", x: a.x - (a.dashFx || 1) * 14, y: a.y, vx: -(a.dashFx || 1) * 1.1, life: 0.25, maxLife: 0.25 });
      }
    } else {
    a.motionTime=m.clock;
    a.gait=(a.gait||0)+((moving?1:0)-(a.gait||0))*(1-Math.exp(-dt*17));
    if (moving) {
      const u = unit(dx, dy);
      const q =
        Math.round(Math.atan2(u.y, u.x) / (Math.PI / 4)) * (Math.PI / 4);
      a.fx = Math.cos(q);
      a.fy = Math.sin(q);
      const speed =
        a.speed *
        (a.status.slow?.power || 1) *
        (a.status.speed?.power || 1) *
        (a.bot || a.enemy
          ? 1
          : (Math.hypot(dx, dy) > 0.85
              ? 1.35
              : Math.hypot(dx, dy) > 0.6
                ? 1
                : 0.65) *
            (m.weather === "snow" ? 0.7 : m.weather === "rain" ? 1.12 : 1)) *
        (a.holding === "cart" ? 1.3 : 1);
      const startX=a.x,startY=a.y;
      const is2d = effView === "2d";
      a.x += u.x * speed * dt;
      a.y += u.y * speed * dt * (is2d ? 1 : 0.83);
      bound(m,a);
      a.running=!a.bot&&!a.enemy?Math.hypot(dx,dy)>.85:speed>245
      const vx=is2d?(a.x-startX):.83*(a.x-startX+a.y-startY),vy=is2d?(a.y-startY):.415*(a.y-startY-a.x+startX);
      if(Math.abs(vx)>.01)a.facing=Math.sign(vx);
      if(Math.hypot(vx,vy)<.001){a.gait=0;a.walk=0;}
      a.travelX=Math.abs(vx)/(Math.hypot(vx,vy)||1);a.travelY=vy/(Math.hypot(vx,vy)||1);
      a.stride=(a.running?84:57);
      a.stepPhase=((a.stepPhase||0)+Math.hypot(vx,vy)*Math.PI/a.stride)%(Math.PI*2)
      a.walk += dt * 12;
      if (a.running && Math.random() < dt * 7) {
        effect(m, { kind: "dust", x: a.x - (a.fx || 1) * 14, y: a.y, vx: -(a.fx || 1) * 0.8, life: 0.28, maxLife: 0.28 });
      }
      if (m.clock >= (a._walkFxAt || 0)) {
        a._walkFxAt = m.clock + 0.35;
        applySpriteRules(m, a, a.running ? "run" : "walk");
        if (a.running) applySpriteRules(m, a, "walk");
      }
    } else a.walk = 0;
    }
    if ((m.options.infinite && !a.enemy) || a.god) a.energy = 100;
    if ((m.options.instant && !a.enemy) || a.god) {
      a.scd = 0;
      a.cd = 0;
      a.dashCd = 0;
    }
    if (a.god) {
      a.hp = a.maxHp;
      a.down = false;
      a.status = {};
    }
    if (input.dash && !(a.dashCd > 0) && !(a.dash > 0)) {
      a.dash = 0.34;
      a.dashCd = a.god || m.options.instant ? 0 : 3.5;
      const du = Math.hypot(dx, dy) > 0.08 ? unit(dx, dy) : { x: a.fx || 1, y: a.fy || 0 };
      a.dashFx = du.x;
      a.dashFy = du.y;
      a.fx = Math.sign(du.x) || a.fx || 1;
      a.immune = Math.max(a.immune || 0, m.clock + 0.34);
      effect(m, { kind: "dust", x: a.x, y: a.y, vx: -du.x * 1.4, life: 0.35, maxLife: 0.35 });
    }
    if (input.jump && a.jump === 0 && m.stage?.allowJump !== false) {
      a.jump = 0.65;
      applySpriteRules(m, a, "jump");
    }
    controls(m, a, input, dt);
    if (input.stand && m.cfg?.flags?.standCrew !== false && m.stage?.allowStand !== false) stand(m, a);
    if (input.quick === 0 || input.quick === 1) quick(m, a, input.quick);
    if (a.god) { a.cd = 0; a.scd = 0; a.dashCd = 0; a.energy = 100; a.hp = a.maxHp; }
    if (
      !a.enemy &&
      a.profile?.equipped?.pet &&
      Math.floor(m.clock / 3) > Math.floor((m.clock - dt) / 3)
    ) {
      let k = a.profile.equipped.pet,
        g = a.profile.gear?.[k],
        t = targets(m, a).find((x) => dist(a, x) < 250);
      if (k.startsWith("rabbit")) a.hp = Math.min(a.maxHp, a.hp + 10);
      else if (t) {
        let bonus = factor(g?.element, t.element, m.cfg.settings);
        damage(m, a, t, (13 + (g?.level || 0) * 3) * bonus, []);
      }
    }
    if (m.mode !== "pvp" && m.options.god && !a.enemy) {
      a.hp = a.maxHp;
    }
    bound(m, a);
  }
  for (const p of m.projectiles) {
    const pWObj = (m.cfg?.weathers || []).find((w) => w.id === (m.weatherId || m.weather));
    const pWd = p.windPushDir || m.stage?.windDirection || pWObj?.windDirection || m.cfg?.settings?.windDirection || "side";
    const pWs = Number(p.windPushDir ? (p.windPushPower ?? 55) : m.stage?.windStrength >= 0 ? m.stage.windStrength : pWObj?.windStrength >= 0 ? pWObj.windStrength : (m.cfg?.settings?.windStrength ?? 55));
    if (p.useGravity !== false && p.fallable !== false && p.style === "prop") {
      p.y += Number(p.gravityScale ?? 1) * Number(m.cfg?.settings?.gravity ?? 1) * 55 * dt;
    }
    if ((p.windPushDir || m.weather === "wind" || m.weather === "storm" || (pWObj?.windDirection && pWObj.windDirection !== "none")) && pWd !== "none") {
      if (pWd === "left") p.x += dt * pWs * 1.1;
      else if (pWd === "right") p.x -= dt * pWs * 1.1;
      else if (pWd === "side") p.x += Math.sin(m.clock) * dt * pWs * 1.4;
      else if (pWd === "up") p.y -= dt * pWs * 1.4;
      else if (pWd === "down") p.y += dt * pWs * 1.4;
    }
    p.x += p.fx * p.speed * dt;
    p.y += p.fy * p.speed * dt * 0.83;
    p.life -= dt;
    const a = [...m.players, ...m.enemies].find((x) => x.id === p.owner);
    if (!a) {
      p.life = 0;
      continue;
    }
    const hit = targets(m, a).find(
      (b) => Math.hypot(b.x - p.x, b.y - 22 - p.y) < p.r + 28 * b.scale,
    );
    if (hit) {
      if (p.style === "magic") {
        effect(m, {
          kind: "burst",
          x: p.x,
          y: p.y,
          r: 86,
          color: p.color,
          life: 0.5,
          maxLife: 0.5,
        });
        for (const t of targets(m, a))
          if (Math.hypot(t.x - p.x, t.y - 22 - p.y) < 86)
            (p.spriteAttack?attackDamage:damage)(m, a, t, p.power, p.passives);
      } else (p.spriteAttack?attackDamage:damage)(m, a, hit, p.power, p.passives);
      p.life = 0;
    }
  }
  m.projectiles = m.projectiles.filter((p) => p.life > 0);
  collect(m);
  if (m.mode === "pvp") {
    let alive = m.players.filter((p) => !p.down);
    if (alive.length <= 1) {
      m.ended = true;
      m.winner = alive[0]?.id || null;
    }
  } else if (m.players.every((p) => p.down)) {
    m.ended = true;
  } else if (m.enemies.length && m.enemies.every((p) => p.down)) {
    m.clearAt ??= m.clock;
    if (m.wave >= m.waves) {
      if (m.clock - m.clearAt >= 4 || !m.loot.length) {
        m.ended = true;
        m.winner = "team";
        for (const p of m.players) m.rewards[p.id].coins += 120;
      }
    } else if (
      m.stage.layout === "route" &&
      !m.players.some((p) => !p.down && p.x > m.stage.bounds.maxX - 90)
    ) {
      m.arrow = true;
    } else {
      m.arrow = false;
      m.clearAt = null;
      m.wave++;
      m.transition = 2;
      if (m.stage.layout === "route") for (let p of m.players) p.x = 150;
      spawnWave(m);
    }
  }
  m.feed = m.feed.slice(-5);
}
export function settleProfile(profile, m) {
  let r = m.rewards[profile.username];
  if (!r) return profile;
  let p = normalize(clone(profile));
  if (!p.gear) p.gear = {};
  p.coins += Math.max(0, Math.round(r.coins));
  if (m.mode === "pvp" && m.winner)
    p.coins +=
      m.winner === p.username ? m.bet * (m.players.length - 1) : -m.bet;
  grant(
    p,
    (r.kills * 15 + (m.winner ? 50 : 0)) *
      (m.night ? m.cfg.settings.nightXP : 1),
  );
  for (const l of r.gear || []) {
    let it = byId(m.cfg.items, l.item);
    if (it)
      give(p, it, 1, l.rarity, l.element, it.price * (1 + l.rarity * 0.2));
  }
  for (const [id, n] of Object.entries(r.loot))
    p.inventory[id] = (p.inventory[id] || 0) + n;
  for (const [id, n] of Object.entries(r.used))
    p.inventory[id] = Math.max(0, (p.inventory[id] || 0) - n);
  let win = m.winner === "team" || m.winner === p.username;
  p.scores[m.mode] = (p.scores[m.mode] || 0) + r.kills * 10 + (win ? 100 : 0);
  return p;
}
export function snapshot(m) {
  return {
    ...m,
    cfg: undefined,
    players: m.players.map((p) => ({
      ...p,
      profile: {
        look: p.profile?.look, style:p.profile?.style,hairColor:p.profile?.hairColor,
        tier: p.profile?.tier,
        equipped: p.profile?.equipped,
      },
    })),
    feed: m.feed.slice(-3),
  };
}
export function spawnTest(m, rank) {
  const boss = rank === "final" ? "b6" : rank === "boss" ? m.stage.boss : null;
  let b = enemy(
    m.cfg,
    pick(enabled(m.cfg.monsters)),
    boss,
    m.stage,
    ++m.seq + 100,
    m.wave,
  );
  b.rank = rank;
  if (rank === "mini") {
    b.boss = true;
    b.name = m.stage.mini;
    b.hp *= 4;
    b.maxHp = b.hp;
  }
  m.enemies.push(b);
}
