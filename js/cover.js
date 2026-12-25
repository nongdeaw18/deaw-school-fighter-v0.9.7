import {getImage,portrait} from "./render.js"
import {jobs,byId} from "./data.js"
import {getMenuLabel} from "./ui-fx.js"
export function cover(name,online,cfg){
 const L = (k) => getMenuLabel(cfg, k);
 return `<div class="screen title-screen">
 <canvas class="campus" width="1920" height="1080" aria-hidden="true"></canvas>
 <header class="crest"><canvas width="810" height="545" role="img" aria-label="${L("gameTitle")}"></canvas><strong>${L("gameSubtitle")}</strong></header>
 <button id="fullscreenTitle" aria-label="เต็มจอ">⛶</button>
 <form class="notebook" id="playForm" novalidate>
 <div class="rings">${'<i></i>'.repeat(7)}</div>
 <h2>${L("loginBoxTitle")}</h2>
 <label for="username">${L("lblPlayerName")}</label><div class="roll"><input id="username" value="${name}" maxlength="24" placeholder="เว้นว่างได้ (สุ่มชื่ออัตโนมัติ)" autocomplete="off" list="recentNames"><datalist id="recentNames"></datalist><button type="button" id="shuffle" title="สุ่มชื่อ" aria-label="สุ่มชื่อ">↻</button></div>
 <label for="pass">${L("lblPassword")}</label><input id="pass" type="password" maxlength="128" placeholder="เว้นว่างได้" autocomplete="current-password">
 <button id="login" type="submit">${L("btnPlayGame")}</button>
 <div class="front-avatar-row" style="display:flex;align-items:center;gap:8px;margin-top:6px;">
  <img id="front-avatar-preview" src="" alt="" style="width:36px;height:36px;border-radius:50%;object-fit:cover;border:2px solid #5d2a2e;display:none;" />
  <label style="flex:1;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:6px 10px;border-radius:8px;background:#fef3c7;border:1.5px solid #92400e;color:#451a03;font-weight:700;font-size:13px;cursor:pointer;">
   ${L("btnProfilePic")}
   <input type="file" id="front-profile-pic" accept="image/png,image/jpeg,image/webp" hidden />
  </label>
 </div>
 <div id="entryHint" aria-live="polite">ไม่ต้องใส่ชื่อหรือรหัสผ่าน ก็กดเข้าเล่นเกมได้เลย</div></form>
 <button id="admin" class="adminLink">${L("btnDashboard")}</button>
 <section class="scores wood" aria-label="${L("scoresTitle")}"><h2>${L("scoresTitle")}</h2><div class="modes">${[["wave",L("modeWave")],["coop",L("modeCoop")],["pvp",L("modePvp")]].map(([k,n])=>'<button data-lead="'+k+'">'+n+'</button>').join("")}</div><div id="leader-list" aria-live="polite"></div><small>${online?"คะแนนรวมทุกผู้เล่น":"คะแนนบนเครื่องนี้"}</small></section></div>`
}
export function paintCover(cfg){
 document.querySelector(".campus").getContext("2d").drawImage(getImage(globalThis.DSF_MEDIA.yard),0,0,1920,1080)
 const cv = document.querySelector(".crest canvas");
 const c = cv.getContext("2d");
 const customLogo = cfg?.settings?.gameLogo;
 if (customLogo && typeof customLogo === "string") {
   const logoImg = new Image();
   logoImg.crossOrigin = "anonymous";
   const drawCustom = () => {
     c.clearRect(0, 0, cv.width, cv.height);
     const scale = Math.min(cv.width / logoImg.naturalWidth, cv.height / logoImg.naturalHeight);
     const dw = logoImg.naturalWidth * scale;
     const dh = logoImg.naturalHeight * scale;
     c.drawImage(logoImg, (cv.width - dw) / 2, (cv.height - dh) / 2, dw, dh);
   };
   logoImg.onload = drawCustom;
   logoImg.src = customLogo;
   if (logoImg.complete && logoImg.naturalWidth > 0) drawCustom();
   return;
 }
 const img=getImage(globalThis.DSF_MEDIA?.logo);
 if(img){
 c.save();c.translate(-620,-16)
 const badge=new Path2D("M1024 47 L1049 91 1086 104 1125 116 Q1164 100 1141 50 Q1201 84 1192 129 L1180 151 1210 218 Q1282 215 1324 157 Q1348 196 1315 231 L1342 220 Q1334 268 1286 277 L1302 275 Q1284 318 1221 313 L1174 406 1192 409 1213 397 1233 419 1235 430 1278 430 1298 436 1326 433 1336 454 1364 437 1396 408 1394 468 Q1369 552 1239 528 L1274 501 1097 501 1052 522 1025 552 994 520 947 504 885 502 862 534 837 530 821 503 770 503 813 529 Q671 551 649 465 L644 410 674 433 712 455 724 424 752 421 756 417 791 417 798 430 854 430 863 413 828 314 Q772 320 746 274 L766 279 Q711 264 705 219 L728 230 Q698 191 724 157 Q755 207 838 218 L861 152 Q816 98 906 49 Q884 100 921 114 L997 92 Z")
 c.lineWidth=6;c.strokeStyle="#5d2a2e";c.stroke(badge);c.clip(badge)
 c.drawImage(img,0,0);c.restore()
 }
}
