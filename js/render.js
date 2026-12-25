import {activeStatuses} from "./status-effects.js";
import {ITEM_ICON_ART,itemIconAsset} from "./item-icons.js";
import {sheetFor,spriteFrame} from "./sprite-effects.js";
import {spriteSamples} from "./sprite-samples.js";
import {camera} from "./iso.js";
import {drawBackOverlays} from "./overlay-fx.js";
import {student,rival,teacher,bindAtlas} from "./rig.js";
import { W, H } from "./engine.js";
import { byId, LOOKS, STANDS } from "./data.js";
const TAU = Math.PI * 2;
function path(c, points, fill, stroke, line = 2) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line;
    c.stroke();
  }
}
function ellipse(c, x, y, rx, ry, fill, stroke, line = 2) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line;
    c.stroke();
  }
}
function rect(c, x, y, w, h, r, fill, stroke, line = 2) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = line;
    c.stroke();
  }
}
function line(c, x, y, X, Y, color, width = 2) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = "round";
  c.stroke();
}
function grad(c, top, bottom, y = 0, h = H) {
  let g = c.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}
const imgs = new Map(),
  cache = new Map();
export function getImage(src) {
  if (!src) return null;
  if (!imgs.has(src)) {
    let im = new Image();
    if (!String(src).startsWith("data:") && !String(src).startsWith("blob:")) {
      im.crossOrigin = "anonymous";
    }
    im.src = src;
    imgs.set(src, im);
  }
  const im = imgs.get(src);
  return im.complete && im.naturalWidth ? im : null;
}
bindAtlas(key=>getImage(globalThis.DSF_MEDIA?.[key]));
export const spriteSource = s=>Object.hasOwn(spriteSamples,s?.image)?spriteSamples[s.image]:s?.image;
export function paintSheet(c,s,r,elapsed,x,y,face=1){
 const source=spriteSource(s);
 const im=getImage(source);
 if(!im)return false;
 let img=im;
 if(s.blend==="white"||s.bgMode==="white"){
  const k=source+"-white-key";
  if(!cache.has(k)){
   try{
    const cv=document.createElement("canvas");cv.width=im.naturalWidth||im.width;cv.height=im.naturalHeight||im.height;
    const ctx=cv.getContext("2d",{willReadFrequently:true});ctx.drawImage(im,0,0);
    const d=ctx.getImageData(0,0,cv.width,cv.height);
    for(let i=0;i<d.data.length;i+=4){
     if(d.data[i]>235&&d.data[i+1]>235&&d.data[i+2]>235)d.data[i+3]=0;
    }
    ctx.putImageData(d,0,0);cache.set(k,cv);
   }catch{cache.set(k,im)}
  }
  img=cache.get(k);
 }else if(s.blend==="black"){
  const k=source+"-black-key";
  if(!cache.has(k)){
   try{
    const cv=document.createElement("canvas");cv.width=im.naturalWidth||im.width;cv.height=im.naturalHeight||im.height;
    const ctx=cv.getContext("2d",{willReadFrequently:true});ctx.drawImage(im,0,0);
    const d=ctx.getImageData(0,0,cv.width,cv.height);
    for(let i=0;i<d.data.length;i+=4){
     const v=Math.max(d.data[i],d.data[i+1],d.data[i+2]);
     if(v<24)d.data[i+3]*=Math.max(0,(v-5)/19);
    }
    ctx.putImageData(d,0,0);cache.set(k,cv);
   }catch{cache.set(k,im)}
  }
  img=cache.get(k);
 }
 const rect=spriteFrame(s,r,elapsed,im.naturalWidth||im.width,im.naturalHeight||im.height);
 if(!rect)return false;
 const [sx,sy,sw,sh]=rect;
 if(sx<0||sy<0||sw<=0||sh<=0||sx+sw>img.width||sy+sh>img.height)return false;
 c.save();c.translate(x,y);if(r.mirror&&face<0)c.scale(-1,1);
 if(s.blend==="additive")c.globalCompositeOperation="lighter";
 else if(s.blend==="screen")c.globalCompositeOperation="screen";
 else if(s.blend==="multiply")c.globalCompositeOperation="multiply";
 c.drawImage(img,sx,sy,sw,sh,-s.width*s.anchorX,-s.height*s.anchorY,s.width,s.height);
 c.restore();return true;
}
export function drawStage(c,stage){
 const im=getImage(stage.background)||getImage(globalThis.DSF_MEDIA?.[stage.theme])||getImage(globalThis.DSF_MEDIA?.yard);
 if(im){
  const sc=Math.max(0.5,Number(stage.bgScale??1));
  const ox=Number(stage.bgOffsetX??0)+(W-W*sc)/2;
  const oy=Number(stage.bgOffsetY??0)+(H-H*sc)/2;
  c.drawImage(im,ox,oy,W*sc,H*sc);
 }
}
function spriteImage(c, a, cfg) {
  let source =
    a.sprite ||
    byId(cfg?.looks || [], a.profile?.look)?.sprite ||
    a.look?.sprite;
  const fUrls = Array.isArray(a.frameUrls) && a.frameUrls.length ? a.frameUrls : null;
  if (fUrls) {
    let fi = 0;
    if (a.anim > 0) fi = a.anim > 0.14 ? 4 : 5;
    else if (a.anim < 0 || a.down) fi = 4;
    else if (a.walk || a.jump) fi = 1 + (Math.abs(Math.floor(a.walk || 0)) % Math.min(3, Math.max(1, fUrls.length - 1)));
    const fSrc = fUrls[Math.min(fi, fUrls.length - 1)];
    if (fSrc && getImage(fSrc)) source = fSrc;
  }
  if (!source) return false;
  const im = getImage(source);
  if (!im) return false;
  if (fUrls) {
    c.save();
    if ((a.fx ?? 1) < 0) c.scale(-1, 1);
    const stride = a.walk ? Math.abs(Math.sin(a.walk * 1.35)) * 4 : 0;
    c.drawImage(im, -95, -182 - stride, 190, 190);
    c.restore();
    return true;
  }
  let img = im;
  if (a.look?.chroma || a.chroma || source===globalThis.DSF_MEDIA?.actors) {
    const k = source + "-chroma";
    if (!cache.has(k))
      try {
        let cv = document.createElement("canvas");
        cv.width = im.naturalWidth;
        cv.height = im.naturalHeight;
        let g = cv.getContext("2d", { willReadFrequently: true });
        g.drawImage(im, 0, 0);
        let d = g.getImageData(0, 0, cv.width, cv.height);
        for (let i = 0; i < d.data.length; i += 4) {
          let [r, g, b] = [d.data[i], d.data[i + 1], d.data[i + 2]];
          if (g > r * 1.4 && g > b * 1.3 && g > 85) d.data[i + 3] = 0;
        }
        g.putImageData(d, 0, 0);
        cache.set(k, cv);
      } catch {}
    img = cache.get(k) || im;
  }
  const cols = a.look?.cols || a.cols || 4,
    rows = a.look?.rows || a.rows || 6,
    idx =
      (Math.round((Math.atan2(a.fy || 0, a.fx ?? 1) * 4) / Math.PI) + 8) % 8;
  const state = a.down
    ? "down"
    : a.jump
      ? "jump"
      : a.charge
        ? "charge"
        : a.anim > 0
          ? "attack"
          : a.anim < 0
            ? "hurt"
            : a.walk
              ? "walk"
              : "idle";
  const map =
    a.look?.frames?.[state]?.[idx] || a.look?.frames?.[state]?.default;
  const tick = Math.floor(a.walk || a.anim * 8 || 0);
  const cell = map?.[Math.abs(tick) % map.length];
  const frame = cell?.[0] ?? a.look?.column ?? 0,
    r =
      cell?.[1] ??
      (a.look?.directionRows?.[idx] ??
        (state === "attack"
          ? 5
          : a.fy < -0.4
            ? a.walk
              ? 4
              : 3
            : a.walk
              ? 1
              : 0)) % rows;
  c.save();
  if (a.fx < 0 && !cell) c.scale(-1, 1);
  const xCuts = Array.isArray(a.look?.xCuts) && a.look.xCuts.length === cols + 1 ? a.look.xCuts : (Array.isArray(a.xCuts) && a.xCuts.length === cols + 1 ? a.xCuts : null);
  const yCuts = Array.isArray(a.look?.yCuts) && a.look.yCuts.length === rows + 1 ? a.look.yCuts : (Array.isArray(a.yCuts) && a.yCuts.length === rows + 1 ? a.yCuts : null);
  const sx = xCuts ? xCuts[Math.max(0, Math.min(cols - 1, frame))] : frame * (img.width / cols);
  const sy = yCuts ? yCuts[Math.max(0, Math.min(rows - 1, r))] : r * (img.height / rows);
  const sw = xCuts ? Math.max(1, xCuts[Math.max(0, Math.min(cols - 1, frame)) + 1] - sx) : img.width / cols;
  const sh = yCuts ? Math.max(1, yCuts[Math.max(0, Math.min(rows - 1, r)) + 1] - sy) : img.height / rows;
  const stride=a.walk?Math.abs(Math.sin(a.walk*1.35))*5:0;
  c.drawImage(img, sx, sy, sw, sh, -54,-109-stride,108,108);
  c.restore();
  return true;
}
const DASH_ROW = { "senior-boy": 0, "senior-girl": 1, "junior-girl": 2, "junior-boy": 3, fighter: 0, archer: 1, mage: 2, tank: 3 };
let dashSheetCache = null;
let dashSheetBoxes = null;
function dashSheetImage() {
  const img = getImage("./assets/effects/dash-sheet.png");
  if (!img) return null;
  if (dashSheetCache && dashSheetBoxes) return dashSheetCache;
  if (!img.naturalWidth || !img.naturalHeight) return null;
  const cv = document.createElement("canvas");
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const ctx = cv.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const im = ctx.getImageData(0, 0, cv.width, cv.height);
  const d = im.data;
  for (let i = 0; i < d.length; i += 4) {
    if (d[i] > 235 && d[i + 1] > 235 && d[i + 2] > 235) d[i + 3] = 0;
  }
  ctx.putImageData(im, 0, 0);
  const cols = 4, rows = 4;
  const sw = cv.width / cols, shh = cv.height / rows;
  const boxes = Array.from({ length: rows }, () => []);
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x0 = Math.floor(col * sw), y0 = Math.floor(r * shh);
      const x1 = Math.floor((col + 1) * sw), y1 = Math.floor((r + 1) * shh);
      let minx = x1, miny = y1, maxx = x0, maxy = y0;
      for (let py = y0; py < y1; py++) {
        for (let px = x0; px < x1; px++) {
          if (d[(py * cv.width + px) * 4 + 3] > 10) {
            if (px < minx) minx = px;
            if (py < miny) miny = py;
            if (px > maxx) maxx = px;
            if (py > maxy) maxy = py;
          }
        }
      }
      boxes[r][col] = maxx >= minx && maxy >= miny
        ? { x: minx, y: miny, w: maxx - minx + 1, h: maxy - miny + 1 }
        : { x: x0, y: y0, w: sw, h: shh };
    }
  }
  dashSheetCache = cv;
  dashSheetBoxes = boxes;
  return cv;
}
const customPoseCache = new Map();
function customPoseData(url) {
  if (!url) return null;
  if (customPoseCache.has(url)) return customPoseCache.get(url);
  const img = getImage(url);
  if (!img || !img.naturalWidth || !img.naturalHeight) return null;
  const cv = document.createElement("canvas");
  cv.width = img.naturalWidth;
  cv.height = img.naturalHeight;
  const ctx = cv.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const im = ctx.getImageData(0, 0, cv.width, cv.height);
  const d = im.data;
  const bg = d[3] > 200 && d[0] > 235 && d[1] > 235 && d[2] > 235;
  let minx = cv.width, miny = cv.height, maxx = 0, maxy = 0;
  for (let py = 0; py < cv.height; py++) {
    for (let px = 0; px < cv.width; px++) {
      const idx = (py * cv.width + px) * 4;
      if (bg && d[idx] > 235 && d[idx + 1] > 235 && d[idx + 2] > 235) d[idx + 3] = 0;
      if (d[idx + 3] > 10) {
        if (px < minx) minx = px;
        if (py < miny) miny = py;
        if (px > maxx) maxx = px;
        if (py > maxy) maxy = py;
      }
    }
  }
  if (bg) ctx.putImageData(im, 0, 0);
  const box = maxx >= minx && maxy >= miny
    ? { x: minx, y: miny, w: maxx - minx + 1, h: maxy - miny + 1 }
    : { x: 0, y: 0, w: cv.width, h: cv.height };
  const entry = { cv, box };
  customPoseCache.set(url, entry);
  return entry;
}
export function drawCustomPose(c, a, url, targetH = 138) {
  const entry = customPoseData(url);
  if (!entry) return false;
  const sc = targetH / (entry.box.h || 138);
  const dw = entry.box.w * sc, dh = entry.box.h * sc;
  const face = (a.fx ?? 1) < -0.1 ? -1 : 1;
  c.save();
  c.scale(face, 1);
  c.drawImage(entry.cv, entry.box.x, entry.box.y, entry.box.w, entry.box.h, -dw / 2, -dh, dw, dh);
  c.restore();
  return true;
}
export function drawDashSprite(c, a, cfg = {}) {
  const lookCfg = byId(cfg.looks || [], a.look?.id) || a.look || {};
  if (lookCfg.poseDash && drawCustomPose(c, a, lookCfg.poseDash, 130)) return true;
  const sh = dashSheetImage();
  if (!sh || !dashSheetBoxes) return false;
  const row = DASH_ROW[a.look?.id] ?? DASH_ROW[a.cls] ?? 0;
  const col = Math.min(3, Math.max(0, Math.floor(((0.34 - a.dash) / 0.34) * 4)));
  const box = dashSheetBoxes[row]?.[col];
  if (!box) return false;
  const baseH = dashSheetBoxes[row]?.[0]?.h || box.h || 250;
  const sc = 138 / baseH;
  const dw = box.w * sc, dh = box.h * sc;
  const face = (a.fx ?? 1) < -0.1 ? -1 : 1;
  c.save();
  c.scale(face, 1);
  c.drawImage(sh, box.x, box.y, box.w, box.h, -dw / 2, -dh, dw, dh);
  c.restore();
  return true;
}
export function drawActor(c, a, cfg = {}, me = "", preview = false) {
  const x = a.x || 0,
    y = a.y || 0,
    depthScale = preview || a._noDepthScale ? 1 : 0.68 + 0.44 * Math.max(0, Math.min(1, (y - 430) / 235));
  let s = (a.scale || 1) * (preview ? 1.7 : depthScale);
  const look = a.look || LOOKS[0],
    skin = look.skin || "#efb783",
    hair = a.hairColor || "#282326",
    shirt = look.shirt || "#fff9ed",
    bottom =
      byId(cfg.items || [], a.profile?.equipped?.bottom)?.color ||
      look.bottom ||
      "#333d4c",
    edge = "#292423",
    face = (a.fx ?? 1) < -0.1 ? -1 : 1,
    back = (a.fy ?? 0) < -0.7,
    front = (a.fy ?? 0) > 0.7,
    walk = Math.sin((a.walk || 0) * 1.5) * 8,
    hop = a.jump ? Math.sin(((0.65 - a.jump) / 0.65) * Math.PI) * 68 : 0;
  if (!preview) {
    ellipse(c, x, y, 27 * s, 9 * s, "#151a1b52");
    if (!a.enemy) {
      ellipse(
        c,
        x,
        y,
        31 * s,
        12 * s,
        null,
        a.id === me ? "#55ff78" : "#46d8ff",
        a.id === me ? 3 : 2,
      );
      const eq = byId(cfg.items || [], a.profile?.equipped?.aura);
      if (eq) {
        const auraEl = a.auraElement || a.profile?.gear?.[eq.id]?.element || eq.element || (eq.id === "aura" ? "light" : "");
        const sh = auraEl ? sheetFor(cfg, "fx-feet-" + auraEl) : null;
        if (sh) {
          c.save();
          c.translate(x, y);
          c.scale(s, s);
          paintSheet(c, sh, {}, performance.now() / 1000, 0, 0, 1);
          c.restore();
        } else {
          ellipse(c, x, y, 36 * s, 14 * s, null, eq.color, 1);
        }
      }
    }
  }
  c.save();
  c.translate(x, y - hop);
  c.scale(s, s);
  if (a.down && a.sprite) {
    c.translate(-5, -6);
    c.rotate(-Math.PI / 2);
    c.translate(0, 28);
  }
  if (a.anim < 0) c.translate(-face * 4, 0);
  function wear(slots) {
    for (const k of slots) {
      const it = byId(cfg.items, a.profile?.equipped?.[k]);
      const image = getImage(
        it?.layers?.[a.anim > 0 ? "attack" : a.walk ? "walk" : "idle"] ||
          it?.layers?.idle,
      );
      if (image) {
        c.save();
        c.scale(face, 1);
        c.drawImage(image, -45, -110, 90, 110);
        c.restore();
      }
    }
  }
  wear(["back", "wings", "tail"]);
  const lookCfg = byId(cfg.looks || [], a.look?.id) || a.look || {};
  const poseKey = a.anim > 0 ? "poseAttack" : a.jump > 0 ? "poseJump" : a.running ? "poseRun" : (a.walk || a.gait > 0.22) ? "poseWalk" : "poseIdle";
  const dashing = !preview && !a.enemy && a.dash > 0 && drawDashSprite(c, a, cfg);
  const customPose = !dashing && !a.enemy && lookCfg[poseKey] && drawCustomPose(c, a, lookCfg[poseKey], 138);
  const media=globalThis.DSF_MEDIA;
  const custom=!dashing && !customPose && (a.sprite||a.look?.sprite)&&spriteImage(c,a,cfg);
  if(!dashing&&!customPose&&!custom&&media){
   if(a.enemy&&!preview)rival(c,a);
   else student(c,a,null,preview)
  }
  if (!dashing && !customPose) wear(["weapon"]);
  c.restore();
  if (!preview && a.enemy) {
    rect(c, x - 26, y - 144 * a.scale, 52, 5, 2, "#431819");
    rect(c, x - 26, y - 144 * a.scale, (52 * a.hp) / a.maxHp, 5, 2, "#ff524d");
  }
  if (!preview && !a.enemy) {
    c.save();
    c.font = "bold 15px Tahoma";
    c.textAlign = "center";
    let w = c.measureText(a.name).width + 12;
    rect(c, x - w / 2, y + 12, w, 20, 5, "#18222ce0");
    c.fillStyle = "#fff8e5";
    c.fillText(a.name, x, y + 27);
    c.restore();
    if (a.down) {
      rect(c, x - 26, y - 36, 52, 8, 4, "#1e2424", "#f0d48a");
      rect(c, x - 24, y - 34, 48 * (a.revive || 0), 4, 2, "#75ed7a");
      c.font = "bold 13px Tahoma";
      c.fillStyle = "#c0ffbb";
      c.textAlign = "center";
      c.fillText("+", x - 36, y - 28);
    }
  }
}
const spell={career:['skills',1],pe:['skills',3],art:['skills',2],computer:['skillsB',0],thai:['more',0],language:['more',0],science:['more',2],math:['more',1],social:['skillsB',3]};
function energy(c,key,row,f,x,y,size,angle=0,flip=1,glow=.35){
 const im=getImage(globalThis.DSF_MEDIA?.[key]);if(!im)return;
 const u=im.width/4,v=im.height/(key==='more'?3:4);
 c.save();c.translate(x,y);c.rotate(angle);c.scale(flip,1);
 const paint=()=>c.drawImage(im,u*f+2,v*row+2,u-4,v-4,-size/2,-size/2,size,size);
 paint();c.globalCompositeOperation="lighter";c.globalAlpha*=glow;paint();c.restore()
}
// Status FX follow an actor for as long as the gameplay status is active.
function drawStatusFX(c,a,clock){
 const statuses=activeStatuses(a),s=a.scale||1,x=a.x,y=a.y;
 if(!statuses.length)return;
 c.save();
 for(const v of statuses){
  c.globalAlpha=.8;
  if(v.key==="burn"){
   for(let i=0;i<8;i++){
    const t=(clock*1.8+i/8)%1,px=x+Math.sin(i*2.4+clock*3)*24*s,py=y-(10+t*82)*s,r=(2+5*(1-t))*s;
    ellipse(c,px,py,r*.7,r*1.7,i%2?"#ff9c31":"#ff512a");
    ellipse(c,px,py+2*s,r*.35,r*.65,"#fff2b0");
   }
  }else if(v.key==="slow"){
   ellipse(c,x,y-2,34*s,13*s,"#64d7ff30","#72dfff",2);
   for(let i=0;i<5;i++){
    const q=clock*.8+i*TAU/5,px=x+Math.cos(q)*29*s,py=y+Math.sin(q)*12*s-4;
    line(c,px-4*s,py,px+4*s,py,"#b8f0ff",2);line(c,px,py-4*s,px,py+4*s,"#b8f0ff",2);
   }
  }else{
   ellipse(c,x,y-5,37*s,15*s,"#a065f132","#d38aff",2);
   for(let i=0;i<4;i++){
    const q=clock*4+i*TAU/4,px=x+Math.cos(q)*25*s,py=y-42*s+Math.sin(q)*18*s;
    ellipse(c,px,py,3*s,3*s,"#ebc4ff");
   }
  }
 }
 c.globalAlpha=1;c.font="bold 12px Tahoma";c.textAlign="center";
 const labelY=y-(a.enemy?163:143)*s;
 statuses.forEach((v,i)=>{
  const text=v.symbol+" "+v.name+" "+Math.ceil(v.time)+"s",w=c.measureText(text).width+12,yy=labelY-i*18;
  rect(c,x-w/2,yy-13,w,17,4,"#17202de8",v.color,1);
  c.fillStyle=v.color;c.fillText(text,x,yy);
 });
 c.restore();
}
function drawEffect(c,e,m){
 const a=Math.max(0,Math.min(1,e.life/e.maxLife)),t=1-a,frame=Math.min(3,Math.floor(t*4));
 c.save();c.globalAlpha*=Math.min(1,a*7);
 if(e.kind==='number'||e.kind==='heal'){
 const scPop = t < 0.25 ? 1 + (0.25 - t) * 1.4 : 1;
 c.save();
 c.translate(e.x, e.y - 52 - 34 * t);
 c.scale(scPop, scPop);
 c.font='900 26px Tahoma';
 c.textAlign='center';
 c.lineJoin='round';
 c.strokeStyle='#111827';
 c.lineWidth=5;
 c.strokeText(e.text||'+',0,0);
 c.fillStyle=e.color||'#fff';
 c.fillText(e.text||'+',0,0);
 c.restore();
 }else if(e.kind==='rbo-hit'){
 const spikes=10,rOuter=(24+t*26)*(e.scale||1),rInner=rOuter*0.42;
 c.save();
 c.translate(e.x,e.y);
 c.rotate(e.angle||0);
 c.beginPath();
 for(let i=0;i<spikes*2;i++){
  const ang=(i*Math.PI)/spikes,rr=i%2===0?rOuter:rInner;
  const px=Math.cos(ang)*rr,py=Math.sin(ang)*rr;
  if(i===0)c.moveTo(px,py);else c.lineTo(px,py);
 }
 c.closePath();
 c.fillStyle=e.color||'#ff4d79';
 c.fill();
 c.lineWidth=2.5;
 c.strokeStyle='#fff7ed';
 c.stroke();
 c.restore();
 }else if(e.kind==='dust'){
 c.save();
 c.globalAlpha*=Math.max(0,1-t)*0.75;
 ellipse(c,e.x+(e.vx||0)*t*28,e.y-4-t*14,12+t*14,7+t*8,'#f5f5f4');
 ellipse(c,e.x-(e.vx||0)*t*12+8,e.y-2-t*10,9+t*10,5+t*6,'#e7e5e4');
 c.restore();
 }else if(e.kind==='stand'){
 const owner=m.players.find(o=>o.id===e.owner);if(!owner){c.restore();return}
 const dir=e.fx<0?-1:1;
 teacher(c,null,e.stand,e.x-dir*80,e.y-10,a,dir,195);
 }else if(e.kind==='cast'){
 const [key,row]=spell[e.stand]||spell.math,travel=['pe','thai','language','art'].includes(e.stand);
 const f=Math.min(3,Math.floor(Math.max(0,t-.27)*5.6)),r=e.r||250;
 const d=travel?r*.9*Math.min(1,(t-.26)*1.7):r*.48;
 if(t>.26)energy(c,key,row,f,e.x+d*e.fx,e.y-66+d*e.fy,r*(travel?.76:1.06),travel?Math.atan2(e.fy,Math.abs(e.fx))*(e.fx<0?-1:1):0,e.fx<0?-1:1);
 }else if(e.kind==='slash'){
 const theta=Math.atan2(e.fy,e.fx);
 energy(c,'skills',0,frame,e.x+e.fx*e.r*.59,e.y-61+e.fy*e.r*.59,e.r*2.05,theta);
 }else if(e.kind==='trap'){
 energy(c,'skillsB',3,e.triggered?2:0,e.x,e.y-(e.triggered?35:18),e.r*2.15,0,1,.45)
 }else{
 const [key,row]=spell[e.stand]||['skillsB',3];
 energy(c,key,row,frame,e.x,e.y-45,e.r*1.7)
 }
 c.restore()
}
function projectile(c,p,m){
 const a=[...m.players,...m.enemies].find(u=>u.id===p.owner);
 const item=getImage(globalThis.DSF_MEDIA?.['w'+a?.weapon]),angle=Math.atan2(p.fy,p.fx);
 if(a?.weapon==='baseball'&&item)c.drawImage(item,p.x-18,p.y-65,36,30);
 else if(p.style==='prop'){c.font="16px sans-serif";c.fillText(({bin:'🗑️',chair:'🪑',ball:'⚽'})[p.icon]||'📦',p.x,p.y-28)}
 else if(p.dark)energy(c,'skillsB',3,2,p.x,p.y-45,98,angle);
 else energy(c,'skillsB',p.style==='magic'?2:1,2,p.x-p.fx*24,p.y-45-p.fy*24,100,angle)
}
export function drawMatch(c, m, my, cfg) {
  const raw=m,meRaw=raw.players.find(p=>p.id===my)||raw.players[0],cam=camera(raw,meRaw);
  const is2d=(raw.resolvedViewMode||raw.stage?.viewMode||cfg?.settings?.viewMode)==="2d";
  const wide=Math.max(W,(raw.stage.bounds?.maxX||1225)+55);
  const offset=is2d?Math.max(0,Math.min(wide-W,(meRaw?.x||W/2)-W*0.42)):0;
  m={...raw};
  for(const key of ["players","enemies","props","loot","projectiles","effects"])m[key]=(raw[key]||[]).map(cam.point);
  const world={...m,cfg};
  c.save();
  drawStage(c,m.stage);
  drawBackOverlays(c, raw.activeOverlays, performance.now(), W, H);
  c.translate(-offset,0);
  for (const [base, col, lbl] of [[raw.allyBase, "#22c55e", "ฐานฝ่ายเรา"], [raw.enemyBase, "#ef4444", "ฐานศัตรู"]]) {
    if (!base) continue;
    const bp = cam.point(base);
    c.save();
    c.fillStyle = "#1e293b";
    c.strokeStyle = col;
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(bp.x - 36, bp.y - 78, 72, 78, 10);
    c.fill();
    c.stroke();
    c.fillStyle = "#fff";
    c.font = "bold 11px Tahoma";
    c.textAlign = "center";
    c.fillText(lbl, bp.x, bp.y - 84);
    c.fillStyle = "#0f172a";
    c.fillRect(bp.x - 32, bp.y - 68, 64, 8);
    c.fillStyle = col;
    c.fillRect(bp.x - 32, bp.y - 68, 64 * Math.max(0, base.hp / base.maxHp), 8);
    c.restore();
  }
  for(const r of m.stage.obstacles||[]){
    const corners=[[0,0],[r.w,0],[r.w,r.h],[0,r.h]].map(([dx,dy])=>cam.point({x:r.x+dx,y:r.y+dy}));
    path(c,corners.map(p=>[p.x,p.y]),"#a37347","#603a26");
  }
  for (const p of m.props || []) {
    ellipse(c, p.x, p.y, 10, 3, "#2228");
    c.font = "16px sans-serif";
    c.textAlign = "center";
    c.fillText(
      { chair: "🪑", ball: "🏀", bin: "🗑️", cart: "🛒", bike: "🚲" }[p.type] ||
        "📦",
      p.x,
      p.y,
    );
  }
  for (const l of m.loot || []) {
    let it = byId(cfg.items, l.item),
      color = it?.color || "#aaffbf";
    ellipse(c, l.x, l.y, 23, 10, color + "44", color, 2);
    c.save();
    c.shadowColor = color;
    c.shadowBlur = 15;
    c.font = "28px sans-serif";
    c.textAlign = "center";
    const icon=getImage(it?.image||itemIconAsset(it)||globalThis.DSF_MEDIA?.["w"+l.item]);if(icon)c.drawImage(icon,l.x-22,l.y-41,44,38);else c.fillText(it?.icon || "✨", l.x, l.y - 8);
    c.restore();
  }
  const all = [...m.players, ...m.enemies]
    .filter((a) => !a.enemy || !a.down || m.ended)
    .sort((a, b) => a.y - b.y);
  const noDS = raw.stage?.depthScale === false; const layers=all.map(a=>[a.y,()=>{if(noDS)a._noDepthScale=true;drawActor(c,a,cfg,my);drawStatusFX(c,a,m.clock)}]);
  for(const p of m.projectiles)layers.push([p.y+22,()=>projectile(c,p,m)]);
  for(const e of m.effects){
    if(e.kind==="sprite-sheet"){
      const r=cfg.spriteRules?.find(r=>r.id===e.ruleId),s=sheetFor(cfg,e.sheetId);
      if(!r||!s)continue;
      const a=all.find(a=>a.id===e.owner)||e;
      const y=a.y+(r.placement==="feet"?0:r.placement==="head"?-92:-48)+r.offsetY;
      const face=a.fx<0?-1:1;
      layers.push([a.y+(r.placement==="feet"?-.1:1),()=>paintSheet(c,s,r,e.maxLife-e.life,a.x+r.offsetX,y,face)]);
      continue;
    }
    layers.push([e.y+(e.kind==="stand"?-17:e.kind==="number"?600:42),()=>drawEffect(c,e,world)]);
    if(e.kind==="stand")layers.push([e.y+62,()=>drawEffect(c,{...e,kind:"cast"},world)])
  }
  layers.sort((a,b)=>a[0]-b[0]).forEach(([,draw])=>draw());
  let front = getImage(m.stage.foreground);
  if (front) c.drawImage(front,0,0,W,H);
  c.restore();
  c.save();
  const me = m.players.find((a) => a.id === my);
  if (me?.status.blind) rect(c, 0, 0, W, H, 0, "#110c2280");
  c.save();
  c.translate(-offset, 0);
  for (const a of all) {
    if (m.options?.hit)
      ellipse(c, a.x, a.y, 28 * a.scale, 20, null, "#ff5252", 2);
    if (a.revive > 0 && a.down)
      rect(c, a.x - 35, a.y - 50, a.revive * 70, 7, 3, "#60ffa2");
    if (a.charge)
      ellipse(c, a.x, a.y, 40 + a.charge * 10, 20, null, "#f6ce55", 4);
    if (a.profile?.equipped?.pet)
      ellipse(
        c,
        a.x - 45,
        a.y - 9 + Math.sin(m.clock * 6) * 4,
        11,
        9,
        byId(cfg.items, a.profile.equipped.pet)?.color || "#fc8",
        "#452011",
        2,
      );
  }
  c.restore();
  if (m.arrow || m.clearAt != null) {
    c.fillStyle = "#ffe66d";
    c.font = "bold 36px Tahoma";
    c.textAlign = "center";
    c.fillText(
      m.arrow
        ? "ไปต่อ ↗"
        : "เก็บของ " + Math.max(0, Math.ceil(4 - m.clock + m.clearAt)),
      1040 + 10 * Math.sin(m.clock * 5),
      345,
    );
  }
  c.restore();
}
export function portrait(canvas, look, opts = {}, cfg = {}) {
  const c = canvas.getContext("2d");
  c.clearRect(0, 0, canvas.width, canvas.height);
  c.save();
  c.translate(canvas.width / 2, canvas.height * 0.9);
  const scale = Math.min(canvas.width / 115, canvas.height / 135);
  c.scale(scale, scale);
  const eq = opts.profile?.equipped || {};
  drawActor(
    c,
    {
      x: 0,
      y: 0,
      look,
      fx: 1,
      fy: 1,
      scale: 0.7,
      hair: opts.hair || look.hair,
      hairColor: opts.hairColor,
      enemy: true,
      ...opts,
    },
    cfg,
    "",
    true,
  );
  const drawSlotBadge = (itemId, bx, by, sz, label) => {
    const it = byId(cfg.items || [], itemId);
    const src = it ? (it.image || itemIconAsset(it) || globalThis.DSF_MEDIA?.["w" + it.id]) : "";
    const im = src ? getImage(src) : null;
    c.save();
    rect(
      c,
      bx - sz / 2 - 2,
      by - sz / 2 - 2,
      sz + 4,
      sz + 4,
      5,
      it ? "rgba(15,23,42,0.78)" : "rgba(15,23,42,0.32)",
      it ? "#f6ce55" : "rgba(120,84,42,0.55)",
      1.3,
    );
    if (im) {
      c.drawImage(im, bx - sz / 2, by - sz / 2, sz, sz);
    } else if (it?.icon) {
      c.font = `${Math.round(sz * 0.62)}px sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(it.icon, bx, by);
    } else {
      c.font = "bold 9px Tahoma";
      c.fillStyle = "rgba(255,244,214,0.55)";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("ว่าง", bx, by);
    }
    if (label) {
      c.font = "bold 6.5px Tahoma";
      c.fillStyle = "#5b3714";
      c.textAlign = "center";
      c.textBaseline = "top";
      c.fillText(label, bx, by + sz / 2 + 3.5);
    }
    c.restore();
  };
  const petIt = byId(cfg.items || [], eq.pet);
  const petIm = petIt ? getImage(petIt.image || itemIconAsset(petIt) || "") : null;
  if (petIm) {
    c.save();
    c.drawImage(petIm, 14, -36, 34, 34);
    c.restore();
  }
  drawSlotBadge(eq.shirt, -41, -98, 22, "เกราะ");
  drawSlotBadge(opts.weapon || eq.weapon, -41, -56, 22, "อาวุธ");
  drawSlotBadge(eq.aura, 41, -98, 22, "ออร่า");
  drawSlotBadge(eq.pet, 41, -56, 22, "สัตว์เลี้ยง");
  c.restore();
}

export async function readyArt(loader){
 const sources=[...Object.values(globalThis.DSF_MEDIA||{}),...Object.values(spriteSamples),...Object.values(ITEM_ICON_ART)];
 if(loader){for(const src of sources)imgs.set(src,await loader(src));return;}
 await Promise.all(sources.map(src=>{getImage(src);return imgs.get(src).decode().catch(()=>{})}));
}
export function preloadSpriteSheets(cfg){for(const s of cfg.spriteSheets||[])if(s.enabled!==false&&s.image)getImage(spriteSource(s));}
