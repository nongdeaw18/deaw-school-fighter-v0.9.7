// Shared sheet metadata and combat binding model. All frame selection is deterministic.
export const SHEET_TEMPLATE = {
 id:"sheet", name:"Sprite Sheet ใหม่", enabled:true, image:"", readMode:"ROW",
 rows:1, cols:7, row:1, firstFrame:1, frameCount:0, fps:12, loop:false,
 blend:"alpha", width:140, height:140, anchorX:.5, anchorY:.75,
 xCuts:[], yCuts:[], frameRects:[]
};
export const RULE_TEMPLATE = {
 id:"rule", name:"กฎเอฟเฟกต์ใหม่", enabled:false,
 sheetId:"", readMode:"inherit", row:0, trigger:"hit", sourceType:"weapon", sourceId:"*", sourceElement:"any",
 target:"hit", targetType:"both", radius:140, chance:100, interval:1,
 effectType:"visual", power:0, duration:2, visualDuration:0,
 visualOn:"target", placement:"body", offsetX:0, offsetY:0, mirror:false
};
const fxSheet = (id, name, image, blend = "screen", extra = {}) => ({
 ...SHEET_TEMPLATE, id, name, image, rows: 1, cols: 4, row: 1, firstFrame: 1, frameCount: 4, fps: 12, loop: false, blend, width: 150, height: 150, anchorX: .5, anchorY: .55, ...extra
});
export const SAMPLE_SHEETS = [
 {...SHEET_TEMPLATE,id:"elemental-aura",name:"วงเวท 7 แถว (ตัวอย่าง 6 ธาตุ)",image:"builtin:elemental-aura",rows:7,cols:7,
  width:165,height:165,anchorY:.72,blend:"additive",xCuts:[0,145,290,450,610,800,1008,1254],yCuts:[0,192,350,521,704,886,1067,1254]},
 {...SHEET_TEMPLATE,id:"wind-pencil",name:"ดินสอลม 35 เฟรม (ตัวอย่างอาวุธ)",image:"builtin:wind-pencil",readMode:"FULL_SHEET",rows:7,cols:5,
  width:180,height:130,anchorY:.5,blend:"black",fps:24},
 fxSheet("fx-atk-fire","โจมตีธาตุไฟ","./assets/effects/attack/fire.png","screen"),
 fxSheet("fx-atk-water","โจมตีธาตุน้ำ","./assets/effects/attack/water.png","screen"),
 fxSheet("fx-atk-wind","โจมตีธาตุลม","./assets/effects/attack/wind.png","screen"),
 fxSheet("fx-atk-earth","โจมตีธาตุดิน","./assets/effects/attack/earth.png","screen"),
 fxSheet("fx-atk-light","โจมตีธาตุแสง","./assets/effects/attack/light.png","screen"),
 fxSheet("fx-atk-dark","โจมตีธาตุมืด","./assets/effects/attack/dark.png","screen"),
 fxSheet("fx-feet-fire","วงพื้นธาตุไฟ","./assets/effects/feet/fire.png","screen",{fps:8,loop:true,width:128,height:80,anchorY:.5}),
 fxSheet("fx-feet-water","วงพื้นธาตุน้ำ","./assets/effects/feet/water.png","screen",{fps:8,loop:true,width:128,height:80,anchorY:.5}),
 fxSheet("fx-feet-wind","วงพื้นธาตุลม","./assets/effects/feet/wind.png","screen",{fps:8,loop:true,width:128,height:80,anchorY:.5}),
 fxSheet("fx-feet-earth","วงพื้นธาตุดิน","./assets/effects/feet/earth.png","screen",{fps:8,loop:true,width:128,height:80,anchorY:.5}),
 fxSheet("fx-feet-light","วงพื้นธาตุแสง","./assets/effects/feet/light.png","screen",{fps:8,loop:true,width:128,height:80,anchorY:.5}),
 fxSheet("fx-feet-dark","วงพื้นธาตุมืด","./assets/effects/feet/dark.png","screen",{fps:8,loop:true,width:128,height:80,anchorY:.5}),
 fxSheet("fx-feet-absorb","วงพื้นดูดพลัง","./assets/effects/feet/absorption.png","screen",{fps:10,width:136,height:86,anchorY:.5}),
 fxSheet("fx-grd-math","สกิลครูคณิต","./assets/effects/guardian/math.png","screen",{width:220,height:190}),
 fxSheet("fx-grd-science","สกิลครูวิทย์","./assets/effects/guardian/science.png","screen",{width:220,height:190}),
 fxSheet("fx-grd-letters","สกิลครูภาษาไทย","./assets/effects/guardian/letters.png","multiply",{width:220,height:190}),
 fxSheet("fx-grd-vines","สกิลครูสังคม","./assets/effects/guardian/vines.png","screen",{width:220,height:190}),
 fxSheet("fx-grd-impact","สกิลครูพละ","./assets/effects/guardian/impact.png","multiply",{width:220,height:190}),
 fxSheet("fx-grd-rainbow","สกิลครูศิลปะ","./assets/effects/guardian/rainbow.png","screen",{width:220,height:190}),
 fxSheet("fx-grd-slash","สกิลครูการงาน","./assets/effects/guardian/slash.png","multiply",{width:220,height:190}),
 fxSheet("fx-grd-magic","สกิลครูภาษาต่างประเทศ","./assets/effects/guardian/magic.png","multiply",{width:220,height:190}),
 fxSheet("fx-grd-circuit","สกิลครูคอมพิวเตอร์","./assets/effects/guardian/circuit.png","screen",{width:220,height:190}),
 fxSheet("fx-grd-fireball","สกิลลูกไฟ","./assets/effects/guardian/fireball.png","screen",{width:190,height:160}),
 fxSheet("fx-grd-shot","สกิลยิงพลัง","./assets/effects/guardian/shot.png","multiply",{width:190,height:160})
];
export const SAMPLE_RULES = [
 {...RULE_TEMPLATE,id:"example-fire-aura",name:"ตัวอย่างออร่าไฟ / ผู้เล่น (ปิดไว้)",sheetId:"elemental-aura",row:4,trigger:"aura",sourceType:"players",target:"self",targetType:"players",placement:"feet",visualDuration:1,interval:1},
 {...RULE_TEMPLATE,id:"example-wind-pencil",name:"ตัวอย่างดินสอลม / โจมตี (ปิดไว้)",sheetId:"wind-pencil",trigger:"attack",sourceType:"weapon",target:"self",targetType:"players",visualOn:"source",placement:"body",offsetY:-20,mirror:true},
 ...["fire","water","wind","earth","light","dark"].map(el=>({
  ...RULE_TEMPLATE,id:`rule-atk-${el}`,name:`เอฟเฟกต์โจมตีธาตุ ${el}`,enabled:true,
  sheetId:`fx-atk-${el}`,trigger:"hit",sourceType:"players",sourceElement:el,target:"hit",targetType:"monsters",placement:"body",visualDuration:.35,mirror:true
 })),
 ...["fire","water","wind","earth","light","dark"].map(el=>({
  ...RULE_TEMPLATE,id:`rule-feet-${el}`,name:`วงพื้นธาตุ ${el}`,enabled:true,
  sheetId:`fx-feet-${el}`,trigger:"aura",sourceType:"players",sourceElement:el,target:"self",targetType:"players",placement:"feet",visualDuration:.5,interval:.48
 })),
 ...[
  ["math","fx-grd-math"],["science","fx-grd-science"],["thai","fx-grd-letters"],
  ["social","fx-grd-vines"],["pe","fx-grd-impact"],["art","fx-grd-rainbow"],
  ["career","fx-grd-slash"],["language","fx-grd-magic"],["computer","fx-grd-circuit"]
 ].map(([sid,sheetId])=>({
  ...RULE_TEMPLATE,id:`rule-grd-${sid}`,name:`สกิลผู้พิทักษ์ ${sid}`,enabled:true,
  sheetId,trigger:"stand",sourceType:"stand",sourceId:sid,target:"self",targetType:"players",visualOn:"source",placement:"body",offsetY:-18,visualDuration:.65,mirror:true
 }))
];
export const sheetFor = (cfg,id)=>cfg.spriteSheets?.find(x=>x.id===id && x.enabled!==false);
export function sheetSequence(s,r={}){
 const mode=r.readMode && r.readMode!=="inherit" ? r.readMode : s.readMode;
 const row=(r.row||s.row||1)-1, total=mode==="ROW"?s.cols:s.rows*s.cols;
 const start=(s.firstFrame||1)-1, count=Math.max(0,Math.min(s.frameCount||total,total-start));
 return Array.from({length:count},(_,i)=> mode==="ROW" ? row*s.cols+start+i : start+i);
}
export function spriteFrame(s,r,elapsed,width,height){
 const seq=sheetSequence(s,r);
 if(!seq.length)return null;
 let t=Math.max(0,Math.floor(elapsed*s.fps+1e-8));
 t=s.loop?t%seq.length:Math.min(t,seq.length-1);
 const k=seq[t],x=k%s.cols,y=Math.floor(k/s.cols);
 if(s.frameRects?.length)return s.frameRects[k]||null;
 const xc=s.xCuts?.length?s.xCuts:Array.from({length:s.cols+1},(_,i)=>Math.round(i*width/s.cols));
 const yc=s.yCuts?.length?s.yCuts:Array.from({length:s.rows+1},(_,i)=>Math.round(i*height/s.rows));
 // Clip to the image; invalid supplied coordinates do not draw outside it.
 const left=xc[x],top=yc[y],right=xc[x+1],bottom=yc[y+1];
 if(left<0||top<0||right>width||bottom>height||right<=left||bottom<=top)return null;
 return [left,top,right-left,bottom-top];
}
export function visualLife(s,r){return r.visualDuration||sheetSequence(s,r).length/s.fps;}
export function ruleMatches(a,r){
 const el = r.trigger === "aura" ? (a.auraElement || a.element) : a.element;
 if(r.sourceElement&&r.sourceElement!=="any"&&el!==r.sourceElement)return false;
 const id=r.sourceId,match=x=>id==="*"||String(x||"").split("~")[0]===id;
 switch(r.sourceType){
  case "any":return true;
  case "players":return !a.enemy;
  case "monsters":return !!a.enemy;
  case "weapon":return !!a.weapon&&match(a.weapon);
  case "stand":return !a.enemy&&!!a.stand&&match(a.stand);
  case "look":return !a.enemy&&match(a.profile?.look);
  case "monster":return !!a.enemy&&!a.boss&&match(a.monster);
  case "boss":return !!a.boss&&match(a.identity);
  default:return false;
 }
}
export function ruleTargets(m,a,r,hit){
 const all=[...m.players,...m.enemies],center=hit||a;
 const candidates=r.target==="self"?[a]:r.target==="hit"?(hit?[hit]:[]):all.filter(b=>
   (r.target==="everyone"||r.target==="enemies"&&b.team!==a.team||r.target==="allies"&&b.team===a.team)&&
   Math.hypot(b.x-center.x,b.y-center.y)<=r.radius);
 return candidates.filter(b=>!b.down&&b.hp>0&&
  (r.targetType==="both"||r.targetType==="players"&&!b.enemy||r.targetType==="monsters"&&b.enemy));
}
export const matchingRules=(m,a,trigger)=>(m.cfg.spriteRules||[]).filter(r=>r.enabled!==false&&r.trigger===trigger&&ruleMatches(a,r)&&sheetFor(m.cfg,r.sheetId));
