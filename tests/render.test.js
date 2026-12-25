import "../media.js";
import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { clone, DEFAULTS, freshProfile } from "../js/data.js";
import { newMatch, step } from "../js/engine.js";
import { readyArt, drawMatch } from "../js/render.js";
const req = createRequire(import.meta.url);
let canvas;
try {
  canvas = req("@napi-rs/canvas");
} catch {}
test("render all six stages without throwing", { skip: !canvas }, async () => {
  global.document = { createElement: () => canvas.createCanvas(1280, 720) };
  global.Image = canvas.Image;
  await readyArt(canvas.loadImage);
  for (const stage of DEFAULTS.stages) {
    let cfg = clone(DEFAULTS),
      p = freshProfile("test"),
      m = newMatch(cfg, stage.id, "wave", [p]);
    let c = canvas.createCanvas(1280, 720);
    drawMatch(c.getContext("2d"), m, p.username, cfg);
    assert(c.toBuffer("image/png").length > 50000);
  }
});

test("both supplied sprite sheets render real pixels and advance frames", { skip: !canvas }, async () => {
  const {paintSheet}=await import("../js/render.js");
  global.document={createElement:()=>canvas.createCanvas(1,1)};
  global.Image=canvas.Image;
  await readyArt(canvas.loadImage);
  for(const s of DEFAULTS.spriteSheets){
    const c=canvas.createCanvas(440,240),ctx=c.getContext("2d");
    const r={row:4};
    assert.equal(paintSheet(ctx,s,r,.12,220,140),true);
    const frame1=c.toBuffer("image/png");
    ctx.clearRect(0,0,440,240);
    assert.equal(paintSheet(ctx,s,r,.4,220,140),true);
    const frame2=c.toBuffer("image/png");
    assert.ok(frame1.length>1000);
    assert.notDeepEqual(frame1,frame2);
  }
});

test("active burn/slow/lifesteal and supplied loot icon render visibly", {skip:!canvas},async()=>{
 const {applyStatus}=await import("../js/status-effects.js");
 global.document={createElement:()=>canvas.createCanvas(1,1)};global.Image=canvas.Image;
 await readyArt(canvas.loadImage);
 const cfg=clone(DEFAULTS),p=freshProfile("status-test"),m=newMatch(cfg,"s1","wave",[p]);
 m.transition=0;m.weather="clear";
 const c=canvas.createCanvas(1280,720),ctx=c.getContext("2d"),a=m.players[0];
 drawMatch(ctx,m,a.id,cfg);const before=c.toBuffer("image/png");
 applyStatus(a,"burn",4,2,"test");applyStatus(a,"slow",.6,2,"test");applyStatus(a,"lifestealGlow",.08,.9,a.id);
 m.loot.push({item:"milk",quantity:1,x:a.x+40,y:a.y+10});
 drawMatch(ctx,m,a.id,cfg);
 assert.notDeepEqual(c.toBuffer("image/png"),before);
});
