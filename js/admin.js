/**
 * Deaw School Fighter — Admin Studio Controller (v0.9.15)
 * - Removed Asset Bucket (ถังรวมรูปภาพ)
 * - Per-page UI Config Studio with live window preview, drag-to-resize + sliders, per-button enable toggle & rename
 * - Scroll preservation across every tab and action
 * - Collapsible cards (▾ ย่อ / ▸ ขยาย) on every panel
 */
import { DEFAULTS, clone } from "./data.js";
import { getImage } from "./render.js";
import * as store from "./store.js";
import {
  UI_CLICK_EFFECTS,
  UI_WINDOW_STYLES,
  DEFAULT_UI_CONFIG,
  DEFAULT_MENU_LABELS,
  MENU_LABEL_THAI,
  applyGlobalUiTheme,
  spawnButtonClickFx,
} from "./ui-fx.js";
import {
  ensureStudioData,
  UI_PAGE_DEFINITIONS,
  captureScrollState,
  restoreScrollState,
  isPanelCollapsed,
  collapseBtnHtml,
  bindCollapseButtons,
} from "./studio-presets.js";
import { OBJECT_CATS, esc, renderObjectStudio, compressImageIfEnabled } from "./studio-objects.js";
import { renderBindingHub, renderWeatherStudio } from "./studio-bind.js";

export function adminView(root, cfg, onExit, notify, onSaved, onLab) {
  const data = clone(cfg);
  ensureStudioData(data);
  data.uiConfig = { ...clone(DEFAULT_UI_CONFIG), ...(data.uiConfig || {}) };
  data.uiConfig.menuLabels = { ...DEFAULT_MENU_LABELS, ...(data.uiConfig.menuLabels || {}) };
  data.uiConfig.pages = data.uiConfig.pages && typeof data.uiConfig.pages === "object" ? data.uiConfig.pages : {};
  data.audio ??= [];

  let activeTab = "objects"; // objects | binding | weather | uiConfig | settings | flags | users
  let objectCat = "looks";
  let bindInit = { coll: "looks", id: "" };
  let uiPageKey = "login";
  let uiHideDisabledInPrev = false;
  let useWebP = true;
  let undoStack = [];

  function pushUndo() {
    try {
      undoStack.push(JSON.stringify(data));
      if (undoStack.length > 20) undoStack.shift();
    } catch {}
  }

  async function saveWithUndo(msg = "บันทึกแล้ว!") {
    try {
      pushUndo();
      for (const [k, v] of Object.entries(data)) {
        if (!Array.isArray(v)) continue;
        const seen = new Set();
        data[k] = v.filter((row) => {
          if (!row || typeof row.id !== "string") return true;
          if (seen.has(row.id)) return false;
          seen.add(row.id);
          return true;
        });
      }
      await store.saveConfig(data);
      onSaved(clone(data));
      if (msg) notify(msg);
      updateUndoBtn();
      try {
        if (localStorage.getItem("dsf-gh-token")) {
          pushConfigToGitHub({ auto: true });
        }
      } catch {}
    } catch (err) {
      notify("บันทึกไม่สำเร็จ: " + (err?.message || err));
    }
  }

  function updateUndoBtn() {
    const b = root.querySelector("#dsf-undo-btn");
    if (b) {
      b.disabled = undoStack.length === 0;
      b.textContent = `↩️ ย้อนกลับ (${undoStack.length})`;
    }
  }

  async function pushConfigToGitHub({ auto = false } = {}) {
    const owner = "nongdeaw18";
    const repo = "deaw-school-fighter-v0.9.7";
    const branch = "main";
    const path = "config/dsf-config.json";
    const tokenKey = "dsf-gh-token";
    let token = "";
    try { token = localStorage.getItem(tokenKey) || ""; } catch {}
    if (!token) {
      if (auto) return;
      const entered = window.prompt("กรอก GitHub Personal Access Token (สิทธิ์ Contents: Read and write) สำหรับอัปโหลดขึ้น GitHub\n(ระบบจะจำไว้เฉพาะในเบราว์เซอร์เครื่องนี้):");
      if (!entered || !entered.trim()) return notify("ยกเลิกการอัปโหลดขึ้น GitHub");
      token = entered.trim();
      try { localStorage.setItem(tokenKey, token); } catch {}
    }
    const btn = root.querySelector("#st-push-gh");
    const prevText = btn ? btn.textContent : "";
    if (btn) { btn.disabled = true; btn.textContent = "⏳ กำลังอัปโหลด..."; }
    try {
      const out = { ...data, exportedAt: Date.now(), studioVersion: "0.9.15" };
      const jsonStr = JSON.stringify(out, null, 2);
      const apiUrl = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
      const headers = {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
      };
      let sha = undefined;
      const getRes = await fetch(`${apiUrl}?ref=${branch}`, { headers, cache: "no-store" });
      if (getRes.status === 401 || getRes.status === 403) {
        try { localStorage.removeItem(tokenKey); } catch {}
        throw new Error("GitHub Token ไม่ถูกต้องหรือไม่มีสิทธิ์เขียน repo (ล้างค่าที่จำไว้แล้ว ลองกดใหม่)");
      }
      if (getRes.ok) {
        const info = await getRes.json();
        sha = info.sha;
      }
      const bytes = new TextEncoder().encode(jsonStr);
      let bin = "";
      for (let i = 0; i < bytes.length; i += 0x8000) {
        bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      }
      const putRes = await fetch(apiUrl, {
        method: "PUT",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "Update config/dsf-config.json via Admin Studio",
          content: btoa(bin),
          branch,
          ...(sha ? { sha } : {}),
        }),
      });
      if (!putRes.ok) {
        let detail = "";
        try { const j = await putRes.json(); detail = j.message || ""; } catch {}
        if (putRes.status === 401 || putRes.status === 403) {
          try { localStorage.removeItem(tokenKey); } catch {}
        }
        throw new Error(`HTTP ${putRes.status} ${detail}`.trim());
      }
      data.exportedAt = out.exportedAt;
      await store.saveConfig(data);
      notify("✅ อัปโหลดขึ้น GitHub สำเร็จ! รอ ~30-60 วินาทีให้ทุกเบราว์เซอร์อัปเดต");
    } catch (err) {
      notify("อัปโหลดขึ้น GitHub ไม่สำเร็จ: " + (err?.message || err));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = prevText || "🚀 อัปขึ้น GitHub"; }
    }
  }

  function exportFullConfig() {
    const out = { ...data, exportedAt: Date.now(), studioVersion: "0.9.15" };
    const blob = new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "dsf-config.json";
    a.click();
    URL.revokeObjectURL(a.href);
    notify("ดาวน์โหลด dsf-config.json แล้ว — นำไปวางใน config/ แล้วอัปขึ้น GitHub!");
  }

  function exportPack(packKey) {
    const pack = { _dsfPack: true, packKey, exportedAt: Date.now() };
    if (packKey === "presets") {
      pack.customPresets = data.customPresets || [];
      pack.customStatuses = data.customStatuses || [];
      pack.comboTags = data.comboTags || [];
      pack.userTemplates = data.userTemplates || [];
    } else if (packKey === "monsters") {
      pack.monsters = data.monsters || [];
      pack.bosses = data.bosses || [];
    } else {
      pack[packKey] = data[packKey] || [];
    }
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `pack-${packKey}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    notify(`ดาวน์โหลด pack-${packKey}.json แล้ว!`);
  }

  function getCount(k) {
    if (k === "monsters") return (data.monsters?.length || 0) + (data.bosses?.length || 0);
    return Array.isArray(data[k]) ? data[k].length : 0;
  }

  function getPageConfig(ui, pageDef) {
    ui.pages = ui.pages && typeof ui.pages === "object" ? ui.pages : {};
    if (!ui.pages[pageDef.key]) {
      ui.pages[pageDef.key] = {
        widthPct: pageDef.windowW,
        heightPct: pageDef.windowH,
        title: pageDef.defaultTitle,
        buttons: {},
      };
    }
    const pc = ui.pages[pageDef.key];
    pc.widthPct = Math.max(35, Math.min(100, Number(pc.widthPct ?? pageDef.windowW)));
    pc.heightPct = Math.max(35, Math.min(100, Number(pc.heightPct ?? pageDef.windowH)));
    pc.title ??= pageDef.defaultTitle;
    pc.buttons = pc.buttons && typeof pc.buttons === "object" ? pc.buttons : {};
    for (const b of pageDef.buttons) {
      if (!pc.buttons[b.id]) {
        const initLabel = b.labelKey && ui.menuLabels?.[b.labelKey] ? ui.menuLabels[b.labelKey] : b.label;
        pc.buttons[b.id] = { enabled: b.defaultEnabled !== false, label: initLabel };
      }
    }
    return pc;
  }

  function render(preserveTabScroll = true) {
    const prevRootScroll = preserveTabScroll ? captureScrollState(root) : null;
    root.innerHTML = `
      <div class="dsf-studio">
        <header class="dsf-topbar">
          <button type="button" id="st-exit">← กลับเกม</button>
          <div class="dsf-brand"><span class="dsf-brand-badge">DSF</span><span>Admin Studio</span></div>
          <button type="button" id="dsf-undo-btn" ${undoStack.length ? "" : "disabled"}>↩️ ย้อนกลับ (${undoStack.length})</button>
          <label class="dsf-toggle-label" title="บีบอัดรูป PNG/JPG เป็น WebP อัตโนมัติ (ข้ามไฟล์ GIF เพื่อรักษาแอนิเมชัน)">
            <input type="checkbox" id="st-webp-tog" ${useWebP ? "checked" : ""}>
            <span>⚡ WebP อัตโนมัติ</span>
          </label>
          <span class="dsf-spacer"></span>
          <button type="button" id="st-sandbox" class="dsf-btn dsf-btn-blue">🧪 ทดสอบทันที</button>
          <label class="dsf-btn" style="cursor:pointer;" title="นำเข้าไฟล์แพ็กหรือ dsf-config.json">
            📤 Import JSON
            <input type="file" id="st-import" accept=".json" hidden>
          </label>
          <button type="button" id="st-sync-gh" title="ล้างแคชในเครื่องแล้วโหลดค่าล่าสุดจาก config/dsf-config.json">🔄 ซิงก์ GitHub</button>
          <button type="button" id="st-push-gh" class="dsf-btn dsf-btn-gold" title="อัปโหลด config/dsf-config.json ขึ้น GitHub โดยตรงผ่าน GitHub API">🚀 อัปขึ้น GitHub</button>
          <button type="button" id="st-export-gh" class="dsf-btn" title="ดาวน์โหลดไฟล์ dsf-config.json ลงเครื่อง">📥 Export JSON</button>
        </header>

        <div class="dsf-main">
          <!-- Far-left Navigation -->
          <nav class="dsf-nav">
            <button type="button" class="dsf-nav-btn ${activeTab === "objects" ? "active" : ""}" data-tab="objects">📦 Object</button>
            ${activeTab === "objects" ? `
              <div class="dsf-nav-sub">
                ${OBJECT_CATS.map((c) => `
                  <button type="button" class="${objectCat === c.key ? "active" : ""}" data-ocat="${c.key}">
                    <span>${c.icon} ${c.label}</span>
                    <span class="dsf-nav-cnt">${getCount(c.key)}</span>
                  </button>`).join("")}
              </div>` : ""}
            <button type="button" class="dsf-nav-btn ${activeTab === "binding" ? "active-gold" : ""}" data-tab="binding">🔗 ศูนย์ผูกความสามารถ</button>
            <button type="button" class="dsf-nav-btn ${activeTab === "weather" ? "active" : ""}" data-tab="weather">🌦️ สภาพอากาศ</button>
            <div style="border-top:1px solid #1e293b;margin:6px 0;"></div>
            <button type="button" class="dsf-nav-btn ${activeTab === "uiConfig" ? "active" : ""}" data-tab="uiConfig">🧩 ปุ่ม & หน้าต่าง (UI)</button>
            <button type="button" class="dsf-nav-btn ${activeTab === "settings" ? "active" : ""}" data-tab="settings">⚙️ ตั้งค่าเกม</button>
            <button type="button" class="dsf-nav-btn ${activeTab === "flags" ? "active" : ""}" data-tab="flags">🛡️ เปิด-ปิดระบบ (Flags)</button>
            <button type="button" class="dsf-nav-btn ${activeTab === "users" ? "active" : ""}" data-tab="users">👥 ผู้เล่น / อันดับ</button>
          </nav>

          <!-- Main Content -->
          <div class="dsf-content" id="dsf-content"></div>
        </div>
      </div>
    `;

    const q = (s) => root.querySelector(s);
    const qa = (s) => root.querySelectorAll(s);

    q("#st-exit").onclick = onExit;
    q("#st-sandbox").onclick = () => onLab?.();
    q("#st-push-gh").onclick = pushConfigToGitHub;
    q("#st-export-gh").onclick = exportFullConfig;
    q("#st-webp-tog").onchange = (ev) => { useWebP = ev.target.checked; };

    q("#dsf-undo-btn").onclick = async () => {
      if (!undoStack.length) return;
      const snap = undoStack.pop();
      try {
        const parsed = JSON.parse(snap);
        for (const k of Object.keys(data)) delete data[k];
        Object.assign(data, parsed);
        await store.saveConfig(data);
        onSaved(clone(data));
        notify("ย้อนกลับเรียบร้อย!");
        render(true);
      } catch (err) {
        notify("ย้อนกลับไม่สำเร็จ: " + err.message);
      }
    };

    q("#st-sync-gh").onclick = async () => {
      if (!confirm("โหลดค่าล่าสุดจากไฟล์ config/dsf-config.json บน GitHub มาแทนค่าที่เก็บไว้ชั่วคราวในเบราว์เซอร์?")) return;
      try {
        const res = await fetch("./config/dsf-config.json?t=" + Date.now(), { cache: "no-store" });
        if (!res.ok) throw Error("ไม่พบ config/dsf-config.json");
        const repoCfg = await res.json();
        const merged = { ...clone(DEFAULTS), ...repoCfg };
        ensureStudioData(merged);
        for (const k of Object.keys(data)) delete data[k];
        Object.assign(data, merged);
        await store.saveConfig(data);
        onSaved(clone(data));
        notify("ซิงก์ค่าล่าสุดจาก GitHub แล้ว!");
        render(true);
      } catch (err) {
        notify("ซิงก์ไม่สำเร็จ: " + err.message);
      }
    };

    q("#st-import").onchange = async (ev) => {
      const f = ev.target.files?.[0];
      if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        pushUndo();
        if (obj._dsfPack) {
          for (const [k, v] of Object.entries(obj)) {
            if (k.startsWith("_") || k === "packKey" || k === "exportedAt") continue;
            if (Array.isArray(v)) {
              data[k] = Array.isArray(data[k]) ? data[k] : [];
              for (const row of v) {
                const ix = data[k].findIndex((x) => x.id === row.id);
                if (ix >= 0) data[k][ix] = row;
                else data[k].push(row);
              }
            }
          }
          await store.saveConfig(data);
          onSaved(clone(data));
          notify(`นำเข้าแพ็ก "${obj.packKey || "custom"}" เรียบร้อย!`);
        } else {
          if (!confirm("นำเข้าไฟล์ dsf-config.json แทนที่ค่าปัจจุบันทั้งหมด?")) return;
          const merged = { ...clone(DEFAULTS), ...obj };
          ensureStudioData(merged);
          for (const k of Object.keys(data)) delete data[k];
          Object.assign(data, merged);
          await store.saveConfig(data);
          onSaved(clone(data));
          notify("นำเข้า dsf-config.json สำเร็จ!");
        }
        render(true);
      } catch (err) {
        notify("ไฟล์ JSON ไม่ถูกต้อง: " + err.message);
      }
    };

    qa("[data-tab]").forEach((b) => (b.onclick = () => { activeTab = b.dataset.tab; render(false); }));
    qa("[data-ocat]").forEach((b) => (b.onclick = () => { activeTab = "objects"; objectCat = b.dataset.ocat; render(false); }));

    const content = q("#dsf-content");
    const commonApi = {
      data,
      store,
      getImage,
      notify,
      saveWithUndo,
      getUseWebP: () => useWebP,
      onExportPack: exportPack,
    };

    if (activeTab === "objects") {
      renderObjectStudio(content, {
        ...commonApi,
        initialCat: objectCat,
        onJumpBinding: (coll, id) => {
          bindInit = { coll, id };
          activeTab = "binding";
          render(false);
        },
      });
    } else if (activeTab === "binding") {
      renderBindingHub(content, {
        ...commonApi,
        initialColl: bindInit.coll,
        initialTargetId: bindInit.id,
        onJumpObject: (cat, _id) => {
          objectCat = cat;
          activeTab = "objects";
          render(false);
        },
      });
    } else if (activeTab === "weather") {
      renderWeatherStudio(content, commonApi);
    } else if (activeTab === "uiConfig") {
      renderUiConfigTab(content);
    } else if (activeTab === "settings") {
      renderSettingsTab(content);
    } else if (activeTab === "flags") {
      renderFlagsTab(content);
    } else if (activeTab === "users") {
      renderUsersTab(content);
    }

    if (prevRootScroll) restoreScrollState(root, prevRootScroll);
  }

  function renderUiConfigTab(content) {
    const prevScroll = captureScrollState(content);
    const ui = (data.uiConfig = { ...clone(DEFAULT_UI_CONFIG), ...(data.uiConfig || {}) });
    ui.menuLabels = { ...DEFAULT_MENU_LABELS, ...(ui.menuLabels || {}) };
    const pageDef = UI_PAGE_DEFINITIONS.find((p) => p.key === uiPageKey) || UI_PAGE_DEFINITIONS[0];
    const pc = getPageConfig(ui, pageDef);
    const winStyleClass =
      ui.windowStyle === "wood" ? "style-wood"
      : ui.windowStyle === "paper" ? "style-paper"
      : ui.windowStyle === "glass" ? "style-glass"
      : ui.windowStyle === "neon" ? "style-neon"
      : "";
    const btnBg = /^#[0-9a-f]{6}$/i.test(ui.buttonBg) ? ui.buttonBg : "#1e293b";
    const btnTxt = /^#[0-9a-f]{6}$/i.test(ui.buttonText) ? ui.buttonText : "#ffffff";
    const btnRad = Number(ui.buttonRadius ?? 10);
    const winRad = Number(ui.windowRadius ?? 12);

    content.innerHTML = `
      <div class="dsf-work-pane">
        <!-- Page Selector + Live Resizable Window Preview -->
        <div class="dsf-card dsf-card-highlight ${isPanelCollapsed("ui_page_preview") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span>🧩 พรีวิวปุ่ม & หน้าต่างแยกตามหน้า</span>
            <div class="dsf-row">
              <button type="button" class="dsf-btn" id="ui-reset-page">↺ คืนค่าหน้านี้</button>
              <button type="button" class="dsf-btn dsf-btn-green" id="ui-save">💾 บันทึก UI</button>
              ${collapseBtnHtml("ui_page_preview")}
            </div>
          </div>
          <div class="dsf-card-body">
            <!-- Select which game page to preview & edit -->
            <div class="dsf-pills">
              ${UI_PAGE_DEFINITIONS.map((p) => `
                <button type="button" class="dsf-pill ${p.key === uiPageKey ? "active" : ""}" data-ui-page="${p.key}">${esc(p.label)}</button>
              `).join("")}
            </div>

            <!-- Live Resizable Window Stage -->
            <div class="dsf-ui-stage" id="ui-stage-box">
              <div class="dsf-ui-win ${winStyleClass}" id="ui-sim-win" style="width:${pc.widthPct}%;height:${pc.heightPct}%;border-radius:${winRad}px;">
                <div class="dsf-ui-win-head">
                  <span id="ui-sim-title">${esc(pc.title || pageDef.defaultTitle)}</span>
                  <span style="font-size:10.5px;opacity:.75;" id="ui-sim-dim">${Math.round(pc.widthPct)}% × ${Math.round(pc.heightPct)}%</span>
                </div>
                <div class="dsf-ui-win-btns" id="ui-sim-btns">
                  ${pageDef.buttons.map((b) => {
                    const bc = pc.buttons[b.id] || { enabled: true, label: b.label };
                    const clsOff = !bc.enabled ? (uiHideDisabledInPrev ? "is-hidden-sim" : "is-off") : "";
                    return `<button type="button" class="dsf-ui-sim-btn ${clsOff}" data-sim-btn="${esc(b.id)}" style="background:${btnBg};color:${btnTxt};border-radius:${btnRad}px;" title="${bc.enabled ? "เปิดใช้งานอยู่ (กดทดสอบเอฟเฟกต์ได้)" : "ปิดการทำงานอยู่"}">${esc(bc.label || b.label)}</button>`;
                  }).join("")}
                </div>
                <div class="dsf-ui-resize-handle" id="ui-resize-h" title="ลากเพื่อย่อ-ขยายหน้าต่าง">◢</div>
              </div>
            </div>

            <!-- Window Title + Width / Height Sliders + Preview Toggle -->
            <div class="dsf-slider-grid" style="grid-template-columns:1.2fr 1fr 1fr auto;align-items:end;">
              <label class="dsf-slider-row"><span>หัวข้อหน้าต่าง (${esc(pageDef.label)})</span>
                <input class="dsf-input dsf-input-full" id="ui-win-title" value="${esc(pc.title || "")}">
              </label>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ความกว้างหน้าต่าง</span><b id="ul-ww">${Math.round(pc.widthPct)}%</b></div><input id="ui-ww" type="range" min="35" max="100" step="1" value="${Math.round(pc.widthPct)}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ความสูงหน้าต่าง</span><b id="ul-wh">${Math.round(pc.heightPct)}%</b></div><input id="ui-wh" type="range" min="35" max="100" step="1" value="${Math.round(pc.heightPct)}"></div>
              <label class="dsf-toggle-label" style="padding-bottom:4px;"><input type="checkbox" id="ui-hide-off" ${uiHideDisabledInPrev ? "checked" : ""}><span>ซ่อนปุ่มที่ปิด</span></label>
            </div>
          </div>
        </div>

        <!-- Per-Page Buttons Enable/Disable + Rename -->
        <div class="dsf-card dsf-card-gold ${isPanelCollapsed("ui_page_buttons") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span style="color:#facc15;">🔘 ปุ่มทั้งหมดใน "${esc(pageDef.label)}" (เปิด-ปิด & เปลี่ยนชื่อ)</span>
            ${collapseBtnHtml("ui_page_buttons")}
          </div>
          <div class="dsf-card-body">
            ${pageDef.buttons.map((b) => {
              const bc = pc.buttons[b.id] || { enabled: true, label: b.label };
              return `
                <div class="dsf-ui-btn-row ${bc.enabled ? "" : "is-off"}">
                  <label class="dsf-toggle-label" style="min-width:74px;">
                    <input type="checkbox" data-pbtn-on="${esc(b.id)}" ${bc.enabled ? "checked" : ""}>
                    <span style="font-size:11.5px;">${bc.enabled ? "เปิด" : "ปิด"}</span>
                  </label>
                  <input class="dsf-input dsf-input-full" data-pbtn-lbl="${esc(b.id)}" value="${esc(bc.label || "")}" placeholder="ชื่อปุ่มที่แสดง">
                  <span style="font-size:11px;color:#94a3b8;">ค่าเดิม: ${esc(b.label)}</span>
                  <span class="dsf-badge ${bc.enabled ? "dsf-badge-green" : ""}">${bc.enabled ? "ทำงาน" : "ปิดไว้"}</span>
                  <button type="button" class="dsf-icon-btn" data-pbtn-rst="${esc(b.id)}" title="คืนชื่อปุ่มเดิม">↺</button>
                </div>`;
            }).join("")}
          </div>
        </div>

        <!-- Global Window Style & Button Effects -->
        <div class="dsf-card ${isPanelCollapsed("ui_style_global") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span>🎨 สไตล์หน้าต่าง & เอฟเฟกต์ปุ่มกลาง (ใช้ทุกหน้า)</span>
            ${collapseBtnHtml("ui_style_global")}
          </div>
          <div class="dsf-card-body">
            <div class="dsf-slider-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">
              <label class="dsf-slider-row"><span>สไตล์หน้าต่าง</span>
                <select class="dsf-select dsf-select-full" id="ui-wstyle">${UI_WINDOW_STYLES.map((s) => `<option value="${esc(s.id)}" ${ui.windowStyle === s.id ? "selected" : ""}>${esc(s.label)}</option>`).join("")}</select>
              </label>
              <label class="dsf-slider-row"><span>เอฟเฟกต์กดปุ่ม (11 แบบ)</span>
                <select class="dsf-select dsf-select-full" id="ui-bfx">${UI_CLICK_EFFECTS.map((s) => `<option value="${esc(s.id)}" ${ui.buttonEffect === s.id ? "selected" : ""}>${esc(s.label)}</option>`).join("")}</select>
              </label>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ความโค้งปุ่ม</span><b id="ul-br">${btnRad}px</b></div><input id="ui-br" type="range" min="0" max="32" value="${btnRad}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ความโค้งหน้าต่าง</span><b id="ul-wr">${winRad}px</b></div><input id="ui-wr" type="range" min="0" max="32" value="${winRad}"></div>
              <label class="dsf-slider-row"><span>สีพื้นปุ่ม</span><input type="color" id="ui-bbg" value="${btnBg}"></label>
              <label class="dsf-slider-row"><span>สีตัวอักษรปุ่ม</span><input type="color" id="ui-btxt" value="${btnTxt}"></label>
            </div>
            <div class="dsf-row">
              <button type="button" class="dsf-btn dsf-btn-blue" id="ui-test-fx">👆 กดทดสอบเอฟเฟกต์ปุ่ม</button>
              <button type="button" class="dsf-btn" id="ui-reset-lbl">↺ คืนค่าชื่อเมนูทั้งหมด</button>
            </div>
          </div>
        </div>

        <!-- All Menu Labels -->
        <div class="dsf-card ${isPanelCollapsed("ui_all_labels") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span>🏷️ ชื่อเมนู & ป้ายข้อความรวมทั้งเกม</span>
            ${collapseBtnHtml("ui_all_labels")}
          </div>
          <div class="dsf-card-body">
            <div class="dsf-slider-grid" style="grid-template-columns:repeat(auto-fit,minmax(220px,1fr));">
              ${Object.keys(DEFAULT_MENU_LABELS).map((k) => `
                <label class="dsf-slider-row"><span>${esc(MENU_LABEL_THAI[k] || k)}</span>
                  <input class="dsf-input dsf-input-full" data-ml="${esc(k)}" value="${esc(ui.menuLabels[k] ?? "")}">
                </label>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;

    const q = (s) => content.querySelector(s);
    const qa = (s) => content.querySelectorAll(s);
    const simWin = q("#ui-sim-win");
    const simStage = q("#ui-stage-box");
    const syncWinDims = () => {
      if (simWin) {
        simWin.style.width = pc.widthPct + "%";
        simWin.style.height = pc.heightPct + "%";
      }
      if (q("#ui-sim-dim")) q("#ui-sim-dim").textContent = `${Math.round(pc.widthPct)}% × ${Math.round(pc.heightPct)}%`;
      if (q("#ul-ww")) q("#ul-ww").textContent = Math.round(pc.widthPct) + "%";
      if (q("#ul-wh")) q("#ul-wh").textContent = Math.round(pc.heightPct) + "%";
      if (q("#ui-ww")) q("#ui-ww").value = String(Math.round(pc.widthPct));
      if (q("#ui-wh")) q("#ui-wh").value = String(Math.round(pc.heightPct));
    };

    qa("[data-ui-page]").forEach((b) => (b.onclick = () => { uiPageKey = b.dataset.uiPage; renderUiConfigTab(content); }));
    q("#ui-hide-off").onchange = (ev) => { uiHideDisabledInPrev = ev.target.checked; renderUiConfigTab(content); };
    q("#ui-win-title").oninput = (ev) => {
      pc.title = ev.target.value;
      if (q("#ui-sim-title")) q("#ui-sim-title").textContent = pc.title || pageDef.defaultTitle;
    };
    q("#ui-ww").oninput = (ev) => { pc.widthPct = Number(ev.target.value); syncWinDims(); };
    q("#ui-wh").oninput = (ev) => { pc.heightPct = Number(ev.target.value); syncWinDims(); };

    // Drag-to-resize handle on bottom-right corner of simulated window
    const handle = q("#ui-resize-h");
    if (handle && simWin && simStage) {
      let resizing = false, startX = 0, startY = 0, startW = 0, startH = 0;
      handle.onpointerdown = (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        resizing = true;
        handle.setPointerCapture?.(ev.pointerId);
        startX = ev.clientX;
        startY = ev.clientY;
        const sr = simStage.getBoundingClientRect();
        const wr = simWin.getBoundingClientRect();
        startW = wr.width;
        startH = wr.height;
        const onMove = (mv) => {
          if (!resizing) return;
          const nw = Math.max(190, Math.min(sr.width - 24, startW + (mv.clientX - startX) * 2));
          const nh = Math.max(140, Math.min(sr.height - 24, startH + (mv.clientY - startY) * 2));
          pc.widthPct = Math.max(35, Math.min(100, (nw / Math.max(1, sr.width - 24)) * 100));
          pc.heightPct = Math.max(35, Math.min(100, (nh / Math.max(1, sr.height - 24)) * 100));
          syncWinDims();
        };
        const onUp = () => {
          resizing = false;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      };
    }

    // Per-button toggle & rename
    qa("[data-pbtn-on]").forEach((cb) => (cb.onchange = () => {
      const bid = cb.dataset.pbtnOn;
      pc.buttons[bid] = pc.buttons[bid] || { enabled: true, label: bid };
      pc.buttons[bid].enabled = cb.checked;
      renderUiConfigTab(content);
    }));
    qa("[data-pbtn-lbl]").forEach((inp) => (inp.oninput = () => {
      const bid = inp.dataset.pbtnLbl;
      pc.buttons[bid] = pc.buttons[bid] || { enabled: true, label: bid };
      pc.buttons[bid].label = inp.value;
      const bDef = pageDef.buttons.find((x) => x.id === bid);
      if (bDef?.labelKey) ui.menuLabels[bDef.labelKey] = inp.value;
      const simB = q(`[data-sim-btn="${bid}"]`);
      if (simB) simB.textContent = inp.value || bDef?.label || bid;
    }));
    qa("[data-pbtn-rst]").forEach((btn) => (btn.onclick = () => {
      const bid = btn.dataset.pbtnRst;
      const bDef = pageDef.buttons.find((x) => x.id === bid);
      if (!bDef) return;
      pc.buttons[bid] = { enabled: bDef.defaultEnabled !== false, label: bDef.label };
      if (bDef.labelKey && DEFAULT_MENU_LABELS[bDef.labelKey]) ui.menuLabels[bDef.labelKey] = DEFAULT_MENU_LABELS[bDef.labelKey];
      renderUiConfigTab(content);
    }));
    qa("[data-sim-btn]").forEach((b) => {
      b.onpointerdown = (ev) => spawnButtonClickFx(ev.clientX, ev.clientY, ui.buttonEffect || "sparkle", b);
    });
    q("#ui-reset-page").onclick = () => {
      delete ui.pages[pageDef.key];
      renderUiConfigTab(content);
    };

    // Global style controls
    q("#ui-wstyle").onchange = (ev) => { ui.windowStyle = ev.target.value; renderUiConfigTab(content); };
    q("#ui-bfx").onchange = (ev) => { ui.buttonEffect = ev.target.value; };
    q("#ui-br").oninput = (ev) => {
      ui.buttonRadius = Number(ev.target.value);
      q("#ul-br").textContent = ev.target.value + "px";
      qa(".dsf-ui-sim-btn").forEach((b) => (b.style.borderRadius = ev.target.value + "px"));
    };
    q("#ui-wr").oninput = (ev) => {
      ui.windowRadius = Number(ev.target.value);
      q("#ul-wr").textContent = ev.target.value + "px";
      if (simWin) simWin.style.borderRadius = ev.target.value + "px";
    };
    q("#ui-bbg").oninput = (ev) => {
      ui.buttonBg = ev.target.value;
      qa(".dsf-ui-sim-btn").forEach((b) => (b.style.background = ev.target.value));
    };
    q("#ui-btxt").oninput = (ev) => {
      ui.buttonText = ev.target.value;
      qa(".dsf-ui-sim-btn").forEach((b) => (b.style.color = ev.target.value));
    };
    q("#ui-test-fx").onpointerdown = (ev) => spawnButtonClickFx(ev.clientX, ev.clientY, ui.buttonEffect || "sparkle", ev.currentTarget);
    q("#ui-reset-lbl").onclick = () => { ui.menuLabels = { ...DEFAULT_MENU_LABELS }; renderUiConfigTab(content); };
    qa("[data-ml]").forEach((inp) => (inp.oninput = () => { ui.menuLabels[inp.dataset.ml] = inp.value; }));
    q("#ui-save").onclick = () => { applyGlobalUiTheme(ui); saveWithUndo("บันทึกการตั้งค่า UI & ปุ่มหน้านี้แล้ว!"); };

    bindCollapseButtons(content);
    restoreScrollState(content, prevScroll);
  }

  function renderSettingsTab(content) {
    const prevScroll = captureScrollState(content);
    const s = (data.settings = data.settings || {});
    s.gameLogo ??= "";
    s.modeStageRules ??= {
      wave: { randomOrder: false, stages: (data.stages || []).map((x) => x.id) },
      coop: { randomOrder: true, stages: (data.stages || []).map((x) => x.id) },
      pvp: { randomOrder: true, stages: (data.stages || []).map((x) => x.id) },
      boss_hunt: { randomOrder: false, stages: (data.stages || []).map((x) => x.id) },
    };
    const modes = [["wave", "⚔️ Wave"], ["coop", "🤝 Co-op"], ["pvp", "🏆 PvP"], ["boss_hunt", "👹 ล่าบอส"]];
    content.innerHTML = `
      <div class="dsf-work-pane">
        <div class="dsf-card dsf-card-highlight ${isPanelCollapsed("set_main") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span>⚙️ การตั้งค่าเกมหลัก & โลโก้หน้าแรก</span>
            <div class="dsf-row">
              <button type="button" class="dsf-btn dsf-btn-green" id="set-save">💾 บันทึก</button>
              ${collapseBtnHtml("set_main")}
            </div>
          </div>
          <div class="dsf-card-body">
            <div class="dsf-row">
              <div class="dsf-thumb" style="width:70px;height:70px;">${s.gameLogo ? `<img src="${esc(s.gameLogo)}" alt="">` : "🏫"}</div>
              <label class="dsf-btn dsf-btn-blue" style="cursor:pointer;">
                📤 อัปโหลดโลโก้เกม
                <input type="file" id="set-logo-up" accept="image/*" hidden>
              </label>
              <button type="button" class="dsf-btn dsf-btn-red" id="set-logo-clr">ลบโลโก้</button>
            </div>
            <div class="dsf-slider-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>แรงโน้มถ่วงหลัก</span><b id="sl-gv">${s.gravity ?? 1}</b></div><input id="s-grav" type="range" min="0.3" max="2.5" step="0.05" value="${s.gravity ?? 1}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ความแรงลมหลัก</span><b id="sl-wv">${s.windStrength ?? 55}</b></div><input id="s-wind" type="range" min="0" max="200" step="5" value="${s.windStrength ?? 55}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>คูลดาวน์รวมพล (วิ)</span><b id="sl-rl">${s.rallyCD ?? 60}s</b></div><input id="s-rally" type="range" min="10" max="180" step="5" value="${s.rallyCD ?? 60}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>เลเวลเปลี่ยนคลาส 2</span><b id="sl-c2">${s.class2 ?? 10}</b></div><input id="s-c2" type="range" min="1" max="50" step="1" value="${s.class2 ?? 10}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>เลเวลเปลี่ยนคลาส 3</span><b id="sl-c3">${s.class3 ?? 30}</b></div><input id="s-c3" type="range" min="5" max="99" step="1" value="${s.class3 ?? 30}"></div>
              <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ค่าฝังหินธาตุ</span><b id="sl-ec">${s.elementCost ?? 300}</b></div><input id="s-ec" type="range" min="0" max="2000" step="50" value="${s.elementCost ?? 300}"></div>
            </div>
          </div>
        </div>

        <div class="dsf-card dsf-card-gold ${isPanelCollapsed("set_modes") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span style="color:#facc15;">🗺️ ตั้งค่าด่านในแต่ละโหมด (เลือกด่าน + เรียงลำดับหรือสุ่ม)</span>
            ${collapseBtnHtml("set_modes")}
          </div>
          <div class="dsf-card-body">
            <div class="dsf-slider-grid" style="grid-template-columns:repeat(auto-fit,minmax(260px,1fr));">
              ${modes.map(([mk, ml]) => {
                const rule = (s.modeStageRules[mk] = s.modeStageRules[mk] || { randomOrder: false, stages: [] });
                return `<div style="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:9px;display:flex;flex-direction:column;gap:6px;">
                  <div class="dsf-row" style="justify-content:space-between;">
                    <b style="color:#38bdf8;">${ml}</b>
                    <label class="dsf-toggle-label" style="font-size:11.5px;">
                      <input type="checkbox" data-ms-rand="${mk}" ${rule.randomOrder ? "checked" : ""}>
                      <span>${rule.randomOrder ? "🎲 สุ่มด่าน" : "➡️ เรียงตามลำดับ"}</span>
                    </label>
                  </div>
                  <div class="dsf-pills">
                    ${(data.stages || []).map((st) => `<button type="button" class="dsf-pill ${(rule.stages || []).includes(st.id) ? "active" : ""}" data-ms-st="${mk}::${esc(st.id)}">${esc(st.name)}</button>`).join("")}
                  </div>
                </div>`;
              }).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
    const q = (sel) => content.querySelector(sel);
    q("#set-logo-up").onchange = async (ev) => {
      const f = ev.target.files?.[0]; if (!f) return;
      s.gameLogo = await compressImageIfEnabled(f, useWebP, store);
      saveWithUndo("อัปโหลดโลโก้เกมแล้ว!");
      renderSettingsTab(content);
    };
    q("#set-logo-clr").onclick = () => { s.gameLogo = ""; saveWithUndo("ลบโลโก้แล้ว"); renderSettingsTab(content); };
    q("#s-grav").oninput = (ev) => { s.gravity = Number(ev.target.value); q("#sl-gv").textContent = ev.target.value; };
    q("#s-wind").oninput = (ev) => { s.windStrength = Number(ev.target.value); q("#sl-wv").textContent = ev.target.value; };
    q("#s-rally").oninput = (ev) => { s.rallyCD = Number(ev.target.value); q("#sl-rl").textContent = ev.target.value + "s"; };
    q("#s-c2").oninput = (ev) => { s.class2 = Number(ev.target.value); q("#sl-c2").textContent = ev.target.value; };
    q("#s-c3").oninput = (ev) => { s.class3 = Number(ev.target.value); q("#sl-c3").textContent = ev.target.value; };
    q("#s-ec").oninput = (ev) => { s.elementCost = Number(ev.target.value); q("#sl-ec").textContent = ev.target.value; };
    content.querySelectorAll("[data-ms-rand]").forEach((cb) => (cb.onchange = () => { s.modeStageRules[cb.dataset.msRand].randomOrder = cb.checked; renderSettingsTab(content); }));
    content.querySelectorAll("[data-ms-st]").forEach((b) => (b.onclick = () => {
      const [mk, sid] = b.dataset.msSt.split("::");
      const r = s.modeStageRules[mk];
      r.stages = r.stages || [];
      if (r.stages.includes(sid)) r.stages = r.stages.filter((x) => x !== sid);
      else r.stages.push(sid);
      renderSettingsTab(content);
    }));
    q("#set-save").onclick = () => saveWithUndo("บันทึกการตั้งค่าเกมแล้ว!");

    bindCollapseButtons(content);
    restoreScrollState(content, prevScroll);
  }

  function renderFlagsTab(content) {
    const prevScroll = captureScrollState(content);
    const fl = (data.flags = data.flags || {});
    const keys = Object.keys(fl).filter((k) => !["market", "trade", "gift", "transfer"].includes(k));
    content.innerHTML = `
      <div class="dsf-work-pane">
        <div class="dsf-card dsf-card-highlight ${isPanelCollapsed("fl_main") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span>🛡️ เปิด-ปิดระบบ (Feature Flags)</span>
            <div class="dsf-row">
              <button type="button" class="dsf-btn dsf-btn-green" id="fl-save">💾 บันทึก</button>
              ${collapseBtnHtml("fl_main")}
            </div>
          </div>
          <div class="dsf-card-body">
            <div class="dsf-slider-grid" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr));">
              ${keys.map((k) => `
                <div class="dsf-stat-box ${fl[k] ? "on" : ""}">
                  <label class="dsf-toggle-label">
                    <input type="checkbox" data-fl="${esc(k)}" ${fl[k] ? "checked" : ""}>
                    <span>${esc(k)}</span>
                  </label>
                </div>`).join("")}
            </div>
          </div>
        </div>
      </div>
    `;
    content.querySelectorAll("[data-fl]").forEach((cb) => (cb.onchange = () => { fl[cb.dataset.fl] = cb.checked; renderFlagsTab(content); }));
    content.querySelector("#fl-save").onclick = () => saveWithUndo("บันทึก Feature Flags แล้ว!");

    bindCollapseButtons(content);
    restoreScrollState(content, prevScroll);
  }

  async function renderUsersTab(content) {
    content.innerHTML = `<div class="dsf-work-pane"><div class="dsf-card"><div class="dsf-card-title"><span>👥 ผู้เล่น / อันดับ</span></div><div id="u-box">กำลังโหลด...</div></div></div>`;
    try {
      const localUsers = store.online ? await store.api("admin/users") : store.readLocalUsers();
      const fbUsers = await store.fetchFirebasePlayers();
      const byName = new Map();
      for (const u of [...fbUsers, ...localUsers]) {
        if (!u?.username) continue;
        const k = String(u.username).trim().toLowerCase();
        const prev = byName.get(k);
        if (!prev || String(u.lastSeenAt || "") > String(prev.lastSeenAt || "")) byName.set(k, { ...prev, ...u });
      }
      const users = [...byName.values()].sort((a, b) => String(b.lastSeenAt || "").localeCompare(String(a.lastSeenAt || "")));
      const box = content.querySelector("#u-box");
      if (!box) return;
      const fbUrl = store.getFirebaseUrl();
      box.innerHTML = `
        <div class="dsf-row" style="margin-bottom:8px;background:#0f172a;padding:8px;border-radius:8px;">
          <b style="color:#fde68a;font-size:12px;">🔥 Firebase DB:</b>
          <input id="fb-inp" class="dsf-input" value="${esc(fbUrl)}" style="flex:1;min-width:200px;">
          <button type="button" class="dsf-btn dsf-btn-green" id="fb-save">เชื่อม Firebase</button>
        </div>
        <div style="overflow:auto;">
          <table style="width:100%;border-collapse:collapse;font-size:12.5px;">
            <thead><tr style="border-bottom:1px solid #334155;text-align:left;"><th style="padding:6px;">ชื่อผู้เล่น</th><th>เงิน</th><th>Wave</th><th>ล่าบอส</th><th>จัดการ</th></tr></thead>
            <tbody>
              ${users.length ? users.map((u) => `<tr style="border-bottom:1px solid #1e293b;"><td style="padding:6px;"><b>${esc(u.username)}</b></td><td>${u.coins ?? 0}</td><td>${u.scores?.wave || 0}</td><td>${u.scores?.boss_hunt || u.scores?.coop || 0}</td><td><button type="button" class="dsf-icon-btn" data-du="${esc(u.username)}">🗑️</button></td></tr>`).join("") : `<tr><td colspan="5" style="padding:12px;color:#64748b;">ยังไม่มีข้อมูลผู้เล่น</td></tr>`}
            </tbody>
          </table>
        </div>
      `;
      box.querySelector("#fb-save").onclick = () => { store.setFirebaseUrl(box.querySelector("#fb-inp").value); notify("บันทึก Firebase URL แล้ว"); renderUsersTab(content); };
      box.querySelectorAll("[data-du]").forEach((b) => (b.onclick = async () => {
        const un = b.dataset.du;
        if (!confirm(`ลบผู้เล่น ${un}?`)) return;
        store.deleteLocalUsers([un]);
        await store.deleteFirebasePlayers([un]);
        notify("ลบผู้เล่นแล้ว");
        renderUsersTab(content);
      }));
    } catch (err) {
      notify(err.message);
    }
  }

  render(false);
}
