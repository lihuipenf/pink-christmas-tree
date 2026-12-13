import * as T from 'three'
import {V} from './art.js'

// Sample triangles by their actual surface area, including non-uniform mesh scales.
// Positions stay in the local space of the nearest joint for the entire animation.
export function bindParticles(needles,joints){
 const geo=needles.geometry,n=geo.attributes.position.count
 const dest=new Float32Array(n*4),pigment=new Float32Array(n*3)
 const poses=joints.map(()=>new T.Matrix4()),inverse=new T.Matrix4()
 const {material}=needles
 Object.assign(material.uniforms,{bones:{value:poses},phase:{value:0}})
 geo.setAttribute('goal',new T.BufferAttribute(dest,4))
 geo.setAttribute('dye',new T.BufferAttribute(pigment,3))
 let built=false
 function sample(){
   let seed=25
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   let area=0
   const parts=[],a=V(),b=V(),c=V(),ab=V(),ac=V()
   joints[0].updateWorldMatrix(true,true)
   joints[0].traverse(obj=>{
     if(!obj.isMesh)return
     let bone=obj
     while(!joints.includes(bone))bone=bone.parent
     const joint=joints.indexOf(bone),mat=bone.matrixWorld.clone().invert().multiply(obj.matrixWorld)
     const g=obj.geometry,attr=g.attributes.position,idx=g.index
     const verts=new T.Float32BufferAttribute(new Float32Array(attr.count*3),3)
     for(let i=0;i<attr.count;i++){
       a.fromBufferAttribute(attr,i).applyMatrix4(mat)
       verts.setXYZ(i,a.x,a.y,a.z)
     }
     const color=obj.material.color,triangles=new Float64Array((idx?idx.count:attr.count)/3)
     for(let i=0;i<triangles.length;i++){
       const k=i*3
       a.fromBufferAttribute(verts,idx?idx.getX(k):k)
       b.fromBufferAttribute(verts,idx?idx.getX(k+1):k+1)
       c.fromBufferAttribute(verts,idx?idx.getX(k+2):k+2)
       area+=ab.subVectors(b,a).cross(ac.subVectors(c,a)).length()
       triangles[i]=area
     }
     parts.push({joint,color,triangles,verts,idx,area})
   })
   for(let j=0;j<n;j++){
     let sampleAt=area*rnd(),lo=0,hi=parts.length-1
     while(lo<hi){let mid=(lo+hi)>>1;if(parts[mid].area<sampleAt)lo=mid+1;else hi=mid}
     const {joint,color,triangles,verts,idx}=parts[lo]
     lo=0;hi=triangles.length-1
     while(lo<hi){let mid=(lo+hi)>>1;if(triangles[mid]<sampleAt)lo=mid+1;else hi=mid}
     const k=3*lo
     a.fromBufferAttribute(verts,idx?idx.getX(k):k)
     b.fromBufferAttribute(verts,idx?idx.getX(k+1):k+1)
     c.fromBufferAttribute(verts,idx?idx.getX(k+2):k+2)
     const u=Math.sqrt(rnd()),v=rnd()
     a.multiplyScalar(1-u).addScaledVector(b,u*(1-v)).addScaledVector(c,u*v)
     const fuzz=.044*rnd()**2
     dest[4*j]=a.x+fuzz*(rnd()-.5)
     dest[4*j+1]=a.y+fuzz*(rnd()-.5)
     dest[4*j+2]=a.z+fuzz
     dest[4*j+3]=joint
     color.toArray(pigment,3*j)
   }
   geo.attributes.goal.needsUpdate=geo.attributes.dye.needsUpdate=true
   built=true
 }
 return (phase,rotation)=>{
   material.uniforms.phase.value=phase
   if(!built)sample()
   joints[0].updateWorldMatrix(true,true)
   inverse.makeRotationY(-rotation).multiply(joints[0].parent.matrixWorld.clone().invert())
   joints.forEach((joint,i)=>poses[i].multiplyMatrices(inverse,joint.matrixWorld))
 }
}

export const transformGLSL=`
 float d=dispersion;
 float a=seed*900.+clock*.24;
 vec3 baseTint=tint;
 if(d>0.){
   float orbit=fract(seed*139.+data.y*.45);
   float radius=.42+6.51*orbit;
   float arm=floor(fract(seed*716.)*3.)*2.0943951;
   float swirl=arm+orbit*8.6+phase*1.34+2.5*d+sin(a)*.23+data.y*.6;
   float height=sin(seed*113.+data.y*3.)*(1.2-orbit)*1.38;
   if(seed>.91) height+=sin(a)*1.82;
   vec3 galaxy=vec3(cos(swirl)*radius,3.4+height+sin(swirl)*radius*.37+cos(swirl)*radius*.21,sin(swirl)*radius);
   vec3 dest=(bones[int(goal.w)]*vec4(goal.xyz,1.)).xyz;
   float arrival=smoothstep(.99+seed*.65,2.32+seed*.67,phase);
   p=mix(mix(p,galaxy,d),dest,arrival);
   float solid=smoothstep(2.51,3.47,phase);
   float sparkle=smoothstep(.975,1.,twinkle);
   baseTint=mix(tint,dye+.06,arrival);
   baseTint=mix(baseTint,vec3(1.,.57,.28),sparkle*arrival*.6);
   float intensity=mix(.47,.048+.53*sparkle,solid);
   light*=mix(1.,intensity,arrival);
   scale*=mix(1.+.25*d,1.12+.53*sparkle,arrival);
 }
 light*=grow*(.23+twinkle*.79+1.4*exp(-abs(pulse-data.y)*40.));
 scale*=.86+.38*twinkle;
`

