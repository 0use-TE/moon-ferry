import {msg,who,direction} from './journey.js'
import {clamp,mix,ease,approach} from './world.js'
const {sin,cos,PI,max,min,abs,hypot,exp}=Math
const side=i=>i?1:-1
// Two different routes across the night market. Each landing is a full
// checkpoint, including which partner has already rung a gate bell.
// x of Jin, x of Xi, elevation, advance, kind. The two long glides go
// under real parasols and use the lateral keys to pick up floating chimes.
const steps=[
 [5,5,7.8,0,'roof'],[5.7,4,8.1,6.7,'drum'],[8.3,6.9,10,9.5,'drum'],[5.1,9.4,12.6,10.3,'drum'],
 [4,5,13.9,10,'gong'],[6.55,6.12,15.6,8.4,'parasol'],[8.765,8.93,10.7,23.8,'canopy'],
 [5.1,6.337,12.997,8.11,'canopy'],[7.63,4.046,10.14,9.11,'drum'],[10.62,7.77,15.61,8.648,'gong'],
 [6.62,9.94,17.53,9.18,'drum'],[3.57,5.879,19.426,10.48,'parasol'],[6.5,10.2,12.617,28.24,'canopy'],
 [9.89,6.71,11.108,9.334,'drum'],[6.517,4.071,13.617,11.442,'drum'],[3.975,4.819,17.273,11.352,'roof']
]
const end=steps.length-1
const notes=[64,67,69,72,74,76,79,77,76,74,76,79,81,84,81,79]
export function roofs(w,{add,anchor,enter},save){
 w.freeGem=false
 const d={lanes:[[],[]],at:save.at?.slice()||[0,0],flight:[null,null],gates:save.gates?.map(r=>r.slice())||[[],[]],
 count:save.count||0,wait:[.171,.171],high:[false,false],notes:[[],[]],portals:[[],[]],hit:[0,0],dash:[0,0],tone:[0,0]}
 function make(i){
 let z=10.2,list=d.lanes[i],s=side(i)
 for(let [j,row] of steps.entries()){
 let kind=row[4],x=s*row[i],y=row[2],square=kind==='roof'||kind==='gong'
 z-=row[3]
 let size=square?7.354:kind==='parasol'?5.729:5.277
 let o=add('roof'+i+'-'+j,x,y,z,size,square?6.626:size,kind)
 Object.assign(o,{rider:i,j,origin:x,radius:square?.33:size/2,gong:kind==='gong',fly:kind==='parasol',flash:0})
 list.push(o)
 let from=list.at(-2)
 if(!from)continue
 let arc=from.fly?2.077:from.type==='roof'?2.36:from.gong?4.227:4.49+max(0,y-from.y)*.216
 let time=from.fly?(i===1?4.72:4.721):Math.sqrt(8*arc/21.63)
 Object.assign(from,{arc,time})
 if(from.fly)for(let k=0;k<2;k++){
 let v=k===0?.338:.724,dx=s*(k?-2.326:2.326)*(j===6?1:-1)
 d.portals[i].push({x:mix(from.x,x,v)+dx,y:mix(from.y,y,v)+4*arc*v*(1-v)+1.29,z:mix(from.z,z,v),j:j-1,v,dx,hit:j<=d.at[i]})
 }
 let chain=from.fly?5:1
 for(let k=0;k<chain;k++){
 let u=(k+1)/(chain+1),dx=from.fly?2.15*cos((k-1)*1.571)*s*(j===6?1:-1):0
 d.notes[i].push({x:mix(from.x,x,u)+dx,y:mix(from.y,y,u)+4*arc*u*(1-u)+1.09,z:mix(from.z,z,u),j:j-1,u,hit:j<=d.at[i]})
 }
 }
 return anchor(list[d.at[i]],i)
 }
 enter(make(0),make(1))
 function record(){w.stats.scores.roofs=d.count;w.keep({at:d.at.slice(),gates:d.gates.map(a=>a.slice()),count:d.count})}
 const ready=j=>d.gates.every(arr=>arr[j])
 const aim=i=>d.lanes[i][min(end,d.at[i]+1)]
 function before(k,dt){
 for(let i of [0,1]){
 d.wait[i]=max(0,d.wait[i]-dt);d.hit[i]=max(0,d.hit[i]-dt);d.tone[i]=max(0,d.tone[i]-dt)
 for(let o of d.lanes[i]){
 if(o.type==='canopy'){
 o.x=o.origin+1.116*sin(w.t*1.58+o.j+i)
 w.move(o,o.base+.371*sin(w.t*2.061+o.j))
 }
 o.flash=max(0,o.flash-dt)
 }
 }
 }
 function drive(p,k,dt){
 let i=p.i,s=d.flight[i],u=d.at[i],from=d.lanes[i][u],goal=aim(i)
 p.px=p.x;p.py=p.y;p.pz=p.z
 if(!s){
 p.x+=from.x-from.px;p.z+=from.z-from.pz;p.y=from.y
 const blocked=from.gong&&!ready(u)
 if(from.gong&&(k.use||k.fire)&&!d.gates[i][u]){
 d.gates[i][u]=true;w.act(i,.446);d.tone[i]=.674
 w.spark('link',p.x,p.y+1.48,i,{x:aim(1-i).x,y:aim(1-i).y+1.04,z:goal.z,delay:.44},p.z)
 w.emit({type:'gong'});record()
 }
 p.cast=d.tone[i]>.051
 if(d.wait[i]||blocked||u===end||!(k.press||k.jump)){
 p.vx=approach(p.vx,k.x*4.05,dt*29);p.vz=approach(p.vz,k.z*4.05,dt*29)
 p.x=clamp(p.x+dt*p.vx,from.x-1.79,from.x+1.79)
 p.z=clamp(p.z+dt*p.vz,from.z-1.726,from.z+1.532)
 if(abs(p.x-from.x)>1.788)p.vx=0
 if(p.z<=from.z-1.725||p.z>=from.z+1.531)p.vz=0
 p.angle=k.z>0||abs(k.x)>.52?Math.atan2(k.x,k.z):PI
 return true
 }
 from.flash=.628
 s=d.flight[i]={age:0,time:from.time,x:p.x,y:p.y,z:p.z,arc:from.arc,offset:0,du:0,glide:from.fly,hits:0,smash:false}
 p.floor=null;p.jumping=true;p.land=0;p.airT=0;p.takeoff=.109;p.cast=false
 w.spark('jump',p.x,p.y,i,1,p.z)
 w.emit({type:'rhythm',i,n:notes[u]-(i?0:12)})
 }
 if(!s.glide&&s.age>s.time*.47&&(k.fire||k.use)&&!s.smash){
 s.smash=true;d.hit[i]=.445
 }
 let extra=s.smash?1.57:1
 s.age+=dt*extra
 let v=clamp(s.age/s.time)
 let steer=s.glide?3.654:1.569
 s.du=approach(s.du,k.x*steer,dt*(s.glide?14:8))
 s.offset=clamp((s.offset+dt*s.du)*exp(-(s.glide?.32:1.41)*dt),-4.29,4.29)
 const door=d.portals[i].find(g=>g.j===u&&!g.hit)
 s.hold=false;s.door=door
 if(door&&v>=door.v){
 if(abs(door.dx-s.offset)>1.76){s.age=door.v*s.time;v=door.v;s.hold=true}
 else{door.hit=true;w.spark('beacon',p.x,p.y+1.44,i,1,p.z);w.emit({type:'gong'})}
 }
 let x=mix(s.x,goal.x,v)+s.offset*(1-ease((v-.787)/.213))
 p.x=x;p.z=mix(s.z,goal.z,v);p.y=mix(s.y,goal.y,v)+s.arc*4*v*(1-v)
 p.vx=(p.x-p.px)/dt;p.vy=(p.y-p.py)/dt;p.vz=(p.z-p.pz)/dt
 p.angle=s.hold?PI:Math.atan2(p.vx,p.vz);p.takeoff=max(0,p.takeoff-dt);p.airT+=dt
 p.parasol=s.glide?ease(min(v*6.1,(1-v)*8.172)):0
 p.hang=p.parasol>.11;p.swing=.099*sin(PI*4*v);p.bank=s.du*.134
 p.dash=s.smash?.47*sin((v-.47)/.53*PI):0
 for(let m of d.notes[i]){
 if(m.hit||m.j!==u||abs(v-m.u)>.058)continue
 if(abs(m.x-p.x)<(s.glide?1.351:2.485)){
 m.hit=true;d.count++;s.hits++;d.tone[i]=.293
 w.emit({type:'pearl',n:notes[u]+s.hits,i})
 w.spark('return',m.x,m.y,i,1,m.z)
 }
 }
 if(v>=1){
 d.at[i]++;d.flight[i]=null;d.wait[i]=goal.gong?.32:.196
 goal.flash=.443;w.checkpoint(p,goal)
 if(s.smash)w.emit({type:'count',i,n:notes[u]-17})
 Object.assign(p,{vx:0,vy:0,vz:0,bank:0,swing:0,parasol:0,hang:false,dash:0,land:8.42,angle:PI,floor:goal,jumping:false})
 w.spark('land',p.x,p.y,i,7,p.z);record()
 }
 return true
 }
 function guide(i){
 let s=d.flight[i],j=d.at[i],u=d.lanes[i][j],q=aim(i)
 if(j===end)return who(w,1-i,'等搭档登顶')
 if(u.gong&&!d.gates[i][j])return msg('按 {skill} 敲锣，给搭档搭桥')
 if(u.gong&&!ready(j))return who(w,1-i,'等搭档敲锣')
 if(s?.glide){
 let a=s.door
 if(a)return msg(abs(s.offset-a.dx)<1.42?'对准了 · 穿过金环':(a.dx>s.offset?'向右':'向左')+'摆伞，穿金环',a,'风环')
 return msg('收伞落在伞面上')
 }
 if(u.fly)return msg('按 {jump} 撑伞起飞')
 if(s)return msg(s.smash?'重拍！':j<2||j>11?'按住 {jump} 连弹':'按 {skill} 加速下落')
 return msg('长按 {jump} 踩鼓连弹',q,q.gong?'铜锣':q.fly?'飞伞':'落点')
 }
 return {d,drive,before,guide,aim,after(k,dt){w.finishWhen(d.at.every(v=>v===end),dt,.654)},
 keys:i=>['转向','连弹',d.lanes[i][d.at[i]].gong?'敲锣':'下落'],noIndicator:true,
 status:()=>['飞檐　·　铃音 '+d.count,(d.at[0]+d.at[1])/(2*end)]}
}
