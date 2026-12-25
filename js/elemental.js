// Shared, deterministic configuration and inventory rules. The profile action is
// executed by the same module offline and in the server's transaction.
export const STONE_ELEMENTS = {
 earth:"หินศิลาแลงอัดแน่น",water:"หินกรวดน้ำตกหลังโรงเรียน",wind:"หินผลึกลมกรดดาดฟ้า",
 fire:"หินถ่านไฟเตาเผาเก่า",light:"หินผลึกสุริยัน",dark:"หินนิลกาฬต้องห้าม"
};
const icons={earth:"🟤",water:"💧",wind:"💎",fire:"🔥",light:"☀️",dark:"🔮",neutral:"⚪"};
export const STONE_GRADES=["เศษหินธาตุ","หินธาตุขัดเงา","แก่นหินธาตุเข้มข้น","ผลึกหัวใจธาตุ"];
export const STONE_DEFAULTS={
 grades:[
  {minLevel:1,minClass:1,minEnhance:0,maxEnhance:3,minGearRarity:0,maxGearRarity:1,price:200,sell:30,currency:"coins",chance:100,dailyLimit:0},
  {minLevel:10,minClass:1,minEnhance:4,maxEnhance:6,minGearRarity:1,maxGearRarity:2,price:1000,sell:150,currency:"coins",chance:100,dailyLimit:0},
  {minLevel:20,minClass:2,minEnhance:4,maxEnhance:10,minGearRarity:2,maxGearRarity:3,price:4000,sell:700,currency:"coins",chance:80,dailyLimit:2},
  {minLevel:30,minClass:1,minEnhance:7,maxEnhance:10,minGearRarity:0,maxGearRarity:3,price:500,sell:0,currency:"honor",chance:100,dailyLimit:0}
 ],
 // Gold stays honor/boss exclusive; no cross-element or cross-grade mixing.
 fusion:[{count:3,fee:150},{count:3,fee:600}],
 cleansePrice:1200,cleanseFee:0,goldBossDropChance:.05,
 slots:["weapon","outfit"],
 bonuses:{
  earth:{weapon:{atk:[1,3,5,8],def:[1,2,4,6]},outfit:{def:[2,4,7,10],hp:[10,20,35,50],knockbackResist:[.04,.08,.12,.16]}},
  water:{weapon:{atk:[1,2,4,6]},outfit:{hpRegen:[.2,.4,.7,1],energyRegen:[.02,.04,.06,.08]}},
  wind:{weapon:{aspd:[.03,.06,.09,.12],crit:[.02,.04,.06,.08],pierce:[.04,.08,.12,.16]},outfit:{speed:[5,10,15,20]}},
  fire:{weapon:{atk:[3,6,10,15]},outfit:{atk:[1,2,3,5]}},
  light:{weapon:{atk:[2,4,7,10]},outfit:{hp:[8,16,28,40],hpRegen:[.2,.4,.6,.8]}},
  dark:{weapon:{crit:[.03,.06,.09,.12],lifesteal:[.02,.04,.06,.08],def:[-1,-2,-3,-4]},outfit:{atk:[2,4,6,8],def:[-1,-2,-3,-4]}}
 }
};
export const WEAPON_TIERS=[
 {tier:1,requiredLevel:1,price:250},{tier:2,requiredLevel:10,price:850},{tier:3,requiredLevel:20,price:1700},{tier:4,requiredLevel:30,price:3500}
];
export const WEAPON_FAMILIES=[
 ["sword","melee",["cane","ruler","dustpan","sword"],["ไม้เรียว","ไม้บรรทัด","ที่ตักผง","ดาบ"],["🪄","📏","🧹","🗡️"],[9,18,28,40],[0,2,2,3],"fighter"],
 ["archer","ranged",["energy-ball","rocket","slingshot","bow"],["บอลพลัง","จรวด","หนังสติ๊ก","ธนู"],["🔮","🚀","🪀","🏹"],[8,16,26,38],[0,1,0,1],"archer"],
 ["guardian","guard",["trash-bin","chair","table","shield"],["ถังขยะ","เก้าอี้","โต๊ะ","โล่"],["🗑️","🪑","🛋️","🛡️"],[6,11,19,27],[11,20,31,42],"tank"],
 ["mage","magic",["broom","pencil","book","thai-energy-ball"],["ไม้กวาด","ดินสอ","หนังสือ","พลังบอลไทย"],["🧹","✏️","📘","🔮"],[10,20,30,43],[0,0,1,2],"guardian"]
];
const WEAPON_PASSIVES={
 sword:[[],[{type:"stun",chance:20,power:0,duration:1.5}],[{type:"bleed",chance:25,power:4,duration:3},{type:"lifesteal",chance:20,power:0.2}],[{type:"critical",chance:30,power:1.7},{type:"lifesteal",chance:25,power:0.25}]],
 archer:[[],[{type:"slow",chance:25,power:0.3,duration:2}],[{type:"knockback",chance:35,power:60}],[{type:"pierce",chance:30,power:0.45},{type:"critical",chance:30,power:1.7}]],
 guardian:[[],[{type:"shield",chance:30,power:14}],[{type:"knockdown",chance:30,power:0,duration:1.2},{type:"reflect",chance:20,power:0.2}],[{type:"shield",chance:40,power:25},{type:"stun",chance:30,power:0,duration:1.5}]],
 mage:[[],[{type:"burn",chance:25,power:5,duration:3}],[{type:"silence",chance:25,power:0,duration:2},{type:"drain",chance:20,power:0.2}],[{type:"explosion",chance:30,power:24},{type:"burn",chance:30,power:6,duration:3}]]
};
export const weaponItems=()=>WEAPON_FAMILIES.flatMap(([cls,style,keys,names,icons,atks,defs,idPrefix])=>keys.map((key,i)=>{
 const wCls=style==="melee"?"sword":style==="magic"?"mage":style==="guard"?"tank":"archer";
 const hp=style==="guard"?(i+1)*25:style==="melee"?(i+1)*12:(i+1)*8;
 const speed=style==="ranged"?(i+1)*5:style==="melee"?(i+1)*4:style==="magic"?(i+1)*3:i*2;
 return {
  id:`sf-${idPrefix||cls}-${key}`,name:names[i],category:"weapon",cls,style,tier:i+1,requiredLevel:WEAPON_TIERS[i].requiredLevel,price:WEAPON_TIERS[i].price,
  rarity:i,icon:icons[i],atk:atks[i],def:defs[i],hp,speed,range:style==="ranged"?410:style==="magic"?350:style==="guard"?115:104,angle:180,
  passives:WEAPON_PASSIVES[cls]?.[i]||[],enabled:true,image:`./assets/weapons/${wCls}-${i+1}.png`,layers:{},element:"",elementalWeapon:true
 };
}));
export const stoneId=(element,grade)=>`stone-${element}-${grade}`;
export const stoneItems=()=>[
 ...Object.entries(STONE_ELEMENTS).flatMap(([element,name])=>STONE_GRADES.map((grade,rarity)=>({
 id:stoneId(element,rarity),name:`${name} · ${grade}`,category:"stone",stoneElement:element,rarity,icon:icons[element],
 price:STONE_DEFAULTS.grades[rarity].price,enabled:true,image:"",layers:{}
 }))),
 {id:"stone-neutral",name:"หินไร้ธาตุบริสุทธิ์",category:"stone",stoneElement:"neutral",rarity:0,icon:icons.neutral,price:STONE_DEFAULTS.cleansePrice,enabled:true,image:"",layers:{}}
];
export const stoneRules=c=>c.settings.stones||STONE_DEFAULTS;
export const stoneAvailable=(c,it)=>it?.category==="stone"&&it.enabled!==false&&!!c.flags[it.stoneElement||it.element];
export const stoneRule=(c,it)=>(it?.stoneElement||it?.element)==="neutral"?{price:stoneRules(c).cleansePrice,sell:0,currency:"coins",minLevel:1,minClass:1,dailyLimit:0}:(stoneRules(c).grades[it?.rarity??0]||stoneRules(c).grades[0]);
export const gearAllowed=(p,it,level)=>!it.cls||it.cls===p.cls&&(it.elementalWeapon?level>=it.requiredLevel:it.tier<=p.tier);
export const gearSocketAllowed=(c,it)=>stoneRules(c).slots.includes(it?.category);
export function stoneBonus(c,it,g){
 const s=g?.socket;
 if(!s||!c.flags[s.element]||!gearSocketAllowed(c,it))return {};
 const table=stoneRules(c).bonuses[s.element]?.[it.category]||{};
 return Object.fromEntries(Object.entries(table).map(([k,v])=>[k,Number(v[s.grade])||0]));
}
export function stoneBuyCheck(p,c,it,lv,day=bangkokDay()){
 const r=stoneRule(c,it);
 if(!stoneAvailable(c,it)||!r)return "รอเปิดใช้งาน";
 if(lv<r.minLevel||p.tier<r.minClass)return "เลเวลหรือคลาสไม่ถึง";
 const used=p.stoneDaily?.day===day?p.stoneDaily.red||0:0;
 if(r.dailyLimit&&used>=r.dailyLimit)return "ซื้อครบจำนวนวันนี้แล้ว";
 if((p[r.currency]||0)<r.price)return r.currency==="honor"?"แต้มเกียรติยศไม่พอ":"เงินไม่พอ";
 return "";
}
export function bangkokDay(now=new Date()) {
 const parts=new Intl.DateTimeFormat("en",{timeZone:"Asia/Bangkok",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
 const get=k=>parts.find(x=>x.type===k).value;return get("year")+"-"+get("month")+"-"+get("day");
}
export function socketCheck(p,c,it,g,stone,lv,owned){
 if(!g||!gearSocketAllowed(c,it))return "อุปกรณ์ไม่รองรับช่องฝัง";
 if(g.locked)return "กรุณาปลดล็อกอุปกรณ์ก่อน";
 if(!stoneAvailable(c,stone)||stone.stoneElement==="neutral")return "หินยังไม่เปิดใช้งาน";
 if(owned<1)return "ไม่มีหินในกระเป๋านักเรียน";
 const r=stoneRule(c,stone);
 if(lv<r.minLevel||p.tier<r.minClass)return "เลเวลหรือคลาสไม่ถึง";
 if(g.level<r.minEnhance||g.level>r.maxEnhance)return `ต้องตีบวก +${r.minEnhance} ถึง +${r.maxEnhance}`;
 if(g.rarity<r.minGearRarity||g.rarity>r.maxGearRarity)return "ความหายากอุปกรณ์ไม่ตรง";
 return "";
}
export function fusionCheck(p,c,it,lv,owned){
 if(!stoneAvailable(c,it)||it.stoneElement==="neutral")return "หินยังไม่เปิดใช้งาน";
 const f=stoneRules(c).fusion[it.rarity],next=stoneRules(c).grades[it.rarity+1];
 if(!f||!next)return "ขั้นนี้ไม่สามารถหลอมต่อได้";
 if(lv<next.minLevel||p.tier<next.minClass)return "เลเวลหรือคลาสไม่ถึง";
 if(owned<f.count)return `ต้องใช้หินชนิดเดียวกัน ${f.count} ก้อน`;
 if(p.coins<f.fee)return "เงินไม่พอ";
 return "";
}
export function validateStoneRules(c){
 const t=stoneRules(c),int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max,num=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
 if(!Array.isArray(t.grades)||t.grades.length!==4)throw Error("ระดับหินต้องมี 4 ขั้น");
 for(const [i,r] of t.grades.entries()){
  if(!int(r.minLevel,1,99)||!int(r.minClass,1,3)||!int(r.minEnhance,0,10)||!int(r.maxEnhance,r.minEnhance,10)||!int(r.minGearRarity,0,3)||!int(r.maxGearRarity,r.minGearRarity,3)||!int(r.price,0,10000000)||!int(r.sell,0,10000000)||!num(r.chance,0,100)||!int(r.dailyLimit,0,100)||!["coins","honor"].includes(r.currency)||(i===3&&(r.currency!=="honor"||r.sell!==0)))throw Error("ค่าระดับหินไม่ถูกต้อง "+i);
 }
 if(!Array.isArray(t.fusion)||t.fusion.length!==2||t.fusion.some(f=>!int(f.count,2,99)||!int(f.fee,0,10000000)))throw Error("สูตรหลอมไม่ถูกต้อง");
 if(!int(t.cleansePrice,0,10000000)||!int(t.cleanseFee,0,10000000)||!num(t.goldBossDropChance,0,1)||!Array.isArray(t.slots)||t.slots.some(s=>!["weapon","outfit"].includes(s)))throw Error("การตั้งค่าช่องฝังไม่ถูกต้อง");
 for(const [e,groups] of Object.entries(t.bonuses||{})){
  if(!Object.hasOwn(STONE_ELEMENTS,e))throw Error("ธาตุโบนัสไม่ถูกต้อง");
  for(const [slot,stats] of Object.entries(groups)){
   if(!["weapon","outfit"].includes(slot))throw Error("ประเภทอุปกรณ์ไม่ถูกต้อง");
   for(const [k,v] of Object.entries(stats)){
    const limit={atk:1000,def:1000,hp:5000,speed:100,hpRegen:100,energyRegen:1,aspd:.5,crit:.5,pierce:.5,lifesteal:.5,knockbackResist:.5}[k];
    if(!limit||!Array.isArray(v)||v.length!==4||v.some(n=>!num(n,k==="def"?-limit:0,limit)))throw Error("โบนัสหินไม่ถูกต้อง "+k);
   }
  }
 }
 for(const it of c.items.filter(x=>x.elementalWeapon))if(!int(it.tier,1,4)||!int(it.requiredLevel,1,99))throw Error("เลเวล/ขั้นอาวุธไม่ถูกต้อง");
}
