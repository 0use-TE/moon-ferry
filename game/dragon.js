import {clamp,mix,approach} from './world.js'
import {msg} from './journey.js'
const {abs,min,max,sin,cos,hypot,PI}=Math
// A dragon is a line between two moving people. Horizontal lanterns are
// swept with the body. A pearl suspended in the air needs a jumping dancer.
const pieces=[
 ['开花',[-4,2],[4,-1],[0,-5]],
 ['翻浪',[4,3,1],[-5,1],[0,-4,1],[4,-1]],
 ['游园',[-5,-3,0,1],[3,3,0,1],[-2,3,1,2],[2,-3,0,2],[-4,-2,1,1]],
 ['盘龙',[1,4,0,3],[-5,-1,1,1],[0,-4,0,1],[5,1,1,2],[-2,2,0,1],[0,0,1]]
]
const total=pieces.reduce((n,a)=>n+a.length-1,0)
export const dragonFloor=2.41
const side=i=>i?1:-1
export function dragon(w,{add,anchor,enter},save){
 const floor=add('plaza',0,dragonFloor,0,23.44,15.2,'deck')
 const d={n:save.n||0,round:0,applause:0,age:0,charge:[0,0],leap:[0,0],blossoms:[],pulses:[],beats:[false,false],final:false,shots:0}
 w.freeGem=false
 let index=0
 for(let [round,[name,...rows]] of pieces.entries())for(let [x,z,high=0,way=0] of rows){
 d.blossoms.push({id:index++,x,z,dx:x,dz:z,y:floor.y+2.49+high*1.24,high,way,round,title:name})
 }
 const target=()=>d.blossoms[d.n]
 let spawn=i=>{
 let q=d.blossoms[d.n-1]
 return anchor(floor,i,(q?.dx??0)+side(i)*4.318,q?.dz??5.189)
 }
 enter(spawn(0),spawn(1))
 for(let p of w.actors)p.modelScale=1.17
 function aim(i){
 let q=target(),s=side(i)
 if(!q)return {x:s*2.9,z:3.38}
 let tilt=q.way===3?.37*sin(w.t*.93):0
 return {x:q.x+s*4.257,z:q.z+.82+s*tilt}
 }
 function before(k,dt){
 let q=target()
 d.age+=dt
 if(q){
 let a=w.t*1.193
 q.x=q.dx+(q.way===1?2.16*sin(a):q.way===3?3.5*cos(a):0)
 q.z=q.dz+(q.way===2?1.922*cos(a):q.way===3?1.76*sin(a):0)
 d.round=q.round
 }
 for(let i=0;i<2;i++){
 let p=w.actors[i],u=k[i]
 if(w.solo&&i!==w.active){
 let goal=aim(i)
 u.x=clamp((goal.x-p.x)*2,-1,1);u.z=clamp((goal.z-p.z)*2,-1,1)
 u.use=!q||k[w.active].use
 }
 d.charge[i]=approach(d.charge[i],u.use?1:0,dt*4.2)
 d.leap[i]=max(0,d.leap[i]-dt)
 if(p.floor&&u.press)d.leap[i]=.83
 if(u.use&&!q)d.beats[i]=true
 }
 }
 function adjust(p,k,dt){
 let i=p.i
 let x=clamp(p.x,i?.623:-10.91,i?10.91:-.623),z=clamp(p.z,-6.821,6.821)
 if(x!==p.x)p.vx=0
 if(z!==p.z)p.vz=0
 p.x=x;p.z=z
 if(k.use)p.cast=true
 }
 function trail(u){
 let [a,b]=w.actors
 return {x:mix(a.x,b.x,u),y:floor.y+2.39+.24*sin(u*12.56-w.t*4.385)+Math.max(a.y,b.y)-floor.y,
 z:mix(a.z,b.z,u)-.82+.39*sin(PI*u)*sin(u*13.728-w.t*3.136)}
 }
 function after(k,dt){
 let q=target(),[a,b]=w.actors
 d.applause=max(0,d.applause-dt)
 if(!q){
 if(d.beats.every(Boolean)&&!d.final){
 d.final=true;d.age=0
 w.stats.scores.dragon=d.shots
 w.emit({type:'gong'})
 for(let p of w.actors)w.act(p.i,1)
 }
 if(d.final)w.finishWhen(true,dt,1.818)
 return
 }
 if(d.applause>0)return
 let v=b.x-a.x,h=b.z-a.z,u=clamp(((q.x-a.x)*v+(q.z-a.z)*h)/(v*v+h*h)),o=trail(u)
 const radius=1.16+.317*(d.charge[0]+d.charge[1])+clamp((d.age-4)*.133,0,1.43)
 d.close=hypot(o.x-q.x,o.z-q.z)<radius
 if(!d.close||q.high&&max(a.y,b.y)<floor.y+.588&&d.age<8.82)return
 w.spark('beacon',q.x,q.y,2,1,q.z)
 w.emit({type:'pearl',i:q.x>0?1:0,n:[62,66,69,74,76,81][q.id%6]})
 d.pulses.push({x:q.x,y:q.y,z:q.z,at:w.t,id:q.id})
 if(d.pulses.length>4)d.pulses.shift()
 d.shots++;d.n++;d.applause=.46;d.close=false;d.age=0
 if(target()&&target().round!==d.round){w.emit({type:'gong'});d.applause=.8}
 w.keep({n:d.n})
 }
 function guide(i){
 let q=target()
 if(!q)return msg(d.final?'龙灯亮了':d.beats[i]?'等搭档点睛':'按 {skill} 点睛')
 if(q.high)return msg(d.close?'按 {jump} 顶起龙珠！':'龙身扫过高球时按 {jump}')
 return msg(d.charge[i]>.33?'用龙身扫过火花':'用龙身扫火花，按住 {skill} 扩大范围')
 }
 return {d,before,after,adjust,trail,guide,aim,target,shared:()=>true,
 keys:()=>['舞龙','顶珠','展鳞'],status:()=>['舞龙 · '+(target()?.title||'点睛')+'　'+d.n+' / '+total,d.n/total]}
}
