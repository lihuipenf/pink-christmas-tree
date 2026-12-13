import * as T from 'three'
import {V,rand} from './art.js'

// Transfer the orbiting ornaments into the same joint coordinates as the tree.
export function makeTrails(tree,ornaments,needles){
 const count=ornaments.length*54,geo=new T.BufferGeometry()
 const origin=new Float32Array(count*3),goal=new Float32Array(count*4)
 const tint=new Float32Array(count*3),seed=new Float32Array(count)
 const palette=[0xff3158,0xffbd46,0xff77c9,0xff3568,0xbcf5ff,0xffe588].map(c=>new T.Color(c))
 for(let j=0;j<count;j++){
   const item=ornaments[j%ornaments.length]
   palette[item.type].toArray(tint,j*3)
   seed[j]=rand()
 }
 geo.setAttribute('position',new T.BufferAttribute(origin,3))
 geo.setAttribute('target',new T.BufferAttribute(goal,4))
 geo.setAttribute('seed',new T.BufferAttribute(seed,1))
 geo.setAttribute('tint',new T.BufferAttribute(tint,3))
 const u={bones:needles.material.uniforms.bones,phase:{value:0},density:{value:0}}
 const mat=new T.ShaderMaterial({uniforms:u,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`attribute vec4 target;
 attribute float seed;attribute vec3 tint;
 uniform mat4 bones[7];uniform float phase,density;
 varying vec3 color;
 void main(){
   vec3 end=(bones[int(target.w)]*vec4(target.xyz,1.)).xyz;
   float fly=smoothstep(.95+seed*.68,2.53+seed*.63,phase);
   float swirl=(seed-.5)*min(phase,1.4)*.28+2.3*fly;
   mat2 rot=mat2(cos(swirl),-sin(swirl),sin(swirl),cos(swirl));
   vec3 p=position;
   p.xz=rot*p.xz;
   p.y+=sin(seed*106.)*min(phase,1.)*.29;
   p=mix(p,end,fly);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   gl_PointSize=max(1.,density*(.024+seed*.027));
   color=tint*smoothstep(.42,1.32,phase)*(1.-smoothstep(2.55,3.35,phase));
 }`,fragmentShader:`varying vec3 color;
 void main(){vec2 uv=gl_PointCoord*2.-1.;gl_FragColor=vec4(color*exp(-6.*dot(uv,uv)),1.);}`})
 const cloud=new T.Points(geo,mat);tree.add(cloud);cloud.frustumCulled=false;cloud.renderOrder=3
 let initialized=false
 return (phase,density)=>{
   cloud.visible=phase>.42&&phase<3.35
   if(!cloud.visible)return
   if(!initialized){
     const src=needles.geometry.attributes.goal
     for(let j=0;j<count;j++) {
       const start=4*((j*379)%src.count)
       goal.set(src.array.subarray(start,start+4),j*4)
     }
     geo.attributes.target.needsUpdate=true
     initialized=true
   }
   for(let j=0;j<count;j++)ornaments[j%ornaments.length].o.position.toArray(origin,3*j)
   geo.attributes.position.needsUpdate=true
   u.phase.value=phase;u.density.value=density
 }
}

// The effect is anchored to the picked fruit in world space even after the tree turns.
export function makeSurprise(scene){
 const geo=new T.BufferGeometry()
 const list=Array.from({length:1950},()=>[rand(),rand(),rand()]).flat()
 geo.setAttribute('position',new T.Float32BufferAttribute(list,3))
 const u={density:{value:0},kind:{value:0},age:{value:0},origin:{value:V()},viewport:{value:new T.Vector3()}}
 const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
 vertexShader:`uniform float density,age; uniform int kind; uniform vec3 origin,viewport;
 varying vec3 col; varying float spin; varying float petal;
 void main(){
   float a=position.x*6.283185, r=position.y, s=position.z;
   vec3 p=origin;
   float t=max(0.,age-.34*s),k=1.-exp(-4.2*t);
   float size=.066,brightness=smoothstep(0.,.18,t)*(1.-smoothstep(1.14,2.82,t));
   col=vec3(1.,.065,.27);spin=a+t*3.;petal=0.;
   if(kind==0||kind==3){
     float x=sin(a);
     vec2 heart=vec2(x*x*x,.8125*cos(a)-.3125*cos(2.*a)-.125*cos(3.*a)-.0625*cos(4.*a));
     float side=s>.5?1.:-1.;
     if(kind==3){heart*=.66;heart.x+=.64*side;heart.y+=.24*side;}
     float radius=.89+r*.19+max(0.,t-1.13)*.94*s;
     p.xy+=k*(radius*heart+vec2(0.,.28+.5*t));
     size=.035+.031*s;
     col=mix(col,vec3(1.,.41,.6),r);
   }else if(kind==1){
     p.xy+=vec2(cos(a),sin(a))*(.43+1.94*r)*k;
     p.y+=1.56*t-1.12*t*t;
     col=vec3(1.,.47+s*.4,.094);
     size=.065*(.67+.56*cos(18.*t+42.*s));
   }else if(kind==2){
     float dist=(1.18+2.91*r)*k;
     p.xy+=vec2(cos(a)*dist+.44*sin(2.6*t+a),sin(a)*dist*.54+2.24*t-1.19*t*t);
     petal=1.;size=(.14+.095*r)*(.36+.64*abs(sin(t*3.4+a)));
     col=vec3(1.,.173,.457);
     if(s>.141)brightness=0.;
   }else if(kind==4){
     p.xy=vec2((position.x-.5)*viewport.x+.42*sin(t*2.+a+r*16.),mod(r*viewport.y-t*(2.4+s*3.),viewport.y)-viewport.z);
     size=.028+s*s*.127;
     col=vec3(.77,.86,1.)*.87;
   }else{
     float i=floor(s*24.);
     float q=fract(s*24.);
     float dt=age-.072*i;
     p.xy=vec2((fract(i*.618)+.12)*viewport.x,viewport.y-viewport.z)-vec2(12.,7.4)*(dt-.22*q);
     size=.068*(1.-.53*q);col=mix(vec3(1.,.58,.26),vec3(.87,.7,1.),mod(i,2.));
     brightness=step(0.,dt)*(1.-q)*(1.-smoothstep(.76,1.42,dt));
   }
   col*=brightness;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   gl_PointSize=max(1.3,size*density);
   if(brightness<.001)gl_Position=vec4(2.,2.,2.,1.);
 }`,fragmentShader:`varying vec3 col; varying float spin; varying float petal;
 void main(){
   vec2 v=gl_PointCoord*2.-1.;
   float intensity=exp(-5.*dot(v,v));
   if(petal>.5){
     v=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*v;
     v.x*=1.8; v.y+=.21*abs(v.x);
     intensity=.77*(1.-smoothstep(.69,.94,length(v)));
   }
   gl_FragColor=vec4(col*intensity,1.);
 }`})
 const event=new T.Points(geo,mat)
 event.frustumCulled=false;event.renderOrder=6;scene.add(event)
 return (state,mirror)=>{
   const fx=state.surprise
   event.visible=!mirror&&!!fx&&fx.age<3.3&&!state.magic
   if(!event.visible)return
   u.kind.value=fx.type;u.age.value=fx.age;u.density.value=state.density
   u.origin.value.copy(fx.position)
   u.viewport.value.set(state.width,state.height,state.base*state.height)
 }
}
