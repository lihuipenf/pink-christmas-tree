import {smooth} from './art.js'
import {setup} from './render.js'
const $=id=>document.getElementById(id)
const canvas=$('stage'),assets=JSON.parse($('assets').textContent)
const movie=new URLSearchParams(location.search).has('export')
let config=JSON.parse($('settings').textContent),state={t:0,clock:0,angle:0,spread:0,active:-1,age:99,name:config.name}
const template=document.documentElement.cloneNode(true)
const wishes=[
 '愿你挂在床头的袜子里，装满明早醒来时的小惊喜。',
 '愿每一个晚归的夜里，都有一盏灯为你亮着。',
 '愿你遇见今年的第一场雪时，刚好有人和你一起看。',
 '愿你拆开每一份礼物时，都能想起一个温暖的拥抱。',
 '冬夜很长，愿你有热茶，有好梦，也有说不完的话。',
 '把树尖最亮的那颗星送给你。愿新的一年，心愿慢慢成真。'
]
// Hold begins after the tap/drag threshold. Reverse only the formation progress,
// never the throw or fireworks clocks, when the pointer leaves.
function transform(seconds,back=0){
 const peak=Math.min(3.62,seconds)
 const duration=.18+.425*peak
 const phase=peak*(1-smooth(0,duration,back))
 state.phase=phase
 state.magic=phase>0?seconds:0
 state.back=phase>0?back:0
 state.spread=smooth(.17,1.12,phase)
}
async function start(){
 if(movie)document.body.classList.add('movie')
 let scene=await setup(canvas,assets.lake,movie)
 window.capture=(t,hold=0,release=0)=>{
   state.t=t;state.clock=t+hold+release;transform(hold,release);scene.render(state)
 }
 window.boxes=scene.boxes
 if(movie){
   window.capture(0)
   addEventListener('resize',()=>{scene.resize();scene.render(state)})
   return
 }
 const edit=$('edit'),album=$('album')
 let paused=matchMedia('(prefers-reduced-motion: reduce)').matches,music=false,held=false,gesture=null
 transform(0)
 let last=performance.now(),lastAction=last,unwrapping=false,selected=0,elapsed=0
 let audio=new Audio(assets.music);audio.loop=true;audio.volume=.7
 const isModal=()=>album.open||edit.open
 function controls(){
 for(const [id,on,labels,paths] of [
 ['pause',paused,['暂停','继续播放'],['M8 5v14M16 5v14','M6 3 20 12 6 21Z']],
 ['music',music,['开启音乐','关闭音乐'],['M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6','M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14']]]){
 const b=$(id);b.title=labels[+on];b.setAttribute('aria-label',b.title)
 b.querySelector('path').setAttribute('d',paths[+on])
 }}
 function soundtrack(){
 controls()
 if(paused||!music||document.hidden){audio.pause();return}
 audio.currentTime=state.t
 audio.play().catch(()=>{if(!audio.paused)return;music=false;controls()})
 }
 function wake(){lastAction=performance.now();document.body.classList.remove('quiet')}
 if(paused)state.t=15.6
 controls()
 document.addEventListener('visibilitychange',()=>{last=performance.now();soundtrack()})
 $('music').onclick=()=>{music=!music;if(music)paused=false;soundtrack()}
 $('pause').onclick=()=>{paused=!paused;soundtrack()}
 $('replay').onclick=()=>{ticket++;gesture=null;held=false;transform(0);state.t=state.clock=state.angle=state.spread=0;state.active=-1;state.age=99;unwrapping=false;paused=false;soundtrack()}
 function tick(now){
 const dt=Math.min((now-last)/1000,.15);last=now
 const wasMagic=state.magic>0
 if(gesture&&!gesture.drag&&!gesture.hold&&now-gesture.time>=480){
   held=gesture.hold=true
   gesture.startT=state.t
   gesture.inherit=state.phase
   state.active=-1;state.age=99
 }
 if(held){
   const age=Math.max(.001,(now-gesture.time-480)/1000+gesture.inherit)
   transform(age)
   const initial=gesture.startT
   const target=Math.max(6.25,Math.min(17.72,initial))
   state.t=initial+(target-initial)*smooth(0,.31,age)
 }else if(wasMagic)transform(state.magic,state.back+dt)
 if(!isModal()&&(!paused||state.magic))state.clock+=dt
 if(!paused&&!isModal()&&!gesture&&!unwrapping&&!wasMagic)state.t=(state.t+dt)%20
 if(wasMagic&&!state.magic){elapsed=.26;wake()}
 if(state.magic){
   canvas.dataset.phase=state.back?'return':state.magic>=7.52?'heart':state.magic>=4.52?'gift':state.magic>=3.42?'santa':'forming'
 }else if(wasMagic)delete canvas.dataset.phase
 const tip=document.querySelector('footer span')
 const line=state.back?'星光正在回到树上':state.magic>=7.52?'松开变回圣诞树':state.magic>=3.42?'继续长按，等一场烟花':state.magic?'继续长按，召唤圣诞老人':'拖动旋转　·　长按变出圣诞老人'
 if(tip.textContent!==line)tip.textContent=line
 state.age+=dt
 if(state.age>2)state.active=-1
 if(!paused&&!gesture&&!unwrapping&&!isModal()&&now-lastAction>2400)
 state.angle*=Math.exp(-dt*1.36)
 if(now-lastAction>5500&&!paused&&!isModal()&&!gesture)document.body.classList.add('quiet')
 if(music&&!audio.paused&&!isModal()&&!gesture&&!state.magic&&!unwrapping&&Math.abs(audio.currentTime-state.t)>.36)audio.currentTime=state.t
 if((!paused&&!isModal())||elapsed>0||state.age<2.2||gesture||state.magic)scene.render(state)
 elapsed-=dt
 requestAnimationFrame(tick)
 }
 elapsed=.2
 requestAnimationFrame(tick)
 addEventListener('resize',()=>{scene.resize();scene.render(state)})
 addEventListener('pointerdown',wake)
 addEventListener('pointermove',wake)
 canvas.oncontextmenu=e=>e.preventDefault()
 function hit(e){
 let boxes=scene.boxes(),best=-1,d=Infinity
 boxes.forEach(({x,y,r,z},i)=>{
 let dist=Math.hypot(x-e.clientX,y-e.clientY)
 if(r&&dist<=r&&dist+z<d){d=dist+z;best=i}
 })
 return best
 }
 canvas.onpointerdown=e=>{
 if(gesture||e.button!==0||unwrapping)return
 canvas.setPointerCapture(e.pointerId)
 gesture={x:e.clientX,y:e.clientY,time:performance.now(),id:e.pointerId,angle:state.angle,index:hit(e)}
 }
 canvas.onpointermove=e=>{
 if(!gesture){canvas.style.cursor=hit(e)>=0?'pointer':'grab';return}
 if(e.pointerId!==gesture.id||gesture.hold)return
 let dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
 if(Math.hypot(dx,dy)>7)gesture.drag=true
 if(gesture.drag){state.angle=gesture.angle+dx*6.28/Math.min(innerWidth,innerHeight);canvas.style.cursor='grabbing';elapsed=.15}
 }
 function release(e){
 if(!gesture||gesture.id!==e.pointerId)return
 const g=gesture;gesture=null;held=false;canvas.style.cursor='grab'
 if(g.hold&&state.magic<.31)state.t=Math.max(6.25,Math.min(17.72,state.t))
 if(e.type==='pointerup'&&!g.drag&&!g.hold&&g.index>=0)openGift(g.index)
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
 addEventListener('blur',()=>{if(gesture)release({pointerId:gesture.id,type:'cancel'})})
 function photo(i){return config.photos[i]||assets.photos[i]}
 function showPhoto(i){
 selected=(i+6)%6
 $('picture').src=photo(selected)
 $('picture').alt='第 '+(selected+1)+' 份礼物'
 $('who').textContent=config.name?config.name+'，圣诞快乐':'圣诞快乐'
 $('words').textContent=wishes[selected]
 $('count').textContent=(selected+1)+' / 6'
 }
 let ticket=0
 function openGift(i){
 if(unwrapping||isModal()||held)return
 if(state.magic){transform(0);elapsed=.3}
 if(state.t<6.1||state.t>17.8)state.t=9.64
 unwrapping=true
 state.active=i;state.age=0
 let token=++ticket
 setTimeout(()=>{
 if(token!==ticket||!unwrapping)return
 unwrapping=false
 showPhoto(i);album.showModal()
 },i===5?1630:i===2||i===3?1290:700)
 }
 $('unwrap').onclick=()=>openGift(selected)
 $('next').onclick=()=>showPhoto(selected+1)
 $('prev').onclick=()=>showPhoto(selected-1)
 for(let modal of [album,edit]){
 modal.querySelector('.close').onclick=()=>modal.close()
 modal.onclick=e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}}
 modal.onclose=()=>{wake();elapsed=.3;if(music&&!paused)audio.currentTime=state.t}
 }
 addEventListener('keydown',e=>{
 wake()
 if(edit.open)return
 if(album.open){if(e.key==='ArrowLeft')showPhoto(selected-1);if(e.key==='ArrowRight')showPhoto(selected+1);return}
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){state.angle+=e.key==='ArrowLeft'?-.32:.32;elapsed=.2}
 if(/^[1-6]$/.test(e.key))openGift(+e.key-1)
 if(e.code==='Space'&&document.activeElement===document.body){e.preventDefault();$('pause').click()}
 })
 let draft=[],slot=0
 const jobs=new Map(),failures=new Set()
 function processing(){
 const busy=jobs.size>0
 $('save').disabled=$('apply').disabled=busy
 $('help').textContent=busy?'正在处理 '+jobs.size+' 张照片，请稍候。':failures.size?'第 '+[...failures].map(i=>i+1).join('、')+' 张照片无法读取，请换一张 JPG 或 PNG 图片。':hint
 }
 const hint=$('help').textContent
 function paint(){
 $('slots').replaceChildren(...assets.photos.map((url,i)=>{
 let b=document.createElement('button'),img=new Image
 img.src=draft[i]||url;img.alt='替换照片 '+(i+1);b.append(img)
 b.onclick=()=>{slot=i;$('file').value='';$('file').click()};return b
 }))
 }
 $('custom').onclick=()=>{
 ticket++;unwrapping=false;gesture=null;held=false;transform(0);elapsed=.35;jobs.clear();failures.clear()
 processing();draft=[...config.photos];$('person').value=config.name;$('help').textContent=hint
 paint();edit.showModal()
 }
 $('file').onchange=async()=>{
 let f=$('file').files[0];if(!f)return
 const token=Symbol(),index=slot,url=URL.createObjectURL(f)
 jobs.set(index,token);failures.delete(index);processing()
 try{
 let img=new Image();img.src=url;await img.decode()
 if(jobs.get(index)!==token)return
 const c=document.createElement('canvas'),size=Math.min(1280/Math.max(img.naturalWidth,img.naturalHeight),1)
 c.width=Math.max(1,Math.round(img.naturalWidth*size));c.height=Math.max(1,Math.round(img.naturalHeight*size))
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height)
 draft[index]=c.toDataURL('image/jpeg',.89);paint()
 }catch{if(jobs.get(index)===token)failures.add(index)}
 finally{if(jobs.get(index)===token){jobs.delete(index);processing()}URL.revokeObjectURL(url)}
 }
 $('reset').onclick=()=>{jobs.clear();failures.clear();processing();draft=[];$('person').value='';$('help').textContent=hint;paint()}
 function commit(){
 config={name:$('person').value.trim(),photos:[...draft]};state.name=config.name
 }
 $('apply').onclick=()=>{commit();edit.close();state.t=15.32;state.angle=0;elapsed=.45;if(music)audio.currentTime=state.t}
 $('save').onclick=()=>{
 commit()
 template.querySelector('#settings').textContent=JSON.stringify(config).replaceAll('<','\\u003c')
 let file=new Blob(['<!doctype html>\n',template.outerHTML],{type:'text/html;charset=utf-8'})
 let a=document.createElement('a');a.download='小鹿送来一颗星.html';a.href=URL.createObjectURL(file);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
 $('help').textContent='已请求下载。保存的 HTML 内含所选照片，可离线打开。'
 }
}
start().catch(e=>{$('notice').textContent='画面加载失败，请使用支持 WebGL 2 的浏览器并开启硬件加速。';console.error(e)})
