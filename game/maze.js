import {msg} from './journey.js'
import {clamp,mix,ease} from './world.js'
import {hints,stepper} from './riddles.js'
// A bead rolls to the next reed wall. Every reachable stopping point has a return route.
export const mazePlan=[
 ['#############','#......#..#o#','#..#........#','#....#*#....#','#...#.....*.#','##.......#..#','#@...#.*....#','#############'],
 ['###############','#.....#*.....o#','#..#....#.....#','##...#.#.##..##','##.#*..#.....*#','#..##..##..#..#','#.#...........#','#@....##....*.#','###############'],
 ['#################','#.....#.##..##.o#','#.....*.##...*..#','#..*.....#*...###','#..#..........###','#.........##....#','#..#.#....#...#.#','#@.......#..*...#','#################']
]
const icons=['','↑','→','↓','←'],names=['','上','右','下','左']
export function boardFor(section){
 let lines=mazePlan[section],cells=lines.join(''),w=lines[0].length,h=lines.length
 let start=cells.indexOf('@'),exit=cells.indexOf('o'),targets=[...cells].flatMap((s,j)=>s==='*'?[j]:[]),all=(1<<targets.length)-1
 let dirs=[0,-w,1,w,-1]
 const speeds=new Map()
 for(let j=0;j<cells.length;j++)if(cells[j]!=='#'){
 let picks=[null]
 for(let r=1;r<=4;r++){
 let step=dirs[r],p=j,m=0,n=0,found=[]
 while(cells[p+step]!=='#'){
 p+=step;n++
 let k=targets.indexOf(p)
 if(k>=0){m|=1<<k;found.push([n,k])}
 }
 picks.push({p,m,n,found,r})
 }
 speeds.set(j,picks)
 }
 function path(from=start,bits=0){
 let steps=[[from,bits,[]]],visited=new Set([from*64+bits])
 for(let [q,m,seq]of steps){
 if(q===exit&&m===all)return seq
 for(let row of speeds.get(q)){
 if(!row||!row.n)continue
 let mask=row.m|m,key=row.p*64+mask
 if(visited.has(key))continue
 visited.add(key);steps.push([row.p,mask,[...seq,row.r]])
 }
 }
 throw Error('Blocked firefly route')
 }
 const pos=k=>({x:k%w-(w-1)*.5,y:1.04,z:Math.floor(k/w)-(h-1)*.5})
 return {cells,w,h,start,exit,targets,all,pos,path,speeds}
}
export function maze(w,d,load,store,finish){
 let a=d.maze={on:false,input:[{},{}],queue:0,ttl:0,hold:0,flash:0,hint:hints(),index:0,moves:0}
 d.hint=a.hint
 function remember(){
 store({grid:{at:a.at,owned:a.owned,history:a.history.slice(-55),moves:a.moves}})
 }
 function start(saved){
 a.on=true;d.speed=0;a.index=d.section
 a.map=boardFor(a.index);a.at=saved?.at??a.map.start;a.owned=saved?.owned||0
 a.history=saved?.history?.slice()||[];a.moves=saved?.moves||0
 a.hold=saved?.at!=null?.153:.361;a.done=false;a.pending=null;a.flash=0;a.queue=0;a.ttl=0
 a.hint.clear();a.input=[{},{}];a.cursor=a.map.pos(a.at);a.ends=a.map.path(a.at,a.owned)
 for(let [i,r]of d.ride.entries()){r.u=r.tilt=r.shock=0}
 w.emit({type:'gong'})
 remember()
 }
 function walk(k,dt){
 a.hint.update(k,dt)
 a.hold=Math.max(0,a.hold-dt)
 if(a.done){
 a.flash+=dt
 if(a.flash>.554){a.on=false;finish()}
 return
 }
 a.ttl=Math.max(0,a.ttl-dt)
 if(!a.ttl)a.queue=0
 if(a.hold<.144){
 if(!a.hold&&k.some(c=>c.press)&&!a.pending&&a.history.length){
 let back=a.history.pop()
 a.at=back.at;a.owned=back.owned;a.moves=Math.max(0,a.moves-1)
 a.cursor=a.map.pos(a.at);a.ends=a.map.path(a.at,a.owned)
 w.emit({type:'page'});a.hold=.166;a.queue=0;remember();return
 }
 for(let i=0;i<2;i++){
 let m=k[i];if(a.hold&&!m.pulse)continue
 let u=w.solo?m:{x:i?0:m.x,z:i?m.z:0}
 let dir=stepper(dt,u,a.input[i],0)
 if(dir){
 a.queue=dir;a.ttl=.213
 }
 }
 }
 if(!a.hold&&!a.pending&&a.queue){
 let target=a.map.speeds.get(a.at)[a.queue];a.queue=0
 if(target.n){
 a.pending={rt:target,time:0,duration:.177+.089*target.n,from:a.map.pos(a.at),to:a.map.pos(target.p)}
 a.history.push({at:a.at,owned:a.owned});a.moves++
 a.hint.clear()
 w.emit({type:'whiff',i:target.r%2})
 }else w.emit({type:'late',i:1,n:53})
 }
 let q=a.pending
 if(q){
 q.time+=dt
 let f=clamp(q.time/q.duration),g=mix(f,ease(f),.561)
 a.cursor={x:mix(q.from.x,q.to.x,g),z:mix(q.from.z,q.to.z,g)}
 for(let [n,j]of q.rt.found)if(n<=g*q.rt.n+.15&&!(a.owned>>j&1)){
 a.owned|=1<<j
 w.emit({type:'pearl',i:q.rt.r%2,n:66+3*j})
 }
 if(f===1){
 a.at=q.rt.p;a.pending=null;a.ends=a.map.path(a.at,a.owned)
 if(!a.ends.length){a.done=true;w.emit({type:'gong'})}
 else remember()
 }
 }
 }
 function guide(i){
 if(a.done)return msg('萤火归灯！')
 if(a.hint.on&&a.ends[0])return msg((w.solo?'':a.ends[0]%2?'汐':'烬')+'往'+names[a.ends[0]]+'推一次　'+icons[a.ends[0]])
 return msg((w.solo?'轻点方向键':'你负责'+(i?'上下':'左右'))+'　{jump} 撤回　长按 {skill} 提示')
 }
 const board=()=>a.on?'每次轻点，光珠会滑到墙边　·　收齐萤火，停在灯笼处':''
 const status=()=>['萤火阵　'+(d.section+1)+' / 3　·　已收 '+a.map.targets.filter((v,j)=>a.owned>>j&1).length+' / '+a.map.targets.length+'　·　'+a.moves+' 步',null]
 if(load?.grid)start(load.grid)
 return {a,start,walk,guide,status,board}
}
