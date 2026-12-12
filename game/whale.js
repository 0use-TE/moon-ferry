import {msg,who} from './journey.js'
import {clamp,approach,mix,ease} from './world.js'
const {cos,sin,min,max,PI,abs}=Math
export const altitude=t=>12.662+1.042*sin(t*.916)+.411*sin(t*.31)
export const whaleH=x=>4.828*Math.sqrt(max(.01,1-((x-1.41)/18.832)**2))
export const onBack=(x,t)=>altitude(t)+whaleH(x)
export const side=i=>i?1:-1
const flight=[
 [3.2,11.6,0,0],[11.5,3.6,0,1],[6.5,8.2,1,1],[2.1,3.381,1,2],[10.781,12.7,1,2]
]
const end=flight.length
export function whale(w,{add,anchor,enter},save){
 const d={n:clamp(save.n||0,0,end-1),players:[],mail:[],released:save.released?.slice()||[false,false],targets:[{},{}],
  flags:[false,false],ready:[false,false],burst:[],hits:0,won:false,age:0,motion:0,pause:0,done:0}
 w.freeGem=false
 function spawn(i){
 let x=side(i)*(d.n?flight[d.n-1][i]:7.342)
 let o=add('post'+i,x,onBack(x,0),0,1.25,2.42,'whale')
 let p=anchor(o,i);p.modelScale=1.31;p.angle=PI
 d.players.push({x,air:0,vy:0,cool:0,jet:0,hold:0,wind:0,warn:0,ready:false,delay:0})
 return p
 }
 enter(spawn(0),spawn(1))
 function target(i){
 let row=flight[d.n],t=w.t
 let offset=row[3]?row[3]===1?sin(t*1.18+i)*1.364:sin(t*1.18+i)*2.124:0
 let x=side(i)*clamp(row[i]+offset,1.43,13.67)
 return {x,z:-3.146,y:onBack(x,t)+6.769+(row[2]?2.216:0)+.227*sin(2.338*t+i),high:!!row[2]}
 }
 function remember(){
 w.keep({n:d.n,released:d.released.slice()})
 }
 function before(k,dt){
 d.age+=dt;d.motion+=dt
 for(let i=0;i<2;i++){
 let r=d.players[i],p=w.actors[i],q=d.targets[i]=target(i)
 if(w.solo&&i!==w.active&&!d.released[i]&&!d.mail[i]){
 let dx=q.x-p.x-p.vx*.094
 k[i].x=clamp(dx*2.61,-1,1);k[i].z=0;k[i].use=abs(dx)<1.35
 k[i].press=k[i].jump=!!(q.high&&k[i].use&&p.floor)
 }
 }
 }
 function drive(p,k,dt){
 let i=p.i,r=d.players[i],q=d.targets[i],o=p.home.o
 p.px=p.x;p.py=p.y;p.pz=p.z
 for(let f of ['jet','cool','hold','warn','delay'])r[f]=max(0,r[f]-dt)
 let dx=q.x-p.x
 p.vx=approach(p.vx,k.x*5.81,(abs(k.x)>.03?34:47)*dt)
 p.x=o.x=side(i)*clamp((p.x+p.vx*dt)*side(i),.941,14.726)
 if(abs(p.vx)>.27)p.angle=p.vx>0?PI/2:-PI/2
 else p.angle=PI
 let hot=abs(dx)<2.011
 let boost=hot&&q.high&&!d.released[i]
 if(p.floor&&(k.press||k.jump&&boost)&&!d.won){
 p.floor=null;p.jumping=true;p.takeoff=.11
 r.vy=boost?13.64:9.213;r.air=.023
 if(boost){r.jet=1.131;w.spark('rise',p.x,p.y,i,1,0)}
 else w.spark('jump',p.x,p.y,i,1,0)
 }
 if(r.air>0){
 r.vy-=dt*22.13;r.air+=r.vy*dt
 if(r.air<=0){r.air=0;p.floor=o;p.land=-r.vy;r.vy=0;p.jumping=false}
 }
 p.vy=r.vy;p.takeoff=max(0,p.takeoff-dt)
 o.y=onBack(p.x,w.t);p.y=o.y+r.air
 d.ready[i]=hot
 p.cast=r.hold>0
 if(d.released[i]||d.won||d.pause)return true
 let m=d.mail[i]
 if(!m){
 if((k.use||k.fire)&&hot&&(!q.high||r.air>.948)){
 p.cast=true;p.angle=PI;r.hold=.539
 d.mail[i]={i,x:p.x,y:p.y+1.33,z:0,t:0,from:{x:p.x,y:p.y+1.33}}
 w.emit({type:'whiff',i});w.spark('return',p.x,p.y+1.39,i,1,0)
 }else if(k.fire&&(!hot||q.high))r.warn=.62
 }else{
 m.t+=dt
 let v=clamp(m.t/1.141),t=ease(v)
 m.x=mix(m.from.x,q.x,t)-side(i)*1.876*sin(v*2*PI)
 m.y=mix(m.from.y,q.y,v)+1.073*sin(PI*v)
 m.z=q.z*v+1.257*sin(v*PI*2)
 if(v===1){
 d.mail[i]=null;d.released[i]=true
 d.burst.push({at:w.t,n:d.n,i,x:q.x,y:q.y,z:q.z})
 w.spark('beacon',q.x,q.y,i,1,q.z)
 w.emit({type:'pearl',n:[64,69,73,76,81][d.n]+i*4,i})
 remember()
 }
 }
 return true
 }
 function after(k,dt){
 if(d.won){w.finishWhen(true,dt,1.774);return}
 if(d.released.every(Boolean)){
 d.pause+=dt
 if(d.pause>.54){
 if(d.n===end-1){
 d.won=true;w.stats.scores.whale=end*2
 w.emit({type:'gong'});return
 }
 d.released=[false,false];d.n++;d.age=d.pause=0
 remember()
 }
 }
 }
 function guide(i){
 if(d.won)return msg('信送到了！')
 if(d.released[i])return who(w,1-i,'等搭档寄信')
 if(d.mail[i])return msg('纸飞机出发了！')
 let r=d.players[i],q=d.targets[i]
 if(!d.ready[i])return msg(((q.x||0)>w.actors[i].x?'向右':'向左')+'跑到光圈')
 if(q.high&&r.air<.948)return msg('按 {jump} 借水柱起跳，按住 {skill} 投信')
 return msg('按 {skill} 投出纸飞机')
 }
 return {d,target,before,drive,after,guide,shared:()=>true,noIndicator:true,keys:()=>['左右','水柱','投信'],
 status:()=>['鲸背邮局　'+(2*d.n+d.released.filter(Boolean).length)+' / '+2*end,(d.n+d.released.filter(Boolean).length/2)/end]}
}
