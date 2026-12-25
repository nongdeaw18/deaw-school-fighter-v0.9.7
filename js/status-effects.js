// Gameplay status rules are shared by offline and authoritative online combat.
export const STATUS_DEFAULTS={
 fire:{enabled:true,chance:30,power:4,duration:2},
 water:{enabled:true,chance:30,power:.6,duration:2},
 dark:{enabled:true,chance:100,power:.02}
};
export const STATUS_META={
 burn:{name:"เผาไหม้",symbol:"🔥",color:"#ff773a"},
 slow:{name:"ลดความเร็ว",symbol:"❄",color:"#71dbff"},
 lifesteal:{name:"ดูดเลือด",symbol:"♥",color:"#d993ff"},
 lifestealGlow:{name:"ดูดเลือด",symbol:"♥",color:"#d993ff"}
};
export const statusRules=cfg=>cfg.settings?.elementalStatuses||STATUS_DEFAULTS;
export function elementalStatusPassives(cfg,a) {
 const element=a.element,r=statusRules(cfg)[element];
 if(!r?.enabled||!cfg.flags[element])return [];
 if(element==="fire")return [{type:"burn",chance:r.chance,power:r.power,duration:r.duration}];
 if(element==="water")return [{type:"slow",chance:r.chance,power:r.power,duration:r.duration}];
 if(element==="dark")return [{type:"lifesteal",chance:r.chance,power:Math.max(r.power,a.lifesteal||0)}];
 return [];
}
// Keep one entry per status, preventing repeated hits from stacking damage.
// A weaker application cannot overwrite or indefinitely extend a stronger one.
export function applyStatus(actor,type,power,duration,source){
 if(actor.down||actor.hp<=0||!Number.isFinite(power)||!(duration>0))return;
 actor.status??={};
 const old=actor.status[type],stronger=type==="slow"||type==="weak"?power<old?.power:power>old?.power;
 if(old?.time>0&&!stronger&&old.power!==power)return;
 actor.status[type]={power,time:Math.max(old?.power===power?old.time:0,duration),...(source?{source}: {})};
}
export function activeStatuses(a){
 if(a.down||a.hp<=0)return [];
 const out=[];
 for(const k of ["burn","slow","lifesteal","lifestealGlow"]){
  const s=a.status?.[k];
  if(s?.time>0)out.push({key:k,...STATUS_META[k],...s});
 }
 return out.filter((s,i)=>s.key!=="lifestealGlow"||!out.some(v=>v.key==="lifesteal"));
}
export function validateStatuses(cfg){
 const t=statusRules(cfg),num=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
 for(const e of ["fire","water","dark"]){
  const r=t[e],limits=e==="fire"?[0,1000]:e==="water"?[.05,1]:[0,.5];
  if(!r||typeof r.enabled!=="boolean"||!num(r.chance,0,100)||!num(r.power,...limits)||(e!=="dark"&&!num(r.duration,.1,60)))throw Error("กฎสถานะธาตุไม่ถูกต้อง "+e);
 }
}
