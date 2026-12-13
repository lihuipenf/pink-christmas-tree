import * as T from 'three'
import {tau,rand,sin,cos} from './art.js'

// Each point has its own trajectory, arrival delay and sparkle frequency.
export function fireworks(scene){
 const pos=[],info=[]
 for(let i=0;i<6300;i++){
   const a=rand()*tau,heart=i<4150
   const s=(i<3200?.97+.062*rand():1+rand()**2*.245)
   const radius=.2+rand()**.5*1.24
   const x=heart?s*2.02*sin(a)**3:radius*cos(a)
   const y=heart?s*.124*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)):radius*sin(a)
   pos.push(x,y,(rand()-.5)*.27)
   info.push(rand(),heart?0:1+i%3,rand())
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setAttribute('info',new T.Float32BufferAttribute(info,3))
 const uniforms={age:{value:0},scalePx:{value:0},strength:{value:1}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 info;
 uniform float age,scalePx,strength;
 varying vec3 color;
 void main(){
   float s=info.x,dt=age-.19*info.z;
   vec3 p=position;
   float flash=.48+.52*sin(10.*age+291.*s);
   float glow=0.;
   vec3 tint=mix(vec3(1.,.061,.25),vec3(1.,.56,.36),pow(s,3.));
   if(info.y<.5){
     float k=1.-pow(1.-clamp(dt/.78,0.,1.),3.);
     p*=k*(1.+.026*sin(age*4.));
     p.y-=1.7*(1.-k);
     glow=smoothstep(0.,.26,dt)*(.19+flash*.8);
   }else{
     float a=mod(dt-.55*info.y,2.6);
     vec3 center=info.y<1.5?vec3(-1.91,1.6,-.25):(info.y<2.5?vec3(1.98,.97,-.1):vec3(1.56,-1.44,-.4));
     p=p*(1.-exp(-a*3.4))+center;
     p.y-=.61*a*a;
     glow=step(.55*info.y,dt)*(1.-smoothstep(.1,1.55,a))*(.37+.62*flash);
     if(info.y==1.)tint=vec3(1.,.54,.16);
   }
   color=tint*glow*strength;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   gl_PointSize=max(1.3,scalePx*(.018+.053*s*s));
 }`,
 fragmentShader:`varying vec3 color;
 void main(){vec2 p=2.*gl_PointCoord-1.;gl_FragColor=vec4(color*exp(-5.*dot(p,p)),1.);}`})
 const show=new T.Points(geo,mat)
 scene.add(show);show.frustumCulled=false;show.renderOrder=2
 return (time,x,y,k,density,value)=>{
   show.visible=value>.001
   if(!show.visible)return
   show.position.set(x,y,1);show.scale.setScalar(k)
   uniforms.age.value=time;uniforms.scalePx.value=density*k;uniforms.strength.value=value
 }
}
