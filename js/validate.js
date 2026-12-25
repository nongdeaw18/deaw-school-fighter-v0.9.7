import {validateStatuses} from "./status-effects.js";
import {ITEM_ICON_NAMES} from "./item-icons.js";
import {validateStoneRules} from "./elemental.js";
import {sheetSequence} from "./sprite-effects.js";
import { DEFAULTS } from "./data.js";
export function validate(c) {
  const check = (ok, label) => {
    if (!ok) throw Error("ตรวจข้อมูล " + label);
  };
  for (const key of Object.keys(DEFAULTS)) {
    if (!Array.isArray(DEFAULTS[key])) continue;
    let rows = c[key] ?? (["spriteSheets","spriteRules"].includes(key)?[]:undefined);
    check(Array.isArray(rows) && rows.length <= 5000, key);
    check(
      rows.every(
        (x) =>
          typeof x.id === "string" &&
          /^[a-zA-Z0-9_-]{1,80}$/.test(x.id) &&
          !(x.id in Object.prototype) &&
          x.name,
      ),
      key + " ID",
    );
    check(new Set(rows.map((x) => x.id)).size === rows.length, key + " ซ้ำ");
  }
  for (const group of ["looks", "classes", "stands", "items"]) {
    for (const x of DEFAULTS[group])
      check(
        c[group].some((y) => x.id === y.id),
        group + " ต้องเก็บรหัสหลัก " + x.id,
      );
  }
  check(
    c.monsters.some((x) => x.enabled !== false) &&
      c.stages.some((x) => x.enabled !== false),
    "เปิดมอนสเตอร์และด่านอย่างน้อย 1 รายการ",
  );
  for (const x of c.stages)
    check(
      x.bounds &&
        x.waves >= 1 &&
        Number.isInteger(x.waves) &&
        x.difficulty > 0 &&
        x.bounds.minX < x.bounds.maxX &&
        x.bounds.minY < x.bounds.maxY,
      x.name,
    );
  for (const x of c.items)
    check(
      Number.isFinite(x.price) && x.price >= 0 && x.price <= 10000000,
      x.name,
    );
  const oneOf=(v,items)=>items.includes(v);
  const num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max;
  const integer=(v,min,max)=>Number.isInteger(v)&&num(v,min,max);
  for(const s of c.spriteSheets||[]){
   const label="Sprite Sheet "+s.name;
   check(oneOf(s.readMode,["ROW","FULL_SHEET"])&&integer(s.rows,1,64)&&integer(s.cols,1,64)&&s.rows*s.cols<=1024,label+" ตาราง");
   check(integer(s.row,1,s.rows)&&integer(s.firstFrame,1,s.readMode==="ROW"?s.cols:s.cols*s.rows)&&integer(s.frameCount,0,1024)&&sheetSequence(s).length>0,label+" เฟรม");
   check(num(s.fps,1,60)&&num(s.width,1,1200)&&num(s.height,1,1200)&&num(s.anchorX,0,1)&&num(s.anchorY,0,1),label+" ขนาด/FPS");
   check(oneOf(s.blend,["alpha","additive","black","screen","multiply","white"])&&typeof s.loop==="boolean"&&typeof s.image==="string",label+" ชนิด");
   for(const [cuts,n] of [[s.xCuts,s.cols],[s.yCuts,s.rows]])check(Array.isArray(cuts)&&(!cuts.length||cuts.length===n+1&&cuts.every((v,i)=>integer(v,0,16384)&&(!i||v>cuts[i-1]))),label+" ขอบเฟรม");
   check(Array.isArray(s.frameRects)&&(!s.frameRects.length||s.frameRects.length===s.rows*s.cols&&s.frameRects.every(r=>Array.isArray(r)&&r.length===4&&r.every((v,i)=>integer(v,i<2?0:1,16384)))),label+" พิกัดเฟรม");
  }
  for(const r of c.spriteRules||[]){
   const label="กฎ Sprite "+r.name,s=c.spriteSheets?.find(s=>s.id===r.sheetId);
   check(r.enabled===false&&!r.sheetId||!!s&&(r.enabled===false||!!s.image),label+" ภาพ");
   check(oneOf(r.readMode,["inherit","ROW","FULL_SHEET"])&&integer(r.row,0,s?.rows||64)&&(!s||sheetSequence(s,r).length>0),label+" แถว/โหมด");
   check(oneOf(r.trigger,["attack","hit","aura","stand","skill","cast","dash","jump","hurt","use","touch","near","step","timer","channel","any"])&&oneOf(r.sourceType,["any","players","monsters","weapon","look","monster","boss","stand","guardian","item","pet","event","stage","overlay"])&&typeof (r.sourceId??"")==="string"&&oneOf(r.sourceElement||"any",["any","neutral","none","earth","water","wind","fire","light","dark","ice","lightning"]),label+" ต้นทาง");
   check(oneOf(r.target,["self","hit","allies","enemies","everyone","players","monsters"])&&oneOf(r.targetType,["players","monsters","both"])&&(r.target!=="hit"||["hit","attack","skill","stand","cast"].includes(r.trigger)),label+" เป้าหมาย");
   check(oneOf(r.effectType,["visual","damage","heal","burn","poison","bleed","stun","slow","weak","shield","attack","speed","silence","blind","lifesteal"])&&num(r.power,0,100000)&&num(r.duration,.1,600),label+" ผล");
   if(r.effectType==="lifesteal")check(num(r.power,0,.5),label+" ดูดเลือด 0–.5");
   if(["slow","weak"].includes(r.effectType))check(num(r.power,.05,1),label+" ตัวคูณ .05–1");
   if(["attack","speed"].includes(r.effectType))check(num(r.power,1,5),label+" ตัวคูณ 1–5");
   check(num(r.radius,0,2500)&&num(r.chance,0,100)&&num(r.interval,.1,600)&&num(r.visualDuration,0,60),label+" เวลา/ระยะ");
   check(oneOf(r.visualOn,["source","target"])&&oneOf(r.placement,["feet","body","head"])&&num(r.offsetX,-1200,1200)&&num(r.offsetY,-1200,1200),label+" ตำแหน่ง");
  }
  const t = c.settings;
  check(
    c.flags && t && t.upgrade?.length === 10 && t.resale?.length === 11,
    "การตีบวก",
  );
  for (const [k, d] of Object.entries(DEFAULTS.settings))
    if (typeof d === "number") check(Number.isFinite(t[k]) && t[k] >= 0, k);
  for (const k of Object.keys(DEFAULTS.settings.drop)) {
    let v = t.drop[k];
    check(
      v.length === 4 &&
        v.every((n) => n >= 0) &&
        v.reduce((a, b) => a + b, 0) === 100,
      "อัตราดรอป " + k,
    );
  }
  check(t.drop.big[3] >= 30 && t.drop.final[3] >= 30, "ของทองบอสใหญ่ขั้นต่ำ 30%");
  validateStoneRules(c);
  validateStatuses(c);
  for(const it of c.items)if(it.iconAsset)check(Object.hasOwn(ITEM_ICON_NAMES,it.iconAsset),it.name+" ไอคอน");
  return c;
}
