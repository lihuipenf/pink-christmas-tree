import * as T from 'three'
import {V,tau,PI,sin,cos,sqrt,max,min,rand,group,crystal,glow,gift,smooth,clamp} from './art.js'
import {makeSanta,throwAge} from './santa.js'
import {transformGLSL} from './stardust.js'
import {fireworks} from './fireworks.js'
import {fawn} from './deer.js'
import {makeTrails,makeSurprise} from './ornament-magic.js'
import {makeApples,depthFade} from './apples.js'
const H=6.55,turns=7.24
function helix(t){
 let q=t*tau*turns+.38,r=3.26*(1-t)**.86+.045
 return V(r*cos(q),.43+H*t,r*sin(q))
}
// All particle clouds share the same projection scale and a soft diffraction kernel.
function points(root,list,mode){
 let geo=new T.BufferGeometry
 for(let [key,n] of [['position',0],['tint',3],['data',6]]){
 let a=new Float32Array(list.length*3)
 list.forEach((v,i)=>a.set(v.slice(n,n+3),i*3))
 geo.setAttribute(key,new T.BufferAttribute(a,3))
 }
 let u={clock:{value:0},progress:{value:0},dispersion:{value:0},strength:{value:1},density:{value:100},pulse:{value:0}}
 let mat=new T.ShaderMaterial({uniforms:u,defines:{MODE:mode},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 vertexShader:`attribute vec3 tint,data;
 uniform float clock,progress,dispersion,strength,density,pulse;
 #if MODE==0
 attribute vec4 goal;
 attribute vec3 dye;
 uniform mat4 bones[7];
 uniform float phase;
 #endif
 varying vec3 shade;
 varying float flare;
 void main(){
 vec3 p=position;
 float seed=data.z;
 float twinkle=.56+.44*sin(seed*420.+clock*(1.9+seed*2.2));
 float light=strength,scale=1.;
 flare=step(.965,seed);
 #if MODE==0
 float grow=smoothstep(-.085,0.,progress-data.y);
 p.xz*=.5+.5*grow;
 p.y-=.38*(1.-grow);
 p.y+=.025*sin(clock*2.+seed*41.+p.x);
 ${transformGLSL}
 #elif MODE==1
 float grow=smoothstep(-.007,.001,progress-data.y);
 light*=grow*(.55+twinkle*.56)*(1.-dispersion);
 p.y+=.018*sin(clock*2.+p.x);
 #elif MODE==2
 p.y=mod(p.y-clock*data.y,16.)-4.;
 p.x+=.42*sin(clock*.8+seed*55.);
 light*=.46+.46*twinkle;
 #elif MODE==3
 p.y+=.12*sin(3.*clock+seed*19.);
 light*=.12+twinkle*.8;
 #elif MODE==4
 float t=progress;
 p=position*t+vec3(0.,3.4*t-4.4*t*t,0.);
 light*=1.-smoothstep(.22,1.,t);
 #elif MODE==5
 float u=progress;
 p=position*(1.-pow(1.-min(1.,u*2.5),3.));
 p.y+=1.7*u;
 light*=1.-smoothstep(.68,1.,u);
 #elif MODE==7
 float a=progress;
 vec3 origin=vec3(0.,-2.4,0.);
 p=mix(origin,p,1.-pow(1.-min(1.,a*2.5),3.));
 p.y+=.68*sin(min(1.,a*2.5)*3.14159);
 p+=vec3(cos(seed*127.),sin(seed*148.),sin(seed*38.))*4.*smoothstep(.74,1.,a);
 light*=1.-smoothstep(.71,1.,a);
 #elif MODE==6
 p+=vec3(-8.,-5.5,0.)*progress;
 light*=sin(progress*3.14159);
 #endif
 #if MODE==0
 shade=baseTint*light;
 #else
 shade=tint*light;
 #endif
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=max(1.,data.x*density*scale*(1.+flare*2.6));
 if(light<.001)gl_Position=vec4(2.,2.,2.,1.);
 }`,
 fragmentShader:`varying vec3 shade; varying float flare;
 void main(){
 vec2 uv=abs(gl_PointCoord*2.-1.);
 float d=length(uv); if(d>1.) discard;
 float k=exp(-d*d*mix(5.,62.,flare));
 k+=flare*max(0.,1.-sqrt(uv.x*uv.y*140.))*(1.-d);
 gl_FragColor=vec4(shade*k,1.);
 }`})
 let o=new T.Points(geo,mat);o.frustumCulled=false;o.renderOrder=1;root.add(o)
 const update=(clock,density,progress,strength=1,dispersion=0,pulse=-1)=>{
 Object.entries({clock,density,progress,strength,dispersion,pulse}).forEach(([k,v])=>u[k].value=v)
 }
 update.material=mat
 update.geometry=geo
 return update
}
export function makeScene(scene){
 const world=group(scene),tree=group(world),light=crystal(world),deer=fawn(scene)
 const apples=makeApples(tree)
 let leaves=[],lace=[],snow=[],stars=[],burst=[]
 const pink=[[1,.126,.34],[1,.27,.46],[1,.44,.52],[1,.66,.59],[.73,.055,.22]]
 const jitter=()=>(rand()+rand()+rand()-1.5)
 // Drooping boughs split into sprays. The slightly upturned tips delineate the tiers.
 for(let layer=0;layer<15;layer++){
 let u=layer/15,y=.46+u*6.27,n=30-layer,r0=2.89*(1-u)**.86
 for(let j=0;j<n;j++){
 let a=tau*(j+rand()*.54)/n+layer*1.392,r=r0*(.85+.26*rand()),h=(.88-.53*u)*(.67+rand()*.5),base=y+jitter()*.21
 for(let k=0;k<33;k++){
 let f=k/33,angle=a+.14*sin(f*3)
 for(let m=0;m<6;m++){
 let w=rand()*(1-f*.7),l=r*f+.34*w,side=(m%2?1:-1)*w*.33+.05*jitter()
 let py=base+h*(1-f)**2+.2*f**6+.23*w+.037*jitter()
 let tone=pink[rand()<.55?0:Math.floor(rand()*5)],val=(.092+.92*f**2)*(.48+rand()*.55)
 if(rand()<.038){tone=[1,.7,.4];val=1.1}
 leaves.push([l*cos(angle)-side*sin(angle),py,l*sin(angle)+side*cos(angle),...tone.map(c=>val*c),.015+.034*rand()**2,clamp((py-.3)/H+.05*rand()),rand()])
 }} }}
 for(let n=0;n<18400;n++){
 let t=rand(),p=helix(t),w=n<8500?.012:.025+.14*rand()**3
 lace.push([p.x+w*jitter(),p.y+w*jitter(),p.z+w*jitter(),1,.18+.32*rand(),.42,.015+rand()*.024,t,rand()])
 }
 for(let i=0;i<1540;i++)snow.push([rand()*32-16,rand()*16,rand()*14-7,.78,.75,1,.022+.086*rand()**4,.27+.56*rand(),rand()])
 for(let i=0;i<1000;i++){
 let a=rand()*tau,r=rand()**.5*3.43
 stars.push([r*cos(a),rand()**4*.34+.02,r*sin(a),1,.29,.47,rand()*.045,.1,rand()])
 burst.push([jitter()*2.66,rand()*2.8,jitter()*2,1,.23+rand()*.6,.25,.025+rand()*.04,rand(),rand()])
 }
 const needles=points(tree,leaves,0),thread=points(tree,lace,1),flakes=points(scene,snow,2),foot=points(world,stars,3)
 let hearts=[],comets=[]
 for(let i=0;i<1600;i++){
 let a=rand()*tau,r=.061+rand()*.012
 hearts.push([16*r*sin(a)**3,r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),.5*jitter(),1,.075,.31,.034+rand()*.042,0,rand()])
 }
 for(let i=0;i<19;i++){
 let x=rand()*14-4,y=rand()*4+4
 for(let j=0;j<64;j++){
 let d=j/64
 comets.push([x+d*1.85,y+d*1.28,0,1-d,.64*(1-d),1-d,.069*(1-d),0,rand()])
 }}
 let fx=group(world),heart=points(fx,hearts,5),shower=points(fx,comets,6)
 const gifts=Array.from({length:12},(_,i)=>{
   const box=gift(world,i%6)
   box.fade=depthFade(box.root)
   return box
 })
 const sparks=group(world),pop=points(sparks,burst,4)
 let glows=Array.from({length:32},(_,i)=>{
 let u=i/32,p=helix(u);return glow(tree,p.x,p.y,p.z,1.48-u*.65,0xff3d77,.17)
 })
 let pool=glow(world,0,.03,0,8.6,0xff446b,.21);pool.scale.y=1.5
 let rings=[]
 for(let i=0;i<6;i++){
 let ring=new T.Mesh(new T.RingGeometry(.989,1,160),new T.MeshBasicMaterial({transparent:true,color:0xffbca7,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}))
 ring.rotation.x=-Math.PI/2;scene.add(ring);rings.push(ring)
 }
 const slots=[[-.46,5.43,.83],[.94,4.55,.96],[-1.16,3.66,1.41],[.52,2.96,1.98],[-1.74,1.7,1.76],[1.71,1.49,1.64],
   [-.29,5.48,-.82],[.92,4.72,-.94],[-1.16,4.12,-1.18],
   [.32,3.01,-1.91],[1.68,1.95,-1.72],[-1.55,1.74,-1.96]]
 const names=group(scene),signature=points(names,Array.from({length:16000},()=>[0,0,0,1,.71,.39,.042,0,rand()]),7)
 const santa=makeSanta(world,needles),skyShow=fireworks(scene)
 const flare=glow(world,0,7.15,0,4.3,0xffcc83,0,1)
 const trails=makeTrails(tree,apples.ornaments,needles),surprise=makeSurprise(scene)
 let lastName
 function drawName(name){
 if(lastName===name)return
 lastName=name
 const tile=document.createElement('canvas')
 tile.width=960;tile.height=108
 const ctx=tile.getContext('2d')
 ctx.font='bold 80px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.fillText(name,480,56,928)
 const data=ctx.getImageData(0,0,960,108).data
 let step=min(.012,5.25/min(928,ctx.measureText(name).width))
 const geo=signature.geometry,position=geo.attributes.position
 let n=0
 for(let y=0;y<108;y+=2)for(let x=0;x<960;x+=2){
 if(data[(960*y+x)*4+3]>115){
 position.setXYZ(n++,(x-480)*step,(54-y)*step,rand()*.067)
 }}
 geo.setDrawRange(0,n)
 position.needsUpdate=true
 }
 function draw(state,mirror){
 let {t,clock,angle,density,width,x0,spread,active,age}=state
 const {magic=0,phase=0,back=0}=state
 const vanish=smooth(0,.35,back)
 const join=smooth(1.26,3.60,phase)
 let life=1-smooth(18.05,19.92,t),prog=(t-1.46)/4.45,pulse=(t-10.2)/1.6
 let a=angle
 tree.rotation.y=a;world.position.x=x0;world.scale.setScalar(1-.82*(1-life))
 let strength=life*(1-spread)
 santa.pose(magic,phase,a)
 const flash=Math.exp(-((phase-.25)**2)*41)*smooth(0,.12,phase)
 flare.material.opacity=flash*1.38
 flare.position.y=7.22
 const floorGlow=life*(1-.55*spread+.55*join)
 surprise(state,mirror)
 needles(clock,density,prog,life,spread,pulse)
 thread(clock,density,prog,strength)
 flakes(clock,density,0,mirror?0:.73)
 foot(clock,density,0,smooth(0,1.9,t)*floorGlow)
 glows.forEach((o,i)=>o.material.opacity=(.061+.019*sin(i+clock*3))*strength*smooth(i/32,i/32+.02,prog))
 pool.material.opacity=.24*floorGlow*smooth(.3,2.1,t)
 let top=smooth(5.74,6.28,t)
 let q=helix(clamp(prog)).applyAxisAngle(V(0,1,0),a)
 if(t<1.46){let s=smooth(0,1.46,t),b=.38-a+tau*(s-1);q.set(3.305*s*cos(b),.21+.22*s+.21*sin(s*3.14),3.305*s*sin(b))}
 q.y+=top*(.27+.043*sin(clock*2))
 q.lerp(V(0,.21/world.scale.x,0),1-life)
 light.position.copy(q);light.scale.setScalar((.32+.68*top*life)/world.scale.x*(1-spread)*(1+.55*flash+.085*sin(clock*4)+.28*Math.exp(-((t-6)**2)*32)))
 light.rotation.y=sin(clock*1.65)*.54;light.rotation.z=(1-top)*clock*2
 deer.update(t,clock,x0,width,life,magic,join)
 const fireworksAge=magic-7.52
 const skyScale=min(1,(width-6.2)/5.85)
 const skyX=min(3.55,width/2-2.64*skyScale),skyY=5.38
 const showHeart=fireworksAge>0&&phase>2.55&&!mirror
 skyShow(fireworksAge,skyX,skyY,skyScale,density,showHeart?1-vanish:0)
 names.visible=(active===5||active===11||showHeart)&&!mirror
 if(names.visible){
 drawName(state.name||'圣诞快乐')
 if(showHeart){
   names.position.set(skyX,skyY+.12,2)
   names.scale.setScalar(skyScale*.58)
   signature(clock,density,clamp((fireworksAge-.32)*.65)*.68,1.18*(1-vanish)*smooth(.28,.55,fireworksAge))
 }else{
   names.scale.setScalar(1)
   names.position.set(min(3.6,width*.5-2.85),4.48,3)
   signature(clock,density,clamp(age/2),1.45)
 }
 }
 let action=mirror?11.07:11.57
 const messenger=state.messenger??5
 for(let i=0;i<gifts.length;i++){
 let {root,lid,light:shine,spark}=gifts[i],[x,y,z]=slots[i]
 const toDeer=i===messenger?smooth(8,10.28,t)*(1-smooth(16.5,17.98,t)):0
 let open=i===messenger?smooth(action,action+.62,t)*(1-smooth(15.55,16.4,t)):0
 if(i===active)open=max(open,smooth(0,.46,age)*(1-smooth(1.5,2,age)))
 const fly=smooth(.33+.092*i,2.39+.084*i,phase)
 let v=smooth(y/H-.109,y/H+.018,prog)*life
 open*=1-smooth(0,.42,phase)
 root.position.set(x,y+.064*sin(clock*1.8+i*5),z).applyAxisAngle(V(0,1,0),a)
 root.position.lerp(V(2.785,1.45,1.17),toDeer)
 root.rotation.set(.09+.075*sin(i+clock),.4*cos(i*7+clock*.76)+.48*sin(a)*(1-toDeer),.127*sin(clock+i*2)-.055)
 const depth=root.position.z/Math.hypot(x,z)
 const facing=i===active?1:smooth(-.26,.59,depth)
 let visibility=facing+(1-facing)*smooth(0,.45,fly)
 if(fly>0){
   root.position.lerp(V(-2.23,2.22,.5),fly)
   root.position.y+=sin(fly*PI)*(1.21+.09*i)
   root.position.x+=sin(fly*PI)*(i%2?.93:-.82)
   root.position.z+=sin(fly*PI)*1.48
   root.rotation.y+=fly*tau
   root.rotation.z-=sin(fly*PI)*.62
   v*=(1-smooth(.87,1,fly))*(1-.36*fly)
 }
 // A parcel follows the mitten out of the sack, then arcs towards the lens.
 const toss=throwAge(magic)
 if(i===0&&toss>=0&&toss<1.55&&phase>2.54){
   const raise=smooth(0,.42,toss),arc=clamp((toss-.42)/1.11)
   root.position.set(-2.21-.47*raise-.33*sin(PI*arc)+.77*arc*arc,2.36+1.28*raise+2.51*sin(PI*arc)-3.97*arc*arc,.5+.82*raise+arc*7.6)
   root.rotation.set(.04+.93*arc,.27+arc*3.55,-.23+arc*1.18)
   visibility=1
   v=smooth(0,.22,toss)*(.97+3.92*arc**2)*(1-smooth(.82,1,arc))*(1-vanish)
 }
 v*=.42+.58*visibility
 gifts[i].fade(.032+.968*visibility)
 root.userData.available=depth>-.02&&phase===0
 root.scale.setScalar(v*(.77+.032*(i%6)+.15*toDeer+.045*open))
 lid.rotation.x=-1.68*open;shine.material.opacity=visibility*v*(open*.84+.56*Math.exp(-((pulse-y/H)**2)*85))
 spark.material.opacity=visibility*v*(.64+.36*sin(i+clock*3))
 root.visible=v>.01
 }
 apples.update(state,prog,life,pulse,gifts)
 trails(phase,density)
 sparks.position.copy(gifts[active>=0?active:messenger].root.position)
 let dt=active>=0?age:t-action
 pop(clock,density,clamp(dt/2),dt>=0&&dt<2?strength:0)
 fx.position.copy(sparks.position)
 heart(clock,density,clamp(age/1.8),(active===3||active===8)?.87:0)
 shower(clock,density,clamp(age/1.7),(active===2||active===9)?.85:0)
 rings.forEach((r,i)=>{
 let isDeer=i>=3,f=(clock*.47+i/3)%1,size=isDeer?.28+f*1.4:1.38+f*2.64
 r.position.set(isDeer?deer.root.position.x-.23:x0,.012,isDeer?1.17:0)
 r.scale.setScalar(size);r.material.opacity=(1-f)*.46*floorGlow*(isDeer?max(join,smooth(6,9,t)):smooth(0,1.6,t))
 })
 }
 return {draw,gifts,tree,deer,ornaments:apples.ornaments}
}

