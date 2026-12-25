/**
 * Deaw School Fighter — Object Studio (v0.9.14)
 * 3-Column Workflow:
 *  Col 1 (left nav): 8 categories under Object
 *  Col 2: Search + Filter + Template Gallery + Clone/Delete Cards
 *  Col 3: Live Preview (Top, Foot Anchor, WebP Auto-Compress) + Preset Picker (Keep Image!) +
 *         Click/Drag Sprite Sheet Picker + Auto-Triggers + Stage Studio + Overlay Studio
 * NO duplicate pose upload fields! NO passive slots cluttering Object Studio!
 */
import {
  BASE_POSES,
  OBJECT_TEMPLATES,
  STAGE_GENRE_TEMPLATES,
  WEATHER_PRESETS,
  cloneObj,
  ensureStudioData,
  captureScrollState,
  restoreScrollState,
  isPanelCollapsed,
  collapseBtnHtml,
  bindCollapseButtons,
} from "./studio-presets.js";

export const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const OBJECT_CATS = [
  { key: "looks", label: "ตัวละคร", icon: "🧑" },
  { key: "stands", label: "ผู้พิทักษ์", icon: "🎓" },
  { key: "items", label: "ไอเทม", icon: "🎒" },
  { key: "spriteSheets", label: "เอฟเฟกต์", icon: "✨" },
  { key: "monsters", label: "มอนสเตอร์", icon: "👾" },
  { key: "stages", label: "ด่าน", icon: "🏫" },
  { key: "events", label: "อีเวนต์/กับดัก", icon: "💣" },
  { key: "overlays", label: "ป้าย/หน้าซ้อน", icon: "💬" },
];

export async function compressImageIfEnabled(file, useWebP, store) {
  if (!file) return "";
  // Preserve animated GIFs verbatim so frames never flatten!
  if (!useWebP || file.type === "image/gif" || file.type === "image/svg+xml" || !file.type.startsWith("image/")) {
    return store.uploadFile(file, "asset");
  }
  try {
    const bmp = await createImageBitmap(file);
    const maxDim = 1600;
    const sc = Math.min(1, maxDim / Math.max(bmp.width, bmp.height));
    const cv = document.createElement("canvas");
    cv.width = Math.max(1, Math.round(bmp.width * sc));
    cv.height = Math.max(1, Math.round(bmp.height * sc));
    cv.getContext("2d").drawImage(bmp, 0, 0, cv.width, cv.height);
    bmp.close();
    const blob = await new Promise((res) => cv.toBlob(res, "image/webp", 0.86));
    if (blob && blob.size < file.size) {
      const wf = new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
      return store.uploadFile(wf, "asset");
    }
  } catch {}
  return store.uploadFile(file, "asset");
}


function detectSpriteGridAuto(im, bgMode = "alpha") {
  const w = im?.naturalWidth || im?.width || 0;
  const h = im?.naturalHeight || im?.height || 0;
  if (!w || !h) return { rows: 1, cols: 1 };
  const maxSample = 512;
  const sc = Math.min(1, maxSample / Math.max(w, h));
  const sw = Math.max(1, Math.round(w * sc));
  const sh = Math.max(1, Math.round(h * sc));
  const cv = document.createElement("canvas");
  cv.width = sw;
  cv.height = sh;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(im, 0, 0, sw, sh);
  let d;
  try {
    d = ctx.getImageData(0, 0, sw, sh).data;
  } catch {
    return { rows: 1, cols: 1 };
  }
  const isBg = (idx) => {
    const r = d[idx], g = d[idx + 1], b = d[idx + 2], a = d[idx + 3];
    if (bgMode === "black") return r < 24 && g < 24 && b < 24;
    if (bgMode === "white") return a < 16 || (r > 235 && g > 235 && b > 235);
    if (a < 20) return true;
    // Also check if corners are opaque white (common for uploaded sheets before bgMode switch)
    return r > 240 && g > 240 && b > 240;
  };
  const countRuns = (len, crossLen, getIdx) => {
    const active = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      let fg = 0;
      for (let j = 0; j < crossLen; j++) {
        if (!isBg(getIdx(i, j))) fg++;
      }
      if (fg > Math.max(1, crossLen * 0.015)) active[i] = 1;
    }
    let runs = 0, inRun = false, runLen = 0;
    const minRun = Math.max(3, Math.floor(len * 0.025));
    for (let i = 0; i < len; i++) {
      if (active[i]) {
        if (!inRun) { inRun = true; runLen = 1; }
        else runLen++;
      } else if (inRun) {
        if (runLen >= minRun) runs++;
        inRun = false;
      }
    }
    if (inRun && runLen >= minRun) runs++;
    return Math.max(1, Math.min(16, runs));
  };
  const cols = countRuns(sw, sh, (x, y) => (y * sw + x) * 4);
  const rows = countRuns(sh, sw, (y, x) => (y * sw + x) * 4);
  return { rows, cols };
}

function getWhiteKeyedCanvas(im) {
  const cv = document.createElement("canvas");
  cv.width = im.naturalWidth || im.width;
  cv.height = im.naturalHeight || im.height;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(im, 0, 0);
  try {
    const d = ctx.getImageData(0, 0, cv.width, cv.height);
    const a = d.data;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i] > 235 && a[i + 1] > 235 && a[i + 2] > 235) a[i + 3] = 0;
    }
    ctx.putImageData(d, 0, 0);
  } catch {}
  return cv;
}

const keyedCache = new Map();


function getGridCuts(item, W, H) {
  const cols = Math.max(1, Math.round(Number(item?.cols || 1)));
  const rows = Math.max(1, Math.round(Number(item?.rows || 1)));
  const pad = item?.gridPad || {};
  const pL = Math.max(0, Math.min(W - cols, Math.round(Number(pad.left || 0))));
  const pR = Math.max(0, Math.min(W - cols - pL, Math.round(Number(pad.right || 0))));
  const pT = Math.max(0, Math.min(H - rows, Math.round(Number(pad.top || 0))));
  const pB = Math.max(0, Math.min(H - rows - pT, Math.round(Number(pad.bottom || 0))));

  const validCuts = (arr, n, maxV) =>
    Array.isArray(arr) &&
    arr.length === n + 1 &&
    arr.every((v, i) => Number.isFinite(v) && v >= 0 && v <= maxV && (i === 0 || v > arr[i - 1]));

  const xCuts = validCuts(item?.xCuts, cols, W)
    ? item.xCuts.map((v) => Math.round(v))
    : Array.from({ length: cols + 1 }, (_, i) => Math.round(pL + (i * (W - pL - pR)) / cols));

  const yCuts = validCuts(item?.yCuts, rows, H)
    ? item.yCuts.map((v) => Math.round(v))
    : Array.from({ length: rows + 1 }, (_, i) => Math.round(pT + (i * (H - pT - pB)) / rows));

  return { xCuts, yCuts, cols, rows };
}

function getCellRect(item, im, fc, fr) {
  const W = im.naturalWidth || im.width || 1;
  const H = im.naturalHeight || im.height || 1;
  const { xCuts, yCuts, cols, rows } = getGridCuts(item, W, H);
  const c = Math.max(0, Math.min(cols - 1, Number(fc) || 0));
  const r = Math.max(0, Math.min(rows - 1, Number(fr) || 0));
  const sx = xCuts[c];
  const sy = yCuts[r];
  const sw = Math.max(1, xCuts[c + 1] - sx);
  const sh = Math.max(1, yCuts[r + 1] - sy);
  return { sx, sy, sw, sh, xCuts, yCuts };
}

function autoSnapGridCuts(im, item) {
  const W = im?.naturalWidth || im?.width || 0;
  const H = im?.naturalHeight || im?.height || 0;
  if (!W || !H) return null;
  const cols = Math.max(1, Math.round(Number(item?.cols || 1)));
  const rows = Math.max(1, Math.round(Number(item?.rows || 1)));
  const bgMode = item?.bgMode || "alpha";
  const pad = item?.gridPad || {};
  const pL = Math.max(0, Math.min(W - cols, Math.round(Number(pad.left || 0))));
  const pR = Math.max(0, Math.min(W - cols - pL, Math.round(Number(pad.right || 0))));
  const pT = Math.max(0, Math.min(H - rows, Math.round(Number(pad.top || 0))));
  const pB = Math.max(0, Math.min(H - rows - pT, Math.round(Number(pad.bottom || 0))));

  const maxSample = 1024;
  const sc = Math.min(1, maxSample / Math.max(W, H));
  const sw = Math.max(1, Math.round(W * sc));
  const sh = Math.max(1, Math.round(H * sc));
  const cv = document.createElement("canvas");
  cv.width = sw;
  cv.height = sh;
  const ctx = cv.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(im, 0, 0, sw, sh);
  let d;
  try {
    d = ctx.getImageData(0, 0, sw, sh).data;
  } catch {
    return null;
  }

  const isBg = (idx) => {
    const r = d[idx], g = d[idx + 1], b = d[idx + 2], a = d[idx + 3];
    if (bgMode === "black") return r < 24 && g < 24 && b < 24;
    if (bgMode === "white") return a < 16 || (r > 235 && g > 235 && b > 235);
    return a < 20;
  };

  const snapAxis = (origLen, sampLen, n, startOrig, endOrig, densityFn) => {
    const dens = new Float32Array(sampLen);
    for (let i = 0; i < sampLen; i++) dens[i] = densityFn(i);
    const cuts = [startOrig];
    const span = Math.max(n, endOrig - startOrig);
    const step = span / n;
    for (let k = 1; k < n; k++) {
      const idealOrig = startOrig + k * step;
      const idealS = Math.round(idealOrig * sc);
      const radiusS = Math.max(2, Math.round(step * 0.36 * sc));
      const lo = Math.max(Math.round((cuts[k - 1] + 2) * sc), idealS - radiusS);
      const hi = Math.min(Math.round((endOrig - (n - k) * 2) * sc), idealS + radiusS);
      let bestS = idealS;
      if (hi >= lo) {
        let minD = Infinity;
        for (let i = lo; i <= hi; i++) if (dens[i] < minD) minD = dens[i];
        const thresh = minD + 0.005;
        // Find contiguous low-density runs and pick the midpoint closest to idealS
        let bestDist = Infinity;
        let runStart = -1;
        for (let i = lo; i <= hi + 1; i++) {
          const low = i <= hi && dens[i] <= thresh;
          if (low && runStart < 0) runStart = i;
          else if (!low && runStart >= 0) {
            const mid = (runStart + i - 1) / 2;
            const dist = Math.abs(mid - idealS);
            if (dist < bestDist) {
              bestDist = dist;
              bestS = Math.round(mid);
            }
            runStart = -1;
          }
        }
      }
      const nextOrig = Math.max(cuts[k - 1] + 2, Math.min(endOrig - (n - k) * 2, Math.round(bestS / sc)));
      cuts.push(nextOrig);
    }
    cuts.push(endOrig);
    return cuts;
  };

  const xCuts = snapAxis(W, sw, cols, pL, W - pR, (x) => {
    let fg = 0;
    for (let y = 0; y < sh; y++) if (!isBg((y * sw + x) * 4)) fg++;
    return fg / sh;
  });
  const yCuts = snapAxis(H, sh, rows, pT, H - pB, (y) => {
    let fg = 0;
    for (let x = 0; x < sw; x++) if (!isBg((y * sw + x) * 4)) fg++;
    return fg / sw;
  });
  return { xCuts, yCuts };
}

function remapCutsToPad(cuts, n, oldMax, newStart, newEnd) {
  const span = Math.max(n, newEnd - newStart);
  if (!Array.isArray(cuts) || cuts.length !== n + 1) {
    return Array.from({ length: n + 1 }, (_, i) => Math.round(newStart + (i * span) / n));
  }
  const o0 = cuts[0], o1 = cuts[n];
  const oSpan = Math.max(1, o1 - o0);
  const out = [newStart];
  for (let i = 1; i < n; i++) {
    const ratio = (cuts[i] - o0) / oSpan;
    const v = Math.round(newStart + ratio * span);
    out.push(Math.max(out[i - 1] + 2, Math.min(newEnd - (n - i) * 2, v)));
  }
  out.push(newEnd);
  return out;
}

const frameBoxCache = new Map();
function getFrameContentBox(im, srcKey, sx, sy, sw, sh, bgMode = "alpha") {
  const key = `${String(srcKey).slice(0, 60)}|${Math.round(sx)},${Math.round(sy)},${Math.round(sw)},${Math.round(sh)}|${bgMode}`;
  if (frameBoxCache.has(key)) return frameBoxCache.get(key);
  const fallback = { cx: sw / 2, bottomY: sh, bw: sw, bh: sh };
  try {
    const sampleMax = 128;
    const sc = Math.min(1, sampleMax / Math.max(sw, sh, 1));
    const cw = Math.max(1, Math.round(sw * sc));
    const ch = Math.max(1, Math.round(sh * sc));
    const cv = document.createElement("canvas");
    cv.width = cw;
    cv.height = ch;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(im, sx, sy, sw, sh, 0, 0, cw, ch);
    const d = ctx.getImageData(0, 0, cw, ch).data;
    let minX = cw, maxX = -1, minY = ch, maxY = -1;
    for (let y = 0; y < ch; y++) {
      for (let x = 0; x < cw; x++) {
        const i = (y * cw + x) * 4;
        const r = d[i], g = d[i + 1], b = d[i + 2], a = d[i + 3];
        let isBg = false;
        if (bgMode === "black") isBg = r < 24 && g < 24 && b < 24;
        else if (bgMode === "white") isBg = a < 16 || (r > 235 && g > 235 && b > 235);
        else isBg = a < 20;
        if (!isBg) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    const res = maxX >= minX && maxY >= minY
      ? {
          cx: ((minX + maxX + 1) / 2) / sc,
          bottomY: (maxY + 1) / sc,
          bw: (maxX - minX + 1) / sc,
          bh: (maxY - minY + 1) / sc,
        }
      : fallback;
    if (frameBoxCache.size > 400) frameBoxCache.clear();
    frameBoxCache.set(key, res);
    return res;
  } catch {
    return fallback;
  }
}


function extractFrameCanvas(im, srcKey, sx, sy, sw, sh, bgMode = "alpha", autoCenter = true) {
  const cv = document.createElement("canvas");
  const w = Math.max(1, Math.round(sw));
  const h = Math.max(1, Math.round(sh));
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext("2d");
  drawKeyedFrame(ctx, im, srcKey, sx, sy, sw, sh, 0, 0, w, h, bgMode);
  if (!autoCenter) {
    return { dataUrl: cv.toDataURL("image/png"), w, h, cx: w / 2, bottomY: h };
  }
  const box = getFrameContentBox(im, srcKey, sx, sy, sw, sh, bgMode);
  // Crop tight around content so packing creates clean uniform centered cells
  const bw = Math.max(1, Math.ceil(box.bw));
  const bh = Math.max(1, Math.ceil(box.bh));
  const left = Math.max(0, Math.floor(box.cx - bw / 2));
  const top = Math.max(0, Math.floor(box.bottomY - bh));
  const cropW = Math.min(w - left, bw);
  const cropH = Math.min(h - top, bh);
  const out = document.createElement("canvas");
  out.width = Math.max(1, cropW);
  out.height = Math.max(1, cropH);
  out.getContext("2d").drawImage(cv, left, top, out.width, out.height, 0, 0, out.width, out.height);
  return { dataUrl: out.toDataURL("image/png"), w: out.width, h: out.height };
}

async function packTrayToSheet(trayFrames, colsPerRow = 8, padPx = 4) {
  if (!trayFrames.length) return null;
  const imgs = await Promise.all(
    trayFrames.map(
      (f) =>
        new Promise((res) => {
          const im = new Image();
          im.onload = () => res(im);
          im.onerror = () => res(null);
          im.src = f.dataUrl;
        })
    )
  );
  const valid = imgs.filter(Boolean);
  if (!valid.length) return null;
  const cols = Math.max(1, Math.min(16, Math.round(Number(colsPerRow || 8))));
  const actualCols = Math.min(cols, valid.length);
  const rows = Math.ceil(valid.length / actualCols);
  let maxW = 1, maxH = 1;
  for (const im of valid) {
    if (im.naturalWidth > maxW) maxW = im.naturalWidth;
    if (im.naturalHeight > maxH) maxH = im.naturalHeight;
  }
  const cellW = maxW + padPx * 2;
  const cellH = maxH + padPx * 2;
  const cv = document.createElement("canvas");
  cv.width = cellW * actualCols;
  cv.height = cellH * rows;
  const ctx = cv.getContext("2d");
  ctx.clearRect(0, 0, cv.width, cv.height);
  valid.forEach((im, idx) => {
    const c = idx % actualCols;
    const r = Math.floor(idx / actualCols);
    // Horizontally centered & bottom-aligned to feet inside each uniform cell
    const dx = Math.round(c * cellW + (cellW - im.naturalWidth) / 2);
    const dy = Math.round(r * cellH + cellH - padPx - im.naturalHeight);
    ctx.drawImage(im, dx, dy);
  });
  return {
    dataUrl: cv.toDataURL("image/png"),
    rows,
    cols: actualCols,
    cellW,
    cellH,
    count: valid.length,
  };
}

export function drawKeyedFrame(ctx, im, srcKey, sx, sy, sw, sh, dx, dy, dw, dh, bgMode = "alpha") {
  if (!im) return;
  if (bgMode === "black") {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
    ctx.restore();
    return;
  }
  if (bgMode === "white") {
    const ck = String(srcKey).slice(0, 80) + "_" + im.naturalWidth + "x" + im.naturalHeight;
    if (!keyedCache.has(ck)) {
      if (keyedCache.size > 30) keyedCache.clear();
      keyedCache.set(ck, getWhiteKeyedCanvas(im));
    }
    ctx.drawImage(keyedCache.get(ck), sx, sy, sw, sh, dx, dy, dw, dh);
    return;
  }
  ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
}

export function openTemplateGallery(catKey, data, onPick, onClose, onMutate) {
  const builtin = OBJECT_TEMPLATES[catKey] || [];
  const userTpls = (data.userTemplates || []).filter((t) => t.catKey === catKey);
  const all = [
    ...userTpls.map((t) => ({ ...t, isUser: true })),
    ...builtin.map((t) => ({ ...t, isUser: false })),
  ];
  const catLabel = OBJECT_CATS.find((c) => c.key === catKey)?.label || catKey;

  const backdrop = document.createElement("div");
  backdrop.className = "dsf-modal-backdrop";
  backdrop.innerHTML = `
    <div class="dsf-modal">
      <div class="dsf-modal-head">
        <b style="font-size:15px;color:#facc15;">✨ เลือกเทมเพลต / พรีเซ็ตหมวด "${esc(catLabel)}" — เลือกแล้วเปลี่ยนแค่รูป!</b>
        <button type="button" class="dsf-btn" id="tpl-close">✕ ปิด</button>
      </div>
      <div class="dsf-modal-body">
        ${all.length ? all.map((t, i) => `
          <div class="dsf-tpl-card" data-tpl-idx="${i}">
            <div class="dsf-row" style="justify-content:space-between;">
              <span style="font-size:24px;">${esc(t.icon || "✨")}</span>
              <div class="dsf-row" style="gap:3px;">
                <span class="dsf-badge ${t.isUser ? "dsf-badge-gold" : ""}">${t.isUser ? "⭐ ของฉัน" : "พรีเซ็ต"}</span>
                ${t.isUser ? `<button type="button" class="dsf-icon-btn" data-tpl-ren="${esc(t.id)}" title="เปลี่ยนชื่อ">✏️</button><button type="button" class="dsf-icon-btn" data-tpl-del="${esc(t.id)}" title="ลบเทมเพลต">🗑️</button>` : ""}
              </div>
            </div>
            <b>${esc(t.tplName || t.data?.name || "เทมเพลต")}</b>
            <small>${esc(t.desc || "คลิกเพื่อสร้างแล้วเปลี่ยนรูปภาพได้ทันที")}</small>
          </div>
        `).join("") : `<div style="color:#94a3b8;padding:24px;">ยังไม่มีเทมเพลตในหมวดนี้</div>`}
      </div>
    </div>
  `;
  document.body.appendChild(backdrop);
  const close = () => { backdrop.remove(); onClose?.(); };
  backdrop.querySelector("#tpl-close").onclick = close;
  backdrop.onclick = (ev) => { if (ev.target === backdrop) close(); };
  backdrop.querySelectorAll("[data-tpl-ren]").forEach((btn) => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      const target = (data.userTemplates || []).find((x) => x.id === btn.dataset.tplRen);
      if (!target) return;
      const nm = prompt("ตั้งชื่อเทมเพลตใหม่:", target.tplName || "");
      if (!nm?.trim()) return;
      const ds = prompt("คำอธิบาย / เอาไปทำอะไร:", target.desc || "");
      target.tplName = nm.trim();
      if (ds !== null) target.desc = ds.trim();
      onMutate?.("เปลี่ยนชื่อเทมเพลตแล้ว!");
      backdrop.remove();
      openTemplateGallery(catKey, data, onPick, onClose, onMutate);
    };
  });
  backdrop.querySelectorAll("[data-tpl-del]").forEach((btn) => {
    btn.onclick = (ev) => {
      ev.stopPropagation();
      if (!confirm("ลบเทมเพลตนี้?")) return;
      data.userTemplates = (data.userTemplates || []).filter((x) => x.id !== btn.dataset.tplDel);
      onMutate?.("ลบเทมเพลตแล้ว");
      backdrop.remove();
      openTemplateGallery(catKey, data, onPick, onClose, onMutate);
    };
  });
  backdrop.querySelectorAll("[data-tpl-idx]").forEach((card) => {
    card.onclick = (ev) => {
      if (ev.target.closest("[data-tpl-ren],[data-tpl-del]")) return;
      const picked = all[Number(card.dataset.tplIdx)];
      close();
      onPick?.(picked);
    };
  });
}

export function renderObjectStudio(container, ctxApi) {
  const {
    data,
    store,
    getImage,
    notify,
    saveWithUndo,
    getUseWebP,
    initialCat = "looks",
    onJumpBinding,
    onExportPack,
  } = ctxApi;
  ensureStudioData(data);

  let cat = initialCat;
  let search = "";
  let monsterFilter = "all"; // all | normal | mini | boss
  let classFilter = "all";   // all | archer | sword | mage | guardian
  let selectedRef = { coll: initialCat, id: "" };
  let activePoseId = "poseIdle";
  let previewPaused = false;
  let previewBg = "dark"; // dark | checker | light
  let showFxPreview = true;
  let autoCenterPreview = true;
  let keepImageOnPreset = true;
  let frameAppendMode = false;
  let gridEditMode = false;
  let frameTray = [];       // [{ id, dataUrl, w, h, label }]
  let trayColsPerRow = 8;
  let selectedGridPresetId = "";
  let showTplSaver = false;
  let rafId = 0;
  let dragStart = null;
  let dragging = false;

  const getMainSrc = (item, coll) => {
    if (!item) return "";
    if (coll === "stages") return item.background || (globalThis.DSF_MEDIA?.[item.theme] || "");
    if (coll === "spriteSheets") return item.image || "";
    if (coll === "overlays") return item.displayImage || "";
    return item.sprite || item.image || item.portrait || "";
  };

  const getMainSrcKey = (coll) =>
    coll === "stages" ? "background" : coll === "spriteSheets" ? "image" : coll === "overlays" ? "displayImage" : "sprite";

  function getUnifiedList() {
    let entries = [];
    if (cat === "monsters") {
      const mons = (data.monsters || []).map((x) => ({
        coll: "monsters",
        item: x,
        badge: x.miniBoss || x.isMiniBoss || x.tierLevel === "mini" ? "มินิบอส" : "ธรรมดา",
        kind: x.miniBoss || x.isMiniBoss || x.tierLevel === "mini" ? "mini" : "normal",
      }));
      const boss = (data.bosses || []).map((x) => ({
        coll: "bosses",
        item: x,
        badge: "บอส",
        kind: "boss",
      }));
      entries = [...mons, ...boss];
      if (monsterFilter !== "all") entries = entries.filter((e) => e.kind === monsterFilter);
    } else {
      const arr = Array.isArray(data[cat]) ? data[cat] : [];
      entries = arr.map((x) => ({
        coll: cat,
        item: x,
        badge: cat === "looks" ? (x.classId || "") : cat === "events" ? (x.category === "trap" ? "กับดัก" : "ของ/อีเวนต์") : "",
        kind: x.classId || x.category || "",
      }));
      if (cat === "looks" && classFilter !== "all") {
        const classMap = { "junior-girl": "archer", "senior-boy": "sword", "senior-girl": "mage", "junior-boy": "guardian" };
        entries = entries.filter((e) => (e.item.classId || classMap[e.item.id] || "") === classFilter);
      }
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      entries = entries.filter((e) => (String(e.item.name || "") + " " + String(e.item.id || "")).toLowerCase().includes(q));
    }
    return entries;
  }

  function ensureSelection(list) {
    if (selectedRef.id) {
      const found = list.find((e) => e.coll === selectedRef.coll && e.item.id === selectedRef.id);
      if (found) return found;
    }
    if (list.length) {
      selectedRef = { coll: list[0].coll, id: list[0].item.id };
      return list[0];
    }
    selectedRef = { coll: cat, id: "" };
    return null;
  }

  function createItemFromTemplate(tpl) {
    const targetColl = tpl.targetCollection || cat;
    data[targetColl] ??= [];
    const base = cloneObj(tpl.data || {});
    base.id = targetColl.replace(/[^a-zA-Z0-9]/g, "") + "_" + Date.now().toString(36);
    base.name = (base.name || tpl.tplName || "รายการใหม่");
    if (targetColl === "spriteSheets") {
      base.readMode ??= "ROW";
      base.row ??= 1;
      base.firstFrame ??= 1;
      base.frameCount ??= 0;
      base.fps ??= 12;
      base.loop ??= false;
      base.blend ??= "alpha";
      base.width ??= 150;
      base.height ??= 150;
      base.anchorX ??= 0.5;
      base.anchorY ??= 0.5;
      base.xCuts ??= [];
      base.yCuts ??= [];
      base.frameRects ??= [];
      base.image ??= "";
    }
    if (targetColl === "stages") {
      base.bounds ??= { minX: 55, maxX: 1680, minY: 430, maxY: 665 };
      base.waves = Math.max(1, Math.round(Number(base.waves || 5)));
      base.difficulty = Math.max(0.1, Number(base.difficulty || 1));
    }
    if (targetColl === "items") {
      base.price = Math.max(0, Number(base.price || 0));
    }
    data[targetColl].push(base);
    selectedRef = { coll: targetColl, id: base.id };
    saveWithUndo("สร้าง '" + base.name + "' จากเทมเพลตแล้ว — เปลี่ยนรูปได้เลย!");
    paint();
  }

  function cloneSelected(entry) {
    if (!entry) return;
    const copy = cloneObj(entry.item);
    copy.id = entry.coll.replace(/[^a-zA-Z0-9]/g, "") + "_" + Date.now().toString(36);
    copy.name = (copy.name || "รายการ") + " (สำเนา)";
    data[entry.coll].push(copy);
    selectedRef = { coll: entry.coll, id: copy.id };
    saveWithUndo("ก๊อปปี้เป็น '" + copy.name + "' แล้ว — เปลี่ยนรูปภาพใหม่ได้เลย!");
    paint();
  }

  function applyPresetToExisting(entry, tpl) {
    if (!entry || !tpl?.data) return;
    const item = entry.item;
    const srcKey = getMainSrcKey(entry.coll);
    const prevMainImg = item[srcKey];
    const prevPortrait = item.portrait;
    const prevImage = item.image;
    const prevId = item.id;
    const prevName = item.name;
    const patch = cloneObj(tpl.data);
    Object.assign(item, patch);
    item.id = prevId;
    if (keepImageOnPreset) {
      if (prevMainImg) item[srcKey] = prevMainImg;
      if (prevPortrait) item.portrait = prevPortrait;
      if (prevImage) item.image = prevImage;
    }
    if (!item.name) item.name = prevName || tpl.tplName;
    saveWithUndo("ใช้พรีเซ็ต '" + tpl.tplName + "'" + (keepImageOnPreset ? " (คงรูปเดิมไว้แล้ว)" : "") + "!");
    paint();
  }

  function paint(resetWorkScroll = false) {
    if (rafId) cancelAnimationFrame(rafId);
    const prevScroll = captureScrollState(container);
    const list = getUnifiedList();
    const sel = ensureSelection(list);
    const item = sel?.item || null;
    const coll = sel?.coll || cat;
    const srcKey = getMainSrcKey(coll);
    const mainSrc = getMainSrc(item, coll);
    const allPoses = [...BASE_POSES, ...(data.customPoses || [])];
    const builtinTpls = OBJECT_TEMPLATES[cat] || [];
    const userTpls = (data.userTemplates || []).filter((t) => t.catKey === cat);
    const combinedTpls = [
      ...userTpls.map((t) => ({ ...t, isUser: true })),
      ...builtinTpls.map((t) => ({ ...t, isUser: false })),
    ];

    if (item) {
      item.rows ??= 1;
      item.cols ??= 1;
      item.fps ??= 8;
      item.scale ??= 1;
      item.offsetX ??= 0;
      item.offsetY ??= 0;
      item.footOffsetY ??= 0;
      item.bgMode ??= item.blend === "black" || item.blend === "screen" ? "black" : "alpha";
      item.poseFrames ??= {};
      item.poseTriggers ??= [];
      item.gridPad ??= { top: 0, bottom: 0, left: 0, right: 0 };
      if (!Array.isArray(data.gridPresets)) data.gridPresets = [];
    }

    const catInfo = OBJECT_CATS.find((c) => c.key === cat) || { label: cat, icon: "📦" };

    // Build Column 2 (list pane) + Column 3 (workspace)
    container.innerHTML = `
      <div class="dsf-split-3">
        <!-- COLUMN 2: Object List, Filters, Template Gallery -->
        <aside class="dsf-list-pane">
          <div class="dsf-row" style="justify-content:space-between;">
            <b style="color:#facc15;font-size:13px;">${catInfo.icon} ${esc(catInfo.label)} (${list.length})</b>
            <button type="button" class="dsf-btn dsf-icon-btn" id="obj-export-pack" title="Export เฉพาะหมวดนี้เป็นไฟล์แพ็ก">📦 แพ็ก</button>
          </div>
          <input id="obj-search" class="dsf-input dsf-input-full" placeholder="🔍 ค้นหาชื่อหรือรหัส..." value="${esc(search)}">
          ${cat === "monsters" ? `
            <div class="dsf-pills">
              ${[["all", "ทั้งหมด"], ["normal", "ธรรมดา"], ["mini", "มินิบอส"], ["boss", "บอส"]].map(([k, lbl]) =>
                `<button type="button" class="dsf-pill ${monsterFilter === k ? "active" : ""}" data-mfil="${k}">${lbl}</button>`
              ).join("")}
            </div>` : ""}
          ${cat === "looks" ? `
            <div class="dsf-pills">
              ${[["all", "ทั้งหมด"], ["archer", "🏹 ธนู"], ["sword", "👊 ไฟต์"], ["mage", "📚 เวท"], ["guardian", "🛡️ แทงค์"]].map(([k, lbl]) =>
                `<button type="button" class="dsf-pill ${classFilter === k ? "active" : ""}" data-cfil="${k}">${lbl}</button>`
              ).join("")}
            </div>` : ""}
          <button type="button" class="dsf-btn dsf-btn-gold" id="obj-open-tpl" style="justify-content:center;width:100%;">
            ✨ เพิ่มจากเทมเพลต / พรีเซ็ต (${combinedTpls.length})
          </button>
          <div class="dsf-list-scroll">
            ${list.length ? list.map((e, i) => {
              const tSrc = getMainSrc(e.item, e.coll);
              const isAct = sel && e.coll === sel.coll && e.item.id === sel.item.id;
              return `
                <div class="dsf-item-card ${isAct ? "active" : ""}" data-sel-idx="${i}">
                  <div class="dsf-thumb">${tSrc ? `<img src="${esc(tSrc)}" alt="">` : esc(e.item.icon || catInfo.icon)}</div>
                  <div class="dsf-item-meta">
                    <div class="dsf-item-title">${esc(e.item.name || e.item.id)}</div>
                    <div class="dsf-item-sub">${esc(e.badge || e.item.id)} ${e.item.enabled === false ? "· ⏸ ปิด" : ""}</div>
                  </div>
                  <div class="dsf-item-actions">
                    <button type="button" class="dsf-icon-btn" data-quick-clone="${i}" title="ก๊อปปี้ตัวนี้">📋</button>
                  </div>
                </div>`;
            }).join("") : `<div style="color:#64748b;font-size:12px;text-align:center;padding:18px;">ไม่พบรายการ</div>`}
          </div>
          <div class="dsf-row">
            <button type="button" class="dsf-btn dsf-btn-green" id="obj-add-blank" style="flex:1;justify-content:center;">+ สร้างเปล่า</button>
            <button type="button" class="dsf-btn" id="obj-clone-sel" style="flex:1;justify-content:center;" ${!sel ? "disabled" : ""}>📋 ก๊อปปี้</button>
          </div>
        </aside>

        <!-- COLUMN 3: Main Workspace -->
        <main class="dsf-work-pane" id="obj-work">
          ${!item ? `<div class="dsf-card"><p style="color:#94a3b8;margin:0;">กดปุ่ม <b>✨ เพิ่มจากเทมเพลต / พรีเซ็ต</b> ด้านซ้ายเพื่อสร้างได้เลยครับ</p></div>` : renderWorkspaceHtml(item, coll, mainSrc, allPoses, combinedTpls)}
        </main>
      </div>
    `;

    bindCommonEvents(list, sel, combinedTpls, srcKey, allPoses);
    bindCollapseButtons(container);
    if (prevScroll) {
      if (resetWorkScroll) delete prevScroll[".dsf-work-pane"];
      restoreScrollState(container, prevScroll);
    }
  }

  function renderWorkspaceHtml(item, coll, mainSrc, allPoses, combinedTpls) {
    const presetBarHtml = `
      <div class="dsf-card dsf-card-gold" style="padding:8px 10px;">
        <div class="dsf-row" style="justify-content:space-between;gap:8px;">
          <div class="dsf-row" style="flex:1;min-width:240px;">
            <span style="font-size:12px;font-weight:800;color:#facc15;">⚡ สลับพรีเซ็ต:</span>
            <select id="obj-preset-sel" class="dsf-select" style="flex:1;max-width:260px;">
              <option value="">-- เลือกเทมเพลต/พรีเซ็ตเพื่อใส่ค่าทันที --</option>
              ${combinedTpls.map((t, ti) => `<option value="${ti}">${esc((t.isUser ? "⭐ " : "") + (t.tplName || t.data?.name))}</option>`).join("")}
            </select>
            <button type="button" class="dsf-btn dsf-btn-gold" id="obj-apply-preset">ใช้ค่า</button>
            <label class="dsf-toggle-label" style="font-size:11.5px;">
              <input type="checkbox" id="obj-keep-img" ${keepImageOnPreset ? "checked" : ""}>
              <span>คงรูปเดิมไว้</span>
            </label>
          </div>
          <div class="dsf-row">
            <button type="button" class="dsf-btn" id="obj-save-tpl">💾 ${showTplSaver ? "ซ่อนช่องเซฟ" : "เซฟ/ตั้งชื่อเทมเพลต"}</button>
            <button type="button" class="dsf-btn dsf-btn-purple" id="obj-go-bind">🔗 ผูกสเตตัส/เอฟเฟกต์</button>
            <button type="button" class="dsf-btn dsf-btn-red" id="obj-del-btn">🗑️</button>
            <button type="button" class="dsf-btn dsf-btn-green" id="obj-save-btn">💾 บันทึก</button>
          </div>
        </div>
        <div class="dsf-row" style="margin-top:2px;">
          <label class="dsf-row" style="font-size:11.5px;color:#94a3b8;">ชื่อ: <input id="obj-name" class="dsf-input" value="${esc(item.name || "")}" style="width:170px;font-weight:700;"></label>
          <label class="dsf-row" style="font-size:11.5px;color:#94a3b8;">รหัส: <input id="obj-id-ro" class="dsf-input" value="${esc(item.id || "")}" style="width:130px;opacity:.75;" readonly></label>
          <label class="dsf-row" style="font-size:11.5px;color:#94a3b8;">ไอคอน: <input id="obj-icon" class="dsf-input" value="${esc(item.icon || "")}" style="width:52px;text-align:center;"></label>
          ${coll === "monsters" || coll === "bosses" ? `
            <select id="obj-mon-tier" class="dsf-select">
              <option value="normal" ${coll === "monsters" && !item.miniBoss && item.tierLevel !== "mini" ? "selected" : ""}>ระดับ: มอนสเตอร์ธรรมดา</option>
              <option value="mini" ${coll === "monsters" && (item.miniBoss || item.tierLevel === "mini") ? "selected" : ""}>ระดับ: มินิบอส</option>
              <option value="boss" ${coll === "bosses" ? "selected" : ""}>ระดับ: บอส</option>
            </select>` : ""}
          <label class="dsf-toggle-label" style="margin-left:auto;"><input type="checkbox" id="obj-enabled" ${item.enabled !== false ? "checked" : ""}><span>เปิดใช้งาน</span></label>
        </div>
        ${showTplSaver ? `
          <div class="dsf-tpl-inline-edit">
            <b style="font-size:11.5px;color:#facc15;">⭐ ตั้งชื่อเทมเพลตใหม่:</b>
            <input id="ut-name" class="dsf-input" value="${esc(item.name || "")}" placeholder="ตั้งชื่อเทมเพลต เช่น นักรบไฟ v2" style="width:170px;">
            <select id="ut-cat" class="dsf-select">
              ${OBJECT_CATS.map((c) => `<option value="${c.key}" ${c.key === cat ? "selected" : ""}>ใช้กับหมวด: ${c.icon} ${esc(c.label)}</option>`).join("")}
            </select>
            <input id="ut-desc" class="dsf-input" value="" placeholder="คำอธิบาย / เอาไปทำอะไร" style="flex:1;min-width:150px;">
            <button type="button" class="dsf-btn dsf-btn-gold" id="ut-commit">💾 บันทึกเทมเพลต</button>
          </div>` : ""}
      </div>
    `;

    if (coll === "stages") return presetBarHtml + renderStageWorkspace(item);
    if (coll === "overlays") return presetBarHtml + renderOverlayWorkspace(item);

    // Visual & Animation Studio Workspace (characters, stands, items, effects, monsters, bosses, events/traps)
    const curPoseUrl = item[activePoseId] || "";
    const curFrames = item.poseFrames?.[activePoseId] || [];
    const bgClass = previewBg === "checker" ? "dsf-checker" : "";
    const bgStyle = previewBg === "light" ? "background:#e2e8f0;" : previewBg === "dark" ? "background:#0b1120;" : "";

    return presetBarHtml + `
      <div class="dsf-card dsf-card-highlight ${isPanelCollapsed("obj_prev") ? "is-collapsed" : ""}">
        <div class="dsf-card-title">
          <span>🎨 พรีวิว & ตั้งค่าภาพ / ท่าทาง</span>
          ${collapseBtnHtml("obj_prev")}
        </div>
        <div class="dsf-card-body">
        <div class="dsf-preview-grid-3">
          <!-- Col 1: Live Preview + Foot Anchor -->
          <div class="dsf-canvas-box">
            <canvas id="obj-prev-cv" width="248" height="205" class="${bgClass}" style="${bgStyle}border-radius:8px;width:100%;max-width:248px;"></canvas>
            <div class="dsf-row" style="width:100%;justify-content:center;">
              <button type="button" class="dsf-btn" id="obj-play-btn">${previewPaused ? "▶️ เล่น" : "⏸️ หยุด"}</button>
              <button type="button" class="dsf-btn" id="obj-bg-btn" title="สลับสีพื้นหลังพรีวิว">🎨 ${previewBg === "dark" ? "มืด" : previewBg === "checker" ? "ตาราง" : "สว่าง"}</button>
              <label class="dsf-toggle-label" style="font-size:11px;"><input type="checkbox" id="obj-fx-prev" ${showFxPreview ? "checked" : ""}><span>FX</span></label>
            </div>
            <label class="dsf-toggle-label" style="font-size:11px;"><input type="checkbox" id="obj-autocenter" ${autoCenterPreview ? "checked" : ""}><span>🎯 จัดกึ่งกลางรายเฟรม (Auto-Center)</span></label>
            <div style="font-size:11px;color:#4ade80;">เส้นสีเขียว = จุดยืนเท้า (Foot Anchor: ${item.footOffsetY || 0}px)</div>
          </div>

          <!-- Right: Swap Main Image + Sliders + Pose Upload -->
          <div style="display:flex;flex-direction:column;gap:8px;">
            <div class="dsf-row" style="justify-content:space-between;">
              <label class="dsf-btn dsf-btn-blue" style="cursor:pointer;font-size:13px;padding:7px 14px;">
                📤 เปลี่ยนรูปภาพ / อัปโหลดสไปรต์ชีต
                <input type="file" id="obj-main-upload" accept="image/*" hidden>
              </label>
              <select id="obj-bgmode" class="dsf-select">
                <option value="alpha" ${item.bgMode === "alpha" ? "selected" : ""}>พื้นหลัง: โปร่งใส (PNG/WebP/GIF)</option>
                <option value="white" ${item.bgMode === "white" ? "selected" : ""}>พื้นหลัง: ลบพื้นขาวอัตโนมัติ</option>
                <option value="black" ${item.bgMode === "black" ? "selected" : ""}>พื้นหลัง: ลบพื้นดำ (เอฟเฟกต์ไฟ/แสง)</option>
              </select>
            </div>

            <div class="dsf-slider-grid">
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>แถว (แกน Y)</span><b id="lbl-rows">${item.rows}</b></div><input id="sl-rows" type="range" min="1" max="16" step="1" value="${item.rows}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>คอลัมน์ (แกน X)</span><b id="lbl-cols">${item.cols}</b></div><input id="sl-cols" type="range" min="1" max="16" step="1" value="${item.cols}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ความเร็ว (FPS)</span><b id="lbl-fps">${item.fps}</b></div><input id="sl-fps" type="range" min="1" max="30" step="1" value="${item.fps}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ขนาด (Scale)</span><b id="lbl-scale">${item.scale}x</b></div><input id="sl-scale" type="range" min="0.3" max="2.5" step="0.05" value="${item.scale}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>เลื่อนซ้าย-ขวา (X)</span><b id="lbl-ox">${item.offsetX}</b></div><input id="sl-ox" type="range" min="-120" max="120" step="2" value="${item.offsetX}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>เลื่อนขึ้น-ลง (Y)</span><b id="lbl-oy">${item.offsetY}</b></div><input id="sl-oy" type="range" min="-120" max="120" step="2" value="${item.offsetY}"></div>
              <div class="dsf-slider-row" style="grid-column:1/-1;"><div class="dsf-slider-head"><span style="color:#4ade80;">🦶 จุดยืนเท้า (Foot Anchor Y)</span><b id="lbl-foot">${item.footOffsetY || 0}px</b></div><input id="sl-foot" type="range" min="-60" max="60" step="1" value="${item.footOffsetY || 0}"></div>
            </div>

            <!-- Pose buttons + Upload direct image for active pose -->
            <div style="background:#0b1120;border:1px solid #263449;border-radius:8px;padding:8px;">
              <div class="dsf-row" style="justify-content:space-between;margin-bottom:5px;">
                <b style="font-size:12px;color:#fde68a;">🎬 ท่าทาง (เลือกท่า → ลากเฟรมบนรูป หรืออัปรูปเฉพาะท่านี้)</b>
                <div class="dsf-row">
                  <button type="button" class="dsf-btn dsf-btn-gold" id="obj-auto-grid" style="padding:3px 8px;font-size:11px;" title="ตรวจจับจำนวนแถวและคอลัมน์จากภาพอัตโนมัติ">🔍 เดาแถว×คอลัมน์</button>
                  <button type="button" class="dsf-btn ${frameAppendMode ? "dsf-btn-purple" : ""}" id="obj-append-mode" style="padding:3px 8px;font-size:11px;" title="สลับระหว่างลากทับเฟรมเดิม หรือลากบวกต่อท้าย">${frameAppendMode ? "➕ บวกเพิ่มต่อท้าย" : "🔄 ลากแทนที่เฟรม"}</button>
                  <button type="button" class="dsf-btn" id="obj-add-pose" style="padding:3px 8px;font-size:11px;">+ เพิ่มท่า</button>
                  <label class="dsf-btn dsf-btn-blue" style="padding:3px 8px;font-size:11px;cursor:pointer;">
                    📤 อัปรูปท่านี้
                    <input type="file" id="obj-pose-upload" accept="image/*" hidden>
                  </label>
                  <button type="button" class="dsf-btn dsf-btn-red" id="obj-pose-clear" style="padding:3px 8px;font-size:11px;">ล้างท่า</button>
                </div>
              </div>
              <div class="dsf-pills">
                ${allPoses.map((p) => {
                  const hasImg = Boolean(item[p.id]) || (item.poseFrames?.[p.id]?.length > 0);
                  return `<button type="button" class="dsf-pill ${p.id === activePoseId ? "active" : ""} ${hasImg ? "has-img" : ""}" data-pose="${p.id}">${esc(p.label)}${hasImg ? " ✓" : ""}</button>`;
                }).join("")}
              </div>
              <div style="font-size:11px;color:#94a3b8;margin-top:4px;">
                ${curPoseUrl ? "✅ ท่านี้ใช้รูปเฉพาะที่อัปโหลดแยกไว้" : curFrames.length ? `✅ เลือกไว้ ${curFrames.length} เฟรมจากสไปรต์ชีต` : "ใช้เฟรมอัตโนมัติ (หรือคลิกลากเลือกช่องด้านล่าง)"}
              </div>
            </div>
          </div>

          <!-- Col 3: Interactive Click & Drag Sprite Sheet Picker + Fine Grid Tools -->
          <div class="dsf-sheet-col">
            <div class="dsf-row" style="justify-content:space-between;gap:4px;">
              <b style="font-size:12px;color:#38bdf8;">🖱️ ตารางสไปรต์ชีต (${gridEditMode ? "โหมดลากเส้นกริด" : "ลากอ่านเฟรม / ชี้เส้นเพื่อขยับ"})</b>
              <div class="dsf-row" style="gap:4px;">
                <button type="button" class="dsf-btn dsf-btn-gold" id="obj-grid-snap" style="padding:3px 7px;font-size:11px;" title="จัดเส้นตารางลงกลางช่องว่างระหว่างตัวละครอัตโนมัติ">🧲 จัดเส้นอัตโนมัติ</button>
                <button type="button" class="dsf-btn ${gridEditMode ? "dsf-btn-purple" : ""}" id="obj-grid-edit" style="padding:3px 7px;font-size:11px;" title="ล็อกเป็นโหมดลากเส้นสีเหลืองอย่างเดียว (ไม่ทับเฟรมที่เลือก)">✂️ ${gridEditMode ? "กำลังลากเส้น" : "ลากเส้นกริด"}</button>
                <button type="button" class="dsf-btn" id="obj-grid-reset" style="padding:3px 7px;font-size:11px;" title="รีเซ็ตเส้นกริดและขอบ 4 ด้านกลับเป็นค่าเท่ากัน">↺ รีเซ็ตกริด</button>
              </div>
            </div>
            <div class="dsf-grid-pad-bar">
              ${[["top", "บน"], ["bottom", "ล่าง"], ["left", "ซ้าย"], ["right", "ขวา"]].map(([side, lbl]) => `
                <div class="dsf-pad-ctrl">
                  <span>${lbl}</span>
                  <button type="button" class="dsf-icon-btn" data-pad-step="${side}:-1">−</button>
                  <input type="number" class="dsf-input dsf-pad-inp" id="pad-${side}" data-pad-inp="${side}" value="${Math.round(Number(item.gridPad?.[side] || 0))}" min="0" max="2000" step="1">
                  <button type="button" class="dsf-icon-btn" data-pad-step="${side}:1">+</button>
                </div>
              `).join("")}
            </div>
            <div class="dsf-sheet-wrap ${previewBg === "checker" ? "dsf-checker" : ""}">
              <canvas id="obj-sheet-cv" width="520" height="260"></canvas>
            </div>

            <!-- Saved Grid Presets + Frame Collector Tray & Sheet Packer -->
            <div class="dsf-tray-box">
              <div class="dsf-row" style="justify-content:space-between;gap:4px;">
                <div class="dsf-row" style="gap:4px;flex:1;min-width:160px;">
                  <button type="button" class="dsf-btn dsf-btn-green" id="obj-grid-save" style="padding:3px 7px;font-size:11px;" title="บันทึกค่าแถว×คอลัมน์ เส้นกริด และขอบ 4 ด้านไว้ใช้กับรูปอื่น">💾 เซฟกริด</button>
                  <select id="obj-grid-preset-sel" class="dsf-select" style="flex:1;min-width:110px;padding:3px 6px;font-size:11px;">
                    <option value="">-- โหลดกริดที่เซฟ (${(data.gridPresets || []).length}) --</option>
                    ${(data.gridPresets || []).map((gp) => `<option value="${esc(gp.id)}" ${gp.id === selectedGridPresetId ? "selected" : ""}>${esc(gp.name)} (${gp.rows}×${gp.cols})</option>`).join("")}
                  </select>
                  <button type="button" class="dsf-btn dsf-btn-blue" id="obj-grid-load" style="padding:3px 7px;font-size:11px;">ใช้กริด</button>
                  <button type="button" class="dsf-icon-btn" id="obj-grid-del-preset" title="ลบกริดที่เลือก">🗑️</button>
                </div>
              </div>

              <div class="dsf-row" style="justify-content:space-between;gap:4px;border-top:1px solid #1e293b;padding-top:6px;">
                <b style="font-size:11.5px;color:#fde68a;">🧺 ถาดรวบรูป (${frameTray.length} เฟรม)</b>
                <div class="dsf-row" style="gap:4px;">
                  <button type="button" class="dsf-btn dsf-btn-blue" id="tray-add-sel" style="padding:3px 7px;font-size:11px;" title="ตัดเฉพาะเฟรมที่ลากคลุมไว้เข้าถาด">➕ เก็บที่ลากคลุม</button>
                  <button type="button" class="dsf-btn" id="tray-add-all" style="padding:3px 7px;font-size:11px;" title="ตัดทุกช่องตามกริดเข้าถาด">➕ เก็บทั้งแผ่น</button>
                  <button type="button" class="dsf-btn dsf-btn-red" id="tray-clear" style="padding:3px 7px;font-size:11px;" ${frameTray.length ? "" : "disabled"}>ล้างถาด</button>
                </div>
              </div>

              ${frameTray.length ? `
                <div class="dsf-tray-strip">
                  ${frameTray.map((tf, ti) => `
                    <div class="dsf-tray-thumb" title="${esc(tf.label || ("เฟรม " + (ti + 1)))}">
                      <img src="${tf.dataUrl}" alt="">
                      <span class="dsf-tray-num">${ti + 1}</span>
                      <button type="button" class="dsf-tray-rm" data-tray-rm="${ti}" title="ลบเฟรมนี้">×</button>
                    </div>
                  `).join("")}
                </div>
                <div class="dsf-row" style="justify-content:space-between;gap:6px;">
                  <label class="dsf-row" style="font-size:11px;color:#94a3b8;">คอลัมน์/แถว:
                    <input type="number" id="tray-cols" class="dsf-input dsf-pad-inp" value="${trayColsPerRow}" min="1" max="16" step="1">
                  </label>
                  <div class="dsf-row" style="gap:4px;">
                    <button type="button" class="dsf-btn dsf-btn-gold" id="tray-export-png" style="padding:4px 8px;font-size:11px;">🖼️ รวบดาวน์โหลด PNG</button>
                    <button type="button" class="dsf-btn dsf-btn-green" id="tray-apply-item" style="padding:4px 8px;font-size:11px;">✅ รวบแทนที่รูปตัวนี้</button>
                  </div>
                </div>
              ` : `<div style="font-size:11px;color:#64748b;">จัดกริดเสร็จแล้วกด <b>➕ เก็บที่ลากคลุม</b> หรือ <b>➕ เก็บทั้งแผ่น</b> เพื่อสะสมข้ามรูปแล้วรวบเป็นแผ่นเดียวพื้นใสได้เลย</div>`}
            </div>
          </div>
        </div>
        </div>
      </div>

      <!-- Auto-Pose Trigger Rules -->
      <div class="dsf-card dsf-card-purple ${isPanelCollapsed("obj_tr") ? "is-collapsed" : ""}">
        <div class="dsf-card-title">
          <span style="color:#c084fc;">🔀 เงื่อนไขสลับท่าทางอัตโนมัติ (เช่น เจอตู้เย็น → ท่าหนาวสั่น / โดนตี → หน้าเสียใจ)</span>
          <div class="dsf-row"><button type="button" class="dsf-btn dsf-btn-green" id="obj-add-tr">+ เพิ่มเงื่อนไข</button>${collapseBtnHtml("obj_tr")}</div>
        </div>
        <div class="dsf-card-body">
        ${(item.poseTriggers || []).length ? item.poseTriggers.map((tr, ti) => `
          <div class="dsf-row" style="background:#0f172a;padding:6px 8px;border-radius:7px;">
            <span style="font-size:12px;">เมื่อ:</span>
            <select class="dsf-select" data-tr-when="${ti}">
              <option value="near_prop" ${tr.when === "near_prop" ? "selected" : ""}>เข้าใกล้ของ/กับดักในฉาก</option>
              <option value="has_status" ${tr.when === "has_status" ? "selected" : ""}>ติดสถานะพิเศษ</option>
              <option value="on_hurt" ${tr.when === "on_hurt" ? "selected" : ""}>ตอนโดนโจมตี</option>
              <option value="on_win" ${tr.when === "on_win" ? "selected" : ""}>ตอนชนะ/เก็บของ</option>
            </select>
            <input class="dsf-input" data-tr-target="${ti}" value="${esc(tr.target || "")}" placeholder="เช่น ตู้เย็น หรือ หนาวสั่น" style="width:160px;">
            <span style="font-size:12px;">→ เปลี่ยนท่าเป็น:</span>
            <select class="dsf-select" data-tr-pose="${ti}">
              ${allPoses.map((p) => `<option value="${p.id}" ${tr.poseId === p.id ? "selected" : ""}>${esc(p.label)}</option>`).join("")}
            </select>
            <button type="button" class="dsf-btn dsf-btn-red" data-tr-del="${ti}" style="padding:3px 7px;">×</button>
          </div>
        `).join("") : `<div style="font-size:12px;color:#94a3b8;">ยังไม่มีเงื่อนไขสลับท่า — กด <b>+ เพิ่มเงื่อนไข</b> เพื่อตั้งให้เปลี่ยนท่าหรือสีหน้าตามสถานการณ์ได้เลย</div>`}
        </div>
      </div>

      ${coll === "events" ? `
        <div class="dsf-card ${isPanelCollapsed("obj_ev") ? "is-collapsed" : ""}">
          <div class="dsf-card-title"><span>⚡ กลไกกับดัก / ของในฉาก (Trigger · Lifecycle · Channel ID)</span>${collapseBtnHtml("obj_ev")}</div>
          <div class="dsf-card-body">
          <div class="dsf-slider-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">
            <label class="dsf-slider-row"><span>ตัวจุดชนวน (Trigger)</span>
              <select class="dsf-select dsf-select-full" id="ev-trigger">
                ${[["on_step", "เดินเหยียบ"], ["on_near", "เข้าใกล้ (รัศมี)"], ["on_hit", "โจมตีโดน"], ["on_touch", "ชนวัตถุอื่น"], ["on_timer", "ทำงานเป็นรอบเวลา"], ["on_interact", "กดปุ่มโต้ตอบ"], ["on_channel", "รับสัญญาณจาก Channel ID"]].map(([k, l]) => `<option value="${k}" ${item.trigger === k ? "selected" : ""}>${l}</option>`).join("")}
              </select>
            </label>
            <label class="dsf-slider-row"><span>วงจรชีวิต (Lifecycle)</span>
              <select class="dsf-select dsf-select-full" id="ev-lifecycle">
                ${[["once", "ครั้งเดียวแล้วหาย"], ["cooldown", "คูลดาวน์แล้วรีเซ็ต"], ["periodic", "เปิด-ปิดเป็นจังหวะ"], ["destructible", "ตีพังได้ (Destructible)"]].map(([k, l]) => `<option value="${k}" ${item.lifecycle === k ? "selected" : ""}>${l}</option>`).join("")}
              </select>
            </label>
            <label class="dsf-slider-row"><span>ส่งสัญญาณ Channel ID</span><input class="dsf-input dsf-input-full" id="ev-sendch" value="${esc(item.sendChannel || "")}" placeholder="เช่น sw_01 / portal_A"></label>
            <label class="dsf-slider-row"><span>รับสัญญาณ Channel ID</span><input class="dsf-input dsf-input-full" id="ev-recvch" value="${esc(item.receiveChannel || "")}" placeholder="เช่น sw_01 / portal_B"></label>
            <label class="dsf-slider-row"><span>เปลี่ยนสภาพอากาศเป็น</span>
              <select class="dsf-select dsf-select-full" id="ev-weather">
                <option value="">-- ไม่เปลี่ยน --</option>
                ${(data.weathers || WEATHER_PRESETS).map((w) => `<option value="${esc(w.id)}" ${item.changeWeatherId === w.id ? "selected" : ""}>${esc(w.name)}</option>`).join("")}
              </select>
            </label>
            <div class="dsf-slider-row"><div class="dsf-slider-head"><span>รัศมีทำงาน (px)</span><b id="lbl-evrad">${item.radius || 90}</b></div><input id="ev-rad" type="range" min="20" max="400" step="10" value="${item.radius || 90}"></div>
          </div>
          <div class="dsf-row" style="margin-top:4px;gap:14px;">
            <label class="dsf-toggle-label"><input type="checkbox" id="ev-t-player" ${item.targets?.player !== false ? "checked" : ""}><span>มีผลกับผู้เล่น</span></label>
            <label class="dsf-toggle-label"><input type="checkbox" id="ev-t-mon" ${item.targets?.monster !== false ? "checked" : ""}><span>มีผลกับมอนสเตอร์/บอส</span></label>
            <label class="dsf-toggle-label"><input type="checkbox" id="ev-t-throw" ${item.targets?.throwable ? "checked" : ""}><span>มีผลกับของที่หยิบโยน</span></label>
            <label class="dsf-toggle-label"><input type="checkbox" id="ev-throwable" ${item.throwable ? "checked" : ""}><span>ยกทุ่มโยนได้</span></label>
          </div>
          </div>
        </div>` : ""}

      <div class="dsf-row" style="justify-content:center;padding:6px;">
        <button type="button" class="dsf-btn dsf-btn-purple" id="obj-go-bind-bottom" style="padding:8px 18px;font-size:13px;">
          🔗 เปิดศูนย์ผูกความสามารถ (สเตตัส / สถานะพิเศษ / เสียง / พุ่ง / แรงโน้มถ่วง) สำหรับ "${esc(item.name)}"
        </button>
      </div>
    `;
  }

  function renderStageWorkspace(item) {
    const mons = data.monsters || [];
    const bosses = data.bosses || [];
    const pool = Array.isArray(item.pool) ? item.pool : [];
    const weathers = data.weathers || WEATHER_PRESETS;
    const activeGenre = item.genre || "genre_brawl";
    return `
      <!-- Top: 4 Genre Templates -->
      <div class="dsf-card dsf-card-highlight ${isPanelCollapsed("st_genre") ? "is-collapsed" : ""}">
        <div class="dsf-card-title"><span>🎯 แนวเกมของด่านนี้ (Template แนวเกม)</span>${collapseBtnHtml("st_genre")}</div>
        <div class="dsf-card-body"><div class="dsf-genre-grid">
          ${STAGE_GENRE_TEMPLATES.map((g) => `
            <div class="dsf-genre-card ${activeGenre === g.id ? "active" : ""}" data-sg-genre="${g.id}">
              <b>${g.name}</b>
              <small>${g.desc}</small>
            </div>
          `).join("")}
        </div>
        </div>
      </div>

      <!-- Stage Live Preview + BG Controls -->
      <div class="dsf-card ${isPanelCollapsed("st_prev") ? "is-collapsed" : ""}">
        <div class="dsf-card-title"><span>🖼️ พรีวิวด่าน & ภาพพื้นหลัง</span>${collapseBtnHtml("st_prev")}</div>
        <div class="dsf-card-body"><div class="dsf-preview-grid" style="grid-template-columns:1.2fr 1fr;">
          <div class="dsf-canvas-box">
            <canvas id="st-prev-cv" width="640" height="360" style="width:100%;border-radius:8px;background:#0b1120;"></canvas>
            <div id="st-prev-sum" style="font-size:11.5px;color:#fde68a;"></div>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <label class="dsf-btn dsf-btn-blue" style="cursor:pointer;justify-content:center;padding:7px;">
              📤 อัปโหลดภาพพื้นหลังด่าน
              <input type="file" id="obj-main-upload" accept="image/*" hidden>
            </label>
            <div class="dsf-slider-grid">
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>เลื่อน X</span><b id="lbl-bgx">${item.bgOffsetX || 0}px</b></div><input id="sl-bgx" type="range" min="-400" max="400" step="5" value="${item.bgOffsetX || 0}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>เลื่อน Y</span><b id="lbl-bgy">${item.bgOffsetY || 0}px</b></div><input id="sl-bgy" type="range" min="-300" max="300" step="5" value="${item.bgOffsetY || 0}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ซูมพื้นหลัง</span><b id="lbl-bgs">${item.bgScale ?? 1}x</b></div><input id="sl-bgs" type="range" min="0.5" max="2" step="0.05" value="${item.bgScale ?? 1}"></div>
              <label class="dsf-slider-row"><span>กฎตกขอบฉาก</span>
                <select class="dsf-select dsf-select-full" id="st-oob">
                  <option value="clamp" ${item.outOfBoundsMode === "clamp" ? "selected" : ""}>กักในขอบ (ไม่หลุด)</option>
                  <option value="damage" ${item.outOfBoundsMode === "damage" ? "selected" : ""}>ตกขอบเลือดลดแล้วเด้งกลับ</option>
                  <option value="ko" ${item.outOfBoundsMode === "ko" ? "selected" : ""}>ตกขอบเสียชีวิต (KO)</option>
                </select>
              </label>
            </div>
            <div class="dsf-row" style="gap:10px;">
              <button type="button" class="dsf-pill ${(item.viewMode || "2.5d") === "2d" ? "active" : ""}" data-st-view="2d">🖼️ 2D</button>
              <button type="button" class="dsf-pill ${(item.viewMode || "2.5d") === "2.5d" ? "active" : ""}" data-st-view="2.5d">📐 2.5D</button>
              <label class="dsf-toggle-label"><input type="checkbox" id="st-depth" ${item.depthScale !== false ? "checked" : ""}><span>เดินลึกแล้วตัวเล็กลง</span></label>
            </div>
            <label class="dsf-slider-row"><span>🌦️ สภาพอากาศประจำด่าน</span>
              <select class="dsf-select dsf-select-full" id="st-weather">
                ${weathers.map((w) => `<option value="${esc(w.id)}" ${item.weatherId === w.id ? "selected" : ""}>${esc(w.name)}</option>`).join("")}
              </select>
            </label>
            <div class="dsf-row">
              <button type="button" class="dsf-btn" id="st-rand-mon">👾 สุ่มมอน</button>
              <button type="button" class="dsf-btn" id="st-rand-boss">👹 สุ่มบอส</button>
              <button type="button" class="dsf-btn dsf-btn-gold" id="st-rand-all">🎲 สุ่มตั้งค่าด่าน</button>
            </div>
          </div>
        </div>
        </div>
      </div>

      <!-- Stage Physics, Waves, Monsters, Toggles -->
      <div class="dsf-card ${isPanelCollapsed("st_phys") ? "is-collapsed" : ""}">
        <div class="dsf-card-title"><span>⚙️ ฟิสิกส์ เวฟ และกฎประจำด่าน</span>${collapseBtnHtml("st_phys")}</div>
        <div class="dsf-card-body">
        <div class="dsf-slider-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
          <div class="dsf-slider-row"><div class="dsf-slider-head"><span>แรงโน้มถ่วง</span><b id="lbl-grav">${item.gravity ?? 1}</b></div><input id="sl-grav" type="range" min="0.3" max="2.5" step="0.05" value="${item.gravity ?? 1}"></div>
          <div class="dsf-slider-row"><div class="dsf-slider-head"><span>แรงลม</span><b id="lbl-wind">${item.windStrength ?? 0}</b></div><input id="sl-wind" type="range" min="0" max="200" step="5" value="${item.windStrength ?? 0}"></div>
          <label class="dsf-slider-row"><span>ทิศทางลม</span>
            <select class="dsf-select dsf-select-full" id="st-wdir">
              ${[["none", "ไม่พัด"], ["side", "ซ้าย ↔ ขวา"], ["left", "ซ้าย → ขวา"], ["right", "ขวา → ซ้าย"], ["up", "พัดลอยขึ้น"], ["down", "พัดกดลง"]].map(([k, l]) => `<option value="${k}" ${item.windDirection === k ? "selected" : ""}>${l}</option>`).join("")}
            </select>
          </label>
          <div class="dsf-slider-row"><div class="dsf-slider-head"><span>จำนวน Wave</span><b id="lbl-waves">${item.waves || 5}</b></div><input id="sl-waves" type="range" min="1" max="15" step="1" value="${item.waves || 5}"></div>
          <div class="dsf-slider-row"><div class="dsf-slider-head"><span>Lv. ต่ำสุดมอน</span><b id="lbl-mlv1">${item.monsterMinLv || 1}</b></div><input id="sl-mlv1" type="range" min="1" max="99" step="1" value="${item.monsterMinLv || 1}"></div>
          <div class="dsf-slider-row"><div class="dsf-slider-head"><span>Lv. สูงสุดมอน</span><b id="lbl-mlv2">${item.monsterMaxLv || 10}</b></div><input id="sl-mlv2" type="range" min="1" max="99" step="1" value="${item.monsterMaxLv || 10}"></div>
          <div class="dsf-slider-row"><div class="dsf-slider-head"><span>จำนวนมอน/เวฟ</span><b id="lbl-mcnt">${item.monsterSpawnCount || 4}</b></div><input id="sl-mcnt" type="range" min="1" max="20" step="1" value="${item.monsterSpawnCount || 4}"></div>
          <label class="dsf-slider-row"><span>บอสประจำด่าน</span>
            <select class="dsf-select dsf-select-full" id="st-boss">
              ${bosses.map((b) => `<option value="${esc(b.id)}" ${item.boss === b.id ? "selected" : ""}>${esc(b.name)}</option>`).join("")}
            </select>
          </label>
        </div>
        <div class="dsf-row" style="gap:12px;margin-top:4px;">
          ${[["allowJump", "อนุญาตกระโดด"], ["allowThrow", "หยิบโยนของ"], ["allowStand", "เรียก Stand Crew"], ["allowSkill", "ใช้สกิล"], ["allowWeather", "เปิดสภาพอากาศ"], ["allowDrop", "ไอเทมดรอป"], ["npcPopupEnabled", "Pop-up คุย NPC / เกมภาษา"]].map(([k, l]) =>
            `<label class="dsf-toggle-label"><input type="checkbox" data-st-tog="${k}" ${item[k] !== false && (k !== "npcPopupEnabled" || item[k]) ? "checked" : ""}><span>${l}</span></label>`
          ).join("")}
        </div>
        ${item.npcPopupEnabled ? `
          <div class="dsf-row" style="background:#0f172a;padding:8px;border-radius:8px;border:1px dashed #c084fc;">
            <span style="color:#c084fc;font-size:12px;font-weight:700;">📚 NPC Pop-up:</span>
            <input class="dsf-input" id="st-npc-title" value="${esc(item.npcDialogTitle || "")}" placeholder="หัวข้อคำถาม" style="width:180px;">
            <input class="dsf-input" id="st-npc-prompt" value="${esc(item.npcDialogPrompt || "")}" placeholder="ข้อความคุย / คำถามในด่าน" style="flex:1;min-width:220px;">
          </div>` : ""}
        <div style="margin-top:6px;">
          <b style="font-size:12px;color:#fde68a;display:block;margin-bottom:4px;">👾 เลือกมอนสเตอร์ที่ลงด่านนี้ได้ (เลือกได้หลายตัว):</b>
          <div class="dsf-pills">
            ${mons.map((m) => `<button type="button" class="dsf-pill ${pool.includes(m.id) ? "active" : ""}" data-st-mon="${esc(m.id)}">${esc(m.name)}</button>`).join("")}
          </div>
        </div>
        </div>
      </div>
    `;
  }

  function renderOverlayWorkspace(item) {
    return `
      <div class="dsf-card dsf-card-highlight ${isPanelCollapsed("ov_prev") ? "is-collapsed" : ""}">
        <div class="dsf-card-title"><span>💬 พรีวิวป้ายแจ้งเตือน / หน้าซ้อน</span>${collapseBtnHtml("ov_prev")}</div>
        <div class="dsf-card-body"><div class="dsf-preview-grid">
          <div class="dsf-canvas-box">
            <div id="ov-live-box" style="width:100%;height:190px;background:linear-gradient(180deg,#1e293b,#0f172a);border-radius:8px;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;">
              <div id="ov-live-card" style="padding:10px 16px;border-radius:10px;border:2px solid ${esc(item.borderColor || "#38bdf8")};background:${item.transparent ? "transparent" : esc(item.bgColor || "#0f172a")};opacity:${item.opacity ?? 0.92};text-align:center;max-width:90%;">
                ${item.displayImage ? `<img src="${esc(item.displayImage)}" alt="" style="max-height:56px;display:block;margin:0 auto 4px;">` : ""}
                <b style="display:block;color:#facc15;font-size:14px;">${esc(item.title || item.name || "หัวข้อป้าย")}</b>
                <small style="color:#f8fafc;">${esc(item.text || "ข้อความรายละเอียด")}</small>
              </div>
            </div>
            <button type="button" class="dsf-btn dsf-btn-blue" id="ov-replay">▶️ ทดสอบเอฟเฟกต์ป้าย</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <label class="dsf-btn dsf-btn-blue" style="cursor:pointer;justify-content:center;">
              📤 อัปโหลดรูปประกอบป้าย (Display)
              <input type="file" id="obj-main-upload" accept="image/*" hidden>
            </label>
            <div class="dsf-slider-grid">
              <label class="dsf-slider-row"><span>หัวข้อป้าย</span><input class="dsf-input dsf-input-full" id="ov-title" value="${esc(item.title || "")}"></label>
              <label class="dsf-slider-row"><span>ข้อความ</span><input class="dsf-input dsf-input-full" id="ov-text" value="${esc(item.text || "")}"></label>
              <label class="dsf-slider-row"><span>รูปแบบ</span>
                <select class="dsf-select dsf-select-full" id="ov-mode">
                  ${[["toast", "Toast เด้งเตือน"], ["popup", "Pop-up กลางจอ"], ["bubble", "Bubble คำพูด NPC"], ["banner", "Banner แถบกว้าง"], ["overlay", "Overlay เต็มจอ"]].map(([k, l]) => `<option value="${k}" ${item.mode === k ? "selected" : ""}>${l}</option>`).join("")}
                </select>
              </label>
              <label class="dsf-slider-row"><span>เอฟเฟกต์โผล่/หาย</span>
                <select class="dsf-select dsf-select-full" id="ov-fx">
                  ${[["fade", "จางเข้า-ออก"], ["pop_bounce", "เด้งสปริง"], ["shake_hard", "สั่นแรง"], ["diagonal_cut", "พุ่งเฉียงอนิเมะ"], ["zoom_punch", "ซูมกระแทก"], ["slide_top", "เลื่อนลงจากบน"]].map(([k, l]) => `<option value="${k}" ${item.effect === k ? "selected" : ""}>${l}</option>`).join("")}
                </select>
              </label>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>แสดงนาน (วิ)</span><b id="lbl-ovdur">${item.duration ?? 2}s</b></div><input id="ov-dur" type="range" min="0.5" max="8" step="0.25" value="${item.duration ?? 2}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ความทึบ</span><b id="lbl-ovop">${item.opacity ?? 0.92}</b></div><input id="ov-op" type="range" min="0" max="1" step="0.05" value="${item.opacity ?? 0.92}"></div>
              <label class="dsf-slider-row"><span>สีพื้นหลัง</span><input type="color" id="ov-bgcol" value="${/^#[0-9a-f]{6}$/i.test(item.bgColor) ? item.bgColor : "#0f172a"}"></label>
              <label class="dsf-slider-row"><span>สีขอบ</span><input type="color" id="ov-bdcol" value="${/^#[0-9a-f]{6}$/i.test(item.borderColor) ? item.borderColor : "#38bdf8"}"></label>
            </div>
            <label class="dsf-toggle-label"><input type="checkbox" id="ov-trans" ${item.transparent ? "checked" : ""}><span>โปร่งใสทั้งกรอบ (Transparent)</span></label>
          </div>
        </div>
        </div>
      </div>
    `;
  }

  function bindCommonEvents(list, sel, combinedTpls, srcKey, allPoses) {
    const q = (s) => container.querySelector(s);
    const qa = (s) => container.querySelectorAll(s);

    q("#obj-search")?.addEventListener("input", (ev) => { search = ev.target.value; paint(); });
    qa("[data-mfil]").forEach((b) => (b.onclick = () => { monsterFilter = b.dataset.mfil; paint(); }));
    qa("[data-cfil]").forEach((b) => (b.onclick = () => { classFilter = b.dataset.cfil; paint(); }));
    q("#obj-export-pack")?.addEventListener("click", () => onExportPack?.(cat));

    q("#obj-open-tpl")?.addEventListener("click", () => {
      openTemplateGallery(cat, data, (tpl) => createItemFromTemplate(tpl), null, (msg) => { saveWithUndo(msg); paint(); });
    });
    qa("[data-sel-idx]").forEach((card) => {
      card.onclick = (ev) => {
        if (ev.target.closest("[data-quick-clone]")) return;
        const entry = list[Number(card.dataset.selIdx)];
        if (entry) { selectedRef = { coll: entry.coll, id: entry.item.id }; paint(false); }
      };
    });
    qa("[data-quick-clone]").forEach((btn) => {
      btn.onclick = (ev) => {
        ev.stopPropagation();
        cloneSelected(list[Number(btn.dataset.quickClone)]);
      };
    });
    q("#obj-add-blank")?.addEventListener("click", () => {
      const def = (OBJECT_TEMPLATES[cat] || [])[0] || { tplName: "ใหม่", data: { name: "ใหม่", enabled: true } };
      createItemFromTemplate(def);
    });
    q("#obj-clone-sel")?.addEventListener("click", () => cloneSelected(sel));

    if (!sel) return;
    const item = sel.item;
    const coll = sel.coll;

    q("#obj-keep-img")?.addEventListener("change", (ev) => { keepImageOnPreset = ev.target.checked; });
    q("#obj-apply-preset")?.addEventListener("click", () => {
      const val = q("#obj-preset-sel")?.value;
      if (val === "" || val == null) return notify("เลือกพรีเซ็ตก่อนครับ");
      applyPresetToExisting(sel, combinedTpls[Number(val)]);
    });
    q("#obj-save-tpl")?.addEventListener("click", () => {
      showTplSaver = !showTplSaver;
      paint();
    });
    q("#ut-commit")?.addEventListener("click", () => {
      const tName = q("#ut-name")?.value?.trim();
      if (!tName) return notify("กรุณาตั้งชื่อเทมเพลตก่อนครับ");
      const tCat = q("#ut-cat")?.value || cat;
      const tDesc = q("#ut-desc")?.value?.trim() || "เทมเพลตที่บันทึกไว้เอง (ใช้ซ้ำและเปลี่ยนรูปได้)";
      data.userTemplates.push({
        id: "utpl_" + Date.now().toString(36),
        catKey: tCat,
        targetCollection: tCat === "monsters" && coll === "bosses" ? "bosses" : tCat,
        tplName: tName,
        desc: tDesc,
        icon: item.icon || "⭐",
        data: cloneObj(item),
      });
      showTplSaver = false;
      saveWithUndo("บันทึกเทมเพลต '" + tName + "' แล้ว!");
      paint();
    });
    q("#obj-go-bind")?.addEventListener("click", () => onJumpBinding?.(coll, item.id));
    q("#obj-go-bind-bottom")?.addEventListener("click", () => onJumpBinding?.(coll, item.id));
    q("#obj-del-btn")?.addEventListener("click", () => {
      if (!confirm(`ลบ "${item.name || item.id}" ออกจากระบบ?`)) return;
      const arr = data[coll];
      const idx = arr.findIndex((x) => x.id === item.id);
      if (idx >= 0) arr.splice(idx, 1);
      if (coll === "spriteSheets" && Array.isArray(data.spriteRules)) {
        for (const rl of data.spriteRules) {
          if (rl.sheetId === item.id) { rl.sheetId = ""; rl.enabled = false; }
        }
      }
      selectedRef = { coll, id: "" };
      saveWithUndo("ลบรายการแล้ว");
      paint();
    });
    q("#obj-save-btn")?.addEventListener("click", () => saveWithUndo("บันทึก '" + (item.name || item.id) + "' แล้ว!"));
    q("#obj-name")?.addEventListener("input", (ev) => { item.name = ev.target.value; });
    q("#obj-icon")?.addEventListener("input", (ev) => { item.icon = ev.target.value; });
    q("#obj-enabled")?.addEventListener("change", (ev) => { item.enabled = ev.target.checked; });

    q("#obj-mon-tier")?.addEventListener("change", (ev) => {
      const nv = ev.target.value;
      const arr = data[coll];
      const idx = arr.findIndex((x) => x.id === item.id);
      if (idx < 0) return;
      if (nv === "boss" && coll !== "bosses") {
        arr.splice(idx, 1);
        item.tierLevel = "boss";
        item.miniBoss = false;
        item.monster ??= "thug";
        item.skill1 ??= "พุ่งชน";
        item.skill2 ??= "คำราม";
        data.bosses.push(item);
        selectedRef = { coll: "bosses", id: item.id };
      } else if (nv !== "boss" && coll === "bosses") {
        arr.splice(idx, 1);
        item.tierLevel = nv;
        item.miniBoss = nv === "mini";
        data.monsters.push(item);
        selectedRef = { coll: "monsters", id: item.id };
      } else {
        item.tierLevel = nv;
        item.miniBoss = nv === "mini";
      }
      saveWithUndo("เปลี่ยนระดับมอนสเตอร์แล้ว!");
      paint();
    });

    q("#obj-main-upload")?.addEventListener("change", async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      try {
        const url = await compressImageIfEnabled(f, getUseWebP(), store);
        item[srcKey] = url;
        if (coll === "items") { item.image = url; item.sprite = url; }
        if (coll === "monsters" || coll === "bosses") item.frameUrls = [];
        try {
          const bmp = await createImageBitmap(f);
          const det = detectSpriteGridAuto(bmp, item.bgMode || "alpha");
          bmp.close();
          if (det.rows > 1 || det.cols > 1) {
            item.rows = det.rows;
            item.cols = det.cols;
            item.poseFrames = {};
            item.xCuts = [];
            item.yCuts = [];
            item.gridPad = { top: 0, bottom: 0, left: 0, right: 0 };
          }
        } catch {}
        saveWithUndo(`อัปโหลดรูปและตรวจตาราง ${item.rows}×${item.cols} อัตโนมัติแล้ว!`);
        paint();
      } catch (err) {
        notify(err?.message || "อัปโหลดรูปไม่สำเร็จ");
      }
    });

    if (coll === "stages") return bindStageEvents(item);
    if (coll === "overlays") return bindOverlayEvents(item);

    // Character/Object/Effect studio bindings
    q("#obj-play-btn")?.addEventListener("click", (ev) => {
      previewPaused = !previewPaused;
      ev.currentTarget.textContent = previewPaused ? "▶️ เล่น" : "⏸️ หยุด";
    });
    q("#obj-bg-btn")?.addEventListener("click", () => {
      previewBg = previewBg === "dark" ? "checker" : previewBg === "checker" ? "light" : "dark";
      paint();
    });
    q("#obj-fx-prev")?.addEventListener("change", (ev) => { showFxPreview = ev.target.checked; });
    q("#obj-autocenter")?.addEventListener("change", (ev) => { autoCenterPreview = ev.target.checked; });
    q("#obj-bgmode")?.addEventListener("change", (ev) => {
      item.bgMode = ev.target.value;
      if (coll === "spriteSheets") item.blend = ev.target.value === "black" ? "screen" : ev.target.value;
      drawGrid();
    });

    const bindSl = (id, key, lbl, suf = "") => {
      q(id)?.addEventListener("input", (ev) => {
        item[key] = Number(ev.target.value);
        if (key === "rows") item.yCuts = [];
        if (key === "cols") item.xCuts = [];
        if (coll === "spriteSheets" && (key === "rows" || key === "cols")) {
          const rMax = Math.max(1, Number(item.rows || 1));
          const cMax = Math.max(1, Number(item.cols || 1));
          if (Number(item.row || 1) > rMax) item.row = rMax;
          const ffMax = item.readMode === "ROW" ? cMax : rMax * cMax;
          if (Number(item.firstFrame || 1) > ffMax) item.firstFrame = 1;
          if (Array.isArray(item.xCuts) && item.xCuts.length && item.xCuts.length !== cMax + 1) item.xCuts = [];
          if (Array.isArray(item.yCuts) && item.yCuts.length && item.yCuts.length !== rMax + 1) item.yCuts = [];
          if (Array.isArray(item.frameRects) && item.frameRects.length && item.frameRects.length !== rMax * cMax) item.frameRects = [];
        }
        const el = q(lbl);
        if (el) el.textContent = item[key] + suf;
        drawGrid();
      });
    };
    bindSl("#sl-rows", "rows", "#lbl-rows");
    bindSl("#sl-cols", "cols", "#lbl-cols");
    bindSl("#sl-fps", "fps", "#lbl-fps");
    bindSl("#sl-scale", "scale", "#lbl-scale", "x");
    bindSl("#sl-ox", "offsetX", "#lbl-ox");
    bindSl("#sl-oy", "offsetY", "#lbl-oy");
    bindSl("#sl-foot", "footOffsetY", "#lbl-foot", "px");

    qa("[data-pose]").forEach((b) => (b.onclick = () => { activePoseId = b.dataset.pose; paint(); }));
    q("#obj-add-pose")?.addEventListener("click", () => {
      const lbl = prompt("ตั้งชื่อท่าทางใหม่ (เช่น หน้าดีใจ, หน้าเสียใจ, ท่าหนาวสั่น):");
      if (!lbl?.trim()) return;
      const pid = "pose_" + Date.now().toString(36);
      data.customPoses.push({ id: pid, label: "✨ " + lbl.trim() });
      activePoseId = pid;
      saveWithUndo("เพิ่มท่าใหม่ '" + lbl.trim() + "' แล้ว!");
      paint();
    });
    q("#obj-pose-upload")?.addEventListener("change", async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      try {
        const url = await compressImageIfEnabled(f, getUseWebP(), store);
        item[activePoseId] = url;
        saveWithUndo("อัปโหลดรูปเฉพาะท่านี้แล้ว!");
        paint();
      } catch (err) {
        notify(err?.message || "อัปโหลดไม่สำเร็จ");
      }
    });
    q("#obj-auto-grid")?.addEventListener("click", () => {
      const im = mainSrc ? getImage(mainSrc) : null;
      if (!im) return notify("กรุณาอัปโหลดรูปภาพก่อนครับ");
      const det = detectSpriteGridAuto(im, item.bgMode || "alpha");
      item.rows = det.rows;
      item.cols = det.cols;
      item.xCuts = [];
      item.yCuts = [];
      const snapped = autoSnapGridCuts(im, item);
      if (snapped) { item.xCuts = snapped.xCuts; item.yCuts = snapped.yCuts; }
      saveWithUndo(`ตรวจจับตาราง ${det.rows}×${det.cols} + จัดเส้นอัตโนมัติแล้ว!`);
      paint();
    });
    q("#obj-append-mode")?.addEventListener("click", () => {
      frameAppendMode = !frameAppendMode;
      paint();
    });
    q("#obj-pose-clear")?.addEventListener("click", () => {
      item[activePoseId] = "";
      if (item.poseFrames) delete item.poseFrames[activePoseId];
      saveWithUndo("ล้างท่านี้แล้ว");
      paint();
    });

    q("#obj-add-tr")?.addEventListener("click", () => {
      item.poseTriggers.push({ when: "near_prop", target: "ตู้เย็น", poseId: "poseChill" });
      paint();
    });
    qa("[data-tr-when]").forEach((s) => (s.onchange = () => { item.poseTriggers[Number(s.dataset.trWhen)].when = s.value; }));
    qa("[data-tr-target]").forEach((inp) => (inp.oninput = () => { item.poseTriggers[Number(inp.dataset.trTarget)].target = inp.value; }));
    qa("[data-tr-pose]").forEach((s) => (s.onchange = () => { item.poseTriggers[Number(s.dataset.trPose)].poseId = s.value; }));
    qa("[data-tr-del]").forEach((b) => (b.onclick = () => { item.poseTriggers.splice(Number(b.dataset.trDel), 1); paint(); }));

    if (coll === "events") {
      q("#ev-trigger")?.addEventListener("change", (ev) => { item.trigger = ev.target.value; });
      q("#ev-lifecycle")?.addEventListener("change", (ev) => { item.lifecycle = ev.target.value; });
      q("#ev-sendch")?.addEventListener("input", (ev) => { item.sendChannel = ev.target.value; });
      q("#ev-recvch")?.addEventListener("input", (ev) => { item.receiveChannel = ev.target.value; });
      q("#ev-weather")?.addEventListener("change", (ev) => { item.changeWeatherId = ev.target.value; });
      q("#ev-rad")?.addEventListener("input", (ev) => { item.radius = Number(ev.target.value); q("#lbl-evrad").textContent = ev.target.value; });
      const syncT = () => {
        item.targets = {
          player: q("#ev-t-player")?.checked ?? true,
          monster: q("#ev-t-mon")?.checked ?? true,
          throwable: q("#ev-t-throw")?.checked ?? false,
        };
      };
      q("#ev-t-player")?.addEventListener("change", syncT);
      q("#ev-t-mon")?.addEventListener("change", syncT);
      q("#ev-t-throw")?.addEventListener("change", syncT);
      q("#ev-throwable")?.addEventListener("change", (ev) => { item.throwable = ev.target.checked; });
    }

    // Sprite sheet click/drag frame picker + Fine Grid Line Editor (1: Auto-Snap, 2: Drag Lines, 3: 4-side Margins)
    const sheetCv = q("#obj-sheet-cv");
    const sheetCtx = sheetCv?.getContext("2d");
    const mainSrc = getMainSrc(item, coll);
    let hoverLine = null;   // { axis: "x"|"y", idx: number }
    let dragLine = null;    // { axis: "x"|"y", idx: number }

    function sheetPointerPos(ev) {
      const rect = sheetCv.getBoundingClientRect();
      const cx = ((ev.clientX - rect.left) / Math.max(1, rect.width)) * sheetCv.width;
      const cy = ((ev.clientY - rect.top) / Math.max(1, rect.height)) * sheetCv.height;
      return { cx, cy, dispScaleX: sheetCv.width / Math.max(1, rect.width), dispScaleY: sheetCv.height / Math.max(1, rect.height) };
    }

    function hitGridLine(ev) {
      const im = mainSrc ? getImage(mainSrc) : null;
      if (!im || !sheetCv) return null;
      const W = im.naturalWidth || 1, H = im.naturalHeight || 1;
      const { xCuts, yCuts } = getGridCuts(item, W, H);
      const { cx, cy, dispScaleX, dispScaleY } = sheetPointerPos(ev);
      const sx = sheetCv.width / W, sy = sheetCv.height / H;
      const tolPx = gridEditMode ? 12 : 5;
      const tolX = tolPx * dispScaleX;
      const tolY = tolPx * dispScaleY;

      let best = null;
      let bestDist = Infinity;
      for (let i = 0; i < xCuts.length; i++) {
        const d = Math.abs(cx - xCuts[i] * sx);
        if (d <= tolX && d < bestDist) { bestDist = d; best = { axis: "x", idx: i }; }
      }
      for (let j = 0; j < yCuts.length; j++) {
        const d = Math.abs(cy - yCuts[j] * sy);
        if (d <= tolY && d < bestDist) { bestDist = d; best = { axis: "y", idx: j }; }
      }
      return best;
    }

    function cellAt(ev) {
      const im = mainSrc ? getImage(mainSrc) : null;
      const cols = Math.max(1, Number(item.cols || 1));
      const rows = Math.max(1, Number(item.rows || 1));
      const { cx, cy } = sheetPointerPos(ev);
      if (!im) {
        return {
          c: Math.max(0, Math.min(cols - 1, Math.floor(cx / (sheetCv.width / cols)))),
          r: Math.max(0, Math.min(rows - 1, Math.floor(cy / (sheetCv.height / rows)))),
        };
      }
      const W = im.naturalWidth || 1, H = im.naturalHeight || 1;
      const { xCuts, yCuts } = getGridCuts(item, W, H);
      const ox = (cx / Math.max(1, sheetCv.width)) * W;
      const oy = (cy / Math.max(1, sheetCv.height)) * H;
      let c = cols - 1;
      for (let i = 0; i < cols; i++) { if (ox < xCuts[i + 1]) { c = i; break; } }
      let r = rows - 1;
      for (let j = 0; j < rows; j++) { if (oy < yCuts[j + 1]) { r = j; break; } }
      return { c: Math.max(0, Math.min(cols - 1, c)), r: Math.max(0, Math.min(rows - 1, r)) };
    }

    let baseFramesBeforeDrag = [];
    function applyDrag(a, b) {
      const picked = [];
      const rStep = a.r <= b.r ? 1 : -1;
      const cStep = a.c <= b.c ? 1 : -1;
      for (let r = a.r; rStep > 0 ? r <= b.r : r >= b.r; r += rStep) {
        for (let c = a.c; cStep > 0 ? c <= b.c : c >= b.c; c += cStep) {
          picked.push([c, r]);
        }
      }
      if (frameAppendMode && baseFramesBeforeDrag.length) {
        const merged = [...baseFramesBeforeDrag];
        for (const [c, r] of picked) {
          if (!merged.some(([mc, mr]) => mc === c && mr === r)) merged.push([c, r]);
        }
        item.poseFrames[activePoseId] = merged;
      } else {
        item.poseFrames[activePoseId] = picked;
      }
      drawGrid();
    }

    function syncPadInputsFromCuts(W, H) {
      const { xCuts, yCuts, cols, rows } = getGridCuts(item, W, H);
      item.gridPad = {
        left: Math.max(0, xCuts[0]),
        right: Math.max(0, W - xCuts[cols]),
        top: Math.max(0, yCuts[0]),
        bottom: Math.max(0, H - yCuts[rows]),
      };
      for (const side of ["top", "bottom", "left", "right"]) {
        const inp = q("#pad-" + side);
        if (inp) inp.value = String(Math.round(item.gridPad[side] || 0));
      }
    }

    function applyMarginChange(side, val) {
      const im = mainSrc ? getImage(mainSrc) : null;
      item.gridPad ??= { top: 0, bottom: 0, left: 0, right: 0 };
      if (!Array.isArray(data.gridPresets)) data.gridPresets = [];
      const clean = Math.max(0, Math.round(Number(val) || 0));
      item.gridPad[side] = clean;
      if (im) {
        const W = im.naturalWidth || 1, H = im.naturalHeight || 1;
        const cols = Math.max(1, Math.round(Number(item.cols || 1)));
        const rows = Math.max(1, Math.round(Number(item.rows || 1)));
        const pL = Math.max(0, Math.min(W - cols * 2, item.gridPad.left || 0));
        const pR = Math.max(0, Math.min(W - cols * 2 - pL, item.gridPad.right || 0));
        const pT = Math.max(0, Math.min(H - rows * 2, item.gridPad.top || 0));
        const pB = Math.max(0, Math.min(H - rows * 2 - pT, item.gridPad.bottom || 0));
        if (side === "left" || side === "right") {
          item.xCuts = remapCutsToPad(item.xCuts, cols, W, pL, W - pR);
        } else {
          item.yCuts = remapCutsToPad(item.yCuts, rows, H, pT, H - pB);
        }
      }
      const inp = q("#pad-" + side);
      if (inp) inp.value = String(item.gridPad[side]);
      drawGrid();
    }

    // Bind Grid Fine-Tune buttons (Auto-Snap, Edit Lines Toggle, Reset, 4-Side 1px Nudge)
    q("#obj-grid-snap")?.addEventListener("click", () => {
      const im = mainSrc ? getImage(mainSrc) : null;
      if (!im) return notify("กรุณาอัปโหลดรูปภาพก่อนครับ");
      const snapped = autoSnapGridCuts(im, item);
      if (!snapped) return notify("ไม่สามารถวิเคราะห์ภาพนี้ได้");
      item.xCuts = snapped.xCuts;
      item.yCuts = snapped.yCuts;
      syncPadInputsFromCuts(im.naturalWidth, im.naturalHeight);
      drawGrid();
      saveWithUndo("จัดเส้นกริดตามช่องว่างอัตโนมัติแล้ว!");
    });
    q("#obj-grid-edit")?.addEventListener("click", () => {
      gridEditMode = !gridEditMode;
      paint();
    });
    q("#obj-grid-reset")?.addEventListener("click", () => {
      item.xCuts = [];
      item.yCuts = [];
      item.gridPad = { top: 0, bottom: 0, left: 0, right: 0 };
      for (const side of ["top", "bottom", "left", "right"]) {
        const inp = q("#pad-" + side);
        if (inp) inp.value = "0";
      }
      drawGrid();
      saveWithUndo("รีเซ็ตเส้นกริดกลับเป็นค่าเริ่มต้นแล้ว");
    });
    qa("[data-pad-step]").forEach((btn) => {
      btn.onclick = () => {
        const [side, delta] = btn.dataset.padStep.split(":");
        const cur = Number(item.gridPad?.[side] || 0);
        applyMarginChange(side, Math.max(0, cur + Number(delta)));
        saveWithUndo(`ปรับขอบ${side === "top" ? "บน" : side === "bottom" ? "ล่าง" : side === "left" ? "ซ้าย" : "ขวา"}เป็น ${item.gridPad[side]}px`);
      };
    });
    qa("[data-pad-inp]").forEach((inp) => {
      inp.oninput = () => applyMarginChange(inp.dataset.padInp, inp.value);
      inp.onchange = () => saveWithUndo("บันทึกขอบตารางแล้ว");
    });

    // Grid Preset Save / Load / Delete
    q("#obj-grid-preset-sel")?.addEventListener("change", (ev) => {
      selectedGridPresetId = ev.target.value;
    });
    q("#obj-grid-save")?.addEventListener("click", () => {
      const im = mainSrc ? getImage(mainSrc) : null;
      if (!im) return notify("กรุณาอัปโหลดรูปภาพก่อนเซฟกริดครับ");
      const defName = `กริด ${item.rows}×${item.cols} (${item.name || "ทั่วไป"})`;
      const name = prompt("ตั้งชื่อชุดกริดที่ต้องการเซฟไว้ใช้ซ้ำ:", defName);
      if (!name?.trim()) return;
      const W = im.naturalWidth || 1, H = im.naturalHeight || 1;
      const { xCuts, yCuts, cols, rows } = getGridCuts(item, W, H);
      data.gridPresets ??= [];
      const gp = {
        id: "grid_" + Date.now().toString(36),
        name: name.trim(),
        rows,
        cols,
        xCuts: [...xCuts],
        yCuts: [...yCuts],
        gridPad: { ...(item.gridPad || { top: 0, bottom: 0, left: 0, right: 0 }) },
        origW: W,
        origH: H,
      };
      data.gridPresets.push(gp);
      selectedGridPresetId = gp.id;
      saveWithUndo(`เซฟชุดกริด "${gp.name}" แล้ว!`);
      paint();
    });
    q("#obj-grid-load")?.addEventListener("click", () => {
      const gid = q("#obj-grid-preset-sel")?.value || selectedGridPresetId;
      const gp = (data.gridPresets || []).find((g) => g.id === gid);
      if (!gp) return notify("เลือกชุดกริดที่ต้องการโหลดก่อนครับ");
      const im = mainSrc ? getImage(mainSrc) : null;
      item.rows = gp.rows;
      item.cols = gp.cols;
      if (im && gp.origW && gp.origH) {
        const sx = im.naturalWidth / gp.origW;
        const sy = im.naturalHeight / gp.origH;
        item.xCuts = (gp.xCuts || []).map((v) => Math.max(0, Math.min(im.naturalWidth, Math.round(v * sx))));
        item.yCuts = (gp.yCuts || []).map((v) => Math.max(0, Math.min(im.naturalHeight, Math.round(v * sy))));
        syncPadInputsFromCuts(im.naturalWidth, im.naturalHeight);
      } else {
        item.xCuts = [...(gp.xCuts || [])];
        item.yCuts = [...(gp.yCuts || [])];
        item.gridPad = { ...(gp.gridPad || { top: 0, bottom: 0, left: 0, right: 0 }) };
      }
      saveWithUndo(`โหลดกริด "${gp.name}" (${gp.rows}×${gp.cols}) แล้ว!`);
      paint();
    });
    q("#obj-grid-del-preset")?.addEventListener("click", () => {
      const gid = q("#obj-grid-preset-sel")?.value || selectedGridPresetId;
      const gp = (data.gridPresets || []).find((g) => g.id === gid);
      if (!gp) return notify("เลือกชุดกริดที่ต้องการลบก่อนครับ");
      if (!confirm(`ลบชุดกริด "${gp.name}"?`)) return;
      data.gridPresets = (data.gridPresets || []).filter((g) => g.id !== gid);
      selectedGridPresetId = "";
      saveWithUndo("ลบชุดกริดแล้ว");
      paint();
    });

    // Frame Tray Collector & Sheet Packer
    function addCellsToTray(cells) {
      const im = mainSrc ? getImage(mainSrc) : null;
      if (!im) return notify("กรุณาอัปโหลดรูปภาพก่อนครับ");
      if (!cells.length) return notify("ยังไม่ได้เลือกเฟรมบนตารางครับ");
      let added = 0;
      for (const [fc, fr] of cells) {
        const { sx, sy, sw, sh } = getCellRect(item, im, fc, fr);
        const extracted = extractFrameCanvas(im, mainSrc, sx, sy, sw, sh, item.bgMode || "alpha", autoCenterPreview);
        frameTray.push({
          id: "tf_" + Date.now().toString(36) + "_" + added,
          dataUrl: extracted.dataUrl,
          w: extracted.w,
          h: extracted.h,
          label: `${item.name || item.id} [${fr + 1},${fc + 1}]`,
        });
        added++;
      }
      notify(`เก็บเข้าถาดแล้ว +${added} เฟรม (รวม ${frameTray.length} เฟรม)`);
      paint();
    }

    q("#tray-add-sel")?.addEventListener("click", () => {
      const selCells = item.poseFrames?.[activePoseId] || [];
      if (!selCells.length) return notify("ลากคลุมเฟรมบนตารางก่อนกดเก็บครับ");
      addCellsToTray(selCells);
    });
    q("#tray-add-all")?.addEventListener("click", () => {
      const cols = Math.max(1, Math.round(Number(item.cols || 1)));
      const rows = Math.max(1, Math.round(Number(item.rows || 1)));
      const allCells = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) allCells.push([c, r]);
      addCellsToTray(allCells);
    });
    q("#tray-clear")?.addEventListener("click", () => {
      if (!frameTray.length) return;
      frameTray = [];
      notify("ล้างถาดรวบรูปแล้ว");
      paint();
    });
    qa("[data-tray-rm]").forEach((btn) => {
      btn.onclick = () => {
        frameTray.splice(Number(btn.dataset.trayRm), 1);
        paint();
      };
    });
    q("#tray-cols")?.addEventListener("input", (ev) => {
      trayColsPerRow = Math.max(1, Math.min(16, Math.round(Number(ev.target.value) || 8)));
    });
    q("#tray-export-png")?.addEventListener("click", async () => {
      const packed = await packTrayToSheet(frameTray, trayColsPerRow, 4);
      if (!packed) return notify("ถาดยังว่างอยู่ครับ");
      const a = document.createElement("a");
      a.href = packed.dataUrl;
      a.download = `${(item.id || "sheet").replace(/[^a-zA-Z0-9_-]/g, "")}_${packed.rows}x${packed.cols}.png`;
      a.click();
      notify(`รวบและดาวน์โหลด PNG (${packed.rows}×${packed.cols} รวม ${packed.count} เฟรม) แล้ว!`);
    });
    q("#tray-apply-item")?.addEventListener("click", async () => {
      const packed = await packTrayToSheet(frameTray, trayColsPerRow, 4);
      if (!packed) return notify("ถาดยังว่างอยู่ครับ");
      item[srcKey] = packed.dataUrl;
      if (coll === "items") { item.image = packed.dataUrl; item.sprite = packed.dataUrl; }
      item.rows = packed.rows;
      item.cols = packed.cols;
      item.bgMode = "alpha";
      if (coll === "spriteSheets") item.blend = "alpha";
      item.xCuts = [];
      item.yCuts = [];
      item.gridPad = { top: 0, bottom: 0, left: 0, right: 0 };
      item.poseFrames = {};
      saveWithUndo(`รวบรูป ${packed.count} เฟรม (${packed.rows}×${packed.cols}) แทนที่ให้ "${item.name}" แล้ว!`);
      paint();
    });

    function drawGrid() {
      if (!sheetCv || !sheetCtx) return;
      const im = mainSrc ? getImage(mainSrc) : null;
      if (!im) {
        sheetCv.width = 580; sheetCv.height = 140;
        sheetCtx.fillStyle = "#0f172a";
        sheetCtx.fillRect(0, 0, sheetCv.width, sheetCv.height);
        sheetCtx.fillStyle = "#64748b";
        sheetCtx.font = "13px Tahoma";
        sheetCtx.textAlign = "center";
        sheetCtx.fillText("กดปุ่ม '📤 เปลี่ยนรูปภาพ / อัปโหลดสไปรต์ชีต' ด้านบนเพื่อแสดงตารางเลือกเฟรม", 290, 74);
        return;
      }
      const maxW = 780;
      const sc = Math.min(1, maxW / im.naturalWidth);
      sheetCv.width = Math.round(im.naturalWidth * sc);
      sheetCv.height = Math.round(im.naturalHeight * sc);
      sheetCtx.clearRect(0, 0, sheetCv.width, sheetCv.height);
      sheetCtx.drawImage(im, 0, 0, sheetCv.width, sheetCv.height);

      const W = im.naturalWidth || 1, H = im.naturalHeight || 1;
      const { xCuts, yCuts, cols, rows } = getGridCuts(item, W, H);
      const sx = sheetCv.width / W, sy = sheetCv.height / H;

      // Shade cropped outer margins (Feature 3 visual feedback)
      sheetCtx.fillStyle = "rgba(2, 6, 23, 0.55)";
      if (xCuts[0] > 0) sheetCtx.fillRect(0, 0, xCuts[0] * sx, sheetCv.height);
      if (xCuts[cols] < W) sheetCtx.fillRect(xCuts[cols] * sx, 0, sheetCv.width - xCuts[cols] * sx, sheetCv.height);
      if (yCuts[0] > 0) sheetCtx.fillRect(xCuts[0] * sx, 0, (xCuts[cols] - xCuts[0]) * sx, yCuts[0] * sy);
      if (yCuts[rows] < H) sheetCtx.fillRect(xCuts[0] * sx, yCuts[rows] * sy, (xCuts[cols] - xCuts[0]) * sx, sheetCv.height - yCuts[rows] * sy);

      // Selected cells overlay + order numbers
      const selCells = item.poseFrames?.[activePoseId] || [];
      sheetCtx.fillStyle = "rgba(56, 189, 248, 0.34)";
      selCells.forEach(([c, r], idx) => {
        if (c < 0 || c >= cols || r < 0 || r >= rows) return;
        const rx = xCuts[c] * sx, ry = yCuts[r] * sy;
        const rw = (xCuts[c + 1] - xCuts[c]) * sx, rh = (yCuts[r + 1] - yCuts[r]) * sy;
        sheetCtx.fillRect(rx, ry, rw, rh);
        sheetCtx.fillStyle = "#facc15";
        sheetCtx.font = "bold 11px Tahoma";
        sheetCtx.textAlign = "left";
        sheetCtx.fillText(String(idx + 1), rx + 3, ry + 13);
        sheetCtx.fillStyle = "rgba(56, 189, 248, 0.34)";
      });

      // Draw vertical & horizontal grid lines (highlight hovered/dragged line)
      const activeL = dragLine || hoverLine;
      for (let i = 0; i <= cols; i++) {
        const isHi = activeL && activeL.axis === "x" && activeL.idx === i;
        const isOuter = i === 0 || i === cols;
        sheetCtx.strokeStyle = isHi ? "#38bdf8" : isOuter ? "rgba(74, 222, 128, 0.85)" : "rgba(250, 204, 21, 0.78)";
        sheetCtx.lineWidth = isHi ? 2.5 : isOuter ? 1.5 : 1;
        const lx = xCuts[i] * sx;
        sheetCtx.beginPath(); sheetCtx.moveTo(lx, yCuts[0] * sy); sheetCtx.lineTo(lx, yCuts[rows] * sy); sheetCtx.stroke();
      }
      for (let j = 0; j <= rows; j++) {
        const isHi = activeL && activeL.axis === "y" && activeL.idx === j;
        const isOuter = j === 0 || j === rows;
        sheetCtx.strokeStyle = isHi ? "#38bdf8" : isOuter ? "rgba(74, 222, 128, 0.85)" : "rgba(250, 204, 21, 0.78)";
        sheetCtx.lineWidth = isHi ? 2.5 : isOuter ? 1.5 : 1;
        const ly = yCuts[j] * sy;
        sheetCtx.beginPath(); sheetCtx.moveTo(xCuts[0] * sx, ly); sheetCtx.lineTo(xCuts[cols] * sx, ly); sheetCtx.stroke();
      }
    }

    if (sheetCv) {
      sheetCv.onpointerdown = (ev) => {
        if (!mainSrc) return;
        const hit = hitGridLine(ev);
        if (hit) {
          const im = getImage(mainSrc);
          if (!im) return;
          const { xCuts, yCuts } = getGridCuts(item, im.naturalWidth, im.naturalHeight);
          item.xCuts = xCuts;
          item.yCuts = yCuts;
          dragLine = hit;
          sheetCv.setPointerCapture?.(ev.pointerId);
          drawGrid();
          return;
        }
        if (gridEditMode) return;
        dragging = true;
        baseFramesBeforeDrag = Array.isArray(item.poseFrames?.[activePoseId]) ? [...item.poseFrames[activePoseId]] : [];
        dragStart = cellAt(ev);
        applyDrag(dragStart, dragStart);
      };
      sheetCv.onpointermove = (ev) => {
        if (dragLine) {
          const im = mainSrc ? getImage(mainSrc) : null;
          if (!im) return;
          const W = im.naturalWidth || 1, H = im.naturalHeight || 1;
          const { cx, cy } = sheetPointerPos(ev);
          if (dragLine.axis === "x") {
            const arr = item.xCuts;
            const i = dragLine.idx;
            const lo = i === 0 ? 0 : arr[i - 1] + 2;
            const hi = i === arr.length - 1 ? W : arr[i + 1] - 2;
            arr[i] = Math.max(lo, Math.min(hi, Math.round((cx / Math.max(1, sheetCv.width)) * W)));
          } else {
            const arr = item.yCuts;
            const j = dragLine.idx;
            const lo = j === 0 ? 0 : arr[j - 1] + 2;
            const hi = j === arr.length - 1 ? H : arr[j + 1] - 2;
            arr[j] = Math.max(lo, Math.min(hi, Math.round((cy / Math.max(1, sheetCv.height)) * H)));
          }
          syncPadInputsFromCuts(W, H);
          drawGrid();
          return;
        }
        if (dragging && dragStart) {
          applyDrag(dragStart, cellAt(ev));
          return;
        }
        const hit = hitGridLine(ev);
        const changed = (hit?.axis !== hoverLine?.axis) || (hit?.idx !== hoverLine?.idx);
        hoverLine = hit;
        sheetCv.style.cursor = hit ? (hit.axis === "x" ? "ew-resize" : "ns-resize") : (gridEditMode ? "default" : "crosshair");
        if (changed) drawGrid();
      };
      const done = () => {
        if (dragLine) {
          dragLine = null;
          drawGrid();
          saveWithUndo("ปรับตำแหน่งเส้นกริดเรียบร้อย!");
          return;
        }
        if (!dragging) return;
        dragging = false;
        dragStart = null;
        saveWithUndo("เลือกเฟรมให้ท่านี้แล้ว (" + (item.poseFrames?.[activePoseId]?.length || 0) + " เฟรม)");
      };
      sheetCv.onpointerup = done;
      sheetCv.onpointerleave = () => {
        if (!dragLine) { hoverLine = null; drawGrid(); }
        if (dragging) done();
      };
    }

    // Live animation preview loop with Foot Anchor line
    const prevCv = q("#obj-prev-cv");
    const prevCtx = prevCv?.getContext("2d");
    let lastT = performance.now();
    let elapsed = 0;
    let lastGridKey = "";

    function tick(now) {
      if (!prevCv || !prevCv.isConnected) return;
      try {
        const dt = Math.max(0, Math.min(0.1, (now - lastT) / 1000));
        lastT = now;
        if (!previewPaused) elapsed = Math.max(0, elapsed + dt);

        prevCtx.clearRect(0, 0, prevCv.width, prevCv.height);
        const groundY = prevCv.height - 34;

        // Ground strip + Green Foot Anchor line
        prevCtx.fillStyle = "rgba(30, 41, 59, 0.7)";
        prevCtx.fillRect(0, groundY, prevCv.width, prevCv.height - groundY);
        prevCtx.strokeStyle = "#4ade80";
        prevCtx.lineWidth = 2;
        prevCtx.beginPath();
        prevCtx.moveTo(0, groundY);
        prevCtx.lineTo(prevCv.width, groundY);
        prevCtx.stroke();

        const directUrl = item[activePoseId] || "";
        const im = getImage(directUrl || mainSrc);
        if (im && im.naturalWidth > 0 && im.naturalHeight > 0) {
          const gk = (directUrl || mainSrc).slice(0, 64) + "|" + im.naturalWidth + "x" + im.naturalHeight + "|" + item.rows + "x" + item.cols;
          if (!directUrl && gk !== lastGridKey) { lastGridKey = gk; drawGrid(); }
          const cols = directUrl ? 1 : Math.max(1, Number(item.cols || 1));
          const rows = directUrl ? 1 : Math.max(1, Number(item.rows || 1));
          const rawFrames = directUrl
            ? [[0, 0]]
            : (item.poseFrames?.[activePoseId]?.length ? item.poseFrames[activePoseId] : Array.from({ length: cols }, (_, c) => [c, 0]));
          const frames = rawFrames.length ? rawFrames : [[0, 0]];
          const fps = Math.max(1, Number(item.fps || 8));
          const fIdx = ((Math.floor(elapsed * fps) % frames.length) + frames.length) % frames.length;
          const pair = frames[fIdx] || [0, 0];
          const fc = Math.max(0, Math.min(cols - 1, Number(pair[0]) || 0));
          const fr = Math.max(0, Math.min(rows - 1, Number(pair[1]) || 0));
          const cellRect = directUrl
            ? { sx: 0, sy: 0, sw: im.naturalWidth, sh: im.naturalHeight }
            : getCellRect(item, im, fc, fr);
          const { sx: srcX, sy: srcY, sw, sh } = cellRect;
          const targetH = 132 * Math.max(0.3, Math.min(2.5, Number(item.scale || 1)));
          const sc = targetH / (sh || 132);
          const dw = sw * sc, dh = sh * sc;
          const cx = prevCv.width / 2 + Number(item.offsetX || 0);
          const cy = groundY + Number(item.offsetY || 0) + Number(item.footOffsetY || 0);
          let dx = cx - dw / 2;
          let dy = cy - dh;
          if (autoCenterPreview) {
            const box = getFrameContentBox(im, directUrl || mainSrc, srcX, srcY, sw, sh, item.bgMode || "alpha");
            dx = cx - box.cx * sc;
            dy = cy - box.bottomY * sc;
          }
          drawKeyedFrame(prevCtx, im, directUrl || mainSrc, srcX, srcY, sw, sh, dx, dy, dw, dh, item.bgMode || "alpha");
        } else if (item.icon) {
          prevCtx.font = "54px sans-serif";
          prevCtx.textAlign = "center";
          prevCtx.fillText(item.icon, prevCv.width / 2, groundY - 26);
        }

        if (showFxPreview && item.linkedEffectId) {
          const sh = (data.spriteSheets || []).find((s) => s.id === item.linkedEffectId);
          const fxIm = sh?.image ? getImage(sh.image) : null;
          if (fxIm && fxIm.naturalWidth > 0 && fxIm.naturalHeight > 0) {
            const fxCols = Math.max(1, Number(sh.cols || 1));
            const fxRows = Math.max(1, Number(sh.rows || 1));
            const fc = ((Math.floor(elapsed * (sh.fps || 10)) % fxCols) + fxCols) % fxCols;
            const sw = fxIm.naturalWidth / fxCols;
            const sy = fxIm.naturalHeight / fxRows;
            drawKeyedFrame(prevCtx, fxIm, sh.image, fc * sw, 0, sw, sy, prevCv.width / 2 - 48, groundY - 108, 96, 96, sh.bgMode || (sh.blend === "screen" ? "black" : "alpha"));
          }
        }
      } catch {}
      rafId = requestAnimationFrame(tick);
    }
    drawGrid();
    rafId = requestAnimationFrame(tick);
  }

  function bindStageEvents(item) {
    const q = (s) => container.querySelector(s);
    const qa = (s) => container.querySelectorAll(s);

    const drawStagePrev = () => {
      const cv = q("#st-prev-cv");
      if (!cv) return;
      const ctx = cv.getContext("2d");
      const w = cv.width, h = cv.height;
      ctx.clearRect(0, 0, w, h);
      const bgIm = getImage(item.background) || getImage(globalThis.DSF_MEDIA?.[item.theme]) || getImage(globalThis.DSF_MEDIA?.yard);
      if (bgIm) {
        const sc = Math.max(0.5, Number(item.bgScale ?? 1));
        const ox = Number(item.bgOffsetX ?? 0) * (w / 1280) + (w - w * sc) / 2;
        const oy = Number(item.bgOffsetY ?? 0) * (h / 720) + (h - h * sc) / 2;
        ctx.drawImage(bgIm, ox, oy, w * sc, h * sc);
      } else {
        ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, w, h);
      }
      // Active weather tint preview
      const wObj = (data.weathers || WEATHER_PRESETS).find((x) => x.id === item.weatherId);
      if (wObj?.tint) { ctx.fillStyle = wObj.tint; ctx.fillRect(0, 0, w, h); }
      if (wObj?.darkness > 0) { ctx.fillStyle = `rgba(2,6,23,${Math.min(0.75, wObj.darkness * 0.6)})`; ctx.fillRect(0, 0, w, h); }

      // Walkable floor belt & depth perspective indicator
      const is25d = (item.viewMode || "2.5d") === "2.5d";
      const minY = Math.round(h * 0.58), maxY = Math.round(h * 0.94);
      ctx.save();
      ctx.strokeStyle = is25d ? "#facc15" : "#38bdf8";
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 5]);
      ctx.strokeRect(24, minY, w - 48, maxY - minY);
      ctx.fillStyle = is25d ? "rgba(250,204,21,0.08)" : "rgba(56,189,248,0.08)";
      ctx.fillRect(24, minY, w - 48, maxY - minY);
      ctx.restore();

      // Depth scale demo dots (back row smaller vs front row larger if enabled)
      const backScale = item.depthScale !== false ? 0.68 : 1.0;
      const drawActorDot = (x, y, col, label, sc) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.scale(sc, sc);
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.arc(0, -18, 12, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#0f172a"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#fff"; ctx.font = "bold 11px Tahoma"; ctx.textAlign = "center";
        ctx.fillText(label, 0, -34);
        ctx.restore();
      };
      drawActorDot(120, minY + 35, "#38bdf8", "ผู้เล่น (ไกล)", backScale);
      drawActorDot(180, maxY - 14, "#38bdf8", "ผู้เล่น (ใกล้)", 1.0);
      drawActorDot(390, minY + 55, "#f97316", "มอนสเตอร์", (backScale + 1) / 2);
      drawActorDot(530, (minY + maxY) / 2 + 12, "#ef4444", "👹 บอส", 1.25);

      const sum = q("#st-prev-sum");
      if (sum) sum.textContent = `${is25d ? "2.5D" : "2D"} · ${item.depthScale !== false ? "เดินลึกตัวเล็กลง" : "ขนาดเท่าเดิม"} · ${item.waves || 5} Waves · Lv.${item.monsterMinLv || 1}–${item.monsterMaxLv || 10} · ${wObj?.name || "ปกติ"}`;
    };

    qa("[data-sg-genre]").forEach((card) => {
      card.onclick = () => {
        const g = STAGE_GENRE_TEMPLATES.find((x) => x.id === card.dataset.sgGenre);
        if (!g) return;
        Object.assign(item, {
          genre: g.id,
          viewMode: g.viewMode,
          depthScale: g.depthScale,
          gravity: g.gravity,
          allowJump: g.allowJump,
          allowThrow: g.allowThrow,
          allowStand: g.allowStand,
          allowSkill: g.allowSkill,
          allowWeather: g.allowWeather,
          allowDrop: g.allowDrop,
          npcPopupEnabled: g.npcPopupEnabled,
          ...(g.npcDialogTitle ? { npcDialogTitle: g.npcDialogTitle, npcDialogPrompt: g.npcDialogPrompt } : {}),
        });
        saveWithUndo("ตั้งค่าด่านเป็นแนว '" + g.name + "' แล้ว!");
        paint();
      };
    });
    const bindSl = (id, key, lbl, suf = "") => {
      q(id)?.addEventListener("input", (ev) => {
        item[key] = Number(ev.target.value);
        if (q(lbl)) q(lbl).textContent = item[key] + suf;
        drawStagePrev();
      });
    };
    bindSl("#sl-bgx", "bgOffsetX", "#lbl-bgx", "px");
    bindSl("#sl-bgy", "bgOffsetY", "#lbl-bgy", "px");
    bindSl("#sl-bgs", "bgScale", "#lbl-bgs", "x");
    bindSl("#sl-grav", "gravity", "#lbl-grav");
    bindSl("#sl-wind", "windStrength", "#lbl-wind");
    bindSl("#sl-waves", "waves", "#lbl-waves");
    bindSl("#sl-mlv1", "monsterMinLv", "#lbl-mlv1");
    bindSl("#sl-mlv2", "monsterMaxLv", "#lbl-mlv2");
    bindSl("#sl-mcnt", "monsterSpawnCount", "#lbl-mcnt");
    q("#st-oob")?.addEventListener("change", (ev) => { item.outOfBoundsMode = ev.target.value; });
    q("#st-wdir")?.addEventListener("change", (ev) => { item.windDirection = ev.target.value; });
    q("#st-boss")?.addEventListener("change", (ev) => { item.boss = ev.target.value; });
    q("#st-weather")?.addEventListener("change", (ev) => { item.weatherId = ev.target.value; drawStagePrev(); });
    q("#st-depth")?.addEventListener("change", (ev) => { item.depthScale = ev.target.checked; drawStagePrev(); });
    qa("[data-st-view]").forEach((b) => (b.onclick = () => { item.viewMode = b.dataset.stView; paint(); }));
    qa("[data-st-tog]").forEach((cb) => (cb.onchange = () => { item[cb.dataset.stTog] = cb.checked; if (cb.dataset.stTog === "npcPopupEnabled") paint(); }));
    q("#st-npc-title")?.addEventListener("input", (ev) => { item.npcDialogTitle = ev.target.value; });
    q("#st-npc-prompt")?.addEventListener("input", (ev) => { item.npcDialogPrompt = ev.target.value; });
    qa("[data-st-mon]").forEach((b) => (b.onclick = () => {
      item.pool = Array.isArray(item.pool) ? [...item.pool] : [];
      const mid = b.dataset.stMon;
      if (item.pool.includes(mid)) item.pool = item.pool.filter((x) => x !== mid);
      else item.pool.push(mid);
      paint();
    }));
    q("#st-rand-mon")?.addEventListener("click", () => {
      const mons = (data.monsters || []).filter((m) => m.enabled !== false);
      item.pool = mons.sort(() => Math.random() - 0.5).slice(0, 4).map((m) => m.id);
      saveWithUndo("สุ่มมอนสเตอร์เข้าด่านแล้ว!");
      paint();
    });
    q("#st-rand-boss")?.addEventListener("click", () => {
      const bs = data.bosses || [];
      if (bs.length) item.boss = bs[Math.floor(Math.random() * bs.length)].id;
      saveWithUndo("สุ่มบอสประจำด่านแล้ว!");
      paint();
    });
    q("#st-rand-all")?.addEventListener("click", () => {
      item.gravity = Number((0.45 + Math.random() * 1.4).toFixed(2));
      item.windStrength = Math.floor(Math.random() * 14) * 10;
      item.waves = 3 + Math.floor(Math.random() * 5);
      item.monsterMinLv = 1 + Math.floor(Math.random() * 8);
      item.monsterMaxLv = item.monsterMinLv + 5 + Math.floor(Math.random() * 15);
      const ws = data.weathers || WEATHER_PRESETS;
      if (ws.length) item.weatherId = ws[Math.floor(Math.random() * ws.length)].id;
      saveWithUndo("สุ่มการตั้งค่าด่านทั้งหมดแล้ว!");
      paint();
    });
    drawStagePrev();
    const bgRetry = setInterval(() => {
      if (!q("#st-prev-cv")) return clearInterval(bgRetry);
      drawStagePrev();
    }, 350);
    setTimeout(() => clearInterval(bgRetry), 2500);
  }

  function bindOverlayEvents(item) {
    const q = (s) => container.querySelector(s);
    const sync = () => {
      const card = q("#ov-live-card");
      if (!card) return;
      card.style.borderColor = item.borderColor || "#38bdf8";
      card.style.background = item.transparent ? "transparent" : (item.bgColor || "#0f172a");
      card.style.opacity = String(item.opacity ?? 0.92);
      const b = card.querySelector("b"), sm = card.querySelector("small");
      if (b) b.textContent = item.title || item.name || "";
      if (sm) sm.textContent = item.text || "";
    };
    q("#ov-title")?.addEventListener("input", (ev) => { item.title = ev.target.value; sync(); });
    q("#ov-text")?.addEventListener("input", (ev) => { item.text = ev.target.value; sync(); });
    q("#ov-mode")?.addEventListener("change", (ev) => { item.mode = ev.target.value; });
    q("#ov-fx")?.addEventListener("change", (ev) => { item.effect = ev.target.value; });
    q("#ov-dur")?.addEventListener("input", (ev) => { item.duration = Number(ev.target.value); q("#lbl-ovdur").textContent = ev.target.value + "s"; });
    q("#ov-op")?.addEventListener("input", (ev) => { item.opacity = Number(ev.target.value); q("#lbl-ovop").textContent = ev.target.value; sync(); });
    q("#ov-bgcol")?.addEventListener("input", (ev) => { item.bgColor = ev.target.value; sync(); });
    q("#ov-bdcol")?.addEventListener("input", (ev) => { item.borderColor = ev.target.value; sync(); });
    q("#ov-trans")?.addEventListener("change", (ev) => { item.transparent = ev.target.checked; sync(); });
    q("#ov-replay")?.addEventListener("click", () => {
      const card = q("#ov-live-card");
      if (!card) return;
      const fx = item.effect || "pop_bounce";
      const kf = fx === "shake_hard"
        ? [{ transform: "translateX(-10px)" }, { transform: "translateX(10px)" }, { transform: "translateX(-6px)" }, { transform: "translateX(0)" }]
        : fx === "diagonal_cut"
        ? [{ transform: "translate(-120px,-60px) scale(0.8)", opacity: 0 }, { transform: "translate(0,0) scale(1)", opacity: 1 }]
        : [{ transform: "scale(0.6)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1 }, { transform: "scale(1)", opacity: 1 }];
      card.animate?.(kf, { duration: 420, easing: "ease-out" });
    });
  }

  paint();
}
