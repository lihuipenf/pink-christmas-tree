import * as T from 'three'
import {V,group,mesh,glow,pearl,smooth,sin,cos,PI,tau} from './art.js'

// The second coordinate is the desired on-screen height at the initial viewing angle.
// Keep the foreground just outside the branch tips and leave an opening for each gift.
const front=[
 [ .13,6.10,.51,.105,0],
 [ .49,5.59,.64,.118,1],
 [-.97,4.94,.76,.126,0],
 [ .16,4.80,1.07,.147,2],
 [-.49,4.17,1.32,.154,1],
 [1.42,3.84,1.03,.133,0],
 [ .46,3.70,1.64,.123,4],
 [-1.72,3.04,1.13,.135,1],
 [-.52,3.03,1.86,.159,0],
 [1.51,2.74,1.55,.171,3],
 [-1.10,2.24,2.08,.131,0],
 [ .08,2.04,2.34,.15,1],
 [2.16,1.97,1.29,.13,5],
 [-2.44,1.72,1.10,.161,4],
 [ .96,1.40,2.31,.149,2],
 [-.82,1.15,2.57,.156,1],
 [-2.12,.68,1.99,.144,3],
 [ .22,.59,2.94,.165,0],
 [1.90,.74,2.14,.16,2]
]
const back=[
 [-.19,6.17,.43,.116,0],[.62,5.65,.53,.135,4],
 [-.29,4.98,1.02,.124,1],[.98,4.68,.82,.146,2],
 [-1.29,4.12,.86,.15,0],[.48,4.09,1.38,.137,1],
 [1.41,3.57,1.11,.145,0],[-.79,3.39,1.72,.169,3],
 [-1.82,2.91,1.07,.154,2],[.18,2.72,2.09,.162,5],
 [1.18,2.20,1.92,.16,0],[-.84,2.12,2.15,.15,4],
 [2.38,1.62,1.07,.17,1],[.44,1.27,2.55,.156,0],
 [-1.36,1.16,2.25,.153,3],[1.93,.67,2.12,.173,2],
 [-1.72,.62,2.33,.161,5]
]
const sides=[
 [-.87,5.46,.04,.102,2],[-1.43,4.4,-.13,.13,5],
 [-1.98,3.42,.18,.131,0],[-2.34,2.48,-.14,.156,3],
 [-2.72,1.32,.07,.15,1],[-2.99,.7,-.02,.14,4],
 [.78,5.66,-.12,.111,0],[1.27,4.68,.18,.117,1],
 [1.81,3.31,-.12,.141,4],[2.28,2.37,.19,.166,0],
 [2.59,1.27,-.28,.161,2],[2.99,.81,.11,.162,3]
]
export const ornamentNames=['red','gold','pink','cherries','snow','star']
const fruit=[
 ...front.map(([x,y,z,r,type])=>[x,y+.133*z,z,r,type]),
 ...back.map(([x,y,z,r,type])=>[-x,y+.133*z,-z,r,type]),
 ...sides
]

// Each ornament has its own opacity. A far-side sparkle must dim with its fruit.
export function depthFade(root){
 const materials=new Map()
 root.traverse(o=>{
   if(!o.isMesh)return
   if(!materials.has(o.material)){
     const copy=o.material.clone()
     copy.transparent=true
     materials.set(o.material,copy)
   }
   o.material=materials.get(o.material)
 })
 return n=>{for(const m of materials.values())m.opacity=n}
}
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
 const colors=[pearl(0xdf0427,.105,46),pearl(0xffa015,.11,52),pearl(0xff6fb8,.26,82)]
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
 const ruby=pearl(0xda0036,.13,64),gold=pearl(0xffbc37,.49,58),frost=pearl(0xa1d9ff,.25,96)
 const ball=new T.SphereGeometry(1,18,12)
 const cherryStems=[-1,1].map(s=>new T.TubeGeometry(new T.QuadraticBezierCurve3(V(0,1.34,0),V(.22*s,.85,0),V(.58*s,-.19+.12*s,0)),9,.063,6,false))
 const star=new T.Shape()
 for(let i=0;i<10;i++){
   const a=i*PI/5,r=i%2?.5:1.13
   if(!i)star.moveTo(0,r);else star.lineTo(r*sin(a),r*cos(a))
 }
 star.closePath()
 const pendant=new T.ExtrudeGeometry(star,{depth:.18,bevelSize:.071,bevelThickness:.118,bevelSegments:2})
 const ornaments=fruit.map(([x,y,z,size,type],i)=>{
   const o=group(tree,x,y,z),radius=Math.hypot(x,z)
   const spot=V(x,y,z)
   if(type<=2){
     mesh(o,skin,colors[type])
     mesh(o,stem,bronze)
   }else if(type===3){
     cherryStems.forEach((g,k)=>{
       mesh(o,g,mint)
       mesh(o,ball,ruby,k? .59:-.59,-.34+(k?.14:-.14),.16*k).scale.setScalar(.619)
     })
   }else if(type===4){
     mesh(o,ball,frost)
     mesh(o,ball,gold,0,.976,0).scale.set(.32,.224,.32)
   }else mesh(o,pendant,gold)
   if(type<=3){
     const blade=mesh(o,leaf,mint)
     blade.scale.x=i%2?-1:1
   }
   const fade=depthFade(o)
   const gleam=glow(o,-.37,.36,.75,type===5?2.45:1.42,0xffefbc,0,1)
   const stars=type===4?Array.from({length:5},(_,k)=>glow(o,cos(k*2.5)*.62,sin(k*2.5)*.7,.844,.86,0xf5faff,.5,1)):[]
   return {o,spot,radius,size,type,gleam,fade,stars,kind:ornamentNames[type]}
 })
 function update(state,progress,life,pulse,gifts){
   const {clock,phase,angle}=state
   ornaments.forEach(({o,spot,radius,size,type,gleam,stars,fade},i)=>{
     const p=(spot.y-.22)/6.55
     const orbit=smooth(.17,1.19,phase),dust=smooth(1.02,1.83,phase)
     const amount=life*(1-dust)*smooth(p-.037,p+.057,progress)
     o.visible=amount>.005
     if(!o.visible&&!phase)return
     const a=orbit*(2.08+i%4*.38)
     o.position.copy(spot).applyAxisAngle(axis,a)
     o.position.x*=1+orbit*.96
     o.position.z*=1+orbit*.96
     o.position.y+=.043*cos(i*4.1+clock*(1.4+i%7*.146))+orbit*.62*sin(4*a+i)
     const ax=o.position.x*cos(angle)+o.position.z*sin(angle)
     const az=o.position.z*cos(angle)-o.position.x*sin(angle)
     const depth=az/radius
     let visibility=smooth(-.48,.55,depth)
     let clear=1
     for(const gift of gifts){
       const box=gift.root
       if(!box.visible||box.position.z<-.12)continue
       const dx=ax-box.position.x,dy=o.position.y-box.position.y-.132*(az-box.position.z)-.058
       clear=Math.min(clear,smooth(0,.25,Math.hypot(dx,dy)-.45*box.scale.x))
     }
     visibility=visibility*(1-orbit)+orbit
     const tint=(.055+.945*visibility)*(.13+.87*clear)
     fade(tint*(type===2?.78:type===4?.49:1))
     const flash=Math.exp(-((pulse-p)**2)*82)
     o.rotation.y=-angle+.34*sin(clock*1.1+i)
     o.rotation.z=.18*sin(i*4.3)+(.08+i%3*.049)*sin(clock*(1.7+i%4*.26)+i*1.2)
     o.scale.setScalar(size*amount*(.67+.33*visibility)*(.47+.53*clear)*(1+.13*flash+.11*sin(tau*amount)))
     gleam.material.opacity=tint*amount*(.19+.79*Math.max(0,cos(i*5.73+clock*2.1))**10+.54*flash)
     stars.forEach((star,k)=>star.material.opacity=tint*amount*(.56+.45*sin(clock*3+k*4)))
     o.userData.available=depth>-.08&&clear>.18&&amount>.51&&phase===0
     o.userData.intensity=tint
   })
 }
 const axis=V(0,1,0)
 return {ornaments,update}
}
