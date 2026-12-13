import {CanvasTexture,LinearFilter,Vector4} from 'three'
import {clamp,smooth} from './art.js'

// Timestamped display text only. The same canvas is composited into the film and the interactive scene.
const score=[
 [0, "const sky = winter.night()"],
 [1.19, "const star = sky.star()"],
 [2.13, "const tree = star.spiral({"],
 [3.17, "  color: '#ff9ac8',"],
 [3.97, "  fruit: ['red', 'gold']"],
 [4.95, "})"],
 [5.22, "tree.wrapLights()"],
 [6.02, "tree.hangGifts(6)"],
 [6.96, "const deer = sky.fawn()"],
 [8.10, "deer.follow(star)"],
 [9.08, "const box = tree.gift(6)"],
 [10.18,"deer.touch(box)"],
 [11.04,"lake.reflect(box)"],
 [11.87,"box.open()"],
 [12.48,"const wish = box.ribbons()"],
 [13.68,"wish.write("],
 [14.28,"  'Merry Christmas'"],
 [15.27,")"],
 [15.71,"sky.sparkle(star)"],
 [16.82,"tree.glow('rose')"],
 [17.87,"wish.returnTo(star)"],
 [19.18,"sky.loop()"]
]
const compile=score=>score.map(([start,text],i)=>{
 const tokens=text.match(/'[^']*'|\w+|\s+|./g)
 return {start,text,duration:Math.min((score[i+1]?.[0]??20)-start-.09,text.length*.051),
   spans:tokens.map((s,k)=>[s,s==='const'?'#ff9bc4':s.startsWith("'")?'#ffdb99':tokens[k+1]==='('?'#91e2f9':/^\d/.test(s)?'#edb3ff':'#f5eafd'])}
})
const regular=compile(score)
const enchanted=compile([
 [0,'tree.releaseParticles()'],
 [.84,'const santa = new Santa({'],
 [1.76,"  color: 'pink',"],
 [2.31,'  gifts: 6'],
 [2.8,'})'],
 [3.06,'stars.form(santa)'],
 [3.78,'santa.wave()'],
 [4.52,'santa.sendGift()'],
 [5.43,'deer.runTo(santa)'],
 [6.31,'santa.pet(deer)'],
 [7.16,'sky.fireworks({'],
 [7.96,"  shape: 'heart',"],
 [8.72,'  name: wish.name'],
 [9.56,'})'],
 [10.1,"sky.glow('rose')"]
])
const restore=compile([[0,'santa.toStardust()'],[.76,'stars.form(tree)']])
export function makeCode(movie){
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 const texture=new CanvasTexture(sheet),rect=new Vector4()
 texture.premultiplyAlpha=true
 texture.generateMipmaps=false
 texture.minFilter=LinearFilter
 let font,lineHeight,rows,unit,last=-1
 function resize(w,h){
   const ratio=w/h,px=w/innerWidth
   const tall=ratio<.82
   const available=tall?w*(ratio>.6?.385:.59):Math.min(w*.265,h*.52)
   font=Math.round(Math.min(available/17.7,Math.max(11*px,h*.0168)))
   font=Math.max(7,font)
   lineHeight=Math.round(font*1.5)
   const left=Math.round(Math.min(w*.035,h*.049))
   const top=Math.round(tall&&!movie?Math.max(68*px,h*.097):h*.058)
   rows=tall?Math.max(3,Math.min(6,Math.floor((h*.274-top)/lineHeight))):ratio<1.2?6:9
   // A viewport change can change the atlas dimensions. Reallocate its GPU storage.
   texture.dispose()
   sheet.width=Math.ceil(font*18)
   sheet.height=(rows+1)*lineHeight
   ctx.font='400 '+font+'px Consolas, "Courier New", monospace'
   ctx.shadowColor='rgba(9, 3, 32, 0.85)'
   ctx.shadowBlur=Math.max(2,font*.19)
   ctx.textBaseline='middle'
   unit=ctx.measureText('0').width
   rect.set(left,top,sheet.width,sheet.height)
   last=-1
 }
 function update(t,magic,back){
   const lines=back?restore:magic?enchanted:regular
   t=back||magic||t
   const frame=(back?2:magic?1:0)+':'+Math.floor(t*30+.001)
   if(frame===last)return
   last=frame
   const i=lines.findLastIndex(l=>t>=l.start)
   if(i<0)return
   ctx.clearRect(0,0,sheet.width,sheet.height)
   const endFade=magic?1:1-smooth(19.52,20,t)
   const advance=smooth(0,.24,t-lines[i].start)
   const offset=Math.max(0,i-rows+advance)
   for(let j=Math.max(0,i-rows);j<=i;j++){
     const l=lines[j],age=t-l.start
     const count=Math.floor(l.text.length*clamp(age/l.duration))
     const y=Math.round((j-offset+.5)*lineHeight)
     if(y<0)continue
     ctx.globalAlpha=endFade*smooth(-.4,.42,y/lineHeight)*(.90-.48*clamp((i-j)/rows))
     let x=font*.26,remaining=count
     for(const [s,color] of l.spans){
       if(!remaining)break
       const shown=s.slice(0,remaining)
       ctx.fillStyle=color
       ctx.fillText(shown,x,y)
       x+=shown.length*unit
       remaining-=shown.length
     }
     if(j===i){
       ctx.globalAlpha=endFade*(.63+.36*Math.cos(t*11))
       ctx.fillStyle='#ffb8d4'
       ctx.fillRect(Math.round(x+1),Math.round(y-font*.55),Math.max(1,Math.round(font*.12)),font)
     }
   }
   texture.needsUpdate=true
 }
 return {texture,rect,resize,update}
}
