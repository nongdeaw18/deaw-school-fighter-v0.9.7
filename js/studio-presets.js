/**
 * Deaw School Fighter — Complete Preset & Template Catalog (v0.9.14)
 * หลักการ: เลือกพรีเซ็ต/เทมเพลต → เปลี่ยนแค่รูปภาพ → ปรับฟังก์ชันเล็กๆ น้อยๆ → บันทึก!
 */

export const BASE_POSES = [
  { id: "poseIdle", label: "🧍 ยืน" },
  { id: "poseWalk", label: "🚶 เดิน" },
  { id: "poseRun", label: "🏃 วิ่ง" },
  { id: "poseSit", label: "🪑 นั่ง" },
  { id: "poseJump", label: "⬆️ กระโดด" },
  { id: "poseAttack", label: "👊 โจมตี" },
  { id: "poseSkill", label: "⚡ สกิล" },
  { id: "poseDash", label: "💨 แดช" },
];

export const DEFAULT_CUSTOM_POSES = [
  { id: "poseHappy", label: "😊 หน้าดีใจ" },
  { id: "poseSad", label: "😢 หน้าเสียใจ" },
  { id: "poseChill", label: "🥶 ท่าหนาวสั่น" },
  { id: "poseFloat", label: "🕊️ ท่าลอยตัว" },
];

export const DEFAULT_CUSTOM_CLASSES = [
  { id: "archer", name: "นักธนู (Archer)", tier: 1, icon: "🏹", role: "ผู้หญิงผมสั้น — โจมตีระยะไกล" },
  { id: "sword", name: "ไฟต์เตอร์ (Fighter)", tier: 1, icon: "👊", role: "ผู้ชายผมตั้ง — ประชิดสมดุล" },
  { id: "mage", name: "นักเวท (Mage)", tier: 1, icon: "📚", role: "ผู้หญิงผมหางม้า — เวทมนตร์วงกว้าง" },
  { id: "guardian", name: "แทงค์ (Tank)", tier: 1, icon: "🛡️", role: "ผู้ชายหัวเกรียน — เลือดและเกราะสูง" },
];

export const DEFAULT_CUSTOM_STATUSES = [
  { id: "st_chill", name: "หนาวสั่น", icon: "🥶", color: "#38bdf8", speedMult: 0.65, dps: 0, shake: true, float: false, fade: false, duration: 4, vfxSheetId: "" },
  { id: "st_burn", name: "เผาไหม้", icon: "🔥", color: "#f97316", speedMult: 1.0, dps: 8, shake: false, float: false, fade: false, duration: 4, vfxSheetId: "" },
  { id: "st_poison", name: "ติดพิษ/กรด", icon: "☠️", color: "#a855f7", speedMult: 0.9, dps: 6, shake: false, float: false, fade: false, duration: 5, vfxSheetId: "" },
  { id: "st_stun", name: "สตั๊น", icon: "💫", color: "#fde047", speedMult: 0.0, dps: 0, shake: true, float: false, fade: false, duration: 2, vfxSheetId: "" },
  { id: "st_lifesteal", name: "ดูดเลือด", icon: "🩸", color: "#ef4444", speedMult: 1.0, dps: -10, shake: false, float: false, fade: false, duration: 5, vfxSheetId: "" },
  { id: "st_heal", name: "ฟื้นฟูเลือด", icon: "💚", color: "#4ade80", speedMult: 1.0, dps: -15, shake: false, float: false, fade: false, duration: 3, vfxSheetId: "" },
  { id: "st_float", name: "ลอยตัวไร้น้ำหนัก", icon: "🕊️", color: "#67e8f9", speedMult: 1.15, dps: 0, shake: false, float: true, fade: false, duration: 4, vfxSheetId: "" },
  { id: "st_invisible", name: "จางหาย/ล่องหน", icon: "👻", color: "#cbd5e1", speedMult: 1.1, dps: 0, shake: false, float: false, fade: true, duration: 4, vfxSheetId: "" },
];

export const DEFAULT_COMBO_TAGS = [
  { id: "cmb_water_elec", tagA: "น้ำ", tagB: "ไฟฟ้า", result: "ช็อตแรง 2 เท่า + ติดสตั๊น", dmgMult: 2.0, applyStatusId: "st_stun", enabled: true },
  { id: "cmb_oil_fire", tagA: "น้ำมัน", tagB: "ไฟ", result: "ระเบิดลุกเผาไหม้วงกว้าง", dmgMult: 1.8, applyStatusId: "st_burn", enabled: true },
  { id: "cmb_ice_heavy", tagA: "น้ำแข็ง", tagB: "ทุบหนัก", result: "แตกกระจาย + ดาเมจเพิ่ม 50%", dmgMult: 1.5, applyStatusId: "st_chill", enabled: true },
  { id: "cmb_poison_wind", tagA: "พิษ", tagB: "ลม", result: "กระจายหมอกพิษวงกว้าง", dmgMult: 1.4, applyStatusId: "st_poison", enabled: true },
];

export const STAGE_GENRE_TEMPLATES = [
  {
    id: "genre_brawl",
    name: "⚔️ เดินวิ่งต่อสู้",
    desc: "Beat 'em up เดินข้างฟันศัตรูเป็น Wave ลุยด่าน",
    viewMode: "2.5d",
    depthScale: true,
    gravity: 1.0,
    allowJump: true,
    allowThrow: true,
    allowStand: true,
    allowSkill: true,
    allowWeather: true,
    allowDrop: true,
    npcPopupEnabled: false,
  },
  {
    id: "genre_tower_def",
    name: "🏰 กันฐาน",
    desc: "Tower Defense ป้องกันฐานฝ่ายเราจากคลื่นศัตรู",
    viewMode: "2d",
    depthScale: false,
    gravity: 1.0,
    allowJump: false,
    allowThrow: true,
    allowStand: true,
    allowSkill: true,
    allowWeather: true,
    allowDrop: true,
    npcPopupEnabled: false,
  },
  {
    id: "genre_base_assault",
    name: "🚀 ปล่อยทัพตีฐาน",
    desc: "Base Assault ฐานเรา vs ฐานศัตรู บุกทำลายฐานอีกฝั่ง",
    viewMode: "2d",
    depthScale: false,
    gravity: 1.0,
    allowJump: true,
    allowThrow: true,
    allowStand: true,
    allowSkill: true,
    allowWeather: true,
    allowDrop: true,
    npcPopupEnabled: false,
  },
  {
    id: "genre_lang_rpg",
    name: "📚 เกมภาษา / RPG",
    desc: "มี Pop-up คุยกับ NPC / คำถามภาษาเมื่อเดินเข้าใกล้",
    viewMode: "2.5d",
    depthScale: true,
    gravity: 1.0,
    allowJump: true,
    allowThrow: false,
    allowStand: true,
    allowSkill: true,
    allowWeather: true,
    allowDrop: true,
    npcPopupEnabled: true,
    npcDialogTitle: "คำถามประจำด่าน",
    npcDialogPrompt: "เลือกคำตอบที่ถูกต้องเพื่อเปิดทางหรือรับบัฟ!",
  },
];

export const WEATHER_PRESETS = [
  { id: "wp_clear", name: "☀️ แดดจัด / ปกติ", effectType: "sun", tint: "rgba(253, 224, 71, 0.08)", darkness: 0, blur: 0, shake: 0, spotlightMode: "none", spotlightRadius: 150, particleType: "none", opacity: 0.85, hpPerSec: 0, speedMult: 1.0, targetPlayer: true, targetMonster: true, targetItems: false, triggerDelaySec: 0, durationSec: 0, windDirection: "none", windStrength: 0, gravity: 0, statusId: "" },
  { id: "wp_rain", name: "🌧️ ฝนตก", effectType: "rain", tint: "rgba(56, 189, 248, 0.16)", darkness: 0.15, blur: 0, shake: 0, spotlightMode: "none", spotlightRadius: 150, particleType: "rain", opacity: 0.85, hpPerSec: 0, speedMult: 0.95, targetPlayer: true, targetMonster: true, targetItems: false, triggerDelaySec: 0, durationSec: 0, windDirection: "down", windStrength: 35, gravity: 1.1, statusId: "" },
  { id: "wp_poison_rain", name: "☠️ ฝนพิษ / ฝนกรด", effectType: "poison_rain", tint: "rgba(132, 204, 22, 0.22)", darkness: 0.25, blur: 0.5, shake: 1, spotlightMode: "none", spotlightRadius: 150, particleType: "poison", opacity: 0.9, hpPerSec: -5, speedMult: 0.9, targetPlayer: false, targetMonster: true, targetItems: false, triggerDelaySec: 15, durationSec: 30, windDirection: "down", windStrength: 40, gravity: 1.0, statusId: "st_poison" },
  { id: "wp_blood_moon", name: "🌕 คืนพระจันทร์สีเลือด", effectType: "blood_moon", tint: "rgba(185, 28, 28, 0.34)", darkness: 0.35, blur: 0, shake: 1.5, spotlightMode: "none", spotlightRadius: 160, particleType: "ember", opacity: 0.9, hpPerSec: 0, speedMult: 1.05, targetPlayer: true, targetMonster: true, targetItems: false, triggerDelaySec: 0, durationSec: 0, windDirection: "side", windStrength: 20, gravity: 0.95, statusId: "" },
  { id: "wp_thunder", name: "⚡ พายุสายฟ้าคลั่ง", effectType: "storm", tint: "rgba(15, 23, 42, 0.42)", darkness: 0.45, blur: 0.5, shake: 4, spotlightMode: "none", spotlightRadius: 160, particleType: "lightning", opacity: 0.92, hpPerSec: -2, speedMult: 0.9, targetPlayer: true, targetMonster: true, targetItems: true, triggerDelaySec: 10, durationSec: 25, windDirection: "side", windStrength: 110, gravity: 1.15, statusId: "st_stun" },
  { id: "wp_snow", name: "❄️ หิมะตกหนาวสั่น", effectType: "snow", tint: "rgba(224, 242, 254, 0.25)", darkness: 0.1, blur: 0.5, shake: 0, spotlightMode: "none", spotlightRadius: 160, particleType: "snow", opacity: 0.9, hpPerSec: 0, speedMult: 0.72, targetPlayer: true, targetMonster: true, targetItems: false, triggerDelaySec: 0, durationSec: 0, windDirection: "down", windStrength: 25, gravity: 0.85, statusId: "st_chill" },
  { id: "wp_fog", name: "🌫️ หมอกลงหนาทึบ", effectType: "fog", tint: "rgba(203, 213, 225, 0.38)", darkness: 0.2, blur: 2.5, shake: 0, spotlightMode: "none", spotlightRadius: 180, particleType: "fog", opacity: 0.88, hpPerSec: 0, speedMult: 0.95, targetPlayer: true, targetMonster: true, targetItems: false, triggerDelaySec: 0, durationSec: 0, windDirection: "none", windStrength: 0, gravity: 0, statusId: "" },
  { id: "wp_meteor", name: "☄️ ฝนดาวตก / อุกกาบาต", effectType: "meteor", tint: "rgba(124, 45, 18, 0.28)", darkness: 0.3, blur: 0, shake: 5, spotlightMode: "none", spotlightRadius: 150, particleType: "meteor", opacity: 0.95, hpPerSec: -4, speedMult: 1.0, targetPlayer: true, targetMonster: true, targetItems: true, triggerDelaySec: 20, durationSec: 20, windDirection: "down", windStrength: 80, gravity: 1.25, statusId: "st_burn" },
  { id: "wp_zerog", name: "🌌 มิติไร้แรงโน้มถ่วง", effectType: "zero_gravity", tint: "rgba(88, 28, 135, 0.28)", darkness: 0.25, blur: 0, shake: 0, spotlightMode: "none", spotlightRadius: 170, particleType: "stars", opacity: 0.9, hpPerSec: 0, speedMult: 1.15, targetPlayer: true, targetMonster: true, targetItems: true, triggerDelaySec: 0, durationSec: 0, windDirection: "up", windStrength: 30, gravity: 0.45, statusId: "st_float" },
  { id: "wp_petals", name: "🌸 หมอกมนตรา / กลีบดอกไม้", effectType: "petals", tint: "rgba(244, 114, 182, 0.16)", darkness: 0.05, blur: 1.0, shake: 0, spotlightMode: "none", spotlightRadius: 160, particleType: "petals", opacity: 0.9, hpPerSec: 3, speedMult: 1.05, targetPlayer: true, targetMonster: false, targetItems: false, triggerDelaySec: 0, durationSec: 0, windDirection: "side", windStrength: 35, gravity: 0.75, statusId: "st_heal" },
  { id: "wp_spot_circle", name: "🔦 สปอร์ตไลท์วงกลมรอบตัว", effectType: "spotlight_circle", tint: "rgba(2, 6, 23, 0.15)", darkness: 0.85, blur: 0, shake: 0, spotlightMode: "circle", spotlightRadius: 140, particleType: "none", opacity: 0.95, hpPerSec: 0, speedMult: 1.0, targetPlayer: true, targetMonster: true, targetItems: false, triggerDelaySec: 0, durationSec: 0, windDirection: "none", windStrength: 0, gravity: 0, statusId: "" },
  { id: "wp_spot_cone", name: "🔦 ไฟฉายตามทิศที่หัน", effectType: "spotlight_cone", tint: "rgba(2, 6, 23, 0.15)", darkness: 0.88, blur: 0, shake: 0, spotlightMode: "cone", spotlightRadius: 210, particleType: "none", opacity: 0.95, hpPerSec: 0, speedMult: 1.0, targetPlayer: true, targetMonster: true, targetItems: false, triggerDelaySec: 0, durationSec: 0, windDirection: "none", windStrength: 0, gravity: 0, statusId: "" },
];

export const DEFAULT_BINDING_PRESETS = [
  {
    id: "bp_heal_potion",
    name: "🧪 น้ำยาเพิ่มเลือด",
    desc: "ปิด ATK/DEF เหลือแค่ HP + ฟื้นฟูเลือด",
    profileType: "items",
    statsEnabled: true,
    stats: { hp: { on: true, val: 120 }, atk: { on: false, val: 0 }, def: { on: false, val: 0 }, speed: { on: false, val: 0 }, price: { on: true, val: 60 }, cooldown: { on: true, val: 2 } },
    statuses: ["st_heal"],
    effectRule: { who: "allies", where: "body", when: "on_use", float: false, fade: false, stun: false, lifesteal: false },
    physics: { dashOn: false, dashDir: "right", dashSpeed: 0, gravityOn: true, gravityScale: 1 },
    tags: ["น้ำ"],
  },
  {
    id: "bp_dark_potion",
    name: "🌑 น้ำยาความมืด (มอนความมืดเพิ่มพลัง)",
    desc: "ก๊อปปี้แล้วเปลี่ยนเป็นน้ำยาแสงได้ทันที",
    profileType: "items",
    statsEnabled: true,
    stats: { hp: { on: false, val: 0 }, atk: { on: true, val: 40 }, def: { on: false, val: 0 }, speed: { on: false, val: 0 }, price: { on: true, val: 150 }, cooldown: { on: true, val: 4 } },
    statuses: [],
    elementFilter: "dark",
    effectRule: { who: "monsters", where: "body", when: "on_touch", float: false, fade: false, stun: false, lifesteal: false },
    physics: { dashOn: false, dashDir: "right", dashSpeed: 0, gravityOn: true, gravityScale: 1 },
    tags: ["ความมืด"],
  },
  {
    id: "bp_light_potion",
    name: "✨ น้ำยาแสง (มอนแสงเพิ่มพลัง)",
    desc: "ตัวอย่างน้ำยาที่ก๊อปปี้มาจากน้ำยาความมืด",
    profileType: "items",
    statsEnabled: true,
    stats: { hp: { on: false, val: 0 }, atk: { on: true, val: 40 }, def: { on: false, val: 0 }, speed: { on: false, val: 0 }, price: { on: true, val: 150 }, cooldown: { on: true, val: 4 } },
    statuses: ["st_heal"],
    elementFilter: "light",
    effectRule: { who: "monsters", where: "body", when: "on_touch", float: false, fade: false, stun: false, lifesteal: false },
    physics: { dashOn: false, dashDir: "right", dashSpeed: 0, gravityOn: true, gravityScale: 1 },
    tags: ["แสง"],
  },
  {
    id: "bp_lifesteal_wpn",
    name: "🩸 อาวุธดูดเลือด",
    desc: "ตีโดนดูดเลือดกลับ + เพิ่ม ATK",
    profileType: "items",
    statsEnabled: true,
    stats: { hp: { on: false, val: 0 }, atk: { on: true, val: 38 }, def: { on: false, val: 0 }, speed: { on: false, val: 0 }, price: { on: true, val: 650 }, cooldown: { on: false, val: 0 } },
    statuses: ["st_lifesteal"],
    effectRule: { who: "enemies", where: "body", when: "on_hit", float: false, fade: false, stun: false, lifesteal: true },
    physics: { dashOn: false, dashDir: "right", dashSpeed: 0, gravityOn: true, gravityScale: 1 },
    tags: ["โลหิต"],
  },
  {
    id: "bp_thunder_stun",
    name: "⚡ สายฟ้าสตั๊น",
    desc: "โจมตีโดนแล้วสตั๊น + ช็อตคอมโบกับน้ำ",
    profileType: "items",
    statsEnabled: true,
    stats: { hp: { on: false, val: 0 }, atk: { on: true, val: 28 }, def: { on: false, val: 0 }, speed: { on: true, val: 10 }, price: { on: true, val: 480 }, cooldown: { on: true, val: 1.5 } },
    statuses: ["st_stun"],
    effectRule: { who: "enemies", where: "overhead", when: "on_hit", float: false, fade: false, stun: true, lifesteal: false },
    physics: { dashOn: false, dashDir: "right", dashSpeed: 0, gravityOn: true, gravityScale: 1 },
    tags: ["ไฟฟ้า"],
  },
  {
    id: "bp_fridge_chill",
    name: "🧊 โซนตู้เย็นหนาวสั่น",
    desc: "ปิดสเตตัสทั้งหมด! เดินเข้าใกล้แล้วติดหนาวสั่น",
    profileType: "events",
    statsEnabled: false,
    stats: { hp: { on: false, val: 0 }, atk: { on: false, val: 0 }, def: { on: false, val: 0 }, speed: { on: false, val: 0 }, price: { on: false, val: 0 }, cooldown: { on: false, val: 0 } },
    statuses: ["st_chill"],
    effectRule: { who: "everyone", where: "ground", when: "on_near", float: false, fade: false, stun: false, lifesteal: false },
    physics: { dashOn: false, dashDir: "right", dashSpeed: 0, gravityOn: true, gravityScale: 1 },
    propZone: { enabled: true, radius: 130, forcePose: "poseChill", lifecycle: "cooldown" },
    tags: ["น้ำแข็ง"],
  },
  {
    id: "bp_antigrav_pad",
    name: "⬆️ แท่นลอยตัวต้านแรงโน้มถ่วง",
    desc: "เหยียบแล้วปิดแรงโน้มถ่วง ดีดลอยขึ้นแกน Y",
    profileType: "events",
    statsEnabled: false,
    stats: { hp: { on: false, val: 0 }, atk: { on: false, val: 0 }, def: { on: false, val: 0 }, speed: { on: false, val: 0 }, price: { on: false, val: 0 }, cooldown: { on: true, val: 1 } },
    statuses: ["st_float"],
    effectRule: { who: "everyone", where: "ground", when: "on_step", float: true, fade: false, stun: false, lifesteal: false },
    physics: { dashOn: true, dashDir: "up", dashSpeed: 320, gravityOn: false, gravityScale: 0 },
    propZone: { enabled: true, radius: 75, forcePose: "poseFloat", lifecycle: "cooldown" },
    tags: ["ไซไฟ"],
  },
  {
    id: "bp_gravity_well",
    name: "🕳️ หลุมแรงดึงดูดไซไฟ",
    desc: "ดูดผู้เล่น มอนสเตอร์ และของที่โยนเข้ากลางหลุม",
    profileType: "events",
    statsEnabled: false,
    stats: { hp: { on: false, val: 0 }, atk: { on: false, val: 0 }, def: { on: false, val: 0 }, speed: { on: false, val: 0 }, price: { on: false, val: 0 }, cooldown: { on: false, val: 0 } },
    statuses: ["st_chill"],
    effectRule: { who: "everyone", where: "ground", when: "on_near", float: true, fade: false, stun: false, lifesteal: false },
    physics: { dashOn: true, dashDir: "left", dashSpeed: 180, gravityOn: true, gravityScale: 1.8 },
    propZone: { enabled: true, radius: 190, forcePose: "", lifecycle: "periodic" },
    tags: ["ไซไฟ"],
  },
  {
    id: "bp_dash_strip",
    name: "💨 แถบบูสต์พุ่งความเร็วสูง",
    desc: "เหยียบแล้วพุ่งไปทางขวาแรงๆ",
    profileType: "events",
    statsEnabled: false,
    stats: { hp: { on: false, val: 0 }, atk: { on: false, val: 0 }, def: { on: false, val: 0 }, speed: { on: true, val: 260 }, price: { on: false, val: 0 }, cooldown: { on: true, val: 0.5 } },
    statuses: [],
    effectRule: { who: "players", where: "ground", when: "on_step", float: false, fade: false, stun: false, lifesteal: false },
    physics: { dashOn: true, dashDir: "right", dashSpeed: 420, gravityOn: true, gravityScale: 1 },
    tags: ["ไซไฟ"],
  },
  {
    id: "bp_popup_shake",
    name: "⚠️ ป้ายเตือนสั่นหาย",
    desc: "ปิดสเตตัสทั้งหมด โผล่สั่นแรงแล้วจางหายไป",
    profileType: "overlays",
    statsEnabled: false,
    stats: { hp: { on: false, val: 0 }, atk: { on: false, val: 0 }, def: { on: false, val: 0 }, speed: { on: false, val: 0 }, price: { on: false, val: 0 }, cooldown: { on: false, val: 0 } },
    statuses: [],
    effectRule: { who: "players", where: "front", when: "on_near", float: false, fade: true, stun: false, lifesteal: false },
    physics: { dashOn: false, dashDir: "up", dashSpeed: 60, gravityOn: false, gravityScale: 0 },
    tags: [],
  },
];

/**
 * Full Object Templates for EVERY single category — Click -> Swap Image -> Done!
 */
export const OBJECT_TEMPLATES = {
  looks: [
    { tplName: "🏹 นักธนู (ผู้หญิงผมสั้น)", desc: "Archer — โจมตีระยะไกล ว่องไว", icon: "🏹", data: { name: "นักธนูใหม่", classId: "archer", tier: 1, rows: 1, cols: 1, fps: 8, scale: 1, footOffsetY: 0, hp: 112, atk: 32, def: 13, speed: 235, hair: "bob", skin: "#f1c292", shirt: "#ffffff", bottom: "#263857", female: true, enabled: true } },
    { tplName: "👊 ไฟต์เตอร์ (ผู้ชายผมตั้ง)", desc: "Fighter — ต่อสู้ระยะประชิดสมดุล", icon: "👊", data: { name: "ไฟต์เตอร์ใหม่", classId: "sword", tier: 1, rows: 1, cols: 1, fps: 8, scale: 1, footOffsetY: 0, hp: 135, atk: 29, def: 17, speed: 215, hair: "two-block", skin: "#e2ad7d", shirt: "#ffffff", bottom: "#30323c", female: false, enabled: true } },
    { tplName: "📚 นักเวท (ผู้หญิงผมหางม้า)", desc: "Mage — พลังเวทวงกว้าง สนับสนุนทีม", icon: "📚", data: { name: "นักเวทใหม่", classId: "mage", tier: 1, rows: 1, cols: 1, fps: 8, scale: 1, footOffsetY: 0, hp: 105, atk: 20, def: 12, speed: 195, hair: "long", skin: "#f0be95", shirt: "#ffffff", bottom: "#243452", female: true, enabled: true } },
    { tplName: "🛡️ แทงค์ (ผู้ชายหัวเกรียน)", desc: "Tank — เลือดและพลังป้องกันสูงสุด", icon: "🛡️", data: { name: "แทงค์ใหม่", classId: "guardian", tier: 1, rows: 1, cols: 1, fps: 8, scale: 1, footOffsetY: 0, hp: 185, atk: 21, def: 28, speed: 175, hair: "buzz", skin: "#eab582", shirt: "#ffffff", bottom: "#997146", female: false, enabled: true } },
    { tplName: "⚡ สายพุ่งไว (Assassin)", desc: "ความเร็วสูง + พุ่งแดชคล่องตัว (เปลี่ยนรูปได้เลย)", icon: "⚡", data: { name: "นักฆ่าเงา", classId: "sword", tier: 2, rows: 7, cols: 8, fps: 12, scale: 1.05, footOffsetY: 0, hp: 100, atk: 42, def: 10, speed: 270, enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "🧙 นักรบน้ำแข็ง (Fantasy)", desc: "ผูกสถานะหนาวสั่นพร้อมสไปรต์ชีตหลายแถว", icon: "🧊", data: { name: "นักรบเหมันต์", classId: "mage", tier: 3, rows: 7, cols: 8, fps: 10, scale: 1.1, footOffsetY: 0, hp: 140, atk: 38, def: 16, speed: 200, boundStatuses: ["st_chill"], enabled: true, tags: ["น้ำแข็ง"] } },
    { tplName: "🤖 นักเรียนไซบอร์ก (Sci-Fi)", desc: "แนวอนาคต เกราะหนา ต้านแรงโน้มถ่วงบางส่วน", icon: "🤖", data: { name: "ไซบอร์ก Mk.I", classId: "guardian", tier: 3, rows: 4, cols: 6, fps: 10, scale: 1.15, footOffsetY: 0, hp: 220, atk: 34, def: 32, speed: 190, enabled: true, tags: ["ไซไฟ", "ไฟฟ้า"] } },
    { tplName: "✨ ตัวละครสไปรต์ชีต 7×8", desc: "พร้อมตาราง 7 แถว × 8 คอลัมน์ (แบบ street-01.png)", icon: "🎞️", data: { name: "นักสู้ 7×8", classId: "sword", tier: 1, rows: 7, cols: 8, fps: 10, scale: 1.0, footOffsetY: 0, bgMode: "white", hp: 130, atk: 28, def: 15, speed: 210, enabled: true } },
  ],
  stands: [
    { tplName: "📐 ครูคณิต (โจมตีวงกว้าง)", desc: "สกิลพื้นที่ AOE + สมการจู่โจม", icon: "📐", data: { name: "ครูคณิต (ร่างใหม่)", color: "#f2c15d", skill: "สมการจู่โจม", type: "area", power: 50, cooldown: 10, rows: 1, cols: 4, fps: 6, scale: 1, enabled: true } },
    { tplName: "⚗️ ครูวิทย์ (ระเบิดเคมี/พิษ)", desc: "สร้างวงพิษ + ระเบิดเคมี", icon: "⚗️", data: { name: "ครูวิทย์ (ร่างใหม่)", color: "#39e8ca", skill: "ระเบิดปฏิกิริยา", type: "area", power: 56, cooldown: 12, boundStatuses: ["st_poison"], rows: 1, cols: 4, fps: 6, scale: 1, enabled: true, tags: ["พิษ"] } },
    { tplName: "📖 ครูไทย (สะกด/สตั๊น)", desc: "สตั๊นศัตรูทั้งกลุ่ม", icon: "📖", data: { name: "ครูไทย (ร่างใหม่)", color: "#f2a0c3", skill: "อักษรสะกด", type: "stun", power: 42, cooldown: 12, boundStatuses: ["st_stun"], rows: 1, cols: 4, fps: 6, scale: 1, enabled: true } },
    { tplName: "🌏 ครูสังคม (ฟื้นเลือดทีม)", desc: "ฮีลเพื่อนร่วมทีมในระยะ", icon: "🌏", data: { name: "ครูสังคม (ร่างใหม่)", color: "#dbb673", skill: "พลังชุมชน", type: "heal", power: 45, cooldown: 14, boundStatuses: ["st_heal"], rows: 1, cols: 4, fps: 6, scale: 1, enabled: true } },
    { tplName: "🏀 ครูพละ (บัฟโจมตี/วิ่งไว)", desc: "เร่งพลังและสปีดทั้งทีม", icon: "🏀", data: { name: "ครูพละ (ร่างใหม่)", color: "#ed765e", skill: "แรงใจนักกีฬา", type: "buff", power: 1.4, cooldown: 15, rows: 1, cols: 4, fps: 6, scale: 1, enabled: true } },
    { tplName: "🤖 หุ่นยนต์ AI ผู้ช่วย (ไซไฟ)", desc: "ยิงเลเซอร์ไฟฟ้าคุ้มกัน", icon: "🤖", data: { name: "โดรนผู้พิทักษ์ AI", color: "#38bdf8", skill: "คลื่นเลเซอร์", type: "area", power: 60, cooldown: 11, boundStatuses: ["st_stun"], rows: 1, cols: 4, fps: 8, scale: 1.1, enabled: true, tags: ["ไซไฟ", "ไฟฟ้า"] } },
  ],
  items: [
    { tplName: "🧪 น้ำยาเพิ่มเลือด", desc: "ฟื้น HP ทันที + ใช้ไว", icon: "🧪", data: { name: "น้ำยาฟื้นเลือดใหม่", category: "consumable", effect: "heal", hp: 100, power: 100, atk: 0, def: 0, speed: 0, price: 60, rarity: 0, cooldown: 2, rows: 1, cols: 1, scale: 1, enabled: true, boundStatuses: ["st_heal"], tags: ["น้ำ"] } },
    { tplName: "🌑 น้ำยาความมืด", desc: "มอนความมืดแตะโดน → เพิ่มพลัง (ต้นแบบ Clone)", icon: "🌑", data: { name: "น้ำยาความมืด", category: "consumable", effect: "attack", hp: 0, atk: 40, def: 0, speed: 0, power: 1.4, price: 150, rarity: 2, element: "dark", rows: 1, cols: 1, scale: 1, enabled: true, tags: ["ความมืด"] } },
    { tplName: "✨ น้ำยาแสง", desc: "มอนแสงแตะโดน → เพิ่มพลัง", icon: "✨", data: { name: "น้ำยาแสง", category: "consumable", effect: "attack", hp: 0, atk: 40, def: 0, speed: 0, power: 1.4, price: 150, rarity: 2, element: "light", rows: 1, cols: 1, scale: 1, enabled: true, tags: ["แสง"] } },
    { tplName: "🩸 อาวุธดูดเลือด", desc: "อาวุธสายไฟต์เตอร์ + ดูดเลือด", icon: "🩸", data: { name: "ดาบดูดเลือดใหม่", category: "weapon", slot: "weapon", cls: "sword", style: "melee", tier: 2, atk: 38, def: 0, hp: 20, speed: 0, price: 850, rarity: 2, rows: 1, cols: 1, scale: 1, enabled: true, boundStatuses: ["st_lifesteal"] } },
    { tplName: "⚡ อาวุธสายฟ้าสตั๊น", desc: "โจมตีระยะไกล + สตั๊น", icon: "⚡", data: { name: "ปืนสายฟ้าใหม่", category: "weapon", slot: "weapon", cls: "archer", style: "ranged", tier: 3, atk: 45, def: 0, hp: 0, speed: 15, price: 1700, rarity: 2, element: "lightning", rows: 1, cols: 1, scale: 1, enabled: true, boundStatuses: ["st_stun"], tags: ["ไฟฟ้า"] } },
    { tplName: "🛡️ เกราะสะท้อนดาเมจ", desc: "สายแทงค์ DEF สูง + สะท้อน", icon: "🛡️", data: { name: "โล่สะท้อนพลัง", category: "weapon", slot: "weapon", cls: "guardian", style: "guard", tier: 3, atk: 12, def: 45, hp: 140, speed: 0, price: 1700, rarity: 3, rows: 1, cols: 1, scale: 1, enabled: true } },
    { tplName: "❄️ ระเบิดปาน้ำแข็ง", desc: "ปาใส่ศัตรูติดหนาวสั่น", icon: "❄️", data: { name: "ลูกบอลน้ำแข็ง", category: "consumable", effect: "cleanse", hp: 0, atk: 25, def: 0, speed: -20, price: 90, rarity: 1, element: "ice", rows: 1, cols: 1, scale: 1, enabled: true, boundStatuses: ["st_chill"], tags: ["น้ำแข็ง"] } },
    { tplName: "📏 น้ำยาย่อส่วน (0.6x)", desc: "ตัวจิ๋วหลบเลเซอร์ง่าย + วิ่งไว", icon: "📏", data: { name: "น้ำยาย่อส่วน", category: "consumable", effect: "speed", power: 1.5, price: 200, rarity: 2, transformScale: 0.6, rows: 1, cols: 1, scale: 1, enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "🗿 น้ำยาไททัน (1.6x)", desc: "ตัวโตตีแรง + เลือดเพิ่ม", icon: "🗿", data: { name: "น้ำยาไททัน", category: "consumable", effect: "attack", power: 1.7, price: 250, rarity: 3, transformScale: 1.6, rows: 1, cols: 1, scale: 1, enabled: true } },
    { tplName: "🐱 สัตว์เลี้ยงคู่ใจ", desc: "ช่วยเพิ่มความเร็ว + ฟื้นฟูเลือด", icon: "🐱", data: { name: "สัตว์เลี้ยงใหม่", category: "pet", slot: "pet", atk: 8, def: 6, hp: 50, speed: 12, price: 900, rarity: 2, rows: 1, cols: 4, fps: 6, scale: 1, enabled: true, boundStatuses: ["st_heal"] } },
  ],
  spriteSheets: [
    { tplName: "🔥 ลูกบอลไฟพุ่ง (1×4 พื้นดำ)", desc: "แบบ fireball.png — ลบพื้นดำอัตโนมัติ (screen)", icon: "🔥", data: { name: "เอฟเฟกต์ลูกบอลไฟ", image: "./assets/effects/guardian/fireball.png", readMode: "ROW", rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 12, loop: false, blend: "screen", bgMode: "black", width: 160, height: 120, anchorX: 0.5, anchorY: 0.5, xCuts: [], yCuts: [], frameRects: [], enabled: true, tags: ["ไฟ"] } },
    { tplName: "💥 แสงฟัน / คริติคอล (1×4)", desc: "เอฟเฟกต์ฟันดาบ/กระแทก", icon: "💥", data: { name: "แสงฟันคริติคอล", image: "./assets/effects/guardian/slash.png", readMode: "ROW", rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 14, loop: false, blend: "alpha", bgMode: "alpha", width: 160, height: 160, anchorX: 0.5, anchorY: 0.5, xCuts: [], yCuts: [], frameRects: [], enabled: true } },
    { tplName: "🥶 ออร่าหนาวสั่น (วงใต้เท้า)", desc: "วนลูปใต้เท้าตัวละครเมื่อติดหนาวสั่น", icon: "🥶", data: { name: "ออร่าหนาวสั่น", image: "./assets/effects/feet/water.png", readMode: "ROW", rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 8, loop: true, blend: "screen", bgMode: "black", width: 140, height: 90, anchorX: 0.5, anchorY: 0.7, xCuts: [], yCuts: [], frameRects: [], enabled: true, tags: ["น้ำแข็ง"] } },
    { tplName: "⚡ ฟ้าผ่า/ช็อตไฟฟ้า (1×4 พื้นดำ)", desc: "เอฟเฟกต์สายฟ้าช็อตศัตรู", icon: "⚡", data: { name: "ฟ้าผ่าช็อตไฟฟ้า", image: "./assets/effects/guardian/circuit.png", readMode: "ROW", rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 14, loop: false, blend: "screen", bgMode: "black", width: 160, height: 180, anchorX: 0.5, anchorY: 0.85, xCuts: [], yCuts: [], frameRects: [], enabled: true, tags: ["ไฟฟ้า"] } },
    { tplName: "💚 วงเวทฮีล/ฟื้นฟู (1×4)", desc: "แสงสีเขียววนรอบตัวตอนเพิ่มเลือด", icon: "💚", data: { name: "วงเวทฟื้นฟูเลือด", image: "./assets/effects/feet/light.png", readMode: "ROW", rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 10, loop: true, blend: "screen", bgMode: "black", width: 150, height: 150, anchorX: 0.5, anchorY: 0.65, xCuts: [], yCuts: [], frameRects: [], enabled: true } },
    { tplName: "☠️ หมอกพิษ / ควันกรด", desc: "หมอกพิษรอบตัวหรือแอ่งกรด", icon: "☠️", data: { name: "หมอกพิษกรด", image: "./assets/effects/attack/dark.png", readMode: "ROW", rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 8, loop: true, blend: "alpha", bgMode: "alpha", width: 160, height: 120, anchorX: 0.5, anchorY: 0.6, xCuts: [], yCuts: [], frameRects: [], enabled: true, tags: ["พิษ"] } },
    { tplName: "🌀 หลุมดำ / แรงดึงดูดไซไฟ", desc: "วนลูปหมุนดูดรอบศูนย์กลาง", icon: "🌀", data: { name: "หลุมดำแรงดึงดูด", image: "./assets/effects/feet/dark.png", readMode: "ROW", rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 12, loop: true, blend: "screen", bgMode: "black", width: 200, height: 140, anchorX: 0.5, anchorY: 0.5, xCuts: [], yCuts: [], frameRects: [], enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "💫 ดาวสตั๊นบนหัว", desc: "หมุนเหนือศีรษะตอนติดสตั๊น", icon: "💫", data: { name: "ดาวสตั๊น", image: "./assets/effects/guardian/magic.png", readMode: "ROW", rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 10, loop: true, blend: "screen", bgMode: "black", width: 100, height: 70, anchorX: 0.5, anchorY: 0.5, xCuts: [], yCuts: [], frameRects: [], enabled: true } },
  ],
  monsters: [
    { tplName: "👊 มอนธรรมดา — สายประชิด", desc: "เดินเข้าหาแล้วต่อย (เปลี่ยนรูปได้เลย)", icon: "👊", data: { name: "นักเลงใหม่", tierLevel: "normal", miniBoss: false, level: 1, hp: 70, atk: 12, def: 3, speed: 95, style: "melee", rows: 1, cols: 6, fps: 8, scale: 1.0, footOffsetY: 0, enabled: true } },
    { tplName: "💨 มอนธรรมดา — สายพุ่งไว", desc: "เคลื่อนที่เร็ว ชอบพุ่งชน", icon: "💨", data: { name: "สายซิ่งใหม่", tierLevel: "normal", miniBoss: false, level: 3, hp: 55, atk: 14, def: 2, speed: 135, style: "melee", rows: 1, cols: 6, fps: 10, scale: 1.0, boundPhysics: { dashOn: true, dashDir: "left", dashSpeed: 240, gravityOn: true, gravityScale: 1 }, enabled: true } },
    { tplName: "🎯 มอนธรรมดา — สายยิงไกล", desc: "รักษาระยะแล้วยิงปาของ", icon: "🎯", data: { name: "มือยิงไกล", tierLevel: "normal", miniBoss: false, level: 5, hp: 60, atk: 16, def: 3, speed: 85, style: "ranged", rows: 1, cols: 6, fps: 8, scale: 1.0, enabled: true } },
    { tplName: "🛡️ มินิบอส — หัวโจกเกราะหนา", desc: "เลือดเยอะ + กันดาเมจสูง", icon: "🛡️", data: { name: "หัวโจกมินิบอส", tierLevel: "mini", miniBoss: true, level: 10, hp: 220, atk: 24, def: 10, speed: 82, style: "melee", rows: 1, cols: 6, fps: 8, scale: 1.3, enabled: true } },
    { tplName: "⚗️ มินิบอส — นักวิทย์ปาขวดเคมี", desc: "โจมตีระยะไกล + ติดพิษ", icon: "⚗️", data: { name: "นักวิทย์คลั่ง", tierLevel: "mini", miniBoss: true, level: 15, hp: 190, atk: 26, def: 7, speed: 92, style: "ranged", boundStatuses: ["st_poison"], rows: 1, cols: 6, fps: 8, scale: 1.25, enabled: true, tags: ["พิษ"] } },
    { tplName: "🤖 มินิบอส — โดรนเลเซอร์ (ไซไฟ)", desc: "ลอยตัวต้านแรงโน้มถ่วง + ยิงช็อตไฟฟ้า", icon: "🤖", data: { name: "โดรนปราบปราม", tierLevel: "mini", miniBoss: true, level: 20, hp: 210, atk: 28, def: 9, speed: 115, style: "ranged", boundStatuses: ["st_stun"], boundPhysics: { dashOn: true, dashDir: "left", dashSpeed: 180, gravityOn: false, gravityScale: 0 }, rows: 1, cols: 4, fps: 10, scale: 1.25, enabled: true, tags: ["ไซไฟ", "ไฟฟ้า"] } },
    { tplName: "👹 บอส — จอมมารโรงเรียนเดียว", desc: "บอสใหญ่ AOE + ฝนเงามืด", icon: "👹", targetCollection: "bosses", data: { name: "บอสจอมมารใหม่", tierLevel: "boss", monster: "thug", skill1: "พุ่งชนเงามืด", skill2: "ฝนเงาถล่ม", hp: 600, atk: 38, def: 14, speed: 88, scale: 1.7, rows: 1, cols: 6, fps: 8, random: true, enabled: true } },
    { tplName: "🥶 บอส — แม่ทัพน้ำแข็ง (Fantasy)", desc: "โจมตีติดหนาวสั่นทั้งวง", icon: "🥶", targetCollection: "bosses", data: { name: "ราชันย์เหมันต์", tierLevel: "boss", monster: "skipper", skill1: "คลื่นเยือกแข็ง", skill2: "พายุหิมะ", hp: 680, atk: 35, def: 18, speed: 80, scale: 1.75, boundStatuses: ["st_chill"], rows: 1, cols: 6, fps: 8, random: true, enabled: true, tags: ["น้ำแข็ง"] } },
    { tplName: "🦾 บอส — หุ่นยนต์ยักษ์ไซไฟ", desc: "เลเซอร์ + จอสั่น + เกราะเหล็ก", icon: "🦾", targetCollection: "bosses", data: { name: "เมกะบอท X-99", tierLevel: "boss", monster: "mechanic", skill1: "ลำแสงเลเซอร์", skill2: "แรงกระแทกพื้น", hp: 820, atk: 42, def: 22, speed: 75, scale: 1.85, boundStatuses: ["st_stun"], rows: 1, cols: 6, fps: 8, random: true, enabled: true, tags: ["ไซไฟ", "ไฟฟ้า"] } },
  ],
  stages: [
    { tplName: "⚔️ เดินวิ่งต่อสู้ — ลานเสาธง", desc: "2.5D + เปิดย่อตัวตามความลึก (Depth Scale ON)", icon: "⚔️", data: { name: "ด่านต่อสู้ใหม่", theme: "yard", genre: "genre_brawl", viewMode: "2.5d", depthScale: true, background: "./assets/stages/yard.png", bgOffsetX: 0, bgOffsetY: 0, bgScale: 1, outOfBoundsMode: "clamp", outOfBoundsDamage: 20, waves: 5, difficulty: 1.0, gravity: 1.0, windDirection: "none", windStrength: 0, monsterMinLv: 1, monsterMaxLv: 10, monsterSpawnCount: 4, randomMonsters: true, randomMiniBoss: true, randomBoss: false, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, weatherId: "wp_clear", npcPopupEnabled: false, bounds: { minX: 55, maxX: 1680, minY: 430, maxY: 665 }, enabled: true } },
    { tplName: "🏰 กันฐาน — ประตูโรงเรียน", desc: "2D คงขนาดตัวละครเท่าเดิม ป้องกันฐานฝ่ายเรา", icon: "🏰", data: { name: "ด่านกันฐานใหม่", theme: "canteen", genre: "genre_tower_def", viewMode: "2d", depthScale: false, background: "./assets/stages/canteen.png", bgOffsetX: 0, bgOffsetY: 0, bgScale: 1, outOfBoundsMode: "clamp", outOfBoundsDamage: 20, waves: 6, difficulty: 1.15, gravity: 1.0, windDirection: "none", windStrength: 0, monsterMinLv: 5, monsterMaxLv: 15, monsterSpawnCount: 5, randomMonsters: true, randomMiniBoss: true, randomBoss: false, allowJump: false, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, weatherId: "wp_rain", npcPopupEnabled: false, bounds: { minX: 55, maxX: 1280, minY: 430, maxY: 665 }, enabled: true } },
    { tplName: "🚀 ปล่อยทัพตีฐาน — สนามบาส", desc: "2D ฐานเรา vs ฐานศัตรู ปล่อยยูนิตปะทะกัน", icon: "🚀", data: { name: "ด่านตีฐานใหม่", theme: "basketball", genre: "genre_base_assault", viewMode: "2d", depthScale: false, background: "./assets/stages/basketball.png", bgOffsetX: 0, bgOffsetY: 0, bgScale: 1, outOfBoundsMode: "damage", outOfBoundsDamage: 25, waves: 5, difficulty: 1.25, gravity: 1.0, windDirection: "side", windStrength: 35, monsterMinLv: 10, monsterMaxLv: 25, monsterSpawnCount: 6, randomMonsters: true, randomMiniBoss: true, randomBoss: true, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, weatherId: "wp_clear", npcPopupEnabled: false, bounds: { minX: 55, maxX: 1680, minY: 430, maxY: 665 }, enabled: true } },
    { tplName: "📚 เกมภาษา / RPG — ห้องสมุด NPC", desc: "2.5D + เปิด Pop-up คุยกับ NPC / คำถาม", icon: "📚", data: { name: "ด่านเกมภาษาใหม่", theme: "library", genre: "genre_lang_rpg", viewMode: "2.5d", depthScale: true, background: "./assets/stages/library.png", bgOffsetX: 0, bgOffsetY: 0, bgScale: 1, outOfBoundsMode: "clamp", outOfBoundsDamage: 20, waves: 3, difficulty: 1.0, gravity: 1.0, windDirection: "none", windStrength: 0, monsterMinLv: 1, monsterMaxLv: 8, monsterSpawnCount: 3, randomMonsters: true, randomMiniBoss: false, randomBoss: false, allowJump: true, allowThrow: false, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, weatherId: "wp_petals", npcPopupEnabled: true, npcDialogTitle: "คำถามภาษาอังกฤษ", npcDialogPrompt: "คุยกับ NPC เพื่อตอบคำถามและรับไอเทมพิเศษ!", bounds: { minX: 55, maxX: 1680, minY: 430, maxY: 665 }, enabled: true } },
    { tplName: "🧪 ห้องแล็บวิทย์ไซไฟ (แรงโน้มถ่วงต่ำ)", desc: "Gravity 0.55x กระโดดลอยสูง ใส่กับดักเคมี/เทสลาได้", icon: "🧪", data: { name: "แล็บวิทย์ลับ", theme: "classroom", genre: "genre_brawl", viewMode: "2.5d", depthScale: true, background: "./assets/stages/classroom.png", bgOffsetX: 0, bgOffsetY: 0, bgScale: 1, outOfBoundsMode: "damage", outOfBoundsDamage: 20, waves: 5, difficulty: 1.3, gravity: 0.55, windDirection: "up", windStrength: 20, monsterMinLv: 12, monsterMaxLv: 30, monsterSpawnCount: 5, randomMonsters: true, randomMiniBoss: true, randomBoss: true, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, weatherId: "wp_zerog", npcPopupEnabled: false, bounds: { minX: 55, maxX: 1680, minY: 430, maxY: 665 }, enabled: true } },
    { tplName: "🌌 ดาดฟ้าคืนพระจันทร์สีเลือด", desc: "ฉากดวลบอสสุดอลังการพร้อมอากาศมืด/สปอร์ตไลท์", icon: "🌌", data: { name: "ดาดฟ้าคืนจันทร์เลือด", theme: "roof", genre: "genre_brawl", viewMode: "2.5d", depthScale: true, background: "./assets/stages/roof.png", bgOffsetX: 0, bgOffsetY: 0, bgScale: 1, outOfBoundsMode: "ko", outOfBoundsDamage: 100, waves: 5, difficulty: 1.5, gravity: 1.05, windDirection: "side", windStrength: 65, monsterMinLv: 20, monsterMaxLv: 45, monsterSpawnCount: 5, randomMonsters: true, randomMiniBoss: true, randomBoss: true, allowJump: true, allowThrow: true, allowStand: true, allowSkill: true, allowWeather: true, allowDrop: true, weatherId: "wp_blood_moon", npcPopupEnabled: false, bounds: { minX: 55, maxX: 1680, minY: 430, maxY: 665 }, enabled: true } },
  ],
  events: [
    // 8 Core Presets recommended + 8 extra Fantasy / Science / Sci-Fi / School presets = 16!
    { tplName: "🧊 แอ่งน้ำ / แอ่งน้ำแข็ง", desc: "เดินเข้าแล้วไถลลื่น + ลุ้นติดหนาวสั่น (แฟนซี)", icon: "🧊", data: { name: "แอ่งน้ำแข็ง", category: "trap", theme: "fantasy", trigger: "on_step", lifecycle: "periodic", radius: 110, cooldownSec: 2, sendChannel: "", receiveChannel: "", targets: { player: true, monster: true, throwable: true }, boundStatuses: ["st_chill"], friction: 0.2, rows: 1, cols: 1, fps: 6, scale: 1, enabled: true, tags: ["น้ำแข็ง", "น้ำ"] } },
    { tplName: "💣 หลุมระเบิดนับถอยหลัง", desc: "เหยียบ → นับถอยหลัง + จอสั่น + ระเบิดกระเด็น (แฟนซี)", icon: "💣", data: { name: "หลุมระเบิด", category: "trap", theme: "fantasy", trigger: "on_step", lifecycle: "once", radius: 130, delaySec: 1.5, screenShake: 6, damage: 45, sendChannel: "", receiveChannel: "", targets: { player: true, monster: true, throwable: true }, boundStatuses: ["st_burn"], rows: 1, cols: 4, fps: 10, scale: 1, enabled: true, tags: ["ไฟ"] } },
    { tplName: "⬆️ แท่นลอยตัวต้านแรงโน้มถ่วง", desc: "เหยียบแล้วปิดแรงโน้มถ่วง ดีดลอยขึ้น (วิทย์)", icon: "⬆️", data: { name: "แท่นลอยตัว", category: "trap", theme: "science", trigger: "on_step", lifecycle: "cooldown", radius: 75, cooldownSec: 1, sendChannel: "", receiveChannel: "", targets: { player: true, monster: true, throwable: true }, boundStatuses: ["st_float"], boundPhysics: { dashOn: true, dashDir: "up", dashSpeed: 320, gravityOn: false, gravityScale: 0 }, rows: 1, cols: 4, fps: 8, scale: 1, enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "🌀 ประตูวาร์ปคู่ A ↔ B", desc: "เชื่อมด้วย Channel ID วาร์ปคน/กระสุน/ของโยน (แฟนซี/ไซไฟ)", icon: "🌀", data: { name: "ประตูวาร์ป A", category: "trap", theme: "scifi", trigger: "on_step", lifecycle: "cooldown", radius: 70, cooldownSec: 1.5, sendChannel: "portal_A", receiveChannel: "portal_B", targets: { player: true, monster: true, throwable: true }, rows: 1, cols: 4, fps: 12, scale: 1.1, enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "🔴 ประตูเลเซอร์เปิด-ปิด", desc: "คุมจังหวะหรือผูกสวิตช์ Channel ID (ไซไฟ)", icon: "🔴", data: { name: "ประตูเลเซอร์", category: "trap", theme: "scifi", trigger: "on_channel", lifecycle: "periodic", radius: 60, intervalSec: 3, damage: 30, sendChannel: "", receiveChannel: "sw_01", targets: { player: true, monster: true, throwable: false }, boundStatuses: ["st_stun"], rows: 1, cols: 4, fps: 12, scale: 1.1, enabled: true, tags: ["ไฟฟ้า", "ไซไฟ"] } },
    { tplName: "🔘 สวิตช์ปุ่มเหยียบเชื่อมสัญญาณ", desc: "เหยียบหรือโยนของไปทับ → ส่งสัญญาณเปิดประตู/เปลี่ยนอากาศ", icon: "🔘", data: { name: "ปุ่มเหยียบสวิตช์", category: "prop", theme: "scifi", trigger: "on_step", lifecycle: "cooldown", radius: 60, cooldownSec: 0.5, sendChannel: "sw_01", receiveChannel: "", targets: { player: true, monster: true, throwable: true }, changeWeatherId: "", rows: 1, cols: 2, fps: 4, scale: 0.9, enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "🕳️ หลุมแรงดึงดูดไซไฟ (Gravity Well)", desc: "ดูดผู้เล่น/มอน/ของโยนเข้าศูนย์กลาง (ไซไฟ)", icon: "🕳️", data: { name: "หลุมแรงดึงดูด", category: "trap", theme: "scifi", trigger: "on_near", lifecycle: "periodic", radius: 190, pullForce: 180, sendChannel: "", receiveChannel: "", targets: { player: true, monster: true, throwable: true }, boundPhysics: { dashOn: true, dashDir: "left", dashSpeed: 180, gravityOn: true, gravityScale: 1.8 }, rows: 1, cols: 4, fps: 12, scale: 1.2, enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "🧪 บีกเกอร์เคมีตีแตก", desc: "ตีพังได้ → แตกแล้วเสกแอ่งกรด/ควันพิษ/ฮีล (วิทย์)", icon: "🧪", data: { name: "บีกเกอร์เคมี", category: "prop", theme: "science", trigger: "on_hit", lifecycle: "destructible", hp: 30, radius: 120, damage: 20, sendChannel: "", receiveChannel: "", targets: { player: true, monster: true, throwable: true }, boundStatuses: ["st_poison"], rows: 1, cols: 1, fps: 6, scale: 1, enabled: true, tags: ["พิษ", "น้ำ"] } },
    { tplName: "🧊 ตู้เย็นสหกรณ์ (โซนหนาวสั่น)", desc: "เดินเข้าใกล้รัศมี → ติดหนาวสั่น + สลับท่า", icon: "🧊", data: { name: "ตู้เย็นสหกรณ์", category: "prop", theme: "school", trigger: "on_near", lifecycle: "periodic", radius: 130, sendChannel: "", receiveChannel: "", targets: { player: true, monster: true, throwable: false }, boundStatuses: ["st_chill"], forcePose: "poseChill", rows: 1, cols: 1, fps: 6, scale: 1.2, enabled: true, tags: ["น้ำแข็ง"] } },
    { tplName: "🪑 โต๊ะ/เก้าอี้ (หยิบโยนได้)", desc: "ยกทุ่มใส่มอนหรือโยนไปทับปุ่มเหยียบได้", icon: "🪑", data: { name: "เก้าอี้นักเรียน", category: "prop", theme: "school", trigger: "on_interact", lifecycle: "destructible", throwable: true, hp: 25, radius: 45, targets: { player: true, monster: true, throwable: true }, boundPhysics: { dashOn: false, dashDir: "right", dashSpeed: 0, gravityOn: true, gravityScale: 1.1 }, rows: 1, cols: 1, scale: 1, enabled: true } },
    { tplName: "➡️ สายพานเลื่อน / พัดลมเป่า", desc: "ผลักตัวละครและของไปทิศ ซ้าย/ขวา/ขึ้น/ลง", icon: "➡️", data: { name: "สายพานเลื่อน", category: "trap", theme: "science", trigger: "on_step", lifecycle: "periodic", radius: 120, boundPhysics: { dashOn: true, dashDir: "right", dashSpeed: 150, gravityOn: true, gravityScale: 1 }, targets: { player: true, monster: true, throwable: true }, rows: 1, cols: 4, fps: 10, scale: 1, enabled: true } },
    { tplName: "⚡ ขดลวดเทสลา (ไฟฟ้าคู่)", desc: "เปิด-ปิดเป็นจังหวะ ช็อตติดสตั๊น", icon: "⚡", data: { name: "ขดลวดเทสลา", category: "trap", theme: "science", trigger: "on_timer", lifecycle: "periodic", intervalSec: 2.5, radius: 110, damage: 22, boundStatuses: ["st_stun"], targets: { player: true, monster: true, throwable: false }, rows: 1, cols: 4, fps: 14, scale: 1, enabled: true, tags: ["ไฟฟ้า"] } },
    { tplName: "💨 แถบบูสต์ความเร็ว (Dash Strip)", desc: "เหยียบแล้วพุ่งไปข้างหน้าแรงๆ", icon: "💨", data: { name: "แถบบูสต์ความเร็ว", category: "trap", theme: "scifi", trigger: "on_step", lifecycle: "cooldown", cooldownSec: 0.5, radius: 80, boundPhysics: { dashOn: true, dashDir: "right", dashSpeed: 420, gravityOn: true, gravityScale: 1 }, targets: { player: true, monster: true, throwable: true }, rows: 1, cols: 4, fps: 12, scale: 1, enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "🌿 พุ่มไม้พรางตัว (ล่องหน)", desc: "เข้าโซนแล้วจางหาย มอนมองไม่เห็นชั่วคราว", icon: "🌿", data: { name: "พุ่มไม้พรางตัว", category: "prop", theme: "fantasy", trigger: "on_near", lifecycle: "periodic", radius: 95, boundStatuses: ["st_invisible"], targets: { player: true, monster: false, throwable: false }, rows: 1, cols: 1, scale: 1.1, enabled: true } },
    { tplName: "🛡️ ป้อมปืน/โดรนอัตโนมัติ", desc: "เลือกฝ่ายเรา (กันฐาน) หรือฝ่ายศัตรูได้", icon: "🤖", data: { name: "ป้อมปืนอัตโนมัติ", category: "prop", theme: "scifi", trigger: "on_near", lifecycle: "destructible", hp: 150, radius: 260, damage: 18, faction: "ally", targets: { player: false, monster: true, throwable: false }, rows: 1, cols: 4, fps: 10, scale: 1.1, enabled: true, tags: ["ไซไฟ"] } },
    { tplName: "🎁 แคปซูลสุ่มพลัง (Mystery Pod)", desc: "ตีหรือเหยียบแล้วสุ่มบัฟ/เปลี่ยนขนาด", icon: "🎁", data: { name: "แคปซูลสุ่มพลัง", category: "prop", theme: "scifi", trigger: "on_hit", lifecycle: "once", radius: 70, randomPreset: true, targets: { player: true, monster: false, throwable: false }, rows: 1, cols: 2, fps: 6, scale: 1, enabled: true, tags: ["ไซไฟ"] } },
  ],
  overlays: [
    { tplName: "💬 ป้ายแจ้งเตือนเด้ง-สั่น", desc: "โผล่ขึ้นมาแป๊บเดียวแล้วจางหาย", icon: "💬", data: { name: "ป้ายแจ้งเตือนใหม่", mode: "toast", shape: "rounded", trigger: "event", effect: "pop_bounce", position: "top", speed: 1.25, duration: 2.0, opacity: 0.92, transparent: false, showDisplay: false, title: "แจ้งเตือน!", text: "ข้อความแจ้งเตือนผู้เล่น", bgColor: "#0f172a", borderColor: "#38bdf8", windows: [], enabled: true } },
    { tplName: "🗣️ กล่องคุย NPC / เกมภาษา", desc: "Pop-up สนทนาหรือคำถามเมื่อเข้าใกล้ NPC", icon: "🗣️", data: { name: "กล่องคุย NPC", mode: "bubble", shape: "speech", trigger: "npc", effect: "fade", position: "center", speed: 1.0, duration: 4.0, opacity: 0.96, transparent: false, showDisplay: true, title: "ครู / NPC ถามว่า...", text: "พิมพ์คำถามหรือบทสนทนาตรงนี้", bgColor: "#fef9c3", borderColor: "#92400e", windows: [], enabled: true } },
    { tplName: "🥶 ป้ายเตือนเข้าโซนหนาวสั่น", desc: "โผล่ขอบบนเมื่อติดสถานะพิเศษ", icon: "🥶", data: { name: "เตือนโซนหนาว", mode: "banner", shape: "rounded", trigger: "status", effect: "shake_hard", position: "top", speed: 1.0, duration: 2.2, opacity: 0.9, transparent: false, showDisplay: true, title: "🥶 หนาวสั่น!", text: "คุณเดินเข้ามาใกล้ตู้เย็น — ความเร็วลดลง!", bgColor: "#0c4a6e", borderColor: "#38bdf8", windows: [], enabled: true } },
    { tplName: "⚠️ แบนเนอร์บอสปรากฏตัว", desc: "พุ่งเฉียงแนวอนิเมะ + สั่นจอ", icon: "⚠️", data: { name: "เตือนบอสมาแล้ว", mode: "banner", shape: "sharp", trigger: "boss", effect: "diagonal_cut", position: "center", speed: 1.25, duration: 2.5, opacity: 0.95, transparent: false, showDisplay: true, title: "⚠️ WARNING!", text: "บอสประจำด่านปรากฏตัวแล้ว!", bgColor: "#450a0a", borderColor: "#ef4444", windows: [], enabled: true } },
    { tplName: "🎉 ป้ายผ่าน Wave / ชนะ", desc: "ป้ายเด้งแสดงความยินดีกลางจอ", icon: "🎉", data: { name: "ผ่านเวฟแล้ว", mode: "popup", shape: "rounded", trigger: "wave_clear", effect: "zoom_punch", position: "center", speed: 1.0, duration: 2.0, opacity: 0.94, transparent: false, showDisplay: false, title: "🎉 ยอดเยี่ยม!", text: "ผ่าน Wave นี้เรียบร้อย!", bgColor: "#14532d", borderColor: "#4ade80", windows: [], enabled: true } },
    { tplName: "💀 ขอบแดงเลือดใกล้หมด", desc: "กรอบโปร่งใสรอบจอเตือนอันตราย", icon: "💀", data: { name: "เตือน HP ต่ำ", mode: "overlay", shape: "fullscreen", trigger: "low_hp", effect: "fade", position: "center", speed: 1.5, duration: 1.5, opacity: 0.65, transparent: true, showDisplay: false, title: "ระวัง!", text: "HP เหลือน้อยมาก!", bgColor: "#7f1d1d", borderColor: "#ef4444", windows: [], enabled: true } },
  ],
};

export function cloneObj(x) {
  return JSON.parse(JSON.stringify(x));
}

export function ensureStudioData(data) {
  if (!Array.isArray(data.customStatuses) || !data.customStatuses.length) data.customStatuses = cloneObj(DEFAULT_CUSTOM_STATUSES);
  if (!Array.isArray(data.customPresets) || !data.customPresets.length) data.customPresets = cloneObj(DEFAULT_BINDING_PRESETS);
  if (!Array.isArray(data.customPoses) || !data.customPoses.length) data.customPoses = cloneObj(DEFAULT_CUSTOM_POSES);
  if (!Array.isArray(data.customClasses) || !data.customClasses.length) data.customClasses = cloneObj(DEFAULT_CUSTOM_CLASSES);
  if (!Array.isArray(data.comboTags) || !data.comboTags.length) data.comboTags = cloneObj(DEFAULT_COMBO_TAGS);
  if (!Array.isArray(data.customBindings)) data.customBindings = [];
  if (!Array.isArray(data.userTemplates)) data.userTemplates = [];
  if (!Array.isArray(data.gridPresets)) data.gridPresets = [];
  if (!Array.isArray(data.stageProps)) data.stageProps = [];
  if (!Array.isArray(data.events)) data.events = [];
  if (!Array.isArray(data.overlays)) data.overlays = [];
  if (!Array.isArray(data.weathers) || !data.weathers.length) data.weathers = cloneObj(WEATHER_PRESETS);
  if (!data.settings) data.settings = {};
  if (!data.settings.modeStageRules) {
    data.settings.modeStageRules = {
      wave: { randomOrder: false, stages: (data.stages || []).map((s) => s.id) },
      coop: { randomOrder: true, stages: (data.stages || []).map((s) => s.id) },
      pvp: { randomOrder: true, stages: (data.stages || []).map((s) => s.id) },
      boss_hunt: { randomOrder: false, stages: (data.stages || []).map((s) => s.id) },
    };
  }
}

// --- v0.9.15 Shared Studio Helpers: Scroll Preservation, Collapsible Cards, Per-Page UI Preview ---

const _scrollMap = new Map();
const _collapsedSet = new Set();

export function captureScrollState(rootEl) {
  if (!rootEl) return null;
  const snap = {};
  for (const sel of [".dsf-work-pane", ".dsf-list-scroll", ".dsf-nav", ".dsf-sheet-wrap", ".dsf-target-grid"]) {
    const el = rootEl.matches?.(sel) ? rootEl : rootEl.querySelector?.(sel);
    if (el) snap[sel] = { top: el.scrollTop, left: el.scrollLeft };
  }
  return snap;
}

export function restoreScrollState(rootEl, snap) {
  if (!rootEl || !snap) return;
  const apply = () => {
    for (const [sel, pos] of Object.entries(snap)) {
      const el = rootEl.matches?.(sel) ? rootEl : rootEl.querySelector?.(sel);
      if (el) {
        el.scrollTop = pos.top;
        el.scrollLeft = pos.left;
      }
    }
  };
  apply();
  requestAnimationFrame(apply);
}

export function saveNamedScroll(key, rootEl) {
  const s = captureScrollState(rootEl);
  if (s) _scrollMap.set(key, s);
}

export function loadNamedScroll(key, rootEl) {
  const s = _scrollMap.get(key);
  if (s) restoreScrollState(rootEl, s);
}

export function isPanelCollapsed(id) {
  return _collapsedSet.has(id);
}

export function togglePanelCollapsed(id, cardEl) {
  const next = !_collapsedSet.has(id);
  if (next) _collapsedSet.add(id);
  else _collapsedSet.delete(id);
  if (cardEl) {
    cardEl.classList.toggle("is-collapsed", next);
    const btn = cardEl.querySelector(`[data-col-btn="${id}"]`);
    if (btn) btn.textContent = next ? "▸ ขยาย" : "▾ ย่อ";
  }
  return next;
}

export function collapseBtnHtml(id) {
  const col = isPanelCollapsed(id);
  return `<button type="button" class="dsf-collapse-btn" data-col-btn="${id}">${col ? "▸ ขยาย" : "▾ ย่อ"}</button>`;
}

export function bindCollapseButtons(rootEl) {
  if (!rootEl) return;
  rootEl.querySelectorAll("[data-col-btn]").forEach((btn) => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const id = btn.dataset.colBtn;
      const card = btn.closest(".dsf-card");
      togglePanelCollapsed(id, card);
    };
  });
}

export const UI_PAGE_DEFINITIONS = [
  {
    key: "login",
    label: "🔑 หน้าล็อกอิน (Login)",
    defaultTitle: "นักสู้โรงเรียนเดียว",
    windowW: 62,
    windowH: 72,
    buttons: [
      { id: "btn_play", label: "เข้าเล่นเกม", defaultEnabled: true, labelKey: "" },
      { id: "btn_shuffle", label: "สุ่มชื่อ", defaultEnabled: true, labelKey: "" },
      { id: "btn_upload_av", label: "อัปโหลดรูปโปรไฟล์", defaultEnabled: true, labelKey: "" },
      { id: "btn_fullscreen", label: "เต็มจอ", defaultEnabled: true, labelKey: "" },
      { id: "btn_leader_tab", label: "ตารางอันดับ", defaultEnabled: true, labelKey: "" },
      { id: "btn_admin_gear", label: "⚙ แอดมิน (เฟือง)", defaultEnabled: true, labelKey: "" },
    ],
  },
  {
    key: "character",
    label: "🧑 เลือก/สร้างตัวละคร",
    defaultTitle: "เลือกตัวละคร",
    windowW: 82,
    windowH: 78,
    buttons: [
      { id: "btn_char_archer", label: "🏹 นักธนู", defaultEnabled: true, labelKey: "" },
      { id: "btn_char_fighter", label: "👊 ไฟต์เตอร์", defaultEnabled: true, labelKey: "" },
      { id: "btn_char_mage", label: "📚 นักเวท", defaultEnabled: true, labelKey: "" },
      { id: "btn_char_tank", label: "🛡️ แทงค์", defaultEnabled: true, labelKey: "" },
      { id: "btn_char_del", label: "🗑️ ลบตัวละคร", defaultEnabled: true, labelKey: "" },
    ],
  },
  {
    key: "stand",
    label: "🎓 หน้าผู้พิทักษ์",
    defaultTitle: "เลือกผู้พิทักษ์",
    windowW: 84,
    windowH: 80,
    buttons: [
      { id: "btn_stand_pick", label: "เลือกผู้พิทักษ์นี้", defaultEnabled: true, labelKey: "" },
      { id: "btn_stand_back", label: "‹ กลับ", defaultEnabled: true, labelKey: "" },
    ],
  },
  {
    key: "lobby",
    label: "🏫 หน้า Lobby หลัก",
    defaultTitle: "ห้องพักนักเรียน (Lobby)",
    windowW: 88,
    windowH: 82,
    buttons: [
      { id: "mode_wave", label: "โหมด Wave", defaultEnabled: true, labelKey: "modeWave" },
      { id: "btn_party", label: "ล่าบอส", defaultEnabled: true, labelKey: "btnParty" },
      { id: "mode_pvp", label: "โหมด PvP", defaultEnabled: true, labelKey: "modePvp" },
      { id: "mode_coop", label: "โหมด Co-op", defaultEnabled: true, labelKey: "modeCoop" },
      { id: "btn_dressing", label: "แต่งตัว", defaultEnabled: true, labelKey: "btnDressing" },
      { id: "btn_inventory", label: "กระเป๋านักเรียน", defaultEnabled: true, labelKey: "btnInventory" },
      { id: "btn_shop", label: "ร้านค้า", defaultEnabled: true, labelKey: "btnShop" },
      { id: "btn_account", label: "บัญชี", defaultEnabled: true, labelKey: "btnAccount" },
      { id: "btn_leave", label: "ออกจากเกม", defaultEnabled: true, labelKey: "btnLeaveGame" },
    ],
  },
  {
    key: "dressing",
    label: "👕 หน้าแต่งตัว",
    defaultTitle: "ห้องแต่งตัว",
    windowW: 88,
    windowH: 84,
    buttons: [
      { id: "btn_wear", label: "สวมใส่ / ถอดออก", defaultEnabled: true, labelKey: "" },
      { id: "btn_improve", label: "ตีบวก / ฝังหินธาตุ", defaultEnabled: true, labelKey: "" },
      { id: "btn_sell_fit", label: "ขายทิ้ง", defaultEnabled: true, labelKey: "" },
    ],
  },
  {
    key: "shop",
    label: "🎒 ร้านค้า / กระเป๋า",
    defaultTitle: "ร้านค้า / กระเป๋านักเรียน",
    windowW: 86,
    windowH: 82,
    buttons: [
      { id: "btn_buy", label: "ซื้อไอเทม", defaultEnabled: true, labelKey: "" },
      { id: "btn_enhance", label: "ตีบวก", defaultEnabled: true, labelKey: "" },
      { id: "btn_socket", label: "ฝังธาตุ", defaultEnabled: true, labelKey: "" },
      { id: "btn_sell", label: "ขาย", defaultEnabled: true, labelKey: "" },
      { id: "btn_use_book", label: "ใช้หนังสือ", defaultEnabled: true, labelKey: "" },
    ],
  },
  {
    key: "battle",
    label: "⚔️ หน้าต่อสู้ (HUD)",
    defaultTitle: "สนามต่อสู้ (Battle HUD)",
    windowW: 94,
    windowH: 84,
    buttons: [
      { id: "hud_attack", label: "👊 โจมตี", defaultEnabled: true, labelKey: "" },
      { id: "hud_jump", label: "⬆ กระโดด", defaultEnabled: true, labelKey: "" },
      { id: "hud_stand", label: "✦ ผู้พิทักษ์", defaultEnabled: true, labelKey: "" },
      { id: "hud_dash", label: "💨 แดช", defaultEnabled: true, labelKey: "" },
      { id: "hud_rally", label: "📣 รวมพล", defaultEnabled: true, labelKey: "" },
      { id: "hud_q1", label: "ช่องไอเทม 1", defaultEnabled: true, labelKey: "" },
      { id: "hud_q2", label: "ช่องไอเทม 2", defaultEnabled: true, labelKey: "" },
      { id: "hud_pause", label: "Ⅱ หยุดเกม", defaultEnabled: true, labelKey: "" },
    ],
  },
  {
    key: "account",
    label: "👤 หน้าบัญชี",
    defaultTitle: "จัดการบัญชี",
    windowW: 66,
    windowH: 66,
    buttons: [
      { id: "btn_acc_pic", label: "เปลี่ยนรูปโปรไฟล์", defaultEnabled: true, labelKey: "" },
      { id: "btn_acc_pass", label: "ตั้งรหัสผ่าน", defaultEnabled: true, labelKey: "" },
    ],
  },
];


// --- Phase 1-5 Spec Additions (Merged onto v0.9.7-main) ---

export const GRID_ZONE_TYPES = [
  { code: ".", label: "ช่องว่าง", color: "#1e293b" },
  { code: "W", label: "กำแพง/สุดขอบ", color: "#475569" },
  { code: "P", label: "เดินได้/พื้นหลัก", color: "#15803d" },
  { code: "S", label: "จุดเกิดผู้เล่น", color: "#0369a1" },
  { code: "B", label: "จุดเกิดบอส/มอน", color: "#7e22ce" },
  { code: "T", label: "กับดัก/อีเวนต์", color: "#b91c1c" },
  { code: "SW", label: "สวิตช์/ช่องสัญญาณ", color: "#d97706" },
  { code: "H", label: "โซนลอย/แรงโน้มถ่วง", color: "#0d9488" },
  { code: "D", label: "ตกขอบ/อันตราย", color: "#450a0a" },
];

export const GRID_SHAPE_TEMPLATES = [
  { id: "full", label: "1. สี่เหลี่ยมเต็ม" },
  { id: "top", label: "2. ครึ่งบน" },
  { id: "bottom", label: "ครึ่งล่าง" },
  { id: "left", label: "3. ครึ่งซ้าย" },
  { id: "right", label: "4. ครึ่งขวา" },
  { id: "circle", label: "5. วงกลม" },
  { id: "ellipse", label: "6. วงรี" },
  { id: "tri", label: "7. สามเหลี่ยม" },
  { id: "triInv", label: "8. สามเหลี่ยมหัวกลับ" },
];

export function createDefaultGrid(cols = 16, rows = 8) {
  const cells = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) return "W";
      if (r >= 3 && r <= rows - 2) return "P";
      return ".";
    })
  );
  return {
    cols,
    rows,
    fallbackBounds: { minX: 60, maxX: 1220, minY: 280, maxY: 680 },
    cells,
    bindings: [],
  };
}

export function createDefaultStageLayers() {
  return {
    L3_background: { enabled: true, locked: false, parallax: 0.25, zoom: 1.0, offsetX: 0, offsetY: 0 },
    L2_midground: { enabled: true, locked: false, showGrid: true, ySort: true },
    L1_foreground: { enabled: false, locked: false, ignoreDarkness: true, dimWithStage: false, opacity: 0.9, offsetX: 0, offsetY: 0, fx: "none" },
  };
}

export function ensurePhase1To5Data(data) {
  ensureStudioData(data);
  if (!Array.isArray(data.stages)) data.stages = [];
  data.stages.forEach((st) => {
    if (!st.grid || !Array.isArray(st.grid.cells)) st.grid = createDefaultGrid(16, 8);
    if (!Array.isArray(st.grid.bindings)) st.grid.bindings = [];
    if (!st.layers) st.layers = createDefaultStageLayers();
    if (!st.layers.L1_foreground) st.layers.L1_foreground = createDefaultStageLayers().L1_foreground;
    if (!st.layers.L2_midground) st.layers.L2_midground = createDefaultStageLayers().L2_midground;
    if (!st.layers.L3_background) st.layers.L3_background = createDefaultStageLayers().L3_background;
  });
  if (!Array.isArray(data.userTemplates)) data.userTemplates = [];
  if (!Array.isArray(data.gridPresets)) data.gridPresets = [];
  data.userTemplates.forEach((t) => {
    if (!Array.isArray(t.lockedFields)) t.lockedFields = [];
    if (!t.version) t.version = "1.0";
  });
}

export function applyGridShape(cells, shape, brush, mode = "overwrite") {
  const rows = cells.length;
  const cols = rows ? cells[0].length : 0;
  const cx = (cols - 1) / 2;
  const cy = (rows - 1) / 2;
  const next = cells.map((row) => row.slice());
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let hit = false;
      if (shape === "full") hit = true;
      else if (shape === "top") hit = r < rows / 2;
      else if (shape === "bottom") hit = r >= rows / 2;
      else if (shape === "left") hit = c < cols / 2;
      else if (shape === "right") hit = c >= cols / 2;
      else if (shape === "circle") {
        const rad = Math.min(rows, cols) * 0.42;
        hit = Math.hypot(c - cx, r - cy) <= rad;
      } else if (shape === "ellipse") {
        hit = ((c - cx) / (cols * 0.42)) ** 2 + ((r - cy) / (rows * 0.42)) ** 2 <= 1;
      } else if (shape === "tri") {
        const span = ((r + 1) / rows) * (cols / 2);
        hit = Math.abs(c - cx) <= span;
      } else if (shape === "triInv") {
        const span = ((rows - r) / rows) * (cols / 2);
        hit = Math.abs(c - cx) <= span;
      }
      if (hit) {
        if (mode === "empty" && next[r][c] !== ".") continue;
        next[r][c] = brush;
      }
    }
  }
  return next;
}
