// Character turntable. Walk uses the gameplay gait and Jump uses the same 120 Hz solver.
import {Realm,clamp,ease,mix,stepTime} from './world'
import {motions,extraPose} from './motionExtras'
import {damp} from './actor'
const {min,max,sin,cos,exp,abs,hypot}=Math
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
const roles=[
 ['烬','渡口的点灯人','每逢雨夜，烬都把渡口的灯多点一盏。<br>他说，那是留给最后一班船的。','点灯','用腰间的灯火，照亮汐脚下的路。','sun','jin'],
 ['汐','河湾的送信人','汐熟记两岸每一户人家的门牌。<br>只有自己写的信，她迟迟没有送出。','唤潮','唤醒水下的莲花，托起烬和纸船。','lotus','xi'],
 ['归灯','两岸的约定','一场大雨冲断了小桥。月亮升起时，<br>两个老朋友在岸边找到了同一盏河灯。','同行','一人掌潮，一人点灯。把信送到对岸。','boat','gold']
]
const actions=['出场','待机','行走','奔跑','跳跃','施法',...motions.map(m=>m.label)]
const sym=id=>'<svg><use href="#'+id+'"/></svg>'
export function gallery(){
 const room={id:0,act:0,slow:false,halt:false,orbit:false,paused:false,t:0,dt:0,frame:0,pair:0,height:0,
 yaw:0,lift:0,zoom:1,range:1,turn:0,pan:0,pose:true,power:0,speed:0}
 const {actors:cast}=new Realm()
 room.cast=cast
 let sim,acc=0,last=0,next=0,delta=0,pulse=-1
 function prepare(){
 sim=new Realm()
 for(let p of cast){
 p.angle=p.vx=p.vz=p.vy=p.land=p.spin=0
 p.teleport=true;p.floor=true;p.stageYaw=0;p.cast=false
 }
 acc=next=room.t=room.height=room.speed=room.power=room.frame=last=0
 pulse=-1
 }
 function center(hard=false){
 room.lift=0;room.zoom=1;room.orbit=false
 room.yaw=hard?0:Math.round(room.turn/(2*Math.PI))*2*Math.PI
 if(hard){room.pan=room.turn=0;room.range=1}
 }
 function reset(){
 prepare();center(true)
 room.act=0;room.id=0;room.slow=room.paused=false;room.pair=0
 update()
 }
 function control(key,v=0){
 if(key==='actor'){
 room.id=(v+3)%3
 if(room.id===2)room.zoom=Math.min(room.zoom,1.14)
 }else if(key==='action'){
 let nextAction=(v+actions.length)%actions.length
 if((room.act>=6)!==(nextAction>=6)){room.zoom=room.range=1;room.lift=room.pan=0}
 room.act=nextAction
 room.paused=false;room.frame=0;next=room.t+.31
 }else if(key==='prev'||key==='next')return control('action',room.act+(key==='prev'?-1:1))
 else if(key==='hero')return control('actor',room.id+v)
 else if(key==='select')room.paused=!room.paused
 else if(key==='slow')room.slow=!room.slow
 else if(key==='orbit')room.orbit=!room.orbit
 else if(key==='reset')center()
 else if(key==='zoom')depth(v)
 update()
 }
 function drag(dx,dy){
 room.yaw+=dx;room.lift=clamp(room.lift+dy,-.72,.79)
 if(room.orbit){room.orbit=false;update()}
 }
 function depth(v){
 room.zoom=clamp(room.zoom*exp(v),.81,room.id===2?1.56:2.61)
 }
 function update(){
 let [name,title,copy,ability,note,id,col]=roles[room.id]
 $('#gallery').classList.toggle('flight',room.act>=6)
 $('#gallery').classList.toggle('formation',room.act>=6&&room.id===2)
 $('#gallery').style.setProperty('--tone','var(--'+col+')')
 $('#person').textContent=name;$('#calling').textContent=title;$('#bio').innerHTML=copy
 $('#gift').innerHTML=sym(id)+'<b>'+ability+'</b>'+note
 const act=(el,on)=>{el.classList.toggle('on',on);el.setAttribute('aria-pressed',on)}
 for(let [i,b]of $$('#roster button').entries())act(b,room.id===i)
 for(let [i,b]of $$('#demo button').entries())act(b,i===room.act)
 act($('#pace'),room.slow);act($('#turntable'),room.orbit)
 $('#pace').textContent=room.slow?'0.5×':'1.0×'
 $('#holdAnim').innerHTML=sym(room.paused?'play':'pause')
 $('#holdAnim').setAttribute('aria-label',room.paused?'播放':'暂停')
 }
 function bind(onExit){
 $('#gohome').onclick=onExit
 $('#demo').innerHTML=actions.map((k,i)=>'<button title="'+(i===10?'D':(i+1)%10)+'">'+k+'</button>').join('')
 for(let [i,b]of $$('#roster button').entries())b.onclick=()=>control('actor',i)
 for(let [i,b]of $$('#demo button').entries())b.onclick=()=>control('action',i)
 for(let [id,cmd,f]of [['pace','slow'],['holdAnim','select'],['turntable','orbit'],['recenter','reset'],['closer','zoom',.239],['further','zoom',-.239]])$('#'+id).onclick=()=>control(cmd,f)
 }
 function step(dt){
 let a=room.act
 delta=room.paused?0:(room.slow?dt*.5:dt)
 room.dt=delta;room.frame+=delta;room.t+=delta
 if(room.orbit)room.yaw+=dt*.58
 room.turn=damp(room.turn,room.yaw,19,dt)
 room.pan=damp(room.pan,room.lift,13,dt)
 room.range=damp(room.range,room.zoom,15,dt)
 room.pair=damp(room.pair,room.id===2?1:0,12,dt)
 room.speed=damp(room.speed,a===3?4.88:a===2?2.39:0,9,delta)
 let period=room.frame%2.48
 let shine=a===5&&period>.163&&period<1.62
 room.power=damp(room.power,shine?1:0,shine?6:3.55,delta)
 acc+=delta
 while(acc+1e-9>=stepTime){
 let jump=a===4&&room.t>=next
 if(jump)next=room.t+1.897
 for(let p of sim.actors)sim.moveActor(p,{x:0,z:0,jump:true,press:jump},stepTime)
 acc-=stepTime
 }
 let k=sim.actors[0]
 let dy=mix(k.py,k.y,clamp(acc/stepTime))-sim.ops.west.y
 room.height=dy
 room.pose=a===0
 room.width=damp(room.width||.75,a===0?.784:1.303,9,delta)
 for(let i=0;i<2;i++){
 let p=cast[i],v=sim.actors[i]
 p.y=dy;p.vy=v.vy;p.vz=room.speed;p.floor=v.floor;p.angle=0;p.cast=shine;p.land=v.land;v.land=0
 p.spin=room.turn
 p.bob=extraPose(p,a-6,room.frame)
 if(a===10)p.spin+=room.id===2?.411:1.121
 }
 }
 return Object.assign(room,{bind,step,control,reset,drag,depth,center})
}
