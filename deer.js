import * as T from 'three'
import {group,oval,form,pearl,glow,smooth,sin,cos,rand,tau,PI,max,sqrt} from './art.js'
export function fawn(scene){
 let root=group(scene),body=group(root),head=group(body,-.83,1.75,.02)
 const coat=pearl(0xffdccf,.21,69),cream=pearl(0xfff6ed,.31),rose=pearl(0xe48c99,.16),dark=pearl(0x351527),hoof=pearl(0xbd8060,.08),gold=pearl(0xffc075,.39)
 coat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = outgoingLight*.71 + vec3(.63,.42,.52)*pow(1.-abs(dot(normal, normalize(vViewPosition))), 1.6);\n#include <opaque_fragment>')}
 form(body,coat,[[-.62,1,0,0],[-.54,1.03,0,.21,.156],[-.38,1.03,0,.30,.212],[-.15,1.02,0,.304,.214],[.11,1.043,0,.249,.183],[.31,1.045,0,.257,.217],[.47,1.052,0,.248,.21],[.6,1.05,0,.176,.142],[.66,1.06,0,.02]],24)
 form(body,coat,[[-.32,.92,0,.205],[-.42,1.12,0,.239,.205],[-.54,1.295,0,.195,.152],[-.64,1.47,0,.146,.124],[-.71,1.64,0,.131,.128],[-.76,1.76,0,.143,.137]],24)
 oval(body,cream,.674,1.186,0,.17,.073,.064,.65)
 oval(head,coat,0,0,0,.245,.226,.176,.22)
 form(head,coat,[[-.433,-.084,0,.012],[-.404,-.096,0,.064,.079],[-.32,-.1,0,.083,.094],[-.22,-.069,0,.119,.127],[-.1,-.045,0,.166,.155]])
 oval(head,cream,-.293,-.143,.002,.13,.053,.082,.16)
 oval(head,dark,-.408,-.066,0,.046,.033,.071,.15)
 const eyes=[]
 for(let s of [-1,1]){
 let ear=group(head,.116,.11,s*.085);ear.rotation.y=-s*.55
 form(ear,coat,[[0,0,0,.024],[.106,.105,0,.077,.044],[.202,.169,0,.066,.031],[.33,.216,0,.002]])
 oval(ear,rose,.156,.13,.034,.136,.041,.017,.584)
 oval(head,dark,-.124,.016,.139*s,.059,.06,.033)
 eyes.push(head.children.at(-1))
 oval(head,cream,-.146,.037,.17*s,.016,.016,.009)
 let ant=group(head,.015,.173,.073*s);ant.rotation.z=s*.195;ant.rotation.y=.45*s
 form(ant,gold,[[0,0,0,.023],[.012,.136,.06*s,.02],[.11,.24,.107*s,.017],[.22,.307,.119*s,.013],[.264,.48,.145*s,.002]])
 form(ant,gold,[[.02,.145,.06*s,.016],[-.056,.226,.053*s,.012],[-.086,.366,.076*s,.001]])
 form(ant,gold,[[.126,.25,.1*s,.013],[.11,.38,.09*s,.003]])
 form(ant,gold,[[.21,.305,.119*s,.012],[.306,.326,.12*s,.008],[.392,.407,.16*s,.001]])
 for(let [x,y] of [[.264,.48],[-.086,.366],[.11,.38],[.392,.407]])glow(ant,x,y,.11*s,.242,0xffc174,.9,1)
 }
 const antlerLights=head.children.filter(o=>o.isGroup).flatMap(o=>o.children.filter(p=>p.isSprite))
 const legs=[]
 for(let s of [-1,1])for(let rear of [0,1]){
 let x=rear?.39:-.39,z=s*.116
 let hip=group(body,x,1.02,z),joint=group(hip,rear?.092:-.007,-.53,0)
 form(hip,coat,rear?[[0,.17,0,.018],[.016,.033,0,.182,.121],[-.021,-.155,0,.161,.101],[-.066,-.286,0,.093,.07],[.034,-.419,0,.052],[.092,-.53,0,.043]]:[[0,.17,0,.045],[.004,-.046,0,.124,.101],[.031,-.21,0,.091,.067],[-.002,-.432,0,.04],[-.007,-.53,0,.046]])
 oval(joint,coat,0,0,0,.047,.053,.048)
 form(joint,coat,[[0,0,0,.044],[-.014,-.102,0,.033],[-.045,-.355,0,.024],[-.052,-.39,0,.033],[-.102,-.453,0,.034]])
 oval(joint,hoof,-.113,-.451,0,.064,.038,.047,.22)
 legs.push({hip,joint,s,rear})
 }
 for(let i=0;i<26;i++){
 let x=rand()*.88-.32,y=1.043+rand()*.188
 oval(body,cream,x,y,.211*sqrt(max(.15,1-((y-1.04)/.262)**2)),.017,.014,.012)
 if(i%4===0)glow(body,x,y,.22,.24,0xffbf80,.63,1)
 }
 glow(body,0,1,0,2.7,0xffab85,.095)
 const star=glow(head,-.53,-.067,0,.95,0xffcc66,1,1),halo=glow(head,-.53,-.067,0,.52,0xffa231,.65)
 let nose=group(head,-.53,-.067,0)
 function update(t,clock,x0,wide,opacity,magic=0,join=0){
 let e=smooth(5.58,9.86,t),step=(1-e)*(wide*.55+1.55)*tau/1.23,walk=smooth(.999,.89,e),reach=smooth(9.15,10.55,t)-smooth(11.58,14.1,t)
 root.position.set(x0+4.79+.24*smooth(10.76,12.32,t)+(1-e)*(wide*.55+1.55)-.146*reach,0,1.14)
 const nuzzle=smooth(5,5.98,magic)*(1-smooth(7.55,8.18,magic))
 for(const light of antlerLights)light.scale.setScalar(.242+nuzzle*(.37+.14*sin(clock*7)))
 const approach=smooth(3.12,5.89,magic)
 root.position.x+=(x0+4.76-1.05*approach+.065*nuzzle*sin(magic*7.25)-root.position.x)*join
 root.scale.setScalar(1.17*opacity*max(join,smooth(5.45,6.25,t)))
 step+=approach*tau+join*tau*2
 walk=max(walk*(1-join),join*sin(PI*approach),sin(PI*join)*(1-e))
 reach*=1-join
 head.rotation.z=.055*walk*cos(step)+.155*reach-.32*smooth(11.62,14.82,t)+.02*sin(clock*2.2)
 head.rotation.z+=( -.23-.21*nuzzle+.108*nuzzle*sin(magic*5.65)-head.rotation.z)*join
 head.rotation.y=.11+.079*sin(clock*1.5);body.position.y=.029*walk*(1-cos(step*2))+.009*sin(clock*2)
 for(let eye of eyes)eye.scale.y=.06*(1-.86*Math.pow(max(0,cos(clock*1.92)),100))
 for(let {hip,joint,s,rear} of legs){
 let a=step+(s===1?0:PI)+rear*PI*.72
 let lift=max(0,sin(a)),bend=rear?1:-1
 let rest=(!rear&&s===1)?(.72+.084*sin(clock*2))*smooth(9.35,9.88,t)*(1-smooth(11,12,t)):0
 hip.rotation.z=walk*(.34*cos(a)-bend*.34*lift)+(1-walk)*s*(rear?.14:-.09)-rest
 joint.rotation.z=bend*walk*.76*lift+2.07*rest
 }
 star.material.opacity=halo.material.opacity=(1-smooth(10.23,10.77,t))*(1-join)
 }
 return {root,update,nose}
}
