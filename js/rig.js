// Each key is a painted pose. Sockets position equipment only.
import {masks,sockets} from './materials.js';
let art=()=>null;
export function bindAtlas(get){art=get;cache.clear()}
const cache=new Map();
export const skinTones=["","#ffdabf","#efb080","#cc865b","#9a583f","#673926"];
const tops=["","#b52540","#1463b2","#242445"],pants=["","#b7834c","#183569","#7a4494"],boots=["","#cb2540","#f5efe2","#2d88cd"];
export const teacherIds=['thai','math','science','social','pe','art','computer','language','career'];
const attackHands=[[32,46,81,36],[33,31,81,46],[35,47,80,38],[29,47,81,34]];
const restHands=[[[61,49],[65,50],[63,59]],[[67,44],[66,48],[69,52],[66,43]],[[65,49],[69,46],[65,59]],[[67,50],[65,50],[68,56]]];
// Right hand landmarks in the artist's 96-unit pose space.
const grips={
 walk:[[[61,54],[55,56],[62,54],[63,50],[60,53],[62,50]],
 [[63,49],[58,55],[64,50],[62,50],[61,51],[61,50]],
 [[67,53],[66,56],[70,55],[67,50],[69,55],[68,51]],
 [[66,51],[60,54],[61,50],[61,53],[60,52],[60,48]]],
 run:[[[73,54],[61,50],[68,45],[70,55],[59,50],[68,52]],[],
 [[76,50],[71,51],[71,45],[70,55],[64,50],[73,51]],
 [[75,54],[65,48],[71,48],[78,57],[62,49],[72,51]]],
 extra:[[[74,44],[69,47],[75,45],[69,46]]]
};
const rowFor=[0,-1,1,2];
export function pose(a){
 const id=a.look.column,row=rowFor[id],t=a.motionTime||0,p=a.stepPhase??a.phase??0,step=(Math.floor(p*3/Math.PI)%6+6)%6;
 const action=(i)=>[id===1?'fighter':'poses',(id===1?8:4*row)+i];
 if(a.down)return id===1?['extra',11]:['idle',row*4+3];
 if(a.anim<0)return action(3);
 if(id===1&&a.anim>0)return ['extra',a.anim>.215?4:a.anim>.155?5:a.anim>.058?6:7];
 if(a.anim>0||a.charge)return a.anim>0&&a.anim<.043&&id!==1?["idle",row*4+2]:action(a.charge||a.anim>.185?0:1);
 if(a.jump)return id===1?['extra',a.jump>.57||a.jump<.08?8:9]:action(2);
 if((a.walk||a.gait>.22)&&a.gait!==0){
 if(id===1&&a.running)return ['extra',Math.floor(p*2/Math.PI)%4];
 return [a.running?'run':'walk',id*6+step]
 }
 const n=Math.floor(t*4)%10;
 return id===1?['fighter',[0,0,1,1,2,2,1,1,3,3][n]]:['idle',row*4+[0,0,0,0,1,0,0,0,0,0][n]]
}
function rgb(hex){return hex?[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)):null}
export function painted(key,index,s,hair,eq){
 const stamp=key+index,im=art(key);
 if(!im)return null;
 const swatches=[null,skinTones[s.skin],hair==="#302722"?null:hair,tops[s.top]||(eq.shirt?.startsWith("master")?"#edb138":eq.shirt?"#4389bc":null),pants[s.pants]||(eq.bottom?"#4b678f":null),boots[s.boots]||(eq.shoes?"#fff3db":null)];
 const tag=stamp+swatches.join('|');if(cache.has(tag))return cache.get(tag)
 const cv=document.createElement('canvas');cv.width=cv.height=256;
 const g=cv.getContext('2d'),cols=im.width/256;
 g.drawImage(im,index%cols*256,Math.floor(index/cols)*256,256,256,0,0,256,256);
 if(swatches.some(Boolean)){
 const pix=g.getImageData(0,0,256,256),d=pix.data,runs=atob(masks[stamp]),colors=swatches.map(rgb);
 for(let i=0;i<runs.length;i+=4){
 const k=runs.charCodeAt(i+3),color=colors[k];if(!color)continue;
 const offset=(runs.charCodeAt(i)*256+runs.charCodeAt(i+1))*4,end=offset+4*runs.charCodeAt(i+2);
 for(let j=offset;j<end;j+=4){
 const light=(d[j]+2*d[j+1]+d[j+2])/4;
 const strength=k===1?light/197:k===3?light/236:Math.min(1.2,(light-14)/(k===2?49:46));
 for(let h=0;h<3;h++)d[j+h]=Math.max(0,color[h]*strength+(d[j+h]-light)*(k===1?.10:.14)+Math.max(0,light-91)*(k===2?.7:0))
 }}
 g.putImageData(pix,0,0)
 }
 if(cache.size>140)cache.clear();cache.set(tag,cv);return cv
}
function layer(c,i,x,y,w,h=w,hair){
 const src=art('gear');if(!src)return;
 const u=src.width/4,v=src.height/3;let key="piece"+i+hair;
 if(!cache.has(key)){
 const tile=document.createElement('canvas');tile.width=tile.height=180;const g=tile.getContext('2d');
 g.drawImage(src,i%4*u,Math.floor(i/4)*v,u,v,0,0,180,180)
 if(hair){g.globalCompositeOperation="source-atop";g.globalAlpha=.55;g.fillStyle=hair;g.fillRect(0,0,180,180)}
 cache.set(key,tile)
 }
 c.drawImage(cache.get(key),x-w/2,y-h/2,w,h)
}
function weapon(c,a,id,key,n){
 const raw=a.weapon||a.profile?.equipped?.weapon||(a.profile?null:['study','broom','baseball','lid'][id]);
 if(!raw||raw==="none")return;
 const w=raw.split('~')[0],img=art("w"+w);
 if(globalThis.__DSF_ITEMS_MAP?.[w]?.hideAppearance)return;
 if(!img||a.down||a.anim<0)return
 let moving=['walk','run'].includes(key)||key==='fighter'&&n>=4&&n<8||key==='extra'&&n<4;
 const f=n%4,active=key==='poses'||key==='fighter'&&n>=8,wind=active&&f===0,release=active&&f===1;
 if(release&&['study','baseball'].includes(w))return
 let [x,y]=moving?grips[key]?.[key==="extra"?0:id]?.[n%6]||[35,52]:active?attackHands[id].slice(release?2:0,release?4:2):restHands[id][f];
 if(key==='extra'&&n>=4)[x,y]=[[27,34],[75,50],[85,54],[72,46],[69,65],[69,24]][n-4];
 const size=({broom:158,ruler:97,cane:135,lid:90,folder:95,'bag-shield':77,study:60,exam:72,baseball:35,bow:110,sling:68,certificate:121})[w]||70;
 const long=['broom','ruler','cane','certificate'].includes(w);
 c.save();c.translate(x*8/3,y*8/3-(w==='broom'&&moving?10:0));
 if(id===1)c.rotate((key==='extra'&&n>=4?[.6,-.75,-2.18,-.91,-.4,.72][n-4]:wind?.28:release?-2.18:moving?-2.68:-2.75));
 else if(long||w==='bow'||w==='study')c.rotate(release?.77:-.25);
 const H=size*img.height/img.width;
 let u=id===1?.71:long?.27:.5,v=id===1?.27:long?.73:w==='sling'?.74:.5;
 c.drawImage(img,-size*u,-H*v,size,H);c.restore()
}
export function student(c,a,img,preview){
 const id=a.look?.column;if(!Number.isInteger(id)||id<0||id>3)return false;
 // Always sample the unmodified cel, including profiles from the color editor.
 const [key,n]=pose(a),eq=a.profile?.equipped||{},sheet=art(key);
 if(!sheet)return false;
 const cols=sheet.width/256;
 const [x,y,top]=sockets[key+n],size=(preview?94:151)/240,dir=a.facing??(a.fx<0?-1:1);
 c.save();c.scale(dir*size,size);c.translate(-128,-248);
 const moving=['walk','run'].includes(key)||key==='fighter'&&n>=4&&n<8||key==='extra'&&n<4;
 if(!a.down){
 if(eq.wings)layer(c,4,120,y+52,277,149);
 if(eq.tail)layer(c,5,69,y+95,108);
 if(eq.back)layer(c,6,84,y+53,86);

 }
 
 c.drawImage(sheet,n%cols*256,Math.floor(n/cols)*256,256,256,0,0,256,256);
 if(!a.down){
 weapon(c,a,id,key,n)
 }
 c.restore();return true
}
export function rival(c,a){
 const boss=['b1','b6'].includes(a.identity),src=art(boss?'devil':'mob');if(!src)return false;
 const t=a.motionTime||0,q=(a.stepPhase||0)/(Math.PI*2),atk=a.cast>0||a.anim>0;
 const n=boss?(a.anim<0?11:atk?(a.cast>.36||a.anim>.18?8:9):a.jump?10:a.walk?4+Math.floor(q*4)%4:Math.floor(t*4)%4):4*(Number(a.id.split('-').at(-1))%3||0)+(atk?3:a.walk?1+Math.floor(q*2)%2:0)
 const h=boss?136:125;c.save();c.scale(a.facing??(a.fx<0?-1:1),1);c.drawImage(src,n%4*256,(n>>2)*256,256,256,-h/2,-h*.97,h,h);c.restore();return true
}
export function teacher(c,src,id,x,y,alpha,dir=1,height=180){
 const i=teacherIds.indexOf(id);if(i<0)return false
 const sheet=art(['teachA','teachB','teachC'][Math.floor(i/3)]);if(!sheet)return false;
 const f=alpha>.79?0:alpha>.55?1:alpha>.22?2:3;
 c.save();c.translate(x,y);c.scale(dir,1);c.globalAlpha*=Math.min(1,alpha*6);c.drawImage(sheet,256*f,i%3*256,256,256,-height/2,-height*.97,height,height);c.restore();return true
}
