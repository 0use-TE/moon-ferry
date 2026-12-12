import {clamp,ease,mix} from './world.js'
import {msg,direction,distance,who} from './journey.js'
import {hints,seek} from './riddles.js'
import {W,H,N,adjacent,rules} from './lattice.js'
const {abs,min,max,sin,cos,PI}=Math
export const courts=[{pos:[13,16],goals:[1,4],locks:[14,15]}]
const lengths=courts.length
const dirs=['前','右','后','左'],petals=['金莲','青莲']
const side=i=>i?1:-1
const arcs=[[3.819,6.012]]
const step=2.616,span=31.931
export function lily(w,{add,anchor,enter},save){
 w.freeGem=false
 let d={n:clamp(save.n||0,0,lengths-1),history:save.history?.slice()||[],set:[],at:save.at?.slice()||[0,0],
  over:[null,null],anim:[null,null],heat:[0,0],hint:hints(),mistake:0,fountains:[[],[]],boost:[0,0],target:[null,null],
  steps:save.steps||0,won:!!save.won,pause:0,clues:[null,null]}
 for(let n=0;n<=lengths;n++){
 let x=0,z=18.887-n*span,y=1.743+n*.726
 let o=add('basin'+n,x,y,z,step*W+.476,step*H+.558,'pool')
 o.n=n
 let set={o,n,cells:[]}
 if(n<lengths){
 let {pos,goals,locks}=courts[n]
 for(let q=0;q<N;q++){
 let a=q%W,b=Math.floor(q/W)
 let point={x:(a-(W-1)*.5)*step,y,z:z+(b-(H-1)*.5)*step,q,a,b,stone:locks.includes(q),goal:goals.indexOf(q)}
 set.cells.push(point)
 }
 set.rules=rules(locks,goals)
 Object.assign(set,{goals,locks,pos:pos.slice()})
 for(let i=0;i<2;i++){
 let path=[o]
 for(let j=1;j<=2;j++){
 let x=side(i)*arcs[n][j-1],Y=y+(j===1?.377:1.748),Z=z-(j===1?10.719:18.084)
 let on=n<d.n||n===d.n&&d.won
 let p=add('geyser'+n+'-'+i+'-'+j,x,Y,Z,4.783,4.783,i?'lotus':'ember',on)
 p.rider=i;p.n=n;p.j=j;p.spout=true;p.shine=0
 path.push(p)
 }
 d.fountains[i].push(path)
 }
 }
 d.set.push(set)
 }
 for(let i=0;i<2;i++)for(let n=0;n<lengths;n++)d.fountains[i][n].push(d.set[n+1].o)
 function init(resume={}){
 d.pool=d.set[d.n]
 if(resume.pos)d.pool.pos=resume.pos.slice()
 d.over=[null,null];d.anim=[null,null];d.heat=[0,0];d.mistake=0
 d.hint.clear();d.clues=[null,null]
 }
 init(save)
 const pool=()=>d.pool
 const path=i=>d.fountains[i][d.n]
 const onTop=i=>d.at[i]===3
 function spawn(i){
 let j=d.at[i],o=path(i)[j]
 return o.spout?anchor(o,i):anchor(o,i,side(i)*3.921,o.z+(j===0&&d.won?-4.828:4.612))
 }
 enter(spawn(0),spawn(1))
 function keep(){
 w.keep({n:d.n,pos:d.pool.pos.slice(),at:d.at.slice(),won:d.won,history:d.history.slice(-42),steps:d.steps})
 }
 function before(k,dt){
 let {o}=d.pool
 if(!d.won){
 d.hint.update(k,dt)
 for(let i=0;i<2;i++){
 d.heat[i]=max(0,d.heat[i]-dt)
 if(d.anim[i])d.anim[i].u=clamp(d.anim[i].u+dt*3.419)
 if(d.anim[i]?.u===1)d.anim[i]=null
 }
 }else{
 for(let i=0;i<2;i++)for(let j=1;j<=2;j++){
 let q=path(i)[j]
 q.shine=max(0,q.shine-dt)
 w.move(q,q.base+.183*sin(w.t*1.717+j*1.761))
 }
 }
 }
 function adjust(p){
 if(d.won)return
 let o=d.pool.o,x=clamp(p.x,-7.542,7.542),z=clamp(p.z,o.z-6.223,o.z+6.223)
 if(x!==p.x)p.vx=0
 if(z!==p.z)p.vz=0
 p.x=x;p.z=z
 }
 function launch(p){
 let i=p.i,o=p.floor
 if(d.won&&o?.spout){
 o.shine=.558;d.boost[i]=.143
 w.spark('rise',o.x,o.y,i,1,o.z)
 return 14.039
 }
 return 8.89
 }
 function air(p,k,dt){
 let i=p.i
 if(!d.won||!p.jumping)return
 let a=d.at[i],target=jumpGoal(i)
 if(!target)return
 if(a===1||a===2){
 // A water column adds lift and a little guided horizontal momentum.
 if(d.boost[i]>0){d.boost[i]-=dt;p.vy+=dt*3.46}
 let dx=target.x-p.x,dz=target.z-p.z
 if(k.z<-.3&&dz<0){
 p.z-=dt*.931
 if(abs(k.x)<.19)p.x+=clamp(dx*1.459,-2.736,2.736)*dt
 }
 }
 }
 function allowed(i){
 let {pos,cells}=d.pool,arr=[]
 for(let h=0;h<4;h++){
 let from=adjacent(pos[i],h^2)
 if(from<0||pos[1-i]===from||cells[from].stone)continue
 arr.push({...cells[from],i,h})
 }
 return arr
 }
 function tile(i){
 let p=w.actors[i],{cells,pos}=d.pool
 if(p.floor!==d.pool.o)return null
 if(distance(p,cells[pos[i]])<1.136)return {back:true,i}
 return seek(p,allowed(i),1.464)
 }
 function hintMove(i=null){
 if(d.won)return null
 let {rules,pos,cells}=d.pool,all=rules.plan(pos).ways
 if(i!==null)all=all.filter(v=>v.i===i)
 if(!all.length)return
 // Prefer a nearby shortest path and stay with the active character in solo.
 return all.reduce((best,v)=>{
 let p=w.actors[v.i],cost=distance(p,cells[v.from])+(w.solo&&w.active!==v.i?17:0)
 return !best||cost<best.cost?{...v,cost}:best
 },null)
 }
 function commit(i,m){
 let {cells,pos,rules,goals}=d.pool,p=w.actors[i]
 d.heat[i]=.257;p.request=0
 if(m.back){
 if(!d.history.length){w.say('还没推动过。绕到莲花旁边试试。',1.934);return}
 let prev=d.history.pop()
 for(let j=0;j<2;j++)if(pos[j]!==prev[j])d.anim[j]={src:cells[pos[j]],dst:cells[prev[j]],u:0}
 d.pool.pos=prev;w.emit({type:'page'})
 d.hint.clear();w.say('水纹散开，撤回上一步。',1.42)
 keep();return
 }
 let turn=rules.attempt(pos,i,m.h)
 if(!turn||!rules.plan(turn.next)){
 d.mistake++;d.hint.prompt(15)
 w.emit({type:'whiff',i})
 w.say(!turn?'这个方向被挡住了，换一边推。':'换个方向，跟着箭头推。',2.077)
 return
 }
 d.history.push(pos.slice());d.steps++;d.mistake=0
 d.pool.pos=turn.next
 d.anim[i]={src:cells[pos[i]],dst:cells[turn.target],u:0}
 let q=cells[turn.target],o=cells[pos[i]]
 p.angle=Math.atan2(o.x-p.x,o.z-p.z)
 w.act(i,.365);w.emit({type:'pearl',n:q.q===goals[i]?79:61+m.h*2,i})
 w.spark('link',p.x,p.y+.973,i,{x:q.x,y:q.y+.297,z:q.z,delay:.33},p.z)
 if(q.q===goals[i])w.spark('beacon',q.x,q.y+.292,i,1,q.z)
 if(turn.next.every((v,j)=>v===goals[j])){
 d.pause=.383;d.hint.clear();w.emit({type:'gong'})
 return
 }
 keep()
 }
 function open(){
 d.won=true;d.pause=0
 for(let i=0;i<2;i++){
 let q=path(i),p=w.actors[i]
 w.checkpoint(p,q[0],q[1].x,q[0].z-4.797)
 for(let j=1;j<3;j++)w.materialize(q[j],i,.227*(j-1))
 }
 w.say('莲花归位！借水柱的力往前跳。',1.978)
 keep()
 }
 function jumpGoal(i){
 let j=d.at[i]+1,to=path(i)[j]
 if(!to)return null
 if(j===3)return {x:path(i)[2].x,y:to.y,z:to.z+4.936,id:to.id,o:to}
 return to
 }
 function after(k,dt){
 if(!d.won){
 if(d.pause){d.pause=max(0,d.pause-dt);if(!d.pause)open();return}
 for(let i=0;i<2;i++){
 let p=w.actors[i]
 let m=d.over[i]=tile(i)
 if(m&&p.request&&!d.heat[i]){
 commit(i,m)
 if(d.pause||m.back)break
 }else if(p.request&&!m&&p.floor&&k[i].fire){
 w.say('站进莲花旁的亮圈，再推一次。',1.837)
 }
 }
 if(w.t>2.6&&!d.hint.on&&!d.pause)d.hint.prompt(30)
 // Each half can move in parallel on this board. Avoid telling a player
 // to wait while their own shortest path is still available.
 for(let i=0;i<2;i++)d.clues[i]=d.hint.on?hintMove(i):null
 return
 }
 for(let p of w.actors){
 let i=p.i,j=path(i).indexOf(p.floor)
 if(j<=d.at[i])continue
 d.at[i]=j
 if(j<3)w.checkpoint(p,p.floor)
 else{
 w.checkpoint(p,p.floor,side(i)*3.914,p.floor.z+4.421)
 w.emit({type:'pearl',n:76,i})
 }
 keep()
 }
 if(d.at.every((n,i)=>n===3&&w.actors[i].floor===path(i)[3])){
 if(d.n===lengths-1){
 w.stats.scores.lily=d.steps
 w.finishWhen(true,dt,.404)
 return
 }
 d.n++;d.won=false;d.at=[0,0];d.history=[];d.boost=[0,0];init();keep()
 }
 }
 function guide(i,yaw){
 let p=w.actors[i],{o,goals,pos,cells}=d.pool
 if(!d.won){
 if(d.pause)return msg('两朵莲花都落在花印上了！')
 let m=d.over[i],q=cells[pos[i]]
 if(d.clues[i]){
 let a=d.clues[i]
 if(m?.back&&d.history.length)return msg('站进亮圈推莲 · 原地按 {skill} 撤回')
 return msg(m?.h===a.h?'按 {skill} 向'+dirs[a.h]+'推':'去同色亮圈，按 {skill} 推莲')
 }
 if(d.hint.on&&d.clues[1-i])return who(w,1-i,pos[i]===goals[i]?'莲花归位，等搭档':'搭档先推一格')
 if(m?.back)return msg(d.history.length?'按 {skill} 撤回上一步':'从莲花旁边推向同色花印')
 if(m)return msg('按 {skill} 向'+dirs[m.h]+'推'+petals[i]+'　长按提示')
 if(pos[i]===goals[i])return who(w,1-i,'莲花归位了，帮搭档看路')
 return msg('站到'+petals[i]+'旁的格子，按 {skill} 推')
 }
 if(onTop(i)){
 let end=path(i)[3]
 if(p.floor!==end)return msg('回到前面的棋盘',end,'上岸')
 return who(w,1-i,'在前面接应搭档')
 }
 let t=jumpGoal(i),u=path(i)[d.at[i]]
 if(!d.at[i]&&p.floor===o&&(abs(p.x-t.x)>1.624||p.z>o.z-4.611)){
 let q={x:t.x,z:o.z-5.139,y:o.y}
 return msg('往'+direction(p,q,yaw)+'去临水的踏板',q,'起跳')
 }
 if(p.floor&&p.floor!==u)return msg('跳回最近的水台',u,'水台')
 if(!p.floor&&distance(p,t)<1.448)return msg('松开方向键，准备落地')
 return msg('往'+direction(p,t,yaw)+'长按 {jump} '+(d.at[i]?'借水柱弹起':'跳上水台'),t,d.at[i]===2?'上岸':'水台')
 }
 function board(){
 if(d.won)return ''
 return '<em>烬推金莲</em>　<i>汐推青莲</i>　·　站上莲花可撤回'
 }
 function status(){
 let n=d.pool.pos.reduce((v,q,i)=>v+(d.pool.goals[i]===q),0)
 return ['莲泉　·　'+(d.won?'踏泉上岸':'归位 '+n+' / 2'),(d.n+n*.33+(d.won?(d.at[0]+d.at[1])*.34/6:0))/lengths]
 }
 return {d,allowed,tile,hintMove,path,launch,before,adjust,air,after,guide,board,status,jumpGoal,shared:()=>!d.won,
  camera:{pitch:.496,radius:9.494,fov:57.82,ahead:1.681,air:true},keys:()=>['移动','跳跃',d.won?'':'推莲']}
}
