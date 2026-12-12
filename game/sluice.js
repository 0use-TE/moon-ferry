import {msg,who} from './journey.js'
import {clamp,ease} from './world.js'
import {hints,seek} from './riddles.js'
export const tanks=[
 {cap:[5,3,2],goal:[1,3,1],take:0},
 {cap:[8,5,3],goal:[4,4,0],take:1},
 {cap:[10,7,3],goal:[5,5,0],take:0}
]
export function pour(level,cap,from,to){
 let next=[...level],n=from===to?0:Math.min(level[from],cap[to]-level[to])
 next[from]-=n;next[to]+=n
 return next
}
// Find the shortest remaining sequence even after an unsuccessful experiment.
export function solveWater(start,task){
 let key=task.goal.join(),queue=[[start,[]]],seen=new Set([start.join()])
 for(let [pos,history] of queue){
 if(pos.join()===key)return history
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(i!==j){
 let result=pour(pos,task.cap,i,j),id=result.join()
 if(!seen.has(id)){seen.add(id);queue.push([result,[...history,[i,j]]])}
 }
 }
 throw Error('no water route')
}
export const jars=['甲','乙','丙']
export function sluice(w,{add,anchor,enter},save){
 let d={n:clamp(save.n||0,0,2),level:save.level?.slice()||null,history:save.history||[],turns:save.turns||0,
  row:[],pads:[],pick:[-1,-1],over:[null,null],flash:0,fall:null,old:[],clear:false,done:false,end:0,hint:hints()}
 w.freeGem=false;w.nextRoom='lily'
 for(let i=0;i<2;i++){
 let o=add('pier'+i,0,1.331,i?2.479:6.372,14.844,3.643,'dial')
 o.rider=i;d.row.push(o)
 d.pads.push([-4.54,0,4.54].map((x,k)=>({x,y:o.y,z:o.z,k,i})))
 }
 let spawn=i=>anchor(d.row[i],i,i?4.54:-4.54)
 enter(spawn(0),spawn(1))
 function begin(){
 d.task=tanks[d.n]
 if(!d.level)d.level=[d.task.cap[0],0,0]
 d.old=d.level.slice();d.path=solveWater(d.level,d.task)
 }
 begin()
 function adjust(p){
 let o=d.row[p.i];p.z=o.z;p.vz=0
 let x=clamp(p.x,-5.872,5.872)
 if(x!==p.x)p.vx=0
 p.x=x;p.angle=Math.PI
 }
 const answer=i=>d.path[0]?.[i===d.task.take?0:1]??-1
 function keep(){
 w.keep({n:d.n,level:d.level.slice(),history:d.history.slice(-16),turns:d.turns})
 }
 function process(){
 let a=d.pick[d.task.take],b=d.pick[1-d.task.take],v=d.level
 d.pick=[-1,-1];d.hint.clear()
 if(a===b){
 if(d.history.length){
 d.level=d.history.pop()
 w.say('两岸同选一缸　·　撤回了一步',1.77)
 }else{w.say('两岸要选不同的缸',1.6);return}
 }else{
 if(!v[a]||v[b]===d.task.cap[b]){
 w.emit({type:'whiff',i:0})
 w.say(!v[a]?jars[a]+'缸已经空了':jars[b]+'缸已经满了',1.46)
 return
 }
 d.history.push(v.slice());d.level=pour(v,d.task.cap,a,b);d.turns++
 }
 d.old=v;d.fall=a!==b?[a,b]:null;d.flash=.597
 d.path=solveWater(d.level,d.task)
 w.emit({type:'rise',i:d.task.take})
 if(!d.path.length){d.clear=true;d.flash=.727}
 else keep()
 }
 function after(k,dt){
 if(d.done){w.finishWhen(true,dt,.352);return}
 d.hint.update(k,dt)
 if(d.flash){
 d.flash=Math.max(0,d.flash-dt)
 if(!d.flash){
 d.fall=null
 if(d.clear){
 w.spark('beacon',0,5,2,1,-3.81);w.emit({type:'gong'})
 if(d.n===2){d.done=true;w.stats.scores.sluice=d.turns;return}
 d.n++;d.clear=false;d.level=null;d.history=[];begin();keep()
 w.say('水位正好！换搭档来选出水口。',1.95)
 }
 }
 }
 for(let i=0;i<2;i++){
 let p=w.actors[i]
 d.over[i]=p.floor?seek(p,d.pads[i],1.694):null
 if(d.over[i]&&p.request&&!d.flash&&!d.clear){
 d.pick[i]=d.over[i].k
 w.act(i,.37);w.emit({type:'pearl',i,n:62+d.pick[i]*4})
 }
 }
 if(d.pick.every(v=>v>=0))process()
 }
 function guide(i){
 let a=d.task.take===i,t=a?'出水':'接水',p=w.actors[i],m=d.over[i],u=d.pick[i],q=answer(i)
 if(d.clear||d.done)return msg('对上了，水门升起来了！')
 if(d.hint.on&&q>=0&&u!==q)return msg(t+'选'+jars[q]+'缸　'+(m?.k===q?'按 {skill} 确认':p.x>d.pads[i][q].x?'往左走':'往右走'))
 if(u>=0&&(!m||m.k===u))return who(w,1-i,jars[u]+'缸'+t+'，等搭档选缸')
 if(m)return msg(t+'　按 {skill} 选'+jars[m.k]+'缸　长按提示')
 return msg('站上'+t+'踏板，按 {skill} 选缸')
 }
 function board(){
 let names=['烬','汐'],a=d.task.take
 return '<em>烬'+(a?'接水':'出水')+'</em>　目标　<b>'+d.task.goal.map((v,i)=>jars[i]+v).join('　')+'</b>　<i>汐'+(a?'出水':'接水')+'</i><br>倒至一空或一满　·　同选一缸可撤回'
 }
 return {d,answer,shared:()=>true,adjust,after,guide,board,keys:()=>['左右','跳跃','选缸'],status:()=>['分水闸　'+(d.n+1)+' / 3　·　水量 / 容量',(d.n+(d.clear?1:0))/3]}
}
