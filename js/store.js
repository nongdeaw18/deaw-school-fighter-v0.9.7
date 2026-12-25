import { validate } from "./validate.js";
import { SERVER_URL, FIREBASE_DB_URL } from "../config.js";
import { updateArtConfig,DEFAULTS, clone, freshProfile, profileAction } from "./data.js";
import {salt,verifier} from "./owner.js";
import { dryRunMigrateSave, commitMigrateSave, normalizeClassId } from "./v0911-bridge.js";

export function previewAndMigrateAccount(rawAccount, commit = false) {
  const dry = dryRunMigrateSave(rawAccount);
  if (!dry?.ok || !commit) return dry;
  return commitMigrateSave(rawAccount);
}
export let lab=false;
export async function authorizeLocal(key){
 if(online||await hash(key.trim(),salt)!==verifier)throw Error("รหัสผู้ดูแลไม่ถูกต้อง");
 auth={admin:true};
}
export function enterLab(){
 if(!adminAllowed()) throw Error("เฉพาะผู้ดูแล");
 lab=true;online=false;
}

const PREFIX = "dsf-1:",
  memory = {};
const get = (k, f) => {
    try {
      return JSON.parse(localStorage.getItem(PREFIX + k)) ?? f;
    } catch {
      return memory[k] ?? f;
    }
  },
  put = (k, x) => {
    memory[k] = x;
    try {
      localStorage.setItem(PREFIX + k, JSON.stringify(x));
    } catch {
      console.warn("Local storage full");
    }
  };
export let online = Boolean(SERVER_URL?.trim()); export const
  base = (SERVER_URL || "").replace(/\/$/, "");
let auth = null;
export const usernameOk = (s) =>
  /^[\p{L}\p{M}\p{N}_-]{1,24}$/u.test(s) &&
  !["__proto__", "constructor", "prototype"].includes(s);
async function hash(password, salt) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const bytes = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: new TextEncoder().encode(salt),
      iterations: 120000,
      hash: "SHA-256",
    },
    key,
    256,
  );
  return Array.from(new Uint8Array(bytes), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
export async function api(
  path,
  data,
  method = data === undefined ? "GET" : "POST",
) {
  const res = await fetch(base + "/api/" + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(auth?.token ? { Authorization: "Bearer " + auth.token } : {}),
    },
    ...(data !== undefined ? { body: JSON.stringify(data) } : {}),
  });
  const out = await res.json();
  if (!res.ok) throw new Error(out.error || "เชื่อมต่อไม่สำเร็จ");
  return out;
}
export async function login(username, password, register = false) {
  username = username.trim().toLowerCase();
  if (!usernameOk(username) || password.length < (online?6:1))
    throw Error("ตรวจชื่อและรหัสผ่านอีกครั้ง");
  if (online) {
    auth = await api(register ? "register" : "login", { username, password });
    return auth.profile;
  }
  let users = get("users", {});
  if (register) {
    if (Object.hasOwn(users, username)) throw Error("ชื่อผู้ใช้นี้มีแล้ว");
    let salt = crypto.randomUUID();
    users[username] = {
      salt,
      hash: await hash(password, salt),
      profile: freshProfile(username),
    };
    put("users", users);
  } else {
    if (
      !Object.hasOwn(users, username) ||
      users[username].hash !== (await hash(password, users[username].salt))
    )
      throw Error("ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
  }
  auth = { username, admin: false };
  return clone(users[username].profile);
}
export function guest(name = "ทดลอง") {
  if(!lab)auth={ username:name, admin:false,guest:true };
  return freshProfile(name);
}
export function logout() {
  auth = null;
}
export const adminAllowed = () => !!auth?.admin;
export function token() {
  return auth?.token;
}
async function configDB(write,value){
 if(typeof indexedDB==="undefined"){
   if(write){localStorage.setItem(PREFIX+"config",JSON.stringify(value));return value;}
   return get("config",{});
 }
 const db=await new Promise((resolve,reject)=>{const req=indexedDB.open("dsf-config",1);req.onupgradeneeded=()=>req.result.createObjectStore("config");req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result);});
 try{return await new Promise((resolve,reject)=>{
  const tx=db.transaction("config",write?"readwrite":"readonly"),os=tx.objectStore("config"),req=write?os.put(value,"current"):os.get("current");
  tx.oncomplete=()=>resolve(write?value:req.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
 });}finally{db.close();}
}
export async function loadConfig() {
  if (online) {
    const c = await api("config");
    return updateArtConfig({ ...clone(DEFAULTS), ...c });
  }
  let repoCfg = null;
  try {
    const res = await fetch("./config/dsf-config.json?t=" + Date.now(), { cache: "no-store" });
    if (res.ok) repoCfg = await res.json();
  } catch {}
  let saved = null;
  try { saved = await configDB(false); } catch {}
  if (!saved) saved = get("config", null);
  const useRepo = repoCfg && repoCfg.exportedAt && (!saved?.exportedAt || repoCfg.exportedAt > saved.exportedAt);
  const chosen = useRepo ? repoCfg : { ...(repoCfg || {}), ...(saved || {}) };
  return updateArtConfig({ ...clone(DEFAULTS), ...chosen });
}
function dedupeConfigArrays(cfg) {
  if (!cfg || typeof cfg !== "object") return cfg;
  for (const [k, v] of Object.entries(cfg)) {
    if (!Array.isArray(v)) continue;
    const seen = new Set();
    const out = [];
    for (const row of v) {
      if (row && typeof row.id === "string") {
        if (seen.has(row.id)) continue;
        seen.add(row.id);
      }
      out.push(row);
    }
    cfg[k] = out;
  }
  for (const s of cfg.spriteSheets || []) {
    s.readMode ||= "ROW";
    s.rows = Math.max(1, Math.min(64, Math.round(Number(s.rows || 1))));
    s.cols = Math.max(1, Math.min(64, Math.round(Number(s.cols || 1))));
    s.row = Math.max(1, Math.min(s.rows, Math.round(Number(s.row || 1))));
    const maxF = s.readMode === "ROW" ? s.cols : s.rows * s.cols;
    s.firstFrame = Math.max(1, Math.min(maxF, Math.round(Number(s.firstFrame || 1))));
    s.frameCount = Math.max(0, Math.min(1024, Math.round(Number(s.frameCount || 0))));
    s.fps = Math.max(1, Math.min(60, Number(s.fps || 8)));
    s.width = Math.max(1, Math.min(1200, Number(s.width || 150)));
    s.height = Math.max(1, Math.min(1200, Number(s.height || 150)));
    s.anchorX = Math.max(0, Math.min(1, Number(s.anchorX ?? 0.5)));
    s.anchorY = Math.max(0, Math.min(1, Number(s.anchorY ?? 0.5)));
    s.loop = Boolean(s.loop);
    s.image = String(s.image || "");
    s.blend ||= "alpha";
    if (!Array.isArray(s.xCuts) || (s.xCuts.length && s.xCuts.length !== s.cols + 1)) s.xCuts = [];
    if (!Array.isArray(s.yCuts) || (s.yCuts.length && s.yCuts.length !== s.rows + 1)) s.yCuts = [];
    if (!Array.isArray(s.frameRects) || (s.frameRects.length && s.frameRects.length !== s.rows * s.cols)) s.frameRects = [];
  }
  for (const r of cfg.spriteRules || []) {
    r.readMode ||= "inherit";
    r.row = Math.max(0, Math.min(64, Math.round(Number(r.row || 0))));
    r.sourceId = String(r.sourceId ?? "");
    r.sourceElement ||= "any";
    r.trigger ||= "attack";
    r.sourceType ||= "any";
    r.target ||= "enemies";
    r.targetType ||= "both";
    r.effectType ||= "visual";
    r.visualOn ||= "target";
    r.placement ||= "body";
  }
  return cfg;
}

export async function saveConfig(cfg) {
  if(!adminAllowed()) throw Error("เฉพาะผู้ดูแล");
  Object.assign(cfg.flags,{market:false,trade:false,gift:false,transfer:false});
  dedupeConfigArrays(cfg);
  try {
    validate(cfg);
  } catch (err) {
    // Allow repeated saves after duplicate item IDs are cleaned
    dedupeConfigArrays(cfg);
    validate(cfg);
  }
  if (SERVER_URL?.trim()) return api("admin/config", cfg);
  cfg.exportedAt = Date.now();
  await configDB(true,cfg);
  return cfg;
}
export function getFirebaseUrl() {
  const saved = get("firebaseUrl", "");
  return String(saved || FIREBASE_DB_URL || "").trim().replace(/\/$/, "");
}
export function setFirebaseUrl(url) {
  put("firebaseUrl", String(url || "").trim().replace(/\/$/, ""));
}
function detectDeviceLabel() {
  if (typeof navigator === "undefined") return "💻 คอมพิวเตอร์";
  const ua = navigator.userAgent || "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "📱 iPhone/iPad";
  if (/Android/i.test(ua)) return "📱 Android";
  if (/Mobile/i.test(ua)) return "📱 มือถือ";
  return "💻 คอมพิวเตอร์";
}
async function syncFirebasePlayer(p, onlineNow = true, keepalive = false) {
  const fb = getFirebaseUrl();
  if (!fb || !p?.username) return;
  try {
    const key = encodeURIComponent(norm(p.username).replace(/[.#$\[\]\/]/g, "_"));
    await fetch(`${fb}/players/${key}.json`, {
      method: "PATCH",
      keepalive,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: p.username,
        nickname: p.nickname || p.username,
        coins: p.coins ?? 0,
        scores: p.scores || {},
        lastSeenAt: p.lastSeenAt || new Date().toISOString(),
        onlineNow,
        device: p.device || detectDeviceLabel(),
        isGuest: !!auth?.guest,
      }),
    });
  } catch {}
}
export function heartbeat(p, onlineNow = true) {
  if (!p?.username || lab) return;
  p.lastSeenAt = new Date().toISOString();
  p.onlineNow = onlineNow;
  p.device = detectDeviceLabel();
  if (auth?.guest) saveGuest(p);
  else if (!online && auth?.username) {
    let u = get("users", {});
    if (u[auth.username]) u[auth.username].profile = p;
    put("users", u);
  }
  syncFirebasePlayer(p, onlineNow, !onlineNow);
}
export async function fetchFirebasePlayers() {
  const fb = getFirebaseUrl();
  if (!fb) return [];
  try {
    const res = await fetch(`${fb}/players.json`);
    if (!res.ok) return [];
    const data = await res.json();
    if (!data || typeof data !== "object") return [];
    return Object.entries(data)
      .filter(([k, x]) => k !== "_rooms" && x && x.username)
      .map(([, x]) => ({ ...x, _fromFirebase: true }));
  } catch {
    return [];
  }
}
export function fbKey(name) {
  return encodeURIComponent(norm(name).replace(/[.#$\[\]\/]/g, "_"));
}
export async function fbCreateRoom(roomObj) {
  const fb = getFirebaseUrl();
  if (!fb) throw Error("ยังไม่ได้เชื่อมต่อ Firebase");
  const res = await fetch(`${fb}/players/_rooms/${roomObj.id}.json`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(roomObj),
  });
  if (!res.ok) throw Error("สร้างห้องไม่สำเร็จ");
  return roomObj;
}
export async function fbGetRoom(code) {
  const fb = getFirebaseUrl();
  if (!fb || !code) return null;
  const res = await fetch(`${fb}/players/_rooms/${encodeURIComponent(code)}.json`, { cache: "no-store" });
  if (!res.ok) return null;
  return await res.json();
}
export async function fbJoinRoom(code, member) {
  const fb = getFirebaseUrl();
  if (!fb) throw Error("ยังไม่ได้เชื่อมต่อ Firebase");
  const r = await fbGetRoom(code);
  if (!r || !r.id) throw Error("ไม่พบห้องรหัส " + code);
  if (r.started) throw Error("ห้องนี้เริ่มเกมไปแล้ว");
  const count = Object.keys(r.members || {}).length;
  if (count >= (r.capacity || 4) && !r.members?.[fbKey(member.username)]) throw Error("ห้องเต็มแล้ว");
  await fetch(`${fb}/players/_rooms/${encodeURIComponent(code)}/members/${fbKey(member.username)}.json`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(member),
  });
  return await fbGetRoom(code);
}
export async function fbPatchRoom(code, patch) {
  const fb = getFirebaseUrl();
  if (!fb) return;
  await fetch(`${fb}/players/_rooms/${encodeURIComponent(code)}.json`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
}
export async function fbPushInput(code, key, input) {
  const fb = getFirebaseUrl();
  if (!fb) return;
  await fetch(`${fb}/players/_rooms/${encodeURIComponent(code)}/inputs/${key}.json`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...input, ts: Date.now() }),
  }).catch(() => {});
}
export async function fbPushState(code, state) {
  const fb = getFirebaseUrl();
  if (!fb) return;
  await fetch(`${fb}/players/_rooms/${encodeURIComponent(code)}/state.json`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(state),
  }).catch(() => {});
}
export async function deleteFirebasePlayers(usernames = []) {
  const fb = getFirebaseUrl();
  if (!fb) return;
  await Promise.all(usernames.map((u) => {
    const key = encodeURIComponent(norm(u).replace(/[.#$\[\]\/]/g, "_"));
    return fetch(`${fb}/players/${key}.json`, { method: "DELETE" }).catch(() => {});
  }));
}
export async function saveProfile(profile) {
  if (profile) profile.lastSeenAt = new Date().toISOString();
  if (lab||auth?.quickDemo) return profile;
  if (online) throw new Error("ใช้ API สำหรับแก้ไขโปรไฟล์");
  if (auth?.guest) saveGuest(profile);
  else if (auth?.username) {
    let u = get("users", {});
    if (u[auth.username]) u[auth.username].profile = clone(profile);
    put("users", u);
  }
  syncFirebasePlayer(profile);
  return profile;
}
export async function updateProfile(profile, cfg, action) {
  if (online) return api("profile/action", action);
  const p = profileAction(clone(profile), cfg, action);
  await saveProfile(p);
  return p;
}
export async function leaderboard() {
  if (online) return api("leaderboard");
  let p = Object.values(get("users", {})).map((x) => x.profile);
  p.push(...Object.values(guests()));
  return p.map((x) => ({
    username: x.username,
    avatar: x.avatar,
    scores: x.scores,
  }));
}
export async function uploadFile(file, purpose = "asset") {
  if (!file) return "";
  if (file.size > 15 * 1024 * 1024) throw Error("ขนาดไฟล์ไม่เกิน 15 MB");
  const url = await new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ""));
    r.onerror = () => reject(new Error("อ่านไฟล์ไม่สำเร็จ"));
    r.readAsDataURL(file);
  });
  if (online) {
    try {
      const res = await api("upload", { data: url, purpose, name: file.name });
      if (res?.url) return res.url;
    } catch {}
  }
  return url;
}
export function readLocalUsers() {
  const reg = Object.values(get("users", {})).map((x) => ({ ...x.profile, _isGuest: false }));
  const regKeys = new Set(reg.map((p) => norm(p.username)));
  const gst = Object.values(guests())
    .filter((p) => p && !regKeys.has(norm(p.username)))
    .map((p) => ({ ...p, _isGuest: true }));
  return [...reg, ...gst];
}
export function deleteLocalUsers(usernames = []) {
  const targets = new Set(usernames.map((u) => norm(u)).filter(Boolean));
  if (!targets.size) return 0;
  let removed = 0;
  const u = get("users", {});
  for (const k of Object.keys(u)) {
    if (targets.has(norm(k)) || targets.has(norm(u[k]?.profile?.username))) {
      delete u[k];
      removed++;
    }
  }
  put("users", u);
  const g = get("guestProfiles", {});
  for (const k of Object.keys(g)) {
    if (targets.has(norm(k)) || targets.has(norm(g[k]?.username))) {
      delete g[k];
      removed++;
    }
  }
  put("guestProfiles", g);
  const gk = get("guestKeys", {});
  for (const k of Object.keys(gk)) {
    if (targets.has(norm(k))) delete gk[k];
  }
  put("guestKeys", gk);
  const gi = get("guestInfo", null);
  if (gi && targets.has(norm(gi.name))) put("guestInfo", null);
  const prior = get("guest", null);
  if (prior && targets.has(norm(prior.username))) put("guest", null);
  return removed;
}
export function saveLocalUser(p) {
  let u = get("users", {});
  if (u[p.username]) {
    u[p.username].profile = p;
    put("users", u);
  }
}
const norm=s=>s.trim().toLowerCase();
function guests(){
 const list=get("guestProfiles",{}),prior=get("guest",null);
 if(prior?.username&&!Object.hasOwn(list,norm(prior.username)))list[norm(prior.username)]=prior;
 return list
}
function saveGuest(p){
 const list=guests();list[norm(p.username)]=p;
 put("guestProfiles",list);put("guest",null)
}
export function savedNames(){
 return online?Object.keys(get("guestKeys",{})):[...Object.values(guests()).map(p=>p.username),...Object.keys(get("users",{}))]
}
export function topScores(list,mode){
 return list.filter(p=>Number(p.scores?.[mode])>0).sort((a,b)=>b.scores[mode]-a.scores[mode]||a.username.localeCompare(b.username,"th")).slice(0,3)
}
export async function play(name,password=""){
 let rawName = String(name || "").trim();
 if(!rawName) rawName = "นักสู้" + Math.floor(100 + Math.random() * 900);
 const key=norm(rawName);
 if(!usernameOk(key))throw Error("ใช้ตัวอักษร ตัวเลข _ หรือ - ไม่เกิน 24 ตัว");
 if(online){
   const keys=get("guestKeys",{}),prev=get("guestInfo",null);
   if(prev?.name)keys[norm(prev.name)]=prev.code;
   if(Object.hasOwn(keys,key)){
     const p=await login(key,keys[key]);put("guestInfo",{name:key,code:keys[key]});
     if(password)await upgrade(p,password);
     return p
   }
   if(password){
     if(password.length<6)throw Error("รหัสผ่านออนไลน์อย่างน้อย 6 ตัว หรือเว้นว่าง");
     auth=await api("play",{username:key,password});return auth.profile
   }
   const code=crypto.randomUUID(),p=await login(key,code,true);
   keys[key]=code;put("guestKeys",keys);put("guestInfo",{name:key,code});return p
 }
 if(Object.hasOwn(get("users",{}),key)){
   if(password) return login(key,password);
   const u=get("users",{});
   const p=clone(u[key].profile);
   p.lastSeenAt=new Date().toISOString();
   auth={guest:false,admin:!!u[key].admin,username:p.username};
   u[key].profile=p;put("users",u);syncFirebasePlayer(p);
   return p;
 }
 const list=guests();
 const p=Object.hasOwn(list,key)?clone(list[key]):freshProfile(rawName);
 p.lastSeenAt=new Date().toISOString();
 auth={guest:true,admin:false,username:p.username};
 if(password)await upgrade(p,password);else saveGuest(p);
 syncFirebasePlayer(p);
 return p
}
export async function upgrade(p, password) {
  if (lab || password.length < (online?6:1)) throw Error("ต้องมีอย่างน้อย 6 ตัว");
  if (online) {
    if (get("guestInfo", {})?.name !== p.username) throw Error("เฉพาะผู้เยี่ยมชม");
    await api("password", { password });
    put("guestInfo", null);const keys=get("guestKeys",{});delete keys[norm(p.username)];put("guestKeys",keys);
  } else {
    if (!auth.guest) throw Error("เฉพาะผู้เยี่ยมชม");
    await login(p.username, password, true);
    await saveProfile(p);
    const list=guests();delete list[norm(p.username)];put("guestProfiles",list);put("guest",null);
  }
}

export function quickGame(name){auth={quickDemo:true};return {...freshProfile(name),created:true,quickDemo:true}}