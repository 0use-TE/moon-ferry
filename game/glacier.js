import {clamp,mix,approach,ease} from './world.js'
import {msg} from './journey.js'
const {sin,cos,PI,hypot,min,max,abs,sign,exp}=Math
export const pisteLength=984
export const sweep=s=>11.482*sin(s*.0297)+6.671*sin(.052*s+1.3)+5.73*sin(.0132*s+1.75)
export const descent=s=>21.348-s*.173+1.615*sin(s*.067)-.714*cos(s*.09)
export const width=s=>9.451+.862*sin(s*.034)
export const bankAngle=s=>.113*sin(.031*s)+.064*sin(.052*s+1.32)
export const ridge=(s,x)=>descent(s)+x*bankAngle(s)+Math.pow(clamp((abs(x)-6.986)*.293),2)*2.431
export const features=[
 // distance down the course, position across the track, type
 [31,0,'stripe'],[63,-4,'speed'],[83,4,'speed'],[115,0,'ramp'],[142,-2,'powder'],
 [177,-4,'frost'],[189,3,'frost'],[208,-2,'speed'],[238,0,'log'],[269,4,'ramp'],
 [301,-4,'speed'],[332,2,'speed'],[349,-1,'ramp'],[385,-6,'frost'],[396,1,'frost'],
 [414,5,'speed'],[445,0,'log'],[466,-6,'speed'],[494,-1,'frost'],[518,3,'powder'],
 [546,4,'speed'],[578,0,'ramp'],[612,-5,'speed'],[628,3,'speed'],[655,0,'stripe'],
 [671,5,'frost'],[687,-2,'frost'],[713,0,'log'],[752,-3,'speed'],[786,2,'ramp'],
 [822,-3,'powder'],[851,4,'speed'],[873,-4,'speed'],[902,1,'frost'],[926,0,'ramp'],[961,0,'stripe']
].map(([s,x,type],j)=>({s,x,type,j}))
function rider(i,save){
 let state=save.race?.[i]||{}
 let s=state.s||0
 return {i,s,x:i?3.373:-3.373,rate:0,speed:0,y:0,vy:0,edge:0,charge:0,boost:0,stagger:0,tuck:0,turn:0,spin:0,
  trick:0,next:features.findIndex(q=>q.s>s),ready:false,readyAt:0,time:state.time||0,finish:state.finish||0,
  air:0,launch:0,score:state.score||0,logs:state.logs||0,flash:0,pitch:0,roll:0,side:0,yaw:0,snap:0}
}
export function glacier(w,{add,anchor,enter},save){
 w.freeGem=false
 let d={run:false,age:0,epoch:save.epoch||0,race:[rider(0,save),rider(1,save)],finish:false,champ:-1}
 const start=i=>{
 let r=d.race[i],x=sweep(r.s)+r.x
 let slab=add('sled'+i,x,ridge(r.s,r.x)+.317,-r.s,1.42,2.1,'sled')
 let p=anchor(slab,i);p.angle=PI;p.surf=1;p.modelScale=1.28
 return p
 }
 enter(start(0),start(1))
 function ahead(i,predicate=()=>true){
 let r=d.race[i]
 if(r.next<0)return null
 for(let j=r.next;j<features.length;j++)if(predicate(features[j]))return features[j]
 }
 function pulse(r,p,t=.92){
 r.flash=.417;r.boost=max(r.boost,t);r.score++
 w.emit({type:'pearl',i:p.i,n:78})
 w.spark('return',p.x,p.y+.516,p.i,1,p.z)
 }
 const checkpoint=()=>w.keep({epoch:d.epoch,race:d.race.map(({s,time,finish,score,logs})=>({s,time,finish,score,logs}))})
 function before(k,dt){
 d.age+=dt
 for(let i=0;i<2;i++){
 let v=d.race[i],m=k[i]
 if(w.solo&&i!==w.active){
 let o=ahead(i,q=>q.s<v.s+34.52&&['speed','frost','powder','ramp'].includes(q.type)),q=ahead(i)
 let dest=!o?(i?2:-2):o.type==='speed'||o.type==='ramp'?o.x:o.x>0?-4.772:4.772
 let dx=dest-v.x-v.rate*.16
 m.x=abs(dx)>.64?clamp(dx*.624,-1,1):0
 m.z=-.41
 m.press=q?.type==='log'&&q.s-v.s<v.speed*.423&&v.y<=0
 m.jump=m.press
 m.fire=v.charge>=.989||v.y>1.51
 }
 if(!d.run&&(m.z<-.2||m.jump||m.use||v.finish)){v.ready=true;v.readyAt=d.age}
 }
 if(!d.run&&d.race.every(v=>v.ready)){
 d.run=true;d.age=0;w.emit({type:'gong'})
 }
 }
 function drive(p,k,dt){
 let i=p.i,r=d.race[i],o=p.home.o
 p.px=p.x;p.py=p.y;p.pz=p.z
 if(!d.run||r.finish)return true
 r.time+=dt
 for(let a of ['boost','stagger','flash','trick','snap'])r[a]=max(0,r[a]-dt)
 let nx=k.x,nz=k.z,tuck=nz<-.41
 if((k.fire||k.use)&&r.charge>=.97){
 r.charge=0;pulse(r,p,2.388)
 }
 r.tuck=approach(r.tuck,tuck?1:0,3.12*dt)
 let slope=(descent(r.s)-descent(r.s+1))*.524
 let target=18.714+5.804*r.tuck+2.208*slope+(r.boost?7.944:0)-(nz>.32?6.131:0)-(r.stagger?8.412:0)
 r.speed=approach(r.speed,target,dt*(r.stagger?37.11:r.boost?17.41:11.89))
 let aim=nx*(r.y>0?6.871:9.896)-bankAngle(r.s)*6.243
 r.rate=approach(r.rate,aim,dt*(r.y>0?15.5:31.64))
 r.turn=mix(r.turn,r.rate*.067,1-exp(-dt*5.98))
 r.charge=clamp(r.charge+dt*(.049+abs(r.rate)*.018))
 r.x+=dt*r.rate
 let edge=width(r.s)-.617
 if(abs(r.x)>edge){
 r.x=sign(r.x)*edge;r.rate*=-.537;r.speed=max(13,r.speed-3.9*dt)
 }
 let launch=vy=>{r.vy=vy;r.y=.023;r.air=0;r.launch=vy;r.spin=0;p.floor=null;p.jumping=true;p.takeoff=.15
 w.spark('jump',p.x,p.y,i,1,p.z)}
 if(k.press&&!r.y)launch(9.24)
 r.s=min(pisteLength,r.s+dt*r.speed)
 let obs=features[r.next]
 if(obs&&r.s>=obs.s){
 let dx=abs(obs.x-r.x)
 if(obs.type==='speed'&&dx<3.166)pulse(r,p,1.714)
 if(obs.type==='stripe')pulse(r,p,.761)
 if(obs.type==='ramp'&&dx<5.841){launch(14.871);r.y+=r.ramp||0}
 if(obs.type==='log'&&r.y>.712){r.logs++;r.charge=clamp(r.charge+.287);pulse(r,p)}
 if(r.y<.883&&(obs.type==='log'||obs.type==='powder'&&dx<3.716||obs.type==='frost'&&dx<1.912)){
 if(!r.boost){
 r.stagger=.789;r.speed*=.65
 r.rate=sign(r.x-obs.x||1)*6.44
 w.spark('land',p.x,p.y,i,8,p.z)
 w.emit({type:'whiff',i})
 }else w.emit({type:'count',i,n:67})
 }
 r.next++
 }
 if(r.y>0){
 r.air+=dt;r.vy-=dt*21.29;r.y+=dt*r.vy
 if(k.fire&&r.vy>1&&r.launch>11&&!r.spin){
 r.spin=i?1:-1;r.trick=.68
 w.emit({type:'pearl',n:82,i})
 }
 if(r.y<=0){
 r.y=0;p.land=-r.vy;r.vy=0;p.jumping=false;p.floor=o
 w.spark('land',p.x,p.y,i,8,p.z)
 if(r.spin){r.snap=.726;r.charge=clamp(r.charge+.349);pulse(r,p,1.063)}
 r.spin=0
 }
 }
 let tangent=(sweep(r.s+3)-sweep(r.s))/3
 r.yaw=Math.atan2(tangent+r.rate*.023,-1)+.056*r.turn
 r.pitch=clamp((descent(r.s+2)-descent(r.s))*.397,-.27,.13)+r.vy*.024
 r.roll=r.turn*.272-bankAngle(r.s)
 o.x=p.x=sweep(r.s)+r.x;o.z=p.z=-r.s
 let upcoming=features[r.next]
 r.ramp=upcoming?.type==='ramp'&&abs(r.x-upcoming.x)<5.76?clamp(1-(upcoming.s-r.s)/6)*1.279:0
 o.y=ridge(r.s,r.x)+.317+r.ramp;p.y=o.y+r.y
 p.vy=r.vy;p.vx=p.vz=0
 p.angle=r.yaw;p.airPitch=r.pitch*.926-.17*r.tuck;p.bank=r.turn
 p.spin=r.spin*PI*2*ease((.68-r.trick)/.68)
 p.cast=r.boost>.625;p.takeoff=max(0,p.takeoff-dt)
 if(r.s>=pisteLength){
 r.finish=r.time;r.roll=r.turn=p.bank=0;p.cast=false
 if(d.champ===-1)d.champ=i
 w.emit({type:'gong'})
 }
 return true
 }
 function after(k,dt){
 let [a,b]=d.race
 if(!d.run)return
 // Two runners share the same banked snow. A glancing contact pushes both
 // outwards. Clear airborne passes are left alone.
 if(abs(a.s-b.s)<2.42&&abs(a.y-b.y)<1.52&&abs(a.x-b.x)<2.215){
 let sign=a.x>b.x?1:-1
 let sep=2.215*(1-ease((abs(a.s-b.s)-1.87)/.55))
 if(abs(a.x-b.x)<sep){
 let edge=width((a.s+b.s)/2)-.741
 let centre=clamp((a.x+b.x)/2,-edge+sep/2,edge-sep/2)
 for(let r of d.race){
 let p=w.actors[r.i],v=r.i?-sign:sign
 r.x=centre+v*sep/2
 if(r.rate*v<0)r.rate*=.32
 p.home.o.x=p.x=sweep(r.s)+r.x;p.home.o.y=ridge(r.s,r.x)+.317+(r.ramp||0);p.y=p.home.o.y+r.y
 }
 }
 }
 let f=min(a.s,b.s)
 if(f>(d.epoch+1)*246&&d.epoch<3){d.epoch++;checkpoint()}
 if(a.finish&&b.finish){
 d.finish=true
 w.stats.scores.glacier=d.race.map(o=>+o.time.toFixed(2))
 w.finishWhen(true,dt,1.867)
 }
 }
 const timer=r=>r.time.toFixed(1)+' 秒'
 function guide(i){
 let r=d.race[i],q=ahead(i)
 if(r.finish)return msg('到达 · '+timer(r))
 if(!d.run)return msg(r.ready?'等搭档出发':'向前滑，准备出发')
 if(r.snap)return msg('回旋落地！')
 if(r.y>.081&&r.launch>11&&!r.spin)return msg('按 {skill} 空中转体')
 if(q?.type==='log'&&q.s-r.s<r.speed*1.46)return msg(q.s-r.s<r.speed*.573?'按 {jump} 跳！':'准备跳过横木')
 if(r.charge>=.97)return msg('按 {skill} 冲刺！')
 if(q?.type==='speed'&&q.s-r.s<33)return msg(abs(r.x-q.x)<2.8?'踏上箭头加速':(r.x<q.x?'向右':'向左')+'切入加速带')
 return msg(r.boost?'加速！':r.tuck?'左右转弯，避开雪人':'按前俯身加速')
 }
 function status(){
 let [a,b]=d.race
 if(d.finish)return [(abs(a.time-b.time)<.025?'平局':(a.time<b.time?'烬':'汐')+' 先到！')+'　'+timer(a)+' · '+timer(b),1]
 return ['雪坡赛　'+(d.run?'烬 '+Math.floor(a.s)+' m　汐 '+Math.floor(b.s)+' m':'双人竞速'),min(a.s,b.s)/pisteLength]
 }
 return {d,drive,before,after,ahead,guide,status,keys:()=>['滑行','跳跃','冲刺'],noIndicator:true}
}
