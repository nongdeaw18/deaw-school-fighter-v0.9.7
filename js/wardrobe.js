// Local registration marks in each 96-unit cel: head, angle, collar and hem.
const marks={
idle:[[48,21,0,48,34,46,54],[48,20,0,48,33,47,54],[54,29,11,49,41,45,58],[69,57,31,56,66,44,74],
[53,22,1,51,35,49,54],[53,21,0,51,34,49,54],[57,29,12,51,41,45,58],[66,57,32,55,66,44,74],
[48,20,0,47,32,47,54],[48,18,0,47,31,47,54],[53,29,10,49,41,46,58],[68,57,29,56,66,44,74]],
poses:[[50,22,6,46,35,44,55],[52,21,8,47,33,43,54],[53,30,10,48,42,44,60],[41,26,-18,47,37,52,53],
[51,21,5,47,34,44,55],[53,23,8,48,36,44,54],[59,32,12,53,44,45,60],[42,25,-17,48,37,52,53],
[49,20,4,45,33,42,54],[50,21,5,46,34,43,54],[53,33,10,49,45,46,60],[39,27,-16,45,38,52,54]],
extra:[[57,22,11,51,34,42,55],[54,24,10,49,36,41,56],[55,23,12,50,35,42,55],[54,24,10,49,36,41,56],
[48,28,6,47,41,45,59],[53,27,10,48,40,42,57],[60,30,12,51,43,40,56],[52,27,7,48,40,44,57],
[55,39,13,50,51,47,66],[48,27,0,48,39,47,53],[42,22,-18,47,35,54,52],[76,79,83,62,80,43,80]],
fighter:[[50,20,0,48,33,46,54],[52,22,3,49,35,46,55],[52,23,4,49,36,46,56],[50,19,0,48,32,46,53],
[54,23,9,49,35,43,55],[54,23,9,49,35,43,55],[56,23,10,50,35,43,55],[54,23,9,49,35,43,55],
[53,22,7,46,34,44,54],[53,22,9,46,34,39,54],[53,26,12,47,38,43,57],[44,24,-16,49,36,55,53]]
};
const walk=[[49,22,49,35,46,55],[49,22,49,35,47,55],[50,22,49,35,47,55],[49,21,48,34,46,54],[49,21,49,34,47,54],[49,20,49,33,47,54]];
const run=[[59,25,53,37,42,54],[57,23,51,35,43,53],[60,25,54,37,44,54],[61,28,54,40,42,56],[60,24,53,36,43,54],[59,25,52,37,43,55]];
for(const [k,table] of Object.entries({walk,run})){
 marks[k]=Array.from({length:24},(_,n)=>{
 let id=n/6|0,[x,y,u,v,w,z]=table[n%6],back=id===3?3:0;
 if(k==='walk'&&id===2){x+=6;u+=4;w+=3}
 if(k==='run'&&id===2){x+=3;u+=3;y+=1;v+=1}
 return [x-back,y-(id===3?1:0),k==='walk'?3:13,u-back,v,w,z]
 })
}
const ink='#251725',outline='#211722';
const paths=new Map();
function sprite(c){
 return (d,fill,line=ink,width=.7)=>{
 if(!paths.has(d))paths.set(d,new Path2D(d));
 const p=paths.get(d);
 if(fill){c.fillStyle=fill;c.fill(p)}
 if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke(p)}
 }
}
function tint(col,k,shine=0){
 return 'rgb('+[1,3,5].map(i=>Math.min(255,Math.max(0,Math.round(parseInt(col.slice(i,i+2),16)*k+shine)))).join(',')+')'
}
function ramp(c,col,start,end){
 let g=c.createLinearGradient(0,start,0,end);
 for(const [p,k,l] of [[0,.8,6],[.27,1.08,14],[.46,1,3],[.72,.81,0],[1,.51,0]])g.addColorStop(p,tint(col,k,l))
 return g
}
const styles=[
'M-15 6 Q-21 -1 -14 -11 Q-10 -18 1 -17 Q17 -18 16 3 L13 -5 L12 -1 L10 -6 Q9 -1 6 -1 L6 -5 Q3 0 -3 0 L-1 -5 L-7 0 L-6 -5 Q-11 -1 -10 9 L-13 6 L-14 9Z',
'M-16 6 Q-21 0 -15 -9 L-18 -9 Q-13 -16 -4 -15 L-6 -18 Q2 -17 6 -15 Q17 -15 16 2 L13 -3 L12 0 Q12 -6 8 -8 Q7 -1 -4 1 L1 -4 Q-5 0 -8 -1 L-6 -4 L-11 5 L-12 2 L-14 8Z',
'M-15 6 L-20 1 L-17 1 L-21 -5 L-16 -5 L-19 -10 L-13 -10 L-14 -15 L-8 -13 L-10 -18 L-3 -15 L1 -20 L3 -16 L12 -19 L10 -15 L18 -13 L14 -11 L20 -6 L16 -6 L17 1 L13 -3 L12 0 L9 -6 L8 -1 L3 -6 L4 0 L-2 -5 L-1 -1 L-7 -5 L-10 4 L-12 2 L-13 7Z',
'M-16 5 Q-19 -12 -8 -15 Q1 -20 11 -13 Q17 -9 15 2 L12 -5 L11 -1 L8 -7 Q5 -3 1 -2 L3 -6 Q0 -2 -6 -1 L-4 -5 Q-9 -2 -10 7 L-12 4 L-14 9Z',
'M-15 5 Q-18 -8 -11 -13 Q-4 -18 9 -14 Q16 -10 15 -3 Q8 -8 -7 -7 L-11 3 L-13 2 L-13 6Z',
'M-15 6 L-18 -1 L-16 -1 L-20 -5 L-16 -6 Q-15 -10 -19 -11 L-11 -11 Q-14 -14 -15 -16 Q-9 -16 -6 -13 Q-7 -17 -4 -19 Q-2 -15 2 -16 Q11 -19 15 -14 L11 -14 Q18 -12 19 -6 L15 -8 L18 -2 L14 -3 L14 3 Q12 -4 8 -6 L9 -1 Q6 -3 2 -6 L4 1 Q0 -5 -6 -7 L-6 -4 L-8 -5 L-11 5 L-13 2Z'
];
function head(c,id,s,col,skin,hurt,strike,phase){
 const draw=sprite(c),girl=id===0||id===2,h=s.cut||(id===3?4:id===1?5:0),hair=ramp(c,col,-17,10);
 if(!s.cut&&id===0)draw('M-14 -9 Q-18 -4 -20 4 Q-22 14 -12 15 L-14 12 Q-9 16 0 14 L12 14 Q20 11 15 -5Z',hair);
 if(!s.cut&&id===2){
 c.save();c.translate(-10,-10);c.rotate([0,.12,.18,.06,-.04,-.1][phase]);
 draw('M3 2 Q-4 -7 -12 -2 C-20 1 -15 12 -28 15 Q-25 18 -19 15 L-22 19 Q-12 19 -8 9 Q-6 5 2 7Z',hair);
 draw('M0 0 Q-14 -9 -8 5 L-1 3 Q9 -5 1 -7Z','#274682');c.restore()
 }
 if(h===3)draw('M-12 -9 C-24 -13 -17 -22 -10 -19 Q-2 -17 -6 -11 L-10 -9Z',ramp(c,col,-24,-11));
 draw('M-12 4 C-22 -2 -17 11 -11 9 Q-7 14 3 15 Q13 15 14 6 Q17 -12 2 -13 Q-12 -14 -12 4Z',ramp(c,skin,-7,42),outline,.85);
 draw('M-15 4 Q-13 3 -13 7 M6 7 l.8 .7',null,tint(skin,.55),.55);
 draw('M-11 1 L-6 -7 L13 -9 L13 1 L10 -3 L8 1 L4 -3 L5 2 L-3 -2 L-6 2Z',tint(skin,.8),null);
 for(const side of [0,1]){
 c.save();c.translate(side?10:-2,4);if(side)c.scale(-.78,1);
 if(s.face===3||hurt){
 draw('M-3 1 Q-.3 -3 2.8 1 Q0 -.8 -3 1Z',ink,ink,.58);
 }else{
 draw('M-3 -1 Q0 -3 3 -1 Q3 3 0 3 Q-3 3 -3 -1Z','#fff7ec',ink,.4);
 draw('M-1.5 -1 Q.2 -2 2 -1 Q3 2 1 2.7 Q-1.6 3 -1.5 -1Z',ramp(c,girl?'#713e34':'#463433',-1,3),ink,.5);
 draw('M-1 -1 L1.6 -1 Q2 2 .4 2 Q-1 2 -1 -1',ink,null);
 draw('M-.9 -.8 a.68 .68 0 1 0 1.36 0 a.68 .68 0 1 0 -1.36 0','white',null);
 draw('M-4 -2 Q-2 -.7 -1 -2 Q1 -2 3 -1 Q0 -2 -2 -.4Z',ink,ink,.6)
 }
 draw(s.face===3?'M-3 -3 Q0 -5 2 -3':'M-4 -4 Q-2 -4 2 -2.6',null,ink,girl?.65:1.15);
 draw('M-3 3 l-.5 1 M-2 3 l-.5 1',null,'#d8786c',.52);
 c.restore()
 }
 if(s.face===3||strike){
 draw('M1 9 Q4 10 8 9 Q7 14 4 13 Q2 13 1 9Z','#762536',ink,.5);
 draw('M3 12 Q4 10 7 11 Q5 14 3 12','#f68482',null)
 }else draw(s.face===1?'M2 9 Q5 12 8 9':'M3 10 Q5 9 7 10',null,ink,.64);
 if(id===1||id===3)draw('M-9 8 l4 -2 l1 2 l-4 2Z','#edc292','#754332',.44);
 draw(styles[h],hair,outline,.85);
 if(h===0&&id===0){
 draw('M-11 -6 Q-18 3 -11 14 L-14 12 L-13 15 Q-20 13 -19 4 Q-18 -6 -14 -9Z',hair,ink,.48);
 draw('M13 -6 Q19 6 11 14 L15 12 L14 14 Q20 11 15 -4Z',hair,ink,.45)
 }
 if(h!==4){
 draw('M-14 -3 Q-12 -11 -4 -12 L-7 -9 Q-4 -11 2 -12 L-1 -9 L5 -11 Q-1 -8 -6 -7 L-4 -9 Q-10 -8 -14 -3Z',tint(col,1.06,36),null);
 draw('M4 -13 Q11 -12 13 -7 L9 -10 L10 -8Z',tint(col,1.1,31),null);
 draw('M-14 0 Q-13 -5 -9 -7 M-6 -12 Q-3 -15 3 -15',null,tint(col,.6),.43)
 }
 if(s.face===2){
 draw('M-8 1 Q-3 0 3 1 Q4 9 -4 7 Q-7 7 -8 1 M6 1 L14 1 Q14 8 9 7 Q6 7 6 1 M3 2 L6 2 M-8 2 L-13 0','#223046');
 draw('M-6 4 L-4 2 M8 4 L10 2',null,'#8baab7',.85)
 }
}
const cloth=['','#bd2243','#166bb8','#272541','#945330'];
const bottom=['','#b6824c','#203362','#753d9b'],shoes=['','#ce2847','#f4f3fa','#2381ce'];
function uniform(c,type,col){
 const d=sprite(c),fabric=ramp(c,col,-3,24),trim=type===4?'#ffcf60':'#f7f4e9';
 d(type===3?'M-10 3 Q-16 -6 -7 -5 L7 -5 Q15 -5 11 4 L10 16 L12 21 L-12 21 L-10 16Z':'M-11 2 Q-5 -2 0 -1 L10 2 L9 14 L11 19 Q3 22 -11 19 L-9 14Z',fabric);
 if(type===1){
 d('M-10 2 L-6 0 L4 20 L0 20Z',trim,null);
 d('M-4 0 L2 5 L6 0',null,trim,1.4)
 }else if(type===2){
 d('M-10 2 L-6 0 Q0 9 6 0 L10 2 L9 5 L6 2 Q1 11 -6 2 L-10 6Z',trim,null);
 d('M-9 17 Q0 19 9 17',null,trim,.85);
 d('M3 7 L7 7 L7 10 L5 11 L3 10Z','#ffd269',ink,.4)
 }else if(type===3){
 d('M-11 3 Q-16 -5 -9 -6 L8 -6 Q17 -5 10 3 L2 7Z','#514769');
 d('M2 6 L2 20 M-3 4 L-3 10 M5 4 L5 9',null,'#c6c6e7',.68);
 d('M-8 17 L-5 13 L8 13 L10 17',null,'#171626')
 }else{
 d('M-11 0 L-6 -3 L1 3 L7 -3 L11 0 L10 11 L1 17 L-10 11Z',ramp(c,'#dea137',-4,16));
 d('M-9 2 L1 9 L10 2 M-9 6 L1 13 L10 6',null,trim,1.25)
 }
 d('M-9 10 L-3 14 L-8 13 L-9 16 L-9 10 M9 12 L4 16 L9 15Z','#21142a50',null);
}
export function dress(src,id,key,n,s,hair,eq,skin){
 const [x,y,angle,u,v,w,z]=marks[key][n],rad=angle*Math.PI/180;
 const cv=document.createElement('canvas');cv.width=cv.height=256;
 const c=cv.getContext('2d');c.drawImage(src,0,0);c.lineJoin='round';c.lineCap='round';
 const newHead=!!(s.cut||s.face||s.skin||hair!=='#302722'),fall=angle>25;
 const type=s.top||(eq.shirt?.startsWith('master')?4:eq.shirt?2:0);
 const pants=bottom[s.pants]||(eq.bottom?'#446088':null),boot=shoes[s.boots]||(eq.shoes?'#fff3db':null);
 const pix=c.getImageData(0,0,256,256),a=pix.data;
 const sin=Math.sin(rad),cos=Math.cos(rad),ang=Math.atan2(u-w,z-v),co=Math.cos(ang),si=Math.sin(ang),len=Math.hypot(z-v,u-w);
 const palette=[null,s.skin?skin:null,cloth[type],pants,boot].map(k=>k&&[1,3,5].map(i=>parseInt(k.slice(i,i+2),16)));
 const arms=[],fore=[];
 for(let i=0;i<a.length;i+=4){
 if(!a[i+3])continue;
 const X=(i/4%256+.5)*.375,Y=((i>>10)+.5)*.375;
 let R=a[i],G=a[i+1],B=a[i+2],l=(R+G*2+B)/4;
 const hx=(X-x)*cos+(Y-y)*sin,hy=(Y-y)*cos-(X-x)*sin;
 const dx=(X-u)*co+(Y-v)*si,dy=(Y-v)*co-(X-u)*si;
 const warm=R>G+12&&G>B+4&&R>B+23&&G>R*.44;
 const isSkin=warm&&R>80&&G>39&&B>20;
 const above=hy<11&&hx>-21&&hx<18;
 const locks=(id===0||id===2)&&hx<-5&&hy<16&&hx>-(id===2?54:24)&&l<129;
 // Each cel is trimmed at the shoulder before compositing replacement layers.
 const left=X-x,depth=Y-v;
 const highHand=(!fall&&left>15&&depth>-10&&(key==='poses'||key==='fighter'||key==='extra'||key==='idle'))||(!fall&&left< -14&&depth>-7&&id===3&&!(key==='poses'&&n===11))||key==='extra'&&n===9&&Math.abs(left)>14||key==='extra'&&n===4&&left< -12||key==='fighter'&&n===8&&left< -12;
 const fallen=key==='extra'&&n===11;
 const trim=fallen?X>61&&Y<89:fall?
 (X>u-7&&Y<v+Math.min(10,(X-u)*.42+1)||id===2&&X>u-26&&Y<v-4):
 (depth<Math.max(-3,Math.min(4,(X-u)*si+.5))||
 (left> -5&&left<15&&depth<(key==='poses'&&n%4===1?2:5)&&!highHand&&!(B>R&&l>115))||
 (id===2||id===0)&&left< -10&&depth<(key==='poses'&&n%4===3?11:6)&&l<124&&!isSkin&&X<u-7);
 const fringe=(id===3&&key==='poses'&&n>=9&&left>9&&left<17&&depth<0)||!fall&&(id===0||id===2)&&((left>9&&left<24&&depth<3&&!(key==='poses'&&n%4===1)&&!isSkin&&l<142)||(left<-16&&depth<(key==='poses'&&n%4===3?13:8)&&!isSkin&&l<143));
 if(newHead&&(fringe||trim&&!(highHand&&(isSkin||l<80||B>R+6)))){
 a[i+3]=0;continue
 }
 if(!newHead&&(Math.abs(hx)<16&&hy>4&&Y<v+1.25||above||locks||trim&&Y<v-2)){
 if(hy>=2&&hy<17&&hx> -15&&hx<17&&Y<v+1.25||isSkin&&Math.abs(hx)<10&&hy>=10&&hy<16)fore.push(i);
 continue
 }
 let mat=0,light=1;
 const leg=dy>len+2||Y>z+3&&!fall;
 if(id===3&&leg&&dy<len+17&&warm&&R<215&&l<164){mat=3;light=l/129}
 else if(isSkin&&!(id===3&&leg&&l<118)){mat=1;light=l/211}
 else if(!leg&&dy>-3&&l>82&&B>=R-14&&B>=G-12){mat=2;light=l/231}
 else if(leg&&l>23&&l<177){
 const shoe=fall?dx< -21||dy>len+28:Y>z+21||Y>z+6&&Math.abs(X-w)>17||Y>z+4&&key==='run'&&X<31;
 mat=shoe&&!(B>R+17&&Y<z+17)?4:3;
 if(!fall&&id===3&&Y>z+15&&R>G+9&&l<119)mat=4;
 if(!fall&&id!==3&&Y>z+19&&l<103&&B-R<14)mat=4;
 if(!fall&&id!==3&&Y>z+11&&l>136)mat=0;light=mat===4?l/(id===3?69:61):l/(id===1?53:64)
 }
 const target=palette[mat];
 if(target){
 const k=Math.min(1.06,light),spec=Math.max(0,light-1.06);
 for(let j=0;j<3;j++)a[i+j]=target[j]*k+Math.min(.47,spec*.46)*(255-target[j])
 }
 if(type&&dy>5&&dy<len-1&&Math.abs(dx)<13&&mat===1&&(!fall||dx<0))arms.push(i)
 }
 c.putImageData(pix,0,0);c.scale(8/3,8/3);
 if(type){
 c.save();c.translate(u,v);c.rotate(ang);c.translate(0,type===3?2:0);c.scale(id===3?1.14:key==='walk'?.81:.96,(len-(type===3?2:0))/20);uniform(c,type,cloth[type]);c.restore();
 arms.push(...fore);if(arms.length){let p=c.getImageData(0,0,256,256);for(let i of arms)p.data.set(a.subarray(i,i+4),i);c.putImageData(p,0,0)}
 }
 if(newHead){
 // Omit flecks disconnected from the pose after clipping. Do this once per cached cell.
 const p=c.getImageData(0,0,256,256),d=p.data,seen=new Uint8Array(65536);
 for(let j=0;j<65536;j++){
 if(!d[j*4+3]||seen[j])continue;
 const q=[j];seen[j]=1;
 for(const h of q)for(const r of [h-1,h+1,h-256,h+256])if(!seen[r]&&d[r*4+3]){q.push(r);seen[r]=1}
 if(q.length<260)for(const h of q)d[h*4+3]=0
 }
 c.putImageData(p,0,0);
 c.save();c.translate(x,Math.max(y,s.cut===3?20.6:y));c.rotate(rad);
 const draw=sprite(c);
 draw('M-6 9 L-5 15 Q0 20 4 15 L5 9Z',tint(skin,.78));
 head(c,id,s,hair,skin,fall||key==='poses'&&n%4===3||key==='fighter'&&n===11,key==='poses'&&n%4===1||key==='extra'&&n===6,n%6);
 c.restore()
 }
 return cv
}
export function faceMark(k,n){const [x,y,r]=marks[k][n];return [x*8/3,y*8/3,r*Math.PI/180]}
