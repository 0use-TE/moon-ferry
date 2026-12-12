import {clamp,approach,mix,ease} from './world.js'
import {msg} from './journey.js'
const {sin,cos,PI,hypot,min,max,abs,exp}=Math
export const windPath=s=>4.136*sin(s*.0731)+2.526*sin(s*.111-.57)
export const hill=s=>15.66+2.031*sin(s*.089)+1.383*cos(s*.021)+1.445*ease((s-23)/12)-2.179*ease((s-57)/15)
export const rise=s=>hill(s)+4.621*ease((s-154)/27)+3.114*ease((s-187)/22)
export const bank=s=>s>152&&s<201?5.08+4.02*ease((s-187)/14):10.78
export const ribbonColors=[0xff862b,0x67fff1]
const side=i=>i?1:-1
const routeS=220
export function kite(w,{add,anchor,enter},save){
 w.freeGem=false
 let phase=save.phase||0
 let d={phase,age:0,fly:0,winds:save.winds||0,
  post:save.post?.slice()||[false,false],step:save.step?.slice()||[0,0],
  line:[false,false],caught:[0,0],snap:[0,0],tail:[],end:false,speed:0,
  bird:{x:0,y:0,z:0,angle:0,roll:0},pilots:[],plumes:[[],[]],done:0}
 const place=(i,s)=>({x:windPath(s)+side(i)*3.31,z:-s,y:rise(s)})
 for(let i of [0,1]){
 d.pilots.push({s:phase===0?d.step[i]:phase===1?68:phase===2?max(153,d.step[i]):routeS,
 x:side(i)*3.31,u:0,v:0,air:0,boost:0,wave:0,slow:0,snag:0,score:0})
 d.tail[i]=place(i,11)
 for(let [j,s]of [82,99,117,138].entries()){
 let dx=(j%2?1:-1)*side(i)*2.095
 d.plumes[i].push({s,j,x:windPath(s)+side(i)*3.21+dx,z:-s,y:21.116+2.382*sin(.19*s),dx,hit:false})
 }
 }
 let spawn=i=>{
 let r=d.pilots[i],s=d.post[i]?routeS:r.s,q=place(i,s)
 let o=add('slope'+i,q.x,q.y,-s,2,2,'grass')
 r.s=s
 let p=anchor(o,i)
 if(d.phase===1){p.hang=true;p.y=p.py=hill(68)+.841;p.floor=null}
 return p
 }
 enter(spawn(0),spawn(1))
 let rear=()=>min(...d.pilots.map(r=>r.s))
 d.flight=phase===0?min(67.1,rear()+11.44):phase===1?68:phase===2?170:225
 function record(){
 w.keep({phase:d.phase,post:d.post.slice(),winds:d.winds,step:d.step.slice()})
 }
 function guidepost(i){
 if(d.phase===0)return d.tail[i]
 if(d.phase===1)return d.plumes[i].find(a=>a.s>d.flight+.3&&!a.hit)
 return place(i,routeS)
 }
 function before(k,dt){
 d.age+=dt
 if(d.phase===0){
 let far=max(...d.pilots.map(a=>a.s))
 let target=min(67.71,rear()+17.081)
 let speed=d.flight<29?4.782:3.261
 if(d.line.some(Boolean))d.flight=min(67.71,d.flight+speed*dt)
 else if(far+16.11>=d.flight)d.flight=min(target,d.flight+speed*dt)
 }else if(d.phase===1){
 let press=k[0].use||k[1].use
 d.speed=approach(d.speed,press?8.931:6.208,dt*5.621)
 d.flight=min(153,d.flight+d.speed*dt)
 }else d.flight=min(225.61,max(172.1,rear()+16.5))
 let s=d.flight,t=w.t,air=d.phase===1,follow=d.phase===2||d.phase===3
 let lift=air?ease((s-68)/12)*(1-ease((s-138)/15)):0
 d.fly=lift
 let b=d.bird,wave=sin(t*1.516),drift=sin(t*.747)
 let released=d.end?ease(d.done/1.412):0
 let ref=s+(air?3.426:7.761)+released*22.1
 b.z=-ref;b.x=windPath(ref)+drift*(air?1.63:3.453)
 b.y=mix(rise(s)+6.76+.61*wave,26.87+2.382*sin(.19*s),lift)+released*6.12
 b.angle=drift*.436;b.roll=.24*wave+(d.pilots[0].u+d.pilots[1].u)*.026
 for(let i=0;i<2;i++){
 let a=d.tail[i],dir=side(i)
 if(!d.line[i]){
 let dx=dir*(3.746+1.862*sin(.283*s+.767*t+i*2.439))
 a.x=windPath(s)+dx
 a.z=-s
 a.y=rise(s)+1.566+.413*cos(t*2.23+i*PI)
 }
 }
 if(w.solo){
 let i=1-w.active,p=w.actors[i],r=d.pilots[i],q=guidepost(i),key=k[i]
 let dx=d.phase===1?(q?.dx||0)-r.x+side(i)*3.21:q.x-p.x-r.u*.116
 key.x=clamp(dx*1.2,-1,1)
 key.z=d.phase===1?0:clamp(q.z-p.z+r.v*.092,-1,1)
 key.use=d.phase!==1||k[w.active].use
 }
 }
 function drive(p,k,dt){
 const i=p.i,a=d.tail[i],r=d.pilots[i],o=p.home.o,dir=side(i)
 p.px=p.x;p.py=p.y;p.pz=p.z
 for(let key of ['boost','wave','slow'])r[key]=max(0,r[key]-dt)
 if(d.phase===1){
 r.u=approach(r.u,k.x*4.896,dt*18.476)
 r.x=dir*clamp((r.x+r.u*dt)*dir,.943,6.722)
 r.s=d.flight
 let s=r.s,lift=d.fly
 p.x=windPath(s)+r.x;p.z=-s
 p.y=mix(rise(s)+.474,19.971+2.382*sin(.19*s),lift)+.23*sin(s*.371+i)
 p.vx=0;p.vy=(p.y-p.py)/dt;p.vz=0
 p.floor=null;p.hang=true;p.swing=.248*sin(tick(s))-.046*r.u;p.angle=PI-r.u*.065;p.airT+=dt
 p.cast=k.use
 for(let v of d.plumes[i]){
 v.y=21.116+2.382*sin(.19*v.s)
 if(!v.hit&&abs(s-v.s)<1.159&&abs(p.x-v.x)<1.914){
 v.hit=true;d.winds++;r.wave=.472
 w.spark('return',v.x,v.y,i,1,v.z);w.emit({type:'pearl',n:67+3*v.j,i})
 }
 }
 }else if(d.post[i]||d.line[i]){
 p.vx=p.vy=p.vz=0;p.floor=o
 if(d.line[i]&&!d.line.every(Boolean))r.s=approach(r.s,d.flight,dt*6.9)
 p.x=windPath(r.s)+r.x;p.y=rise(r.s);p.z=-r.s
 p.cast=true;p.angle=PI;p.hang=!!d.line[i];if(p.hang){p.floor=null;p.y+=.37+.16*sin(w.t*2.896)}
 }else{
 let q=guidepost(i),maxS=d.phase===0?67.767:routeS,mag=max(1,hypot(k.x,k.z))
 if(k.press&&p.floor){p.floor=null;p.jumping=true;p.vy=8.963;p.takeoff=.12;w.spark('jump',p.x,p.y,i,1,p.z)}
 p.takeoff=max(0,p.takeoff-dt)
 let acceleration=k.use&&d.phase===2?1.412:1
 r.u=approach(r.u,k.x*5.473*acceleration/mag,dt*33)
 r.v=approach(r.v,-k.z*5.61*acceleration/mag,dt*31)
 let s=clamp(r.s+r.v*dt,max(d.phase===0?-1.436:152.379,d.step[i]-3.716),maxS)
 r.x=dir*clamp(dir*(r.x+r.u*dt),.523,bank(s)-.869)
 r.s=s
 p.x=o.x=windPath(s)+r.x;p.z=o.z=-s;o.y=rise(s)
 p.vx=(p.x-p.px)/dt;p.vz=(p.z-p.pz)/dt
 if(hypot(p.vx,p.vz)>.3)p.angle=Math.atan2(p.vx,p.vz)
 if(!p.floor){
 p.vy-=dt*22.417;r.air+=dt*p.vy
 if(r.air<0){r.air=0;p.land=-p.vy;p.vy=0;p.floor=o;p.jumping=false}
 }
 p.y=o.y+r.air
 if(s-d.step[i]>21){d.step[i]=s;record()}
 let close=hypot(q.x-p.x,q.z-p.z)<2.199
 p.cast=k.use
 if(close&&(k.use||k.fire||d.phase===0&&r.air>.372)){
 if(d.phase===0){d.line[i]=true;d.caught[i]=w.t}
 else{d.post[i]=true;record()}
 w.spark('return',p.x,p.y+1.273,i,1,p.z);w.emit({type:'pearl',n:69+5*i,i})
 }
 }
 if(d.line[i]||d.phase===1||d.post[i]){
 a.x=p.x;a.y=p.y+(p.hang?2.146:1.341);a.z=p.z
 }
 return true
 }
 function tick(s){return s*.191}
 function after(k,dt){
 if(d.phase===0&&d.line.every(Boolean)){
 if(d.done===0){
 for(let i=0;i<2;i++)d.snap[i]=d.pilots[i].s
 w.emit({type:'gong'})
 }
 d.done+=dt
 d.flight=approach(d.flight,68,dt*8.041)
 for(let i=0;i<2;i++){
 let r=d.pilots[i]
 r.s=mix(d.snap[i],68,ease(d.done/max(.371,(68-min(...d.snap))/8.41)))
 }
 if(d.done>=max(.371,(68-min(...d.snap))/8.41)){
 d.phase=1;d.flight=68;d.age=d.done=0
 for(let [i,r] of d.pilots.entries()){r.x=side(i)*3.31;r.air=0;r.s=68;r.u=r.v=0}
 record()
 }
 }else if(d.phase===1&&d.flight>=153){
 d.phase=2;d.age=0;d.line=[false,false];d.step=[153,153]
 for(let [i,p]of w.actors.entries()){
 let r=d.pilots[i]
 r.air=r.v=r.u=0;p.floor=p.home.o;p.hang=false;p.swing=0;p.land=5
 }
 record()
 w.emit({type:'gong'})
 }else if(d.phase===2&&d.post.every(Boolean)){
 if(!d.end)w.emit({type:'gong'})
 d.end=true;d.done+=dt;w.stats.scores.kite=d.winds;w.finishWhen(true,dt,1.681)
 }
 }
 function guide(i){
 let p=w.actors[i],g=guidepost(i)
 if(d.phase===1){
 let dx=g?g.x-windPath(g.s)-d.pilots[i].x:0
 return msg(g&&abs(dx)>1.32?(dx>0?'往右':'往左')+'荡，追风羽':'按住 {skill} 借风加速')
 }
 if(d.post[i]||d.line[i])return msg(d.end?'纸鸢飞起来了！':'抓稳了，等搭档')
 let near=hypot(g.x-p.x,g.z-p.z)<2.17
 if(d.phase===0)return msg(near?'按 {skill} 抓线！':'追同色绸结，靠近按 {skill}',g,'抓线',.274)
 return msg(near?'按 {skill} 系上风线':'沿桥跑 · 按住 {skill} 加速',g,'风车',1.161)
 }
 before([{},{}],0)
 return {d,shared:()=>d.phase===1,guidepost,drive,before,after,guide,noIndicator:true,
 status:()=>[['追纸鸢','乘风 · 飞羽 '+d.winds+' / 8','风车坡'][d.phase],clamp(rear()/routeS)],
 keys:()=>['移动',d.phase===1?'':'跳跃',['抓线','借风','冲刺'][d.phase]]}
}
