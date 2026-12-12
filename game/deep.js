import {clamp,mix,approach,ease} from './world.js'
import {msg} from './journey.js'
const {sin,cos,abs,max,min,hypot,PI,exp,sign}=Math
export const vaults=[36,86,142,194]
export const canyon=x=>9.55+2.31*sin(x*.112+.49)+1.04*sin(x*.264)
export const arch=x=>6.46-2.07*Math.pow(sin(x*.0614),8)+.381*sin(x*.413)
export const lower=x=>canyon(x)-arch(x)
export const upper=x=>canyon(x)+arch(x)
const length=vaults.at(-1)
const ranges=[1,-1]
const targetAt=(n,i)=>{
 let x=vaults[n]-(n===1?i?0:5:0)
 return {x,y:canyon(x)+ranges[i]*[2.16,1.72,0,1.37][n],z:0}
}
export function deep(w,{add,anchor,enter},save){
 w.freeGem=false
 let n=clamp(save.n||0,0,3)
 let d={n,lit:save.lit?.slice()||[false,false],ready:[false,false],count:save.count||0,age:0,
 floats:[],medusas:[],pearl:[],fish:[],flash:0,won:false,drift:save.drift||0,ring:0}
 const progress=()=>w.actors.reduce((m,p)=>min(m,p.x),Infinity)
 const lead=()=>w.actors.reduce((m,p)=>max(m,p.x),0)
 for(let x=7,j=0;x<length-3;x+=4.148,j++){
 if(vaults.some(a=>abs(x-a)<5))continue
 d.pearl.push({x,y:canyon(x)+2.215*sin(x*.35),z:0,id:j,hit:x<d.drift})
 }
 for(let [index,x]of [16,24,48,63,71,99,108,121,134,152,161,175,184].entries()){
 d.medusas.push({x,y:canyon(x),base:canyon(x),offset:index*2.19,size:.864+.371*sin(index+1),away:0,z:0})
 }
 let spawn=i=>{
 const x=d.lit[i]?targetAt(n,i).x:max(d.drift,n?vaults[n-1]+1.62:0)
 let y=(d.lit[i]?targetAt(n,i).y:canyon(x)+1.872*ranges[i])-.973,z=i?.703:-.663
 let slab=add('bubble'+i,x,y,z,1,1,'shell',false)
 let p=anchor(slab,i);p.floor=null;p.angle=1.079;p.airT=.34;p.modelScale=1.065;p.bubble=true
 d.floats.push({i,bump:0,dash:0,rest:0,shield:0,pulse:0,drift:0})
 return p
 }
 enter(spawn(0),spawn(1))
 const target=i=>targetAt(d.n,i)
 function update(){
 w.stats.scores.deep=d.count
 w.keep({n:d.n,count:d.count,lit:d.lit.slice(),drift:d.drift})
 }
 function seek(i){
 let p=w.actors[i],goal=target(i),distance=goal.x-p.x
 let x=min(goal.x,p.x+2.65),y=canyon(x)+ranges[i]*(1.41+.479*sin(x*.35))
 if(distance<5.14)y=mix(y,goal.y,clamp(1-distance*.263))
 if(d.n===2&&distance<12.6)y=goal.y
 return {x,y}
 }
 function before(k,dt){
 d.age+=dt;d.flash=max(0,d.flash-dt)
 if(d.won)return
 for(let m of d.medusas){
 m.y=m.base+sin(w.t*1.318+m.offset)*2.526
 m.away=max(0,m.away-dt)
 }
 if(w.solo){
 let i=1-w.active,p=w.actors[i],a=w.actors[w.active],q=seek(i)
 let dx=min(q.x,a.x+2.576)-p.x,dy=q.y-p.y-.973
 if(a.x>=vaults[d.n]-6.67||d.lit[w.active])dx=q.x-p.x
 k[i].x=clamp(dx*1.68,-1,1);k[i].z=clamp(-dy*1.452,-1,1)
 k[i].use=true;k[i].jump=a.x>p.x+6
 }
 }
 function drive(p,k,dt){
 let i=p.i,b=d.floats[i],a=w.actors[1-i],q=target(i)
 p.px=p.x;p.py=p.y;p.pz=p.z
 for(let f of ['bump','dash','rest','shield','pulse'])b[f]=max(0,b[f]-dt)
 if(d.lit[i]||d.won){
 let f=1-exp(-dt*7.794)
 p.vx=p.vy=0;p.x=mix(p.x,q.x,f);p.y=mix(p.y,q.y-.973,f)
 p.cast=true;p.angle=i?1.91:1.13
 return true
 }
 let dx=k.x,dv=-k.z,mag=max(1,hypot(dx,dv)),push=k.jump||k.press
 if(push&&!b.rest&&(abs(dx)+abs(dv)>.31)){
 b.rest=1.523;b.dash=.453;w.spark('return',p.x,p.y+1.089,i,1,p.z)
 }
 if((k.use||k.fire)&&!b.shield){
 b.pulse=.691;b.shield=1.219
 w.emit({type:'count',n:i?74:69,i})
 }
 if(b.dash>0)p.cast=true
 let swim=5.346*(b.dash?1.938:1),resist=b.bump?.37:1
 let current=d.n===1?1.65*sin(.204*p.x):d.n===2?-.8:0
 let vy=d.n===3?1.27*cos(.156*p.x+w.t*.814):.16*sin(w.t*1.977+i*2.47)
 p.vx=approach(p.vx,dx*swim*resist/mag+current,dt*19.74)
 p.vy=approach(p.vy,dv*swim*resist/mag+vy,dt*22.46)
 if(k.x>.15||p.vx>1.22)p.angle=1.097
 if(k.x<-.15||p.vx< -1.22)p.angle=-1.097
 if(d.n===3&&push)p.vy+=.03
 p.cast=b.pulse>.26||b.dash>0
 p.airPitch=.073*p.vy-.083*abs(p.vx)
 p.x=clamp(p.x+p.vx*dt,max(-1.4,(d.n?vaults[d.n-1]-1.521:-2),a.x-14.22),min(q.x+.664,a.x+14.22))
 p.y=clamp(p.y+dt*p.vy,lower(p.x)+.241,upper(p.x)-2.179)
 let y=p.y+.973
 for(let m of d.medusas){
 if(m.away||abs(p.x-m.x)>4.527)continue
 let radius=hypot(m.x-p.x,m.y-y)
 if((b.pulse&&radius<3.949)||b.dash&&radius<2.443){
 m.away=3.127
 w.spark('return',m.x,m.y,i,1,m.z)
 }else if(radius<m.size+.881&&!b.bump){
 m.away=2.63;b.bump=.633;p.vx=-1.694;p.vy=sign(y-m.y)*3.134
 w.spark('splash',p.x,y,i,1,p.z)
 }
 }
 for(let g of d.pearl)if(!g.hit&&abs(p.x-g.x)<1.960&&hypot(p.x-g.x,y-g.y)<1.636){
 g.hit=true;d.count++
 w.spark('return',g.x,g.y,i,1,g.z);w.emit({type:'pearl',n:66+(d.count%6)*2,i})
 }
 const close=hypot(q.x-p.x,y-q.y)<(d.n===2?3.41:2.113)
 d.ready[i]=close
 if(close&&(d.n===2||d.n===3||k.use||k.fire)){
 d.lit[i]=true;w.spark('beacon',q.x,q.y,i,1,p.z);w.emit({type:'pearl',n:i?76:71,i});update()
 }
 return true
 }
 function after(k,dt){
 if(d.won){w.finishWhen(true,dt,1.22);return}
 const rear=progress()
 if(rear>d.drift+17.77&&!d.lit.some(Boolean)){
 d.drift=max(d.drift,rear-1.221);update()
 }
 if(d.lit.every(Boolean)){
 w.emit({type:'gong'});d.flash=1;d.age=0
 if(d.n===vaults.length-1){d.won=true;return}
 d.n++;d.lit=[false,false];d.ready=[false,false]
 d.drift=vaults[d.n-1]+1.621;update()
 }
 }
 function guide(i){
 if(d.won)return msg('到水面了！')
 if(d.lit[i])return msg('等搭档游过来')
 if(d.ready[i])return msg('按 {skill} 放出声波')
 let p=w.actors[i],b=d.floats[i],q=target(i)
 if(lead()-progress()>12.37&&p.x>progress()+12.365)return msg('等搭档靠近')
 if(q.x-p.x<7.882){
 let text=['点亮同色贝壳','解开小鳐的海草结','穿过水环','游到出口'][d.n]
 return msg((q.y>p.y+2.31?'上浮':q.y<p.y-.37?'下潜':'向右')+' · '+text)
 }
 if(d.medusas.some(o=>!o.away&&o.x>p.x&&o.x-p.x<5.32))return msg('按 {skill} 弹开水母')
 return msg(b.dash?'向右游':d.n===0?'上下游动，向右探洞':'按 {jump} 冲刺')
 }
 return {d,target,seek,before,drive,after,guide,shared:()=>true,keys:()=>['游泳','冲刺','声波'],
 status:()=>[['夜光洞','救出小鳐','穿过水环','潜流出口'][d.n]+'　·　珍珠 '+d.count,clamp(progress()/length)]}
}
