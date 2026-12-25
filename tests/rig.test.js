import {test} from "node:test";
import assert from "node:assert/strict";
import {createCanvas,loadImage,Path2D} from "@napi-rs/canvas";
import {bindAtlas,student,painted,pose} from "../js/rig.js";
import "../media.js";
globalThis.Path2D=Path2D;
globalThis.document={createElement:()=>createCanvas(1,1)};
const lib={};
for(const k of ["idle","extra","fighter","poses","walk","run","teachA","teachB","teachC","gear","wbroom","wlid","wbaseball","wstudy"])lib[k]=await loadImage(DSF_MEDIA[k]);
bindAtlas(k=>lib[k]);const image=lib.idle;
for(const [column,name] of ["Guardian","Fighter","Archer","Tank"].entries()){
 test(name+" painted pose transitions",()=>{
 const cv=createCanvas(300,300),ctx=cv.getContext("2d");
 ctx.translate(150,245);
 const frames=new Set();
 for(const pose of [{},{gait:1,phase:1.5},{gait:1,phase:3.7,running:true},{jump:.35},{anim:.15},{charge:1.4}]){
 ctx.clearRect(-150,-245,300,300);
 assert.ok(student(ctx,{look:{column},...pose},image,false));
 const bytes=ctx.getImageData(0,0,300,300).data;
 assert.ok(bytes.filter((v,i)=>i%4===3&&v>100).length>2500);
 frames.add(cv.toBuffer("image/png").toString("base64"));
 }
 assert.equal(frames.size,6)
 })
}
import {teacher} from "../js/rig.js";
import {STANDS} from "../js/data.js";
test("each teacher card has distinct visible art",async()=>{
 const img=null,frames=new Set();
 for(const s of STANDS){
 for(const alpha of [1,.7,.4,.18]){const cv=createCanvas(260,186),g=cv.getContext("2d");assert.ok(teacher(g,img,s.id,130,175,alpha));
 assert.ok(g.getImageData(0,0,260,186).data.filter((v,i)=>i%4===3&&v>80).length>4500);
 frames.add(cv.toBuffer("image/png").toString("base64"))
 }
 }
 assert.equal(frames.size,36)
})
for(const name of ["walk","run"])test(name+" all students ignore legacy dyes",async()=>{
 const sheet=await loadImage(DSF_MEDIA[name]);
 for(let column=0;column<4;column++){
 const frames=new Set();
 for(const style of [{},{cut:1,face:2,boots:1,top:1,pants:2}])for(let f=0;f<6;f++){
 const cv=createCanvas(240,210),g=cv.getContext("2d");g.translate(120,184);
 student(g,{look:{column},profile:{style},walk:1,running:name==="run",stepPhase:(f+.5)*Math.PI/3},image,false,sheet);
 assert.ok(g.getImageData(0,0,240,210).data.filter((v,i)=>i%4===3&&v>90).length>1800);
 frames.add(cv.toBuffer("image/png").toString("base64"))
 }
 assert.equal(frames.size,name==="run"&&column===1?4:6)
 }
})

import {masks} from "../js/materials.js";
test("skin palette cannot recolor other materials on all sheets",()=>{
 for(const name of ["walk","run","idle","extra","fighter","poses"])for(let n=0;n<(name==="walk"||name==="run"?24:12);n++){
 const data=skin=>painted(name,n,{skin,top:1},"#a35541",{}).getContext("2d").getImageData(0,0,256,256).data;
 const a=data(0),b=data(5),m=Buffer.from(masks[name+n],"base64"),skin=new Set();
 for(let i=0;i<m.length;i+=4)if(m[i+3]===1)for(let j=0;j<m[i+2];j++)skin.add(m.readUInt16BE(i)+j);
 let changed=0;
 for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]){assert.ok(skin.has(i/4));changed++}
 assert.ok(changed>300,name+n)
 }
})
