import {clamp,ease,mix} from './world.js'
import {direction,distance,msg,who} from './journey.js'
import {hints,seek} from './riddles.js'
// Each lit set belongs to the far bank. The two ropes are independent pendulums.
// Store pier and lamp states, never an intermediate velocity or timed release window.
const {min,max,abs,hypot,sin,cos,PI}=Math
const strings=[[1,1],[1,2],[3,1],[2,3],[2,1],[1,3],[3,2],[1,2]]
const lanes=[[0,0],[1,-1],[-1,0],[0,1],[1,0],[-1,1],[1,-1],[0,0]]
const orders=['111','211','123','312','231','132','321','213']
const signs=['零','一','二','三']
const N=strings.length,Z=16.084,L=7.46,A=.759
export const lampH=1.242,lead=.312
function hook(r,theta){
 r.theta=theta;r.y=r.pivot-L*cos(theta);r.z=r.center-L*sin(theta)
}
export function swing(w,{add,anchor,enter},save){
 w.freeGem=false
 const n=clamp(save.n||0,0,N)
 let d={n,N,raised:save.raised?.slice()||[false,false],at:save.at?.slice()||[n,n],rows:[],tether:[null,null],near:[null,null],hint:hints(),fault:[0,0]}
 const get=(j,i)=>d.rows[j][i]
 for(let j=0;j<=N;j++){
 let row=[]
 for(let i=0;i<2;i++){
 let x=i?5.543:-5.543,z=18.41-j*Z,y=3.58+.428*sin(j*1.78)
 let o=add('bridge'+i+'-'+j,x,y,z,9.31,5.61,'stage')
 o.j=j;o.rider=i
 let pads=[],r=null
 if(j<N){
 let mark=lanes[j][i],centre=z-.5*Z
 let val=strings[j][1-i],target=j<5?val:4-val
 let seq=j<2?[target]:[...(i?orders[j].slice(1)+orders[j][0]:orders[j])].map(Number)
 let u=x+mark*2.82
 for(let k=0;k<seq.length;k++)pads.push({x:x+2.82*(k-(seq.length-1)*.5),z:z+.211,y,i,j,k,num:seq[k]})
 r={i,j,x:u,center:centre,pivot:y+.345+lampH+L*cos(A),length:L,n:strings[j][i],target,
  answer:pads.find(m=>m.num===target),launch:{x:u,y,z:z-1.549},previous:-A,angular:0,scale:0,linger:0}
 hook(r,-A)
 }
 row.push({o,j,i,pads,r})
 }
 d.rows.push(row)
 }
 const spawn=i=>{
 let o=get(d.at[i],i).o,x=o.x
 return anchor(o,i,x,o.z+.744)
 }
 enter(spawn(0),spawn(1))
 const climbing=i=>d.at[i]>d.n
 const ready=()=>d.raised[0]&&d.raised[1]
 function remember(){w.keep({n:d.n,at:d.at.slice(),raised:d.raised.slice()})}
 for(let i=0;i<2;i++)if(d.raised[i]&&n<N)get(n,1-i).r.scale=1
 function start(p,r){
 let i=p.i
 d.tether[i]={r,age:0,x:p.x,y:p.y,z:p.z,late:0,miss:0,window:false,released:false}
 p.jumping=false;p.floor=null;p.land=p.tap=p.request=p.coyote=0
 p.cast=false;p.spell=0;p.angle=PI;p.vx=p.vy=p.vz=0
 w.emit({type:'pearl',n:68+i*4,i})
 w.spark('cast',r.x,r.y,i,1,r.z)
 }
 function release(p,s){
 let r=s.r,i=p.i
 s.released=true;s.window=false
 p.hang=false;p.swing=0;p.floor=null;p.coyote=0;p.hold=p.tap=0;p.jumping=false;p.takeoff=.134
 p.angle=PI
 // Fire the upward impulse from the actual height of the handrail. Even a
 // delayed second pass must clear the lip of a higher pier when the ring lights.
 let delta=get(r.j+1,i).o.y-p.y
 p.vy=8.921+delta*1.267
 // Use the tangent combined with the push from both legs. Air steering is still live.
 let span=p.z-get(r.j+1,i).o.z
 p.vz=-max(3.421,span*1.238);s.speed=p.vz
 w.spark('jump',p.x,p.y,i,1,p.z)
 }
 function before(k,dt){
 for(let j=max(0,d.n-2);j<=min(d.n,N-1);j++)for(let i=0;i<2;i++){
 let r=get(j,i).r
 if(d.at[i]<=j)continue
 r.previous=r.theta
 r.risen=max(0,(r.risen||0)-dt*1.167)
 r.angular-=dt*(2.85*sin(r.theta)+1.27*r.angular)
 hook(r,r.theta+r.angular*dt)
 }
 if(d.n===N)return
 d.hint.update(k,dt)
 for(let i=0;i<2;i++){
 if(climbing(i))continue
 let r=get(d.n,i).r,s=d.tether[i]
 r.previous=r.theta
 if(d.raised[1-i])r.scale=clamp(r.scale+dt*2.86)
 if(!s||s.age<.168)continue
 // Symplectic Euler at 120 Hz. Positive theta carries the rider downriver.
 let accel=-(21.685/L)*sin(r.theta)
 if(!s.released&&k[i].z<-.34&&r.angular>0&&r.theta<.271)accel+=.274
 r.angular+=dt*(accel-(s.released?1.18:.025)*r.angular)
 let a=r.theta+dt*r.angular
 if(abs(a)>.888)r.angular*=-.34
 hook(r,clamp(a,-.888,.888))
 // If left unattended, keep the pendulum swinging; the partner can return at any time.
 if(!s.released&&r.angular<0&&r.theta<-.523&&r.previous>=-.523&&r.angular>-.948)r.angular=-.949
 }
 }
 function drive(p,k,dt){
 let i=p.i,s=d.tether[i]
 if(p.sleep||!s||s.released)return false
 let r=s.r
 p.px=p.x;p.py=p.y;p.pz=p.z;s.age+=dt
 s.late=max(0,s.late-dt)
 if(k.press&&s.age>.154)s.late=.249
 let t=ease(s.age/.231),a=r.theta
 p.x=mix(s.x,r.x,t);p.y=mix(s.y,r.y-lampH,t)+.359*sin(PI*t);p.z=mix(s.z,r.z+lead,t)
 p.vx=(p.x-p.px)/dt;p.vy=(p.y-p.py)/dt;p.vz=(p.z-p.pz)/dt
 p.hang=true;p.swing=a;p.angle=PI;p.airT+=dt
 let win=a>(s.miss?.191:.361)&&r.angular>-.886
 if(win&&!s.window)w.emit({type:'pearl',i,n:81-i*4})
 if(!win&&s.window){s.miss++;if(s.miss===1)w.say('再荡一次。亮圈一闪就按跳跃，松开绳子。',2.32)}
 s.window=win
 if(win&&s.late)release(p,s)
 return true
 }
 function adjust(p,k,dt){
 let i=p.i,s=d.tether[i]
 if(s?.released&&!p.floor){
 p.z=p.pz+dt*(s.speed+clamp(k.z,-1,1)*.593)
 p.vz=s.speed
 }
 if(d.n<N&&p.floor===get(d.n,i).o&&!s&&p.z<p.floor.z-2.624){
 // A shallow timber lip keeps walking players on the dock until they jump.
 p.z=p.floor.z-2.624;p.vz=max(0,p.vz)
 }
 }
 function after(k,dt){
 if(d.n===N){w.finishWhen(true,dt,.392);return}
 for(let i=0;i<2;i++){
 let p=w.actors[i],{o,r,pads}=get(d.n,i),s=d.tether[i]
 let down=p.floor===o
 if(p.sleep&&s){
 d.tether[i]=null;r.angular=0;hook(r,-A);p.hang=false;p.swing=0
 }
 if(climbing(i))continue
 let u=down?seek(p,pads,1.461):null
 d.near[i]=u
 if(!d.raised[i]&&u&&p.request){
 p.request=0
 if(u===r.answer){
 let q=get(d.n,1-i).r
 d.raised[i]=true;w.act(i,.49)
 w.spark('link',u.x,u.y+1.11,i,{x:q.x,y:q.y+1.08,z:q.z,delay:.421},u.z)
 w.emit({type:'pearl',n:64+u.num*3,i})
 if(ready())w.emit({type:'gong'})
 remember()
 }else{
 w.emit({type:'whiff',i});d.fault[i]++
 if(d.fault[i]>=2)d.hint.prompt()
 else w.say(d.n<5?'数对岸绳上的灯笼，再选对应点数。':'把铜盘上的点和对方的灯凑成四。',2.08)
 }
 }
 if(!s&&ready()&&!p.sleep&&p.jumping&&p.airT<.688&&abs(p.x-r.x)<1.618&&p.z-r.z<3.667&&p.z>r.z-.93&&p.y>o.y-.06){
 start(p,r)
 }
 if(s?.released&&p.floor===get(d.n+1,i).o){
 d.at[i]=d.n+1;r.risen=1;d.tether[i]=null
 p.hang=false;p.swing=0;p.angle=PI
 w.checkpoint(p,p.floor,p.floor.x,p.floor.z+.57)
 w.spark('beacon',p.x,p.y+.42,p.i,1,p.z)
 remember()
 }
 }
 if(d.at.every((j,i)=>j>d.n&&w.actors[i].floor===get(d.n+1,i).o)){
 d.n++;d.raised=[false,false];d.hint.clear();d.fault=[0,0]
 if(d.n===5)w.say('换个规矩！把自己的点数和搭档的灯凑成四。',2.81)
 if(d.n<N)remember()
 }
 }
 function guide(i,yaw=0){
 if(d.n===N)return msg('荡过最后一盏灯了！')
 if(climbing(i))return who(w,1-i,'在这边接应搭档')
 let {r,o,pads}=get(d.n,i),p=w.actors[i],s=d.tether[i],u=d.near[i],other=1-i
 if(s){
 let next={...get(d.n+1,i).o,x:r.x}
 if(s.released)return msg('空中可以左右调整落点')
 if(s.window)return msg('现在按 {jump}！松手跳上码头',next,'跳！',.912)
 return msg(s.age<1.561?'松开跳跃键，荡高时再按一次':'等荡向前方，光圈亮了再跳',next,'落脚点',.307)
 }
 if(!d.raised[i]){
 let m=r.answer
 if(pads.length===1)return u?msg('按 {skill} 点亮搭档的吊灯'):msg('走到铜盘上，按 {skill} 为搭档点灯',m,'点灯')
 if(d.hint.on)return msg('走到'+signs[m.num]+'点铜盘，按 {skill} 点灯',m,signs[m.num]+'点')
 if(u)return msg('按 {skill} 选'+signs[u.num]+'点铜盘　长按看提示')
 return msg('走到铜盘上，按 {skill} 选点数')
 }
 if(!ready())return who(w,other,'让搭档为你点灯')
 return abs(p.x-r.x)<1.54&&p.z<o.z+.631?msg('按 {jump} 跳起抓绳，随后松开',r,'抓绳',.787):
 msg('向'+direction(p,r.launch,yaw)+'走到光圈，再跳起抓绳',r.launch,'起跳',.321)
 }
 function board(){
 if(d.n===N||ready()||d.n<2)return ''
 let z=i=>'● '.repeat(strings[d.n][i]).trim()
 return '<em>烬的灯　'+z(0)+'</em>　'+(d.n<5?'铜盘点数 ＝ 对岸灯数':'铜盘点数 ＋ 对岸灯数 ＝ 4')+'　<i>汐的灯　'+z(1)+'</i>'
 }
 return {d,get,ready,drive,before,adjust,after,guide,board,keys:i=>['移动',d.tether[i]?'松手':'抓绳','点灯'],
 camera:{pitch:.467,radius:9.373,ahead:1.483,fov:58.829,air:true},
 status:()=>['悬灯渡　'+d.n+' / '+N+'　·　'+(d.n===N?'两岸会合':ready()?'看准亮圈再跳':d.n<2?'互相点灯':'替搭档选铜盘'),(d.at[0]+d.at[1])/(2*N)]}
}
