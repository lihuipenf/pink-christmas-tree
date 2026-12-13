import * as T from 'three'
import {group,mesh,glow,pearl,smooth,sin,cos,PI} from './art.js'

// The second coordinate is the desired on-screen height at the initial viewing angle.
// Keep the foreground just outside the branch tips and leave an opening for each gift.
const fruit=[
 [ .13,6.10,.51,.105,0],
 [ .49,5.59,.64,.118,1],
 [-.97,4.94,.76,.126,0],
 [ .16,4.80,1.07,.147,0],
 [-.49,4.17,1.32,.154,1],
 [1.42,3.84,1.03,.133,0],
 [ .46,3.70,1.64,.123,1],
 [-1.72,3.04,1.13,.135,1],
 [-.52,3.03,1.86,.159,0],
 [1.51,2.74,1.55,.171,0],
 [-1.10,2.24,2.08,.131,0],
 [ .08,2.04,2.34,.15,1],
 [2.16,1.97,1.29,.13,1],
 [-2.44,1.72,1.10,.161,0],
 [ .96,1.40,2.31,.149,0],
 [-.82,1.15,2.57,.156,1],
 [-2.12,.68,1.99,.144,1],
 [ .22,.59,2.94,.165,0],
 [1.90,.74,2.14,.16,1]
]
export function makeApples(tree){
 const profile=[[0,-.76],[.24,-.84],[.49,-.86],[.70,-.73],[.89,-.36],[1,.06],[.96,.45],[.84,.68],[.66,.82],[.45,.85],[.29,.8],[.13,.68],[0,.62]]
 const skin=new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),32)
 const pos=skin.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
   const lobe=Math.cos(5*Math.atan2(x,z)),scale=1+.019*lobe
   pos.setXYZ(i,x*scale,y*(1+.035*lobe*Math.hypot(x,z)),z*scale)
 }
 skin.computeVertexNormals()
 const colors=[pearl(0xdf0427,.105,46),pearl(0xffa015,.11,52)]
 const stem=new T.TubeGeometry(new T.QuadraticBezierCurve3(
  new T.Vector3(0,.52,0),new T.Vector3(-.19,1.02,0),new T.Vector3(.13,1.42,0)
 ),7,.07,7,false)
 const bronze=pearl(0x99411c,.17),mint=pearl(0x279972,.14)
 mint.side=T.DoubleSide
 const leaf=new T.BufferGeometry(),v=[],index=[]
 for(let i=0;i<=12;i++){
   const t=i/12,w=.28*sin(t*PI),y=1.04+.43*t+.18*sin(t*PI)
   v.push(.92*t,y-w,-.46*w,.92*t,y,w*.15,.92*t,y+w,-.68*w)
   if(i)for(let k=i*3-3;k<i*3-1;k++)index.push(k,k+3,k+1,k+1,k+3,k+4)
 }
 leaf.setAttribute('position',new T.Float32BufferAttribute(v,3));leaf.setIndex(index);leaf.computeVertexNormals()
 const ornaments=fruit.map(([x,y,z,size,color],i)=>{
   const o=group(tree,x,y+.133*z,z)
   mesh(o,skin,colors[color])
   mesh(o,stem,bronze)
   const blade=mesh(o,leaf,mint)
   blade.scale.x=i%2?-1:1
   const gleam=glow(o,-.44,.48,.76,1.25,0xffefb2,0,1)
   return {o,y,z,size,gleam}
 })
 return function update(clock,progress,strength,pulse){
   ornaments.forEach(({o,y,z,size,gleam},i)=>{
     let p=(y+.133*z-.22)/6.55
     let amount=strength*smooth(p-.025,p+.086,progress)
     o.visible=amount>.008
     if(!o.visible)return
     const flash=Math.exp(-((pulse-p)**2)*82)
     o.rotation.z=.22*sin(i*4.3)+.09*sin(clock*2.3+i*1.2)
     o.position.y=y+.133*z+.03*cos(i*4.1+clock*1.84)
     o.scale.setScalar(size*amount*(1+.13*flash+.11*sin(2*PI*amount)))
     gleam.material.opacity=amount*(.16+.71*Math.max(0,cos(i*5.73+clock*2.1))**10+.54*flash)
   })
 }
}
