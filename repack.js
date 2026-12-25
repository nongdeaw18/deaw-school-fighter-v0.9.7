async function rebuild(html,manifest,read,decode,canvas,hash,progress){
 const start='globalThis.DSF_MEDIA=',i=html.indexOf(start),a=i+start.length,b=html.indexOf('};',a)+1
 if(i<0||b<=a)throw Error('ตรวจไม่พบชุดภาพใน PLAY.html')
 const media=JSON.parse(html.slice(a,b)),changed=[]
 if(Object.keys(media).length!==Object.keys(manifest).length)throw Error('ชุดภาพไม่ตรงรุ่น')
 for(const [key,{width,height,parts}] of Object.entries(manifest)){
 if(!Object.hasOwn(media,key))throw Error(key)
 let cv
 for(const p of parts){
 progress(p.name)
 const bytes=await read('assets/'+p.name)
 if(await hash(bytes)===p.sha)continue
 const img=await decode(bytes)
 if(img.width!==p.w||img.height!==p.h)throw Error(p.name+' ต้องมีขนาด '+p.w+' × '+p.h+' px')
 if(!cv){
 cv=canvas(width,height)
 cv.getContext('2d').drawImage(await decode(media[key]),0,0)
 }
 const ctx=cv.getContext('2d')
 ctx.clearRect(p.x,p.y,p.w,p.h);ctx.drawImage(img,p.x,p.y)
 changed.push(p.name)
 }
 if(cv)media[key]=cv.toDataURL('image/png')
 }
 return {html:changed.length?html.slice(0,a)+JSON.stringify(media)+html.slice(b):html,changed}
}
