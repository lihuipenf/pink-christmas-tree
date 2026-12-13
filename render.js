import * as T from 'three'
import {makeCode} from './snowcode.js'
import {makeScene} from './forest.js'
import {smooth,max,min,clamp} from './art.js'
export async function setup(canvas,lake,movie){
 const renderer=new T.WebGLRenderer({canvas,preserveDrawingBuffer:movie,antialias:false,alpha:false,powerPreference:'high-performance'})
 const scene=new T.Scene,cam=new T.OrthographicCamera
 const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
 const target=new T.WebGLRenderTarget(2,2,{type,samples:movie?4:2}),reflection=new T.WebGLRenderTarget(2,2,{type})
 scene.add(new T.HemisphereLight(0xfff4ff,0xff7d9f,1.42))
 for(let [x,y,z,c,k] of [[-5,8,3,0xfff1dc,1.77],[3,5,-5,0xffbbda,2.1],[5,3,3,0x9898ef,.64]]){
 let l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l)}
 const model=makeScene(scene),post=new T.Scene,screen=new T.Camera()
 scene.traverse(o=>{let m=o.material;if(m?.blending===T.AdditiveBlending){Object.assign(m,{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor})}});let image=await new T.TextureLoader().loadAsync(lake)
 await document.fonts.load('128px Vibes')
 const label=document.createElement('canvas');label.width=1792;label.height=374
 const ctx=label.getContext('2d'),writing=new T.CanvasTexture(label)
 const code=makeCode(movie)
 let uniforms={scriptMap:code.texture,scriptRect:code.rect,bg:image,objects:target.texture,ice:reflection.texture,words:writing,clock:0,water:0,progress:0,alpha:0,dimensions:new T.Vector2(1,1),mobile:0}
 const u=Object.fromEntries(Object.entries(uniforms).map(([k,value])=>[k,{value}]))
 let mat=new T.ShaderMaterial({uniforms:u,vertexShader:`varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`uniform sampler2D bg,objects,ice,words,scriptMap;
 uniform vec4 scriptRect;
 uniform float clock,water,progress,alpha,mobile;
 uniform vec2 dimensions;varying vec2 st;
 float hash(float x){return fract(sin(x*45.91)*4567.821);}
 void main(){
 vec2 p=st,dp=1./dimensions;
 float ratio=dimensions.x/dimensions.y;
 float horizon=water+.103*(1.-mobile*.5);
 float y=p.y<horizon ? p.y*.276/horizon : .276+(p.y-horizon)*.724/(1.-horizon);
 float bx=(p.x-.5)*mix(1.,.83,mobile)+.5;
 vec3 c=texture2D(bg,vec2(bx,y)).rgb;
 c*=.94+.064*sin(6.*p.x+clock*.53);
 float h=p.y-water;
 if(h<.047){
 float row=floor(p.y*dimensions.y*.8);
 float drift=(.24*sin(p.y*245.+clock*1.5)+hash(row)-.5)*(.004+abs(h)*.086);
 vec2 r=vec2(p.x+drift,(p.y+.006*sin(520.*p.y+clock)*min(.9,abs(h)*5.))/(water+.052));
 vec3 reflected=texture2D(ice,r).rgb*.34;
 for(int i=1;i<=4;i++){
 vec2 d=vec2(float(i)*.0017,0.);
 reflected+=.0825*(texture2D(ice,r+d).rgb+texture2D(ice,r-d).rgb);
 }
 c+=sqrt(reflected)*(.41+.21*hash(row+44.))*(1.-smoothstep(.011,.047,h))*smoothstep(-.38,.053,h);
 }
 vec4 obj=texture2D(objects,p);vec3 bloom=vec3(0.);
 for(int i=0;i<10;i++){
 float a=float(i)*2.4;
 vec2 d=vec2(cos(a),sin(a))*(2.+float(i)*.97)*dp;
 bloom+=texture2D(objects,p+d).rgb;
 }
 c=c*(1.-obj.a*.93)+pow(min(vec3(1.),obj.rgb),vec3(.57))+.147*sqrt(bloom*.1);
 float sw=min(.88,.611/ratio);
 vec2 uv=vec2((p.x-.5)/sw+.5,(p.y-water*mix(.51,.58,mobile))/(.209*sw*ratio)+.5);
 if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
 float i=texture2D(words,uv).a*alpha*(1.-smoothstep(progress-.025,progress,uv.x));
 c=mix(c,vec3(1.,.91,.77),i);
 float d=length((uv-vec2(progress-.012,.46+.115*sin(progress*47.)))*vec2(4.79,1.));
 c+=vec3(1.,.68,.28)*exp(-d*19.)*alpha*(1.-smoothstep(.92,1.,progress));
 }
 c*=1.-.41*pow(length(p-.5),3.);
 vec2 loc=(vec2(p.x,1.-p.y)*dimensions-scriptRect.xy)/scriptRect.zw;
 if(all(greaterThanEqual(loc,vec2(0.)))&&all(lessThan(loc,vec2(1.)))){
   vec4 ink=texture2D(scriptMap,vec2(loc.x,1.-loc.y));
   c=c*(1.-ink.a)+ink.rgb;
 }
 gl_FragColor=vec4(c+vec3((hash(p.x*1024.+p.y*15.)-.5)*.004),1.);
 }`})
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 let width,height,x0,density,rx,ry,base,dim,previous
 function resize(){
 const aspect=innerWidth/innerHeight,dpr=movie?1:min(devicePixelRatio,2,1950/max(innerWidth,innerHeight))
 rx=Math.round(innerWidth*dpr);ry=Math.round(innerHeight*dpr);renderer.setSize(rx,ry,false)
 height=max(10,10.8/aspect);width=height*aspect;density=ry/height
 let mobile=smooth(1.05,.46,aspect);base=.197+.176*mobile
 x0=-.91-.18*mobile
 Object.assign(cam,{left:-width/2,right:width/2,top:height*(1-base),bottom:-height*base,near:.1,far:80})
 cam.position.set(0,4,30);cam.lookAt(0,0,0);cam.updateProjectionMatrix()
 dim=cam.clone();dim.top=height*.052/.64;dim.bottom=-height*base/.64;dim.updateProjectionMatrix()
 target.setSize(rx,ry);reflection.setSize(Math.ceil(rx*.78),Math.ceil(ry*(base+.052)*.78))
 code.resize(rx,ry)
 u.dimensions.value.set(rx,ry);u.water.value=base;u.mobile.value=mobile
 }
 resize()
 function render(state){
 let {clock,t,name,spread}=state
 code.update(t,state.magic,state.back)
 let title=name?'Merry Christmas, '+name:'Merry Christmas'
 if(previous!==title){
 previous=title
 ctx.clearRect(0,0,1792,374);ctx.fillStyle='#fff0c2';ctx.textAlign='center'
 let size=244
 ctx.font=size+'px Vibes, serif'
 size*=min(1,1640/ctx.measureText(title).width)
 ctx.font=size+'px Vibes, serif'
 ctx.shadowColor='#ff874a';ctx.shadowBlur=22
 ctx.fillText(title,896,192+size*.27)
 writing.needsUpdate=true
 }
 Object.assign(state,{width,height,base,density,x0})
 u.clock.value=clock;u.progress.value=1.04*smooth(12.48,15.23,t);u.alpha.value=(1-smooth(17.96,18.94,t))*(1-spread)+smooth(3,3.62,state.phase)*smooth(3.55,4.2,state.magic)
 if(state.phase>=3)u.progress.value=1.04
 renderer.setClearColor(0,0)
 scene.scale.y=-1
 model.draw({...state,density:density*.78},true)
 renderer.setRenderTarget(reflection);renderer.render(scene,dim)
 scene.scale.y=1;model.draw(state,false)
 renderer.setRenderTarget(target);renderer.render(scene,cam)
 renderer.setRenderTarget(null);renderer.render(post,screen)
 }
 function boxes(){
 return model.gifts.map(({root})=>{
 let p=root.getWorldPosition(new T.Vector3).project(cam)
 return {x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,r:root.visible&&root.userData.available?max(17,root.scale.x*innerHeight/height*.56):0,z:p.z}
 })
 }
 function ornaments(){
   return model.ornaments.map(({o,type,kind},id)=>{
     const position=o.getWorldPosition(new T.Vector3),p=position.clone().project(cam)
     const available=o.visible&&o.userData.available
     return {id,type,kind,position,x:(p.x+1)*innerWidth/2,y:(1-p.y)*innerHeight/2,
       r:available?max(13,o.scale.x*innerHeight/height*1.42):0,z:p.z}
   })
 }
 return {render,resize,boxes,ornaments}
}

