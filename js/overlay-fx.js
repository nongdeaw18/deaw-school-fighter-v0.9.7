// 10-category, 50-effect Overlay / Pop-up / Bubble / Banner / Toast engine.
// Supports Front & Back layers, Display toggle, up to 4 sub-windows with toggles,
// per-window transparency & opacity sliders, speed (0.25x-3.0x), and Canvas FX.

export const OVERLAY_EFFECT_GROUPS = [
  {
    id: "fade_zoom",
    label: "หมวด 1: จาง & ซูม (Fade & Zoom)",
    items: [
      ["fade", "1. Fade In / Fade Out (จางเข้า-ออก)"],
      ["zoom_in", "2. Zoom In (ขยายเข้า)"],
      ["zoom_out", "3. Zoom Out (พุ่งจากใหญ่แล้วย่อเข้า)"],
      ["zoom_punch", "4. Zoom Punch (ซูมกระแทกแล้วดีดกลับ)"],
      ["blur_in", "5. Blur Focus (เบลอแล้วค่อยๆ คมชัด)"],
    ],
  },
  {
    id: "slide_cut",
    label: "หมวด 2: เลื่อน & พุ่ง (Slide & Cut-in)",
    items: [
      ["slide_left", "6. Slide Left (เลื่อนมาจากซ้าย)"],
      ["slide_right", "7. Slide Right (เลื่อนมาจากขวา)"],
      ["slide_top", "8. Slide Top (เลื่อนลงจากบน)"],
      ["slide_bottom", "9. Slide Bottom (เลื่อนขึ้นจากล่าง)"],
      ["diagonal_cut", "10. Diagonal Cut-in (พุ่งเฉียงแนวอนิเมะ)"],
    ],
  },
  {
    id: "bounce_impact",
    label: "หมวด 3: เด้ง, สั่น & แรงกระแทก (Bounce & Impact)",
    items: [
      ["pop_bounce", "11. Pop Bounce (เด้งสปริงแบบการ์ตูน)"],
      ["elastic_drop", "12. Elastic Drop (หล่นลงมาแล้วเด้งยืดหยุ่น)"],
      ["shake_hard", "13. Shake Hard (สั่นสะเทือนแรง)"],
      ["jello", "14. Jello Wobble (ดึ๋งยืดหดเหมือนเยลลี่)"],
      ["slam_impact", "15. Slam Impact (กระแทกลงจอพร้อมแรงสั่น)"],
    ],
  },
  {
    id: "spin_3d",
    label: "หมวด 4: หมุน & พลิก 3 มิติ (Spin & 3D Flip)",
    items: [
      ["spin_in", "16. Spin In (หมุนควงเข้ามา)"],
      ["spin_zoom", "17. Spin & Zoom (หมุนพร้อมขยายเข้า)"],
      ["flip_x", "18. 3D Flip X (พลิกแผ่นป้ายซ้าย-ขวา)"],
      ["flip_y", "19. 3D Flip Y (พลิกแผ่นป้ายบน-ล่าง)"],
      ["swing", "20. Swing (แกว่งเหมือนป้ายแขวน)"],
    ],
  },
  {
    id: "glow_aura",
    label: "หมวด 5: แสง, ลอย & ออร่า (Glow & Aura)",
    items: [
      ["flash_pulse", "21. Flash & Pulse (วาบสว่างแล้วเต้นเป็นจังหวะ)"],
      ["heartbeat", "22. Heartbeat (เต้นตุบๆ 2 จังหวะ)"],
      ["float_hover", "23. Float Hover (ลอยขึ้น-ลงนุ่มนวล)"],
      ["rainbow_glow", "24. Rainbow Glow (ขอบเรืองแสงไล่สีรุ้ง)"],
      ["spotlight", "25. Spotlight (สปอตไลต์ส่องสว่างตรงกลาง)"],
    ],
  },
  {
    id: "shatter_disperse",
    label: "หมวด 6: แตกออก & สลาย (Shatter & Disperse)",
    items: [
      ["shatter_glass", "26. Shatter Glass (แตกเป็นเสี่ยงๆ กระจายออก)"],
      ["particle_burst", "27. Particle Burst (แตกเป็นละอองอนุภาค)"],
      ["pixel_dissolve", "28. Pixel Dissolve (สลายเป็นเม็ดพิกเซล)"],
      ["tear_split", "29. Tear Split (ฉีกแยกออกซ้าย-ขวา)"],
      ["smoke_vanish", "30. Smoke Vanish (สลายกลายเป็นควันจางหาย)"],
    ],
  },
  {
    id: "energy_digital",
    label: "หมวด 7: พลังงาน & ดิจิทัล (Energy & Glitch)",
    items: [
      ["glitch", "31. Glitch Flicker (กะพริบสั่นแบบดิจิทัล)"],
      ["electric_shock", "32. Electric Shock (ช็อตกระแสไฟฟ้าแปร๊บ)"],
      ["hologram_scan", "33. Hologram Scan (เส้นสแกนโฮโลแกรม)"],
      ["shockwave_ring", "34. Shockwave Ring (คลื่นวงแหวนกระแทกออก)"],
      ["neon_flicker", "35. Neon Flicker (ไฟนีออนติดๆ ดับๆ)"],
    ],
  },
  {
    id: "elemental_nature",
    label: "หมวด 8: ธรรมชาติ & ธาตุ (Elemental & Nature)",
    items: [
      ["fire_blaze", "36. Fire Blaze (ลุกไหม้เปลวไฟรอบกรอบ)"],
      ["ice_freeze", "37. Ice Freeze (จับตัวเป็นน้ำแข็งแล้วแตก)"],
      ["wind_gust", "38. Wind Gust (ลมพัดปลิวเฉียงออกข้าง)"],
      ["water_splash", "39. Water Splash (หยดน้ำกระเซ็นรอบกรอบ)"],
      ["leaf_drift", "40. Leaf / Petal Drift (กลีบ/ใบไม้ปลิวลอย)"],
    ],
  },
  {
    id: "comic_anime",
    label: "หมวด 9: ฉากการ์ตูน & อนิเมะ (Comic & Anime)",
    items: [
      ["speedlines", "41. Speedlines (เส้นความเร็วพุ่งรอบขอบ)"],
      ["comic_pop", "42. Comic Pop (กรอบการ์ตูนเด้งพร้อมจุดไฮไลต์)"],
      ["starry_sparkle", "43. Starry Sparkle (ดาววิ้งประกายรอบหน้าต่าง)"],
      ["skew_dash", "44. Skew Dash (เอียงตัวพุ่งความเร็วสูง)"],
      ["split_curtain", "45. Split Curtain (เปิดม่านแยกจากตรงกลาง)"],
    ],
  },
  {
    id: "text_callout",
    label: "หมวด 10: ตัวอักษร & ข้อความพิเศษ (Text & Callout)",
    items: [
      ["typewriter", "46. Typewriter (ข้อความพิมพ์ขึ้นทีละตัว)"],
      ["word_bounce", "47. Word Bounce (ข้อความเด้งขึ้นทีละคำ)"],
      ["wave_text", "48. Wave Text (ข้อความขยับเป็นคลื่น)"],
      ["stamp_slam", "49. Stamp Slam (ตราประทับกระแทกลงบนหน้าต่าง)"],
      ["marquee_banner", "50. Marquee Banner (แถบข้อความวิ่งพาดผ่าน)"],
    ],
  },
];

export const OVERLAY_EFFECTS = Object.fromEntries(
  OVERLAY_EFFECT_GROUPS.flatMap((g) => g.items),
);

export const OVERLAY_MODES = {
  overlay: "Overlay (ภาพซ้อน/Cut-in)",
  popup: "Pop-up (หน้าต่างเด้งกลางจอ)",
  bubble: "Bubble (กล่องคำพูด/ฟองลอย)",
  banner: "Banner (แถบสไลด์พาดจอ)",
  toast: "Mini Toast (ป้ายแจ้งเตือนมุมจอ)",
};

export const OVERLAY_SHAPES = {
  rounded: "สี่เหลี่ยมขอบมน",
  circle: "วงกลม / วงรี",
  cutin: "เฉียง Cut-in (แนวอนิเมะ)",
  hex: "หกเหลี่ยม / ป้ายแท็ก",
  bubble: "กล่องคำพูด (Speech Bubble)",
  none: "โปร่งใสไร้กรอบ (ตามรูป)",
};

export const OVERLAY_TRIGGERS = {
  skill: "⚡ ตอนกดใช้สกิล / ผู้พิทักษ์",
  attack: "👊 ตอนกดโจมตี",
  hit: "💥 ตอนโจมตีโดนเป้าหมาย",
  walk: "🚶 ตอนเดิน",
  run: "🏃 ตอนวิ่ง",
  jump: "⬆️ ตอนกดกระโดด",
  hurt: "🩸 ตอนโดนโจมตี / โดนสกิล",
  throw: "🪑 ตอนโยนสิ่งของ",
  wave_start: "🚩 ตอนเริ่ม Wave ใหม่",
  boss_spawn: "👹 ตอนบอสเข้าฉาก",
  manual: "🎛️ กดทดสอบเอง / เรียกด้วยมือ",
};

export function createOverlayTemplate() {
  return {
    id: "overlay_" + Date.now().toString(36),
    name: "หน้าซ้อนใหม่",
    enabled: true,
    mode: "overlay",
    layerPosition: "front",
    trigger: "skill",
    effect: "diagonal_cut",
    shape: "cutin",
    position: "center",
    speed: 1,
    duration: 1.8,
    showDisplay: true,
    displayImage: "",
    transparent: false,
    opacity: 0.92,
    bgColor: "#1e1b4b",
    borderColor: "#f59e0b",
    title: "ปลดปล่อยพลัง!",
    text: "",
    windows: [
      {
        enabled: true,
        title: "หน้าต่าง 1",
        text: "พร้อมลุย!",
        shape: "rounded",
        transparent: false,
        opacity: 0.9,
        bgColor: "#0f172a",
        borderColor: "#38bdf8",
      },
    ],
  };
}

const imgCache = new Map();
function getOverlayImg(src) {
  if (!src) return null;
  if (!imgCache.has(src)) {
    const im = new Image();
    im.crossOrigin = "anonymous";
    im.src = src;
    imgCache.set(src, im);
  }
  const im = imgCache.get(src);
  return im.complete && im.naturalWidth > 0 ? im : null;
}

function easeOutBack(t) {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

// Compute transform & alpha for any of the 50 effects at normalized progress p (0..1)
function computeFxState(effect, p, tSec, speed) {
  const spd = Math.max(0.25, Math.min(3, Number(speed || 1)));
  const enter = Math.min(1, p * 3.5 * spd);
  const exit = p > 0.78 ? Math.max(0, 1 - (p - 0.78) / 0.22) : 1;
  let alpha = Math.min(enter, exit);
  let tx = 0, ty = 0, sx = 1, sy = 1, rot = 0, skewX = 0, blur = 0;

  switch (effect) {
    case "fade":
      break;
    case "zoom_in":
      sx = sy = 0.25 + 0.75 * easeOutBack(enter);
      break;
    case "zoom_out":
      sx = sy = 1.65 - 0.65 * enter;
      break;
    case "zoom_punch":
      sx = sy = enter < 0.6 ? 0.3 + enter * 1.4 : 1.14 - (enter - 0.6) * 0.35;
      break;
    case "blur_in":
      blur = (1 - enter) * 8;
      break;
    case "slide_left":
      tx = -(1 - enter) * 240;
      break;
    case "slide_right":
      tx = (1 - enter) * 240;
      break;
    case "slide_top":
      ty = -(1 - enter) * 160;
      break;
    case "slide_bottom":
      ty = (1 - enter) * 160;
      break;
    case "diagonal_cut":
      tx = -(1 - enter) * 260;
      ty = -(1 - enter) * 70;
      skewX = -12;
      break;
    case "pop_bounce":
      sx = sy = easeOutBack(enter);
      break;
    case "elastic_drop":
      ty = -(1 - enter) * 140;
      sy = 0.8 + 0.2 * Math.abs(Math.sin(enter * Math.PI * 2));
      break;
    case "shake_hard":
      tx = Math.sin(tSec * 55 * spd) * 10 * (1 - p * 0.5);
      ty = Math.cos(tSec * 48 * spd) * 6 * (1 - p * 0.5);
      break;
    case "jello":
      sx = 1 + Math.sin(tSec * 18 * spd) * 0.12 * (1 - p);
      sy = 1 - Math.sin(tSec * 18 * spd) * 0.12 * (1 - p);
      break;
    case "slam_impact":
      sx = sy = enter < 0.5 ? 2.1 - enter * 2.2 : 1;
      if (p > 0.15 && p < 0.4) tx = Math.sin(tSec * 60) * 9;
      break;
    case "spin_in":
      rot = (1 - enter) * -360;
      sx = sy = enter;
      break;
    case "spin_zoom":
      rot = (1 - enter) * 540;
      sx = sy = 0.2 + 0.8 * enter;
      break;
    case "flip_x":
      sx = Math.cos((1 - enter) * Math.PI * 0.5);
      break;
    case "flip_y":
      sy = Math.cos((1 - enter) * Math.PI * 0.5);
      break;
    case "swing":
      rot = Math.sin(tSec * 10 * spd) * 10 * (1 - p * 0.6);
      break;
    case "flash_pulse":
      sx = sy = 1 + Math.sin(tSec * 14 * spd) * 0.06;
      break;
    case "heartbeat":
      sx = sy = 1 + Math.max(0, Math.sin(tSec * 10 * spd)) * 0.12;
      break;
    case "float_hover":
      ty = Math.sin(tSec * 5 * spd) * 10;
      break;
    case "glitch":
      if (Math.sin(tSec * 70) > 0.65) {
        tx = (Math.random() - 0.5) * 16;
        skewX = (Math.random() - 0.5) * 14;
      }
      break;
    case "electric_shock":
      tx = (Math.random() - 0.5) * 9;
      ty = (Math.random() - 0.5) * 9;
      break;
    case "wind_gust":
      tx = p > 0.7 ? (p - 0.7) * 500 : -(1 - enter) * 120;
      skewX = -8;
      break;
    case "skew_dash":
      tx = -(1 - enter) * 200;
      skewX = (1 - enter) * -22;
      break;
    case "shatter_glass":
    case "particle_burst":
    case "pixel_dissolve":
    case "tear_split":
    case "smoke_vanish":
      if (p > 0.72) {
        sx = sy = 1 + (p - 0.72) * 0.8;
        alpha = Math.max(0, 1 - (p - 0.72) / 0.28);
      }
      break;
    default:
      sx = sy = 0.85 + 0.15 * enter;
      break;
  }
  return { alpha, tx, ty, sx, sy, rot, skewX, blur, enter, exit };
}

function drawCanvasParticles(ctx, w, h, ov, p, tSec) {
  const eff = ov.effect;
  ctx.save();
  if (["shatter_glass", "particle_burst", "pixel_dissolve", "starry_sparkle", "water_splash", "leaf_drift", "fire_blaze", "ice_freeze"].includes(eff)) {
    const count = 24;
    const burst = p > 0.65 ? (p - 0.65) * 3 : p * 0.7;
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2 + tSec * 0.4;
      const dist = (30 + (i % 5) * 24) * burst;
      const px = w / 2 + Math.cos(ang) * dist;
      const py = h / 2 + Math.sin(ang) * dist;
      ctx.globalAlpha = Math.max(0, 1 - p) * 0.85;
      ctx.fillStyle = eff === "fire_blaze" ? "#fb923c" : eff === "ice_freeze" || eff === "water_splash" ? "#38bdf8" : eff === "leaf_drift" ? "#4ade80" : eff === "starry_sparkle" ? "#fde047" : "#f8fafc";
      const sz = eff === "pixel_dissolve" ? 6 : 4 + (i % 3) * 2;
      if (eff === "shatter_glass") {
        ctx.beginPath();
        ctx.moveTo(px, py - sz);
        ctx.lineTo(px + sz, py + sz);
        ctx.lineTo(px - sz, py + sz * 0.5);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
    }
  } else if (eff === "speedlines") {
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const y = ((i * 37 + tSec * 400) % h);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w * 0.28, y);
      ctx.moveTo(w * 0.72, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  } else if (eff === "shockwave_ring" || eff === "spotlight") {
    ctx.strokeStyle = "rgba(250,204,21," + Math.max(0, 0.75 * (1 - p)) + ")";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 30 + p * Math.min(w, h) * 0.45, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

function shapeCss(shape) {
  switch (shape) {
    case "circle": return "border-radius:999px;";
    case "cutin": return "clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);";
    case "hex": return "clip-path:polygon(10% 0,90% 0,100% 50%,90% 100%,10% 100%,0 50%);";
    case "bubble": return "border-radius:20px;position:relative;";
    case "none": return "border:none;background:transparent;box-shadow:none;";
    default: return "border-radius:14px;";
  }
}

export function renderOverlayDom(container, activeList, nowMs) {
  if (!container) return;
  const frontItems = activeList.filter((item) => item.ov.layerPosition !== "back");
  if (!frontItems.length) {
    container.innerHTML = "";
    return;
  }
  container.innerHTML = frontItems
    .map((item) => {
      const ov = item.ov;
      const dur = Math.max(0.4, Number(ov.duration || 1.8));
      const p = Math.min(1, (nowMs - item.startMs) / (dur * 1000));
      const st = computeFxState(ov.effect, p, nowMs / 1000, ov.speed);
      const baseOp = ov.transparent ? 0 : Number(ov.opacity ?? 0.92);
      const posCss =
        ov.position === "top"
          ? "top:6%;left:50%;transform:translate(-50%,0)"
          : ov.position === "bottom"
            ? "bottom:8%;left:50%;transform:translate(-50%,0)"
            : ov.position === "left"
              ? "top:50%;left:6%;transform:translate(0,-50%)"
              : ov.position === "right"
                ? "top:50%;right:6%;transform:translate(0,-50%)"
                : "top:50%;left:50%;transform:translate(-50%,-50%)";
      const fxTransform = `translate(${st.tx}px,${st.ty}px) scale(${st.sx},${st.sy}) rotate(${st.rot}deg) skewX(${st.skewX}deg)`;
      const wins = (ov.windows || []).slice(0, 4).filter((w) => w && w.enabled !== false);
      const titleTxt = ov.effect === "typewriter"
        ? String(ov.title || "").slice(0, Math.max(1, Math.floor((ov.title || "").length * Math.min(1, p * 2.2))))
        : ov.title || "";
      const displayHtml =
        ov.showDisplay !== false && ov.displayImage
          ? `<img src="${ov.displayImage}" alt="" style="max-width:220px;max-height:140px;object-fit:contain;display:block;margin:0 auto 6px;opacity:${ov.transparent ? Number(ov.opacity ?? 0.92) : 1};">`
          : "";
      const windowsHtml = wins.length
        ? `<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:6px;">` +
          wins
            .map((w) => {
              const wAlpha = w.transparent ? 0 : Number(w.opacity ?? 0.9);
              const bg = w.transparent ? "transparent" : (w.bgColor || "#0f172a");
              return `<div style="padding:6px 10px;min-width:90px;background:${bg};opacity:${w.transparent ? 1 : wAlpha};border:2px solid ${w.transparent ? "transparent" : (w.borderColor || "#38bdf8")};${shapeCss(w.shape)}color:#f8fafc;font-size:12px;text-align:center;">${w.title ? `<b style="display:block;">${w.title}</b>` : ""}${w.text ? `<span>${w.text}</span>` : ""}</div>`;
            })
            .join("") +
          `</div>`
        : "";
      const cardBg = ov.transparent ? "transparent" : (ov.bgColor || "#1e1b4b");
      const cardBorder = ov.transparent || ov.shape === "none" ? "none" : `2px solid ${ov.borderColor || "#f59e0b"}`;
      return `<div class="dsf-ov-wrap" style="position:absolute;${posCss};opacity:${st.alpha};filter:blur(${st.blur}px);pointer-events:none;z-index:20;">
        <div style="transform:${fxTransform};padding:12px 18px;min-width:200px;max-width:480px;background:${cardBg};opacity:${ov.transparent ? 1 : baseOp};border:${cardBorder};${shapeCss(ov.shape)}color:#fffbeb;text-align:center;box-shadow:${ov.transparent ? "none" : "0 12px 30px rgba(0,0,0,.55)"};">
          ${displayHtml}
          ${titleTxt ? `<div style="font-weight:900;font-size:16px;text-shadow:0 2px 6px #000;">${titleTxt}</div>` : ""}
          ${ov.text ? `<div style="font-size:13px;opacity:.92;">${ov.text}</div>` : ""}
          ${windowsHtml}
        </div>
      </div>`;
    })
    .join("");
}

export function drawBackOverlays(ctx, activeList, nowMs, canvasW = 1280, canvasH = 720) {
  if (!ctx || !activeList?.length) return;
  const backItems = activeList.filter((item) => item.ov.layerPosition === "back");
  for (const item of backItems) {
    const ov = item.ov;
    const dur = Math.max(0.4, Number(ov.duration || 1.8));
    const p = Math.min(1, (nowMs - item.startMs) / (dur * 1000));
    const st = computeFxState(ov.effect, p, nowMs / 1000, ov.speed);
    ctx.save();
    ctx.globalAlpha = st.alpha * (ov.transparent ? 0.9 : Number(ov.opacity ?? 0.92));
    ctx.translate(canvasW / 2 + st.tx, canvasH / 2 + st.ty);
    ctx.rotate((st.rot * Math.PI) / 180);
    ctx.scale(st.sx, st.sy);
    if (!ov.transparent && ov.shape !== "none") {
      ctx.fillStyle = ov.bgColor || "#1e1b4b";
      ctx.strokeStyle = ov.borderColor || "#f59e0b";
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (ov.shape === "circle") ctx.arc(0, 0, 150, 0, Math.PI * 2);
      else ctx.roundRect(-210, -110, 420, 220, 16);
      ctx.fill();
      ctx.stroke();
    }
    if (ov.showDisplay !== false && ov.displayImage) {
      const im = getOverlayImg(ov.displayImage);
      if (im) ctx.drawImage(im, -130, -110, 260, 220);
    }
    drawCanvasParticles(ctx, 420, 220, ov, p, nowMs / 1000);
    ctx.restore();
  }
}
