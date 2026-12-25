import { test } from "node:test"
import assert from "node:assert/strict"
import * as store from "../js/store.js"
import { DEFAULTS } from "../js/data.js"
import {cover} from "../js/cover.js"
const disk=new Map()
global.localStorage={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)}
test("one submit button and four decorative canvases",()=>{
 const s=cover("แก้ว234",false)
 assert.equal(s.match(/class="cast cast/g).length,4)
 assert.equal(s.match(/type="submit"/g).length,1)
 assert.doesNotMatch(s,/register|resumeGuest|id="fast"|role="button"|tabindex/)
 assert.equal(s.match(/data-lead=/g).length,3)
})
test("separate name-only profiles preserve old guest and character slots",async()=>{
 const a=await store.play("ต้น123")
 disk.set("dsf-1:guest",JSON.stringify({...a,username:"มิน111",coins:922}))
 await store.updateProfile(a,DEFAULTS,{type:"create",look:"senior-girl"})
 await store.play("ฟ้า002")
 assert.equal((await store.play("ต้น123")).cls,"archer")
 assert.equal((await store.play("มิน111")).coins,922)
 assert.equal((await store.play("ฟ้า002")).created,false)
 await assert.rejects(store.play("  "))
})
test("optional password works on first visit, protects old save and keeps progress",async()=>{
 const pass=crypto.randomUUID()
 const p=await store.play("โอม",pass)
 assert.equal(p.username,"โอม")
 await assert.rejects(store.play("โอม"))
 await assert.rejects(store.play("โอม","incorrect"))
 await store.play("โอม",pass)
 const original=await store.play("ต้น123",pass)
 assert.equal(original.cls,"archer")
 assert.equal((await store.play("ต้น123",pass)).cls,"archer")
 await assert.rejects(store.play("ต้น123"))
})
test("three independently sorted leaderboards omit unplayed entries",()=>{
 const list=[1,2,3,4].map(i=>({username:String(i),scores:{wave:i,coop:5-i,pvp:i===2?10:0}}))
 assert.deepEqual(store.topScores(list,"wave").map(p=>p.username),["4","3","2"])
 assert.deepEqual(store.topScores(list,"coop").map(p=>p.username),["1","2","3"])
 assert.deepEqual(store.topScores(list,"pvp").map(p=>p.username),["2"])
})
