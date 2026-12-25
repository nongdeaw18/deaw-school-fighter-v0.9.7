import './media.js'
import {loadImage,createCanvas} from '@napi-rs/canvas'
import fs from 'node:fs'
for(const [keys,size,rows,file] of [[['teachA','teachB','teachC'],256,9,'DSF-Teachers-4x9.png'],[['skills','skillsB','more'],300,11,'DSF-VFX-4x11.png']]){
 let cv=createCanvas(size*4,rows*size),ctx=cv.getContext('2d'),y=0
 for(const key of keys){let im=await loadImage(DSF_MEDIA[key]);ctx.drawImage(im,0,y);y+=im.height}
 if(y!==cv.height)throw Error(file)
 for(let i=0;i<4*rows;i++){
 let tile=ctx.getImageData(i%4*size,(i>>2)*size,size,size).data;
 let pixels=tile.filter((v,k)=>k%4===3&&v>50).length;if(pixels<120||pixels>=size*size*.97)throw Error(file+i)
 }
 fs.writeFileSync('../'+file,cv.toBuffer("image/png"))
}
