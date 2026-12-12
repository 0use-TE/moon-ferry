import {maze} from './maze.js'
import {clamp,ease,mix,approach} from './world.js'
import {msg} from './journey.js'
const {abs,hypot,sin,cos,floor,min,max,PI,sign}=Math
// The free position of the leaf is expressed relative to a bending channel.
export const bend=s=>4.23*sin(s*.0289)+2.04*sin(s*.054+.4)-1.324*cos(s*.0413)
export const laneX=i=>i?4.87:-4.87
const tracks=[
 ['1012012020110210','1210210202112012','...j...s..j...s.','..j...s...j.s..j',20.9,9.01],
 ['01210211202020121','21012011020202101','r..js.j.rs..rj..s','r.js..j.r..sr.j.s',21.445,10.147],
 ['1210021120201202120','1012201102021020102','js.rr.sjj.r.ss.rj.s','sj.rr.sjj..rssr.j.s',21.721,11.62]
]
const gateMin=[5,6,7]
const count=tracks.reduce((n,r)=>n+r[0].length,0)
export function stream(w,{add,anchor,enter},save){
 let d={water:true,ride:[0,1].map(i=>({i,x:0,u:0,base:0,shock:0,flash:0,guard:0,tilt:0,ok:0})),n:0,ready:[false,false],launched:false,
 section:save.section||0,score:save.score||0,combo:save.combo||0,perfect:save.perfect||0,attempt:0,progress:save.progress||0,
 finish:false,runout:0,flow:0,goal:0,speed:0,total:count,target:[],sectionSize:0,needed:0,streak:0}
 w.freeGem=false
 let pads=[0,1].map(i=>add('leaf'+i,bend(0)+laneX(i),.453,1.13,2.31,3.139,'leaf'))
 enter(anchor(pads[0],0),anchor(pads[1],1))
 d.pads=pads
 function build(){
 let row=tracks[d.section]
 d.sectionSize=row[0].length;d.needed=gateMin[d.section]
 d.goal=row[5];d.space=row[4];d.n=0;d.streak=0
 for(let r of d.ride){r.ok=0;r.sides=0;r.tricks=0}
 }
 build()
 function initTarget(n){
 let data=tracks[d.section],repeat=n>=d.sectionSize,offset=d.flow+n
 return [0,1].map(i=>{
 let r=d.ride[i],idx=+data[i][n],mode=data[i+2][n]||'.'
 if(repeat){
 idx=r.sides===3?2*((n+i)%2):r.sides&1?2:0
 mode=r.tricks<2?'s':'.'
 }
 let s=d.next+(n-d.n)*d.space
 return {i,s,lane:idx,u:(idx-1)*3.026,x:bend(s)+laneX(i)+(idx-1)*3.026,
 y:mode==='j'?2.967:1.574,z:1.13-(s-d.flow),mode,hit:false,primed:false}
 })
 }
 function fill(){
 d.target.length=0
 for(let j=0;j<5;j++)d.target.push(initTarget(d.n+j))
 }
 d.next=24.641;fill()
 function vote(i){
 let r=d.ride[i],p=w.actors[i],o=d.target[0][i]
 let diff=abs(o.u-r.x),high=p.y-r.base>.475,ok=diff<(o.mode==='r'?1.772:1.625)
 ok=ok&&(o.mode!=='j'||high)&&(o.mode!=='s'||o.primed||p.cast)
 if(ok){
 o.hit=true;r.flash=.712;r.ok++;d.score++
 if(o.lane!==1)r.sides|=o.lane===0?1:2
 if(o.mode==='s'||o.mode==='j')r.tricks++
 w.spark('return',p.x,p.y+1.247,i,1,p.z)
 w.emit({type:'pearl',i,n:[69,73,76,78,81,83][d.n%6]})
 }else{
 r.shock=.336
 w.spark('splash',p.x,.22,i,1,p.z)
 }
 return ok
 }
 function qualified(r){return r.ok>=d.needed&&r.sides===3&&r.tricks>=2}
 function arrive(){
 let ok0=vote(0),ok1=vote(1)
 if(ok0&&ok1){d.combo++;d.perfect++}
 else d.combo=0
 if(d.n<d.sectionSize)d.progress++
 if(d.perfect>=31&&!w.picked)w.collect(2,w.actors[w.active])
 d.n++;d.attempt++
 if(d.n>=d.sectionSize&&d.ride.every(qualified)){
 puzzle.start()
 return
 }else{
 if(d.n===d.sectionSize)w.say('再滑一小段，补上漏掉的目标',2.23)
 d.next+=d.space
 }
 fill()
 }
 function store(extra={}){w.keep({section:d.section,score:d.score,progress:d.progress,combo:d.combo,perfect:d.perfect,...extra})}
 function advanceSection(){
 if(d.section===2){
 d.finish=true;d.launched=true;w.stats.scores.stream=d.perfect
 w.say('萤火指路　·　双人合拍 '+d.perfect+' 次',3.25)
 w.emit({type:'gong'});return
 }
 d.section++;store();d.launched=true;d.ready=[true,true]
 build()
 w.say(d.section===1?'第二湾　·　进石峡，避开礁石':'第三湾　·　穿灯阵，留意倒木',2)
 d.next=d.flow+33.84
 w.emit({type:'gong'})
 fill()
 }
 const puzzle=maze(w,d,save,store,advanceSection)
 function before(k,dt){
 if(d.maze.on)return
 for(let i=0;i<2;i++){
 let input=k[i],r=d.ride[i],o=d.target[0][i],dx=o.u-r.x
 let auto=w.solo&&w.active!==i
 if(auto){
 input.x=abs(dx-r.u*.11)>.309?sign(dx):0
 input.jump=input.press=o.mode==='j'&&d.next-d.flow<d.goal*.38&&w.actors[i].floor!=null
 input.use=input.fire=!d.launched||o.mode==='s'&&d.next-d.flow<d.goal*.89
 }
 if(!d.launched&&(input.use||input.fire)){d.ready[i]=true;w.actors[i].cast=true}
 }
 if(!d.launched&&d.ready.every(Boolean)){d.launched=true;w.emit({type:'rise',i:1})}
 if(d.launched){
 d.speed=approach(d.speed,d.finish?4.69:d.goal,dt*9.12)
 d.flow+=dt*d.speed;w.flow=d.flow
 if(d.finish)d.runout+=dt
 for(let row of d.target)for(let o of row)o.z=1.13+d.flow-o.s
 }
 }
 function drive(p,k,dt){
 let i=p.i,r=d.ride[i],o=pads[i],v=d.target[0][i]
 p.px=p.x;p.py=p.y;p.pz=p.z
 if(d.maze.on){
 p.x=o.x=bend(d.flow)+(i?1:-1)*10.317;p.z=o.z=-.866;p.floor=o
 p.vy=0;p.bank=0;p.surf=1;p.angle=(i?-1:1)*1.418
 p.y=o.y=.477+.048*sin(2.986*w.t+i)
 p.cast=!!d.maze.pending&&(w.solo||d.maze.pending.rt.r%2===i)
 p.px=p.x;p.pz=p.z
 return true
 }
 if(p.z!==1.13){p.z=p.pz=o.z=1.13;p.angle=PI;p.teleport=true}

 r.shock=max(0,r.shock-dt);r.flash=max(0,r.flash-dt);r.guard=max(0,r.guard-dt)
 let nx=!d.finish&&d.launched?k.x:0
 let target=nx*(r.shock>.14?3.531:6.306)
 r.u=approach(r.u,target,(nx?37:49)*dt)
 let x=clamp(r.x+r.u*dt,-3.681,3.681)
 if(abs(x)>=3.68)r.u=0
 r.x=x;r.tilt=mix(r.tilt,r.u*.062,1-Math.exp(-9*dt))
 p.x=o.x=bend(d.flow)+laneX(i)+r.x
 let bob=.039*sin(4.86*w.t+2.27*i)+.026*cos(3.284*w.t)
 r.base=o.y=.469+bob
 if(p.floor)p.y=r.base
 p.vz=p.vx=0;p.angle=PI-.129*r.tilt;p.surf=1;p.bank=r.tilt
 if(k.press&&p.floor&&d.launched&&!d.finish){
 p.floor=null;p.vy=8.86;p.jumping=true;w.spark('jump',p.x,p.y,i,1,p.z)
 }
 if(!p.floor){
 p.vy-=23.28*dt;p.y+=p.vy*dt
 if(p.y<=r.base){
 p.y=r.base;p.floor=o;p.land=-p.vy;p.vy=0;p.jumping=false
 w.spark('land',p.x,p.y,i,6,p.z)
 }
 }
 if(k.use||k.fire)r.guard=.316
 p.cast=r.guard>0&&!d.finish
 if(p.cast&&v.mode==='s'&&d.next-d.flow<d.goal*.82&&abs(r.x-v.u)<1.75)v.primed=true
 return true
 }
 function after(k,dt){
 if(d.maze.on){puzzle.walk(k,dt);return}
 if(d.finish){w.finishWhen(true,dt,2.354);return}
 if(d.flow>=d.next)arrive()
 }
 function guide(i){
 if(d.maze.on)return puzzle.guide(i)
 let r=d.ride[i],o=d.target[0][i]
 if(!d.launched)return msg(d.ready[i]?'等搭档出发':'按 {skill} 踏上莲叶')
 if(d.finish)return msg('循着萤火，驶向月台')
 let dx=o.u-r.x,mode=o.mode,time=(d.next-d.flow)/d.goal
 let dir=abs(dx)<1.2?'对准了':dx>0?'向右滑':'向左滑',leading=abs(dx)<1.2
 let text=mode==='j'?(time<.724?'现在按 {jump} 跳起！':dir+'，靠近倒木再跳'):mode==='s'?dir+'，按住 {skill} 穿过光环':mode==='r'?dir+'，穿过礁石缺口':dir+'，接住萤火'
 if(d.n>=d.sectionSize&&qualified(r))text='本段完成，陪搭档继续滑行'
 if(r.shock>.053&&!qualified(r))text='擦过水面，再试下一束'
 let label=mode==='j'?'跳':mode==='s'?'施法':mode==='r'?'缺口':'萤火'
 if(time<.56)return msg(text)
 return msg(text,o,label,.957)
 }
 function status(){
 if(d.maze.on)return puzzle.status()
 let r=d.ride
 if(!d.launched)return ['左右都要收集　·　跳倒木，穿光环',null]
 let name=['荷塘','石峡','灯阵'][d.section]
 let desc=r.every(qualified)?(d.perfect>=31?'合拍 '+d.perfect+' 次':'合拍 '+d.perfect+' / 31'):r[0].ok+' · '+r[1].ok+'　每人集 '+d.needed+' 束'
 if(r.some(q=>q.sides!==3)&&d.n>=d.sectionSize-1)desc='每人都要收集左右两侧的萤火'
 else if(r.some(q=>q.tricks<2)&&d.n>=d.sectionSize-1)desc='跳跃或穿环，每人完成两次'
 return [name+'　'+desc,Math.min(1,d.progress/d.total)]
 }
 return {d,before,drive,after,guide,status,board:puzzle.board,shared:()=>d.maze.on,noIndicator:true,keys:i=>d.maze.on?[w.solo?'推珠':i?'上下':'左右','撤回','提示']:['左右','越障','穿环']}
}
