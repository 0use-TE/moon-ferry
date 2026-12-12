import {crossing,advance,top,weight,dashRise,dashTime} from './moon-step.js'
import {bridges,routeOf,directions} from './stringPath.js'
import {clamp,mix,ease} from './world.js'
import {hints} from './riddles.js'
import {msg,who} from './journey.js'
const {max,min,abs,hypot,sin,cos,PI}=Math
const titles=['初弦','换岸','回潮','满月']
const text=['','这边没有落脚点，换个方向','等搭档先让开这面镜子','只能落在白镜或同色镜上','线绷紧了，让搭档靠近一步']
export const gridSpace=crossing
const arrow=['↑','→','↓','←']
const bitCount=n=>{let k=0;while(n){k+=n&1;n>>=1}return k}
// Distinct save states are stable landings. A committed dash reserves its
// destination, so both pads may be used in a single tick without a collision.
export function prism(w,{add,enter,anchor},save){
 w.freeGem=false
 let n=clamp(save.n||0,0,bridges.length-1)
 let d={n,at:[],aim:[0,0],travel:[null,null],count:save.count||0,hint:hints(),boards:[],flash:[0,0],fault:[0,0],pause:0,done:false,first:0}
 for(let [j,l] of bridges.entries()){
 let b=routeOf(l)
 b.slabs=b.tiles.map(t=>{
 let y=1.78+(b.h-t.r-1)*.22+.047*cos(t.c*3.1+t.r),size=3.524
 let u=add('glass'+j+'y'+t.u,(t.c-(b.w-1)/2)*gridSpace,y,(t.r-(b.h-1)/2)*gridSpace,size,size,'glass',j===n)
 u.radius=size*.5;u.tile=t
 return u
 })
 d.boards.push(b)
 }
 let b=d.boards[n]
 const slab=i=>b.slabs[d.at[i]],next=i=>b.slabs[b.target(d.at,i,d.aim[i])]
 const err=i=>b.error(d.at,i,d.aim[i])
 const plan=()=>b.solve(d.at)
 const record=()=>{w.stats.scores.prism=d.count;w.keep({n:d.n,at:d.at.slice(),count:d.count})}
 function place(j,values=null){
 d.n=j;b=d.board=d.boards[j]
 d.at=values?.slice()||b.start.slice()
 d.aim=[0,0];d.flash=[0,0];d.fault=[0,0];d.done=false;d.pause=0;d.hint.clear()
 d.first=w.t
 d.travel=[null,null];d.queue=[0,0];d.power=[0,0]
 for(let board of d.boards)for(let o of board.slabs)o.on=board===b
 enter(...[0,1].map(i=>anchor(slab(i),i)))
 for(let p of w.actors){p.dash=0;p.modelScale=1.457+j*.058}
 }
 place(n,save.at)
 function before(k,dt){
 if(d.done)return
 d.hint.update(k,dt)
 if(!d.hint.on)d.hint.prompt(30)
 for(let i=0;i<2;i++){
 let m=k[i],p=w.actors[i],s=d.travel[i]
 d.flash[i]=max(0,d.flash[i]-dt)
 d.queue[i]=m.press?.147:max(0,d.queue[i]-dt)
 d.power[i]=m.fire?.231:max(0,d.power[i]-dt)
 let u=abs(m.x),v=abs(m.z)
 if((!s||!s.to&&s.time<.411)&&max(u,v)>.374){
 if(abs(u-v)>.086||u<.394||v<.394||![m.x>0?1:3,m.z>0?2:0].includes(d.aim[i]))
 d.aim[i]=u>v?(m.x>0?1:3):(m.z>0?2:0)
 }
 if(!s&&d.queue[i]>.001){
 if(max(u,v)<.22){
 const path=plan()?.[0]
 if(path?.i===i)d.aim[i]=path.v
 }
 d.queue[i]=0
 let home=slab(i)
 d.travel[i]={time:0,x:p.x,z:p.z,from:home,dt:0,to:null,manual:false,boost:false}
 p.floor=null;p.land=0;p.vy=7.819;p.takeoff=.126
 w.spark('jump',p.x,p.y,i,1,p.z)
 }
 }
 }
 function launch(s,p,fast){
 let i=p.i,v=d.aim[i],bad=err(i)
 if(bad){
 s.bad=bad;d.flash[i]=1.13;d.fault[i]++
 d.queue[i]=0;w.emit({type:'whiff',i})
 if(d.fault[i]>=3)d.hint.prompt()
 return
 }
 s.x=p.x;s.z=p.z;s.y=p.y
 s.manual=fast;s.to=next(i);s.dt=0;s.duration=dashTime(fast)
 s.took=s.to.tile.bit&~d.at[2]
 d.at=b.go(d.at,i,v);d.count++;d.flash[i]=0;d.fault[i]=0
 d.queue[i]=0;d.power[i]=0
 w.spark('cast',p.x,p.y+.83,i,1,p.z)
 w.emit({type:'pearl',i,n:(i?71:66)+v})
 record()
 }
 function drive(p,k,dt){
 let i=p.i,s=d.travel[i],o=slab(i),v=d.aim[i],[dx,dz]=directions[v]
 p.px=p.x;p.py=p.y;p.pz=p.z
 p.angle=Math.atan2(dx,dz);p.takeoff=max(0,p.takeoff-dt)
 if(!s){
 let f=clamp(hypot(k.x,k.z))*.357
 p.x=mix(p.x,o.x+f*dx,dt*12.76);p.z=mix(p.z,o.z+f*dz,dt*12.76)
 p.vy=0;p.dash=0
 }else{
 s.time+=dt
 if(!s.to){
 let up=clamp(s.time/.691)
 p.y=s.from.y+top(up)
 p.x=mix(s.x,s.from.x,ease(up))+.458*dx*sin(up*PI)
 p.z=mix(s.z,s.from.z,ease(up))+.458*dz*sin(up*PI)
 if(d.power[i]||d.queue[i]){s.boost=true;d.queue[i]=0}
 if(s.time>=.135&&s.time<.517&&!s.bad&&(s.boost||k.jump&&s.time>.311))launch(s,p,s.boost)
 if(up>=1&&!s.to){
 if(!s.bad){d.flash[i]=1;d.fault[i]++}
 p.floor=s.from;p.land=6.023;p.x=p.floor.x;p.y=p.floor.y;p.z=p.floor.z
 d.travel[i]=null;w.spark('land',p.x,p.y,i,p.land,p.z)
 }
 }
 if(s.to){
 s.dt+=dt
 let u=clamp(s.dt/s.duration)
 // The first third accelerates into the bow of the jump. The landing
 // flattens horizontally while the feet are already extending downwards.
 let q=advance(u)
 p.x=mix(s.x,s.to.x,q);p.z=mix(s.z,s.to.z,q)
 p.y=mix(s.y,s.to.y,u)+dashRise(u,s.manual)
 p.dash=weight(u)
 if(u>=1){
 p.floor=s.to;p.land=7.78;p.vy=0;p.dash=0;d.travel[i]=null
 w.checkpoint(p,s.to)
 w.spark('land',p.x,p.y,i,7,p.z)
 if(s.took){
 w.spark('grow',p.x,p.y,i,1,p.z)
 w.emit({type:'pearl',n:76+bitCount(d.at[2]),i})
 }else if(p.floor.tile.gate&&d.at[2]!==b.mask)w.say('月门还没亮，先收齐悬着的月晶。',1.752)
 }
 }
 }
 p.vx=(p.x-p.px)/dt;p.vz=(p.z-p.pz)/dt
 if(!p.floor)p.vy=(p.y-p.py)/dt
 return true
 }
 function after(k,dt){
 if(!d.done&&b.finish(d.at)&&d.travel.every(s=>!s)){
 d.done=true
 for(let p of w.actors)w.spark('beacon',p.x,p.y+.731,p.i,1,p.z)
 w.emit({type:'gong'})
 }
 if(!d.done)return
 d.pause+=dt
 if(d.n+1===bridges.length)w.finishWhen(true,dt,.557)
 else if(d.pause>.683){place(d.n+1);record()}
 }
 function guide(i){
 let s=d.travel[i],aim=d.aim[i],move=arrow[aim]
 if(d.done)return msg('月门已亮！')
 if(s?.to)return msg(s.manual?'踏光冲刺！':'长按跳跃也能冲刺')
 if(s&&!s.bad&&s.time<.504)return msg('空中按 {skill} 冲刺，或按住 {jump}')
 if(d.hint.on){
 let a=plan()?.[0]
 if(a)return a.i===i?msg(arrow[a.v]+'　长按 {jump} 自动瞄准',b.slabs[a.u],'下一步',1.382):who(w,1-i,'让搭档先跳一步')
 }
 let issue=s?.bad||err(i)
 if(issue&&(d.flash[i]||hypot(w.actors[i].vx,w.actors[i].vz)>.049))return msg(move+'　'+text[issue])
 if(!s&&d.flash[i])return msg('试试长按 {jump} 跳到对面')
 if(d.at[i]===b.end[i]&&d.at[2]===b.mask)return who(w,1-i,'等搭档进门，线紧可回身接应')
 if(issue)return msg(move+'　'+text[issue])
 if(d.count<3)return msg(move+'　方向瞄准，长按 {jump} 跃到邻台')
 return msg(move+'　长按 {jump} 踏光　空中按 {skill} 加速')
 }
 const remaining=()=>bitCount(b.mask&~d.at[2])
 function board(){
 if(d.done)return ''
 if(!remaining())return '<em>烬</em> 和 <i>汐</i> 分别站到同色月门上'
 if(d.hint.on)return '跟着亮圈收月晶'
 if(d.n===0)return '收齐 <em>金晶</em> 和 <i>青晶</i>　·　丝线拉紧时，让搭档跟上'
 if(d.n===3)return '白色月晶谁都能拿　·　隔两列时最多差一排'
 return '<em>烬走金镜</em>　白镜共用　<i>汐走青镜</i>　·　收齐月晶再进门'
 }
 return {d,plan,slab,next,err,before,after,drive,guide,board,shared:()=>true,reveal:()=>d.hint.prompt(8),
 keys:i=>['瞄准','长按踏光','空中加速'],
 status:()=>['牵月桥　·　月晶 '+bitCount(d.at[2])+' / '+bitCount(b.mask),(d.n+(d.done?1:bitCount(d.at[2])/(bitCount(b.mask)+1)))/bridges.length]}
}
