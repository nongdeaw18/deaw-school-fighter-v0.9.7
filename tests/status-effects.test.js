import test from "node:test";
import assert from "node:assert/strict";
import {DEFAULTS,clone,freshProfile,updateArtConfig,byId} from "../js/data.js";
import {newMatch,step} from "../js/engine.js";
import {applyStatus,activeStatuses,elementalStatusPassives} from "../js/status-effects.js";
import {ITEM_ICON_ART,ITEM_ICON_NAMES,itemIconAsset} from "../js/item-icons.js";
import {RULE_TEMPLATE} from "../js/sprite-effects.js";
import {validate} from "../js/validate.js";
import {readFileSync} from "node:fs";
const setup=(pvp=false)=>{
 const c=clone(DEFAULTS);
 c.settings.elementalStatuses.fire.chance=100;
 c.settings.elementalStatuses.water.chance=100;
 c.spriteRules=[];c.flags.damageNumbers=true;c.flags.healNumbers=true;
 const p=freshProfile("Alice"),q=freshProfile("Bob");
 const m=newMatch(c,"s1",pvp?"pvp":"wave",pvp?[p,q]:[p],{freeze:true});
 m.transition=0;m.weather="clear";m.props=[];m.loot=[];
 const a=m.players[0],b=pvp?m.players[1]:m.enemies[0];
 m.enemies=pvp?[]:[b];
 Object.assign(a,{x:400,y:400,atk:20,style:"melee",range:112,fx:1,fy:0,crit:0,pierce:0});
 Object.assign(b,{x:475,y:400,hp:200,maxHp:200,def:0,element:null,traits:[],anim:0});
 return {m,c,a,b};
};
const near=(a,b,tol=.0001)=>assert(Math.abs(a-b)<tol,`${a} != ${b}`);
test("fire applied only when a hit lands, ticks exactly through expiry, no stacking",()=>{
 const {m,c,a,b}=setup();a.element="fire";
 step(m,.01,{Alice:{tap:true}});assert(b.status.burn);assert.equal(b.status.burn.power,4);
 // Independent final partial time check: 0.05 seconds, not the entire 0.2 step.
 b.status.burn.time=.05;let before=b.hp;
 step(m,.2,{});near(before-b.hp,.2);assert(!b.status.burn);
 applyStatus(b,"burn",4,2,a.id);applyStatus(b,"burn",4,2,a.id);
 assert.equal(b.status.burn.power,4);assert.equal(b.status.burn.time,2);
 applyStatus(b,"burn",2,10,a.id);assert.equal(b.status.burn.time,2);assert.equal(b.status.burn.power,4);
});
test("water reduces actual travel speed in PvP, expires and can be cleansed",()=>{
 const {m,c,a,b}=setup(true);a.element="water";
 step(m,.01,{Alice:{tap:true}});assert(b.status.slow);assert.equal(b.status.slow.power,.6);
 b.hitStop=0;const x=b.x;
 step(m,.1,{Bob:{dx:1}});const slowed=b.x-x;
 b.status.slow.time=.001;b.hitStop=0;const x2=b.x;
 step(m,.1,{Bob:{dx:1}});near(slowed/(b.x-x2),.6);assert(!b.status.slow);
 applyStatus(b,"slow",.6,2,a.id);applyStatus(b,"burn",4,2,a.id);
 b.profile.quick=["elixir"];b.profile.inventory.elixir=1;b.quickCd=0;
 step(m,.01,{Bob:{quick:0}});assert(!b.status.slow);assert(!b.status.burn);
});
test("dark lifesteal is locked by default, heals from damage actually removed, no overkill",()=>{
 const {m,c,a,b}=setup();a.element="dark";a.lifesteal=.08;a.hp=50;
 assert.deepEqual(elementalStatusPassives(c,a),[]);c.flags.dark=true;
 assert.equal(elementalStatusPassives(c,a)[0].power,.08);
 b.hp=5;step(m,.01,{Alice:{tap:true}});near(a.hp,50.4);
 assert(a.status.lifestealGlow?.time>0);assert(m.effects.some(x=>x.kind==="number"&&x.text==="+0.4"));assert(b.down);
});
test("custom lifesteal buff works on neutral actor and does not double-count",()=>{
 const {m,c,a,b}=setup();a.hp=50;a.lifesteal=.1;
 applyStatus(a,"lifesteal",.25,3,a.id);step(m,.01,{Alice:{tap:true}});
 near(a.hp,55);assert.equal(activeStatuses(a).filter(x=>x.name==="ดูดเลือด").length,1);
});
test("stand elemental hit heals the actual caster, not a copied position",()=>{
 const {m,c,a,b}=setup();c.flags.dark=true;c.flags.standElement=true;c.settings.elementalStatuses.dark.power=.2;
 a.hp=50;a.profile.gear[a.stand]={element:"dark",level:0};a.pendingStand={at:0,id:a.stand,lv:0,element:"dark",x:a.x,y:a.y,fx:1,fy:0};
 step(m,.02,{});assert(a.hp>50);assert(a.status.lifestealGlow);
});
test("enemy elemental hits use the same rule and flag",()=>{
 const {m,c,a,b}=setup();b.element="fire";b.weapon=null;b.style="melee";b.range=112;b.atk=15;b.cd=0;b.scd=100;m.options.freeze=false;
 for(let i=0;i<30&&!a.status.burn;i++)step(m,.016,{});
 assert(a.status.burn);
});
test("dashboard rules are configurable and older config gains defaults",()=>{
 const {c}=setup();delete c.settings.elementalStatuses;updateArtConfig(c);assert.equal(c.settings.elementalStatuses.fire.chance,30);
 assert.doesNotThrow(()=>validate(c));c.settings.elementalStatuses.water.power=1.5;assert.throws(()=>validate(c));
 c.settings.elementalStatuses.water.power=.6;c.spriteRules=[{...RULE_TEMPLATE,id:"lifesteal",name:"ดูดเลือด",sheetId:"elemental-aura",enabled:true,effectType:"lifesteal",power:.2}];
 assert.doesNotThrow(()=>validate(c));c.spriteRules[0].power=.7;assert.throws(()=>validate(c));
});
test("the 18 independent framed icons are available and use correct existing mappings",()=>{
 assert.equal(Object.keys(ITEM_ICON_NAMES).length,18);
 for(const [id,value] of Object.entries(ITEM_ICON_ART)){
  const bytes=readFileSync(new URL("../assets/item-icons/"+id+".webp",import.meta.url));
  assert.equal(value,"data:image/webp;base64,"+bytes.toString("base64"));
 }
 assert.equal(itemIconAsset(byId(DEFAULTS.items,"milk")),ITEM_ICON_ART["school-milk"]);
 assert.equal(itemIconAsset(byId(DEFAULTS.items,"book3")),ITEM_ICON_ART["school-book"]);
 assert.equal(itemIconAsset(byId(DEFAULTS.items,"seal")),ITEM_ICON_ART["school-stamp"]);
 assert.equal(itemIconAsset({id:"new",iconAsset:"brick"}),ITEM_ICON_ART.brick);
});
