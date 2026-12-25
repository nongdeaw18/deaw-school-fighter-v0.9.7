import {test} from "node:test";
import assert from "node:assert/strict";
import {DEFAULTS,clone,freshProfile,profileAction} from "../js/data.js";
import {newMatch,step} from "../js/engine.js";
import {SAMPLE_SHEETS,RULE_TEMPLATE,sheetSequence,spriteFrame,ruleTargets} from "../js/sprite-effects.js";
import {validate} from "../js/validate.js";
test("row and entire grid, including row override on a full-sheet asset",()=>{
 const [a,w]=SAMPLE_SHEETS;
 assert.deepEqual(sheetSequence(a,{row:4}),[21,22,23,24,25,26,27]);
 assert.equal(sheetSequence(w).length,35);
 assert.deepEqual(sheetSequence(w,{readMode:"ROW",row:2}),[5,6,7,8,9]);
 assert.equal(sheetSequence(a,{readMode:"FULL_SHEET"}).length,49);
 assert.deepEqual(spriteFrame(a,{row:4},0,1254,1254),[0,521,145,183]);
 assert.deepEqual(spriteFrame(w,{},100,2048,2048),[1638,1755,410,293]);
});
function setup(rule,mode="wave"){
 const cfg=clone(DEFAULTS); cfg.spriteRules=[{...RULE_TEMPLATE,id:"r",name:"Test",enabled:true,sheetId:"elemental-aura",...rule}];
 const players=[freshProfile("Alice"),freshProfile("Bob")];
 if(rule.sourceType==="weapon"){profileAction(players[0],cfg,{type:"buy",id:"sf-fighter-cane"});profileAction(players[0],cfg,{type:"equip",id:"sf-fighter-cane"});}
 const m=newMatch(cfg,"s1",mode,players,{freeze:true});
 m.transition=0;m.props=[];m.weather="clear";
 const [a,b]=m.players;Object.assign(a,{x:400,y:400,fx:1,fy:0,style:"melee",range:140,atk:5});Object.assign(b,{x:420,y:400});
 for(const e of m.enemies)Object.assign(e,{x:480,y:400,hp:300,maxHp:300,def:0});
 return {m,a,b,e:m.enemies[0]};
}
test("aura applies heal only to selected actor type and tracks target",()=>{
 const {m,a,b,e}=setup({trigger:"aura",sourceType:"players",target:"everyone",targetType:"monsters",effectType:"heal",power:10});
 a.hp=50;b.hp=50;e.hp=200;
 step(m,.02);
 assert.equal(a.hp,50);assert.equal(b.hp,50);assert.equal(e.hp,220);
 assert.ok(m.effects.some(x=>x.kind==="sprite-sheet"&&x.owner===e.id));
 step(m,.02);assert.equal(e.hp,220);
});
test("attack hit applies status to monster and does not buff unrelated ally",()=>{
 const {m,a,b,e}=setup({sourceType:"weapon",target:"hit",targetType:"monsters",effectType:"burn",power:4,duration:2});
 assert.ok(a.weapon);
 step(m,.016,{Alice:{tap:true}});
 assert.equal(e.status.burn?.power,4);
 assert.equal(b.status.burn,undefined);
});
test("both target types affect player and monster when configured",()=>{
 const {m,a,b,e}=setup({trigger:"aura",target:"everyone",sourceType:"look",sourceId:"senior-boy",effectType:"shield",power:10});
 step(m,.02);
 assert.equal(a.status.shield.power,10);assert.equal(b.status.shield.power,10);assert.equal(e.status.shield.power,10);
});
test("PvP target player receives status, same engine",()=>{
 const {m,a,b}=setup({sourceType:"players",target:"hit",targetType:"players",effectType:"stun",power:1},"pvp");
 step(m,.02,{Alice:{tap:true}});
 assert.ok(b.status.stun);
});
test("disabled rule and malformed rule validation",()=>{
 const {m,a,e}=setup({enabled:false,effectType:"burn",power:10});
 step(m,.02,{Alice:{tap:true}});
 assert.equal(e.status.burn,undefined);
 assert.doesNotThrow(()=>validate(m.cfg));
 m.cfg.spriteRules[0].row=999;
 assert.throws(()=>validate(m.cfg));
});
test("monster aura affects players but not other monsters",()=>{
 const {m,a,b,e}=setup({trigger:"aura",sourceType:"monsters",target:"enemies",targetType:"players",effectType:"slow",power:.5,duration:2});
 step(m,.02);
 assert.equal(a.status.slow.power,.5);
 assert.equal(b.status.slow.power,.5);
 assert.equal(e.status.slow,undefined);
});
test("ranged hit applies effect at actual projectile collision",()=>{
 const {m,a,b,e}=setup({sourceType:"players",target:"hit",targetType:"monsters",effectType:"stun",power:1});
 a.style="ranged";a.range=390;
 step(m,.016,{Alice:{tap:true}});
 assert.equal(e.status.stun,undefined);
 for(let i=0;i<25;i++)step(m,.016,{});
 assert.ok(e.status.stun);
});
test("element filter maps shared atlas to different rule rows",()=>{
 const {m,a,b}=setup({trigger:"aura",sourceType:"players",sourceElement:"fire",row:4,target:"self",effectType:"shield",power:10});
 a.element="fire";b.element="water";
 step(m,.02);
 assert.equal(a.status.shield.power,10);assert.equal(b.status.shield,undefined);
 assert.equal(m.effects.filter(e=>e.kind==="sprite-sheet").length,1);
});
