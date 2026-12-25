import { DEFAULTS, clone } from "./data.js";
import { readyArt, preloadSpriteSheets } from "./render.js";
import { applyGlobalUiTheme } from "./ui-fx.js";
import * as store from "./store.js";
import { adminView } from "./admin.js";

const root = document.querySelector("#app");
const toastEl = document.querySelector("#toast");
let timer = 0;
let cfg = clone(DEFAULTS);

const toast = (s) => {
  clearTimeout(timer);
  toastEl.textContent = s;
  toastEl.classList.add("show");
  timer = setTimeout(() => toastEl.classList.remove("show"), 2600);
};

function renderLogin() {
  root.innerHTML = `
    <div class="dsf-studio" style="align-items:center;justify-content:center;padding:16px;">
      <section class="dsf-card dsf-card-highlight" style="max-width:420px;width:100%;padding:18px;gap:12px;">
        <div class="dsf-row" style="justify-content:space-between;">
          <div class="dsf-brand"><span class="dsf-brand-badge">DSF</span><span>ADMIN STUDIO v0.9.15</span></div>
          <a href="./index.html" style="color:#38bdf8;font-size:12.5px;text-decoration:none;">← กลับหน้าเกม</a>
        </div>
        <div style="font-size:12.5px;color:#94a3b8;">หน้าจัดการสตูดิโอแยกอิสระจากตัวเกม — เลือกเทมเพลต เปลี่ยนรูป ตั้งค่าด่าน/อากาศ/กับดัก แล้ว Export ขึ้น GitHub ได้ทันที</div>
        ${store.online ? '<label class="dsf-slider-row"><span>ชื่อผู้ดูแล</span><input class="dsf-input dsf-input-full" id="ownerName" placeholder="ชื่อผู้ดูแล" autocomplete="username"></label>' : ""}
        <label class="dsf-slider-row"><span>รหัสผ่านผู้ดูแล</span><input class="dsf-input dsf-input-full" id="ownerKey" type="password" placeholder="กรอกรหัสผู้ดูแล" autocomplete="off"></label>
        <button id="unlock" class="dsf-btn dsf-btn-green" style="justify-content:center;padding:9px;font-size:13.5px;">เข้าสู่สตูดิโอผู้ดูแล</button>
      </section>
    </div>
  `;

  const doUnlock = async () => {
    try {
      const key = document.querySelector("#ownerKey")?.value || "";
      if (store.online) {
        const name = document.querySelector("#ownerName")?.value || "";
        await store.login(name, key);
      } else {
        await store.authorizeLocal(key);
      }
      if (!store.adminAllowed()) {
        store.logout();
        throw Error("เฉพาะผู้ดูแล");
      }
      openStudio();
    } catch (err) {
      toast(err?.message || "รหัสผู้ดูแลไม่ถูกต้อง");
    }
  };

  document.querySelector("#unlock").onclick = doUnlock;
  document.querySelector("#ownerKey")?.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter") doUnlock();
  });
}

function openStudio() {
  adminView(
    root,
    cfg,
    () => {
      store.logout();
      window.location.href = "./index.html";
    },
    toast,
    (c) => {
      cfg = c;
      globalThis.__DSF_ITEMS_MAP = Object.fromEntries((cfg?.items || []).map((x) => [x.id, x]));
      preloadSpriteSheets(cfg);
      applyGlobalUiTheme(cfg?.uiConfig);
    },
    () => {
      window.open("./index.html", "_blank", "noopener");
    },
  );
}

(async () => {
  try {
    cfg = await store.loadConfig();
  } catch (err) {
    toast("ใช้ค่าเริ่มต้น: " + (err?.message || err));
  }
  await readyArt();
  globalThis.__DSF_ITEMS_MAP = Object.fromEntries((cfg?.items || []).map((x) => [x.id, x]));
  preloadSpriteSheets(cfg);
  if (store.adminAllowed()) openStudio();
  else renderLogin();
})();
