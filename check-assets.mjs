import fs from 'node:fs'
import {loadImage,createCanvas} from '@napi-rs/canvas'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import './media.js'
const gallery=fs.readFileSync('../ASSETS.html','utf8').split('<script>')[1].split('</script>')[0]
new Function(gallery)
const rebuild=new Function(fs.readFileSync('repack.js','utf8')+';return rebuild')()
const map=JSON.parse(fs.readFileSync('../assets/manifest.json')),html=fs.readFileSync('../PLAY.html','utf8')
const hash=b=>createHash('sha256').update(b).digest('hex')
const read=k=>fs.readFileSync('../'+k)
const build=reader=>rebuild(html,map,reader,loadImage,createCanvas,hash,()=>{})
assert.equal((await build(read)).html,html)
for(const [k,m] of Object.entries(map)){
 const src=await loadImage(DSF_MEDIA[k])
 assert.equal(src.width,m.width);assert.equal(src.height,m.height)
 let area=0
 for(const p of m.parts){
 const b=read('assets/'+p.name),im=await loadImage(b)
 assert.equal(im.width,p.w);assert.equal(im.height,p.h)
 assert.equal(hash(b),p.sha);area+=p.w*p.h
 }
 assert.equal(area,m.width*m.height)
}
const name='assets/teachers/thai.png',alt=read('assets/teachers/math.png')
const edited=await build(k=>k===name?alt:read(k))
assert.deepEqual(edited.changed,['teachers/thai.png'])
const media=JSON.parse(edited.html.split('globalThis.DSF_MEDIA=')[1].split('};')[0]+'}')
const im=await loadImage(media.teachA)
const row=y=>{const c=createCanvas(1024,256);c.getContext('2d').drawImage(im,0,-y);return hash(c.toBuffer('image/png'))}
assert.equal(row(0),row(256))
assert.notEqual(row(0),row(512))
await assert.rejects(build(k=>k===name?read('assets/ui/logo.webp'):read(k)),/1024/)
console.log('all assets and replacement tests passed')
