import {clamp,mix,ease,approach} from './world.js'
import {msg,who,direction,distance} from './journey.js'
const {sin,cos,PI,abs,min,max,hypot,sign}=Math
const side=i=>i?1:-1
// Heights are the walking surfaces. Rotation of a wheel is applied only
// while grounded, so jumping off it releases the character along a tangent.
// Runways are long enough to let both players rescue one another independently.
const track=[
 ['entry',6,12,5,7,7],['gear',6,5.411,5.43,5.863],['gear',8.229,-.28,6,5.781],
 ['gear',6.491,-6.3,6.612,6.021],['windup',5.857,-12.781,6.96,7.227,6.834],
 ['fold',5.857,-22.01,6.96,4.587,12.631],['race',5.857,-40.41,6.96,8.385,24.271],
 ['spring',6.181,-55.42,7.238,5.48],['workshop',6.181,-63.471,11.241,7.161,7.231],
 ['runner',7.635,-71.114,11.462,6.381],
 ['runner',6.311,-77.341,12.051,6.348],
 ['frame',5.751,-84.566,12.384,7.147,7.29],
 ['line',5.751,-99.31,12.384,8.261,22.73],
 ['spring',5.751,-113.983,12.596,5.898],['bell',5.751,-122.316,16.69,8.436,7.19]
]
const last=track.length-1
export function tower(w,{add,anchor,enter},save){
 w.freeGem=false
 let d={at:save.at?.slice()||[0,0],lanes:[[],[]],plates:save.plates?.slice()||[false,false],timers:[0,0],
 frozen:[0,0],phase:[0,0],arms:[[],[]],rebound:[null,null],start:[false,false],bump:[0,0],end:[false,false],cogs:0,slow:[0,0],flash:[0,0]}
 const saved=()=>w.keep({at:d.at.slice(),plates:d.plates.slice()})
 for(let i=0;i<2;i++){
 for(let [j,[kind,x,z,y,width,depth]] of track.entries()){
 let on=kind!=='fold'||d.plates[1-i]
 let o=add('tower'+i+'-'+j,x*side(i),y,z,width,depth||width,kind,on)
 o.rider=i;o.j=j;o.cx=o.x;o.turn=0;o.roll=0;o.spin=j%2?1:-1
 if(!depth)o.radius=width*.5
 d.lanes[i].push(o)
 }
 for(let [u,z]of [-34.733,-44.781,-93.531,-104.545].entries()){
 let deck=d.lanes[i][u<2?6:12]
 d.arms[i].push({x:deck.x,y:deck.y,z,u,i,deck,ang:0,phase:u*1.81+i*1.391,flash:0})
 }
 }
 const spawn=i=>anchor(d.lanes[i][d.at[i]],i)
 enter(spawn(0),spawn(1))
 const current=i=>d.lanes[i][d.at[i]]
 const goal=i=>d.lanes[i][min(last,d.at[i]+1)]
 const active=i=>d.lanes[i][d.at[i]].type
 function before(k,dt){
 for(let i=0;i<2;i++){
 let p=w.actors[i]
 d.bump[i]=max(0,d.bump[i]-dt);d.flash[i]=max(0,d.flash[i]-dt)
 const brake=k[i].use||(!w.solo&&k[1-i].use)
 d.slow[i]=approach(d.slow[i],brake?1:0,dt*3.96)
 const velocity=1-d.slow[i]*.914
 d.phase[i]+=dt*velocity
 for(let o of d.lanes[i]){
 if(o.type==='runner'){
 let f=.892+.197*o.j
 o.x=mix(o.cx+1.27*sin(d.phase[i]*f+o.j),o.cx,d.slow[i])
 }
 if(o.type==='gear')o.turn+=dt*o.spin*velocity*.793
 if(o.type==='line'||o.type==='race')o.roll+=dt*velocity*1.692
 }
 for(let a of d.arms[i]){
 a.flash=max(0,a.flash-dt)
 if(a.u>1){
 a.ang=d.phase[i]*2.44
 a.x=a.deck.x;a.y=a.deck.y+.358-.994*ease(d.slow[i])+.153*sin(a.ang)
 continue
 }
 let q=d.phase[i]*1.476+a.phase
 // The common escapement draws the weights to the outside as it slows.
 a.ang=mix(.576*sin(q),side(i)*.692,ease(d.slow[i]))
 a.x=a.deck.x+7.721*sin(a.ang)
 a.y=a.deck.y+8.751-7.721*cos(a.ang)
 }
 }
 }
 function prepare(p,k){
 let i=p.i,o=p.floor
 if(o?.type==='spring'&&d.at[i]===o.j&&(p.tap||k.press||k.jump)){
 let q=goal(i)
 d.rebound[i]={x:p.x,y:p.y,z:p.z,time:0,q}
 p.floor=null;p.coyote=0;p.vy=13.703;p.jumping=true;p.takeoff=.117;p.tap=0
 w.emit({type:'swell',i,n:1})
 w.spark('rise',p.x,p.y,i,1,p.z)
 }
 }
 function drive(p,k,dt){
 let i=p.i,s=d.rebound[i]
 if(!s)return false
 p.px=p.x;p.py=p.y;p.pz=p.z
 s.time+=dt
 let u=clamp(s.time/1.41),to=s.q
 p.x=mix(s.x,to.x,u);p.z=mix(s.z,to.z,u)
 p.y=mix(s.y,to.y,u)+sin(PI*u)*4.517
 p.vx=(p.x-p.px)/dt;p.vy=(p.y-p.py)/dt;p.vz=(p.z-p.pz)/dt
 p.angle=PI;p.airT+=dt
 if(u>=1){
 p.floor=to;p.vx=p.vy=p.vz=0;p.jumping=false;p.land=10.4
 d.rebound[i]=null;w.spark('land',p.x,p.y,i,10,p.z)
 }
 return true
 }
 function adjust(p,k,dt){
 let i=p.i,o=p.floor
 if(d.rebound[i])return
 if(k.use&&o)p.cast=true
 if(o?.type==='windup'&&!goal(i).on)p.z=max(p.z,o.z-2.794)
 if(o?.type==='gear'){
 let dx=p.x-o.x,dz=p.z-o.z,t=dt*o.spin*(1-d.slow[i]*.914)*.793
 p.x=o.x+dx*cos(t)+dz*sin(t);p.z=o.z+dz*cos(t)-dx*sin(t)
 }
 if(o?.type==='fold'||o?.type==='race'||o?.type==='line'){
 let half=o.w*.5-.236
 p.x=clamp(p.x,o.x-half,o.x+half)
 if(o.type!=='fold'&&k.z<-.2&&p.z>o.z-o.d*.5+2.428)p.z-=dt*1.69*(1-.914*d.slow[i])
 }
 if(o?.type==='bell'){
 p.x=clamp(p.x,o.x-3.75,o.x+3.75);p.z=clamp(p.z,o.z-2.58,o.z+3.265)
 }
 if(o?.type==='spring')p.z=max(o.z-1.798,p.z)
 if(o?.type==='runner'&&abs(p.x-o.x)>2.68&&abs(k.x)<.13)p.x=mix(p.x,o.x,.012)
 // Landing assistance takes over only near the next rim.
 if(!o&&p.jumping&&k.z<-.3&&!d.rebound[i]){
 let q=goal(i),delta=q.x-p.x
 if(abs(q.z-p.z)<4.972&&abs(delta)<4.677&&abs(k.x)<.633)p.x+=clamp(delta,-1.276,1.276)*dt*1.614
 }
 }
 function after(k,dt){
 for(let i=0;i<2;i++){
 let p=w.actors[i],o=p.floor,m=k[i]
 if(p.sleep||d.rebound[i])continue
 let q=current(i)
 if(o&&o.j>d.at[i]){
 d.at[i]=o.j
 w.checkpoint(p,o);p.home.follow=true
 q=o;saved()
 if(o.type==='runner'||o.type==='workshop')w.emit({type:'pearl',i,n:56+o.j})
 }
 if(o?.type==='windup'&&!d.plates[i]&&(m.use||p.request)){
 d.plates[i]=true;w.act(i,.516);let bridge=d.lanes[1-i][5]
 w.materialize(bridge,i,.093)
 w.spark('link',o.x,o.y+1,i,{x:bridge.x,y:bridge.y+.632,z:bridge.z,delay:.529},o.z)
 w.emit({type:'gong'});saved()
 }
 for(let a of d.arms[i]){
 if(abs(p.z-a.z)>1.373||d.bump[i]||a.flash)continue
 if(!m.use&&(a.u>1?abs(a.z-p.z)<.579:hypot(a.x-p.x,a.z-p.z)<1.654)&&p.y<a.y+.311&&d.slow[i]<.721){
 w.spark('return',p.x,p.y+.989,i,1,p.z)
 d.bump[i]=1.611;a.flash=.726
 p.vz=2.951;p.vy=4.328;p.floor=null;p.z+=.432;p.jumping=false
 }
 }
 if(o?.type==='bell'&&(m.use||p.request)&&!d.end[i]){
 d.end[i]=true;d.flash[i]=1;w.act(i,.61);w.spark('beacon',o.x,o.y+2.617,i,1,o.z-2.515);w.emit({type:'gong'})
 }
 }
 w.finishWhen(d.end.every(Boolean),dt,.986)
 }
 function guide(i,yaw){
 let p=w.actors[i],q=goal(i),o=current(i),name=o.type
 if(name==='windup'&&!d.plates[i])return msg('按 {skill} 展开对岸的桥')
 if(name==='windup'&&!q.on)return who(w,1-i,'等搭档放桥')
 if(name==='bell')return d.end[i]?who(w,1-i,'等搭档敲钟'):msg('按 {skill} 敲响晨钟')
 if(name==='spring')return msg(d.rebound[i]?'飞向高台':'按 {jump} 借弹簧升空')
 if(name==='race'||name==='line'||name==='fold'){
 if(name==='line'&&p.z>o.z-o.d*.5+1.389)return msg(d.slow[i]>.61?'趁横杆落下，往前跑':'跳过横杆，或按住 {skill} 压低它')
 if(p.z>o.z-o.d*.5+1.389)return msg(name==='fold'?'跑过折桥':d.slow[i]>.64?'摆锤移开了，向前跑':'按住 {skill} 让摆锤慢下来')
 }
 let tag=q.type==='windup'?'放桥':q.type==='spring'?'弹簧':q.type==='runner'?'滑轮':'落点'
 if(!p.floor)return msg('朝'+direction(p,q,yaw)+'落下',q,tag,.39)
 if(name==='windup'||name==='fold')return msg('向前跑',q,'桥',.32)
 if(name==='gear'||q.type==='runner')return msg('按住 {skill} 减速，向'+direction(p,q,yaw)+'跳',q,tag,.419)
 return msg('向'+direction(p,q,yaw)+'跑跳',q,tag,.23)
 }
 return {d,current,goal,guide,before,prepare,adjust,drive,after,drain:p=>current(p.i).y-4.696,
 camera:{pitch:.533,radius:9.623,ahead:2.186,fov:57.851,air:true},
 keys:i=>['移动','跳跃',active(i)==='windup'?'放桥':active(i)==='bell'?'敲钟':'减速'],
 status:()=>['入钟楼　'+(d.at.every(n=>n===last)?'敲响晨钟':'穿越发条'),(d.at[0]+d.at[1])/(last*2)]}
}
