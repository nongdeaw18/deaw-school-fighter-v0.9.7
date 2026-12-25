import {activeStatuses} from "./status-effects.js";
import { applyGlobalUiTheme, renderCustomMenuButtons, getMenuLabel } from "./ui-fx.js";
import { renderOverlayDom } from "./overlay-fx.js";
import { createV0911Services, normalizeClassId, dryRunMigrateSave, commitMigrateSave, attemptUpgrade, exchangeGoldElementalStone, rollMonsterDrop, generateMonster } from "./v0911-bridge.js";

if (typeof window !== "undefined") {
  window.DSF_V0911 = {
    ...createV0911Services(),
    normalizeClassId,
    dryRunMigrateSave,
    commitMigrateSave,
    attemptUpgrade,
    exchangeGoldElementalStone,
    rollMonsterDrop,
    generateMonster
  };
}
import {itemIconAsset} from "./item-icons.js";
import {stoneAvailable,stoneRule,stoneRules,stoneBuyCheck,gearAllowed,gearSocketAllowed,socketCheck,fusionCheck,stoneBonus} from "./elemental.js";
import {control} from "./iso.js";
import {cover,paintCover} from "./cover.js";
const pageURL=()=>location.href.split("?")[0].split("#")[0];
function ensureLandscapeFullscreen() {
  if (!cfg?.flags?.forceFullscreen || ["127.0.0.1", "localhost"].includes(location.hostname)) return;
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    if (screen.orientation && screen.orientation.lock) {
      screen.orientation.lock("landscape").catch(() => {});
    }
  } catch {}
}
const storage=(()=>{try{return window.localStorage}catch{return {getItem(){return null},setItem(){},removeItem(){}}}})();
import {
  give,
  level,
  profileAction,
  jobs,
  elements,
  rarities,
  stackable,
  equipped,
  sellValue,
  enhanceCost,
  DEFAULTS,
  clone,
  byId,
  enabled,
  owned,
  freshProfile,
  itemStats,
} from "./data.js";
import {
  hazard,
  spawnTest,
  wager,
  newMatch,
  step,
  settleProfile,
  snapshot,
  W,
  H,
} from "./engine.js";
import { student,teacher } from "./rig.js";
import { getImage,readyArt,preloadSpriteSheets,drawStage, drawActor, drawMatch, portrait } from "./render.js";
import * as store from "./store.js";
import { adminView } from "./admin.js";
const root = document.querySelector("#app"),
  toastEl = document.querySelector("#toast");
let cfg = clone(DEFAULTS),
  profile = null,
  screen = "login",
  timer = 0,
  raf = 0,
  poll = 0,
  cleanup = null,
  room = null,
  ws = null,
  match = null,
  mode = "wave",
  stageId = "s1",
  bots = 1,
  waveBots = 0,
  bossHuntPlay = "solo",
  fbRoomCode = null,
  fbHost = false,
  fbSyncTimer = null,
  balance = false,
  stake = false,
  stakeItem = "",
  leaderMode = "wave",
  leader = [],
  selectedId = "",
  shopTab = "outfit",
  draft = {},
  running = false,
  hold = {},
  quick = null;
const e = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const $ = (s) => root.querySelector(s),
  $$ = (s) => root.querySelectorAll(s);
const toast = (s) => {
  clearTimeout(timer);
  toastEl.textContent = s;
  toastEl.classList.add("show");
  timer = setTimeout(() => toastEl.classList.remove("show"), 2500);
};
const playedAudio = new Map();
function playSound(event) {
  if (!cfg.flags.sound) return;
  let f = cfg.audio?.find(
    (x) => x.enabled !== false && (x.event === event || x.id === event),
  );
  if (!f?.audioUrl) return;
  try {
    let a = playedAudio.get(f.id);
    if (!a) {
      a = new Audio(f.audioUrl);
      playedAudio.set(f.id, a);
    }
    a.volume = (prefs.volume ?? 100) / 100;
    a.currentTime = 0;
    a.play().catch(() => {});
  } catch {}
}
const safeUrl = (s) =>
  /^(https:\/\/|data:image\/(png|jpeg|webp|gif);base64,|blob:|\.?\/?assets\/)/i.test(s || "")
    ? s
    : "";
const profileFaces=new Map();
const headIcon=p=>{
 const i=p?.look?.column??["junior-girl","senior-boy","senior-girl","junior-boy"].indexOf(p?.look);
 const who=p.profile||p;
 if(i>=0&&globalThis.DSF_MEDIA){
  const key=JSON.stringify([i,who.equipped?.weapon]);
  if(!profileFaces.has(key)){
   const cv=document.createElement('canvas');cv.width=cv.height=92;const ctx=cv.getContext("2d");ctx.translate(41,152);
   student(ctx,{look:{column:i},profile:who,weapon:"none",facing:1},null,false);
   if(profileFaces.size>=32)profileFaces.clear();profileFaces.set(key,cv.toDataURL("image/webp"))
  }
  return '<img style="width:100%;height:100%;object-fit:contain" src="'+profileFaces.get(key)+'" alt="">'
 }
 const pos=[[158,250,328],[665,155,315],[1088,154,326],[1569,294,300]][i];
 if(!pos||!globalThis.DSF_MEDIA)return "★";
 return '<span style="display:block;width:100%;height:100%;background-image:var(--players);background-size:'+204800/pos[2]+'% auto;background-position:'+100*pos[0]/(2048-pos[2])+'% '+100*pos[1]/(1152-pos[2])+'%"></span>'
}
for(const [key,url] of Object.entries(globalThis.DSF_MEDIA||{}))if(key.startsWith("ui")||["duel","locked"].includes(key))document.documentElement.style.setProperty("--"+key,'url("'+url+'")');
function iconFor(it){
 const k=it.id,art=globalThis.DSF_MEDIA,src=safeUrl(it.image)||itemIconAsset(it)||art?.["w"+k]||art?.["icon"+(k.startsWith("book")?"book":k==="backpack"?"bag":k)];
 if(src)return '<img class="lootIcon" src="'+e(src)+'" alt="">';
 if(it.category==="stand")return '<canvas class="lootIcon" data-teacher-item="'+e(k)+'" width="260" height="186"></canvas>';
 return '<span class="lootGlyph">'+e(it.icon||'✦')+'</span>'
}
if(globalThis.DSF_MEDIA)document.documentElement.style.setProperty("--players",'url("'+globalThis.DSF_MEDIA.actors+'")');
const avatar = (p, extra = "") =>
  safeUrl(p?.avatar)
    ? '<img class="avatar ' + extra + '" src="' + e(p.avatar) + '" alt="">'
    : '<span class="avatar ' +
      extra +
      '">' +
      headIcon(p) +
      "</span>";
const isGod = (p = profile) => String(p?.nickname || p?.username || "").trim() === "999";
const coins = () =>
  '<span class="coins">' +
  (isGod(profile) ? "∞" : Number(profile?.coins || 0).toLocaleString()) +
  " D$</span>";
let weatherAudio = null, weatherAudioKey = "";
function stopWeatherAudio() {
  if (weatherAudio) {
    try { weatherAudio.pause(); weatherAudio.currentTime = 0; } catch {}
    weatherAudio = null;
    weatherAudioKey = "";
  }
}
function syncWeatherOverlay(m) {
  const ov = $("#weather-overlay");
  if (!m || !ov) return;
  const wObj = (cfg.weathers || []).find((w) => w.id === (m.weatherId || m.weather));
  const stageOk = !wObj || !Array.isArray(wObj.stages) || !wObj.stages.length || wObj.stages.includes(m.stage?.id);
  const imgUrl = wObj && wObj.enabled !== false && stageOk ? safeUrl(wObj.image) : "";
  if (imgUrl) {
    if (ov.getAttribute("src") !== imgUrl) ov.src = imgUrl;
    ov.style.opacity = String(wObj.opacity ?? 0.85);
    ov.classList.remove("hidden");
  } else {
    ov.classList.add("hidden");
  }
  let sndUrl = "";
  if (cfg.flags.sound && wObj && wObj.enabled !== false && stageOk) {
    sndUrl = wObj.audioUrl || byId(cfg.audio || [], wObj.linkedSoundId)?.audioUrl || "";
  }
  if (sndUrl) {
    if (weatherAudioKey !== sndUrl) {
      stopWeatherAudio();
      try {
        weatherAudio = new Audio(sndUrl);
        weatherAudio.loop = true;
        weatherAudio.volume = (prefs.volume ?? 100) / 100;
        weatherAudioKey = sndUrl;
        weatherAudio.play().catch(() => {});
      } catch {}
    } else if (weatherAudio) {
      weatherAudio.volume = (prefs.volume ?? 100) / 100;
    }
  } else {
    stopWeatherAudio();
  }
}
function closeActivity() {
  cancelAnimationFrame(raf);
  clearInterval(poll);
  if (cleanup) cleanup();
  cleanup = null;
  running = false;
  stopWeatherAudio();
}
function top(title, back = "lobby", more = "", leftExtra = "") {
  return (
    '<header class="top">' +
    '<div class="top-left">' +
    (back ? '<button data-go="' + back + '">‹ กลับ</button>' : "") +
    leftExtra +
    "</div>" +
    "<h1>" +
    e(title) +
    "</h1>" +
    '<div class="top-right">' +
    (profile ? coins() : "") +
    more +
    "</div>" +
    "</header>"
  );
}
function base(title, body, back = "lobby", cls = "", more = "", leftExtra = "") {
  root.innerHTML =
    '<div class="screen ' +
    cls +
    '"><canvas class="backdrop" width="1280" height="720"></canvas><div class="backdrop-shade"></div>' +
    top(title, back, more, leftExtra) +
    '<main class="body">' +
    body +
    "</main></div>";
  bg();
  bindNav();
}
function bg() {
  let c = $(".backdrop")?.getContext("2d");
  if (c) drawStage(c, cfg.stages[0] || DEFAULTS.stages[0]);
}
function bindNav() {
  $$("[data-go]").forEach((b) => (b.onclick = () => go(b.dataset.go)));
}
const UI_BTN_SELECTORS = {
  login: {
    btn_play: "#login",
    btn_shuffle: "#shuffle",
    btn_upload_av: "#front-profile-pic",
    btn_fullscreen: "#fullscreenTitle",
    btn_leader_tab: "[data-lead]",
    btn_admin_gear: "#admin",
  },
  character: {
    btn_char_archer: '[data-create="junior-girl"]',
    btn_char_fighter: '[data-create="senior-boy"]',
    btn_char_mage: '[data-create="senior-girl"]',
    btn_char_tank: '[data-create="junior-boy"]',
    btn_char_del: "[data-del-slot]",
  },
  stand: {
    btn_stand_pick: "[data-stand]",
    btn_stand_back: '[data-go="lobby"]',
  },
  lobby: {
    mode_wave: '[data-mode="wave"]',
    btn_party: "#party",
    mode_pvp: '[data-mode="pvp"]',
    mode_coop: '[data-mode="coop"]',
    btn_dressing: '[data-go="dressing"]',
    btn_inventory: '[data-go="inventory"]',
    btn_shop: '[data-go="shop"]',
    btn_account: '[data-go="account"]',
    btn_leave: "#leaveGame",
  },
  dressing: {
    btn_wear: "#wear",
    btn_improve: "#improve",
    btn_sell_fit: "#sell-fit",
  },
  shop: {
    btn_buy: '[data-action="buy"]',
    btn_enhance: '[data-action="enhance"]',
    btn_socket: "#btn-embed-element",
    btn_sell: '[data-action="sell"]',
    btn_use_book: '[data-action="book"]',
  },
  battle: {
    hud_attack: '[data-hold="attack"]',
    hud_jump: '[data-hold="jump"]',
    hud_stand: '[data-hold="stand"]',
    hud_dash: "#dash",
    hud_rally: "#rally",
    hud_q1: '[data-quick-game="0"]',
    hud_q2: '[data-quick-game="1"]',
    hud_pause: "#pause",
  },
  account: {
    btn_acc_pic: "#profile-pic",
    btn_acc_pass: "#password",
  },
};
function applyPageUiConfig(container, pageKey, uiCfg) {
  const realKey = pageKey === "inventory" ? "shop" : pageKey;
  const pc = uiCfg?.pages?.[realKey];
  if (!pc || !container) return;
  const titleEl = container.querySelector("header.top h1");
  if (titleEl && pc.title) titleEl.textContent = pc.title;
  const winEl = container.querySelector("main.body > section.wood, .cover-card");
  if (winEl) {
    if (pc.widthPct && pc.widthPct < 100) winEl.style.maxWidth = pc.widthPct + "%";
    if (pc.heightPct && pc.heightPct < 100) winEl.style.minHeight = "";
  }
  const map = UI_BTN_SELECTORS[realKey] || {};
  for (const [bid, sel] of Object.entries(map)) {
    const bc = pc.buttons?.[bid];
    if (!bc) continue;
    container.querySelectorAll(sel).forEach((el) => {
      const target = el.tagName === "INPUT" && el.type === "file" ? (el.closest("label") || el) : el;
      if (bc.enabled === false) target.style.display = "none";
      else if (bc.label && target.childElementCount === 0 && target.tagName === "BUTTON") {
        target.textContent = bc.label;
      }
    });
  }
}
function go(s) {
  closeActivity();
  if(s==="dressing"&&screen!=="dressing"){fittingSlot="weapon";fittingId="";demoPose=0}
  screen = s;
  let f = {
    slots,
    test,
    dashboard,
    dressing,
    account,
    login,
    character,
    stand: standPage,
    lobby,
    shop: () => shop(false),
    inventory: () => shop(true),

    rooms,
    admin,
  };
  if (f[s]) f[s]();
  applyGlobalUiTheme(cfg?.uiConfig);
  applyPageUiConfig(root, s, cfg?.uiConfig);
  const pageKey = s === "login" ? "title" : s === "admin" || s === "dashboard" ? "dashboard" : s === "test" ? "battle" : "lobby";
  renderCustomMenuButtons(root, pageKey, (actKey) => {
    if (actKey.startsWith("__toast__:")) toast(actKey.slice(10));
    else if (f[actKey]) go(actKey);
  });
}
const callback = (el, fn, event = "click") =>
  el?.addEventListener(event, async (ev) => {
    try {
      await fn(ev);
    } catch (err) {
      toast(err.message || String(err));
    }
  });
async function act(action, repaint = true) {
  profile = await store.updateProfile(profile, cfg, action);
  if (repaint) go(screen);
}
function playerLook(p = profile) {
  return byId(cfg.looks, p?.look) || cfg.looks[0];
}
function paintPortraits() {
  $$("canvas[data-look]").forEach((c) => {
    let l = byId(cfg.looks, c.dataset.look) || cfg.looks[0];
    portrait(
      c,
      l,
      {
        hair: l.hair,
        hairColor: profile?.hairColor,
        profile: c.dataset.hero ? profile : undefined,
      },
      cfg,
    );
  });
  $$("canvas[data-stand]").forEach((c) => {
    let s = byId(cfg.stands, c.dataset.stand) || cfg.stands[0];
    portrait(
      c,
      {
        hair: "long",
        skin: "#eec096",
        shirt: s.color,
        bottom: "#343b4a",
        female: ["science", "thai", "art", "language"].includes(s.id),
      },
      { hairColor: "#31323b", weapon: null },
      cfg,
    );
  });
  $$("canvas[data-stage]").forEach((c) => {
    let t = c.getContext("2d");
    t.save();
    t.scale(c.width / W, c.height / H);
    drawStage(t, byId(cfg.stages, c.dataset.stage) || cfg.stages[0]);
    t.restore();
  });
}
async function loadLeaders() {
  try {
    leader = await store.leaderboard();
  } catch {
    leader = [];
  }
  updateLeader();
}
function updateLeader() {
  let l = $("#leader-list");
  if (!l) return;
  for(const b of $$("[data-lead]"))b.setAttribute("aria-pressed",String(b.dataset.lead===leaderMode));
  const best=store.topScores(leader,leaderMode);
  l.innerHTML=[0,1,2].map(i=>{
    const p=best[i];
    return `<div class="rankLine ${p?"":"empty"}"><b>${i+1}</b><span>${p?e(p.username):"ยังไม่มีคะแนน"}</span><strong>${p?Number(p.scores[leaderMode]).toLocaleString("en-US"):"—"}</strong></div>`
  }).join("")
}
import {lab} from "./store.js"; const
  opts = { god: false, freeze: false, hit: false, rate: 1 },
  prefs = JSON.parse(storage.getItem("dsf-prefs") || "{}");
function names() {
  return (
    [
      "ต้น",
      "แก้ว",
      "สมชาย",
      "พรทิพย์",
      "พิมพ์ชนก",
      "ณัฐพล",
      "บาส",
      "แป้ง",
      "มิว",
      "ชลิต",
      "เดี่ยว",
      "ก้อง",
    ][Math.floor(Math.random() * 12)] +
    String(Math.floor(Math.random() * 1000)).padStart(3, "0")
  );
}
function login() {
  profile = null;
  if (lab) {
    profile = store.guest("ทดลอง");
    profile.created = true;
    profile.coins = 999999;
    return go("test");
  }
  root.innerHTML=cover(names(),store.online,cfg);
 paintCover(cfg);
 const input=$("#username"),password=$("#pass"),submit=$("#login"),hint=$("#entryHint");
 const recent=store.savedNames();
 for(const item of recent)$("#recentNames").append(new Option(item,item));
 const resetHint=()=>{hint.textContent="ไม่ต้องใส่ชื่อหรือรหัสผ่าน ก็กดเข้าเล่นเกมได้เลย";hint.className=""};
 input.oninput=password.oninput=resetHint;
 input.onfocus=()=>input.select();
 if(recent.length)hint.textContent="ใช้ชื่อเดิมเพื่อเล่นต่อ หรือใช้ชื่อใหม่ได้เลย";

 $("#shuffle").onclick=()=>{input.value=names();password.value="";resetHint()};
 callback($("#fullscreenTitle"),()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen());

 const frontPicInput = $("#front-profile-pic");
 const frontPicPreview = $("#front-avatar-preview");
 const savedPendingAvatar = storage.getItem("dsf-pending-avatar");
 if (savedPendingAvatar && frontPicPreview) {
   frontPicPreview.src = savedPendingAvatar;
   frontPicPreview.style.display = "block";
 }
 if (frontPicInput) {
   frontPicInput.onchange = async (ev) => {
     const file = ev.target.files?.[0];
     if (!file) return;
     try {
       const image = await createImageBitmap(file);
       const cv = document.createElement("canvas");
       cv.width = cv.height = 128;
       const d = Math.min(image.width, image.height);
       cv.getContext("2d").drawImage(image, (image.width - d) / 2, (image.height - d) / 2, d, d, 0, 0, 128, 128);
       image.close();
       const cropped = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.78));
       let url = "";
       try {
         url = await store.uploadFile(new File([cropped], "avatar.jpg", { type: "image/jpeg" }), "avatar");
       } catch {
         url = cv.toDataURL("image/jpeg", 0.78);
       }
       storage.setItem("dsf-pending-avatar", url);
       if (frontPicPreview) {
         frontPicPreview.src = url;
         frontPicPreview.style.display = "block";
       }
       toast("อัปโหลดรูปโปรไฟล์แล้ว");
     } catch (e) {
       toast("อัปโหลดรูปไม่สำเร็จ");
     }
   };
 }

 $("#playForm").onsubmit=async ev=>{
   ev.preventDefault();
   ensureLandscapeFullscreen();
   if(submit.disabled)return;
   submit.disabled=true;submit.textContent="กำลังเข้าเกม…";
   try{
     const chosenName = String(input.value || "").trim() || names();
     input.value = chosenName;
     const player=await store.play(chosenName,password.value);
     if(!submit.isConnected)return;
     profile=player;
     const pendingAv = storage.getItem("dsf-pending-avatar");
     if (pendingAv) {
       try { await act({ type: "customize", values: { avatar: pendingAv } }); } catch {}
     }
     go(profile.created?"lobby":"character");
   }catch(err){
     hint.className="error";hint.textContent=err.message;
     submit.disabled=false;submit.textContent="เข้าเล่นเกม"
   }
 };
 updateLeader();loadLeaders();
 for(const b of $$("[data-lead]"))b.onclick=()=>{leaderMode=b.dataset.lead;updateLeader()};
  $("#admin").onclick=()=>window.open("./admin.html","_blank","noopener")
}
function dashboard(){
 base("แดชบอร์ด",`<div class="halves"><section class="wood pad"><h2>ตั้งค่าการเล่น</h2>
 ${[["damageNumbers","ตัวเลขความเสียหาย"],["healNumbers","ตัวเลขฟื้นฟู"],["sound","เสียง"]].map(([k,v])=>`<label class="pref"><input type="checkbox" data-flag="${k}" ${cfg.flags[k]?"checked":""}>${v}</label>`).join("")}
 ${[["volume","ระดับเสียง",0,100],["opacity","ความทึบปุ่ม",30,100],["size","ขนาดปุ่ม",70,125],["sensitivity","ความไวจอย",50,150]].map(([k,v,min,max])=>`<label class="pref">${v}<input type="range" data-option="${k}" min="${min}" max="${max}" value="${prefs[k]??100}"></label>`).join("")}
 <button id="savePrefs" class="primary">บันทึก</button></section>
 <section class="wood pad"><h2>ผู้ดูแลระบบ</h2><p>กรอกรหัสเพื่อจัดการเกม</p>
 ${store.online?'<input id="ownerName" placeholder="ชื่อผู้ดูแล">':""}
 <input id="ownerKey" type="password" placeholder="รหัสผู้ดูแล" autocomplete="off">
 <button id="unlock">เข้าสู่ระบบผู้ดูแล</button></section></div>`,"login");
 callback($("#savePrefs"),()=>{
 const flags={};for(const el of $$("[data-flag]"))cfg.flags[el.dataset.flag]=flags[el.dataset.flag]=el.checked;
 for(const el of $$("[data-option]"))prefs[el.dataset.option]=+el.value;
 storage.setItem("brawler-personal-flags",JSON.stringify(flags));storage.setItem("dsf-prefs",JSON.stringify(prefs));toast("บันทึกแล้ว")
 });
 callback($("#unlock"),async()=>{
 if(store.online) await store.login($("#ownerName").value,$("#ownerKey").value);
 else await store.authorizeLocal($("#ownerKey").value);
 if(!store.adminAllowed()){store.logout();throw Error("เฉพาะผู้ดูแล")}
 go("admin")
 });
}
function slots() {
  base(
    "เลือกตัวละคร",
    `<section class="wood pad"><div class="deck">${[0, 1, 2]
      .map((i) => {
        let p =
          i === profile.active && profile.created ? profile : profile.slots[i];
        return p
          ? `<div style="display:flex;flex-direction:column;gap:6px;"><button data-slot="${i}" class="paper card"><canvas data-look="${p.look}" width="140" height="145"></canvas><h3>${e(p.nickname)}</h3>${e(p.cls)} · Lv.${level(p)} · Class ${p.tier}</button><button type="button" data-del-slot="${i}" style="background:#991b1b;color:#fff;font-size:13px;padding:6px 10px;">🗑️ ลบตัวละคร</button></div>`
          : '<button data-go="character">＋ สร้างตัวละคร</button>';
      })
      .join("")}</div></section>`,
    lab ? "test" : "login",
  );
  paintPortraits();
  $$("[data-slot]").forEach((b) =>
    callback(b, async () => {
      if (+b.dataset.slot !== profile.active)
        await act({ type: "switch", index: +b.dataset.slot }, false);
      go("lobby");
    }),
  );
  $$("[data-del-slot]").forEach((b) =>
    callback(b, async () => {
      const idx = +b.dataset.delSlot;
      const p = idx === profile.active ? profile : profile.slots[idx];
      const ok = await askConfirmPopup({
        title: `ลบตัวละคร ${p?.nickname || ""} ไหม?`,
        desc: "ข้อมูลตัวละครในช่องนี้จะถูกลบ",
        okText: "🗑️ ลบตัวละคร",
        cancelText: "ยกเลิก",
      });
      if (!ok) return;
      await act({ type: "deleteSlot", index: idx }, false);
      go("slots");
      toast("ลบตัวละครแล้ว");
    }),
  );
}
function askConfirmPopup({ title, desc = "", okText = "ตกลง", cancelText = "ยกเลิก" }) {
  return new Promise((resolve) => {
    const backdrop = document.createElement("div");
    backdrop.style.cssText =
      "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:16px;";
    backdrop.innerHTML =
      `<div class="wood pad" style="max-width:360px;width:100%;text-align:center;box-shadow:0 14px 36px rgba(0,0,0,0.55);">` +
      `<h3 style="margin:0 0 8px;">${e(title)}</h3>` +
      (desc ? `<p style="margin:0 0 14px;font-size:14px;opacity:0.9;">${e(desc)}</p>` : "") +
      `<div class="row" style="justify-content:center;gap:10px;">` +
      `<button type="button" id="dsf-pop-cancel">${e(cancelText)}</button>` +
      `<button type="button" id="dsf-pop-ok" class="primary">${e(okText)}</button>` +
      `</div></div>`;
    document.body.appendChild(backdrop);
    const close = (val) => {
      backdrop.remove();
      resolve(val);
    };
    backdrop.querySelector("#dsf-pop-ok").onclick = () => close(true);
    backdrop.querySelector("#dsf-pop-cancel").onclick = () => close(false);
    backdrop.onclick = (ev) => {
      if (ev.target === backdrop) close(false);
    };
  });
}

function character() {
  base(
    profile.created?"สร้างตัวละคร":getMenuLabel(cfg,"titleCharacter"),
    `<section class="wood pad"><input id="nick" maxlength="24" value="${e(profile.username)}"><div class="deck">${Object.keys(
      jobs,
    )
      .map(
        (id) =>
          `<button class="paper card" data-create="${id}"><canvas data-look="${id}" width="140" height="150"></canvas><h3>${e(byId(cfg.classes, jobs[id]).name)}</h3>${e(byId(cfg.looks, id).name)}</button>`,
      )
      .join("")}</div></section>`,
    profile.created?"slots":"login",
  );
  paintPortraits();
  $$("[data-create]").forEach((b) =>
    callback(b, async () => {
      const id = b.dataset.create;
      const clsName = byId(cfg.classes, jobs[id])?.name || "";
      const lookName = byId(cfg.looks, id)?.name || "";
      const ok = await askConfirmPopup({
        title: `เลือกตัวละคร ${clsName} ไหม?`,
        desc: `ตัวละคร: ${lookName}`,
        okText: "✅ เลือกตัวละครนี้",
        cancelText: "❌ ยกเลิก",
      });
      if (!ok) return;
      await act(
        { type: "create", name: $("#nick").value, look: id },
        false,
      );
      go(cfg.flags?.standCrew === false ? "lobby" : "stand");
    }),
  );
}
function askWaveBotsPopup(initialBots = 0) {
  return new Promise((resolve) => {
    const cur = Math.max(0, Math.min(4, Number(initialBots) || 0));
    let selected = cur;
    const m = document.createElement("div");
    m.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:16px;";
    m.innerHTML = `<section class="wood pad" style="max-width:440px;width:92%;text-align:center;">
      <h2 style="margin:0 0 8px;">โหมด Wave</h2>
      <p style="margin:0 0 12px;color:#fde68a;font-size:14px;">เลือกการเล่นกับบอทช่วยสู้ (สูงสุดไม่เกิน 4 ตัว)</p>
      <div class="row" style="justify-content:center;gap:8px;margin-bottom:10px;">
        <button id="wb-none" class="${selected === 0 ? "selected" : ""}" style="flex:1;">ไม่มีบอท (เล่นคนเดียว)</button>
        <button id="wb-with" class="${selected > 0 ? "selected" : ""}" style="flex:1;">มีบอทช่วยเล่น</button>
      </div>
      <div id="wb-count-wrap" style="display:${selected > 0 ? "flex" : "none"};justify-content:center;align-items:center;gap:8px;margin-bottom:14px;">
        <span style="color:#fff4d6;font-weight:700;">จำนวนบอท:</span>
        ${[1, 2, 3, 4].map((n) => `<button data-wb-n="${n}" class="${selected === n ? "selected" : ""}" style="min-width:46px;">${n} ตัว</button>`).join("")}
      </div>
      <div class="row" style="justify-content:center;gap:10px;">
        <button id="wb-ok" class="primary" style="min-width:130px;">⚔️ เริ่มเล่น</button>
        <button id="wb-cancel">ยกเลิก</button>
      </div>
    </section>`;
    document.body.append(m);
    const sync = () => {
      m.querySelector("#wb-none").classList.toggle("selected", selected === 0);
      m.querySelector("#wb-with").classList.toggle("selected", selected > 0);
      m.querySelector("#wb-count-wrap").style.display = selected > 0 ? "flex" : "none";
      m.querySelectorAll("[data-wb-n]").forEach((b) => b.classList.toggle("selected", Number(b.dataset.wbN) === selected));
    };
    m.querySelector("#wb-none").onclick = () => { selected = 0; sync(); };
    m.querySelector("#wb-with").onclick = () => { if (selected === 0) selected = 1; sync(); };
    m.querySelectorAll("[data-wb-n]").forEach((b) => { b.onclick = () => { selected = Number(b.dataset.wbN); sync(); }; });
    m.querySelector("#wb-ok").onclick = () => { m.remove(); resolve(selected); };
    m.querySelector("#wb-cancel").onclick = () => { m.remove(); resolve(null); };
  });
}
function standPage() {
  base(
    getMenuLabel(cfg,"titleStand"),
    `<section class="wood pad"><p style="margin:0 0 8px;text-align:center;color:#fde68a;font-weight:700;">เลือกผู้พิทักษ์ได้ 1 คนต่อ 1 ตัวละคร</p><div class="teacherGrid">${enabled(cfg.stands)
      .map(
        (s) =>
          `<button class="paper card ${profile.stand === s.id ? "selected" : ""}" data-stand="${e(s.id)}"><canvas width="260" height="186"></canvas><b>${e(s.name)} +${profile.gear[s.id]?.level || 0}${profile.stand === s.id ? " ✅" : ""}</b><p>${e(s.skill)}</p>ATK ${s.power} · ${s.cooldown}s</button>`,
      )
      .join(
        "",
      )}</div></section>`,
  );
  for(const btn of $$("button[data-stand]"))teacher(btn.querySelector("canvas").getContext("2d"),null,btn.dataset.stand,130,175,1);
  let last=-1;
  function animateTeachers(ms){
    let alpha=1-(ms%2400)/2400,step=Math.ceil(alpha*20);
    if(last!==step)for(const b of $$("button[data-stand]")){
      const cv=b.querySelector("canvas"),ctx=cv.getContext("2d");ctx.clearRect(0,0,260,186);
      teacher(ctx,null,b.dataset.stand,130,176,Math.max(.17,alpha))
    }
    last=step;raf=requestAnimationFrame(animateTeachers)
  }
  raf=requestAnimationFrame(animateTeachers);
  $$("[data-stand]").forEach((b) =>
    callback(b, async () => {
      const standId = b.dataset.stand;
      const stand = byId(cfg.stands, standId);
      const ok = await askConfirmPopup({
        title: `เลือกผู้พิทักษ์ ${stand?.name || ""} ไหม?`,
        desc: stand ? `${stand.skill} (ATK ${stand.power} · คูลดาวน์ ${stand.cooldown}s)` : "",
        okText: "✅ เลือกผู้พิทักษ์นี้",
        cancelText: "❌ ยกเลิก",
      });
      if (!ok) return;
      profile.stands = [standId];
      await act({ type: "equip", id: standId }, false);
      go("lobby");
    }),
  );
}
function lobby() {
  let p = profile,
    s = itemStats(p, cfg),
    lv = level(p),
    need = cfg.settings["class" + (p.tier + 1)];
  base(
    lab ? "สนามทดลอง • ไม่มีผลต่อบัญชี" : getMenuLabel(cfg,"titleLobby"),
    `<div class="halves"><section class="wood pad"><div class="row" style="align-items:center;gap:12px;"><canvas id="unit" width="145" height="170"></canvas><div style="flex:1;min-width:130px;display:flex;flex-direction:column;gap:6px;">${cfg.flags?.standCrew!==false?`<button data-go="stand" style="width:100%;"><canvas width="260" height="186" id="mentor" style="display:block;margin:auto;width:110px;height:78px"></canvas>${e(byId(cfg.stands, p.stand)?.name)}</button>`:""}<button id="up" style="width:100%;" ${!need || lv < need ? "disabled" : ""}>${need ? "เปลี่ยนคลาส Lv." + need : "คลาสสูงสุด"}</button></div></div>
 <div style="margin-top:8px;padding:10px 12px;border-radius:10px;background:rgba(255,244,214,0.14);border:1.5px solid rgba(253,230,138,0.45);box-shadow:inset 0 1px 4px rgba(0,0,0,0.22);"><h2 style="margin:0 0 4px;">${e(p.nickname)} · Lv.${lv}</h2>${e(p.cls.toUpperCase())} · Class ${p.tier}<p style="margin:4px 0;">EXP ${p.exp} / ${lv === 99 ? "MAX" : lv ** 2 * 50}</p><div style="font-weight:700;">HP ${s.hp} · ATK ${s.atk} · DEF ${s.def}</div></div></section>
 <section class="wood pad"><h2>${e(getMenuLabel(cfg,"modeHeader"))}</h2><div class="deck" style="grid-template-columns:repeat(2,minmax(0,1fr));"><button class="primary" data-mode="wave" ${cfg.flags.wave ? "" : "disabled"}>${e(getMenuLabel(cfg,"modeWave"))}<br>${cfg.flags.wave ? "เริ่มเล่นทันที" : "รอเปิดใช้งาน"}</button>${!lab&&cfg.flags.wave?`<button id="party" class="primary">${e(getMenuLabel(cfg,"btnParty"))}<br>มินิบอส & บอส</button>`:`<button class="primary" disabled>${e(getMenuLabel(cfg,"btnParty"))}</button>`}<button class="primary" data-mode="pvp" ${cfg.flags.pvp ? "" : "disabled"}>${e(getMenuLabel(cfg,"modePvp"))}<br>${cfg.flags.pvp ? "2–8 คน" : "รอเปิดใช้งาน"}</button><button class="primary" data-mode="coop" ${cfg.flags.coop ? "" : "disabled"}>${e(getMenuLabel(cfg,"modeCoop"))}<br>${cfg.flags.coop ? "2–8 คน" : "รอเปิดใช้งาน"}</button></div>
 <div class="row" style="margin-top:8px;"><button data-go="dressing">${e(getMenuLabel(cfg,"btnDressing"))}</button><button data-go="inventory">${e(getMenuLabel(cfg,"btnInventory"))}</button><button data-go="shop">${e(getMenuLabel(cfg,"btnShop"))}</button>${lab ? '<button data-go="test">Test Dashboard</button>' : ""}</div>
 <div style="margin-top:8px;"><button disabled style="width:100%;">ตลาดและการส่งของ · รอเปิดใช้งาน</button></div></section></div>`,
    "slots",
    "",
    `<button id="leaveGame">${e(getMenuLabel(cfg,"btnLeaveGame"))}</button>`,
    lab ? "" : `<button data-go="account">${e(getMenuLabel(cfg,"btnAccount"))}</button>`,
  );
  callback($("#party"),()=>{mode="boss_hunt";go("rooms")});
  if ($("#mentor")) teacher($("#mentor").getContext("2d"),null,p.stand,130,175,1);
  portrait(
    $("#unit"),
    playerLook(),
    {
      profile: p,
      hair: p.hair,
      hairColor: p.hairColor,
      weapon: p.equipped.weapon,
    },
    cfg,
  );
  if (store.online) {
    let b = document.createElement("button");
    b.textContent = "รีเฟรชยอด";
    $("#leaveGame").before(b);
    callback(b, async () => {
      profile = await store.api("me");
      go("lobby");
    });
  }

  $("#leaveGame").onclick = () => {
    store.logout();
    location.href = pageURL();
  };
  callback($("#up"), () => {
    if (confirm("เปลี่ยนเป็น Class " + (p.tier + 1) + " และปลดล็อกอาวุธใหม่?"))
      return act({ type: "promote" });
  });
  $$("[data-mode]").forEach(
    (b) =>
      (b.onclick = async () => {
        mode = b.dataset.mode;
        bots = mode === "wave" ? 1 : 2;
        if(mode==="wave"&&!lab){
          stageId=enabled(cfg.stages)[0]?.id;
          if(!stageId)return toast("ยังไม่มีด่านเปิด");
          balance=stake=false;
          if(!store.online){
            const picked = await askWaveBotsPopup(waveBots);
            if(picked === null) return;
            waveBots = picked;
            return localBattle();
          }
          b.disabled=true;
          try{
            room=await store.api("rooms/create",{mode,capacity:1,stage:stageId});
            await store.api("rooms/ready",{id:room.id});
            await store.api("rooms/start",{id:room.id});
            onlineBattle(room.id);
          }catch(err){b.disabled=false;toast(err.message)}
          return
        }
        go("rooms");
      }),
  );
}
function test() {
  if(!lab||!store.adminAllowed())return go("login");
  base(
    "Test Dashboard • ข้อมูลทดลอง",
    `<section class="wood pad"><div class="row"><button data-go="lobby" class="primary">เข้า Lobby</button><button data-go="slots">ตัวละคร</button><button data-go="admin">จัดการระบบ</button><button id="reset">รีเซ็ต</button><button id="exitLab">ออก</button></div>
 <h3>ตัวละครและกระเป๋านักเรียน</h3><div class="row">${Object.entries(jobs)
   .map(([id, j]) => `<button data-job="${id}">${j}</button>`)
   .join(
     "",
   )}<button id="kit">รับของทุกชิ้น</button><button data-go="inventory">กระเป๋านักเรียน</button><button data-go="stand">ผู้พิทักษ์</button></div>
 <div class="row"><label>Lv. <input type="number" min="1" max="99" value="${level(profile)}" id="lv"></label><label>Class<select id="tier">${[1, 2, 3].map((n) => `<option ${n === profile.tier ? "selected" : ""}>${n}</option>`).join("")}</select></label>
 ${["weather", "time", "rate"]
   .map(
     (k, i) =>
       `<label>${k}<select id="${k}">${[
         ["auto", "clear", "sun", "rain", "storm", "snow", "wind", "fog"],
         ["auto", "night", "day"],
         [1, 0.25, 0.5, 2],
       ][i]
         .map(
           (x) =>
             `<option ${x === (i === 2 ? opts.rate : cfg.settings[k]) ? "selected" : ""}>${x}</option>`,
         )
         .join("")}</select></label>`,
   )
   .join("")}
 ${["god", "freeze", "hit", "infinite", "instant"].map((k, i) => `<label><input type="checkbox" id="${k}" ${opts[k] ? "checked" : ""}>${["อมตะ", "หยุดศัตรู", "Hitbox", "พลังเต็ม", "ไม่รอคูลดาวน์"][i]}</label>`).join("")}</div>
 <button id="apply" class="primary">ใช้ค่าและเลือกด่าน</button> <small>ระหว่างเล่นกด Pause เพื่อเรียกศัตรูหรือทดสอบจอมมาร</small></section>`,
    null,
  );
  $("#reset").onclick = () => {
    storage.removeItem("dsf-test:config");
    location.reload();
  };
  $("#exitLab").onclick = () => {store.logout(); location.reload()};
  $$("[data-job]").forEach(
    (b) =>
      (b.onclick = () => {
        profile = freshProfile("ทดลอง");
        Object.assign(profile, { coins: 999999, created: false });
        profileAction(profile, cfg, { type: "create", look: b.dataset.job });
        test();
        toast(profile.cls);
      }),
  );
  $("#kit").onclick = () => {
    for (let it of cfg.items)
      if (!owned(profile, it.id)) give(profile, it, stackable(it) ? 99 : 1);
    toast("เพิ่มเข้ากระเป๋านักเรียนแล้ว");
  };
  $("#apply").onclick = () => {
    profile.exp = (Math.min(99, Math.max(1, +$("#lv").value)) - 1) ** 2 * 50;
    profile.tier = +$("#tier").value;
    for (let k of ["weather", "time"]) cfg.settings[k] = $("#" + k).value;
    for (let k of ["god", "freeze", "hit", "infinite", "instant"])
      opts[k] = $("#" + k).checked;
    opts.rate = +$("#rate").value;
    mode = "wave";
    bots = 2;
    go("rooms");
  };
}
function rooms() {
  let stages = enabled(cfg.stages);
  if (!stages.some((x) => x.id === stageId)) stageId = stages[0]?.id || "";
  base(
    mode==="pvp"&&!lab?"เลือกโหมด PvP":mode==="boss_hunt"?"ล่าบอส (มินิบอส & บอส)":(lab?"เลือกด่าน • ":"ห้องเล่น • ") + mode.toUpperCase(),
    '<section class="wood pad">'+(mode==="pvp"&&!lab?`<div class="versus"><div><b>PvP ต่อสู้ทั่วไป</b><div></div></div><div class="${cfg.flags.plunder?"":"waiting"}"><b>PvP ชิงทรัพย์ · ${cfg.flags.plunder?"เปิดแล้ว":"รอเปิดใช้งาน"}</b><div></div></div></div>`:"")+'<div class="stage-grid">' +
      (lab||mode==="boss_hunt"?stages
        .map(
          (s) =>
            '<button class="paper card stage-card ' +
            (s.id === stageId ? "selected" : "") +
            '" data-stage-id="' +
            e(s.id) +
            '"><canvas width="240" height="130" data-stage="' +
            e(s.id) +
            '"></canvas><strong>' +
            e(s.name) +
            "</strong><small>" +
            s.waves +
            " Wave</small></button>",
        )
        .join("") : "") +
      '</div>' +
      (mode === "boss_hunt"
        ? `<div class="row" style="margin:.7em 0;gap:8px;align-items:center;flex-wrap:wrap;">
            <button type="button" data-bh-play="solo" class="${bossHuntPlay==="solo"?"selected":""}">👤 เล่นคนเดียว</button>
            <button type="button" data-bh-play="bots" class="${bossHuntPlay==="bots"?"selected":""}">🤖 เล่นกับบอท</button>
            <button type="button" data-bh-play="friends" class="${bossHuntPlay==="friends"?"selected":""}">👥 เล่นกับเพื่อน</button>
            ${bossHuntPlay === "bots" ? `<span style="display:inline-flex;align-items:center;gap:6px;color:#f6dcac;">บอท ${[1,2,3,4].map(n=>`<button type="button" data-bh-count="${n}" class="${(waveBots||1)===n?"selected":""}" style="min-width:38px;padding:6px 10px;">${n}</button>`).join("")}</span>` : ""}
            ${bossHuntPlay === "friends" ? `<span style="display:inline-flex;align-items:center;gap:6px;color:#f6dcac;">จำนวนเพื่อน: ${[2,3,4].map(n=>`<button type="button" data-bh-count="${n}" class="${Math.max(2,bots)===n?"selected":""}" style="min-width:38px;padding:6px 10px;">${n}</button>`).join("")}</span>` : ""}
            <span class="spacer"></span><button id="start" class="primary big">${bossHuntPlay==="friends"&&store.online?"สร้างห้อง":"เริ่มต่อสู้"}</button>
          </div>`
        : '<div class="row" style="margin:.7em 0"><label style="display:inline-flex;align-items:center;gap:.45em;color:#f6dcac">' +
      (mode === "wave" && !store.online ? "จำนวนบอทช่วยเล่น" : "ผู้เล่น" + (!store.online ? " (บอท)" : "")) +
      '<select id="bots">' +
      (mode === "wave" && !store.online
        ? [0, 1, 2, 3, 4].map((n) => `<option value="${n}" ${waveBots === n ? "selected" : ""}>${n === 0 ? "ไม่มีบอท (เล่นคนเดียว)" : n + " ตัว"}</option>`).join("")
        : Array.from({ length: mode === "wave" ? 4 : 7 }, (_, i) => {
            let n = mode === "wave" ? i + 1 : i + 2;
            return `<option value="${n}" ${bots === n ? "selected" : ""}>${n}</option>`;
          }).join("")) +
      "</select></label>" +
      (mode === "pvp"
        ? '<label class="row"><input style="width:auto" type="checkbox" id="balance" ' +
          (balance ? "checked" : "") +
          '> สมดุลสเตตัส</label><label class="row"><input style="width:auto" type="checkbox" id="stake" ' +
          (cfg.flags.plunder ? "" : "disabled") +
          " " +
          (stake ? "checked" : "") +
          "> ชิงทรัพย์ " +
          (cfg.flags.plunder ? "" : "รอเปิดใช้งาน") +
          '</label><select id="stake-item" style="width:auto"><option value="">ไม่เดิมพันไอเทม</option>' +
          Object.keys(profile.inventory)
            .filter(
              (i) =>
                owned(profile, i) && !profile.gear[i]?.bound && byId(cfg.items, i)?.category === "weapon",
            )
            .map(
              (i) =>
                '<option value="' +
                e(i) +
                '" ' +
                (stakeItem === i ? "selected" : "") +
                ">" +
                e(byId(cfg.items, i).name) +
                "</option>",
            )
            .join("") +
          "</select>"
        : "") +
      '<span class="spacer"></span>' +
      (!store.online && store.getFirebaseUrl() && (mode === "pvp" || mode === "coop") ? '<button type="button" id="fb-create-room" class="green">👥 สร้างห้องกับเพื่อน</button>' : '') +
      '<button id="start" class="primary big">' +
      (store.online || (mode === "boss_hunt" && bossHuntPlay === "friends") ? "สร้างห้อง" : "เริ่มต่อสู้") +
      "</button></div>") +
      (store.online || store.getFirebaseUrl()
        ? '<div class="row" style="margin-top:8px;gap:8px;"><input id="room-id" style="width:12em" placeholder="รหัสห้อง (4 หลัก)"><button type="button" id="join">เข้าห้อง</button></div>'
        : '<small class="muted">โหมด Offline ใช้บอทเป็นผู้เล่นร่วมทีม / คู่ต่อสู้ ไม่ยึดทรัพย์จริงระหว่างบัญชี</small>') +
      "</section>",
    "lobby",
  );
  paintPortraits();
  $$("[data-stage-id]").forEach(
    (b) =>
      (b.onclick = () => {
        stageId = b.dataset.stageId;
        rooms();
      }),
  );
  $$("[data-bh-play]").forEach(
    (b) =>
      (b.onclick = () => {
        bossHuntPlay = b.dataset.bhPlay;
        if (bossHuntPlay === "bots" && !waveBots) waveBots = 1;
        rooms();
      }),
  );
  $$("[data-bh-count]").forEach(
    (b) =>
      (b.onclick = () => {
        const n = Number(b.dataset.bhCount);
        if (bossHuntPlay === "bots") waveBots = n;
        else if (bossHuntPlay === "friends") bots = n;
        $$("[data-bh-count]").forEach((x) => x.classList.toggle("selected", x === b));
      }),
  );
  callback($("#start"), async () => {
    ensureLandscapeFullscreen();
    if (mode === "boss_hunt") {
      if (bossHuntPlay === "solo") {
        waveBots = 0;
        return localBattle();
      }
      if (bossHuntPlay === "bots") {
        waveBots = Math.max(1, Math.min(4, waveBots || 1));
        return localBattle();
      }
      const safeMember = (p) => ({
        username: p.username, nickname: p.nickname || p.username, look: p.look, hair: p.hair, hairColor: p.hairColor,
        cls: p.cls, tier: p.tier || 1, exp: p.exp || 0, stand: p.stand, equipped: p.equipped || {}, gear: p.gear || {},
        avatar: (p.avatar && p.avatar.length < 4000) ? p.avatar : "", ready: true,
      });
      bots = Math.max(2, Math.min(4, bots || 2));
      if (!store.online) {
        if (!store.getFirebaseUrl()) return toast("ยังไม่ได้เชื่อมต่อ Firebase");
        const code = String(1000 + Math.floor(Math.random() * 9000));
        await store.fbCreateRoom({
          id: code, mode: "boss_hunt", stage: stageId, capacity: bots, host: profile.username, started: false,
          members: { [store.fbKey(profile.username)]: { username: profile.username, nickname: profile.nickname || profile.username, look: profile.look, hair: profile.hair, hairColor: profile.hairColor, cls: profile.cls, tier: profile.tier || 1, exp: profile.exp || 0, stand: profile.stand, equipped: profile.equipped || {}, gear: profile.gear || {}, ready: true } },
        });
        return fbRoomView(code);
      }
      room = await store.api("rooms/create", { mode: "boss_hunt", stage: stageId, capacity: bots, balance: false, stake: false, stakeItem: "" });
      return roomView();
    }
    if (mode === "wave" && !store.online) waveBots = Math.max(0, Math.min(4, +$("#bots").value || 0));
    else bots = +$("#bots").value;
    balance = !!$("#balance")?.checked;
    stake = !!$("#stake")?.checked;
    stakeItem = $("#stake-item")?.value || "";
    if (store.online) {
      room = await store.api("rooms/create", {
        mode,
        stage: stageId,
        capacity: bots,
        balance,
        stake,
        stakeItem,
      });
      roomView();
    } else localBattle();
  });
  if ($("#fb-create-room")) {
    callback($("#fb-create-room"), async () => {
      bots = Math.max(2, Math.min(8, +$("#bots")?.value || 2));
      balance = !!$("#balance")?.checked;
      const code = String(1000 + Math.floor(Math.random() * 9000));
      await store.fbCreateRoom({
        id: code, mode, stage: stageId, capacity: bots, balance, host: profile.username, started: false,
        members: { [store.fbKey(profile.username)]: { username: profile.username, nickname: profile.nickname || profile.username, look: profile.look, hair: profile.hair, hairColor: profile.hairColor, cls: profile.cls, tier: profile.tier || 1, exp: profile.exp || 0, stand: profile.stand, equipped: profile.equipped || {}, gear: profile.gear || {}, ready: true } },
      });
      fbRoomView(code);
    });
  }
  callback($("#join"), async () => {
    const code = $("#room-id").value.trim();
    if (!code) return toast("กรุณาใส่รหัสห้อง");
    if (store.online) {
      room = await store.api("rooms/join", {
        id: code,
        stakeItem: $("#stake-item")?.value || "",
      });
      return roomView();
    }
    await store.fbJoinRoom(code, { username: profile.username, nickname: profile.nickname || profile.username, look: profile.look, hair: profile.hair, hairColor: profile.hairColor, cls: profile.cls, tier: profile.tier || 1, exp: profile.exp || 0, stand: profile.stand, equipped: profile.equipped || {}, gear: profile.gear || {}, ready: true });
    fbRoomView(code);
  });
}
function fbRoomView(code) {
  closeActivity();
  screen = "fbroom";
  let timer = null, rendered = false, latestRoom = null;
  const renderMembers = (r) => {
    const members = Object.values(r.members || {});
    const cnt = $("#fb-count"), box = $("#fb-members");
    if (cnt) cnt.textContent = `(${members.length}/${r.capacity || 4} คน)`;
    if (box) {
      box.innerHTML = members.map((x) => `<div class="paper card">${avatar(x)}<strong>${e(x.username)}</strong><small>${x.username === r.host ? "👑 หัวหน้าห้อง" : "✓ พร้อม"}</small></div>`).join("");
    }
  };
  const drawRoom = (r) => {
    if (!r || screen !== "fbroom") return;
    latestRoom = r;
    if (r.started) {
      clearInterval(timer);
      try {
        return fbBattle(code, r);
      } catch (err) {
        toast(err?.message || "เข้าสู่สนามไม่สำเร็จ");
        return;
      }
    }
    if (rendered) return renderMembers(r);
    rendered = true;
    const members = Object.values(r.members || {});
    const isHost = r.host === profile.username;
    base(
      "ห้อง " + r.id,
      `<section class="wood pad">
        <h2>${e(r.mode === "boss_hunt" ? "ล่าบอส (มินิบอส & บอส)" : r.mode.toUpperCase())} — ${e(byId(cfg.stages, r.stage)?.name || r.stage)}</h2>
        <p style="color:#fde68a;">แชร์รหัสห้องให้เพื่อนเข้ามาร่วมเล่น: <b style="font-size:1.3em;background:#1e293b;padding:3px 10px;border-radius:6px;">${e(r.id)}</b> <span id="fb-count">(${members.length}/${r.capacity || 4} คน)</span></p>
        <div class="cards" id="fb-members"></div>
        <div class="row" style="margin-top:10px;gap:8px;">
          ${isHost ? `<button type="button" id="fb-start" class="primary big">⚔️ เริ่มเกม</button>` : `<small style="color:#fde68a;">รอหัวหน้าห้อง (${e(r.host)}) กดเริ่มเกม...</small>`}
          <button type="button" id="fb-leave">ออกจากห้อง</button>
        </div>
      </section>`,
      "lobby",
    );
    renderMembers(r);
    if ($("#fb-start")) {
      callback($("#fb-start"), async (ev) => {
        ensureLandscapeFullscreen();
        const btn = ev.currentTarget;
        btn.disabled = true;
        btn.textContent = "กำลังเริ่มเกม...";
        clearInterval(timer);
        try {
          await store.fbPatchRoom(code, { started: true });
          fbBattle(code, latestRoom || r);
        } catch (err) {
          btn.disabled = false;
          btn.textContent = "เริ่มเกม";
          toast(err?.message || "เริ่มเกมไม่สำเร็จ");
        }
      });
    }
    if ($("#fb-leave")) {
      $("#fb-leave").onclick = () => { clearInterval(timer); go("lobby"); };
    }
  };
  store.fbGetRoom(code).then(drawRoom).catch((err) => toast(err.message));
  timer = setInterval(async () => {
    if (screen !== "fbroom") return clearInterval(timer);
    const r = await store.fbGetRoom(code);
    if (r) drawRoom(r);
  }, 1200);
  cleanup = () => clearInterval(timer);
}
function fbBattle(code, r) {
  const members = Object.values(r.members || {});
  const isHost = r.host === profile.username;
  fbRoomCode = code;
  fbHost = isHost;
  stageId = r.stage;
  mode = r.mode;
  const partyList = (members.length ? [...members] : [profile]).map((mb) => ({
    ...mb,
    equipped: mb?.equipped || {},
    gear: mb?.gear || {},
    tier: mb?.tier || 1,
    exp: mb?.exp || 0,
  }));
  if (r.mode === "pvp" && partyList.length < 2) partyList.push(botProfile(0));
  match = newMatch(cfg, r.stage, r.mode, partyList, { balance: !!r.balance });
  if (r.mode === "wave" || r.mode === "boss_hunt") match.transition = 0;
  openBattle(!isHost);
  if (fbSyncTimer) clearInterval(fbSyncTimer);
  let lastInputs = {};
  fbSyncTimer = setInterval(async () => {
    if (!running || !match || !fbRoomCode) { clearInterval(fbSyncTimer); fbSyncTimer = null; return; }
    if (isHost) {
      const latest = await store.fbGetRoom(code);
      if (latest?.inputs) lastInputs = latest.inputs;
      for (const [k, inp] of Object.entries(lastInputs)) {
        const pl = match.players.find((p) => store.fbKey(p.id) === k && p.id !== profile.username);
        if (pl && inp) {
          pl._netInput = inp;
        }
      }
      await store.fbPushState(code, {
        wave: match.wave, waves: match.waves, ended: match.ended, winner: match.winner, clock: match.clock, transition: match.transition,
        players: match.players.map((p) => ({ id: p.id, x: Math.round(p.x), y: Math.round(p.y), hp: Math.round(p.hp), maxHp: Math.round(p.maxHp), down: p.down, fx: p.fx, fy: p.fy, anim: p.anim, walk: p.walk, jump: p.jump, energy: Math.round(p.energy) })),
        enemies: match.enemies.map((en) => ({ id: en.id, name: en.name, x: Math.round(en.x), y: Math.round(en.y), hp: Math.round(en.hp), maxHp: Math.round(en.maxHp), down: en.down, fx: en.fx, fy: en.fy, anim: en.anim, walk: en.walk, boss: en.boss, scale: en.scale })),
      });
    } else {
      const latest = await store.fbGetRoom(code);
      const st = latest?.state;
      if (st) {
        match.wave = st.wave; match.waves = st.waves; match.clock = st.clock; match.transition = st.transition ?? 0;
        if (st.players) {
          for (const sp of st.players) {
            const tp = match.players.find((x) => x.id === sp.id);
            if (tp) Object.assign(tp, sp);
          }
        }
        if (st.enemies) {
          for (const se of st.enemies) {
            let te = match.enemies.find((x) => x.id === se.id);
            if (te) Object.assign(te, se);
          }
          match.enemies = match.enemies.filter((x) => st.enemies.some((se) => se.id === x.id));
        }
        if (st.ended && !match.ended) {
          match.ended = true;
          match.winner = st.winner;
          showResult(match, false);
        }
      }
    }
  }, 140);
}
function roomView() {
  closeActivity();
  screen = "room";
  function draw() {
    base(
      "ห้อง " + room.id,
      '<section class="wood pad"><h2>' +
        e(room.mode.toUpperCase()) +
        " — " +
        e(byId(cfg.stages, room.stage)?.name) +
        "</h2>" +
        (room.bet
          ? "<p>แพ้เสีย " +
            room.bet +
            " เหรียญ • ชนะรับ " +
            room.bet * (room.members.length - 1) +
            "</p>"
          : "") +
        (room.stake
          ? "<p>ชิงทรัพย์: " +
            cfg.settings.pvpCoinsPercent +
            "% ของเงินผู้แพ้ + ไอเทมที่ยืนยันไว้</p>"
          : "") +
        '<div class="cards">' +
        room.members
          .map(
            (x) =>
              '<div class="paper card">' +
              avatar(x) +
              "<strong>" +
              e(x.username) +
              "</strong><small>" +
              (x.ready ? "✓ พร้อม" : "รอ") +
              "</small>" +
              (room.stake && x.stakeItem
                ? "<small>" +
                  e(byId(cfg.items, x.stakeItem)?.name || x.stakeItem) +
                  "</small>"
                : "") +
              "</div>",
          )
          .join("") +
        '</div><div class="row" style="margin-top:1em"><button id="ready">พร้อมเล่น / ยืนยันเงื่อนไข</button>' +
        (room.host === profile.username
          ? '<button class="primary" id="begin">เริ่มเกม</button>'
          : "") +
        '<button id="leave">ออกจากห้อง</button></div></section>',
      null,
    );
    callback($("#ready"), async () => {
      room = await store.api("rooms/ready", { id: room.id });
      draw();
    });
    callback($("#begin"), async () => {
      room = await store.api("rooms/start", { id: room.id });
      onlineBattle(room.id);
    });
    callback($("#leave"), async () => {
      await store.api("rooms/leave", { id: room.id });
      go("lobby");
    });
  }
  draw();
  poll = setInterval(async () => {
    try {
      room = await store.api("rooms/" + room.id);
      if (screen !== "room") return;
      if (room.status === "playing") {
        onlineBattle(room.id);
      } else draw();
    } catch (e) {
      toast(e.message);
      go("lobby");
    }
  }, 1200);
}
let fittingSlot="weapon", fittingId="",demoPose=0;
function computeDominantElement(p, cfg) {
  const counts = {};
  for (const [sl, itemId] of Object.entries(p.equipped || {})) {
    if (!itemId) continue;
    const it = byId(cfg.items, itemId);
    const el = p.gear?.[itemId]?.element || it?.element;
    if (el && elements[el]) counts[el] = (counts[el] || 0) + 1;
  }
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const wId = p.equipped?.weapon;
  const wEl = wId ? (p.gear?.[wId]?.element || byId(cfg.items, wId)?.element) : "";
  // ถ้าไม่มีธาตุเด่น หรือมีธาตุเด่นเท่ากัน (สมดุล/เฉลี่ยใกล้กัน) ให้ยึดธาตุของอาวุธที่สวมใส่ก่อน
  if (!entries.length) return wEl && elements[wEl] ? wEl : "";
  if (entries.length > 1 && entries[0][1] === entries[1][1] && wEl && elements[wEl]) {
    return wEl;
  }
  return entries[0][0];
}

function drawStatusRadar(cv, stat) {
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const w = cv.width, h = cv.height;
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2 + 6, r = 44;
  const axes = [
    { label: "เลือด", val: Math.min(1, (stat.hp || 0) / 400) },
    { label: "ป้องกัน", val: Math.min(1, (stat.def || 0) / 80) },
    { label: "ความเร็ว", val: Math.min(1, (stat.speed || 0) / 320) },
    { label: "คริติคอล", val: Math.min(1, Math.max(0.15, (stat.crit || 0) * 2)) },
    { label: "โจมตี", val: Math.min(1, (stat.atk || 0) / 100) }
  ];
  const n = axes.length;
  for (let ring = 1; ring <= 4; ring++) {
    const rr = (r * ring) / 4;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
      const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.strokeStyle = "rgba(148,163,184,0.35)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.beginPath();
  axes.forEach((ax, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
    const rr = Math.max(0.18, ax.val) * r;
    const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(245,158,11,0.45)";
  ctx.fill();
  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = "bold 11px system-ui, sans-serif";
  ctx.fillStyle = "#fde68a";
  ctx.textAlign = "center";
  axes.forEach((ax, i) => {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
    ctx.fillText(ax.label, cx + Math.cos(a) * (r + 17), cy + Math.sin(a) * (r + 13) + 4);
  });
}

const itemPowerScore = (t, g = null) => {
  if (!t) return 0;
  const r = (g?.rarity ?? t.rarity ?? 0) * 10000;
  const tier = (t.tier || 0) * 1000;
  const stats = (t.atk || 0) * 3 + (t.def || 0) * 3 + (t.hp || 0) * 0.5 + (t.speed || 0) * 2 + (t.power || 0) * 2;
  const lv = (g?.level || 0) * 50;
  return r + tier + stats + lv + (t.price || 0) * 0.05;
};

function dressing(){

 const slots={weapon:"อาวุธ",shirt:"เกราะ",pet:"สัตว์เลี้ยง",aura:"ออร่า"};
 const p=profile,slot=fittingSlot,eq=p.equipped[slot];
 const fits=t=>t&&((t.slot||t.category)===slot)&&(!t.cls||t.cls===p.cls);
 const keys=Object.keys(p.gear).filter(k=>owned(p,k)&&fits(byId(cfg.items,k)));
 for(const it of enabled(cfg.items).filter(fits))if(!it.dropOnly&&!keys.some(k=>byId(cfg.items,k).id===it.id))keys.push(it.id);
 keys.sort((a,b)=>itemPowerScore(byId(cfg.items,a),p.gear[a])-itemPowerScore(byId(cfg.items,b),p.gear[b]));
 const id=keys.includes(fittingId)?fittingId:eq||keys[0],it=byId(cfg.items,id),g=p.gear[id],wearing=eq===id;
 const preview=clone(p),trying=it&&fittingId!=="current"&&!wearing;
 if(trying)preview.equipped[slot]=id;
 const stat=itemStats(p,cfg),future=itemStats(preview,cfg);
 const domEl=computeDominantElement(preview,cfg);
 const note=!it?"ไม่มีของในช่องนี้":it.showOnly&&!g?"จัดแสดง":!wearing&&!gearAllowed(p,it,level(p))?"เลเวลไม่ถึง":!g&&!isGod(p)&&p.coins<it.price?"เหรียญไม่พอ":"";
 const fmtDiff=(k)=>{
   const d=Math.round((future[k]-stat[k])*100)/100;
   const arrow=d>0?` <span style="color:#16a34a;font-weight:900;white-space:nowrap;">▲ +${d}</span>`:d<0?` <span style="color:#dc2626;font-weight:900;white-space:nowrap;">▼ ${d}</span>`:"";
   return `<b>${future[k]}</b>${arrow}`;
 };
 base(getMenuLabel(cfg,"titleDressing"),`<section class="closet wood pad"><aside>${Object.entries(slots).map(([k,v])=>{
   const eqId=p.equipped[k],eqIt=byId(cfg.items,eqId),eqGear=eqId?p.gear[eqId]:null;
   const elKey=eqGear?.element||eqIt?.element||"";
   const elTxt=elKey&&elements[elKey]?" · ธาตุ"+elements[elKey]:"";
   const plusTxt=eqGear?" +"+(eqGear.level||0):"";
   const artHtml=eqIt?(safeUrl(eqIt.image)?'<img width="26" height="26" style="border-radius:4px;object-fit:contain;" src="'+e(eqIt.image)+'">':iconFor(eqIt)):'<span style="opacity:0.45;">⬜</span>';
   return `<button data-slot="${k}" class="${slot===k?"selected":""}" style="display:flex;align-items:center;gap:8px;text-align:left;"><span style="display:inline-flex;width:28px;height:28px;align-items:center;justify-content:center;font-size:18px;flex-shrink:0;overflow:hidden;">${artHtml}</span><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;"><b>${v}</b><small style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${eqIt?e(eqIt.name)+plusTxt+elTxt:"ว่าง"}</small></span></button>`;
 }).join("")}</aside>
 <div style="display:flex;flex-direction:column;gap:8px;align-items:center;"><div class="mirror paper" style="width:100%;"><b>${e(p.nickname)} · Lv.${level(p)}</b><canvas width="340" height="405" id="mirror"></canvas><strong>${wearing?"กำลังสวมใส่":trying?"กำลังลองสวม":"ชุดปัจจุบัน"}</strong></div>
 <div class="row" style="justify-content:center;gap:6px;width:100%;">${note||(!g&&it?.elementalWeapon?`<small style="width:100%;text-align:center;">${e(note||"ต้องการ LV."+it.requiredLevel)}</small>`:"")}<button class="primary" id="wear" ${note?"disabled":""}>${wearing?"ถอดออก":g?"สวมใส่":it?"ซื้อ "+it.price+" D$":"—"}</button>${g?`<button id="improve">ตีบวก / ฝังหินธาตุ</button><button id="sell-fit" style="background:#991b1b;color:#fff;" ${wearing||g.locked||g.bound?"disabled":""}>ขายทิ้ง ${sellValue(p,id,cfg)} D$</button>`:""}</div></div>
 <article>
 <div class="paper pad" style="margin-bottom:10px;text-align:center;">
  <b style="display:block;margin-bottom:4px;">📊 สเตตัสตัวละคร</b>
  <canvas id="dressing-radar" width="210" height="156" style="width:100%;max-width:210px;height:auto;background:#1e293b;border-radius:8px;margin:0 auto 6px;display:block;"></canvas>
  <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:4px;font-size:12.5px;text-align:center;">
   <span style="white-space:nowrap;">⚔️ ${fmtDiff("atk")}</span>
   <span style="white-space:nowrap;">🛡️ ${fmtDiff("def")}</span>
   <span style="white-space:nowrap;">❤️ ${fmtDiff("hp")}</span>
   <span style="white-space:nowrap;">👟 ${fmtDiff("speed")}</span>
  </div>
  <div style="margin-top:6px;font-size:13px;font-weight:700;color:#92400e;">💎 ${domEl?elements[domEl]:"ไร้ธาตุ"}</div>
 </div>
 <h2>${slots[slot]}</h2>
 ${keys.map(k=>{const t=byId(cfg.items,k),gear=p.gear[k];return `<button class="grade${gear?.rarity??t.rarity} ${id===k?"selected":""}" data-fit="${e(k)}">${e(t.name)} ${gear?"+"+gear.level:""}<small>${gear?(eq===k?"สวมอยู่":"ในกระเป๋านักเรียน")+" · "+(elements[gear.element]||"ทั่วไป"):t.showOnly?"จัดแสดง":t.price+" D$"}</small></button>`}).join("")}
 </article></section>`);
 drawStatusRadar($("#dressing-radar"),future);
 const canvas=$("#mirror");
 function renderFit(){if(!canvas.isConnected)return;const t=performance.now()/1000;portrait(canvas,playerLook(),{profile:preview,weapon:preview.equipped.weapon,motionTime:t,walk:false,gait:0,anim:0,jump:0,down:false,stepPhase:0,running:false},cfg);raf=requestAnimationFrame(renderFit)}
 renderFit();
 for(const b of $$("[data-slot]"))b.onclick=()=>{fittingSlot=b.dataset.slot;fittingId="";go("dressing")};
 for(const b of $$("[data-fit]"))b.onclick=()=>{fittingId=b.dataset.fit;go("dressing")};
 callback($("#wear"),async ev=>{
 const b=ev.currentTarget;b.disabled=true;
 try{
 if(!g){await act({type:"buy",id},false);fittingId=id;go("dressing");toast("ซื้อแล้ว กดสวมใส่เพื่อใช้");return}
 await act({type:wearing?"unequip":"equip",id,slot},false);fittingId=wearing?"current":"";go("dressing");toast(wearing?"ถอดแล้ว":"สวมใส่แล้ว")
 }finally{b.disabled=false}
 });
 callback($("#improve"),()=>{shopTab=(it.category==="weapon"||it.category==="pet")?"outfit":it.category;selectedId=id;go("inventory")});
 if($("#sell-fit"))callback($("#sell-fit"),async()=>{
   if(!confirm("ขายทิ้ง "+it.name+" ?"))return;
   await act({type:"sell",id},false);
   fittingId="";
   go("dressing");
   toast("ขายแล้ว");
 });
}

function shop(inv) {
  const cats = {
    outfit: "เครื่องแต่งกาย",
    consumable: "เสริมพลัง",
    book: "หนังสือ",
    stone: "หินธาตุ",
  };
  if (!Object.hasOwn(cats, shopTab)) shopTab = "outfit";
  let p = profile,
    ids = (
      inv
        ? Object.keys(p.inventory).filter((k) => owned(p, k))
        : enabled(cfg.items)
            .filter((i) => !i.dropOnly)
            .map((i) => i.id)
    ).filter((k) => {
      const itObj = byId(cfg.items, k);
      const cat = itObj?.category;
      return shopTab === "outfit"
        ? (cat === "weapon" || cat === "pet" || (cat === "outfit" && itObj?.slot === "aura"))
        : cat === shopTab;
    }).sort((a, b) => itemPowerScore(byId(cfg.items, a), inv ? p.gear[a] : null) - itemPowerScore(byId(cfg.items, b), inv ? p.gear[b] : null));
  let id = ids.includes(selectedId) ? selectedId : ids[0],
    it = byId(cfg.items, id),
    g = inv ? p.gear[id] : null;
  let slot = it?.slot || it?.category,
    worn = p.equipped[slot] === id || p.stand === id;
  let tryOn = clone(p);
  if (g && it.category !== "stand") tryOn.equipped[slot] = id;
  let before = itemStats(p, cfg),
    after = itemStats(tryOn, cfg);
  let cost = g && g.level < 10 ? enhanceCost(g, cfg) : 0;
  const reason=it&&!inv?(it.category==="stone"?stoneBuyCheck(p,cfg,it,level(p)):it.showOnly?"จัดแสดง":!gearAllowed(p,it,level(p))?"ต้องเป็นอาชีพและเลเวลที่กำหนด":!isGod(p)&&p.coins<it.price?"เงินไม่พอ":""):"";
  const stonePrice=t=>{const r=stoneRule(cfg,t);return r.price+" "+(r.currency==="honor"?"แต้มเกียรติยศ":"เหรียญ")};
  const statFormat=(k,n)=>["aspd","crit","pierce","lifesteal","knockbackResist","energyRegen"].includes(k)?Math.round(n*100)+"%":Math.round(n*100)/100;
  const btn = (type, name, off = false) =>
    `<button data-action="${type}" ${off ? "disabled" : ""}>${name}</button>`;
  base(
    inv ? getMenuLabel(cfg,"titleInventory") : getMenuLabel(cfg,"titleShop"),
    `<section class="wood pad stock"><div class="row">${Object.entries(cats)
      .map(
        ([k, n]) =>
          `<button data-tab="${k}" class="${shopTab === k ? "selected" : ""}">${n}</button>`,
      )
      .join(
        "",
      )}</div>
 <div class="halves"><div>${(() => {
   if (!ids.length) return '<div class="deck">ยังไม่มีไอเทม</div>';
   const pages = [];
   for (let i = 0; i < ids.length; i += 6) pages.push(ids.slice(i, i + 6));
   return `<div id="shop-carousel" style="display:flex;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;-webkit-overflow-scrolling:touch;gap:12px;">${pages.map((pg, pi) => `<div class="deck" data-page="${pi}" style="flex:0 0 100%;scroll-snap-align:start;grid-template-columns:repeat(3,minmax(0,1fr));align-content:start;">${pg.map((k) => {
     let t = byId(cfg.items, k), u = inv ? p.gear[k] : null, r = u?.rarity ?? t.rarity;
     return `<button data-item="${e(k)}" title="${e(t.name)}" aria-label="${e(t.name)}" class="grade${r} ${t.category==="stone"&&!stoneAvailable(cfg,t)?"stone-locked":""} ${id === k ? "selected" : ""}">${iconFor(t)}</button>`;
   }).join("")}</div>`).join("")}</div>` +
   (pages.length > 1 ? `<div class="row" style="justify-content:center;align-items:center;gap:10px;margin-top:8px;"><button type="button" id="shop-prev">◀</button><span id="shop-page-ind" style="color:#fde68a;font-weight:700;font-size:13px;">1 / ${pages.length}</span><button type="button" id="shop-next">▶</button></div>` : "");
 })()}</div>
 ${it ? `<article class="paper pad" style="margin:0 auto;text-align:center;">${iconFor(it)}${
   g
     ? `<canvas id="previewItem" width="110" height="120" style="display:block;margin:4px auto;"></canvas>`
     : ""
 }<h3>${e(it.name)} ${g ? "+" + g.level : ""}</h3>
 ${it.category==="stone"?'<p>'+stonePrice(it)+' · แต้มเกียรติยศ '+(p.honor||0)+'</p>':it.category==="book"?'<p style="font-weight:700;color:#15803d;">📖 เพิ่มค่าประสบการณ์ (EXP) +'+Number(it.power||0).toLocaleString()+'</p>':it.category==="consumable"?(()=>{
   const cdTxt = 'คูลดาวน์ 0.5 วิ';
   const dur = it.duration || 15;
   const desc = it.effect==="heal" ? `❤️ ฟื้นฟู HP +${it.power||it.hp||40} ทันที`
     : it.effect==="attack" ? `⚔️ เพิ่มโจมตี ×${it.power||1.4} นาน ${dur} วินาที`
     : it.effect==="defense" ? `🛡️ เพิ่มป้องกัน +${it.power||it.def||15} นาน ${dur} วินาที`
     : it.effect==="speed" ? `👟 เพิ่มความเร็ว ×${it.power||1.4} นาน ${dur} วินาที`
     : it.effect==="all" ? `✨ เพิ่มโจมตี/ป้องกัน/ความเร็ว ×${it.power||1.3} + ฟื้น HP +${it.hp||35} + ล้างดีบัฟ นาน ${dur} วินาที`
     : `🧼 ล้างสถานะผิดปกติทันที`;
   return `<p><b>ATK</b> ${it.atk||0} · <b>DEF</b> ${it.def||0} · <b>HP</b> ${it.hp||0} · <b>SPD</b> ${it.speed||0}</p><p class="small" style="color:#92400e;font-weight:700;margin:4px 0;">${desc}<br>⏱️ ไอเทมใช้ชั่วคราว · ${cdTxt}</p>`;
 })():'<p><b>ATK</b> '+(it.atk||0)+' · <b>DEF</b> '+(it.def||0)+' · <b>HP</b> '+(it.hp||0)+' · <b>SPD</b> '+(it.speed||0)+'</p>'}
 ${reason?'<p class="small">'+e(reason)+'</p>':""}
 ${it.category==="stone"&&it.stoneElement!=="neutral"?(()=>{
  const r=stoneRule(cfg,it),f=stoneRules(cfg).fusion[it.rarity];
  return '<p class="small">ตีบวก +'+r.minEnhance+'–+'+r.maxEnhance+' · โอกาสสำเร็จ '+r.chance+'%'+(f?' · หลอม '+f.count+' ก้อน':'')+'</p>';
 })():""}

 <div class="row" style="justify-content:center;">${
   !inv
     ? btn("buy", it.showOnly ? "จัดแสดง" : "ซื้อ " + (it.category==="stone"?stonePrice(it):it.price), !!reason)
     : (g
         ? btn(
             worn ? "unequip" : "equip",
             worn ? "ถอด" : "สวมใส่",
             (worn && slot === "stand")||(!worn&&!gearAllowed(p,it,level(p))),
           ) +
           `<button id="btn-embed-element" ${gearSocketAllowed(cfg, it) ? "" : "disabled"}>ฝังธาตุ</button>` +
           btn(
             "enhance",
             cost
               ? "ตีบวก " + cost + " • " + cfg.settings.upgrade[g.level] + "%"
               : "MAX",
             !cost,
           )
         : it.category === "book"
           ? btn("book", "ใช้หนังสือ")
           : it.category === "consumable"
             ? btn("q0", "ช่อง 1") + btn("q1", "ช่อง 2")
             : it.category==="stone"&&it.stoneElement!=="neutral" ? btn("fuse","หลอมหิน",!!fusionCheck(p,cfg,it,level(p),owned(p,id)))+'<small>'+e(fusionCheck(p,cfg,it,level(p),owned(p,id)))+'</small>' : "") +
       (it.category === "stand"
         ? ""
         : btn(
             "sell",
             "ขาย " + sellValue(p, id, cfg),
             equipped(p, id) || g?.locked || g?.bound || (it.category==="stone"&&stoneRule(cfg,it).sell<=0),
           ))
 }</div>
 ${
   g && gearSocketAllowed(cfg,it)
     ? `<hr><p style="margin:6px 0 2px;font-weight:700;">💎 ${elements[g.element]||"ไม่มีธาตุ"}</p>`
     : ""
 }</article>` : ""}</div></section>`,
  );
  for(const cv of $$("canvas[data-teacher-item]"))teacher(cv.getContext("2d"),null,cv.dataset.teacherItem,130,175,.4);
  if ($("#previewItem"))
    portrait(
      $("#previewItem"),
      playerLook(),
      {
        profile: tryOn,
        hair: p.hair,
        hairColor: p.hairColor,
        weapon: tryOn.equipped.weapon,
      },
      cfg,
    );
  const carousel = $("#shop-carousel");
  if (carousel) {
    const totalPages = carousel.querySelectorAll("[data-page]").length;
    const selIdx = Math.max(0, ids.indexOf(id));
    const initPage = Math.floor(selIdx / 6);
    const updateInd = () => {
      const w = carousel.clientWidth || 1;
      const cur = Math.min(totalPages - 1, Math.max(0, Math.round(carousel.scrollLeft / (w + 12))));
      if ($("#shop-page-ind")) $("#shop-page-ind").textContent = `${cur + 1} / ${totalPages}`;
    };
    if (initPage > 0) {
      requestAnimationFrame(() => {
        carousel.scrollLeft = initPage * ((carousel.clientWidth || 0) + 12);
        updateInd();
      });
    }
    carousel.addEventListener("scroll", updateInd, { passive: true });
    if ($("#shop-prev")) $("#shop-prev").onclick = () => {
      const w = (carousel.clientWidth || 0) + 12;
      carousel.scrollBy({ left: -w, behavior: "smooth" });
    };
    if ($("#shop-next")) $("#shop-next").onclick = () => {
      const w = (carousel.clientWidth || 0) + 12;
      carousel.scrollBy({ left: w, behavior: "smooth" });
    };
    let dragX = null, dragScroll = 0, dragged = false;
    carousel.addEventListener("pointerdown", (ev) => {
      dragX = ev.clientX;
      dragScroll = carousel.scrollLeft;
      dragged = false;
    });
    carousel.addEventListener("pointermove", (ev) => {
      if (dragX === null) return;
      const dx = ev.clientX - dragX;
      if (Math.abs(dx) > 8) dragged = true;
      if (dragged) carousel.scrollLeft = dragScroll - dx;
    });
    const endDrag = () => { dragX = null; };
    carousel.addEventListener("pointerup", endDrag);
    carousel.addEventListener("pointercancel", endDrag);
    carousel.addEventListener("click", (ev) => {
      if (dragged) { ev.stopPropagation(); ev.preventDefault(); dragged = false; }
    }, true);
  }
  $$("[data-tab]").forEach(
    (b) =>
      (b.onclick = () => {
        shopTab = b.dataset.tab;
        shop(inv);
      }),
  );
  $$("[data-item]").forEach(
    (b) =>
      (b.onclick = () => {
        selectedId = b.dataset.item;
        shop(inv);
      }),
  );
  $$("[data-socket-stone]").forEach((b) =>
    callback(b, async () => {
      const stoneId = b.dataset.socketStone;
      if (!stoneId) return;
      if (g.element && !confirm("ฝังทับธาตุเดิมหรือไม่?")) return;
      await act({ id, stoneId, slot, type: "socket" });
      toast(profile.message || "ฝังหินสำเร็จ");
    }),
  );
  if ($("#btn-embed-element")) {
    $("#btn-embed-element").onclick = () => {
      const stones = cfg.items.filter((t) => t.category === "stone" && t.stoneElement !== "neutral" && owned(p, t.id) > 0);
      if (!stones.length) return toast("ไม่มีหินธาตุในกระเป๋านักเรียน");
      const m = document.createElement("div");
      m.style.cssText = "position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;padding:16px;";
      m.innerHTML = `<section class="wood pad" style="max-width:420px;width:92%;text-align:center;">
        <h3 style="margin:0 0 8px;">💎 เลือกหินธาตุที่ต้องการฝัง</h3>
        <div class="stone-icons-grid" style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:10px 0;">${stones.map((t) => {
          const err = socketCheck(p, cfg, it, g, t, level(p), owned(p, t.id));
          const stoneArt = safeUrl(t.image) ? '<img width="28" height="28" style="object-fit:contain;" src="' + e(t.image) + '">' : iconFor(t);
          return `<button class="stone-icon-btn" data-pop-stone="${e(t.id)}" ${err || g.locked ? "disabled" : ""} title="${e(err || t.name)}" style="display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 10px;min-width:66px;border-radius:8px;"><span>${stoneArt}</span><small>${e(elements[t.stoneElement] || t.name)} ×${owned(p, t.id)}</small></button>`;
        }).join("")}</div>
        <button id="pop-stone-close">ปิด</button>
      </section>`;
      document.body.append(m);
      m.querySelector("#pop-stone-close").onclick = () => m.remove();
      m.onclick = (ev) => { if (ev.target === m) m.remove(); };
      m.querySelectorAll("[data-pop-stone]").forEach((sb) => {
        sb.onclick = async () => {
          const stoneId = sb.dataset.popStone;
          if (!stoneId) return;
          if (g.element && !confirm("ฝังทับธาตุเดิมหรือไม่?")) return;
          m.remove();
          await act({ id, stoneId, slot, type: "socket" });
          toast(profile.message || "ฝังหินสำเร็จ");
        };
      });
    };
  }
  $$("[data-action]").forEach((b) =>
    callback(b, async () => {
      let type = b.dataset.action;
      if (type === "sell" && !confirm("ขาย " + it.name + "?")) return;
      await act({
        id,
        slot,
        ...(type.startsWith("q")
            ? { type: "quick", index: +type[1] }
            : { type }),
      });
      toast(["enhance","socket","fuse"].includes(type) ? profile.message : "บันทึกแล้ว");
    }),
  );
}
function account(){
 base(getMenuLabel(cfg,"titleAccount"),`<section class="wood pad"><div class="row">${avatar(profile)}<strong>${e(profile.username)}</strong><label>รูปโปรไฟล์<input type="file" id="profile-pic" accept="image/png,image/jpeg,image/webp"></label></div><button id="password">ตั้งรหัสผ่านบัญชีผู้เยี่ยมชม</button></section>`);
  callback($("#password"), async () => {
    let v = prompt("รหัสผ่านใหม่ อย่างน้อย 6 ตัว");
    if (v) {
      await store.upgrade(profile, v);
      toast("บันทึกแล้ว");
    }
  });
  callback(
    $("#profile-pic"),
    async (ev) => {
      let file = ev.target.files?.[0];
      if (!file) return;
      try {
        let image = await createImageBitmap(file);
        let cv = document.createElement("canvas");
        cv.width = cv.height = 128;
        let d = Math.min(image.width, image.height);
        cv.getContext("2d").drawImage(image, (image.width - d) / 2, (image.height - d) / 2, d, d, 0, 0, 128, 128);
        image.close();
        let cropped = await new Promise((r) => cv.toBlob(r, "image/jpeg", 0.78));
        let url = "";
        try {
          url = await store.uploadFile(new File([cropped], "avatar.jpg", { type: "image/jpeg" }), "avatar");
        } catch {
          url = cv.toDataURL("image/jpeg", 0.78);
        }
        await act({ type: "customize", values: { avatar: url } });
        toast("อัปโหลดรูปโปรไฟล์แล้ว");
      } catch (err) {
        toast("อัปโหลดรูปไม่สำเร็จ: " + (err?.message || err));
      }
    },
    "change",
  );
}
function admin() {
  if (!store.adminAllowed()) return go("login");
  adminView(
    root,
    cfg,
    () => { if(lab)return go("test");store.logout();go("dashboard") },
    toast,
    (c) => {
      cfg = c;
      globalThis.__DSF_ITEMS_MAP = Object.fromEntries((cfg?.items || []).map((x) => [x.id, x]));
      preloadSpriteSheets(cfg);
      applyGlobalUiTheme(cfg?.uiConfig);
    },()=>{if(!store.adminAllowed())return; if(!lab){store.enterLab();cfg=clone(cfg);profile=store.guest("ทดลอง");profile.created=true;profile.coins=999999;}go("test")},
  );
}
function botProfile(i) {
  let p = freshProfile(
    ["มิน", "ปาล์ม", "บอส", "ออม", "ฟ้า", "เจ", "ตาล"][i] || "Bot " + i,
  );
  p.bot = true;
  p.username = "BOT " + i;
  p.exp = 0;
  p.look = ["senior-girl","junior-girl","junior-boy","senior-boy"].filter(x=>x!==profile.look)[i%3];
  p.hair = byId(cfg.looks, p.look).hair;
  p.cls = jobs[p.look];
  p.stand = cfg.stands[i % cfg.stands.length].id;
  p.equipped.weapon = cfg.items.find(
    (w) => w.elementalWeapon && w.cls === p.cls && w.tier === 1,
  )?.id;
  if(p.equipped.weapon)give(p,byId(cfg.items,p.equipped.weapon));
  return p;
}
function localBattle(nextId) {
  if(!lab){const list=enabled(cfg.stages);if(!list.length)return toast("ยังไม่มีด่านเปิด");stageId=(mode==="wave"||mode==="boss_hunt")?(nextId||stageId||list[0].id):list[Math.floor(Math.random()*list.length)].id}
  const botCount = (mode === "wave" || mode === "boss_hunt") ? Math.max(0, Math.min(4, waveBots)) : Math.max(0, Math.min(8, bots) - 1);
  const players = [
    profile,
    ...Array.from(
      { length: botCount },
      (_, i) => botProfile(i),
    ),
  ];
  match = newMatch(cfg, stageId, mode, players, {
    balance,
    stake: false,
    ...opts,
  });
  match.bet = 0;
  if(!lab&&(mode==="wave"||mode==="boss_hunt"))match.transition=0;
 if(!lab&&(mode==="wave"||mode==="boss_hunt")&&!store.online&&!match.stage.playerSpawns?.length){
 const pos=[[370,510],[220,475],[405,605],[260,560],[310,450]];
 match.players.forEach((p,i)=>{if(pos[i]) [p.x,p.y]=pos[i]});
 }
  if (match.bet > profile.coins) {
    toast("เงินเดิมพันไม่พอ");
    return;
  }
  if (
    match.bet &&
    !confirm(
      "เดิมพัน " +
        match.bet +
        " เหรียญ • ชนะรับ " +
        match.bet * (players.length - 1) +
        " • แพ้เสีย " +
        match.bet,
    )
  )
    return;
  openBattle(false);
}
function onlineBattle(id) {
  if (screen === "battle") return;
  closeActivity();
  match = null;
  let url = store.base.replace(/^http/, "ws") + "/play",
    tries = 0;
  function connect() {
    if (screen !== "battle") return;
    let s = new WebSocket(url);
    ws = s;
    s.onopen = () =>
      s.send(JSON.stringify({ type: "join", token: store.token(), room: id }));
    s.onmessage = (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.type === "state") {
        match = msg.match;
        tries = 0;
      } else if (msg.type === "result") {
        profile = msg.profile;
        showResult(msg.match, true);
      } else if (msg.type === "error") {
        toast(msg.error);
        ws = null;
        s.close();
        go("lobby");
      }
    };
    s.onclose = () => {
      if (ws === s && screen === "battle" && tries++ < 5) {
        toast("กำลังเชื่อมต่อใหม่");
        setTimeout(connect, 1300);
      }
    };
    s.onerror = () => toast("เชื่อมต่อเกมไม่ได้");
  }
  openBattle(true);
  connect();
}
function meter(p, blue = false) {
  let v = blue ? p.energy : (100 * p.hp) / p.maxHp;
  return (
    '<div class="meter"><div class="fill ' +
    (blue ? "blue" : v < 25 ? "red" : v < 50 ? "yellow" : "") +
    '" style="width:' +
    Math.max(0, Math.min(100, v)) +
    '%"></div></div>'
  );
}
function statusHUD(a){
 const v=activeStatuses(a);if(!v.length)return "";
 return '<div class="combat-status">'+v.map(x=>'<span style="color:'+x.color+';border-color:'+x.color+'" title="'+e(x.name)+'">'+e(x.symbol+' '+x.name)+' '+Math.ceil(x.time)+'s</span>').join("")+'</div>';
}
let battleLastWave = 1;
function showBattleEventPopup(title, desc = "", durationMs = 2800) {
  const front = $("#battle-overlay-front");
  if (!front) return;
  front.querySelectorAll(".battle-event-popup").forEach((el) => el.remove());
  const pop = document.createElement("div");
  pop.className = "battle-event-popup";
  pop.innerHTML = `<h3>${e(title)}</h3>${desc ? `<p>${e(desc)}</p>` : ""}`;
  front.append(pop);
  setTimeout(() => {
    pop.classList.add("hide");
    setTimeout(() => pop.remove(), 360);
  }, durationMs);
}
function hud() {
  if (!match) return;
  let p =
    match.players.find((x) => x.id === profile.username) || match.players[0];
  let allies = match.players.filter((x) => x.id !== p.id).slice(0, 7),
    en =
      match.enemies.find((x) => x.boss && !x.down) ||
      match.enemies.find((x) => !x.down);
  if (match.mode === "pvp") en = allies.find((x) => !x.down);
  let r = match.rally,
    b = $("#rally");
  if (b) {
    b.hidden =
      match.mode === "pvp" || !cfg.flags.rally || match.players.length < 2;
    const rTxt = b.querySelector(".rally-txt");
    const rStr = r.until
      ? r.ids.length + "/" + match.players.length + " • " + Math.ceil(r.until - match.clock)
      : r.ready > match.clock
        ? String(Math.ceil(r.ready - match.clock))
        : "";
    const cooling = !r.until && r.ready > match.clock;
    b.classList.toggle("rally-ready", !b.hidden && !r.until && r.ready <= match.clock);
    b.classList.toggle("rally-cooling", cooling);
    if (rTxt) rTxt.textContent = rStr;
    else b.textContent = rStr;
  }
  const dBtn = $("#dash");
  if (dBtn) {
    const dCd = Math.max(0, p.dashCd || 0);
    const dCooling = dCd > 0.05;
    dBtn.classList.toggle("cooling", dCooling);
    const dTxt = dBtn.querySelector(".cd-txt");
    if (dTxt) dTxt.textContent = dCooling ? String(Math.ceil(dCd)) : "";
  }
  const sBtn = $('[data-hold="stand"]');
  if (sBtn) {
    const sCd = Math.max(0, p.scd || 0);
    const sCooling = sCd > 0.05;
    sBtn.classList.toggle("cooling", sCooling);
    const sTxt = sBtn.querySelector(".cd-txt");
    if (sTxt) sTxt.textContent = sCooling ? String(Math.ceil(sCd)) : "";
  }
  if (match.wave !== battleLastWave) {
    if (battleLastWave > 0 && match.wave > battleLastWave) {
      showBattleEventPopup(`⚔️ ผ่าน Wave ${battleLastWave} แล้ว!`, `กำลังเข้าสู่ Wave ${match.wave} / ${match.waves}`, 2400);
    }
    battleLastWave = match.wave;
  }
  let h = $("#hud");
  syncWeatherOverlay(match);
  const qBox = $("#battle-quiz-box");
  if (qBox) qBox.classList.add("hidden");
  if (!h) return;
  h.classList.toggle("many", allies.length > 3);
  const hudHtml =
    '<div class="self-hud">' +
    avatar({ ...p, avatar: profile.avatar }) +
    '<div class="hudinfo"><b>' +
    e(p.name) +
    "</b>" +
    meter(p) +
    meter(p, true) + statusHUD(p) +
    "</div></div>" +
    allies
      .map(
        (a) =>
          '<div class="ally-hud" style="' +
          (a.down ? "filter:grayscale(.9)" : "") +
          '">' +
          avatar(a) +
          '<div class="hudinfo"><b>' +
          e(a.name) +
          "</b>" +
          meter(a) + statusHUD(a) +
          "</div></div>",
      )
      .join("") +
    '<div class="wave-hud"><div class="wave-label"><span>WAVE ' +
    match.wave +
    "/" +
    match.waves +
    '</span><button id="pause">Ⅱ</button></div>' +
    (en
      ? '<div class="enemy-hud"><div class="hudinfo"><b>' +
        e(en.name) +
        '</b><div class="meter"><div class="fill red" style="width:' +
        Math.max(0, (en.hp / en.maxHp) * 100) +
        '%"></div></div>'+statusHUD(en)+'</div></div>'
      : "") +
    "</div>";
  if(h.lastHUD!==hudHtml){h.lastHUD=hudHtml;h.innerHTML=hudHtml;$("#pause").onclick=pause;}
  let popup = $("#stand-popup");
  if (p.standTime > 0) {
    let s = byId(cfg.stands, p.stand);
    popup.classList.remove("hidden");
    if(popup.dataset.teacher!==s?.id){popup.dataset.teacher=s.id;popup.innerHTML = safeUrl(s?.portrait)
      ? '<img src="' + e(s.portrait) + '" alt="">'
      : '<canvas width="260" height="186" style="width:100%;height:100%;object-fit:contain"></canvas>';
    if(popup.querySelector("canvas"))teacher(popup.querySelector("canvas").getContext("2d"),null,s.id,130,175,1)}
  } else popup.classList.add("hidden");
  let tr = $("#transition");
  tr.classList.toggle("hidden", !(match.transition > 0));
  tr.innerHTML =
    "<h2>" +
    e(match.stage.name) + " · " + Math.ceil(match.transition) +
    "</h2><small>" +
    e(match.stage.tips || "เข้าใกล้เพื่อนที่ล้ม แล้วกด ATTACK ซ้ำ ๆ") +
    "</small>";
  $("#feed").textContent = match.feed?.at(-1) || "";
  $$("[data-quick-game]").forEach((b, i) => {
    let id = profile.quick?.[i],
      it = byId(cfg.items, id),
      r = match.rewards?.[p.id];
    const count=Math.max(0,owned(profile,id)+(r?.loot?.[id]||0)-(r?.used?.[id]||0));
    const marker=String(id)+"|"+count;
    if(b.quickMarker===marker)return;
    b.quickMarker=marker;
    b.innerHTML =
      (it?iconFor(it):"—") +
      '<span class="count">' +
      count +
      "</span>";
  });
}
let paused = false;
function pause() {
  if ($("#pause-dialog")) return;
  paused = !store.online;
  let d = document.createElement("div");
  d.id = "pause-dialog";
  d.className = "dialog";
  d.innerHTML =
    '<section class="wood pad"><h2>หยุด / เมนู</h2><p>' +
    (store.online ? "เกมออนไลน์ยังคงดำเนินต่อ" : "เกมหยุดชั่วคราว") +
    '</p><button id="resume">เล่นต่อ</button> <button id="quit">ออกจากด่าน</button></section>';
  root.append(d);
  if(!store.online){let again=document.createElement("button");again.textContent="เริ่มด่านใหม่";again.onclick=()=>{closeActivity();localBattle(stageId)};d.querySelector("section").append(again)}
  $("#resume").onclick = () => {
    paused = false;
    d.remove();
  };
  if (lab) {
    let box = d.querySelector("section");
    for (let k of ["normal", "mini", "boss", "final", "demon", "clear"]) {
      let b = document.createElement("button");
      b.textContent = k;
      b.onclick = () => {
        if (k === "demon") hazard(match, true);
        else if (k === "clear") match.enemies.forEach((a) => (a.down = true));
        else spawnTest(match, k);
        $("#resume").click();
      };
      box.append(b);
    }
  }
  $("#quit").onclick = () => {
    if (ws) {
      ws.close();
      ws = null;
    }
    go("lobby");
  };
}
function openBattle(net) {
  screen = "battle";
  running = true;
  paused = false;
  hold = {};
  quick = null;
  let autoPlay = Boolean(cfg.flags?.autoPlay);
  root.innerHTML =
    '<div class="screen battle"><canvas id="battle-canvas" width="1280" height="720"></canvas><img id="weather-overlay" class="weather-overlay hidden" alt=""><div id="battle-overlay-front" style="position:absolute;inset:0;pointer-events:none;z-index:12;overflow:hidden;"></div><div id="battle-quiz-box" class="hidden" style="position:absolute;top:14%;left:0;right:0;z-index:16;pointer-events:none;"></div><div class="battle-hud" id="hud"></div><div class="stand-popup hidden" id="stand-popup"></div><div id="transition" class="transition hidden"></div><div id="feed" class="feed"></div><div class="controls"><div class="joystick" id="joy"><span class="joy-arrow" style="top:6%;left:44%">▲</span><span class="joy-arrow" style="bottom:6%;left:44%">▼</span><span class="joy-arrow" style="left:6%;top:44%">◀</span><span class="joy-arrow" style="right:6%;top:44%">▶</span><div class="stick" id="stick"></div></div><div class="quick-dock"><button id="rally" class="rally-btn" type="button"><span class="rally-ring"><img src="./assets/ui/rally-btn.jpg" alt=""></span><span class="rally-txt"></span></button><div class="quick"><button data-quick-game="0">1</button><button data-quick-game="1">2</button></div><button id="dash" class="dash-btn" type="button" aria-label="แดช"><span class="rally-ring"><img src="./assets/ui/dash-btn.jpg" alt=""></span><span class="cd-txt"></span></button></div><div class="act">' + (cfg.flags?.standCrew === false ? "" : '<button class="round stand" data-hold="stand" aria-label="ผู้พิทักษ์"><i>✦</i><span class="cd-txt"></span></button>') + '<button class="round attack" data-hold="attack" aria-label="โจมตี"><i>👊</i></button><button class="round jump" data-hold="jump" aria-label="กระโดด"><i>⬆</i></button></div></div></div>';
  battleLastWave = match?.wave || 1;
  applyPageUiConfig(root, "battle", cfg?.uiConfig);
  let c = $("#battle-canvas").getContext("2d"),
    joy = $("#joy"),
    stick = $("#stick"),
    dx = 0,
    dy = 0,
    joyId = null,
    keys = new Set(),
    t = performance.now(),
    hudT = 0,
    sendT = 0;
  let pulses = {}, rally = false,
    tap = false;
  $("#rally").onclick = () => (rally = true);
  const dashBtn = $("#dash");
  if (dashBtn) {
    dashBtn.onpointerdown = (ev) => {
      ev.preventDefault();
      pulses.dash = true;
    };
  }
  showBattleEventPopup(
    "📣 เตรียมพร้อมต่อสู้!",
    "• เมื่อปุ่มรวมพลสั่น สามารถกดใช้งานรวมพลได้\n• หากเพื่อนล้ม ให้เดินเข้าไปใกล้แล้วกดปุ่มโจมตี เพื่อฟื้นคืนชีพเพื่อน",
    3400,
  );
  $(".controls").style.opacity = (prefs.opacity ?? 100) / 100;
  $(".act").style.scale = (prefs.size || 100) / 100;
  const pos = (ev) => {
    let r = joy.getBoundingClientRect(),
      x = (ev.clientX - r.left - r.width / 2) / (r.width * 0.39),
      y = (ev.clientY - r.top - r.height / 2) / (r.height * 0.39),
      d = Math.max(1, Math.hypot(x, y));
    dx = ((x / d) * (prefs.sensitivity || 100)) / 100;
    dy = ((y / d) * (prefs.sensitivity || 100)) / 100;
    stick.style.transform =
      "translate(calc(-50% + " +
      dx * r.width * 0.28 +
      "px),calc(-50% + " +
      dy * r.height * 0.28 +
      "px))";
  };
  joy.onpointerdown = (ev) => {
    joyId = ev.pointerId;
    joy.setPointerCapture(ev.pointerId);
    pos(ev);
  };
  joy.onpointermove = (ev) => {
    if (ev.pointerId === joyId) pos(ev);
  };
  function reset(ev) {
    if (ev.pointerId === joyId) {
      joyId = null;
      dx = dy = 0;
      stick.style.transform = "translate(-50%,-50%)";
    }
  }
  joy.onpointerup = joy.onpointercancel = reset;
  $$("[data-hold]").forEach((b) => {
    let key = b.dataset.hold;
    b.onpointerdown = (ev) => {
      ev.preventDefault();
      b.setPointerCapture(ev.pointerId);
      hold[key] = true; pulses[key]=true;
      playSound(key);
    };
    b.onpointerup = b.onpointercancel = () => {
      if (key === "attack") tap = true;
      hold[key] = false;
    };
  });
  $$("[data-quick-game]").forEach(
    (b) =>
      (b.onpointerdown = (ev) => {
        ev.preventDefault();
        quick = +b.dataset.quickGame;
      }),
  );
  let kdown = (ev) => {
      if(ev.code==="Escape"&&!ev.repeat){if($("#resume"))$("#resume").click();else pause();return}
    keys.add(ev.code); if(!ev.repeat && ev.code==="KeyQ") pulses.stand=true; if(!ev.repeat && ev.code==="KeyE") pulses.jump=true; if(!ev.repeat && (ev.code==="ShiftRight" || ev.code==="KeyK")) pulses.dash=true;
      if (ev.code === "KeyR" && !ev.repeat) rally = true;
      if (
        ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
          ev.code,
        )
      )
        ev.preventDefault();
      if (ev.code === "Digit1" || ev.code === "Digit2")
        quick = +ev.code.at(-1) - 1;
    },
    kup = (ev) => {
      if (ev.code === "Space") tap = true;
      keys.delete(ev.code);
    },
    blur = () => {
      keys.clear();
      hold = {};
      dx = dy = 0;
    };
  window.addEventListener("keydown", kdown);
  window.addEventListener("keyup", kup);
  window.addEventListener("blur", blur);
  cleanup = () => {
    window.removeEventListener("keydown", kdown);
    window.removeEventListener("keyup", kup);
    window.removeEventListener("blur", blur);
  };
  let input = () => {
    if (autoPlay) return { auto: true };
    let x =
        +!!(keys.has("KeyD") || keys.has("ArrowRight")) -
        !!(keys.has("KeyA") || keys.has("ArrowLeft")),
      y =
        +!!(keys.has("KeyS") || keys.has("ArrowDown")) -
        !!(keys.has("KeyW") || keys.has("ArrowUp")),
      s = (keys.has("ShiftLeft") ? 1 : 0.55) / Math.max(1, Math.hypot(x, y));
    const [mx,my]=control(dx+x*s,dy+y*s,match?.resolvedViewMode||match?.stage?.viewMode||cfg.settings?.viewMode);
    let data = {
      dx:mx,dy:my,
      attack: !!hold.attack || keys.has("Space"),
      stand: !!pulses.stand || !!hold.stand || keys.has("KeyQ"),
      jump: !!pulses.jump || !!hold.jump || keys.has("KeyE"),
      dash: !!pulses.dash,
      rally,
      tap,
      quick,
    };
    pulses={}; rally = tap = false;
    return data;
  };
  let acc = 0;
  function frame(now) {
    if (!running) return;
    let dt = Math.max(0, Math.min(0.10, (now - t) / 1000));
    t = now;
    if (match) {
      if (!net && !paused) {
        acc += dt * opts.rate;
        while (acc >= 1 / 60) {
          const allInps = { [profile.username]: input() };
          if (fbRoomCode && fbHost) {
            for (const pl of match.players) if (pl.id !== profile.username && pl._netInput) allInps[pl.id] = pl._netInput;
          }
          step(match, 1 / 60, allInps);
          quick = null;
          acc -= 1 / 60;
        }
      }
      if (fbRoomCode && !fbHost && now - sendT > 110) {
        sendT = now;
        store.fbPushInput(fbRoomCode, store.fbKey(profile.username), input());
        quick = null;
      }
      if (net && ws?.readyState === 1 && now - sendT > 40) {
        ws.send(JSON.stringify({ type: "input", input: input() }));
        sendT = now;
        quick = null;
      }
      drawMatch(c, match, profile.username, cfg);
      if (match) {
        const nowMs = performance.now();
        match.activeOverlays ??= [];
        while (match.overlayQueue?.length) {
          const ov = match.overlayQueue.shift();
          match.activeOverlays.push({ ov, startMs: nowMs });
        }
        match.activeOverlays = match.activeOverlays.filter(
          (item) => nowMs - item.startMs <= Math.max(0.4, Number(item.ov.duration || 1.8)) * 1000,
        );
        renderOverlayDom($("#battle-overlay-front"), match.activeOverlays, nowMs);
      }
      if (now - hudT > 100) {
        hudT = now;
        hud();
      }
      if (!net && match.ended) {
        showResult(match, false);
        return;
      }
    } else {
      drawStage(c, byId(cfg.stages, stageId) || cfg.stages[0]);
      c.fillStyle = "#332019";
      c.fillRect(410, 290, 460, 80);
      c.fillStyle = "#fff1c9";
      c.font = "bold 24px Tahoma";
      c.fillText("กำลังรอเชื่อมต่อห้อง...", 460, 340);
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
async function showResult(m, net) {
  if (screen === "result") return;
  closeActivity();
  if (fbSyncTimer) { clearInterval(fbSyncTimer); fbSyncTimer = null; }
  fbRoomCode = null; fbHost = false;
  if (ws) {
    ws.close();
    ws = null;
  }
  screen = "result";
  if (!net) {
    profile = settleProfile(profile, m);
    await store.saveProfile(profile);
  }
  let r = m.rewards?.[profile.username] || {},
    win = m.winner === "team" || m.winner === profile.username;
  base(
    win ? "ชนะการแข่งขัน" : "จบการแข่งขัน",
    '<section class="wood pad" style="max-width:600px;margin:1em auto;text-align:center"><h1 style="font-size:2em;color:#f4d383">' +
      (win ? "🏆 ชัยชนะ" : "จบการต่อสู้") +
      '</h1><div class="row" style="justify-content:center"><span class="coins">เหรียญสุทธิ ' +
      Math.round(
        (r.coins || 0) +
          (m.bet && m.winner
            ? win
              ? m.bet * (m.players.length - 1)
              : -m.bet
            : 0),
      ) +
      '</span><span class="pill">กำจัด ' +
      (r.kills || 0) +
      ' ตัว</span></div><div class="cards" style="margin:1em 0">' +
      [
        ...Object.entries(r.loot || {}),
        ...(r.gear || []).map((x) => [x.item, 1]),
      ]
        .map(
          ([id, n]) => {
            const it = byId(cfg.items, id) || { id, name: id, icon: "✨" };
            return '<div class="paper card"><span class="icon">' +
              iconFor(it) +
              "</span><strong>" +
              e(it.name || id) +
              " × " +
              n +
              "</strong></div>";
          },
        )
        .join("") +
      '</div><div class="row" id="finish-actions" style="justify-content:center;gap:8px;margin-top:8px;"><button id="play-again">เล่นอีกครั้ง</button><button data-go="lobby">กลับ Lobby</button><button data-go="inventory">กระเป๋านักเรียน</button></div></section>',
    null,
  );
  $("#play-again").onclick = () => (net ? go("rooms") : localBattle(m.stage?.id || stageId));
  if(win&&!net&&!lab&&m.mode==="wave"){
    const stages=enabled(cfg.stages),next=stages[stages.findIndex(s=>s.id===m.stage.id)+1];
    if(next){const b=document.createElement("button");b.textContent="ไปต่อ · "+next.name;b.onclick=()=>localBattle(next.id);$("#finish-actions").append(b)}
  }
}
(async () => {
  try {
    cfg = await store.loadConfig();
    const f = JSON.parse(
      storage.getItem("brawler-personal-flags") || "{}",
    );
    for(const k of ["sound","damageNumbers","healNumbers"])if(typeof f[k]==="boolean")cfg.flags[k]=f[k];
  } catch (err) {
    toast("ใช้ค่าเริ่มต้น: " + err.message);
  }
  Object.assign(cfg.flags,{market:false,gift:false,trade:false,transfer:false});
  await readyArt();
  globalThis.__DSF_ITEMS_MAP = Object.fromEntries((cfg?.items || []).map((x) => [x.id, x]));
  preloadSpriteSheets(cfg);
  applyGlobalUiTheme(cfg?.uiConfig);
  if (typeof window !== "undefined") {
    setInterval(() => { if (profile?.username && !lab) store.heartbeat(profile, true); }, 30000);
    window.addEventListener("pagehide", () => { if (profile?.username && !lab) store.heartbeat(profile, false); });
  }
  go("login");
})();

