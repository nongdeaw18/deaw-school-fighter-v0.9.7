import test from "node:test";
import assert from "node:assert/strict";
import {DEFAULTS,clone,freshProfile,profileAction,give,byId,itemStats,updateArtConfig} from "../js/data.js";
import {combatant,newMatch,step,reward} from "../js/engine.js";
import {validate} from "../js/validate.js";
import {exchange} from "../js/market.js";
import {bangkokDay} from "../js/elemental.js";
const setup=()=>{const p=freshProfile("Tester"),c=clone(DEFAULTS);const act=a=>profileAction(p,c,a);return{p,c,act}};
const xp=n=>50*(n-1)**2;
test("fresh character unarmed; four weapon levels with money and level gates",()=>{
 const {p,c,act}=setup();assert.deepEqual(p.equipped,{});assert.equal(combatant(p,c).style,"melee");
 act({type:"create",look:"senior-boy"});assert(!p.equipped.weapon);
 assert.equal(c.items.filter(x=>x.elementalWeapon).length,16);
 assert.throws(()=>act({type:"buy",id:"sf-fighter-ruler"}),/เลเวล/);
 assert.throws(()=>act({type:"buy",id:"sf-tank-trash-bin"}),/อาชีพ/);
 assert.throws(()=>act({type:"buy",id:"sf-fighter-cane",element:"fire"}),/ไร้ธาตุ/);
 p.coins=249;assert.throws(()=>act({type:"buy",id:"sf-fighter-cane"}),/เงิน/);
 p.coins=10000;
 act({type:"buy",id:"sf-fighter-cane"});assert.equal(p.gear["sf-fighter-cane"].element,"");
 p.exp=xp(30);act({type:"buy",id:"sf-fighter-sword"});assert.equal(p.coins,6250);
 act({type:"equip",id:"sf-fighter-sword"});assert.equal(p.equipped.weapon,"sf-fighter-sword");
});
test("white socket on +0 gear, only one slot, bonus applied, old direct infusion rejected",()=>{
 const {p,c,act}=setup(),id="sf-fighter-cane";
 act({type:"buy",id});act({type:"equip",id});const before=itemStats(p,c);
 act({type:"buy",id:"stone-fire-0"});act({type:"socket",id,stoneId:"stone-fire-0"});
 assert.equal(p.inventory["stone-fire-0"],0);assert.equal(p.gear[id].socket.grade,0);assert.equal(itemStats(p,c).atk,before.atk+3);
 assert.throws(()=>act({type:"socket",id,stoneId:"stone-fire-0"}),/ไม่มีหิน/);
 assert.throws(()=>act({type:"element",id,element:"water"}));
 give(p,byId(c.items,"stone-wind-0"));act({type:"socket",id,stoneId:"stone-wind-0"});
 assert.equal(p.gear[id].element,"wind");assert.equal(itemStats(p,c).aspd,.03);
 c.flags.wind=false;assert.equal(itemStats(p,c).aspd,0);assert.equal(combatant(p,c).element,null);
});
test("red failed infusion consumes only new stone and reset preserves tier/upgrade",()=>{
 const {p,c,act}=setup(),id="sf-fighter-dustpan";p.exp=xp(20);p.tier=2;p.coins=100000;
 act({type:"buy",id});p.gear[id].level=5;
 const stone=byId(c.items,"stone-fire-2");give(p,stone,2);c.settings.stones.grades[2].chance=100;act({type:"socket",id,stoneId:stone.id});
 c.settings.stones.grades[2].chance=0;give(p,byId(c.items,"stone-water-2"));act({type:"socket",id,stoneId:"stone-water-2"});
 assert.equal(p.inventory["stone-water-2"],0);assert.equal(p.gear[id].element,"fire");assert.equal(p.gear[id].level,5);
 give(p,byId(c.items,"stone-neutral"));assert.throws(()=>act({type:"cleanse",id}));c.flags.neutral=true;act({type:"cleanse",id});
 assert.equal(p.gear[id].element,"");assert(!p.gear[id].socket);assert.equal(p.gear[id].level,5);assert.equal(p.inventory["stone-neutral"],0);
});
test("fusion, grade limits, global red purchase count and daily reset",()=>{
 const {p,c,act}=setup();p.coins=50000;const stone=byId(c.items,"stone-earth-0");give(p,stone,3);
 assert.throws(()=>act({type:"fuse",id:stone.id}),/เลเวล/);
 p.exp=xp(10);act({type:"fuse",id:stone.id});assert.equal(p.inventory[stone.id],0);assert.equal(p.inventory["stone-earth-1"],1);assert.equal(p.coins,49850);
 assert.throws(()=>act({type:"buy",id:"stone-dark-0"}),/รอเปิด/);
 p.exp=xp(20);p.tier=2;act({type:"buy",id:"stone-fire-2"});act({type:"buy",id:"stone-earth-2"});assert.throws(()=>act({type:"buy",id:"stone-water-2"}),/วันนี้/);
 p.stoneDaily.day="2000-01-01";act({type:"buy",id:"stone-water-2"});assert.equal(p.stoneDaily.day,bangkokDay());assert.equal(p.stoneDaily.red,1);
 assert.equal(bangkokDay(new Date("2026-12-23T17:00:00Z")),"2026-12-24");
});
test("gold honor purchase, account bind persists through clearing, no sale or market",()=>{
 const {p,c,act}=setup();p.exp=xp(30);p.tier=3;p.coins=10000;p.honor=500;
 act({type:"buy",id:"sf-fighter-sword"});const id="sf-fighter-sword";p.gear[id].level=7;
 act({type:"buy",id:"stone-earth-3"});assert.equal(p.honor,0);assert.throws(()=>act({type:"sell",id:"stone-earth-3"}));
 act({type:"socket",id,stoneId:"stone-earth-3"});assert(p.gear[id].bound);
 c.flags.neutral=true;give(p,byId(c.items,"stone-neutral"));act({type:"cleanse",id});assert(p.gear[id].bound);
 assert.throws(()=>act({type:"sell",id}));c.flags.market=true;
 assert.throws(()=>exchange({users:{Tester:p}},"Tester",{kind:"market",id,amount:10},c,new Set(),"x"));
});
test("migrate old config without discarding old item definitions and reject bad config",()=>{
 const c=clone(DEFAULTS);c.items=c.items.filter(x=>!x.elementalWeapon&&x.category!=="stone");delete c.settings.stones;delete c.flags.neutral;
 const old=byId(c.items,"broom");old.atk=123;updateArtConfig(c);assert.equal(byId(c.items,"broom").atk,123);assert(byId(c.items,"broom").legacyWeapon);
 assert.doesNotThrow(()=>validate(c));c.settings.stones.grades[2].chance=101;assert.throws(()=>validate(c));
});
test("boss stone gold drop can be enabled; no automatic element on dropped gear",()=>{
 const {p,c,act}=setup();c.settings.stones.goldBossDropChance=1;const m=newMatch(c,"s4","wave",[p]);m.loot=[];const a=m.players[0];
 reward(m,a,{...m.enemies[0],boss:true,rank:"boss",enemy:true,x:a.x,y:a.y});
 assert(m.loot.some(x=>x.item.startsWith("stone-")&&x.item.endsWith("-3")));
 assert(m.loot.filter(x=>x.gear).every(x=>x.element===""));
});
