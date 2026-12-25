import {test} from "node:test";
import assert from "node:assert/strict";
import * as store from "../js/store.js";
import {control,project} from "../js/iso.js";
import {DEFAULTS,freshProfile,itemStats,profileAction} from "../js/data.js";
import {newMatch,step} from "../js/engine.js";
test("guest has no lab or administrator rights",async()=>{
 store.guest("ผู้เล่น");assert.equal(store.adminAllowed(),false);assert.throws(store.enterLab);
 await assert.rejects(store.saveConfig(DEFAULTS));assert.equal(store.lab,false);
});
test("all eight input directions map to matching screen directions",()=>{
 for(const x of [-1,0,1])for(const y of [-1,0,1]){
  if(!x&&!y)continue;const [dx,dy]=control(x,y),[u,v]=project(dx,dy*.83);
  assert.ok(Math.abs(x*v-y*u)<1e-6);assert.ok(u*x+v*y>0)
 }
});
test("clothing changes stats, can be removed and stays in inventory",()=>{
 const p=freshProfile("guest");
 for(const type of ["buy","equip","unequip"]){
  profileAction(p,DEFAULTS,{type,id:"shirt",slot:"shirt"});
  assert.equal(itemStats(p,DEFAULTS).def,type==="equip"?10:5);
  assert.equal(p.coins,1000);assert.equal(p.inventory.shirt,1)
 }
});
test("stride at a blocked edge settles and stays finite",()=>{
 const p=freshProfile("guest"),m=newMatch(DEFAULTS,"s1","wave",[p],{freeze:true});
 m.transition=0;const a=m.players[0];a.x=m.stage.bounds.maxX;
 for(let i=0;i<60;i++)step(m,1/60,{guest:{dx:1,dy:0}});
 assert.ok(a.gait<.5);assert.ok(Number.isFinite(a.stepPhase));assert.equal(a.stepPhase,0)
});
test("stage advances up and right",()=>{let [x,y]=project(100,0);assert.ok(x>0&&y<0)});
test("appearance persists by slot and into combat",()=>{
 let p=freshProfile("demo");
 const action=a=>profileAction(p,DEFAULTS,a);
 action({type:"create",look:"senior-boy",name:"ต้น"});
 action({type:"customize",values:{field:"top",choice:2}});
 action({type:"create",look:"junior-boy",name:"บอส"});
 assert.equal(p.style.top,undefined);
 action({type:"switch",index:0});assert.equal(p.style.top,2);
 assert.equal(newMatch(DEFAULTS,"s1","wave",[p],{}).players[0].profile.style.top,2)
})
