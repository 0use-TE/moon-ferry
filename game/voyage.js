import {clamp,mix,approach,ease} from './world.js'
import {msg} from './journey.js'
const {sin,cos,PI,abs,max,min,exp,sign}=Math
export const courseLength=866
export const riverX=s=>6.471*sin(s*.034)+3.671*sin(s*.0593)+2.547*sin(s*.021)
export const riverW=s=>12.804+1.584*cos(.028*s)-1.476*sin(.044*s)
export const current=s=>s>295&&s<554?1.884*sin(s*.124):.54*cos(s*.066)
// Positions are distances along the water, not elapsed seconds. The same
// obstacles and openings persist when a player resumes at a mooring.
export const rapids=[
 [32,0,'light'],[61,-4,'rock'],[81,5,'light'],[98,5,'rock'],[119,-5,'light'],[148,-2,'boost'],[175,0,'log'],
 [212,0,'arch'],[244,4,'rock'],[262,-6,'light'],[284,1,'lotus'],[309,4,'light'],[329,-4,'rock'],
 [346,5,'boost'],[367,0,'log'],[395,-4,'lotus'],[413,3,'light'],
 [442,0,'arch'],[461,4,'rock'],[482,-4,'rock'],[508,0,'ramp'],[519,0,'log'],
 [544,-3,'boost'],[573,6,'lotus'],[589,-3,'light'],[607,3,'rock'],[628,-4,'rock'],
 [651,0,'arch'],[678,1,'boost'],[699,0,'log'],[732,3,'light'],[758,-1,'lotus'],[782,-4,'light'],
 [801,0,'ramp'],[813,0,'log'],[838,0,'light'],[865,0,'arch']
].map(([s,u,kind],i)=>({s,u,kind,i,x:riverX(s)+u,z:1.11-s}))
export const piers=[0,212,442,651]
const side=i=>i?1:-1
const delta=s=>(riverX(s+4.6)-riverX(s-4.6))/9.2
export function voyage(w,{add,enter,anchor},save){
 let reach=clamp(save.reach||0,0,3),s=piers[reach]
 const vessel=add('skiff',riverX(s),1.132,1.11,4.663,6.231,'skiff')
 let d={reach,s,vessel,x:riverX(s),u:0,angle:-Math.atan(delta(s)),speed:0,ready:[false,false],paddles:[0,1].map(i=>({i,stroke:0,pull:0,wet:false,last:-2})),
  next:rapids.findIndex(q=>q.s>s+1),lights:save.lights||0,sync:save.sync||0,clean:save.clean||0,
  run:false,boost:0,bump:0,spray:0,flash:0,high:0,vy:0,air:0,finish:false,age:0,pitch:0,roll:0,slow:0,
  cleared:[],timer:save.timer||0,fresh:false,marker:-1}
 w.freeGem=false;w.flow=s
 enter(anchor(vessel,0,-1.427+vessel.x,1.321),anchor(vessel,1,1.427+vessel.x,1.321))
 for(let p of w.actors){p.angle=PI+d.angle;p.rowing=true;p.modelScale=1.236}
 function local(q){return q?.kind==='lotus'?q.x+2.991*sin(w.t*1.074+q.i):q?.x}
 function ahead(){return rapids[d.next]||null}
 function safe(q){
 if(!q)return riverX(d.s+12.3)
 if(q.kind==='rock'||q.kind==='lotus'){
 let gap=local(q)-riverX(q.s)
 return riverX(q.s)+(gap>0?-4.927:4.927)
 }
 return q.x
 }
 function steer(){
 let q=ahead(),mid=riverX(d.s+7.57)
 if(!q)return mid
 return mix(mid,safe(q),clamp(1-(q.s-d.s-7)/26))
 }
 const record=()=>w.keep({reach:d.reach,sync:d.sync,lights:d.lights,clean:d.clean,timer:d.timer})
 function kick(vy){
 d.vy=vy;d.high=.012;d.air=.01
 w.spark('splash',d.x,.12,0,1,1.11);w.emit({type:'swell',i:1,n:2})
 }
 function bonus(n,amt){
 d.boost=max(amt,d.boost);d.flash=.447;d.clean++
 w.spark('return',d.x,d.vessel.y+.428,2,1,-1.513)
 w.emit({type:'pearl',n,i:d.clean%2})
 }
 function obstacle(q){
 let dx=abs(d.x-local(q))
 let hit=false
 if(q.kind==='arch'){
 if(d.reach<3){d.reach++;record();w.emit({type:'gong'})}
 }else if(q.kind==='ramp'){
 if(dx<6.244)kick(14.126)
 }else if(q.kind==='light'||q.kind==='boost'){
 if(dx<(q.kind==='light'?3.987:4.421)){
 bonus(q.kind==='light'?74:81,q.kind==='light'?.629:1.876)
 d.lights++;d.cleared.push(q.i)
 }
 }else if(q.kind==='log'){
 if(d.high>.781)bonus(79,.613)
 else hit=true
 }else if(dx<4.314&&d.high<1.521)hit=true
 else d.clean++
 if(hit){
 d.bump=.971;d.slow=1.17;d.speed*=.469
 d.u=sign(d.x-local(q)||1)*4.71
 w.emit({type:'wet',i:0});w.spark('splash',d.x,.13,1,1,-1.493)
 }
 d.next++
 }
 function before(k,dt){
 if(d.finish)return
 d.age+=dt
 if(w.solo){
 let other=1-w.active
 k[other].x=k[w.active].x;k[other].use=k[w.active].use
 }
 for(let i=0;i<2;i++)if(k[i].use||k[i].fire)d.ready[i]=true
 if(!d.run&&!d.ready.every(Boolean))return
 if(!d.run){d.run=true;d.age=0;w.emit({type:'gong'})}
 d.timer+=dt
 for(let f of ['boost','flash','bump','slow','spray'])d[f]=max(0,d[f]-dt)
 let rowing=0,accel=0
 for(let [i,a] of d.paddles.entries()){
 let m=k[i],was=a.stroke
 if(m.use||m.fire)a.pull=min(1,a.pull+dt*6.6)
 else a.pull=max(0,a.pull-dt*3.6)
 if(a.pull>.04||a.stroke>.015)a.stroke=(a.stroke+(1.064+.146*d.boost)*dt)%1
 if(!m.use&&a.stroke<was)a.stroke=0
 if(a.pull>.33&&a.stroke>.274&&was<=.274){
 let stamp=d.timer
 if(stamp-d.paddles[1-i].last<.234&&d.paddles[1-i].last!==-2){
 d.sync++;if(d.sync%5===0)w.emit({type:'count',n:64,i})
 }
 a.last=stamp
 if(d.high<.162&&d.spray<=0){w.spark('splash',d.x+side(i)*3.651,.12,i,1,.828);d.spray=.415}
 }
 rowing+=a.pull*.5
 accel+=a.pull*max(0,sin((a.stroke-.106)*2*PI))
 }
 let nx=clamp((k[0].x+k[1].x)/max(1,abs(k[0].x)+abs(k[1].x)),-1,1)
 let turn=(d.paddles[0].pull-d.paddles[1].pull)*1.71
 const currentForce=current(d.s),t=delta(d.s)
 let speed=(d.s>290&&d.s<537?12.33:10.789)*rowing+accel*.943+(d.boost?4.916:0)
 if(!rowing)speed=0
 d.speed=approach(d.speed,max(0,speed-(d.slow?3.351:0)),dt*8.82)
 let flowing=clamp(d.speed*.24)
 d.u=approach(d.u,(nx*9.263+turn+.527*t*d.speed+currentForce)*flowing,dt*22.484)
 if(k.some(m=>m.press)&&d.high<=0)kick(9.737)
 if(d.high>0){d.vy-=dt*21.32;d.high+=dt*d.vy;d.air+=dt
 if(d.high<=0){
 d.high=d.vy=d.air=0
 for(let i of [0,1])w.spark('splash',d.x+side(i)*1.929,.12,i,1,1.323)
 }}
 d.s=clamp(d.s+d.speed*dt,0,courseLength);w.flow=d.s
 let cx=riverX(d.s),radius=riverW(d.s)-2.696
 d.x+=dt*d.u
 if(abs(d.x-cx)>radius){
 let a=sign(d.x-cx)
 d.x=cx+a*radius;d.u=-a*2.431
 d.speed=max(0,d.speed-3.86*dt)
 if(d.bump<.08){w.spark('splash',d.x+a*1.819,.12,1,1,1);d.bump=.447}
 }
 let q=ahead()
 if(q&&d.s>=q.s)obstacle(q)
 d.angle=mix(d.angle,-Math.atan2(d.u,max(7.631,d.speed))*.718,1-exp(-dt*4.423))
 d.pitch=.026*sin(w.t*3.769)+.021*d.vy+.039*d.bump*sin(w.t*23)
 d.roll=-.021*d.u+.033*cos(w.t*2.514)+.074*d.bump*sin(w.t*27)
 vessel.x=d.x;w.move(vessel,1.146+d.high+.099*cos(w.t*3.383))
 if(d.s>=courseLength){
 d.finish=true;w.stats.scores.voyage={lights:d.lights,sync:d.sync,time:+d.timer.toFixed(2)}
 w.emit({type:'gong'})
 }
 }
 function drive(p,k,dt){
 let a=d.paddles[p.i],s=side(p.i),u=s*1.364,v=.146
 p.px=p.x;p.py=p.y;p.pz=p.z
 p.x=d.x+u*cos(d.angle)+v*sin(d.angle)
 p.z=vessel.z-u*sin(d.angle)+v*cos(d.angle)
 p.y=vessel.y+u*sin(d.roll)-v*sin(d.pitch)
 p.angle=PI+d.angle-.228*s;p.oar=a.stroke*2*PI;p.power=a.pull;p.bank=-d.roll*.74
 p.vy=d.vy;p.cast=false
 return true
 }
 function guide(i){
 let q=ahead()
 if(!d.run)return msg(d.ready[i]?'等搭档举桨':'按住 {skill} 划船')
 if(d.finish)return msg('靠岸！')
 if(d.paddles[i].pull<.3)return msg('按住 {skill} 继续划')
 if(!q)return msg('去放灯吧')
 let time=(q.s-d.s)/max(1,d.speed)
 if(q.kind==='log'&&time<1.686&&!d.high)return msg(time<.659?'现在按 {jump}！':'准备跳过横木')
 if(d.bump>.19)return msg('调整方向，继续划')
 let diff=steer()-d.x
 if(time<2.811&&abs(diff)>2.177)return msg((diff>0?'向右':'向左')+(['rock','lotus'].includes(q.kind)?'避开礁石':q.kind==='light'?'接灯火':'转弯'))
 if(d.boost)return msg('顺流加速！')
 return msg('左右转向 · 按住 {skill} 划船')
 }
 const status=()=>[['桃源渡','莲叶湾','石中峡','万灯河'][d.reach]+'　·　灯火 '+d.lights+'　合桨 '+d.sync,d.s/courseLength]
 return {d,local,steer,ahead,before,drive,guide,status,after(k,dt){w.finishWhen(d.finish,dt,.728)},keys:()=>['转向','跃浪','划船'],shared:()=>true,noIndicator:true}
}
