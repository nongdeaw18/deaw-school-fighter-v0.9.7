import fs from "node:fs"
import {itemStats} from "../js/data.js"
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createCanvas,loadImage,Path2D} from '@napi-rs/canvas'
import '../media.js'
import {bindAtlas,student} from '../js/rig.js'
import {pose} from '../js/rig.js'
import {profileAction,DEFAULTS,freshProfile} from '../js/data.js'
globalThis.Path2D=Path2D
globalThis.document={createElement:()=>createCanvas(256,256)}
const library={}
for(const k of ['idle','fighter','poses','extra','walk','run'])library[k]=await loadImage(DSF_MEDIA[k])
bindAtlas(k=>library[k])
const style={cut:2,skin:5,face:3,top:2,pants:3,boots:3}

for(const column of [0,1,2,3])test("original school uniform and face in every pose "+column,()=>{
 const actions=[{},{motionTime:.6},{anim:.25},{anim:.1},{jump:.3},{anim:-.1},{down:true},...Array.from({length:12},(_,i)=>({walk:true,running:i>=6,stepPhase:(i+.2)*Math.PI/3}))]
 for(const action of actions){
  const actor={look:{column},...action},[k,n]=pose(actor),sheet=library[k]
  const raw=createCanvas(240,210),r=raw.getContext('2d')
  r.translate(120,184);r.scale(151/240,151/240);r.translate(-128,-248)
  r.drawImage(sheet,n*256%sheet.width,Math.floor(n*256/sheet.width)*256,256,256,0,0,256,256)
  const expected=raw.toBuffer("image/png")
  for(const profile of [{},{style,hairColor:'#c88436',equipped:{shirt:'master',bottom:'pants',shoes:'shoes',eyes:'glasses',head:'cap'}}]){
   const cv=createCanvas(240,210),ctx=cv.getContext('2d')
   ctx.translate(120,184);student(ctx,{...actor,profile},null,false)
   assert.ok(expected.equals(cv.toBuffer("image/png")),k+n)
  }
 }
})
test("wardrobe removes tint controls, keeps equipment and action controls",()=>{
 const src=fs.readFileSync(new URL("../js/app.js",import.meta.url),"utf8")
 assert.doesNotMatch(src,/data-tint|data-field="resetLook"|data-slot="style"|ปรับลุค/)
 assert.match(src,/data-demo=/);assert.match(src,/id="improve"/)
})
test("original clothing still gives equipment stats",()=>{
 const p=freshProfile("student")
 const before=itemStats(p,DEFAULTS).def
 for(const type of ["buy","equip"])profileAction(p,DEFAULTS,{type,id:"shirt",slot:"shirt"})
 assert.ok(itemStats(p,DEFAULTS).def>before)
})
