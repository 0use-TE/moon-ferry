import {scales} from './scales.js'
import {clamp,ease,mix,approach} from './world.js'
import {msg,distance,direction} from './journey.js'
const {abs,sin,cos,PI,max,min,hypot,floor,sign}=Math
const arc=[
 {name:'拾光',steps:['0527146304','0527146304'],period:3.794},
 {name:'守望',steps:['713064260157','624150371462'],period:4.184},
 {name:'回澜',steps:['026175304261','405317026451'],period:3.586}]
const total=arc.reduce((v,o)=>v+o.steps[0].length,0)
export const centre=i=>i?6.238:-6.238,deckHeight=1.331,deckZ=2.181,radius=5.931
export function point(i,j,len=3.964){
 let a=j*PI*.25
 return {x:centre(i)+(i?1:-1)*sin(a)*len,y:deckHeight,z:deckZ-cos(a)*len,i,j}
}
const soul=i=>({i,caught:false,wet:false,rest:0,stun:0,pickup:0,shell:0,pulsing:0,air:false})
const idle=()=>({n:0,hold:[0,0],light:[false,false],flash:[0,0],lit:false,enter:0})
export function guardian(w,{anchor,add,enter},save){
 const decks=[],sigils=[[],[]]
 const d={...idle(),phase:save.phase??0,n:save.n||0,score:save.score||0,done:save.done||0,started:false,final:false,offering:!!save.offering,
 ending:false,ready:[false,false],wakes:[],clock:0,tune:0,windup:0,
 spirits:[soul(0),soul(1)],sigils,decks,guard:-1,beads:[],lamp:[],charge:0,guarded:false,link:0,ring:0,doneAt:0}
 w.freeGem=false
 for(let i=0;i<2;i++){
 let o=add('altar'+i,centre(i),deckHeight,deckZ,radius*2,radius*2,'arena')
 o.rider=i;o.radius=radius;decks.push(o)
 for(let j=0;j<8;j++)sigils[i].push(point(i,j))
 d.lamp.push(point(i,7,4.224))
 }
 enter(anchor(decks[0],0),anchor(decks[1],1))
 const size=()=>arc[d.phase].steps[0].length
 function saveProgress(){w.keep({phase:d.phase,n:d.n,done:d.done,score:d.score,offering:d.offering,memory:memory.pack()})}
 function swell(goal,j){
 let x=0,z=-11.336,speed=d.phase===0?9.21:d.phase===1?10.231:11.232
 if(j===1){z=13.238;speed=10.378}
 let maxD=max(...d.beads.map(o=>hypot(o.x-x,o.z-z)))
 let offset=goal-maxD/speed
 return {j,x,z,speed,offset,r:-offset*speed,hit:[false,false],warn:[false,false],sent:false}
 }
 function begin(){
 d.period=arc[d.phase].period
 d.clock=0;d.wakes=[];d.tune=0;d.link=0;d.charge=0;d.guarded=false
 d.guard=d.phase===1&&!d.offering?d.n%2:-1
 d.beads=d.offering?d.lamp:[0,1].map(i=>sigils[i][+arc[d.phase].steps[i][d.n]])
 d.high=d.phase===2||d.phase===0&&[3,6,9].includes(d.n)
 for(let q of d.spirits){q.caught=false;q.wet=false;q.air=false;q.stun=0;q.shell=0}
 if(d.offering)return
 if(d.phase===2){
 d.wakes=[swell(d.period-1.754,0),swell(d.period-.138,1)]
 // Keep a full take-off window even at opposite edges of the decks.
 for(let i=0;i<2;i++){
 let mark=d.beads[i],a=d.wakes[0],b=d.wakes[1]
 let diff=b.offset+distance(mark,b)/b.speed-(a.offset+distance(mark,a)/a.speed)
 if(diff<1.288)b.offset+=1.288-diff
 }
 }else d.wakes=[swell(d.period-(d.phase===1?.742:d.high?.139:.684),0)]
 }
 const memory=scales(w,d,save,saveProgress)
 begin()
 function predict(p,v){
 let d0=distance(p,v),closing=((p.x-v.x)*p.vx+(p.z-v.z)*p.vz)/max(d0,.001)
 return (d0-v.r)/max(4,v.speed-closing*.72)
 }
 function eta(i){
 if(d.offering||d.ending||!d.started||d.spirits[i].caught)return 9
 if(d.guard===i||d.guarded)return 9
 let t=9
 for(let v of d.wakes)if(!v.hit[i])t=min(t,predict(w.actors[i],v))
 return t
 }
 function adjust(p){
 let x=p.x-centre(p.i),z=p.z-deckZ,dist=hypot(x,z),limit=radius-.431
 if(dist>limit){
 x/=dist;z/=dist;p.x=centre(p.i)+x*limit;p.z=deckZ+z*limit
 let outward=max(0,p.vx*x+p.vz*z);p.vx-=x*outward;p.vz-=z*outward
 }
 }
 function before(k,dt){
 if(d.ending||d.memory.on)return
 d.link=max(0,d.link-dt)
 if(d.started&&!d.lit){
 d.clock+=dt
 for(let v of d.wakes){
 v.r=(d.clock-v.offset)*v.speed
 if(v.r>0&&!v.sent){
 v.sent=true;w.emit({type:'swell',i:2,n:d.phase});w.spark('splash',v.x,.231,2,1,v.z)
 }
 }
 }
 for(let i=0;i<2;i++){
 let p=w.actors[i],q=d.spirits[i],o=d.beads[i],m=k[i],auto=w.solo&&i!==w.active
 q.pulsing=max(0,q.pulsing-dt);q.pickup=max(0,q.pickup-dt);q.stun=max(0,q.stun-dt)
 if(auto){
 let dist=distance(p,o),move=d.started&&!q.caught&&dist>.284
 m.x=move?(o.x-p.x)/dist:0;m.z=move?(o.z-p.z)/dist:0
 m.use=!d.started||d.offering||d.guard===i
 m.fire=!d.started&&!d.ready[i]
 m.jump=true
 m.press=p.floor&&d.started&&!d.offering&&!q.caught&&(eta(i)<.329||(q.wet||d.high)&&!q.air&&d.clock>d.period-.274&&dist<1.594)
 }
 if(q.stun>0){m.x*=.217;m.z*=.217}
 }
 }
 function catchLight(i){
 let r=d.spirits[i],q=d.beads[i]
 r.caught=true;r.pickup=.71
 w.emit({type:'pearl',n:[66,69,71,73,74,76,78,81][(q.j+2*i)%8],i})
 w.spark('return',q.x,deckHeight+1.161,i,1,q.z)
 }
 function rise(i){
 let o=d.lamp[i]
 d.light[i]=true;d.flash[i]=1
 w.act(i,.752)
 w.spark('link',o.x,o.y+1.025,i,{x:0,y:5.45,z:-9.7,delay:.792},o.z)
 }
 function release(k,dt){
 if(!d.lit){
 for(let i=0;i<2;i++){
 if(d.light[i])continue
 let p=w.actors[i],on=distance(p,d.lamp[i])<1.73
 if(on&&(k[i].use||p.request)){
 p.cast=true;p.angle=Math.atan2(-p.x,-9.7-p.z)
 d.hold[i]=min(1,d.hold[i]+dt*1.423)
 if(d.hold[i]>=1)rise(i)
 }else d.hold[i]=max(0,d.hold[i]-dt*.33)
 }
 if(d.light.every(Boolean)){
 d.lit=true;d.enter=0;w.emit({type:'gong'})
 w.say(['第一鳞　·　想念','第二鳞　·　相守','第三鳞　·　归家'][d.phase],2.17)
 }
 return
 }
 d.enter+=dt
 if(d.enter>.793&&d.enter-dt<=.793){
 w.spark('beacon',0,5.364,d.phase%2,3,-9.712)
 w.emit({type:'breathe',i:2,n:d.phase})
 }
 if(d.phase===2){
 if(d.enter>1.224){d.ending=true;w.stats.scores.guardian=d.score}
 return
 }
 if(d.enter>1.846){
 d.phase++;d.offering=false
 Object.assign(d,idle())
 begin();saveProgress()
 w.say(d.phase===1?'守望　·　轮流为伙伴撑起护盾':'回澜　·　前后两道浪，连续跃起',2.36)
 }
 }
 function after(k,dt){
 if(d.ending){d.enter+=dt;w.finishWhen(true,dt,3.871);return}
 if(!d.started){
 for(let i=0;i<2;i++)if(!d.ready[i]&&(k[i].use||k[i].fire||w.actors[i].request)){d.ready[i]=true;w.act(i,.437)}
 if(d.ready.every(Boolean)){d.started=true;w.emit({type:'breathe',i:2,n:0})}
 return
 }
 if(d.memory.on){memory.step(k,dt);return}
 if(d.offering){release(k,dt);return}
 if(d.guard!==-1&&!d.guarded){
 let i=d.guard,p=w.actors[i],r=d.spirits[i],q=d.beads[i]
 if(distance(p,q)<1.788&&(k[i].use||p.request)){
 d.charge=min(1,d.charge+dt*1.754);p.cast=true
 let b=w.actors[1-i];p.angle=Math.atan2(b.x-p.x,b.z-p.z)
 if(d.charge>=1){
 d.link=.768;d.guarded=true;w.act(i,.846)
 w.spark('link',p.x,p.y+1.38,i,{x:b.x,y:b.y+1.293,z:b.z,delay:.381},p.z)
 }
 }else d.charge=max(0,d.charge-dt*.37)
 }
 for(let i=0;i<2;i++){
 let p=w.actors[i],r=d.spirits[i],q=d.beads[i]
 if(r.caught)continue
 let close=distance(p,q)<1.773
 for(let v of d.wakes)if(!v.hit[i]){
 let dist=distance(p,v)
 if(!v.warn[i]&&predict(p,v)<.596){v.warn[i]=true;if(d.guard===-1)w.emit({type:'warn',i})}
 if(v.r>=dist){
 v.hit[i]=true
 if(p.y-deckHeight>.372||d.guarded||d.guard===i){
 r.pulsing=.363
 w.spark('return',p.x,p.y+.188,i,1,p.z)
 }else{
 r.wet=true;r.stun=.419
 w.spark('splash',p.x,deckHeight,i,1,p.z)
 w.emit({type:'wet',i})
 }
 }
 }
 if(close&&d.clock>d.period-.421&&p.y-deckHeight>.534)r.air=true
 if(d.clock<d.period||!close||r.stun>0||d.guard>=0&&!d.guarded)continue
 if((d.high||r.wet)&&!r.air)continue
 if(d.wakes.some(v=>!v.hit[i]&&predict(p,v)>.01))continue
 catchLight(i)
 }
 if(d.spirits.every(r=>r.caught)){
 if(!d.spirits.some(r=>r.wet))d.score++
 if(d.score>=19&&!w.picked)w.collect(2,w.actors[w.active])
 d.done++;d.n++
 if(d.n>=size()){
 d.offering=true;memory.open()
 }
 begin()
 if(d.offering||d.n%3===0)saveProgress()
 }
 }
 function guide(i,yaw){
 if(d.memory.on)return memory.guide(i)
 let q=d.beads[i],p=w.actors[i],r=d.spirits[i],close=distance(p,q)<1.737
 if(!d.started)return msg(d.ready[i]?'等搭档唤醒灯鲤':'按 {skill} 唤起涟漪')
 if(d.ending)return msg('它记起回家的路了')
 if(d.offering){
 if(d.lit)return msg('金鳞亮起来了')
 if(d.light[i])return msg('等伙伴也点亮祭台')
 return msg(close?'按住 {skill}，点亮金鳞 '+floor(100*d.hold[i])+'%':'往'+direction(p,q,yaw)+'，回祭台点灯',q,'祭台',1.21)
 }
 if(r.caught)return msg('接到了，等伙伴收好流光')
 if(d.guard===i){
 if(d.guarded)return msg('护盾已展开，在光圈内守住',q,'守护',.867)
 return msg(close?'按住 {skill} 撑盾 '+floor(d.charge*100)+'%':'往'+direction(p,q,yaw)+'，进圈保护伙伴',q,'护盾',1.29)
 }
 if(eta(i)<.589&&p.floor)return msg('浪来了，按 {jump} 跳！',q,'躲浪',.778)
 if(!close)return msg('往'+direction(p,q,yaw)+'，跑进光圈',q,d.high?'高处流光':'接光',1.254)
 if(r.stun>0)return msg('被浪打湿了，跳起补接')
 if((r.wet||d.high)&&!r.air&&d.period-d.clock<.724)return msg('按 {jump} 跳起接光')
 if(d.guard!==-1)return msg(d.guarded?'护盾生效，站稳接光':'守在圈里，等搭档撑盾')
 if(r.pulsing>0)return msg('躲过了！'+(d.phase===2&&eta(i)<3?'留意身后的浪':''))
 return msg(eta(i)<5?'留意涟漪，靠近再跳':'守在光圈，接住流光')
 }
 function status(){
 if(d.memory.on)return memory.status()
 if(!d.started)return ['进入光圈接住流光　·　跳过水波',null]
 if(d.ending)return ['灯鲤苏醒　·　金鳞 3 / 3',1]
 let v=d.offering?'点亮第 '+(d.phase+1)+' 片金鳞':arc[d.phase].name+' '+d.n+' / '+size()
 return [v+'　·　无伤 '+d.score+' 次',d.done/total]
 }
 return {d,eta,memory,board:memory.board,shared:()=>d.memory.on,before,adjust,after,guide,status,noIndicator:true,keys:()=>d.memory.on?['移动','跳跃','翻鳞']:['移动','躲浪',d.offering?'点灯':'护盾']}
}
