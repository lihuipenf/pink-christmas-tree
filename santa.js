import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {V,group,oval,mesh,form,glow,tau,PI,sin,cos,smooth,clamp} from './art.js'
import {bindParticles} from './stardust.js'

// A local skeleton keeps the sample points attached to each moving part.
export function makeSanta(world,needles){
 const root=group(world),coat=group(root),head=group(coat,0,4.65,.08)
 const sack=group(root,-2.26,0,.38)
 const reveal={value:0},bagReveal={value:0}
 function fabric(hex,shine=0,fade=reveal){
   const m=new T.MeshPhongMaterial({color:hex,emissive:new T.Color(hex).multiplyScalar(.11),
     specular:new T.Color().setScalar(shine||.034),shininess:shine?47:12})
   m.onBeforeCompile=s=>{
     s.uniforms.showSanta=fade
     s.fragmentShader='uniform float showSanta;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
       float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
       if(grain>showSanta)discard;
       float edge=pow(1.0-abs(dot(normal,normalize(vViewPosition))),3.);
       outgoingLight=outgoingLight*(.73+.065*grain)+edge*vec3(.42,.24,.25);
       #include <opaque_fragment>`)
   }
   return m
 }
 const rose=fabric(0xf03678),shadow=fabric(0xab104a),cream=fabric(0xfff2e5),snow=fabric(0xfffcfa)
 const peach=fabric(0xffb385),blush=fabric(0xf87968),berry=fabric(0xe94059,.13)
 const gold=fabric(0xffb22e,.72),plum=fabric(0x432039,.08),coffee=fabric(0x251321,.28),wine=fabric(0x681032)
 const suede=fabric(0x9f1951,0,bagReveal),lining=fabric(0xff87af),hem=fabric(0xff87af,0,bagReveal),inside=fabric(0x681032,0,bagReveal)
 function tube(p,m,r,...pts){
   return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(v=>V(...v))),20,r,8),m)
 }
 function ring(p,m,x,y,z,rx,rz,r){
   let o=mesh(p,new T.TorusGeometry(1,r,12,56),m,x,y,z);o.rotation.x=PI/2;o.scale.set(rx,rz,1);return o
 }
 function box(p,m,x,y,z,w,h,d,r=.05){
   return mesh(p,new RoundedBoxGeometry(w,h,d,3,r),m,x,y,z)
 }
 function motif(p,x,y,z,r){
   const g=group(p,x,y,z),star=new T.Shape()
   for(let i=0;i<10;i++){
     const a=tau*i/10,b=i%2?r*.47:r
     if(!i)star.moveTo(0,b);else star.lineTo(b*sin(a),b*cos(a))
   }
   star.closePath()
   mesh(g,new T.ExtrudeGeometry(star,{depth:.028,bevelSize:.014,bevelThickness:.017,bevelSegments:2}),gold)
   return g
 }
 // Felt boots, a flared coat and a stitched velvet belt.
 for(const s of [-1,1]){
   const boot=group(root,s*.61,0,0);boot.rotation.y=s*.25
   oval(boot,shadow,0,.97,0,.38,.57,.38)
   oval(boot,plum,0,.59,0,.415,.57,.44)
   oval(boot,coffee,0,.145,.22,.51,.14,.71)
   oval(boot,plum,0,.32,.29,.51,.288,.665)
   oval(boot,cream,0,.827,0,.455,.145,.455)
   box(boot,gold,0,.594,.425,.25,.135,.055,.03)
 }
 form(coat,rose,[[0,.95,0,0],[0,1.06,0,1.11,.89],[0,1.23,0,1.38,1.08],[0,1.57,0,1.42,1.13],[0,1.98,0,1.385,1.15],[0,2.48,0,1.33,1.115],[0,2.93,0,1.24,1.02],[0,3.32,0,1.115,.88],[0,3.58,0,.88,.71],[0,3.82,0,.5],[0,3.86,0,0]],48)
 ring(coat,cream,0,1.165,0,1.283,.996,.195)
 form(coat,plum,[[0,1.734,0,1.416,1.173],[0,1.77,0,1.438,1.19],[0,2.04,0,1.426,1.185],[0,2.074,0,1.395,1.16]],56)
 for(const y of [1.762,2.046])ring(coat,gold,0,y,0,1.435,1.186,.016)
 box(coat,gold,0,1.90,1.193,.76,.492,.155,.092)
 box(coat,wine,0,1.90,1.27,.57,.321,.078,.04)
 motif(coat,0,1.90,1.315,.143)
 for(const y of [2.38,2.76])oval(coat,gold,0,y,1.102,.098,.098,.063)
 for(const s of [-1,1]){
   tube(coat,lining,.031,[s*.8,1.4,.924],[s*.805,1.55,.934],[s*.789,1.72,.945])
   for(let i=0;i<4;i++){
     const a=.32+i*.232
     motif(coat,s*1.416*sin(a),1.49,1.144*cos(a),i%2?.044:.066).rotation.y=s*a
   }
 }
 // Layered beard, brows, moustache and wire spectacles.
 const eyes=[]
 oval(head,cream,0,.05,-.1,1.396,1.29,1.076)
 oval(head,peach,0,.064,.187,1.21,1.101,1.026)
 oval(head,cream,0,-.677,.513,1.198,.929,.76)
 for(let i=-4;i<=4;i++){
   const x=i*.248,t=Math.abs(i)/4
   oval(head,i%2?cream:snow,x,-1.01+.56*t*t,.90-.28*t*t,.368-.04*t,.72-.12*t,.43,-x*.34)
 }
 for(const s of [-1,1]){
   oval(head,peach,1.25*s,.039,.047,.213,.293,.245)
   oval(head,blush,1.307*s,.048,.237,.112,.16,.055)
   oval(head,snow,s*1.156,-.249,.425,.212,.389,.196,-s*.22)
   oval(head,blush,s*.798,-.177,.931,.267,.152,.102,s*.15)
   for(let k=0;k<3;k++)oval(head,cream,s*(.727+k*.075),-.203+.043*(k%2),1.032,.016,.016,.013)
   const eye=group(head,s*.459,.175,1.137)
   oval(eye,coffee,0,0,0,.095,.146,.069)
   oval(eye,snow,-.026,.046,.061,.032,.038,.016)
   eyes.push(eye)
   oval(head,snow,s*.51,.5,1.03,.252,.093,.10,-s*.16)
   const rim=mesh(head,new T.TorusGeometry(.334,.03,10,52),gold,.472*s,.087,1.236)
   rim.rotation.y=s*.19
   tube(head,gold,.029,[s*.797,.113,1.183],[s*1.064,.16,.811],[s*1.274,.106,.218])
   // The curl narrows to a point at the cheeks.
   const curl=form(head,snow,[[.025,-.24,1.35,.053],[.2,-.313,1.406,.182,.154],[.398,-.41,1.414,.178,.14],[.63,-.457,1.348,.124,.122],[.809,-.407,1.241,.058],[.893,-.308,1.195,.008]],22)
   curl.scale.x=s
 }
 tube(head,gold,.029,[-.15,.089,1.284],[0,.14,1.338],[.15,.089,1.284])
 oval(head,wine,0,-.525,1.305,.249,.184,.078)
 oval(head,berry,0,-.612,1.37,.126,.061,.029)
 oval(head,blush,0,-.136,1.334,.266,.191,.223)
 oval(head,cream,-.083,-.073,1.528,.06,.031,.02,.22)
 // Drooping cap with a plaited trim and a pom-pom.
 const hat=group(head,0,.763,0)
 hat.rotation.z=.048
 const cap=[[0,-.083,0,1.277,1.07],[0,.243,0,1.337,1.136],[-.022,.625,0,1.213,.951],[-.174,.97,0,.979,.77],[-.465,1.238,0,.706,.589],[-.858,1.299,0,.466,.404],[-1.206,1.15,.025,.291,.286],[-1.437,.84,.101,.182],[-1.506,.554,.225,.091],[-1.503,.383,.266,.01]]
 const sections=new T.CatmullRomCurve3(cap.map(s=>V(...s.slice(0,3)))).getPoints(56)
 const radii=new T.CatmullRomCurve3(cap.map(s=>V(s[3],s[4]??s[3],0))).getPoints(56)
 form(hat,rose,sections.map((p,i)=>[...p.toArray(),radii[i].x,radii[i].y]),48)
 ring(hat,cream,0,.039,0,1.271,1.08,.218)
 for(let i=0;i<24;i++){
   let a=i*tau/24
   oval(hat,snow,1.267*sin(a),.039,1.074*cos(a),.238,.244,.225,.24)
 }
 motif(hat,.82,.465,.852,.15).rotation.y=.5
 const pom=group(hat,-1.501,.378,.283)
 oval(pom,cream,0,0,0,.326,.333,.33)
 for(let i=0;i<10;i++)oval(pom,snow,.236*sin(i*.628),.233*cos(i*.628),.021,.12,.119,.15)
 // Forearms rotate at their own elbows. Mittens follow the cuff axis.
 const elbows=[]
 for(const s of [-1,1]){
   const arm=group(coat,s*1.668,3.004,.116)
   elbows.push(arm)
   oval(coat,rose,s*1.256,3.23,0,.735,.403,.422,-s*.49)
   oval(arm,rose,0,0,0,.395,.391,.409)
   form(arm,rose,[[0,0,0,.362],[.192*s,-.21,.125,.382],[.331*s,-.453,.219,.32],[s*.439,-.56,.292,.267]])
   oval(arm,cream,.36*s,-.511,.287,.417,.194,.371,s*.613)
   oval(arm,shadow,.533*s,-.741,.399,.311,.339,.31,s*.515)
   oval(arm,shadow,.331*s,-.717,.642,.155,.208,.14,s*.467)
   motif(arm,.586*s,-.762,.707,.099)
 }
 // Cinched gift sack with a turned hem, drawstrings and brass star.
 form(sack,suede,[[0,.019,0,.05],[0,.093,0,.745,.666],[0,.321,0,.978,.832],[0,.72,0,1.017,.911],[0,1.18,0,.928,.87],[.026,1.58,0,.794,.721],[.08,1.934,0,.463,.45],[.066,2.203,0,.578,.571],[.03,2.406,0,.707,.671]],40)
 oval(sack,inside,.03,2.377,0,.705,.042,.662)
 ring(sack,hem,.03,2.421,0,.714,.672,.081)
 ring(sack,gold,.074,1.974,0,.511,.511,.061)
 motif(sack,-.073,1.003,.912,.338)
 for(const s of [-1,1]){
   tube(sack,gold,.034,[.08,1.97,.527],[s*.28,2.13,.582],[s*.44,2.007,.563],[s*.29,1.907,.572],[.08,1.97,.527],[s*.305,1.702,.773],[s*.446,1.446,.83])
   oval(sack,gold,s*.446,1.446,.83,.082,.082,.082)
 }
 const rig=bindParticles(needles,[root,coat,head,...elbows,sack,pom])
 const magic=glow(sack,0,2.48,.34,2.65,0xffac47,0),wink=glow(head,.686,.327,1.204,.71,0xffdfab,0,1)
 const serve=glow(elbows[1],.62,-.834,.673,.92,0xffbc72,0,1)
 function pose(h,phase,rotation){
   const appear=smooth(2.53,3.46,phase)
   bagReveal.value=smooth(1.33,2.14,phase)
   root.visible=bagReveal.value>0
   reveal.value=appear
   if(phase<=0)return
   const pet=smooth(5.35,5.95,h)*(1-smooth(7.53,8.23,h))
   const throwTime=throwAge(h)
   const toss=smooth(-.39,.375,throwTime)*(1-smooth(.53,1.03,throwTime))
   const wave=1-smooth(5.35,5.925,h)+smooth(7.6,8.3,h)
   coat.rotation.z=.019*sin(2.6*h)-.042*pet+.028*toss
   coat.position.y=.026*sin(h*3)
   head.rotation.y=.105*sin(h*1.91)+.39*pet-.198*toss
   head.rotation.x=-.065+.037*sin(h*2.46)+.291*pet
   head.rotation.z=.042*cos(h*2.1)-.069*pet
   pom.position.y=.36+.061*sin(3.46*h)
   eyes.forEach(eye=>eye.scale.y=1-.918*Math.pow(Math.max(0,cos((h-4.82)*2.08)),101))
   elbows[1].rotation.z=(1.96+.41*sin(h*7))*wave+.16*pet+.065*sin(4*h)
   elbows[0].rotation.z=-.22-1.31*toss-.061*sin(h*2)
   elbows[0].rotation.x=-.51*toss
   sack.scale.y=1+.055*sin(h*5.7)*toss
   magic.material.opacity=bagReveal.value*(.23+.08*sin(h*4)+toss*.34)
   wink.material.opacity=appear*Math.pow(Math.max(0,sin(3.2*h)),18)
   serve.material.opacity=appear*(.37+.35*sin(h*6))
   rig(phase,rotation)
 }
 return {pose}
}
export function throwAge(h){return h<5.98?h-4.52:((h-4.52)%7.55)}
