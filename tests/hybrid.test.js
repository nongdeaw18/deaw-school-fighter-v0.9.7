import test from "node:test";
import assert from "node:assert/strict";
import {newMatch,step,spawnTest,snapshot} from "../js/engine.js";
import {clone,DEFAULTS,STANDS,profileAction,freshProfile,updateArtConfig} from "../js/data.js";
import {pose} from "../js/rig.js";
for(const s of STANDS)test("cast "+s.id+" at release",()=>{
 let p=freshProfile("demo");p.stand=s.id;
 let m=newMatch(clone(DEFAULTS),"s1","wave",[p],{freeze:true});
 m.transition=0;m.weather="clear";
 const b=m.enemies[0];b.x=m.players[0].x+50;b.y=m.players[0].y;b.traits=[];b.hp=b.maxHp=800;
 step(m,1/60,{demo:{stand:true}});assert.equal(b.hp,800);
 assert.equal(m.effects.find(e=>e.kind==="stand").stand,s.id);
 for(let i=0;i<31;i++)step(m,1/60);
 assert.ok(b.hp<800);assert.equal(m.players[0].pendingStand,undefined)
});
for(const [id,rank] of [["s1","boss"],["s6","final"]])test("purple boss "+id,()=>{
 const m=newMatch(clone(DEFAULTS),id,"wave",[freshProfile("demo")],{god:true});
 m.transition=0;m.weather="clear";m.enemies=[];spawnTest(m,rank);
 const a=m.enemies[0];a.scd=0;a.x=800;a.y=410;a.fx=-1;a.fy=0;
 step(m,1/60);assert.ok(a.cast>0);
 if(id==="s6"){assert.equal(a.identity,"b6");assert.equal(m.projectiles.filter(e=>e.dark).length,3)}
 else{assert.equal(a.identity,"b1");assert.ok(a.x<750);assert.equal(m.projectiles.filter(e=>e.dark).length,0)}
});
test("old config and profiles receive ninth selectable teacher",()=>{
 const cfg=clone(DEFAULTS);cfg.stands.pop();cfg.items=cfg.items.filter(i=>i.id!=="computer");updateArtConfig(cfg);
 const p=freshProfile("demo");profileAction(p,cfg,{type:"create",look:"senior-boy"});
 delete p.gear.computer;delete p.inventory.computer;
 profileAction(p,cfg,{type:"equip",id:"computer"});assert.equal(p.stand,"computer");
 profileAction(p,cfg,{type:"customize",values:{field:"skin",choice:4}});
 assert.equal(snapshot(newMatch(cfg,"s1","wave",[p])).players[0].profile.style.skin,4)
});
test("different ground, hurt and jump cells for all jobs",()=>{
 for(let column=0;column<4;column++){
 const frames=new Set([{}, {anim:-.1},{jump:.35},{down:true},{anim:.1},{charge:1}].map(x=>JSON.stringify(pose({look:{column},...x}))));
 assert.equal(frames.size,6)
 }
})
