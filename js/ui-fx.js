/**
 * Global UI Theme, Window Styling, Custom Menu Buttons & 11 Click Effects Engine
 * ใช้ได้ทุกหน้า (หน้าแรก, ห้องพัก, ฉากต่อสู้, แดชบอร์ด)
 */

export const UI_CLICK_EFFECTS = [
  { id: "none", label: "ปกติ (ไม่มีเอฟเฟกต์)" },
  { id: "sparkle", label: "✨ ฟรุ้งฟริ้งประกายดาว (Sparkle)" },
  { id: "shatter", label: "💥 แตกกระจาย (Shatter)" },
  { id: "lightning", label: "⚡ ฟ้าผ่า (Lightning)" },
  { id: "ripple", label: "🌊 คลื่นน้ำกระจาย (Ripple)" },
  { id: "fire", label: "🔥 ไฟลุกพุ่ง (Fire Burst)" },
  { id: "confetti", label: "🎉 เปเปอร์ชูตสีรุ้ง (Confetti)" },
  { id: "shockwave", label: "💫 แรงกระแทกวงแหวน (Shockwave)" },
  { id: "smoke", label: "💨 ควันนินจาหายวับ (Smoke Poof)" },
  { id: "bounce_glow", label: "🌟 เด้งเรืองแสง (Bounce Glow)" },
  { id: "heart", label: "💖 หัวใจฟรุ้งฟริ้ง (Heart Pop)" },
  { id: "skeleton", label: "🦴 โครงกระดูก/เอ็กซเรย์ (Skeleton)" }
];

export const UI_WINDOW_STYLES = [
  { id: "wood", label: "🪵 ไม้โรงเรียนคลาสสิก (ค่าเริ่มต้น)" },
  { id: "glass", label: "🪟 กระจกใสล้ำยุค (Glass)" },
  { id: "neon", label: "🌌 นีออนเกมเมอร์ (Neon)" },
  { id: "paper", label: "📜 กระดาษสมุดนักเรียน (Paper)" },
  { id: "gold", label: "👑 กรอบทองหรูหรา (Gold)" }
];

export const DEFAULT_MENU_LABELS = {
  gameTitle: "นักสู้โรงเรียนเดียว",
  gameSubtitle: "DEAW SCHOOL FIGHTER",
  btnDashboard: "⚙ แดชบอร์ด",
  loginBoxTitle: "เข้าสู่โรงเรียน",
  lblPlayerName: "ชื่อผู้เล่น",
  lblPassword: "รหัสผ่าน (ไม่บังคับ)",
  btnPlayGame: "เข้าเล่นเกม",
  btnProfilePic: "📷 เพิ่มรูปโปรไฟล์",
  scoresTitle: "อันดับผู้เล่น",
  titleCharacter: "เลือกตัวละคร",
  titleStand: "ครูผู้พิทักษ์",
  titleLobby: "ห้องพักนักสู้",
  titleDressing: "ห้องแต่งตัว",
  titleInventory: "กระเป๋านักเรียน",
  titleShop: "สหกรณ์โรงเรียน",
  titleAccount: "บัญชีผู้เล่น",
  btnDressing: "ห้องแต่งตัว",
  btnInventory: "กระเป๋านักเรียน",
  btnShop: "สหกรณ์",
  btnAccount: "บัญชี",
  btnLeaveGame: "ออกจากเกม",
  modeHeader: "เลือกโหมด",
  modeWave: "Wave",
  modeCoop: "Co-op",
  modePvp: "PvP",
  btnParty: "ล่าบอส",
  btnRally: "รวมพล",
  btnStandBattle: "ผู้พิทักษ์",
  btnAttackBattle: "ATTACK",
  btnJumpBattle: "JUMP",
};

export const MENU_LABEL_THAI = {
  gameTitle: "ชื่อเกมหลัก (หน้าแรก & แท็บเว็บ)",
  gameSubtitle: "ชื่อรองใต้โลโก้",
  btnDashboard: "ปุ่มแดชบอร์ด",
  loginBoxTitle: "หัวข้อกล่องเข้าเล่น",
  lblPlayerName: "ป้ายช่องชื่อผู้เล่น",
  lblPassword: "ป้ายช่องรหัสผ่าน",
  btnPlayGame: "ปุ่มเข้าเล่นเกม",
  btnProfilePic: "ปุ่มเพิ่มรูปโปรไฟล์",
  scoresTitle: "หัวข้อกล่องอันดับผู้เล่น",
  titleCharacter: "หัวข้อหน้าเลือกตัวละคร",
  titleStand: "หัวข้อหน้าผู้พิทักษ์",
  titleLobby: "หัวข้อหน้าห้องพักนักสู้",
  titleDressing: "หัวข้อหน้าห้องแต่งตัว",
  titleInventory: "หัวข้อหน้ากระเป๋านักเรียน",
  titleShop: "หัวข้อหน้าสหกรณ์",
  titleAccount: "หัวข้อหน้าบัญชีผู้เล่น",
  btnDressing: "ปุ่มห้องแต่งตัว",
  btnInventory: "ปุ่มกระเป๋านักเรียน",
  btnShop: "ปุ่มสหกรณ์",
  btnAccount: "ปุ่มบัญชี",
  btnLeaveGame: "ปุ่มออกจากเกม",
  modeHeader: "หัวข้อเลือกโหมด",
  modeWave: "ชื่อโหมด Wave",
  modeCoop: "ชื่อโหมด Co-op",
  modePvp: "ชื่อโหมด PvP",
  btnParty: "ปุ่มล่าบอส",
  btnRally: "ปุ่มรวมพลในฉากสู้",
  btnStandBattle: "ปุ่มสกิล/ผู้พิทักษ์ในฉากสู้",
  btnAttackBattle: "ปุ่มโจมตีในฉากสู้",
  btnJumpBattle: "ปุ่มกระโดดในฉากสู้",
};

export function getMenuLabel(cfg, key) {
  const custom = cfg?.uiConfig?.menuLabels?.[key];
  if (typeof custom === "string" && custom.trim() !== "") return custom;
  return DEFAULT_MENU_LABELS[key] ?? key;
}

export const DEFAULT_UI_CONFIG = {
  buttonBg: "",
  buttonText: "",
  buttonBorder: "",
  buttonRadius: 10,
  buttonImage: "",
  buttonEffect: "sparkle",
  buttonFadeOnClick: false,
  windowStyle: "wood",
  windowBg: "",
  windowBorder: "",
  windowRadius: 12,
  windowImage: "",
  customButtons: [],
  menuLabels: { ...DEFAULT_MENU_LABELS },
};

let currentUiConfig = { ...DEFAULT_UI_CONFIG };
let fxCanvas = null;
let fxCtx = null;
let fxParticles = [];
let fxRaf = 0;
let listenerBound = false;

function ensureFxCanvas() {
  if (typeof document === "undefined") return null;
  if (!fxCanvas || !fxCanvas.isConnected) {
    fxCanvas = document.createElement("canvas");
    fxCanvas.id = "dsf-ui-fx-canvas";
    fxCanvas.style.cssText =
      "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;";
    document.body.appendChild(fxCanvas);
    fxCtx = fxCanvas.getContext("2d");
  }
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.round(window.innerWidth * dpr);
  const h = Math.round(window.innerHeight * dpr);
  if (fxCanvas.width !== w || fxCanvas.height !== h) {
    fxCanvas.width = w;
    fxCanvas.height = h;
  }
  return { canvas: fxCanvas, ctx: fxCtx, dpr };
}

function tickFx() {
  const res = ensureFxCanvas();
  if (!res) return;
  const { ctx, dpr, canvas } = res;
  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(dpr, dpr);

  const next = [];
  for (const p of fxParticles) {
    p.life -= 0.022;
    if (p.life <= 0) continue;
    p.x += p.vx || 0;
    p.y += p.vy || 0;
    if (p.gravity) p.vy += p.gravity;
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;

    if (p.kind === "ring") {
      p.r += p.vr || 4;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 3 * alpha;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    } else if (p.kind === "bolt") {
      ctx.strokeStyle = "#fde047";
      ctx.shadowColor = "#fef08a";
      ctx.shadowBlur = 14;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 70);
      ctx.lineTo(p.x - 12, p.y - 35);
      ctx.lineTo(p.x + 14, p.y - 12);
      ctx.lineTo(p.x, p.y + 4);
      ctx.stroke();
    } else if (p.kind === "text") {
      ctx.font = `${p.size || 18}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.char || "✨", p.x, p.y);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      if (p.shape === "rect") {
        ctx.translate(p.x, p.y);
        ctx.rotate((1 - alpha) * 6);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      } else {
        ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    next.push(p);
  }
  fxParticles = next;
  ctx.restore();

  if (fxParticles.length > 0) {
    fxRaf = requestAnimationFrame(tickFx);
  } else {
    fxRaf = 0;
  }
}

export function spawnButtonClickFx(x, y, effectType = currentUiConfig.buttonEffect, targetEl = null) {
  const type = effectType || "none";
  if (type === "none") return;

  if (targetEl && currentUiConfig.buttonFadeOnClick && type === "shatter") {
    targetEl.style.transition = "transform 0.22s ease, opacity 0.22s ease";
    targetEl.style.transform = "scale(1.12)";
    targetEl.style.opacity = "0.25";
    setTimeout(() => {
      if (targetEl.isConnected) {
        targetEl.style.transform = "";
        targetEl.style.opacity = "";
      }
    }, 260);
  }

  const push = (p) => fxParticles.push({ maxLife: 0.75, life: 0.75, ...p });

  if (type === "sparkle") {
    for (let i = 0; i < 12; i++) {
      const a = (Math.PI * 2 * i) / 12 + Math.random() * 0.3;
      const spd = 2 + Math.random() * 3.5;
      push({ kind: "text", char: i % 2 ? "✨" : "⭐", x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 1, size: 15 });
    }
  } else if (type === "shatter") {
    const cols = ["#fde047", "#f97316", "#38bdf8", "#fff"];
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2.5 + Math.random() * 5;
      push({ shape: "rect", color: cols[i % cols.length], x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 2, gravity: 0.18, size: 7 });
    }
  } else if (type === "lightning") {
    push({ kind: "bolt", x, y, life: 0.45, maxLife: 0.45 });
    push({ kind: "ring", x, y, r: 8, vr: 5, color: "#fde047", life: 0.45, maxLife: 0.45 });
  } else if (type === "ripple") {
    push({ kind: "ring", x, y, r: 6, vr: 4.5, color: "#38bdf8" });
    push({ kind: "ring", x, y, r: 16, vr: 3.5, color: "#bae6fd" });
  } else if (type === "fire") {
    for (let i = 0; i < 14; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
      const spd = 2 + Math.random() * 4;
      push({ color: i % 2 ? "#f97316" : "#ef4444", x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, size: 8 });
    }
  } else if (type === "confetti") {
    const cols = ["#ef4444", "#facc15", "#22c55e", "#38bdf8", "#c084fc"];
    for (let i = 0; i < 18; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 2 + Math.random() * 5;
      push({ shape: "rect", color: cols[i % cols.length], x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 2.5, gravity: 0.15, size: 7 });
    }
  } else if (type === "shockwave") {
    push({ kind: "ring", x, y, r: 10, vr: 7, color: "#facc15", life: 0.5, maxLife: 0.5 });
  } else if (type === "smoke") {
    for (let i = 0; i < 10; i++) {
      const a = Math.random() * Math.PI * 2;
      push({ color: "rgba(226,232,240,0.7)", x, y, vx: Math.cos(a) * 2.2, vy: Math.sin(a) * 2.2 - 0.6, size: 12 });
    }
  } else if (type === "bounce_glow") {
    push({ kind: "ring", x, y, r: 12, vr: 4, color: "#a855f7" });
    if (targetEl) {
      targetEl.animate?.([{ transform: "scale(1)" }, { transform: "scale(1.12)" }, { transform: "scale(1)" }], { duration: 240 });
    }
  } else if (type === "heart") {
    for (let i = 0; i < 8; i++) {
      push({ kind: "text", char: "💖", x: x + (Math.random() - 0.5) * 24, y, vx: (Math.random() - 0.5) * 2, vy: -2 - Math.random() * 2, size: 16 });
    }
  } else if (type === "skeleton") {
    push({ kind: "ring", x, y, r: 10, vr: 5, color: "#e2e8f0", life: 0.45, maxLife: 0.45 });
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6;
      push({ kind: "text", char: i % 2 ? "🦴" : "💀", x, y, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6 - 0.8, size: 15 });
    }
  }

  if (!fxRaf) {
    fxRaf = requestAnimationFrame(tickFx);
  }
}

export function initGlobalButtonFxListener() {
  if (listenerBound || typeof document === "undefined") return;
  listenerBound = true;
  document.addEventListener(
    "pointerdown",
    (e) => {
      const btn = e.target?.closest?.("button, .btn, label[for], .paper.card");
      if (!btn) return;
      const customFx = btn.dataset?.uiFx || currentUiConfig.buttonEffect;
      spawnButtonClickFx(e.clientX, e.clientY, customFx, btn);
    },
    { passive: true }
  );
}

export function applyGlobalUiTheme(uiCfg = {}) {
  currentUiConfig = { ...DEFAULT_UI_CONFIG, ...(uiCfg || {}) };
  initGlobalButtonFxListener();
  if (typeof document === "undefined") return;

  let styleEl = document.getElementById("dsf-dynamic-ui-theme");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "dsf-dynamic-ui-theme";
    document.head.appendChild(styleEl);
  }

  const c = currentUiConfig;
  const winPreset = {
    wood: "",
    glass: "background: rgba(15, 23, 42, 0.72) !important; backdrop-filter: blur(10px); border-color: rgba(148, 163, 184, 0.45) !important; color: #f8fafc !important;",
    neon: "background: #090d16 !important; border: 2px solid #38bdf8 !important; box-shadow: 0 0 18px rgba(56, 189, 248, 0.35) !important; color: #e0f2fe !important;",
    paper: "background: #fef9c3 !important; border: 2px solid #92400e !important; color: #451a03 !important;",
    gold: "background: linear-gradient(160deg, #451a03, #78350f) !important; border: 2px solid #facc15 !important; color: #fef08a !important;"
  }[c.windowStyle || "wood"] || "";

  const btnRules = [];
  if (c.buttonBg) btnRules.push(`background: ${c.buttonBg} !important;`);
  if (c.buttonText) btnRules.push(`color: ${c.buttonText} !important; text-shadow: none !important;`);
  if (c.buttonBorder) btnRules.push(`border-color: ${c.buttonBorder} !important;`);
  if (c.buttonRadius !== "" && c.buttonRadius !== undefined) btnRules.push(`border-radius: ${Number(c.buttonRadius)}px !important;`);
  if (c.buttonImage && /^(data:|https?:|\.\/|assets\/)/i.test(c.buttonImage)) {
    btnRules.push(`background-image: url("${c.buttonImage}") !important; background-size: cover !important; background-position: center !important;`);
  }

  const winRules = [winPreset];
  if (c.windowBg) winRules.push(`background: ${c.windowBg} !important;`);
  if (c.windowBorder) winRules.push(`border-color: ${c.windowBorder} !important;`);
  if (c.windowRadius !== "" && c.windowRadius !== undefined) winRules.push(`border-radius: ${Number(c.windowRadius)}px !important;`);
  if (c.windowImage && /^(data:|https?:|\.\/|assets\/)/i.test(c.windowImage)) {
    winRules.push(`background-image: url("${c.windowImage}") !important; background-size: cover !important; background-position: center !important;`);
  }

  styleEl.textContent = `
    ${btnRules.length ? `button, .btn { ${btnRules.join(" ")} }` : ""}
    ${winRules.join("").trim() ? `.wood, .box, .notebook, .scores { ${winRules.join(" ")} }` : ""}
  `;
}

export function renderCustomMenuButtons(container, pageKey, onNavigate) {
  if (!container) return;
  const list = Array.isArray(currentUiConfig.customButtons) ? currentUiConfig.customButtons : [];
  const matches = list.filter((b) => b && b.label && (b.page === "all" || b.page === pageKey));
  let bar = container.querySelector("#dsf-custom-btn-bar");
  if (!matches.length) {
    bar?.remove();
    return;
  }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "dsf-custom-btn-bar";
    bar.style.cssText =
      "position:fixed;bottom:10px;left:50%;transform:translateX(-50%);z-index:800;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;pointer-events:auto;";
    container.appendChild(bar);
  }
  bar.innerHTML = matches
    .map((b) => `<button type="button" class="primary" data-custom-btn="${b.id}" data-ui-fx="${b.effect || ""}">${b.label}</button>`)
    .join("");
  bar.querySelectorAll("[data-custom-btn]").forEach((btn) => {
    btn.onclick = () => {
      const item = matches.find((m) => m.id === btn.dataset.customBtn);
      if (!item) return;
      if (item.action === "open_url" && item.payload) {
        window.open(item.payload, "_blank", "noopener");
      } else if (item.action === "go_screen" && item.payload && typeof onNavigate === "function") {
        onNavigate(item.payload);
      } else if (typeof onNavigate === "function" && item.action === "toast") {
        onNavigate("__toast__:" + (item.payload || item.label));
      }
    };
  });
}
