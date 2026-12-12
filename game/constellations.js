import {msg} from './journey.js'
import {clamp,approach,mix} from './world.js'
import {hints} from './riddles.js'
const {abs,hypot,max,sin,cos,PI}=Math
function ink(label,points,start,traces){
 const edges=[]
 for(let seq of traces)for(let i=1;i<seq.length;i++){
 const u=seq[i-1],v=seq[i]
 if(edges.some(e=>e.includes(u)&&e.includes(v)))throw Error('Repeated segment')
 edges.push([u,v])
 }
 return {label,points:points.map(([x,y],id)=>({x,y,id})),edges,start}
}
export const charts=[
 ink('家书',[[-4.3,-3.67],[4.3,-3.67],[-4.3,1.374],[4.3,1.374],[0,4.27],[0,-1.148]],0,
 [[0,1,3,4,2,0,5,2,3,5,1]]),
 ink('游鱼',[[-3.182,0],[-7.549,3.12],[-6.38,0],[-7.549,-3.12],[-.54,2.53],[4.4,2.53],[7.44,0],[4.4,-2.53],[-.54,-2.53],[1.897,0],[1.837,4.318],[1.837,-4.318]],0,
 [[0,1,2,3,0],[0,4,5,6,7,8,0],[0,9],[9,4,10,5,9],[9,8,11,7,9]]),
 ink('纸鸢',[[0,1.11],[-3.91,3.147],[-8.086,4.197],[-6.609,.119],[-7.996,-3.967],[-3.22,-2.581],[0,-1.318],[3.22,-2.581],[7.996,-3.967],[6.609,.119],[8.086,4.197],[3.91,3.147],[0,4.299],[0,-4.171]],13,
 [[0,1,2,3,4,5,6,7,8,9,10,11,0],[3,1,5,3],[9,7,11,9],[1,12,11,6,1],[6,13]])
]
export function trail(graph,from,taken){
 let used=new Set(taken),path=[],vertices=[from]
 while(vertices.length){
 let f=vertices.at(-1),j=graph.edges.findIndex((e,k)=>e.includes(f)&&!used.has(k))
 if(j<0)path.push(vertices.pop())
 else{
 used.add(j)
 let [a,b]=graph.edges[j]
 vertices.push(a===f?b:a)
 }
 }
 if(used.size!==graph.edges.length)return null
 return path.reverse()
}
const rider=i=>({x:i?10.19:-10.19,y:0,u:0,v:0,hold:0,shock:0,near:null})
export function skyMap(w,d,save,persist,complete){
 let c=d.stars={on:false,map:null,hint:hints(),wrong:0,award:0,cursor:[rider(0),rider(1)]}
 d.hint=c.hint
 function keep(){persist({stars:{start:c.first,sequence:c.history.slice()}})}
 const who=()=>w.solo?w.active:c.turn
 function update(){
 c.from=c.map.start
 c.turn=c.first;c.owners=[]
 for(let edge of c.history){
 let [u,v]=c.map.edges[edge]
 c.owners[edge]=c.turn;c.turn=1-c.turn
 c.from=c.from===u?v:u
 }
 c.trail=trail(c.map,c.from,c.history)
 c.next=c.map.edges.flatMap(([x,y],j)=>c.history.includes(j)?[]:c.from===x?[y]:c.from===y?[x]:[])
 c.hint.clear()
 }
 function begin(data){
 c.map=charts[d.flight];c.index=d.flight;c.on=true;c.first=data?.start??d.hand;c.history=data?.sequence?.slice()||[]
 d.speed=0;c.cursor=[rider(0),rider(1)];c.ready=.32;c.award=0;c.done=false;c.wrong=0
 w.message=null
 update();keep();w.emit({type:'gong'})
 }
 function before(k,dt){
 c.hint.update(k,dt);c.ready=max(0,c.ready-dt)
 if(c.done||c.ready)return
 if(k.some(m=>m.press)&&c.history.length){
 c.history.pop();update();c.ready=.166;keep();w.emit({type:'page'})
 return
 }
 }
 function drive(p,k,dt){
 let i=p.i,o=c.cursor[i],L=hypot(k.x,k.z),spd=8.96
 o.hold=max(0,o.hold-dt);o.shock=max(0,o.shock-dt)
 let tx=L?k.x*spd/max(1,L):0,ty=L?-k.z*spd/max(1,L):0
 if(w.solo&&i!==w.active){tx=clamp(((i?10.39:-10.39)-o.x)*2.63,-7,7);ty=clamp(-o.y*3,-7,7)}
 o.u=approach(o.u,tx,dt*(tx?46:71));o.v=approach(o.v,ty,dt*(ty?46:71))
 o.x=clamp(o.x+o.u*dt,-10.87,10.87);o.y=clamp(o.y+o.v*dt,-4.638,4.678)
 let near=null,best=1.277
 for(let pt of c.map.points){
 let ds=hypot(pt.x-o.x,pt.y-o.y)
 if(ds<best){best=ds;near=pt}
 }
 o.near=near
 let x=o.x,y=o.y+26-.613,z=.881
 p.px=p.modelScale?p.x:x;p.py=p.modelScale?p.y:y;p.pz=z
 p.x=x;p.y=y;p.z=z;p.modelScale=.539
 p.surf=p.wings=1;p.bank=o.u*.053;p.airPitch=o.v*.024;p.angle=PI-o.u*.012
 p.cast=o.hold>.02;p.vx=p.vz=p.vy=0
 return true
 }
 function after(k,dt){
 if(c.done){
 c.award+=dt
 if(c.award>.786){
 c.on=false
 for(let p of w.actors){p.modelScale=0;p.teleport=true;p.z=p.pz=1.13}
 complete()
 }
 return
 }
 if(c.ready)return
 let i=who(),o=c.cursor[i],m=k[i]
 if(!m.fire)return
 let to=o.near?.id
 if(to==null||!c.next.includes(to)){
 o.shock=.39;c.wrong++
 w.emit({type:'late',n:57,i})
 w.say(to==null?'再靠近一颗星，按施法落笔。':'从光圈出发，只能走还没描过的线。',1.524)
 if(c.wrong>=3)c.hint.prompt()
 return
 }
 o.hold=.342;c.wrong=0;c.ready=.102
 let j=c.map.edges.findIndex(e=>e.includes(to)&&e.includes(c.from))
 c.history.push(j)
 w.emit({type:'pearl',i,n:[69,71,73,76,78,81][c.history.length%6]})
 let pt=c.map.points[to]
 w.spark('return',pt.x,26+pt.y,i,1,.196)
 update()
 if(c.history.length===c.map.edges.length){
 c.done=true;w.say('星图「'+c.map.label+'」已点亮',1.41);w.emit({type:'gong'})
 }else{
 if(!c.trail)w.say('前面走不通了，可以逐笔撤回。',1.874)
 keep()
 }
 }
 function guide(i){
 if(c.done)return msg('星光接上了！')
 if(!c.trail)return msg('路线断开了，按 {jump} 撤回一步')
 if(i!==who())return msg('轮到搭档，先飞去下一颗星')
 let near=c.cursor[i].near
 if(c.hint.on)return msg('飞到闪动的星上，按 {skill} 连线')
 if(near&&c.next.includes(near.id))return msg('按 {skill} 描到这颗星　{jump} 撤回')
 return msg('飞到光圈相邻的星，按 {skill} 落笔')
 }
 const board=()=>c.on?('每条虚线只描一次　·　'+(w.solo?'按跳跃可撤回':who()?'<i>轮到汐</i>':'<em>轮到烬</em>')):''
 const status=()=>['一笔连星　'+c.map.label+'　'+c.history.length+' / '+c.map.edges.length,c.history.length/c.map.edges.length]
 if(save?.stars)begin(save.stars)
 return {c,before,drive,after,guide,status,board,begin,who}
}
