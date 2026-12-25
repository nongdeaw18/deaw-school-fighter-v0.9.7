// Offline material index and socket authoring. Runs only on the supplied sheets.
import {createCanvas,loadImage} from '@napi-rs/canvas'
import fs from 'node:fs'
import './media.js'
const masks={},sockets={}
for(const key of ['idle','poses','extra','fighter','walk','run']){
 const im=await loadImage(DSF_MEDIA[key]),cols=im.width/256,cv=createCanvas(256,256),g=cv.getContext('2d');
 for(let n=0;n<cols*im.height/256;n++){
 const row=n/cols|0,id=['fighter','extra'].includes(key)?1:cols===6?row:[0,2,3][row],fall=key==='idle'&&n%4===3||key==='extra'&&n===11;
 g.clearRect(0,0,256,256);g.drawImage(im,n%cols*256,row*256,256,256,0,0,256,256)
 const d=g.getImageData(0,0,256,256).data,mask=new Uint8Array(65536),vis=new Uint8Array(65536)
 let skin=[],best=0,head=[140,68],top=255;
 for(let i=0;i<65536;i++){
 const [r,a,b,o]=d.subarray(i*4,i*4+4)
 if(o<99)continue
 top=Math.min(top,i>>8)
 if(r>(id===3?175:135)&&r-a>16&&a-b>7&&a>78&&b>51&&r-b>28&&a>r*.47)mask[i]=1
 }
 for(let i=0;i<65536;i++)if(mask[i]&&!vis[i]){
 let q=[i],X=0,Y=0;vis[i]=1
 for(const u of q){X+=u%256;Y+=u>>8;for(let v of [u-1,u+1,u+256,u-256])if(mask[v]&&!vis[v]){q.push(v);vis[v]=1}}
 if(q.length>best&&(Y/q.length<133||fall)){best=q.length;head=[Math.round(X/q.length),Math.round(Y/q.length)]}
 }
 const [x,y]=head,belt=y+85-(key==="run"?11:0)
 for(let i=0;i<65536;i++){
 let p=i*4,r=d[p],a=d[p+1],b=d[p+2],l=(r+2*a+b)/4,X=i%256,Y=i>>8
 if(d[p+3]<99||l<18||mask[i])continue
 const face=(X-x)**2/1100+(Y-y)**2/715<1;
 if(face||l>249)continue
 const isHair=fall?X>x-22&&Y<y+20:Y<y+9||((id===2||id===0)&&Y<y+32&&X<x-33);
 if(isHair&&l<151&&b<r+24)mask[i]=2
 else if((fall?X>x-76:Y>y+14&&Y<belt+17)&&l>96&&b>=r-9&&b>=a-5)mask[i]=3
 else if((fall?X<x-105:Y>belt+46||Y>belt+21&&key==='run'&&X<77)&&l<132)mask[i]=5
 else if((fall?X<x-60:Y>belt-16&&Y<belt+60)&&l<172)mask[i]=4
 }
 if(id===3)for(let i=0;i<65536;i++){
 const l=i>>8,r=d[i*4],g=d[i*4+1],b=d[i*4+2];
 if(d[i*4+3]&&l>y+61&&l<y+115&&r<204&&r>96&&g<153&&g-b>14&&r-g>16)mask[i]=4
 }
 const packed=[]
 for(let i=0;i<65536;){const ch=mask[i],start=i;while(i<65536&&mask[i]===ch&&i-start<255)i++;if(ch)packed.push(start>>8,start&255,i-start,ch)}
 masks[key+n]=Buffer.from(packed).toString("base64");sockets[key+n]=[x+6,y-3,top]
 }
}
fs.writeFileSync('js/materials.js','export const sockets='+JSON.stringify(sockets)+', masks='+JSON.stringify(masks)+';')
console.log(sockets)
