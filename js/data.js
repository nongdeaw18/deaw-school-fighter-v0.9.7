import {STATUS_DEFAULTS} from "./status-effects.js";
import {DEFAULT_UI_CONFIG} from "./ui-fx.js";
import {STONE_DEFAULTS,weaponItems,stoneItems,stoneId,stoneAvailable,stoneRule,stoneRules,stoneBuyCheck,gearAllowed,socketCheck,fusionCheck,bangkokDay,stoneBonus,gearSocketAllowed} from "./elemental.js";
import {SAMPLE_SHEETS,SAMPLE_RULES} from "./sprite-effects.js";
import {
  CLASS_REGISTRY,
  CLASS_SWAP_MAP,
  normalizeClassId,
  COOP_NEW_13_ITEMS,
  ELEMENTAL_STONES,
  HONOR_RULES_DEFAULT,
  V0911_FEATURE_FLAGS
} from "./v0911-bridge.js";
export const CLASSES = [
  {
    id: "archer",
    name: "นักธนู (Archer)",
    thai: "ผู้หญิงผมสั้น",
    icon: "🏹",
    colIndex: 0,
    hp: 112,
    atk: 32,
    def: 13,
    speed: 235,
    style: "ranged",
    assetKey: CLASS_REGISTRY.archer.assetKey,
  },
  {
    id: "sword",
    name: "ไฟต์เตอร์ (Fighter)",
    thai: "ผู้ชายผมตั้ง",
    icon: "👊",
    colIndex: 1,
    hp: 135,
    atk: 29,
    def: 17,
    speed: 215,
    style: "melee",
    assetKey: CLASS_REGISTRY.sword.assetKey,
  },
  {
    id: "mage",
    name: "นักเวท (Mage)",
    thai: "ผู้หญิงผมหางม้า",
    icon: "📚",
    colIndex: 2,
    hp: 105,
    atk: 20,
    def: 12,
    speed: 195,
    style: "magic",
    assetKey: CLASS_REGISTRY.mage.assetKey,
  },
  {
    id: "guardian",
    name: "แทงค์ (Tank)",
    thai: "ผู้ชายหัวเกรียน",
    icon: "🛡️",
    colIndex: 3,
    hp: 185,
    atk: 21,
    def: 28,
    speed: 175,
    style: "guard",
    assetKey: CLASS_REGISTRY.guardian.assetKey,
  },
];
export const LOOKS = [
  {
    id: "junior-boy",
    name: "ม.ต้นชาย",
    hair: "buzz",
    skin: "#eab582",
    shirt: "#ffffff",
    bottom: "#997146",
    female: false,
  },
  {
    id: "junior-girl",
    name: "ม.ต้นหญิง",
    hair: "bob",
    skin: "#f1c292",
    shirt: "#ffffff",
    bottom: "#263857",
    female: true,
  },
  {
    id: "senior-boy",
    name: "ม.ปลายชาย",
    hair: "two-block",
    skin: "#e2ad7d",
    shirt: "#ffffff",
    bottom: "#30323c",
    female: false,
  },
  {
    id: "senior-girl",
    name: "ม.ปลายหญิง",
    hair: "long",
    skin: "#f0be95",
    shirt: "#ffffff",
    bottom: "#243452",
    female: true,
  },
];
export const STANDS = [
  {
    id: "math",
    name: "ครูคณิต",
    icon: "📐",
    color: "#f2c15d",
    skill: "สมการจู่โจม",
    type: "area",
    power: 50,
  },
  {
    id: "science",
    name: "ครูวิทย์",
    icon: "⚗️",
    color: "#39e8ca",
    skill: "ระเบิดปฏิกิริยา",
    type: "area",
    power: 56,
  },
  {
    id: "thai",
    name: "ครูไทย",
    icon: "📖",
    color: "#f2a0c3",
    skill: "อักษรสะกด",
    type: "stun",
    power: 42,
  },
  {
    id: "social",
    name: "ครูสังคม",
    icon: "🌏",
    color: "#dbb673",
    skill: "พลังชุมชน",
    type: "heal",
    power: 45,
  },
  {
    id: "pe",
    name: "ครูพละ",
    icon: "🏀",
    color: "#ed765e",
    skill: "แรงใจนักกีฬา",
    type: "buff",
    power: 1.4,
  },
  {
    id: "art",
    name: "ครูศิลปะ",
    icon: "🎨",
    color: "#ed9fe9",
    skill: "พายุสี",
    type: "area",
    power: 54,
  },
  {
    id: "career",
    name: "ครูการงานอาชีพ",
    icon: "🔧",
    color: "#8db9ee",
    skill: "เกราะช่าง",
    type: "shield",
    power: 35,
  },
  {
    id: "language",
    name: "ครูภาษาต่างประเทศ",
    icon: "🔤",
    color: "#b3a2ff",
    skill: "มนตร์ภาษา",
    type: "area",
    power: 53,
  },
  {id:"computer",name:"ครูคอม",icon:"💻",color:"#43d6ff",skill:"วงจรสายฟ้า",type:"computer",power:46},
];
const weapon = (id, name, cls, tier, style, icon, atk, def, passives = []) => ({
  id,
  name,
  category: "weapon",
  cls,
  tier,
  style,
  icon,
  atk,
  def,
  price: tier === 1 ? 250 : tier === 2 ? 850 : 1700,
  rarity: ["", "common", "rare", "epic"][tier],
  color: ["", "#d7bd82", "#93ccff", "#d39cf8"][tier],
  range:
    style === "ranged"
      ? 410
      : style === "magic"
        ? 350
        : style === "guard"
          ? 115
          : 104,
  angle: 180,
  passives,
  enabled: true,
});
const fx = (type, chance, power, duration = 2) => ({
  type,
  chance,
  power,
  duration,
});
export const ITEMS = [
  weapon("broom", "ไม้กวาด", "sword", 1, "melee", "🧹", 9, 0),
  weapon("ruler", "ไม้บรรทัดเหล็ก", "sword", 2, "melee", "📏", 18, 2, [
    fx("stun", 25, 0, 1.5),
  ]),
  weapon("cane", "ไม้เรียวครู", "sword", 3, "melee", "🪄", 28, 2, [
    fx("stun", 35, 0, 1.5),
    fx("lifesteal", 35, 0.26),
  ]),
  weapon("baseball", "ลูกเบสบอล", "archer", 1, "ranged", "⚾", 8, 0),
  weapon("sling", "หนังสติ๊ก", "archer", 2, "ranged", "🏀", 16, 1, [
    fx("knockback", 40, 60),
  ]),
  weapon("bow", "ธนู", "archer", 3, "ranged", "🏹", 26, 0, [
    fx("pierce", 30, 0.45),
    fx("critical", 30, 1.7),
  ]),
  weapon("lid", "ฝาถังขยะ", "guardian", 1, "guard", "🛡️", 6, 11),
  weapon("bag-shield", "แฟ้มเอกสาร", "guardian", 2, "guard", "🎒", 11, 20, [
    fx("shield", 35, 12),
  ]),
  weapon("folder", "โล่มีหนาม", "guardian", 3, "guard", "📁", 19, 31, [
    fx("reflect", 35, 0.3),
    fx("knockback", 70, 80),
  ]),
  weapon("study", "จรวดกระดาษ", "mage", 1, "magic", "📘", 10, 0),
  weapon("exam", "สมุดเวท ท", "mage", 2, "magic", "📚", 20, 0, [
    fx("slow", 40, 0.45, 3),
  ]),
  weapon("certificate", "ไม้เท้าจอมเวท", "mage", 3, "magic", "📜", 30, 1, [
    fx("poison", 40, 7, 4),
    fx("blast", 35, 35),
  ]),
  {
    id: "shirt",
    name: "เสื้อนักเรียนแต่งพิเศษ",
    category: "outfit",
    slot: "shirt",
    icon: "👔",
    price: 500,
    def: 5,
    color: "#c3dfff",
  },
  {
    id: "shoes",
    name: "รองเท้ากีฬา",
    category: "outfit",
    slot: "shoes",
    icon: "👟",
    price: 450,
    speed: 18,
    color: "#eee4d7",
  },
  {
    id: "hat",
    name: "หมวกแก๊ป",
    category: "outfit",
    slot: "head",
    icon: "🧢",
    price: 350,
    hp: 15,
    color: "#363b67",
  },
  {
    id: "shorts",
    name: "กางเกง / กระโปรงพิเศษ",
    category: "outfit",
    slot: "bottom",
    icon: "👖",
    price: 500,
    def: 4,
    color: "#526b91",
  },
  {
    id: "backpack",
    name: "กระเป๋าสะพาย",
    category: "outfit",
    slot: "back",
    icon: "🎒",
    price: 650,
    hp: 24,
    color: "#32538a",
  },
  {
    id: "aura",
    name: "ออร่าพลังทอง",
    category: "outfit",
    slot: "aura",
    icon: "✨",
    price: 1000,
    atk: 3,
    color: "#ffca56",
  },
  { id: "aura_fire", name: "ออร่าเปลวเพลิง", category: "outfit", slot: "aura", element: "fire", icon: "🔥", price: 1200, atk: 6, hp: 25, rarity: 2, color: "#ef4444", image: "./assets/items/aura-fire.png" },
  { id: "aura_water", name: "ออร่าวารี", category: "outfit", slot: "aura", element: "water", icon: "💧", price: 1200, def: 6, hp: 40, rarity: 2, color: "#3b82f6", image: "./assets/items/aura-water.png" },
  { id: "aura_earth", name: "ออร่าปฐพี", category: "outfit", slot: "aura", element: "earth", icon: "🪨", price: 1200, def: 9, hp: 50, rarity: 2, color: "#ca8a04", image: "./assets/items/aura-earth.png" },
  { id: "aura_wind", name: "ออร่าวายุ", category: "outfit", slot: "aura", element: "wind", icon: "🌪️", price: 1200, atk: 4, speed: 18, rarity: 2, color: "#22c55e", image: "./assets/items/aura-wind.png" },
  { id: "aura_light", name: "ออร่าแสงศักดิ์สิทธิ์", category: "outfit", slot: "aura", element: "light", icon: "🌟", price: 1800, atk: 7, def: 5, hp: 35, rarity: 3, color: "#facc15", image: "./assets/items/aura-light.png" },
  { id: "aura_dark", name: "ออร่าความมืด", category: "outfit", slot: "aura", element: "dark", icon: "🌑", price: 1800, atk: 9, def: 3, speed: 10, rarity: 3, color: "#9333ea", image: "./assets/items/aura-dark.png" },
  {
    id: "juice",
    name: "น้ำผลไม้",
    category: "consumable",
    icon: "🧃",
    price: 60,
    hp: 40,
    effect: "heal",
    power: 40,
    color: "#f6cc55",
  },
  {
    id: "snack",
    name: "ขนมเพิ่มพลัง",
    category: "consumable",
    icon: "🍫",
    price: 80,
    atk: 12,
    effect: "attack",
    power: 1.4,
    duration: 18,
    color: "#f18b50",
  },
  {
    id: "milk",
    name: "นมโรงเรียน",
    category: "consumable",
    icon: "🥛",
    price: 70,
    def: 15,
    effect: "defense",
    power: 15,
    duration: 18,
    color: "#a0d2fa",
  },
  {
    id: "energy",
    name: "เครื่องดื่มพลังงาน",
    category: "consumable",
    icon: "🥤",
    price: 80,
    speed: 35,
    effect: "speed",
    power: 1.4,
    duration: 14,
    color: "#e2bc64",
  },
  {
    id: "elixir",
    name: "น้ำยาวิเศษ",
    category: "consumable",
    icon: "🧪",
    price: 120,
    atk: 10,
    def: 10,
    hp: 35,
    speed: 25,
    effect: "all",
    power: 1.3,
    duration: 15,
    color: "#cb88fa",
  },
  {
    id: "dog",
    name: "เจ้าตูบ",
    category: "pet",
    icon: "🐕",
    price: 700,
    atk: 7,
    color: "#dcaa62",
  },
  {
    id: "cat",
    name: "เจ้าเหมียว",
    category: "pet",
    icon: "🐈",
    price: 700,
    atk: 5,
    color: "#f5dbb5",
  },
  {
    id: "bird",
    name: "เจ้านก",
    category: "pet",
    icon: "🐤",
    price: 700,
    atk: 6,
    color: "#f9d553",
  },
  {
    id: "turtle",
    name: "เจ้าเต่า",
    category: "pet",
    icon: "🐢",
    price: 700,
    def: 8,
    color: "#92bb62",
  },
  {
    id: "monkey",
    name: "เจ้าจ๋อ",
    category: "pet",
    icon: "🐒",
    price: 850,
    atk: 4,
    speed: 12,
    color: "#b45309",
  },
  {
    id: "rabbit",
    name: "เจ้ากระต่าย",
    category: "pet",
    icon: "🐇",
    price: 850,
    hp: 30,
    def: 4,
    color: "#f9a8d4",
  },
].map((x) => ({
  rarity: "common",
  enabled: true,
  passives: [],
  atk: 0,
  def: 0,
  ...x,
}));
export const MONSTERS = [
  ["villager", "ผู้บ่าวไทบ้าน", "#a58e4b", "buzz", 1],
  ["mechanic", "ทรงช่าง", "#395579", "short", 1.1],
  ["styled", "ทรงเอ", "#262b36", "spiky", 0.95],
  ["rider", "เด็กแว้น", "#a04b41", "helmet", 1.15],
  ["thug", "นักเลง", "#a54045", "buzz", 1.3],
  ["casino", "แก๊งเว็บพนัน", "#ac8a42", "slick", 1.1],
  ["wanderer", "ขอทาน", "#76745c", "long", 0.85],
  ["sao", "สก๊อย / ทรงซ้อ", "#e393b3", "long", 0.95],
  ["skipper", "เด็กโดดเรียน", "#9d9ba1", "hood", 1],
  ["driver", "สายบิด", "#5a6252", "helmet", 1.25],
  ["parade", "แก๊งรถแห่", "#b64e9b", "cap", 1.15],
  ["cart", "รถเข็นหน้าโรงเรียน", "#7a9861", "cap", 1.3],
  ["street_01", "นักเลงซอยเปลี่ยว", "#dc2626", "spiky", 1.05, "./assets/mobs/custom/street-01.png"],
  ["street_02", "ชิบิหมัดเมา", "#ea580c", "short", 1.0, "./assets/mobs/custom/street-02.png"],
  ["street_03", "เสือใต้สายบวก", "#ca8a04", "spiky", 1.1, "./assets/mobs/custom/street-03.png"],
  ["street_04", "เจ้าถิ่นตลาดนัด", "#16a34a", "cap", 1.05, "./assets/mobs/custom/street-04.png"],
  ["street_05", "เจ๊ซอย4สายฟาด", "#db2777", "long", 1.0, "./assets/mobs/custom/street-05.png"],
  ["street_06", "โมฮอว์กหัวร้อน", "#9333ea", "spiky", 1.1, "./assets/mobs/custom/street-06.png"],
  ["street_07", "ไบเกอร์ท่อดัง", "#2563eb", "helmet", 1.15, "./assets/mobs/custom/street-07.png"],
  ["street_08", "เซียนโต๊ะพูล", "#0891b2", "slick", 1.05, "./assets/mobs/custom/street-08.png"],
  ["street_09", "นักมวยข้างถนน", "#b91c1c", "buzz", 1.1, "./assets/mobs/custom/street-09.png"],
  ["street_10", "ขาใหญ่ปากซอย", "#4f46e5", "cap", 1.15, "./assets/mobs/custom/street-10.png"],
  ["street_11", "ยอดฝีมือไทยแลนด์", "#059669", "short", 1.1, "./assets/mobs/custom/street-11.png"],
  ["street_12", "ไอ้หนุ่มหมวกแดง", "#e11d48", "cap", 1.05, "./assets/mobs/custom/street-12.png"],
  ["enemy_01", "เด็กช่างโมฮอว์ก", "#334155", "spiky", 1.0, "./assets/enemies/mob-01/1.png", { hp: 68, atk: 13, def: 3, speed: 92, style: "melee", frames: "mob-01" }],
  ["enemy_02", "นักวิ่งสายบวก", "#dc2626", "spiky", 1.0, "./assets/enemies/mob-02/1.png", { hp: 62, atk: 12, def: 2, speed: 112, style: "melee", frames: "mob-02" }],
  ["enemy_03", "อันธพาลเสื้อไฟ", "#f97316", "short", 1.0, "./assets/enemies/mob-03/1.png", { hp: 74, atk: 15, def: 3, speed: 90, style: "melee", frames: "mob-03" }],
  ["enemy_04", "นักเรียนเกเรสายเปย์", "#94a3b8", "slick", 1.0, "./assets/enemies/mob-04/1.png", { hp: 64, atk: 13, def: 3, speed: 96, style: "melee", frames: "mob-04" }],
  ["enemy_05", "จิ๊กโก๋ลายดอก", "#e11d48", "short", 1.0, "./assets/enemies/mob-05/1.png", { hp: 60, atk: 12, def: 2, speed: 102, style: "melee", frames: "mob-05" }],
  ["enemy_06", "ไบเกอร์หมวกไฟ", "#1e293b", "helmet", 1.0, "./assets/enemies/mob-06/1.png", { hp: 82, atk: 16, def: 6, speed: 108, style: "melee", frames: "mob-06" }],
  ["enemy_07", "ช่างกลปากซอย", "#2563eb", "short", 1.0, "./assets/enemies/mob-07/1.png", { hp: 88, atk: 17, def: 5, speed: 84, style: "melee", frames: "mob-07" }],
  ["enemy_08", "เสี่ยสายโหด", "#db2777", "slick", 1.0, "./assets/enemies/mob-08/1.png", { hp: 92, atk: 18, def: 5, speed: 82, style: "ranged", frames: "mob-08" }],
  ["enemy_09", "บอดี้การ์ดชุดดำ", "#0f172a", "spiky", 1.0, "./assets/enemies/mob-09/1.png", { hp: 98, atk: 19, def: 7, speed: 94, style: "melee", frames: "mob-09" }],
  ["enemy_10", "เด็กแนวฮู้ดม่วง", "#7c3aed", "hood", 1.0, "./assets/enemies/mob-10/1.png", { hp: 70, atk: 16, def: 3, speed: 106, style: "ranged", frames: "mob-10" }],
  ["enemy_mini", "รองหัวหน้าแก๊งเสื้อทอง", "#eab308", "spiky", 1.0, "./assets/enemies/mini/1.png", { hp: 155, atk: 24, def: 8, speed: 95, style: "melee", dropChance: 0.6, frames: "mini" }],
].map(([id, name, color, hair, scale, customSprite, extra], i) => ({
  id,
  name,
  color,
  hair,
  scale,
  sprite: customSprite || "",
  portrait: customSprite || "",
  frameUrls: extra?.frames ? [1, 2, 3, 4, 5, 6].map((n) => `./assets/enemies/${extra.frames}/${n}.png`) : null,
  rows: extra?.frames ? 1 : customSprite ? 7 : 6,
  cols: extra?.frames ? 1 : customSprite ? 8 : 4,
  hp: extra?.hp ?? 42 + i * 4,
  atk: extra?.atk ?? 9 + i,
  def: extra?.def ?? 1 + (i % 4),
  speed: extra?.speed ?? 70 + i * 4,
  style: extra?.style ?? ([3, 5, 10].includes(i) ? "ranged" : "melee"),
  loot: ["juice", ITEMS[i % ITEMS.length].id],
  dropChance: extra?.dropChance ?? 0.4,
  enabled: true,
}));
export const BOSSES = [
  ["b1", "จอมมาร • ผู้คุมลาน", "thug", "พุ่งชน", "ผนึกชะงัก"],
  ["b2", "เจ้าพ่อเว็บพนัน", "casino", "โปรยการ์ด", "เรียกสมุน"],
  ["b3", "เด็กแว้นตัวตึง", "rider", "พุ่งชน", "เบิร์นยาง"],
  ["b4", "ทรงช่างใหญ่", "mechanic", "ทุบประแจ", "กับดักเครื่องมือ"],
  ["b5", "แก๊งรถแห่", "parade", "คลื่นเสียง", "เรียกพวก"],
  ["b6", "จอมมาร • ร่างสมบูรณ์", "skipper", "ฝนเงามืด", "ระเบิดธาตุ"],
].map(([id, name, monster, skill1, skill2], i) => ({
  id,
  name,
  monster,
  skill1,
  skill2,
  hp: 260 + i * 70,
  atk: 19 + i * 4,
  def: 8 + i,
  speed: 70 + i * 3,
  scale: 1.7,
  loot: [ITEMS[2 + (i % 4) * 3].id, "elixir"],
  enabled: true,
  random: true,
}));
export const STAGES = [
  ["s1", "ลานเสาธง", "yard", "b1"],
  ["s2", "อาคารเรียน", "classroom", "b2"],
  ["s3", "ห้องสมุด", "library", "b3"],
  ["s4", "โรงอาหาร", "canteen", "b4"],
  ["s5", "สนามบาส", "basketball", "b5"],
  ["s6", "ดาดฟ้าอาคารเก่า", "roof", "b6"],
].map(([id, name, theme, boss], i) => ({
  id,
  name,
  theme,
  boss,
  waves: 5,
  difficulty: 1 + i * 0.15,
  bossMode: "fixed",
  background: `./assets/stages/${theme}.png`,
  bgOffsetX: 0,
  bgOffsetY: 0,
  bgScale: 1,
  outOfBoundsMode: "clamp",
  outOfBoundsDamage: 20,
  smartDodge: false,
  viewMode: "",
  gravity: 0,
  windDirection: "",
  windStrength: -1,
  randomMonsters: true,
  monsterMinLv: 1,
  monsterMaxLv: 10,
  monsterSpawnCount: 4,
  randomMiniBoss: true,
  randomBoss: false,
  template1: "tpl_rbo_brawl",
  template2: "",
  template3: "",
  templateSequenceMode: "per_wave",
  allowJump: true,
  allowThrow: false,
  allowStand: true,
  allowSkill: true,
  allowWeather: true,
  allowDrop: false,
  enabled: true,
  bounds: { minX: 55, maxX: 1680, minY: 430, maxY: 665 },
  props: [
    { x: 240, y: 405, type: "chair" },
    { x: 1035, y: 390, type: "ball" },
    { x: 940, y: 565, type: "bin" },
  ],
  obstacles: [],
  spawns: [],
  tips: "เข้าใกล้เพื่อนที่ล้ม แล้วกด ATTACK ซ้ำ ๆ",
  tipSeconds: 3,
}));
export const DEFAULTS = {
  classes: CLASSES,
  uiConfig: { ...DEFAULT_UI_CONFIG, customButtons: [] },
  looks: LOOKS,
  stands: STANDS,
  items: ITEMS,
  monsters: MONSTERS,
  bosses: BOSSES,
  stages: STAGES,
  assetBucket: [],
  templates: [
    { id: "tpl_rbo_brawl", name: "🔥 RBO ลุยด่าน 2D (Side-Scrolling Beat 'em Up)", genre: "brawl_iso", viewMode: "2d", gravity: 1.05, windDirection: "none", windStrength: 0, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, nextTemplateId: "", enabled: true },
    { id: "tpl_brawl_iso", name: "⚔️ เดินต่อสู้ 2D (Brawl)", genre: "brawl_iso", viewMode: "2d", gravity: 1, windDirection: "side", windStrength: 55, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, nextTemplateId: "", enabled: true },
    { id: "tpl_run_shoot", name: "🔫 วิ่งยิง (Run & Gun 2D)", genre: "run_shoot", viewMode: "2d", gravity: 1, windDirection: "none", windStrength: 0, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, nextTemplateId: "", enabled: true },
    { id: "tpl_tower_def", name: "🏰 กันฐาน (Tower Defense)", genre: "tower_defense", viewMode: "2d", gravity: 1, windDirection: "none", windStrength: 0, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, nextTemplateId: "", enabled: true },
    { id: "tpl_base_assault", name: "🚀 ปล่อยทัพตีฐาน (Base Assault)", genre: "base_assault", viewMode: "2d", gravity: 1, windDirection: "none", windStrength: 0, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, nextTemplateId: "", enabled: true },
    { id: "tpl_quiz_rpg", name: "📚 เกมภาษา / ตอบคำถามสู้บอส", genre: "quiz_rpg", viewMode: "2d", gravity: 1, windDirection: "none", windStrength: 0, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, nextTemplateId: "", enabled: true },
    { id: "tpl_minigame", name: "⚡ มินิเกมหลบสิ่งของ", genre: "minigame_dodge", viewMode: "2d", gravity: 1, windDirection: "down", windStrength: 45, allowJump: true, allowThrow: false, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, nextTemplateId: "", enabled: true },
    { id: "tpl_boss_rush", name: "👹 ดวลบอสต่อเนื่อง (Boss Rush)", genre: "boss_rush", viewMode: "2d", gravity: 1.1, windDirection: "side", windStrength: 60, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, nextTemplateId: "", enabled: true },
  ],
  overlays: [],
  weathers: [
    { id: "clear", name: "อากาศปกติ", effectType: "clear", windDirection: "", windStrength: -1, gravity: 0, image: "", audioUrl: "", linkedSoundId: "", stages: [], opacity: 0.85, enabled: true },
    { id: "wind", name: "ลมแรง", effectType: "wind", windDirection: "side", windStrength: 75, gravity: 0, image: "", audioUrl: "", linkedSoundId: "", stages: [], opacity: 0.85, enabled: true },
    { id: "rain", name: "ฝนตก", effectType: "rain", windDirection: "down", windStrength: 35, gravity: 1.1, image: "", audioUrl: "", linkedSoundId: "", stages: [], opacity: 0.85, enabled: true },
    { id: "storm", name: "พายุ", effectType: "storm", windDirection: "side", windStrength: 110, gravity: 1.15, image: "", audioUrl: "", linkedSoundId: "", stages: [], opacity: 0.85, enabled: true },
    { id: "snow", name: "หิมะตก", effectType: "snow", windDirection: "down", windStrength: 25, gravity: 0.85, image: "", audioUrl: "", linkedSoundId: "", stages: [], opacity: 0.85, enabled: true },
    { id: "fog", name: "หมอกลง", effectType: "fog", windDirection: "none", windStrength: 0, gravity: 0, image: "", audioUrl: "", linkedSoundId: "", stages: [], opacity: 0.85, enabled: true },
    { id: "sun", name: "แดดจัด", effectType: "sun", windDirection: "none", windStrength: 0, gravity: 0, image: "", audioUrl: "", linkedSoundId: "", stages: [], opacity: 0.85, enabled: true },
  ],
  events: [
    { id: "demon", name: "จอมมารก่อกวน", chance: 0.07, enabled: true },
    { id: "trap", name: "กับดัก", chance: 0.1, enabled: true },
  ],
  audio: [],
  spriteSheets: SAMPLE_SHEETS,
  spriteRules: SAMPLE_RULES,
  flags: {
    artifact: false,
    enhancement: false,
    damageNumbers: false,
    healNumbers: false,
    sound: false,
  },
  settings: { pvpCoinsPercent: 10, pvpItemStake: true, tipSeconds: 3 },
};
export const clone = (x) => JSON.parse(JSON.stringify(x));
export const byId = (list, id) =>
  list?.find((x) => x.id === String(id).split("~")[0]);
export const enabled = (list) => list.filter((x) => x.enabled !== false);
export const owned = (p, id) => Number(p.inventory?.[id] || 0);
export const jobs = {
  "junior-girl": "archer",
  "senior-boy": "sword",
  "senior-girl": "mage",
  "junior-boy": "guardian",
};
LOOKS.forEach((x) => {
  x.column = ["junior-girl", "senior-boy", "senior-girl", "junior-boy"].indexOf(
    x.id,
  );
  x.frames = {};
});
export const elements = {
  fire: "ไฟ",
  wind: "ลม",
  earth: "ดิน",
  water: "น้ำ",
  light: "แสง",
  dark: "มืด",
  ice: "น้ำแข็ง",
  lightning: "สายฟ้า",
};
export const rarities = ["ขาว", "เขียว", "แดง", "ทอง"];
const flags = DEFAULTS.flags;
Object.assign(flags, {
  ...V0911_FEATURE_FLAGS,
  wave: true,
  coop: true,
  pvp: true,
  enhancement: true,
  standElement: false,
  standCrew: true,
  autoPlay: false,
  forceFullscreen: true,
  petEnhance: true,
  standEnhance: true,
  rally: true,
  weather: true,
  night: true,
  wager: false,
  plunder: false,
  gift: false,
  transfer: false,
  market: false,
  trade: false,
  fire: true,
  water: true,
  earth: true,
  wind: true,
  ice: false,
  light: true,
  dark: true,
  lightning: false,
  neutral: false,
});
Object.assign(DEFAULTS.settings, {
  gameLogo: "",
  viewMode: "2d",
  gravity: 1,
  windDirection: "side",
  windStrength: 55,
  weather: "auto",
  season: "auto",
  time: "auto",
  nightHP: 1.15,
  nightAtk: 1.2,
  nightXP: 1.25,
  nightGold: 1.2,
  rallyTime: 3,
  rallyCD: 60,
  rallyBoss: 0.22,
  baseBet: 100,
  levelBet: 10,
  maxBet: 1000,
  elementCost: 300,
  stones: clone(STONE_DEFAULTS),
  elementalStatuses: clone(STATUS_DEFAULTS),
  strong: 1.3,
  weak: 0.7,
  class2: 10,
  class3: 30,
  upgrade: [100, 100, 100, 90, 80, 70, 60, 45, 30, 15],
  resale: [0.5, 0.65, 0.8, 1, 1.15, 1.35, 1.6, 1.9, 2.25, 2.7, 3.3],
  drop: {
    normal: [85, 15, 0, 0],
    elite: [35, 45, 20, 0],
    mini: [0, 65, 30, 5],
    boss: [0, 30, 55, 15],
    big: [0, 0, 65, 35],
    final: [0, 0, 50, 50],
  },
  bookRates: [0.12, 0.04, 0.01],
  potionRate: 0.25,
});
DEFAULTS.events.forEach((v, i) => (v.name = i ? "กับดัก" : "จอมมาร"));
STAGES.forEach((v, i) =>
  Object.assign(v, {
    level: [1, 10, 20, 30, 45, 65][i],
    layout: ["arena", "route", "route", "route", "arena", "route"][i],
    indoor: i > 0 && i < 4,
    mini: [
      "หัวโจกประจำห้อง",
      "แอดมินบัตรเติมเงิน",
      "หัวหน้าแก๊งท่อดัง",
      "เจ้าพ่อรถเข็น",
      "ดีเจหน้าเสาธง",
      "รองหัวหน้าแก๊งโดดเรียน",
    ][i],
    playerSpawns: [],
    bossSpawn: { x: 1080, y: 410 },
    foreground: "",
    pool: [
      "enemy_01 enemy_02 enemy_03 enemy_04 enemy_05 enemy_06 enemy_07 enemy_08 enemy_09 enemy_10",
      "enemy_06 enemy_07 enemy_08 enemy_09 enemy_10 styled casino skipper",
      "rider driver sao",
      "mechanic cart villager",
      "parade thug styled driver",
      "all",
    ][i].split(" "),
    eliteCap: i ? Math.min(2, i) : 0,
  }),
);
BOSSES[5].name = "จอมมารโรงเรียนเดียว";
BOSSES.forEach(
  (v, i) => (v.element = ["earth", "wind", "fire", "water", "wind", "fire"][i]),
);
MONSTERS.forEach((v, i) =>
  Object.assign(v, {
    hairColor: "#312335",
    bottom: "#32425e",
    strength: 1,
    element: ["earth", "wind", "water", "fire"][i % 4],
    abilities: [
      [
        "knockback",
        "break",
        "lifesteal",
        "stun",
        "knockdown",
        "slow",
        "weak",
        "critical",
        "dodge",
        "dash",
        "silence",
        "poison",
      ][i],
    ],
    chance: 18,
    duration: 1.3,
    power: 1,
  }),
);
export const abilities =
  "stun lifesteal poison burn slow bleed break weak knockback knockdown silence blind reflect regen berserk dodge critical shield summon clone dash teleport explosion counter resist drain".split(
    " ",
  );
export function randomMonster(source, lock = []) {
  const pick = (a) => a[Math.floor(Math.random() * a.length)],
    color = () =>
      "#" +
      Math.floor(Math.random() * 16777216)
        .toString(16)
        .padStart(6, "0");
  const x = {
    ...clone(source),
    id: "mob_" + crypto.randomUUID().slice(0, 8),
    name: source.name + " • รุ่นสุ่ม",
    color: color(),
    hairColor: color(),
    bottom: color(),
    hair: pick(["buzz", "bob", "spiky", "long", "cap", "helmet"]),
    strength: pick([0.65, 1, 1.25, 1.5]),
    scale: pick([0.85, 1, 1.2]),
    abilities: [pick(abilities)],
    element: pick(["fire", "earth", "water", "wind"]),
  };
  for (const k of lock)
    if (k !== "id" && Object.hasOwn(source, k)) x[k] = source[k];
  return x;
}
STANDS.forEach((s, i) => {
  Object.assign(s, {
    skill: [
      "สมการพิฆาต",
      "ปฏิกิริยาลูกโซ่",
      "อักขระพิฆาต",
      "ธรณีพิโรธ",
      "ลูกบอลทะลวงสนาม",
      "พายุพู่กัน",
      "พฤกษาพิโรธ",
      "Alphabet Storm","วงจรสายฟ้า",
    ][i],
    type: s.id,
    power: [25, 54, 52, 65, 43, 48, 45, 36,46][i],
    cooldown: [15, 18, 16, 20, 12, 15, 18, 17,16][i],
  });
  if (i === 6) s.name = "ครูเกษตร";
  ITEMS.push({
    id: s.id,
    category: "stand",
    name: s.name,
    price: 900,
    icon: s.icon,
  });
});
for (const [id, name, slot, def] of [
  ["glasses", "แว่นตา", "eyes", 2],
  ["wings", "ปีก", "wings", 4],
  ["tail", "หาง", "tail", 3],
  ["master", "เสื้อเกราะตำนานมาสเตอร์", "shirt", 28],
])
  ITEMS.push({
    id,
    name,
    slot,
    category: "outfit",
    price: def * 500,
    def,
    showOnly: id === "master",
  });
ITEMS.push(
  { id: "rabbit", name: "กระต่าย", category: "pet", price: 900, hp: 12 },
  { id: "monkey", name: "ลิง", category: "pet", price: 900, speed: 8 },
  {
    id: "seal",
    name: "ตราบอส",
    category: "material",
    price: 200,
    dropOnly: true,
  },
);
[
  { power: 150, price: 800, rarity: 0 },
  { power: 600, price: 2800, rarity: 1 },
  { power: 2000, price: 8500, rarity: 2 },
  { power: 6000, price: 24000, rarity: 3 },
].forEach((b, i) =>
  ITEMS.push({
    id: "book" + (i + 1),
    category: "book",
    name: "หนังสือเรียน Lv." + (i + 1),
    icon: "📘",
    power: b.power,
    price: b.price,
    rarity: b.rarity,
    image: "./assets/items/school-book.png",
  }),
);
for (const it of ITEMS) {
  if (it.rarity == null) it.rarity = it.showOnly ? 3 : it.tier === 3 ? 2 : it.tier === 2 ? 1 : 0;
  it.enabled = true;
  if (!it.image) it.image = "";
  it.layers = it.layers || {};
}
// Keep the legacy definitions for existing saved gear; new shop inventory is separate.
for (const it of ITEMS.filter(x=>x.category==="weapon")) {it.legacyWeapon=true;it.dropOnly=true;}
ITEMS.push(...weaponItems(),...stoneItems());
export const stackable = (it) =>
  ["material", "book", "consumable", "stone"].includes(it.category);
export function give(
  p,
  it,
  n = 1,
  rarity = it.rarity,
  element = "",
  cost = it.price,
) {
  let key = it.id;
  if (!stackable(it)) {
    if (owned(p, key)) key += "~" + ++p.serial;
    p.gear[key] = { level: 0, rarity, element, cost, locked: false };
  }
  p.inventory[key] = owned(p, key) + n;
  return key;
}
export function level(p) {
  return Math.min(99, 1 + Math.floor(Math.sqrt(p.exp / 50)));
}
export function grant(p, xp) {
  p.exp = Math.min(98 ** 2 * 50, p.exp + Math.round(xp));
}
export function sellValue(p, key, c) {
  let g = p.gear[key],it=byId(c.items,key);
  if(it?.category==="stone")return stoneRule(c,it).sell;
  if(g?.bound)return 0;
  return Math.floor(
    g
      ? g.cost *
          c.settings.resale[g.level] *
          (g.element && g.level > 3 ? 1.15 : 1)
      : byId(c.items, key).price * 0.5,
  );
}
export const enhanceCost = (g, c) =>
  Math.ceil(
    g.cost *
      (c.settings.resale[g.level + 1] - c.settings.resale[g.level]) *
      1.2,
  ) + 50;
const keys =
  "look hair hairColor style cls tier exp equipped quick stand nickname".split(" ");
export function switchSlot(p, to) {
  const slot = Object.fromEntries(keys.map((k) => [k, p[k]]));
  p.slots[p.active] = slot;
  const next = p.slots[to];
  Object.assign(p,{style:{}}, next);
  p.slots[to] = null;
  p.active = to;
}
function starter(p, c, look, name) {
  const cls = jobs[look];
  return {
    look,
    cls,
    nickname: name,
    hair: byId(c.looks, look).hair,
    hairColor: "#302722",style:{},
    tier: 1,
    exp: 0,
    equipped: {},
    quick: ["juice", "snack"],
    stand: "science",
    stands: ["science"],
  };
}
export function freshProfile(username) {
  let p = {
    username,
    coins: 1500,
    honor: 0,
    inventory: { juice: 5, snack: 3 },
    serial: 0,
    gear: {},
    slots: [null, null, null],
    active: 0,
    created: false,
    scores: { wave: 0, coop: 0, pvp: 0 },
  };
  for (const s of STANDS) give(p, byId(ITEMS, s.id), 1, 0, "", 0);
  return Object.assign(p, starter(p, DEFAULTS, "senior-boy", username));
}
export function normalize(p) {
  p.inventory ??= {};
  p.honor ??= 0;
  p.stoneDaily ??= {};
  p.slots = Array.from({ length: 3 }, (_, i) => p.slots?.[i] ?? null);
  p.gear ??= {};
  p.equipped ??= {};
  p.quick ??= [];
  p.scores ??= {};
  p.stands = Array.isArray(p.stands) && p.stands.length ? [...new Set(p.stands)].slice(0, 3) : (p.stand ? [p.stand] : ["science"]);
  if (p.stand && !p.stands.includes(p.stand) && p.stands.length < 3) p.stands.push(p.stand);
  if(p.created&&!p.gear.computer)give(p,byId(ITEMS,"computer"),1,0,"",0);
  for (const q of p.slots.filter(Boolean)) {
    q.equipped ??= {};
    q.quick ??= [];
    q.stands = Array.isArray(q.stands) && q.stands.length ? [...new Set(q.stands)].slice(0, 3) : (q.stand ? [q.stand] : ["science"]);
    if (q.stand && !q.stands.includes(q.stand) && q.stands.length < 3) q.stands.push(q.stand);
  }
  return p;
}
export const equipped = (p, k) =>
  [p, ...p.slots.filter(Boolean)].some(
    (s) => Object.values(s.equipped || {}).includes(k) || s.stand === k,
  );
export function itemStats(p, c) {
  const { hp, atk, def, speed } = byId(c.classes, p?.cls) || CLASSES[0];
  let s = { hp, atk, def, speed, aspd:0,crit:0,pierce:0,lifesteal:0,knockbackResist:0,hpRegen:0,energyRegen:0 };
  for (const id of Object.values(p?.equipped || {})) {
    const it = byId(c.items, id),
      g = p?.gear?.[id];
    if (it) {
      for (const k of ["hp","atk","def","speed"])
        s[k] += (it[k] || 0) * (1 + (g?.level || 0) * 0.08 + (g?.rarity || 0) * 0.12);
      for(const [k,n] of Object.entries(stoneBonus(c,it,g)))if(Object.hasOwn(s,k))s[k]+=n;
    }
  }
  for (const k of ["hp", "atk", "def"])
    s[k] = Math.round(
      s[k] * (1 + 0.15 * ((p?.tier || 1) - 1) + 0.018 * (level(p || {}) - 1)),
    );
  s.def=Math.max(0,s.def);
  for(const k of ["aspd","crit","pierce","lifesteal","knockbackResist","energyRegen"])s[k]=Math.max(0,Math.min(.5,s[k]));
  s.hpRegen=Math.min(5,s.hpRegen);
  return s;
}
export const isGodMode = (p) => String(p?.nickname || p?.username || "").trim() === "999";
export function profileAction(p, c, a) {
  normalize(p);
  const god = isGodMode(p);
  let { type, id, slot, index, values: v = {} } = a,
    it = byId(c.items, id),
    g = p.gear[id];
  const check = (ok, msg = "ดำเนินการไม่ได้") => {
      if (!ok) throw Error(msg);
    },
    pay = (n) => {
      if (god) { p.coins = 999999999; return; }
      check(Number.isFinite(n) && n >= 0 && p.coins >= n, "เงินไม่พอ");
      p.coins -= n;
    };
  const valid = () => check(it && owned(p, id) > 0, "ไม่มีไอเทม");
  if (type === "create") {
    check(
      Object.hasOwn(jobs, a.look) &&
        (!p.created || p.slots.filter(Boolean).length < 2),
      "ช่องเต็ม",
    );
    let name = String(a.name || p.username)
      .trim()
      .slice(0, 24);
    if (!p.created) {
      // A pre-v0.9.9 uncreated profile may contain a free starter.
      const old=p.equipped.weapon;
      if(old&&p.gear[old]?.cost===0&&byId(c.items,old)?.legacyWeapon){delete p.inventory[old];delete p.gear[old];}
      Object.assign(p, starter(p, c, a.look, name));
      p.created = true;
    } else {
      let i = p.slots.findIndex((x, i) => !x && i !== p.active);
      p.slots[i] = starter(p, c, a.look, name);
      switchSlot(p, i);
    }
    if (isGodMode(p)) p.coins = 999999999;
  } else if (type === "switch") {
    check(Number.isInteger(index) && p.slots[index]);
    switchSlot(p, index);
    if (isGodMode(p)) p.coins = 999999999;
  } else if (type === "deleteSlot") {
    check(Number.isInteger(index) && index >= 0 && index < 3);
    if (index === p.active) {
      const otherIdx = p.slots.findIndex((s, idx) => idx !== index && s);
      if (otherIdx >= 0) {
        switchSlot(p, otherIdx);
        p.slots[index] = null;
      } else {
        Object.assign(p, starter(p, c, "senior-boy", p.username));
        p.created = false;
        p.slots = [null, null, null];
        p.active = 0;
      }
    } else {
      check(p.slots[index], "ไม่มีตัวละครในช่องนี้");
      p.slots[index] = null;
    }
  } else if (type === "promote") {
    check(
      p.tier < 3 && level(p) >= c.settings["class" + (p.tier + 1)],
      "เลเวลไม่ถึง",
    );
    p.tier++;
  } else if (type === "buy") {
    check(
      it &&
        it.id === id &&
        it.enabled !== false &&
        !it.dropOnly &&
        !it.showOnly,
      "รอเปิดใช้งาน",
    );
    check(!a.element,"ซื้ออาวุธไร้ธาตุ แล้วฝังหินธาตุในกระเป๋านักเรียน");
    if(it.category==="stone"){
      const day=bangkokDay(),r=stoneRule(c,it);
      const reason=stoneBuyCheck(p,c,it,level(p),day);check(!reason,reason);
      if(r.currency==="honor")p.honor-=r.price;else pay(r.price);
      if(r.dailyLimit){if(p.stoneDaily.day!==day)p.stoneDaily={day,red:0};p.stoneDaily.red++}
      give(p,it);p.message="ซื้อหินสำเร็จ";
    }else{
      check(gearAllowed(p,it,level(p)),"อาชีพหรือเลเวลไม่ถึง");
      pay(it.price);give(p,it,1,it.rarity,"");
    }
  } else if (type === "sell") {
    valid();
    check(
      !equipped(p, id) && !g?.locked && !g?.bound && it.category !== "stand" && (it.category!=="stone"||stoneRule(c,it).sell>0),
      "กรุณาถอดหรือปลดล็อกก่อน",
    );
    p.coins += sellValue(p, id, c);
    p.inventory[id]--;
    delete p.gear[id];
  } else if (type === "equip") {
    valid();
    check(
      g && gearAllowed(p,it,level(p)),
      "อาชีพหรือคลาสไม่ตรง",
    );
    if (it.category === "stand") {
      p.stands = Array.isArray(p.stands) ? p.stands : (p.stand ? [p.stand] : []);
      if (!p.stands.includes(id)) {
        if (a.replaceStand && p.stands.includes(a.replaceStand)) {
          p.stands = p.stands.map((s) => (s === a.replaceStand ? id : s));
        } else {
          check(p.stands.length < 3, "เลือกผู้พิทักษ์ได้สูงสุด 3 คนต่อ 1 ตัวละคร");
          p.stands.push(id);
        }
      }
      p.stand = id;
    } else {
      for (const s of p.slots.filter(Boolean))
        for (const k in s.equipped)
          if (s.equipped[k] === id) delete s.equipped[k];
      p.equipped[it.slot || it.category] = id;
    }
  } else if (type === "unequip") {
    check(Object.hasOwn(p.equipped, slot));
    delete p.equipped[slot];
  } else if (type === "quick") {
    check(index === 0 || index === 1);
    if (id) {
      valid();
      check(it.category === "consumable");
    }
    p.quick[index] = id || null;
  } else if (type === "book") {
    valid();
    check(it.category === "book" && level(p) < 99);
    grant(p, it.power);
    p.inventory[id]--;
  } else if (type === "lock") {
    valid();
    check(g);
    g.locked = !g.locked;
  } else if (type === "enhance") {
    valid();
    check(
      c.flags.enhancement &&
        g &&
        g.level < 10 &&
        c.flags[it.category + "Enhance"] !== false,
    );
    pay(enhanceCost(g, c));
    p.message =
      Math.random() * 100 < c.settings.upgrade[g.level]
        ? "สำเร็จ +" + ++g.level
        : "ไม่สำเร็จ ระดับคงเดิม";
  } else if (type === "socket") {
    valid();
    const stone=byId(c.items,a.stoneId),reason=socketCheck(p,c,it,g,stone,level(p),owned(p,a.stoneId));
    check(stone?.id===a.stoneId&&stone.category==="stone"&&!reason,reason||"หินไม่ถูกต้อง");
    const r=stoneRule(c,stone);
    p.inventory[stone.id]--;
    if(Math.random()*100<r.chance){
      g.socket={element:stone.stoneElement,grade:stone.rarity,stoneId:stone.id};
      g.element=stone.stoneElement;
      if(stone.rarity===3)g.bound=true;
      p.message="ฝังหินสำเร็จ";
    }else p.message="ฝังไม่สำเร็จ เสียเฉพาะหินใหม่ อุปกรณ์และหินเดิมคงอยู่";
  } else if(type==="fuse"){
    valid();
    const reason=fusionCheck(p,c,it,level(p),owned(p,id));
    const next=byId(c.items,stoneId(it.stoneElement,it.rarity+1));
    check(it.id===id&&it.category==="stone"&&!reason&&stoneAvailable(c,next),reason||"สูตรหลอมไม่ถูกต้อง");
    const f=stoneRules(c).fusion[it.rarity];
    pay(f.fee);p.inventory[id]-=f.count;give(p,next);p.message="หลอมสำเร็จ: "+next.name;
  } else if(type==="cleanse"){
    valid();
    const stone=byId(c.items,"stone-neutral");
    check(g&&!g.locked&&gearSocketAllowed(c,it)&&g.element,"ไม่มีธาตุให้ล้าง หรืออุปกรณ์ถูกล็อก");
    check(stoneAvailable(c,stone)&&owned(p,stone.id)>0,"ต้องเปิดระบบและมีหินไร้ธาตุ 1 ก้อน");
    pay(stoneRules(c).cleanseFee);p.inventory[stone.id]--;delete g.socket;g.element="";p.message="ล้างธาตุสำเร็จ ระดับตีบวกและสถานะผูกบัญชีคงเดิม";
  } else if(type==="element"){
    check(false,"ต้องใช้หินธาตุผ่านช่องฝัง");
  } else if (type === "customize") {
    if(v.field==="resetLook"){p.style={};p.hairColor="#302722"}
    if(v.field==="skin"&&Number.isInteger(v.choice)&&v.choice>=0&&v.choice<=5)p.style={...p.style,skin:v.choice};
    if(["cut","face","top","pants","boots"].includes(v.field)&&[0,1,2,3].includes(v.choice))p.style={...p.style,[v.field]:v.choice};
    if (["buzz", "bob", "two-block", "long", "short", "spiky"].includes(v.hair))
      p.hair = v.hair;
    if (/^#[\da-f]{6}$/i.test(v.hairColor)) p.hairColor = v.hairColor;
    if (typeof v.avatar === "string" && v.avatar.length < 300000)
      p.avatar = v.avatar;
  } else check(false);
  return p;
}

export function updateArtConfig(config){
 config.flags={...clone(DEFAULTS.flags),...config.flags};
 config.settings={...clone(DEFAULTS.settings),...config.settings};
 if(config.settings.rallyCD===180)config.settings.rallyCD=60;
 config.uiConfig={...clone(DEFAULT_UI_CONFIG),...(config.uiConfig||{}),pages:config.uiConfig?.pages||{}};
 if(config.uiConfig.menuLabels){
   if(config.uiConfig.menuLabels.btnInventory==="คลัง")config.uiConfig.menuLabels.btnInventory="กระเป๋านักเรียน";
   if(config.uiConfig.menuLabels.titleInventory==="คลังไอเทมกลาง")config.uiConfig.menuLabels.titleInventory="กระเป๋านักเรียน";
 }
 config.settings.elementalStatuses={...clone(STATUS_DEFAULTS),...config.settings.elementalStatuses};
 if(!Array.isArray(config.items))config.items=clone(DEFAULTS.items);
 for(const old of DEFAULTS.items.filter(x=>x.legacyWeapon)){
   const item=byId(config.items,old.id);if(item){item.legacyWeapon=true;item.dropOnly=true;}
 }
 for(const item of DEFAULTS.items.filter(x=>x.elementalWeapon||x.category==="stone"))if(!byId(config.items,item.id))config.items.push(clone(item));
 for(const it of config.items){
   if(it.price==null)it.price=0;
   if(it.elementalWeapon){
     const cm={melee:"sword",ranged:"archer",guard:"guardian",magic:"mage"};if(cm[it.style])it.cls=cm[it.style];
     const wCls=it.style==="melee"?"sword":it.style==="magic"?"mage":it.style==="guard"?"tank":"archer";
     if(!it.image || !String(it.image).startsWith("data:")) it.image=`./assets/weapons/${wCls}-${it.tier}.png`;
     const defIt=byId(DEFAULTS.items,it.id);
     const hasBind=Array.isArray(config.customBindings)&&config.customBindings.some(b=>b.profileType==="items"&&b.targetId===it.id);
     if(defIt && !hasBind){
       it.atk=defIt.atk;it.def=defIt.def;it.hp=defIt.hp;it.speed=defIt.speed;
       it.price=defIt.price;it.passives=clone(defIt.passives||[]);
     }
   }
   if(!it.image){
     if(it.category==="stone"){
       const sm={stone_fire:"stone-fire-0",stone_water:"stone-water-0",stone_earth:"stone-earth-0",stone_wind:"stone-wind-0",stone_light:"stone-light-0",stone_dark:"stone-dark-0",stone_gold:"stone-light-3",stone_neutral:"stone-neutral"};
       it.image="./assets/stones/"+(sm[it.id]||it.id)+".png";
     } else if(it.category==="weapon"&&it.cls&&it.tier>=1&&it.tier<=4&&["archer","fighter","sword","tank","guardian","mage"].includes(it.cls)){
       const wCls=it.style==="melee"?"sword":it.style==="magic"?"mage":it.style==="guard"?"tank":"archer";
       it.image=`./assets/weapons/${wCls}-${it.tier}.png`;
     } else if(it.category==="pet"){
       const pm={dog:"dog",cat:"cat",bird:"bird",turtle:"turtle",monkey:"monkey",rabbit:"rabbit",pet_dog:"dog",pet_cat:"cat",pet_bird:"bird",pet_turtle:"turtle"};
       const pfn=pm[it.id];
       if(pfn)it.image=`./assets/pets/${pfn}.png`;
     } else if(it.category==="outfit"){
       const om={shirt:"./assets/items/iconmaster.webp",backpack:"./assets/items/iconbag.webp",wings:"./assets/items/iconwings.webp",hat:"./assets/items/school-badge.png",shoes:"./assets/items/gear.webp",shorts:"./assets/items/gear.webp",aura:"./assets/items/iconmaster.webp",coop_school_mug:"./assets/items/mug.png",coop_school_emblem:"./assets/items/school-badge.png",coop_whistle:"./assets/items/medal.png",coop_iron_pencil_case:"./assets/items/brick.png",coop_physics_notebook:"./assets/items/school-book.png"};
       it.image=om[it.id]||om[it.slot]||"./assets/items/gear.webp";
     } else {
       const cm={milk:"school-milk",energy:"energy-drink",snack:"energy-snack",juice:"soda",elixir:"cooling-patch",coop_chalk:"chalk",coop_water_balloon:"water-balloon",coop_powder_bag:"powder-bag",coop_spray_can:"spray",coop_soda:"soda",coop_ice_bar:"ice-pop",coop_hp_milk:"school-milk",coop_energy_drink:"energy-drink",coop_school_mug:"mug",coop_school_emblem:"school-badge",coop_whistle:"medal",coop_iron_pencil_case:"brick",coop_physics_notebook:"school-book",seal:"school-stamp"};
       const fn=cm[it.id]||it.iconKey;
       if(fn&&!String(fn).startsWith("pending:"))it.image=`./assets/items/${fn}.png`;
     }
   }
 }
 for(const [mi,mon] of (config.monsters||[]).entries()){
   if(!mon.portrait&&mi<10)mon.portrait=`./assets/mobs/mob-${String(mi+1).padStart(2,"0")}.png`;
 }
 for(const dm of DEFAULTS.monsters){
   if(dm.id.startsWith("street_")&&!config.monsters.some(x=>x.id===dm.id))config.monsters.push(clone(dm));
 }
 for(const st of config.stands||[]){
   const tDir=st.id==="career"?"agriculture":st.id;
   if(!st.portrait&&["agriculture","art","computer","language","math","pe","science","social","thai"].includes(tDir)){
     st.portrait=`./assets/teachers/${tDir}/1.png`;
   }
 }
 for(const sg of config.stages||[]){
   if(!sg.background && ["yard","classroom","library","canteen","basketball","roof"].includes(sg.theme)){
     sg.background=`./assets/stages/${sg.theme}.png`;
   }
   sg.viewMode ||= "2.5d";
   sg.depthScale ??= true;
   sg.allowDrop ??= true;
   sg.allowThrow ??= true;
   sg.props ??= [];
   sg.bounds = { minX: sg.bounds?.minX ?? 55, maxX: Math.max(1225, sg.bounds?.maxX ?? 1680), minY: Math.max(430, Number(sg.bounds?.minY ?? 430)), maxY: Math.max(635, Number(sg.bounds?.maxY ?? 665)) };
 }

 for(const key of ["spriteSheets","spriteRules","weathers","overlays","templates","assetBucket"])if(!Array.isArray(config[key]))config[key]=clone(DEFAULTS[key]);
 if(["เล่นเวฟเป็นทีม","โหมดล่าบอส"].includes(config.uiConfig?.menuLabels?.btnParty))config.uiConfig.menuLabels.btnParty="ล่าบอส";
 for(const sh of DEFAULTS.spriteSheets||[])if(!config.spriteSheets.some(x=>x.id===sh.id))config.spriteSheets.push(clone(sh));
 for(const rl of DEFAULTS.spriteRules||[])if(!config.spriteRules.some(x=>x.id===rl.id))config.spriteRules.push(clone(rl));
 for(const mon of DEFAULTS.monsters||[])if(!config.monsters.some(x=>x.id===mon.id))config.monsters.push(clone(mon));
 for(const mon of config.monsters||[])if(/^enemy_/.test(String(mon.id||"")))mon.scale=1;
 const s1=config.stages?.find(s=>s.id==="s1");
 if(s1&&Array.isArray(s1.pool)&&!s1.pool.includes("enemy_01"))s1.pool=["enemy_01","enemy_02","enemy_03","enemy_04","enemy_05","enemy_06","enemy_07","enemy_08","enemy_09","enemy_10"];
 const LEGACY_ITEM_IMAGES = {
   milk: "./assets/items/school-milk.png",
   snack: "./assets/items/energy-snack.png",
   juice: "./assets/items/iconjuice.webp",
   energy: "./assets/items/energy-drink.png",
   book1: "./assets/items/school-book.png",
   book2: "./assets/items/school-book.png",
   book3: "./assets/items/school-book.png",
   aura: "./assets/items/iconmaster.webp",
 };
 for(const it of config.items||[]){
   if(it.id==="aura"&&(!it.image||it.image==="./assets/items/extra.webp"))it.image="./assets/items/iconmaster.webp";
   if(["juice","snack","milk","energy","elixir","book1","book2","book3","book4"].includes(it.id)){
     const hasBind=Array.isArray(config.customBindings)&&config.customBindings.some(b=>b.profileType==="items"&&b.targetId===it.id);
     const dIt=byId(DEFAULTS.items,it.id);
     if(dIt && !hasBind)Object.assign(it,{atk:dIt.atk||0,def:dIt.def||0,hp:dIt.hp||0,speed:dIt.speed||0,effect:dIt.effect,power:dIt.power,duration:dIt.duration,price:dIt.price,rarity:dIt.rarity});
   }
   if(it.category==="stone"){
     if(!it.stoneElement&&it.element)it.stoneElement=it.element;
     if(!Number.isInteger(it.rarity))it.rarity=it.id==="stone_gold"?3:0;
     if(it.enabled==null)it.enabled=true;
   }
   if(!it.image && LEGACY_ITEM_IMAGES[it.id]) it.image = LEGACY_ITEM_IMAGES[it.id];
 }
 if(!config.templates.some(t=>t.id==="tpl_rbo_brawl"))config.templates.unshift(clone(DEFAULTS.templates[0]));
 for(const field of ["stands","items"]){
 if(!config[field].some(s=>s.id==="computer"))config[field].push(clone(byId(DEFAULTS[field],"computer")))
 }
 const SHORT_STAND_NAMES = { math:"ครูคณิต", science:"ครูวิทย์", thai:"ครูไทย", social:"ครูสังคม", pe:"ครูพละ", computer:"ครูคอม" };
 for(const st of config.stands||[])if(SHORT_STAND_NAMES[st.id])st.name=SHORT_STAND_NAMES[st.id];
 for(const pid of ["monkey","rabbit","book4","aura_fire","aura_water","aura_earth","aura_wind","aura_light","aura_dark"]){
   if(!config.items.some(x=>x.id===pid))config.items.push(clone(byId(DEFAULTS.items,pid)));
 }
 for(const b of config.bosses||[])if((b.id==="b1"&&b.name==="หัวหน้าแก๊งนักเลง")||(b.id==="b6"&&b.name==="จอมมารนักโดดเรียน")){
 const {name,skill1,skill2}=byId(BOSSES,b.id);Object.assign(b,{name,skill1,skill2})
 }
 return config
}

// ผสานไอเทมสหกรณ์ใหม่ 13 ชิ้น และหินธาตุ 6 ธาตุ (หินทองแลก 500 แต้มเกียรติยศ) จาก v0.9.11
const COOP_ITEM_FILE_MAP = {
  coop_chalk: "chalk",
  coop_water_balloon: "water-balloon",
  coop_powder_bag: "powder-bag",
  coop_spray_can: "spray",
  coop_soda: "soda",
  coop_ice_bar: "ice-pop",
  coop_hp_milk: "school-milk",
  coop_energy_drink: "energy-drink",
  coop_school_mug: "mug",
  coop_school_emblem: "school-badge",
  coop_whistle: "medal",
  coop_iron_pencil_case: "brick",
  coop_physics_notebook: "school-book",
};
const RARITY_NUM = { white: 0, green: 1, red: 2, gold: 3 };
for (const cItem of COOP_NEW_13_ITEMS) {
  if (!byId(ITEMS, cItem.id)) {
    const isPerm = cItem.group === "perm_stat";
    const imgKey = COOP_ITEM_FILE_MAP[cItem.id] || "";
    ITEMS.push({
      id: cItem.id,
      name: cItem.nameTh,
      category: isPerm ? "outfit" : "consumable",
      slot: isPerm ? "back" : undefined,
      group: cItem.group,
      rarity: typeof cItem.rarity === "number" ? cItem.rarity : (RARITY_NUM[cItem.rarity] ?? 0),
      price: cItem.price,
      stackable: cItem.stackable,
      effect: cItem.group === "throwable" ? "attack" : cItem.effect?.type === "heal_hp" ? "heal" : "speed",
      power: cItem.effect?.healHp || cItem.effect?.dmg || 45,
      atk: cItem.effect?.atk || cItem.effect?.matk || 0,
      def: cItem.effect?.def || 0,
      hp: cItem.effect?.hp || 0,
      speed: cItem.effect?.spdPct ? cItem.effect.spdPct * 3 : 0,
      iconKey: imgKey || cItem.iconKey,
      image: imgKey ? `./assets/items/${imgKey}.png` : "",
      enabled: true,
      icon: "🎒",
    });
  }
}
for (const stone of ELEMENTAL_STONES) {
  if (!byId(ITEMS, stone.id)) {
    const rIdx = typeof stone.rarity === "number" ? stone.rarity : (RARITY_NUM[stone.rarity] ?? 0);
    ITEMS.push({
      id: stone.id,
      name: stone.nameTh,
      category: "stone",
      price: STONE_DEFAULTS.grades[rIdx]?.price || 400,
      element: stone.element,
      stoneElement: stone.element,
      rarity: rIdx,
      honorCost: stone.rarity === "gold" ? HONOR_RULES_DEFAULT.goldStoneExchangeCost : 0,
      lockedByFlag: stone.lockedByFlag || null,
      iconKey: stone.iconKey,
      enabled: true,
      icon: "💎",
    });
  }
}
export { normalizeClassId, CLASS_SWAP_MAP, COOP_NEW_13_ITEMS, ELEMENTAL_STONES };
