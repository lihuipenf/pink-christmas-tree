import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
export const {sin,cos,PI,sqrt,pow,max,min,abs}=Math, tau=2*PI,V=(...a)=>new T.Vector3(...a)
let seed=250012
export const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export const clamp=x=>max(0,min(1,x)),smooth=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}
export const group=(p,x=0,y=0,z=0)=>{let o=new T.Group;p.add(o);o.position.set(x,y,z);return o}
export const pearl=(color,em=0,shine=38)=>new T.MeshPhongMaterial({color,emissive:new T.Color(color).multiplyScalar(em),specular:0xffe4cf,shininess:shine})
export const mesh=(p,g,m,x=0,y=0,z=0)=>{let o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
const round=new T.SphereGeometry(1,24,16)
export function oval(p,m,x,y,z,a,b,c,r=0){let o=mesh(p,round,m,x,y,z);o.scale.set(a,b,c);o.rotation.z=r;return o}
// Rings follow the curve tangent, with an independent radius at each station.
export function form(p,m,stations,segments=16){
 let verts=[],idx=[]
 stations.forEach(([x,y,z,r,d=r],i)=>{
 let a=stations[max(i-1,0)],b=stations[min(i+1,stations.length-1)],theta=Math.atan2(b[1]-a[1],b[0]-a[0])
 for(let j=0;j<segments;j++){
 let q=tau*j/segments
 verts.push(x-r*sin(theta)*cos(q),y+r*cos(theta)*cos(q),z+d*sin(q))
 if(i){let k=(i-1)*segments+j,l=(i-1)*segments+(j+1)%segments
 idx.push(k,l,k+segments,l,l+segments,k+segments)}
 }})
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(idx);g.computeVertexNormals()
 return mesh(p,g,m)
}
const spriteMaps=[0,1].map(star=>{
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d'),im=ctx.createImageData(128,128)
 for(let y=0;y<128;y++)for(let x=0;x<128;x++){
 let a=abs(x-63.5)/64,b=abs(y-63.5)/64,d=sqrt(a*a+b*b)
 let beam=star?max(0,1-pow(a*b*95,.45))*max(0,1-d)**2:0
 im.data.set([255,255,255,255*min(1,Math.exp(-d*d*(star?120:6))*max(0,1-d)+beam)],(x+128*y)*4)
 }
 ctx.putImageData(im,0,0);return new T.CanvasTexture(c)
})
export function glow(p,x,y,z,size,color,opacity=1,cross=0){
 let s=new T.Sprite(new T.SpriteMaterial({color,map:spriteMaps[cross],blending:T.AdditiveBlending,opacity,transparent:true,depthWrite:false,depthTest:false}))
 s.position.set(x,y,z);s.scale.setScalar(size);s.renderOrder=5;p.add(s);return s
}
export function crystal(p){
 let root=group(p),faces=[],colors=[]
 for(let s of [1,-1]) for(let i=0;i<10;i++){
 const pt=j=>{let a=j*PI/5,r=j%2?.205:.432;return [sin(a)*r,cos(a)*r,0]}
 faces.push(0,0,.14*s,...pt(i),...pt(i+1))
 const c=new T.Color(i%2?0xffbf96:0xffefc9);colors.push(1,.98,.89,c.r,c.g,c.b,1,.76,.52)
 }
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(faces,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh(root,g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}))
 glow(root,0,0,0,2.4,0xff8046,.29);glow(root,0,0,0,2.1,0xffcca0,.85,1)
 for(let i=0;i<5;i++)glow(root,.43*sin(i*tau/5),.43*cos(i*tau/5),0,.44,0xffe7b6,.95,1)
 return root
}
export function gift(parent,id){
 let root=group(parent),lid=group(root,0,.21,-.32),top=group(lid,0,0,.32)
 const paper=pearl([0xff83ab,0xffdfcb,0xe85c8b,0xffcbcc,0xff8cbe,0xf2588a][id],.18,72),gold=pearl(0xffb65b,.32,42)
 const box=(p,m,w,h,d,x,y,z)=>mesh(p,new RoundedBoxGeometry(w,h,d,2,.018),m,x,y,z)
 box(root,paper,.7,.51,.64,0,-.04,0);box(root,gold,.62,.014,.56,0,.218,0)
 box(top,paper,.744,.145,.69,0,.03,0)
 for(let [part,w,h,d,y] of [[root,.708,.527,.648,-.04],[top,.754,.153,.701,.033]]){
 box(part,gold,.109,h,d,0,y,0);box(part,gold,w,h,.108,0,y,0)
 }
 for(let s of [-1,1]){
 const path=new T.CatmullRomCurve3([[0,.15,0],[.145,.31,-.03],[.28,.291,.01],[.27,.19,.02],[.07,.15,0],[.16,.125,.18],[.26,.079,.36],[.27,-.076,.38]].map(([x,y,z])=>V(s*x,y,z)))
 const v=[],ix=[]
 for(let i=0;i<=40;i++){
 let u=i/40,c=path.getPoint(u),side=V(s*smooth(.53,.77,u),0,1-smooth(.55,.8,u)).normalize().multiplyScalar(.046)
 v.push(...c.clone().sub(side).toArray(),...c.add(side).toArray())
 if(i){let j=2*i;ix.push(j-2,j-1,j,j-1,j+1,j)}}
 let geom=new T.BufferGeometry;geom.setAttribute('position',new T.Float32BufferAttribute(v,3));geom.setIndex(ix);geom.computeVertexNormals()
 let ribbon=gold.clone();ribbon.side=T.DoubleSide;mesh(top,geom,ribbon)
 }
 oval(top,gold,0,.17,0,.081,.071,.082)
 let light=glow(root,0,.21,.03,1.65,0xffae51,0),spark=glow(top,0,.2,.07,.78,0xffdfa2,1,1)
 return {root,lid,light,spark}
}
