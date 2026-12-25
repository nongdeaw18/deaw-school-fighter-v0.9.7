/**
 * Deaw School Fighter — Central Binding Hub & Weather Studio (v0.9.15)
 * - 2-Step Target Picker (8 categories -> specific target chip, e.g. ตัวละคร -> ม.ต้นชาย)
 * - Section Toggles for 1 / 2 / 3 to keep UI uncluttered
 * - Collapsible cards (▾ ย่อ / ▸ ขยาย) on every panel
 * - Inline Preset / Template Manager (name, target category, description, create/rename/delete)
 * - Scroll preservation across every button/toggle click
 * - Weather Studio: clean horizontal keyhole spotlight cone via offscreen destination-out mask (no inner black triangle)
 */
import {
  BASE_POSES,
  WEATHER_PRESETS,
  cloneObj,
  ensureStudioData,
  captureScrollState,
  restoreScrollState,
  isPanelCollapsed,
  collapseBtnHtml,
  bindCollapseButtons,
} from "./studio-presets.js";
import { esc, compressImageIfEnabled } from "./studio-objects.js";

const HUB_CATEGORIES = [
  { key: "looks", label: "ตัวละคร", icon: "🧑" },
  { key: "stands", label: "ผู้พิทักษ์", icon: "🎓" },
  { key: "items", label: "ไอเทม", icon: "🎒" },
  { key: "spriteSheets", label: "เอฟเฟกต์", icon: "✨" },
  { key: "monsters", label: "มอนสเตอร์", icon: "👾" },
  { key: "stages", label: "ด่าน", icon: "🏫" },
  { key: "events", label: "อีเวนต์/กับดัก", icon: "💣" },
  { key: "overlays", label: "ป้าย/หน้าซ้อน", icon: "💬" },
];

export function renderBindingHub(container, ctxApi) {
  const {
    data,
    notify,
    saveWithUndo,
    initialColl = "looks",
    initialTargetId = "",
    onJumpObject,
    onExportPack,
  } = ctxApi;
  ensureStudioData(data);

  // Map bosses into monsters category while preserving true underlying collection
  let catKey = initialColl === "bosses"
    ? "monsters"
    : HUB_CATEGORIES.some((c) => c.key === initialColl)
      ? initialColl
      : "looks";
  let targetColl = initialColl === "bosses" ? "bosses" : catKey;
  let targetId = initialTargetId || "";
  let targetSearch = "";
  let monSubFilter = "all"; // all | normal | mini | boss

  // Section 1 / 2 / 3 visibility toggles
  const secVisible = { s1: true, s2: true, s3: true };

  // Inline Preset manager state
  let presetFilterCat = "all"; // all | current
  let showPresetMgr = false;
  let activePresetIdx = -1;
  let presetDraft = { name: "", forCat: catKey, desc: "" };

  // Inline quick-add toggles (avoid disruptive prompt() calls)
  let showNewStatus = false;
  let newStatusDraft = { name: "", icon: "🥶", color: "#38bdf8", speedMult: 0.7 };
  let showNewClass = false;
  let newClassDraft = { name: "", icon: "⭐" };
  let showNewCombo = false;
  let newComboDraft = { tagA: "", tagB: "", result: "", dmgMult: 1.8 };

  function getCategoryTargets(k) {
    let entries = [];
    if (k === "monsters") {
      const mons = (data.monsters || []).map((x) => ({
        coll: "monsters",
        item: x,
        kind: x.miniBoss || x.isMiniBoss || x.tierLevel === "mini" ? "mini" : "normal",
        badge: x.miniBoss || x.isMiniBoss || x.tierLevel === "mini" ? "มินิบอส" : "ธรรมดา",
      }));
      const bosses = (data.bosses || []).map((x) => ({
        coll: "bosses",
        item: x,
        kind: "boss",
        badge: "บอส",
      }));
      entries = [...mons, ...bosses];
      if (monSubFilter !== "all") entries = entries.filter((e) => e.kind === monSubFilter);
    } else {
      const arr = Array.isArray(data[k]) ? data[k] : [];
      entries = arr.map((x) => ({
        coll: k,
        item: x,
        kind: "",
        badge: "",
      }));
    }
    if (targetSearch.trim()) {
      const q = targetSearch.trim().toLowerCase();
      entries = entries.filter((e) => (String(e.item.name || "") + " " + String(e.item.id || "")).toLowerCase().includes(q));
    }
    return entries;
  }

  function hasBinding(coll, tid) {
    return (data.customBindings || []).some((b) => b.profileType === coll && b.targetId === tid);
  }

  function makeEmptyBind() {
    return {
      statsEnabled: true,
      stats: {
        hp: { on: false, val: 100 },
        atk: { on: false, val: 25 },
        def: { on: false, val: 10 },
        speed: { on: false, val: 150 },
        price: { on: false, val: 100 },
        cooldown: { on: false, val: 2 },
      },
      classTier: 1,
      classId: "sword",
      soundId: "",
      vfxSheetId: "",
      overlayId: "",
      elementFilter: "any",
      transformScale: 1.0,
      tags: [],
      statuses: [],
      effectRule: { who: "enemies", where: "body", when: "on_hit", stun: false, lifesteal: false, float: false, fade: false },
      physics: { dashOn: false, dashDir: "right", dashSpeed: 180, gravityOn: true, gravityScale: 1.0 },
      propZone: { enabled: false, radius: 120, forcePose: "" },
    };
  }

  let draft = makeEmptyBind();
  function loadDraft(coll, tid) {
    const found = (data.customBindings || []).find((b) => b.profileType === coll && b.targetId === tid);
    if (found) {
      draft = { ...makeEmptyBind(), ...cloneObj(found.config) };
      draft.stats = { ...makeEmptyBind().stats, ...(draft.stats || {}) };
      draft.effectRule = { ...makeEmptyBind().effectRule, ...(draft.effectRule || {}) };
      draft.physics = { ...makeEmptyBind().physics, ...(draft.physics || {}) };
      draft.propZone = { ...makeEmptyBind().propZone, ...(draft.propZone || {}) };
      return;
    }
    const obj = (data[coll] || []).find((x) => x.id === tid);
    draft = makeEmptyBind();
    if (obj) {
      if (obj.hp != null && Number(obj.hp) !== 0) draft.stats.hp = { on: true, val: Number(obj.hp) };
      if (obj.atk != null && Number(obj.atk) !== 0) draft.stats.atk = { on: true, val: Number(obj.atk) };
      if (obj.def != null && Number(obj.def) !== 0) draft.stats.def = { on: true, val: Number(obj.def) };
      if (obj.speed != null && Number(obj.speed) !== 0) draft.stats.speed = { on: true, val: Number(obj.speed) };
      if (obj.price != null && Number(obj.price) !== 0) draft.stats.price = { on: true, val: Number(obj.price) };
      if (obj.cooldown != null && Number(obj.cooldown) !== 0) draft.stats.cooldown = { on: true, val: Number(obj.cooldown) };
      if (Array.isArray(obj.boundStatuses)) draft.statuses = [...obj.boundStatuses];
      if (obj.boundPhysics) draft.physics = { ...draft.physics, ...obj.boundPhysics };
      if (obj.effectRule) draft.effectRule = { ...draft.effectRule, ...obj.effectRule };
      if (obj.linkedEffectId) draft.vfxSheetId = obj.linkedEffectId;
      if (obj.linkedSoundId) draft.soundId = obj.linkedSoundId;
      if (obj.classId) draft.classId = obj.classId;
      if (obj.tier) draft.classTier = obj.tier;
      if (Array.isArray(obj.tags)) draft.tags = [...obj.tags];
      if (obj.transformScale) draft.transformScale = obj.transformScale;
      if (obj.propZone) draft.propZone = { ...draft.propZone, ...obj.propZone };
    }
  }

  // Ensure initial draft loaded
  const initList = getCategoryTargets(catKey);
  if (initList.length) {
    const match = targetId ? initList.find((e) => e.item.id === targetId && e.coll === targetColl) : null;
    const chosen = match || initList[0];
    targetColl = chosen.coll;
    targetId = chosen.item.id;
    loadDraft(targetColl, targetId);
  }

  function catLabelOf(k) {
    if (k === "bosses") return "👹 บอส";
    if (k === "all") return "ทุกหมวด";
    const f = HUB_CATEGORIES.find((c) => c.key === k);
    return f ? `${f.icon} ${f.label}` : k;
  }

  function paint() {
    const prevScroll = captureScrollState(container);
    const targets = getCategoryTargets(catKey);
    const foundEntry = targets.find((e) => e.coll === targetColl && e.item.id === targetId);
    if (!foundEntry && targets.length) {
      targetColl = targets[0].coll;
      targetId = targets[0].item.id;
      loadDraft(targetColl, targetId);
    }
    const curTarget = targets.find((e) => e.coll === targetColl && e.item.id === targetId)?.item || null;
    const catInfo = HUB_CATEGORIES.find((c) => c.key === catKey) || HUB_CATEGORIES[0];

    const statDefs = [
      ["hp", "❤️ เลือด (HP)", 0, 2000, 10],
      ["atk", "⚔️ โจมตี (ATK)", 0, 300, 1],
      ["def", "🛡️ ป้องกัน (DEF)", 0, 200, 1],
      ["speed", "👟 ความเร็ว", 0, 400, 5],
      ["price", "🪙 ราคา", 0, 5000, 25],
      ["cooldown", "⏱️ คูลดาวน์ (วิ)", 0, 60, 0.5],
    ];
    const allPoses = [...BASE_POSES, ...(data.customPoses || [])];
    const allTags = ["น้ำ", "ไฟฟ้า", "ไฟ", "น้ำมัน", "น้ำแข็ง", "ทุบหนัก", "พิษ", "ลม", "ความมืด", "แสง", "ไซไฟ", "โลหิต"];

    const visiblePresets = (data.customPresets || []).map((pr, idx) => ({ pr, idx })).filter(({ pr }) => {
      if (presetFilterCat === "all") return true;
      const pCat = pr.profileType === "bosses" ? "monsters" : pr.profileType;
      return !pCat || pCat === "all" || pCat === catKey;
    });

    const openSecCount = [secVisible.s1, secVisible.s2, secVisible.s3].filter(Boolean).length;

    container.innerHTML = `
      <div class="dsf-work-pane" style="gap:10px;">
        <!-- CARD: 2-Step Target Picker + Quick Actions -->
        <div class="dsf-card dsf-card-gold ${isPanelCollapsed("bh_target") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span style="color:#facc15;">🎯 เลือกเป้าหมายที่จะผูก (${catInfo.icon} ${esc(catInfo.label)} → ${esc(curTarget?.name || "—")})</span>
            <div class="dsf-row">
              <button type="button" class="dsf-btn" id="bh-export-pack">📦 Export แพ็กพรีเซ็ต</button>
              <button type="button" class="dsf-btn dsf-btn-blue" id="bh-go-obj">🎨 กลับไปแต่งรูป</button>
              ${collapseBtnHtml("bh_target")}
            </div>
          </div>
          <div class="dsf-card-body">
            <!-- Step 1: Category -->
            <div class="dsf-step-box">
              <div class="dsf-step-label">ขั้นที่ 1: เลือกหมวดเป้าหมาย (8 หมวด)</div>
              <div class="dsf-pills">
                ${HUB_CATEGORIES.map((c) => `
                  <button type="button" class="dsf-pill dsf-pill-gold ${c.key === catKey ? "active" : ""}" data-bh-cat="${c.key}">
                    ${c.icon} ${esc(c.label)}
                  </button>`).join("")}
              </div>
            </div>

            <!-- Step 2: Specific Target inside Selected Category -->
            <div class="dsf-step-box">
              <div class="dsf-row" style="justify-content:space-between;">
                <div class="dsf-step-label">ขั้นที่ 2: เลือก ${catInfo.icon} ${esc(catInfo.label)} ที่ต้องการ (${targets.length})</div>
                <div class="dsf-row">
                  ${catKey === "monsters" ? `
                    <div class="dsf-pills">
                      ${[["all", "ทั้งหมด"], ["normal", "ธรรมดา"], ["mini", "มินิบอส"], ["boss", "บอส"]].map(([k, l]) =>
                        `<button type="button" class="dsf-pill ${monSubFilter === k ? "active" : ""}" data-bh-mfil="${k}" style="padding:2px 7px;font-size:11px;">${l}</button>`
                      ).join("")}
                    </div>` : ""}
                  <input id="bh-tsearch" class="dsf-input" placeholder="🔍 ค้นหา..." value="${esc(targetSearch)}" style="width:150px;padding:3px 7px;font-size:11.5px;">
                </div>
              </div>
              <div class="dsf-target-grid">
                ${targets.length ? targets.map((e) => {
                  const isAct = e.coll === targetColl && e.item.id === targetId;
                  const bound = hasBinding(e.coll, e.item.id);
                  return `<button type="button" class="dsf-target-chip ${isAct ? "active" : ""}" data-bh-tcoll="${esc(e.coll)}" data-bh-tid="${esc(e.item.id)}">
                    ${bound ? `<span class="has-bind-dot" title="ผูกค่าไว้แล้ว"></span>` : ""}
                    <span>${esc(e.item.icon || catInfo.icon)} ${esc(e.item.name || e.item.id)}</span>
                    ${e.badge ? `<span class="dsf-badge" style="font-size:9.5px;padding:1px 5px;">${esc(e.badge)}</span>` : ""}
                  </button>`;
                }).join("") : `<span style="color:#64748b;font-size:12px;">ยังไม่มีรายการในหมวดนี้</span>`}
              </div>
            </div>

            <!-- Action & Section 1/2/3 Visibility Bar -->
            <div class="dsf-row" style="justify-content:space-between;background:#0b1120;padding:7px 9px;border-radius:8px;gap:8px;">
              <div class="dsf-sec-toggles">
                <b style="font-size:11.5px;color:#94a3b8;margin-right:2px;">เปิด-ปิดส่วน:</b>
                <button type="button" class="dsf-sec-pill ${secVisible.s1 ? "on" : ""}" data-sec-tog="s1">${secVisible.s1 ? "✅" : "⬜"} 1. สเตตัส & คลาส</button>
                <button type="button" class="dsf-sec-pill ${secVisible.s2 ? "on-purple" : ""}" data-sec-tog="s2">${secVisible.s2 ? "✅" : "⬜"} 2. เอฟเฟกต์ & สถานะ</button>
                <button type="button" class="dsf-sec-pill ${secVisible.s3 ? "on-green" : ""}" data-sec-tog="s3">${secVisible.s3 ? "✅" : "⬜"} 3. ฟิสิกส์ & โซน</button>
              </div>
              <div class="dsf-row">
                <button type="button" class="dsf-btn dsf-btn-purple" id="bh-rand-all">🎲 สุ่มค่า</button>
                <button type="button" class="dsf-btn dsf-btn-red" id="bh-disable-all-stats">⛔ ปิดสเตตัสทั้งหมด</button>
                <button type="button" class="dsf-btn dsf-btn-green" id="bh-save-bind" style="padding:6px 14px;">💾 บันทึกการผูกนี้</button>
              </div>
            </div>
          </div>
        </div>

        <!-- CARD: Preset / Template Manager (Inline Name, Category, Desc, Create/Rename/Delete) -->
        <div class="dsf-card ${isPanelCollapsed("bh_presets") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span style="color:#fde68a;">⚡ พรีเซ็ต / เทมเพลต (${visiblePresets.length})</span>
            <div class="dsf-row">
              <button type="button" class="dsf-pill ${presetFilterCat === "all" ? "active" : ""}" data-pf-mode="all" style="font-size:11px;padding:3px 8px;">ทุกหมวด</button>
              <button type="button" class="dsf-pill ${presetFilterCat === "current" ? "active" : ""}" data-pf-mode="current" style="font-size:11px;padding:3px 8px;">เฉพาะ ${esc(catInfo.label)}</button>
              <button type="button" class="dsf-btn dsf-btn-gold" id="bh-toggle-pmgr" style="padding:3px 9px;font-size:11.5px;">${showPresetMgr ? "ซ่อนกล่องตั้งชื่อ" : "+ ตั้งชื่อ / จัดการ Preset"}</button>
              ${collapseBtnHtml("bh_presets")}
            </div>
          </div>
          <div class="dsf-card-body">
            <div class="dsf-pills">
              ${visiblePresets.length ? visiblePresets.map(({ pr, idx }) => `
                <div style="display:inline-flex;align-items:center;gap:2px;background:${activePresetIdx === idx ? "#422006" : "#1e293b"};border:1px solid ${activePresetIdx === idx ? "#facc15" : "#334155"};border-radius:999px;padding:2px 4px 2px 9px;">
                  <button type="button" data-bh-pre="${idx}" style="background:transparent;border:none;color:${activePresetIdx === idx ? "#fef08a" : "#e2e8f0"};font-size:11.5px;font-weight:700;cursor:pointer;padding:2px 4px;box-shadow:none;" title="${esc(pr.desc || "")}">
                    ${esc(pr.name)} <small style="color:#94a3b8;font-weight:500;">(${esc(catLabelOf(pr.profileType || "all"))})</small>
                  </button>
                  <button type="button" class="dsf-icon-btn" data-pre-del="${idx}" title="ลบ Preset นี้" style="border-radius:999px !important;padding:1px 5px !important;">×</button>
                </div>`).join("") : `<span style="color:#64748b;font-size:12px;">ยังไม่มี Preset ในตัวกรองนี้</span>`}
            </div>
            ${showPresetMgr ? `
              <div class="dsf-preset-mgr">
                <label class="dsf-slider-row"><span>ชื่อพรีเซ็ต</span>
                  <input id="pm-name" class="dsf-input dsf-input-full" value="${esc(presetDraft.name)}" placeholder="เช่น น้ำยาแสง, บอสสายฟ้า">
                </label>
                <label class="dsf-slider-row"><span>เอาไปทำกับหมวด</span>
                  <select id="pm-cat" class="dsf-select dsf-select-full">
                    <option value="all" ${presetDraft.forCat === "all" ? "selected" : ""}>🌐 ทุกหมวด</option>
                    ${HUB_CATEGORIES.map((c) => `<option value="${c.key}" ${presetDraft.forCat === c.key ? "selected" : ""}>${c.icon} ${esc(c.label)}</option>`).join("")}
                  </select>
                </label>
                <label class="dsf-slider-row"><span>คำอธิบาย / ใช้ทำอะไร</span>
                  <input id="pm-desc" class="dsf-input dsf-input-full" value="${esc(presetDraft.desc)}" placeholder="เช่น แตะโดนแล้วเพิ่มพลังให้ธาตุแสง">
                </label>
                <div class="dsf-row" style="gap:5px;">
                  <button type="button" class="dsf-btn dsf-btn-gold" id="pm-save-new">💾 บันทึกใหม่</button>
                  ${activePresetIdx >= 0 && data.customPresets[activePresetIdx] ? `<button type="button" class="dsf-btn dsf-btn-blue" id="pm-update">✏️ อัปเดตชื่อ/ค่า</button>` : ""}
                </div>
              </div>` : ""}
          </div>
        </div>

        <!-- SECTIONS 1 / 2 / 3 (Dynamic grid based on toggled sections) -->
        ${openSecCount === 0 ? `
          <div class="dsf-card" style="text-align:center;color:#94a3b8;padding:18px;">
            ปิดการแสดงส่วนที่ 1 / 2 / 3 ไว้ทั้งหมด — กดปุ่มเปิดด้านบนเพื่อแสดงแผงที่ต้องการครับ
          </div>` : `
        <div class="dsf-bind-grid" style="grid-template-columns:repeat(${openSecCount},minmax(0,1fr));">
          ${secVisible.s1 ? `
          <!-- SECTION 1: Base Stats + Class Tier + Sound -->
          <div class="dsf-card ${draft.statsEnabled ? "dsf-card-highlight" : ""} ${isPanelCollapsed("bh_sec1") ? "is-collapsed" : ""}">
            <div class="dsf-card-title">
              <span>1. สเตตัสหลัก & คลาส</span>
              <div class="dsf-row">
                <label class="dsf-toggle-label" style="font-size:11px;"><input type="checkbox" id="bh-stats-master" ${draft.statsEnabled ? "checked" : ""}><span>เปิดใช้</span></label>
                ${collapseBtnHtml("bh_sec1")}
              </div>
            </div>
            <div class="dsf-card-body">
              <div style="display:flex;flex-direction:column;gap:6px;opacity:${draft.statsEnabled ? 1 : 0.4};">
                ${statDefs.map(([k, lbl, mn, mx, st]) => {
                  const s = draft.stats[k] || { on: false, val: 0 };
                  return `<div class="dsf-stat-box ${s.on ? "on" : ""}">
                    <div class="dsf-row" style="justify-content:space-between;">
                      <label class="dsf-toggle-label" style="font-size:12px;"><input type="checkbox" data-st-on="${k}" ${s.on ? "checked" : ""} ${draft.statsEnabled ? "" : "disabled"}><span>${lbl}</span></label>
                      <b id="bv-${k}" style="color:#fde68a;font-size:12px;">${s.val}</b>
                    </div>
                    <input type="range" data-st-sl="${k}" min="${mn}" max="${mx}" step="${st}" value="${s.val}" ${draft.statsEnabled && s.on ? "" : "disabled"}>
                  </div>`;
                }).join("")}
              </div>
              <div style="border-top:1px solid #263449;padding-top:8px;display:flex;flex-direction:column;gap:6px;">
                <div class="dsf-row" style="justify-content:space-between;">
                  <b style="font-size:12px;color:#38bdf8;">สายอาชีพ / คลาส</b>
                  <button type="button" class="dsf-btn" id="bh-add-class" style="padding:2px 7px;font-size:11px;">${showNewClass ? "ยกเลิก" : "+ เพิ่มคลาส"}</button>
                </div>
                ${showNewClass ? `
                  <div class="dsf-row" style="background:#0b1120;padding:6px;border-radius:7px;border:1px dashed #38bdf8;">
                    <input id="nc-icon" class="dsf-input" value="${esc(newClassDraft.icon)}" style="width:44px;text-align:center;">
                    <input id="nc-name" class="dsf-input" value="${esc(newClassDraft.name)}" placeholder="ชื่อคลาสใหม่" style="flex:1;min-width:100px;">
                    <button type="button" class="dsf-btn dsf-btn-green" id="nc-save" style="padding:3px 8px;">เพิ่ม</button>
                  </div>` : ""}
                <select class="dsf-select dsf-select-full" id="bh-class-id">
                  ${(data.customClasses || []).map((c) => `<option value="${esc(c.id)}" ${draft.classId === c.id ? "selected" : ""}>${esc(c.icon || "⚔️")} ${esc(c.name)}</option>`).join("")}
                </select>
                <div class="dsf-pills">
                  ${[1, 2, 3, 4].map((t) => `<button type="button" class="dsf-pill ${Number(draft.classTier) === t ? "active" : ""}" data-bh-tier="${t}">คลาส ${t}</button>`).join("")}
                </div>
                <label class="dsf-slider-row"><span>🔊 เสียงที่ผูกไว้</span>
                  <select class="dsf-select dsf-select-full" id="bh-sound">
                    <option value="">-- ไม่ผูกเสียง --</option>
                    ${(data.audio || []).map((a) => `<option value="${esc(a.id)}" ${draft.soundId === a.id ? "selected" : ""}>${esc(a.name || a.id)}</option>`).join("")}
                  </select>
                </label>
              </div>
            </div>
          </div>` : ""}

          ${secVisible.s2 ? `
          <!-- SECTION 2: Special Statuses + Effect Rules (Who/Where/When) -->
          <div class="dsf-card dsf-card-purple ${isPanelCollapsed("bh_sec2") ? "is-collapsed" : ""}">
            <div class="dsf-card-title">
              <span style="color:#c084fc;">2. เอฟเฟกต์ & สถานะพิเศษ</span>
              <div class="dsf-row">
                <button type="button" class="dsf-btn dsf-btn-green" id="bh-new-status" style="padding:3px 8px;font-size:11px;">${showNewStatus ? "ยกเลิก" : "+ สร้างสถานะ"}</button>
                ${collapseBtnHtml("bh_sec2")}
              </div>
            </div>
            <div class="dsf-card-body">
              ${showNewStatus ? `
                <div class="dsf-step-box" style="border-color:#c084fc;border-style:dashed;">
                  <div class="dsf-row">
                    <input id="ns-icon" class="dsf-input" value="${esc(newStatusDraft.icon)}" style="width:44px;text-align:center;">
                    <input id="ns-name" class="dsf-input" value="${esc(newStatusDraft.name)}" placeholder="ชื่อสถานะ เช่น หนาวสั่น" style="flex:1;min-width:110px;">
                    <input id="ns-col" type="color" value="${esc(newStatusDraft.color)}" style="width:32px;height:28px;border:none;background:none;">
                  </div>
                  <div class="dsf-row" style="justify-content:space-between;">
                    <label class="dsf-slider-row" style="flex:1;"><div class="dsf-slider-head"><span>ตัวคูณความเร็ว</span><b id="ns-spd-l">${newStatusDraft.speedMult}x</b></div><input id="ns-spd" type="range" min="0" max="2" step="0.05" value="${newStatusDraft.speedMult}"></label>
                    <button type="button" class="dsf-btn dsf-btn-purple" id="ns-save">บันทึกสถานะ</button>
                  </div>
                </div>` : ""}
              <div class="dsf-row" style="gap:5px;">
                ${(data.customStatuses || []).map((st) => {
                  const on = draft.statuses.includes(st.id);
                  return `<label class="dsf-status-chip ${on ? "on" : ""}" style="border-color:${on ? st.color : "#334155"};">
                    <input type="checkbox" data-bh-st="${esc(st.id)}" ${on ? "checked" : ""} style="width:auto;">
                    <span>${esc(st.icon || "✨")} ${esc(st.name)}</span>
                  </label>`;
                }).join("")}
              </div>
              <div style="background:#0b1120;border:1px solid #263449;border-radius:8px;padding:8px;display:flex;flex-direction:column;gap:6px;">
                <b style="font-size:12px;color:#fde68a;">✨ ผลลัพธ์ด่วนของเอฟเฟกต์</b>
                <div class="dsf-row" style="gap:10px;">
                  <label class="dsf-toggle-label"><input type="checkbox" id="ef-stun" ${draft.effectRule.stun ? "checked" : ""}><span>💫 สตั๊น</span></label>
                  <label class="dsf-toggle-label"><input type="checkbox" id="ef-life" ${draft.effectRule.lifesteal ? "checked" : ""}><span>🩸 ดูดเลือด</span></label>
                  <label class="dsf-toggle-label"><input type="checkbox" id="ef-float" ${draft.effectRule.float ? "checked" : ""}><span>🕊️ ลอยได้</span></label>
                  <label class="dsf-toggle-label"><input type="checkbox" id="ef-fade" ${draft.effectRule.fade ? "checked" : ""}><span>👻 จางหายได้</span></label>
                </div>
                <label class="dsf-slider-row"><span>มีผลกับใคร?</span>
                  <select class="dsf-select dsf-select-full" id="ef-who">
                    ${[["enemies", "ฝ่ายตรงข้าม"], ["allies", "ฝ่ายเรา/ทีม"], ["players", "ผู้เล่นเท่านั้น"], ["monsters", "มอนสเตอร์/บอสเท่านั้น"], ["everyone", "ทุกฝ่ายในระยะ"], ["self", "ตนเอง"]].map(([k, l]) => `<option value="${k}" ${draft.effectRule.who === k ? "selected" : ""}>${l}</option>`).join("")}
                  </select>
                </label>
                <label class="dsf-slider-row"><span>มีผลที่ไหน?</span>
                  <select class="dsf-select dsf-select-full" id="ef-where">
                    ${[["body", "ลำตัว / อาวุธ"], ["front", "ทับหน้าตัวละคร"], ["back", "ด้านหลังตัวละคร"], ["ground", "บนพื้น / รอบวัตถุ"], ["overhead", "เหนือศีรษะ"]].map(([k, l]) => `<option value="${k}" ${draft.effectRule.where === k ? "selected" : ""}>${l}</option>`).join("")}
                  </select>
                </label>
                <label class="dsf-slider-row"><span>มีผลเมื่อไหร่?</span>
                  <select class="dsf-select dsf-select-full" id="ef-when">
                    ${[["on_hit", "ตอนโจมตีโดน"], ["on_attack", "ตอนกดโจมตี"], ["on_hurt", "ตอนโดนตี"], ["on_use", "ตอนกดใช้ไอเทม"], ["on_touch", "ตอนแตะโดน"], ["on_near", "ตอนเดินเข้าใกล้"], ["on_step", "ตอนเหยียบ"]].map(([k, l]) => `<option value="${k}" ${draft.effectRule.when === k ? "selected" : ""}>${l}</option>`).join("")}
                  </select>
                </label>
                <label class="dsf-slider-row"><span>กรองตามธาตุ (เช่น น้ำยาความมืด/แสง)</span>
                  <select class="dsf-select dsf-select-full" id="bh-elem-filter">
                    ${[["any", "ทุกธาตุ"], ["dark", "🌑 ความมืด"], ["light", "✨ แสง"], ["fire", "🔥 ไฟ"], ["water", "💧 น้ำ"], ["earth", "🪨 ดิน"], ["wind", "🌪️ ลม"], ["ice", "❄️ น้ำแข็ง"], ["lightning", "⚡ สายฟ้า"]].map(([k, l]) => `<option value="${k}" ${draft.elementFilter === k ? "selected" : ""}>${l}</option>`).join("")}
                  </select>
                </label>
                <label class="dsf-slider-row"><span>ภาพเอฟเฟกต์ (Sprite Sheet)</span>
                  <select class="dsf-select dsf-select-full" id="bh-vfx">
                    <option value="">-- ไม่ผูกภาพเอฟเฟกต์ --</option>
                    ${(data.spriteSheets || []).map((s) => `<option value="${esc(s.id)}" ${draft.vfxSheetId === s.id ? "selected" : ""}>${esc(s.name || s.id)}</option>`).join("")}
                  </select>
                </label>
                <label class="dsf-slider-row"><span>ป้าย Pop-up / แจ้งเตือน</span>
                  <select class="dsf-select dsf-select-full" id="bh-ov">
                    <option value="">-- ไม่ผูกป้าย --</option>
                    ${(data.overlays || []).map((o) => `<option value="${esc(o.id)}" ${draft.overlayId === o.id ? "selected" : ""}>${esc(o.name || o.id)}</option>`).join("")}
                  </select>
                </label>
              </div>
            </div>
          </div>` : ""}

          ${secVisible.s3 ? `
          <!-- SECTION 3: Physics (Dash / Gravity / Scale Buff) + Prop Zone + Tags -->
          <div class="dsf-card ${isPanelCollapsed("bh_sec3") ? "is-collapsed" : ""}">
            <div class="dsf-card-title">
              <span style="color:#4ade80;">3. ฟิสิกส์การพุ่ง / แรงโน้มถ่วง / ขนาด</span>
              ${collapseBtnHtml("bh_sec3")}
            </div>
            <div class="dsf-card-body">
              <div class="dsf-stat-box ${draft.physics.dashOn ? "on" : ""}">
                <label class="dsf-toggle-label"><input type="checkbox" id="ph-dash-on" ${draft.physics.dashOn ? "checked" : ""}><span>💨 พุ่ง / ออกแรงผลักได้</span></label>
                <div class="dsf-row" style="margin:6px 0;">
                  ${[["left", "⬅ ซ้าย"], ["right", "➡️ ขวา"], ["up", "⬆️ ขึ้น"], ["down", "⬇️ ลง"]].map(([d, l]) =>
                    `<button type="button" class="dsf-pill ${draft.physics.dashDir === d ? "active" : ""}" data-dash-dir="${d}" style="flex:1;">${l}</button>`
                  ).join("")}
                </div>
                <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ความเร็วพุ่ง</span><b id="bv-dash">${draft.physics.dashSpeed}</b></div><input type="range" id="ph-dash-spd" min="0" max="600" step="10" value="${draft.physics.dashSpeed}"></div>
              </div>
              <div class="dsf-stat-box ${draft.physics.gravityOn ? "on" : ""}">
                <label class="dsf-toggle-label"><input type="checkbox" id="ph-grav-on" ${draft.physics.gravityOn ? "checked" : ""}><span>🌍 มีน้ำหนัก / แรงโน้มถ่วง</span></label>
                <div class="dsf-slider-row" style="margin-top:4px;"><div class="dsf-slider-head"><span>ตัวคูณน้ำหนัก</span><b id="bv-grav">${draft.physics.gravityScale}x</b></div><input type="range" id="ph-grav-sc" min="0" max="2.5" step="0.1" value="${draft.physics.gravityScale}"></div>
              </div>
              <div class="dsf-stat-box">
                <div class="dsf-slider-row"><div class="dsf-slider-head"><span>📏 ย่อ/ขยายร่างชั่วคราว (Transform)</span><b id="bv-tsc">${draft.transformScale}x</b></div><input type="range" id="bh-tsc" min="0.4" max="2.2" step="0.1" value="${draft.transformScale}"></div>
              </div>
              <div class="dsf-stat-box">
                <b style="font-size:11.5px;color:#fde68a;display:block;margin-bottom:4px;">🏷️ แท็กผสมคอมโบ (Interaction Tags)</b>
                <div class="dsf-pills">
                  ${allTags.map((tg) => `<button type="button" class="dsf-pill dsf-pill-purple ${draft.tags.includes(tg) ? "active" : ""}" data-bh-tag="${tg}">${tg}</button>`).join("")}
                </div>
              </div>
              ${targetColl === "events" || targetColl === "stages" ? `
                <div class="dsf-stat-box on" style="border-style:dashed;">
                  <label class="dsf-toggle-label"><input type="checkbox" id="pz-on" ${draft.propZone?.enabled ? "checked" : ""}><span>🧊 เปิดโซนทำงานอัตโนมัติ</span></label>
                  <div class="dsf-slider-row" style="margin-top:4px;"><div class="dsf-slider-head"><span>รัศมีโซน</span><b id="bv-pzrad">${draft.propZone?.radius || 120}px</b></div><input type="range" id="pz-rad" min="40" max="400" step="10" value="${draft.propZone?.radius || 120}"></div>
                  <label class="dsf-slider-row" style="margin-top:4px;"><span>บังคับเปลี่ยนท่า</span>
                    <select class="dsf-select dsf-select-full" id="pz-pose">
                      <option value="">-- ไม่บังคับ --</option>
                      ${allPoses.map((p) => `<option value="${p.id}" ${draft.propZone?.forcePose === p.id ? "selected" : ""}>${esc(p.label)}</option>`).join("")}
                    </select>
                  </label>
                </div>` : ""}
            </div>
          </div>` : ""}
        </div>`}

        <!-- Interaction Combo Tags Table -->
        <div class="dsf-card ${isPanelCollapsed("bh_combo") ? "is-collapsed" : ""}">
          <div class="dsf-card-title">
            <span>⚗️ ตารางธาตุ/วัตถุผสมคอมโบ (เช่น น้ำ + ไฟฟ้า = ช็อตแรง 2 เท่า)</span>
            <div class="dsf-row">
              <button type="button" class="dsf-btn dsf-btn-green" id="bh-add-combo">${showNewCombo ? "ยกเลิก" : "+ เพิ่มคอมโบใหม่"}</button>
              ${collapseBtnHtml("bh_combo")}
            </div>
          </div>
          <div class="dsf-card-body">
            ${showNewCombo ? `
              <div class="dsf-row" style="background:#0b1120;padding:7px;border-radius:7px;border:1px dashed #4ade80;">
                <input id="cb-a" class="dsf-input" value="${esc(newComboDraft.tagA)}" placeholder="แท็ก 1 (เช่น น้ำ)" style="width:120px;">
                <span>+</span>
                <input id="cb-b" class="dsf-input" value="${esc(newComboDraft.tagB)}" placeholder="แท็ก 2 (เช่น ไฟฟ้า)" style="width:120px;">
                <span>=</span>
                <input id="cb-r" class="dsf-input" value="${esc(newComboDraft.result)}" placeholder="ผลลัพธ์" style="flex:1;min-width:140px;">
                <input id="cb-m" type="number" step="0.1" min="1" max="5" class="dsf-input" value="${newComboDraft.dmgMult}" style="width:65px;">
                <button type="button" class="dsf-btn dsf-btn-green" id="cb-save">บันทึก</button>
              </div>` : ""}
            <div class="dsf-row" style="gap:6px;">
              ${(data.comboTags || []).map((cb, ci) => `
                <div style="background:#0f172a;border:1px solid #334155;border-radius:8px;padding:6px 10px;font-size:12px;display:flex;align-items:center;gap:6px;">
                  <span class="dsf-badge">${esc(cb.tagA)}</span>+<span class="dsf-badge">${esc(cb.tagB)}</span>=
                  <b style="color:#fde68a;">${esc(cb.result)}</b>
                  <span style="color:#4ade80;">(×${cb.dmgMult})</span>
                  <button type="button" class="dsf-icon-btn" data-cmb-del="${ci}">×</button>
                </div>
              `).join("")}
            </div>
          </div>
        </div>

        <!-- Summary Footer -->
        <div class="dsf-card ${isPanelCollapsed("bh_summary") ? "is-collapsed" : ""}" style="background:#0f172a;border-color:#38bdf8;font-size:12px;color:#cbd5e1;">
          <div class="dsf-card-title">
            <span>👁️ สรุปการผูกปัจจุบัน: ${esc(curTarget?.name || "—")}</span>
            ${collapseBtnHtml("bh_summary")}
          </div>
          <div class="dsf-card-body">
            <div>
              <span>หมวด: <b>${catInfo.icon} ${esc(catInfo.label)}</b></span> ·
              <span>สถานะ: ${draft.statuses.length ? draft.statuses.map((id) => data.customStatuses.find((s) => s.id === id)?.name || id).join(", ") : "ไม่มี"}</span> ·
              <span>สเตตัส: ${draft.statsEnabled ? Object.entries(draft.stats).filter(([, v]) => v.on).map(([k, v]) => `${k}=${v.val}`).join(", ") || "ยังไม่เปิด" : "ปิดทั้งหมด"}</span> ·
              <span>พุ่ง: ${draft.physics.dashOn ? `${draft.physics.dashDir} (${draft.physics.dashSpeed})` : "ปิด"}</span> ·
              <span>แรงโน้มถ่วง: ${draft.physics.gravityOn ? `${draft.physics.gravityScale}x` : "ปิด (ลอย)"}</span>
            </div>
          </div>
        </div>
      </div>
    `;

    const q = (s) => container.querySelector(s);
    const qa = (s) => container.querySelectorAll(s);

    // Step 1 category switch
    qa("[data-bh-cat]").forEach((b) => (b.onclick = () => {
      catKey = b.dataset.bhCat;
      monSubFilter = "all";
      targetSearch = "";
      const list = getCategoryTargets(catKey);
      if (list.length) {
        targetColl = list[0].coll;
        targetId = list[0].item.id;
        loadDraft(targetColl, targetId);
      } else {
        targetColl = catKey;
        targetId = "";
        draft = makeEmptyBind();
      }
      presetDraft.forCat = catKey;
      paint();
    }));

    // Step 2 target filter & selection
    qa("[data-bh-mfil]").forEach((b) => (b.onclick = () => { monSubFilter = b.dataset.bhMfil; paint(); }));
    q("#bh-tsearch")?.addEventListener("input", (ev) => { targetSearch = ev.target.value; paint(); });
    qa("[data-bh-tid]").forEach((b) => (b.onclick = () => {
      targetColl = b.dataset.bhTcoll;
      targetId = b.dataset.bhTid;
      loadDraft(targetColl, targetId);
      paint();
    }));

    // Section 1 / 2 / 3 toggles
    qa("[data-sec-tog]").forEach((b) => (b.onclick = () => {
      const k = b.dataset.secTog;
      secVisible[k] = !secVisible[k];
      paint();
    }));

    q("#bh-go-obj")?.addEventListener("click", () => onJumpObject?.(catKey, targetId));
    q("#bh-export-pack")?.addEventListener("click", () => onExportPack?.("presets"));

    // Preset filter & inline manager
    qa("[data-pf-mode]").forEach((b) => (b.onclick = () => { presetFilterCat = b.dataset.pfMode; paint(); }));
    q("#bh-toggle-pmgr")?.addEventListener("click", () => {
      showPresetMgr = !showPresetMgr;
      if (showPresetMgr && !presetDraft.name) {
        presetDraft = { name: curTarget?.name ? `พรีเซ็ต ${curTarget.name}` : "", forCat: catKey, desc: "" };
      }
      paint();
    });
    q("#pm-name")?.addEventListener("input", (ev) => { presetDraft.name = ev.target.value; });
    q("#pm-cat")?.addEventListener("change", (ev) => { presetDraft.forCat = ev.target.value; });
    q("#pm-desc")?.addEventListener("input", (ev) => { presetDraft.desc = ev.target.value; });

    qa("[data-bh-pre]").forEach((b) => (b.onclick = () => {
      const idx = Number(b.dataset.bhPre);
      const pr = data.customPresets[idx];
      if (!pr) return;
      activePresetIdx = idx;
      presetDraft = { name: pr.name || "", forCat: pr.profileType || "all", desc: pr.desc || "" };
      draft = { ...makeEmptyBind(), ...cloneObj(pr) };
      draft.stats = { ...makeEmptyBind().stats, ...(draft.stats || {}) };
      draft.effectRule = { ...makeEmptyBind().effectRule, ...(draft.effectRule || {}) };
      draft.physics = { ...makeEmptyBind().physics, ...(draft.physics || {}) };
      draft.propZone = { ...makeEmptyBind().propZone, ...(draft.propZone || {}) };
      notify(`โหลด Preset "${pr.name}" แล้ว`);
      paint();
    }));

    qa("[data-pre-del]").forEach((b) => (b.onclick = () => {
      const idx = Number(b.dataset.preDel);
      const nm = data.customPresets[idx]?.name || "";
      if (!confirm(`ลบ Preset "${nm}"?`)) return;
      data.customPresets.splice(idx, 1);
      if (activePresetIdx === idx) activePresetIdx = -1;
      else if (activePresetIdx > idx) activePresetIdx--;
      saveWithUndo(`ลบ Preset "${nm}" แล้ว`);
      paint();
    }));

    q("#pm-save-new")?.addEventListener("click", () => {
      const nm = presetDraft.name.trim();
      if (!nm) return notify("กรุณาตั้งชื่อ Preset ก่อนครับ");
      const entry = {
        id: "bp_" + Date.now().toString(36),
        name: nm,
        desc: presetDraft.desc.trim() || "Preset ที่ตั้งชื่อเอง",
        profileType: presetDraft.forCat || catKey,
        ...cloneObj(draft),
      };
      data.customPresets.push(entry);
      activePresetIdx = data.customPresets.length - 1;
      saveWithUndo(`บันทึก Preset "${nm}" แล้ว!`);
      paint();
    });

    q("#pm-update")?.addEventListener("click", () => {
      if (activePresetIdx < 0 || !data.customPresets[activePresetIdx]) return;
      const nm = presetDraft.name.trim();
      if (!nm) return notify("กรุณาตั้งชื่อ Preset ก่อนครับ");
      const prevId = data.customPresets[activePresetIdx].id;
      data.customPresets[activePresetIdx] = {
        id: prevId,
        name: nm,
        desc: presetDraft.desc.trim(),
        profileType: presetDraft.forCat || "all",
        ...cloneObj(draft),
      };
      saveWithUndo(`อัปเดต Preset "${nm}" แล้ว!`);
      paint();
    });

    // Section 1 controls
    q("#bh-stats-master")?.addEventListener("change", (ev) => { draft.statsEnabled = ev.target.checked; paint(); });
    q("#bh-disable-all-stats")?.addEventListener("click", () => {
      draft.statsEnabled = false;
      Object.values(draft.stats).forEach((s) => (s.on = false));
      notify("ปิดสถานะหลักทั้งหมดแล้ว!");
      paint();
    });
    qa("[data-st-on]").forEach((cb) => (cb.onchange = () => { draft.stats[cb.dataset.stOn].on = cb.checked; paint(); }));
    qa("[data-st-sl]").forEach((sl) => (sl.oninput = () => {
      const k = sl.dataset.stSl;
      draft.stats[k].val = Number(sl.value);
      const lb = q("#bv-" + k);
      if (lb) lb.textContent = sl.value;
    }));
    q("#bh-class-id")?.addEventListener("change", (ev) => { draft.classId = ev.target.value; });
    qa("[data-bh-tier]").forEach((b) => (b.onclick = () => { draft.classTier = Number(b.dataset.bhTier); paint(); }));
    q("#bh-add-class")?.addEventListener("click", () => { showNewClass = !showNewClass; paint(); });
    q("#nc-icon")?.addEventListener("input", (ev) => { newClassDraft.icon = ev.target.value; });
    q("#nc-name")?.addEventListener("input", (ev) => { newClassDraft.name = ev.target.value; });
    q("#nc-save")?.addEventListener("click", () => {
      const nm = newClassDraft.name.trim();
      if (!nm) return notify("กรอกชื่อคลาสก่อนครับ");
      const id = "cls_" + Date.now().toString(36);
      data.customClasses.push({ id, name: nm, tier: 1, icon: newClassDraft.icon || "⭐", role: "คลาสที่เพิ่มเอง" });
      draft.classId = id;
      newClassDraft = { name: "", icon: "⭐" };
      showNewClass = false;
      saveWithUndo(`เพิ่มคลาส "${nm}" แล้ว!`);
      paint();
    });
    q("#bh-sound")?.addEventListener("change", (ev) => { draft.soundId = ev.target.value; });

    // Section 2 controls
    q("#bh-new-status")?.addEventListener("click", () => { showNewStatus = !showNewStatus; paint(); });
    q("#ns-icon")?.addEventListener("input", (ev) => { newStatusDraft.icon = ev.target.value; });
    q("#ns-name")?.addEventListener("input", (ev) => { newStatusDraft.name = ev.target.value; });
    q("#ns-col")?.addEventListener("input", (ev) => { newStatusDraft.color = ev.target.value; });
    q("#ns-spd")?.addEventListener("input", (ev) => {
      newStatusDraft.speedMult = Number(ev.target.value);
      const lb = q("#ns-spd-l");
      if (lb) lb.textContent = ev.target.value + "x";
    });
    q("#ns-save")?.addEventListener("click", () => {
      const nm = newStatusDraft.name.trim();
      if (!nm) return notify("กรอกชื่อสถานะก่อนครับ");
      const id = "st_" + Date.now().toString(36);
      data.customStatuses.push({ id, name: nm, icon: newStatusDraft.icon || "✨", color: newStatusDraft.color || "#38bdf8", speedMult: newStatusDraft.speedMult, dps: 0, shake: true, duration: 4 });
      draft.statuses.push(id);
      newStatusDraft = { name: "", icon: "🥶", color: "#38bdf8", speedMult: 0.7 };
      showNewStatus = false;
      saveWithUndo(`สร้างสถานะ "${nm}" แล้ว!`);
      paint();
    });
    qa("[data-bh-st]").forEach((cb) => (cb.onchange = () => {
      const id = cb.dataset.bhSt;
      if (cb.checked && !draft.statuses.includes(id)) draft.statuses.push(id);
      if (!cb.checked) draft.statuses = draft.statuses.filter((x) => x !== id);
      paint();
    }));
    q("#ef-stun")?.addEventListener("change", (ev) => { draft.effectRule.stun = ev.target.checked; });
    q("#ef-life")?.addEventListener("change", (ev) => { draft.effectRule.lifesteal = ev.target.checked; });
    q("#ef-float")?.addEventListener("change", (ev) => { draft.effectRule.float = ev.target.checked; });
    q("#ef-fade")?.addEventListener("change", (ev) => { draft.effectRule.fade = ev.target.checked; });
    q("#ef-who")?.addEventListener("change", (ev) => { draft.effectRule.who = ev.target.value; });
    q("#ef-where")?.addEventListener("change", (ev) => { draft.effectRule.where = ev.target.value; });
    q("#ef-when")?.addEventListener("change", (ev) => { draft.effectRule.when = ev.target.value; });
    q("#bh-elem-filter")?.addEventListener("change", (ev) => { draft.elementFilter = ev.target.value; });
    q("#bh-vfx")?.addEventListener("change", (ev) => { draft.vfxSheetId = ev.target.value; });
    q("#bh-ov")?.addEventListener("change", (ev) => { draft.overlayId = ev.target.value; });

    // Section 3 controls
    q("#ph-dash-on")?.addEventListener("change", (ev) => { draft.physics.dashOn = ev.target.checked; paint(); });
    qa("[data-dash-dir]").forEach((b) => (b.onclick = () => { draft.physics.dashDir = b.dataset.dashDir; paint(); }));
    q("#ph-dash-spd")?.addEventListener("input", (ev) => { draft.physics.dashSpeed = Number(ev.target.value); q("#bv-dash").textContent = ev.target.value; });
    q("#ph-grav-on")?.addEventListener("change", (ev) => { draft.physics.gravityOn = ev.target.checked; paint(); });
    q("#ph-grav-sc")?.addEventListener("input", (ev) => { draft.physics.gravityScale = Number(ev.target.value); q("#bv-grav").textContent = ev.target.value + "x"; });
    q("#bh-tsc")?.addEventListener("input", (ev) => { draft.transformScale = Number(ev.target.value); q("#bv-tsc").textContent = ev.target.value + "x"; });
    qa("[data-bh-tag]").forEach((b) => (b.onclick = () => {
      const tg = b.dataset.bhTag;
      if (draft.tags.includes(tg)) draft.tags = draft.tags.filter((x) => x !== tg);
      else draft.tags.push(tg);
      paint();
    }));
    q("#pz-on")?.addEventListener("change", (ev) => { draft.propZone.enabled = ev.target.checked; });
    q("#pz-rad")?.addEventListener("input", (ev) => { draft.propZone.radius = Number(ev.target.value); q("#bv-pzrad").textContent = ev.target.value + "px"; });
    q("#pz-pose")?.addEventListener("change", (ev) => { draft.propZone.forcePose = ev.target.value; });

    // Combos inline
    q("#bh-add-combo")?.addEventListener("click", () => { showNewCombo = !showNewCombo; paint(); });
    q("#cb-a")?.addEventListener("input", (ev) => { newComboDraft.tagA = ev.target.value; });
    q("#cb-b")?.addEventListener("input", (ev) => { newComboDraft.tagB = ev.target.value; });
    q("#cb-r")?.addEventListener("input", (ev) => { newComboDraft.result = ev.target.value; });
    q("#cb-m")?.addEventListener("input", (ev) => { newComboDraft.dmgMult = Number(ev.target.value) || 1.5; });
    q("#cb-save")?.addEventListener("click", () => {
      const a = newComboDraft.tagA.trim(), b = newComboDraft.tagB.trim(), r = newComboDraft.result.trim();
      if (!a || !b || !r) return notify("กรอกแท็ก 1, แท็ก 2 และผลลัพธ์ให้ครบครับ");
      data.comboTags.push({ id: "cmb_" + Date.now().toString(36), tagA: a, tagB: b, result: r, dmgMult: newComboDraft.dmgMult || 1.5, enabled: true });
      newComboDraft = { tagA: "", tagB: "", result: "", dmgMult: 1.8 };
      showNewCombo = false;
      saveWithUndo("เพิ่มคอมโบใหม่แล้ว!");
      paint();
    });
    qa("[data-cmb-del]").forEach((b) => (b.onclick = () => {
      data.comboTags.splice(Number(b.dataset.cmbDel), 1);
      saveWithUndo("ลบคอมโบแล้ว");
      paint();
    }));

    // Randomize & Save
    q("#bh-rand-all")?.addEventListener("click", () => {
      draft.statsEnabled = true;
      for (const [k, , mn, mx, st] of statDefs) {
        if (draft.stats[k].on) {
          const steps = Math.floor((mx - mn) / st);
          draft.stats[k].val = Number((mn + Math.floor(Math.random() * (steps + 1)) * st).toFixed(1));
        }
      }
      if (data.customStatuses.length) {
        const pick = data.customStatuses[Math.floor(Math.random() * data.customStatuses.length)].id;
        if (!draft.statuses.includes(pick)) draft.statuses.push(pick);
      }
      notify("สุ่มค่าที่เปิด Toggle ไว้แล้ว!");
      paint();
    });

    q("#bh-save-bind")?.addEventListener("click", () => {
      if (!targetId) return notify("เลือกเป้าหมายก่อนครับ");
      const entry = { profileType: targetColl, targetId, config: cloneObj(draft), updatedAt: Date.now() };
      const idx = data.customBindings.findIndex((b) => b.profileType === targetColl && b.targetId === targetId);
      if (idx >= 0) data.customBindings[idx] = entry;
      else data.customBindings.push(entry);

      const obj = (data[targetColl] || []).find((x) => x.id === targetId);
      if (obj) {
        if (draft.statsEnabled) {
          for (const [k, v] of Object.entries(draft.stats)) if (v.on) obj[k] = v.val;
        }
        obj.boundStatuses = [...draft.statuses];
        obj.boundPhysics = { ...draft.physics };
        obj.effectRule = { ...draft.effectRule };
        obj.tags = [...draft.tags];
        obj.transformScale = draft.transformScale;
        if (draft.vfxSheetId) obj.linkedEffectId = draft.vfxSheetId;
        if (draft.soundId) obj.linkedSoundId = draft.soundId;
        if (draft.classId) obj.classId = draft.classId;
        if (draft.classTier) obj.tier = draft.classTier;
        if (draft.propZone?.enabled) obj.propZone = { ...draft.propZone };
      }
      saveWithUndo("บันทึกการผูกให้ '" + (curTarget?.name || targetId) + "' แล้ว!");
      paint();
    });

    bindCollapseButtons(container);
    restoreScrollState(container, prevScroll);
  }

  paint();
}

export function renderWeatherStudio(container, ctxApi) {
  const { data, store, getImage, notify, saveWithUndo, getUseWebP } = ctxApi;
  ensureStudioData(data);

  let wIdx = 0;
  let previewStageId = data.stages?.[0]?.id || "";
  let testFacing = 1; // 1 = right, -1 = left
  let rafId = 0;

  // Offscreen canvas for clean destination-out keyhole spotlight mask (zero black inner triangle!)
  const maskCv = document.createElement("canvas");
  maskCv.width = 640;
  maskCv.height = 360;
  const maskCtx = maskCv.getContext("2d");

  function paint() {
    if (rafId) cancelAnimationFrame(rafId);
    const prevScroll = captureScrollState(container);
    const list = data.weathers || [];
    if (wIdx >= list.length) wIdx = 0;
    const w = list[wIdx];
    if (w) {
      w.darkness ??= 0;
      w.blur ??= 0;
      w.shake ??= 0;
      w.spotlightMode ??= "none";
      w.spotlightRadius ??= 150;
      w.hpPerSec ??= 0;
      w.speedMult ??= 1;
      w.targetPlayer ??= true;
      w.targetMonster ??= true;
      w.targetItems ??= false;
      w.triggerDelaySec ??= 0;
      w.durationSec ??= 0;
      w.opacity ??= 0.85;
      w.particleType ??= "none";
    }

    container.innerHTML = `
      <div class="dsf-split-3">
        <!-- List of Weathers -->
        <aside class="dsf-list-pane">
          <b style="color:#facc15;font-size:13px;">🌦️ สภาพอากาศ (${list.length})</b>
          <div class="dsf-list-scroll">
            ${list.map((x, i) => `
              <div class="dsf-item-card ${i === wIdx ? "active" : ""}" data-w-idx="${i}">
                <div class="dsf-thumb">${x.image ? `<img src="${esc(x.image)}" alt="">` : "🌦️"}</div>
                <div class="dsf-item-meta">
                  <div class="dsf-item-title">${esc(x.name)}</div>
                  <div class="dsf-item-sub">${esc(x.effectType || "custom")} ${x.hpPerSec ? `· HP ${x.hpPerSec}/s` : ""}</div>
                </div>
              </div>`).join("")}
          </div>
          <div class="dsf-row">
            <button type="button" class="dsf-btn dsf-btn-green" id="w-add-new" style="flex:1;justify-content:center;">+ เพิ่มใหม่</button>
            <button type="button" class="dsf-btn" id="w-clone" style="flex:1;justify-content:center;">📋 ก๊อปปี้</button>
          </div>
        </aside>

        <!-- Weather Studio Workspace -->
        <main class="dsf-work-pane">
          ${!w ? "" : `
            <!-- Quick Preset Strip -->
            <div class="dsf-card dsf-card-gold ${isPanelCollapsed("w_presets") ? "is-collapsed" : ""}">
              <div class="dsf-card-title">
                <span style="color:#facc15;font-size:12.5px;">✨ พรีเซ็ตสภาพอากาศแฟนซี (12 แบบ)</span>
                <div class="dsf-row">
                  <button type="button" class="dsf-btn dsf-btn-red" id="w-del">🗑️</button>
                  <button type="button" class="dsf-btn dsf-btn-green" id="w-save">💾 บันทึก</button>
                  ${collapseBtnHtml("w_presets")}
                </div>
              </div>
              <div class="dsf-card-body">
                <div class="dsf-pills">
                  ${WEATHER_PRESETS.map((pr, pi) => `<button type="button" class="dsf-pill" data-w-pre="${pi}">${esc(pr.name)}</button>`).join("")}
                </div>
              </div>
            </div>

            <!-- Live Stage Weather Preview -->
            <div class="dsf-card dsf-card-highlight ${isPanelCollapsed("w_preview") ? "is-collapsed" : ""}">
              <div class="dsf-card-title">
                <span>🖼️ พรีวิวสภาพอากาศบนด่านจริง</span>
                ${collapseBtnHtml("w_preview")}
              </div>
              <div class="dsf-card-body">
                <div class="dsf-preview-grid" style="grid-template-columns:1.25fr 1fr;">
                  <div class="dsf-canvas-box">
                    <canvas id="w-prev-cv" width="640" height="360" style="width:100%;border-radius:8px;background:#0b1120;"></canvas>
                    <div class="dsf-row" style="width:100%;justify-content:space-between;">
                      <select id="w-prev-stage" class="dsf-select">
                        ${(data.stages || []).map((st) => `<option value="${esc(st.id)}" ${st.id === previewStageId ? "selected" : ""}>ฉากพรีวิว: ${esc(st.name)}</option>`).join("")}
                      </select>
                      <button type="button" class="dsf-btn" id="w-flip-face">🔄 หันตัวละคร: ${testFacing > 0 ? "ขวา →" : "← ซ้าย"}</button>
                    </div>
                  </div>
                  <div style="display:flex;flex-direction:column;gap:8px;">
                    <div class="dsf-row">
                      <input id="w-name" class="dsf-input" value="${esc(w.name)}" style="flex:1;font-weight:700;">
                      <label class="dsf-btn dsf-btn-blue" style="cursor:pointer;">
                        📤 รูปซ้อน
                        <input type="file" id="w-img-up" accept="image/*" hidden>
                      </label>
                    </div>
                    <div class="dsf-slider-grid">
                      <div class="dsf-slider-row"><div class="dsf-slider-head"><span>🌑 ความมืด-สว่าง</span><b id="wl-dark">${w.darkness}</b></div><input id="ws-dark" type="range" min="0" max="0.98" step="0.02" value="${w.darkness}"></div>
                      <div class="dsf-slider-row"><div class="dsf-slider-head"><span>🌫️ ภาพเบลอ (Blur)</span><b id="wl-blur">${w.blur}px</b></div><input id="ws-blur" type="range" min="0" max="8" step="0.5" value="${w.blur}"></div>
                      <div class="dsf-slider-row"><div class="dsf-slider-head"><span>📳 จอสั่น (Shake)</span><b id="wl-shake">${w.shake}</b></div><input id="ws-shake" type="range" min="0" max="12" step="0.5" value="${w.shake}"></div>
                      <div class="dsf-slider-row"><div class="dsf-slider-head"><span>🔦 ขนาดวงสปอร์ตไลท์</span><b id="wl-srad">${w.spotlightRadius}px</b></div><input id="ws-srad" type="range" min="60" max="320" step="10" value="${w.spotlightRadius}"></div>
                    </div>
                    <label class="dsf-slider-row"><span>🔦 โหมดปิดไฟ / สปอร์ตไลท์</span>
                      <select class="dsf-select dsf-select-full" id="w-spot-mode">
                        <option value="none" ${w.spotlightMode === "none" ? "selected" : ""}>ไม่ปิดไฟ (เห็นทั้งฉาก)</option>
                        <option value="circle" ${w.spotlightMode === "circle" ? "selected" : ""}>สปอร์ตไลท์วงกลมรอบตัวละคร</option>
                        <option value="cone" ${w.spotlightMode === "cone" ? "selected" : ""}>ไฟฉายส่องตามทิศที่ตัวละครหัน</option>
                      </select>
                    </label>
                    <label class="dsf-slider-row"><span>✨ เอฟเฟกต์อนุภาค</span>
                      <select class="dsf-select dsf-select-full" id="w-ptype">
                        ${[["none", "ไม่มี"], ["rain", "ฝนตก"], ["poison", "ฝนพิษ/กรด"], ["snow", "หิมะตก"], ["ember", "เถ้าไฟแดง"], ["lightning", "ฟ้าผ่า"], ["meteor", "อุกกาบาต"], ["stars", "ละอองดาวไร้แรงโน้มถ่วง"], ["petals", "กลีบดอกไม้"], ["fog", "หมอกลอย"]].map(([k, l]) => `<option value="${k}" ${w.particleType === k ? "selected" : ""}>${l}</option>`).join("")}
                      </select>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <!-- Gameplay Effects + Target Filter + Timer -->
            <div class="dsf-card ${isPanelCollapsed("w_effects") ? "is-collapsed" : ""}">
              <div class="dsf-card-title">
                <span>⚡ ผลต่อเกม · เป้าหมาย · การตั้งเวลาเปลี่ยนสภาพอากาศ</span>
                ${collapseBtnHtml("w_effects")}
              </div>
              <div class="dsf-card-body">
                <div class="dsf-slider-grid" style="grid-template-columns:repeat(auto-fit,minmax(190px,1fr));">
                  <div class="dsf-slider-row"><div class="dsf-slider-head"><span>HP ต่อวินาที (ลบ=พิษ / บวก=ฮีล)</span><b id="wl-hp">${w.hpPerSec}</b></div><input id="ws-hp" type="range" min="-30" max="30" step="1" value="${w.hpPerSec}"></div>
                  <div class="dsf-slider-row"><div class="dsf-slider-head"><span>ตัวคูณความเร็ว</span><b id="wl-spd">${w.speedMult}x</b></div><input id="ws-spd" type="range" min="0.2" max="2" step="0.05" value="${w.speedMult}"></div>
                  <div class="dsf-slider-row"><div class="dsf-slider-head"><span>เกิดหลังเริ่มด่าน (วิ)</span><b id="wl-del">${w.triggerDelaySec}s</b></div><input id="ws-del" type="range" min="0" max="300" step="5" value="${w.triggerDelaySec}"></div>
                  <div class="dsf-slider-row"><div class="dsf-slider-head"><span>อยู่นาน (0=ทั้งด่าน)</span><b id="wl-dur">${w.durationSec}s</b></div><input id="ws-dur" type="range" min="0" max="300" step="5" value="${w.durationSec}"></div>
                  <label class="dsf-slider-row"><span>ติดสถานะพิเศษ</span>
                    <select class="dsf-select dsf-select-full" id="w-status">
                      <option value="">-- ไม่ติดสถานะ --</option>
                      ${(data.customStatuses || []).map((st) => `<option value="${esc(st.id)}" ${w.statusId === st.id ? "selected" : ""}>${esc(st.icon || "")} ${esc(st.name)}</option>`).join("")}
                    </select>
                  </label>
                  <label class="dsf-slider-row"><span>หมดเวลาแล้วเปลี่ยนเป็น</span>
                    <select class="dsf-select dsf-select-full" id="w-next">
                      <option value="">-- ปิดสภาพอากาศ / ปกติ --</option>
                      ${list.map((nx) => `<option value="${esc(nx.id)}" ${w.nextWeatherId === nx.id ? "selected" : ""}>${esc(nx.name)}</option>`).join("")}
                    </select>
                  </label>
                </div>
                <div class="dsf-row" style="gap:16px;margin-top:4px;">
                  <b style="font-size:12px;color:#fde68a;">มีผลกับใครบ้าง:</b>
                  <label class="dsf-toggle-label"><input type="checkbox" id="wt-pl" ${w.targetPlayer !== false ? "checked" : ""}><span>ผู้เล่น</span></label>
                  <label class="dsf-toggle-label"><input type="checkbox" id="wt-mn" ${w.targetMonster !== false ? "checked" : ""}><span>มอนสเตอร์/บอส</span></label>
                  <label class="dsf-toggle-label"><input type="checkbox" id="wt-it" ${w.targetItems ? "checked" : ""}><span>ไอเทม/ของในฉาก</span></label>
                </div>
              </div>
            </div>
          `}
        </main>
      </div>
    `;

    const q = (s) => container.querySelector(s);
    const qa = (s) => container.querySelectorAll(s);
    qa("[data-w-idx]").forEach((el) => (el.onclick = () => { wIdx = Number(el.dataset.wIdx); paint(); }));
    q("#w-add-new")?.addEventListener("click", () => {
      const nw = { ...cloneObj(WEATHER_PRESETS[2]), id: "weather_" + Date.now().toString(36), name: "สภาพอากาศใหม่" };
      data.weathers.push(nw);
      wIdx = data.weathers.length - 1;
      saveWithUndo("เพิ่มสภาพอากาศใหม่แล้ว!");
      paint();
    });
    q("#w-clone")?.addEventListener("click", () => {
      if (!w) return;
      const cp = { ...cloneObj(w), id: "weather_" + Date.now().toString(36), name: w.name + " (สำเนา)" };
      data.weathers.push(cp);
      wIdx = data.weathers.length - 1;
      saveWithUndo("ก๊อปปี้สภาพอากาศแล้ว!");
      paint();
    });
    if (!w) return;

    qa("[data-w-pre]").forEach((b) => (b.onclick = () => {
      const pr = WEATHER_PRESETS[Number(b.dataset.wPre)];
      const keepId = w.id;
      const keepImg = w.image;
      Object.assign(w, cloneObj(pr));
      w.id = keepId;
      if (keepImg) w.image = keepImg;
      saveWithUndo("ใช้พรีเซ็ต '" + pr.name + "' แล้ว!");
      paint();
    }));
    q("#w-del")?.addEventListener("click", () => {
      if (!confirm("ลบสภาพอากาศนี้?")) return;
      data.weathers.splice(wIdx, 1);
      wIdx = Math.max(0, wIdx - 1);
      saveWithUndo("ลบแล้ว");
      paint();
    });
    q("#w-save")?.addEventListener("click", () => saveWithUndo("บันทึกสภาพอากาศ '" + w.name + "' แล้ว!"));
    q("#w-name")?.addEventListener("input", (ev) => { w.name = ev.target.value; });
    q("#w-prev-stage")?.addEventListener("change", (ev) => { previewStageId = ev.target.value; });
    q("#w-flip-face")?.addEventListener("click", (ev) => { testFacing *= -1; ev.currentTarget.textContent = "🔄 หันตัวละคร: " + (testFacing > 0 ? "ขวา →" : "← ซ้าย"); });
    q("#w-img-up")?.addEventListener("change", async (ev) => {
      const f = ev.target.files?.[0]; if (!f) return;
      w.image = await compressImageIfEnabled(f, getUseWebP(), store);
      saveWithUndo("อัปโหลดรูปสภาพอากาศแล้ว!");
      paint();
    });
    const bSl = (id, key, lbl, suf = "") => {
      q(id)?.addEventListener("input", (ev) => { w[key] = Number(ev.target.value); q(lbl).textContent = ev.target.value + suf; });
    };
    bSl("#ws-dark", "darkness", "#wl-dark");
    bSl("#ws-blur", "blur", "#wl-blur", "px");
    bSl("#ws-shake", "shake", "#wl-shake");
    bSl("#ws-srad", "spotlightRadius", "#wl-srad", "px");
    bSl("#ws-hp", "hpPerSec", "#wl-hp");
    bSl("#ws-spd", "speedMult", "#wl-spd", "x");
    bSl("#ws-del", "triggerDelaySec", "#wl-del", "s");
    bSl("#ws-dur", "durationSec", "#wl-dur", "s");
    q("#w-spot-mode")?.addEventListener("change", (ev) => { w.spotlightMode = ev.target.value; });
    q("#w-ptype")?.addEventListener("change", (ev) => { w.particleType = ev.target.value; });
    q("#w-status")?.addEventListener("change", (ev) => { w.statusId = ev.target.value; });
    q("#w-next")?.addEventListener("change", (ev) => { w.nextWeatherId = ev.target.value; });
    q("#wt-pl")?.addEventListener("change", (ev) => { w.targetPlayer = ev.target.checked; });
    q("#wt-mn")?.addEventListener("change", (ev) => { w.targetMonster = ev.target.checked; });
    q("#wt-it")?.addEventListener("change", (ev) => { w.targetItems = ev.target.checked; });

    // Live animated stage weather preview with clean destination-out keyhole spotlight mask
    const cv = q("#w-prev-cv");
    const ctx = cv?.getContext("2d");
    const particles = Array.from({ length: 42 }, (_, i) => ({ x: (i * 53) % 640, y: (i * 37) % 360, sp: 1 + (i % 4) * 0.45 }));

    function tick(now) {
      if (!cv || !cv.isConnected) return;
      const t = now / 1000;
      const wd = cv.width, ht = cv.height;
      ctx.save();
      ctx.clearRect(0, 0, wd, ht);

      const shAmt = Number(w.shake || 0);
      if (shAmt > 0) ctx.translate((Math.random() - 0.5) * shAmt * 2, (Math.random() - 0.5) * shAmt * 2);

      // Stage background with optional blur
      ctx.save();
      if (Number(w.blur || 0) > 0) ctx.filter = `blur(${w.blur}px)`;
      const stg = (data.stages || []).find((s) => s.id === previewStageId) || data.stages?.[0];
      const bgIm = getImage(stg?.background) || getImage(globalThis.DSF_MEDIA?.[stg?.theme]) || getImage(globalThis.DSF_MEDIA?.yard);
      if (bgIm) ctx.drawImage(bgIm, 0, 0, wd, ht);
      else { ctx.fillStyle = "#1e293b"; ctx.fillRect(0, 0, wd, ht); }
      ctx.restore();

      // Custom weather overlay image
      if (w.image) {
        const wim = getImage(w.image);
        if (wim) { ctx.save(); ctx.globalAlpha = Number(w.opacity ?? 0.85); ctx.drawImage(wim, 0, 0, wd, ht); ctx.restore(); }
      }

      // Demo character silhouette
      const px = wd * 0.45, py = ht * 0.76;
      const cx = px, cy = py - 32;
      ctx.fillStyle = "#38bdf8";
      ctx.beginPath(); ctx.roundRect(px - 16, py - 46, 32, 34, 8); ctx.fill();
      ctx.fillStyle = "#fed7aa";
      ctx.beginPath(); ctx.arc(px, py - 58, 14, 0, Math.PI * 2); ctx.fill();

      // Tint
      if (w.tint) { ctx.fillStyle = w.tint; ctx.fillRect(0, 0, wd, ht); }

      // Particles
      const pt = w.particleType || "none";
      if (pt !== "none") {
        for (const p of particles) {
          if (pt === "rain" || pt === "poison") {
            p.y = (p.y + 8 * p.sp) % ht;
            p.x = (p.x + 1.5) % wd;
            ctx.strokeStyle = pt === "poison" ? "#84cc16" : "#7dd3fc";
            ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4, p.y + 14); ctx.stroke();
          } else if (pt === "snow" || pt === "petals") {
            p.y = (p.y + 1.8 * p.sp) % ht;
            p.x = (p.x + Math.sin(t * 2 + p.y * 0.04) * 1.4 + wd) % wd;
            ctx.fillStyle = pt === "petals" ? "#f9a8d4" : "#fff";
            ctx.beginPath(); ctx.arc(p.x, p.y, pt === "petals" ? 4.5 : 3, 0, Math.PI * 2); ctx.fill();
          } else if (pt === "stars" || pt === "ember") {
            p.y = (p.y - 1.8 * p.sp + ht) % ht;
            ctx.fillStyle = pt === "ember" ? "#f97316" : "#c084fc";
            ctx.beginPath(); ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2); ctx.fill();
          } else if (pt === "meteor") {
            p.y = (p.y + 7 * p.sp) % ht;
            p.x = (p.x - 5 * p.sp + wd) % wd;
            ctx.fillStyle = "#fb923c";
            ctx.beginPath(); ctx.arc(p.x, p.y, 6, 0, Math.PI * 2); ctx.fill();
          } else if (pt === "fog") {
            ctx.fillStyle = "rgba(226,232,240,0.06)";
            ctx.beginPath(); ctx.ellipse((p.x + t * 20) % (wd + 120) - 60, p.y, 90, 26, 0, 0, Math.PI * 2); ctx.fill();
          }
        }
        if (pt === "lightning" && Math.sin(t * 17) > 0.94) {
          ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fillRect(0, 0, wd, ht);
        }
      }

      // Darkness & Clean Keyhole Spotlight Mask (destination-out eliminates inner black triangle!)
      const dk = Math.max(0, Math.min(0.98, Number(w.darkness || 0)));
      if (dk > 0) {
        if (w.spotlightMode === "circle" || w.spotlightMode === "cone") {
          const rad = Number(w.spotlightRadius || 150);
          if (maskCv.width !== wd || maskCv.height !== ht) {
            maskCv.width = wd;
            maskCv.height = ht;
          }
          maskCtx.save();
          maskCtx.globalCompositeOperation = "source-over";
          maskCtx.clearRect(0, 0, wd, ht);
          maskCtx.fillStyle = `rgba(2, 6, 23, ${dk})`;
          maskCtx.fillRect(0, 0, wd, ht);

          maskCtx.globalCompositeOperation = "destination-out";
          maskCtx.fillStyle = "#000";

          if (w.spotlightMode === "circle") {
            maskCtx.beginPath();
            maskCtx.arc(cx, cy, rad, 0, Math.PI * 2);
            maskCtx.fill();
          } else {
            // Horizontal keyhole shape: circle around character + seamless forward beam cone (NO overlap fill!)
            const rCircle = Math.max(52, rad * 0.36);
            const dir = testFacing;
            const farX = cx + dir * rad * 1.48;
            const halfBeam = rad * 0.58;
            maskCtx.beginPath();
            maskCtx.arc(cx, cy, rCircle, 0, Math.PI * 2);
            maskCtx.fill();

            maskCtx.beginPath();
            maskCtx.moveTo(cx, cy);
            maskCtx.lineTo(farX, cy - halfBeam);
            maskCtx.lineTo(farX, cy + halfBeam);
            maskCtx.closePath();
            maskCtx.fill();
          }
          maskCtx.restore();
          ctx.drawImage(maskCv, 0, 0);
        } else {
          ctx.fillStyle = `rgba(2, 6, 23, ${dk * 0.72})`;
          ctx.fillRect(0, 0, wd, ht);
        }
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);

    bindCollapseButtons(container);
    restoreScrollState(container, prevScroll);
  }

  paint();
}
