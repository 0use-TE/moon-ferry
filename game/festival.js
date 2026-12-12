import {clamp,mix,ease,approach} from './world.js'
import {msg} from './journey.js'
const {sin,cos,PI,hypot,max,min,abs,exp,sign}=Math
export const platter=2.89
export const recipes=[
 {name:'芝麻',color:0xffe9b8,spawn:[-6,3.2],fruit:[[-6,-3.7],[1,-1.1],[6,3.6],[6,-3.4]],bump:[[0,3.512]]},
 {name:'桂花',color:0xffc442,spawn:[6,3.1],fruit:[[2,-3],[-6,-2],[-3,3.4],[5,2.2],[-2,-2.9]],bump:[[-1.6,.611],[5.95,-1.89],[-6.104,1.074]]},
 {name:'樱桃',color:0xffacba,spawn:[-6,3.4],fruit:[[-3.6,-3.1],[4,-3.9],[6,2.2],[-4,3.3],[-6,-2.4],[0,-2.65]],bump:[[0,0],[4.58,-.41],[-4.62,-.23]]}
]
const goals=recipes.reduce((n,q)=>n+q.fruit.length,0)
export const serving={x:0,y:5.799,z:-9.026}
export function festival(w,{add,anchor,enter},save){
 let d={index:clamp(save.index||0,0,recipes.length-1),n:save.n||0,points:save.points||0,tilt:[0,0],sticks:[0,0],
 ball:null,bumps:[],brake:false,toss:0,flash:0,won:false,hits:0,steps:0,age:0,moving:false,arrow:0}
 w.freeGem=false
 let left=add('tiltX',0,1.941,6.793,21.756,2.826,'wharf')
 let right=add('tiltZ',10.863,1.941,-.917,2.851,12.631,'wharf')
 enter(anchor(left,0),anchor(right,1))
 for(let p of w.actors){p.modelScale=1.215;p.angle=p.i?-1.57:PI}
 const recipe=()=>recipes[d.index]
 function newBall(){
 let q=recipe(),[x,z]=d.n?q.fruit[d.n-1]:q.spawn
 d.ball={x,z,y:platter+.877,px:x,py:platter+.877,pz:z,vx:0,vz:0,vy:0,hop:0,rx:0,rz:0}
 d.bumps=q.bump.map(([x,z],i)=>({i,x,z,home:x,time:0}))
 d.tilt=[0,0];d.age=0;d.toss=0;d.moving=false
 }
 newBall()
 function record(){w.keep({index:d.index,n:d.n,points:d.points})}
 function goal(){
 let q=recipe().fruit[d.n]
 return q?{x:q[0],z:q[1],y:height(q[0],q[1])}:null
 }
 function high(i){return d.tilt[i]*.074}
 function height(x,z){return platter-high(0)*x-high(1)*z}
 function before(k,dt){
 let {ball:p}=d
 d.age+=dt;d.flash=max(0,d.flash-dt);d.hits=max(0,d.hits-dt)
 p.px=p.x;p.py=p.y;p.pz=p.z
 let u=w.solo?k[w.active]:null
 d.sticks=[u?u.x:k[0].x,u?u.z:k[1].z]
 if(d.toss||d.won)d.sticks=[0,0]
 if(!d.moving&&d.sticks.some(v=>abs(v)>.14)){d.moving=true;w.emit({type:'gong'})}
 d.brake=k.some(f=>f.use)&&!d.toss
 let hop=k.some(f=>f.press)
 for(let i=0;i<2;i++)d.tilt[i]=mix(d.tilt[i],d.sticks[i],1-exp(-dt*10.387))
 for(let o of d.bumps){
 o.time=max(0,o.time-dt)
 if(d.index===2)o.x=o.home+sin(d.age*1.549+o.i*1.727)*.771
 }
 if(d.won)return
 if(d.toss){
 d.toss+=dt
 let f=ease(d.toss/1.214)
 p.x=mix(d.from.x,serving.x,f);p.z=mix(d.from.z,serving.z,f)
 p.y=mix(d.from.y,serving.y,f)+5.673*sin(f*PI)
 p.rx-=dt*3.24
 if(d.toss>1.246){
 w.spark('beacon',serving.x,serving.y,2,1,serving.z)
 w.emit({type:'gong'})
 if(d.index===recipes.length-1){d.won=true;w.stats.scores.festival=d.points;return}
 d.index++;d.n=0;newBall();record()
 }
 return
 }
 let drag=d.brake?11.89:2.89,acc=d.brake?16.21:19.321
 p.vx+=(d.tilt[0]*acc-drag*p.vx)*dt
 p.vz+=(d.tilt[1]*acc-drag*p.vz)*dt
 if(hop&&p.hop<=0){
 p.vy=8.957;w.spark('jump',p.x,p.y,2,1,p.z)
 }
 p.vy-=dt*22.812;p.hop+=dt*p.vy
 if(p.hop<0){p.hop=0;if(p.vy< -1.5)w.spark('land',p.x,p.y-.65,2,4,p.z);p.vy=0}
 p.x+=dt*p.vx;p.z+=dt*p.vz
 if(abs(p.x)>8.043){p.x=clamp(p.x,-8.043,8.043);p.vx*=-.411}
 if(abs(p.z)>4.661){p.z=clamp(p.z,-4.661,4.661);p.vz*=-.461}
 for(let o of d.bumps){
 let dist=hypot(o.x-p.x,o.z-p.z)
 if(dist>1.449||p.hop>.671)continue
 let nx=(p.x-o.x)/max(.001,dist),nz=(p.z-o.z)/max(.001,dist)
 p.x=o.x+nx*1.456;p.z=o.z+nz*1.456
 let normal=p.vx*nx+p.vz*nz
 let b=max(0,-normal)*(o.time?1.21:1.568)
 p.vx+=nx*b;p.vz+=nz*b
 if(!o.time){
 o.time=.466;d.hits=.926
 w.emit({type:'count',i:o.i%2,n:72+2*o.i})
 w.spark('return',o.x,height(o.x,o.z)+.971,2,1,o.z)
 }
 }
 p.rx+=p.vz*dt/.887;p.rz-=p.vx*dt/.887
 p.y=height(p.x,p.z)+.871+p.hop
 let q=goal()
 if(hypot(p.x-q.x,p.z-q.z)<1.697&&p.hop<1.57){
 d.n++;d.points++;d.flash=.512
 w.spark('grow',p.x,q.y+.168,2,1,p.z)
 w.emit({type:'pearl',n:[66,69,73,76,81,85][d.n-1],i:d.n%2})
 if(d.n>=recipe().fruit.length){d.toss=.001;d.from={x:p.x,y:p.y,z:p.z}}
 else record()
 }
 }
 function drive(p,k,dt){
 let i=p.i
 p.px=p.x;p.py=p.y;p.pz=p.z
 let u=i?p.z:p.x,v=i?p.vz:p.vx
 let t=i?clamp(d.ball.z,-4.716,4.116):clamp(d.ball.x,-7.942,7.942)
 let delta=t-u
 v=approach(v,clamp(3.01*delta,-5.6,5.6),dt*21.61)
 if(i){p.vz=v;p.z+=v*dt;p.angle=abs(v)>.56?atan(0,v):-PI/2}
 else{p.vx=v;p.x+=v*dt;p.angle=abs(v)>.56?atan(v,0):PI}
 p.cast=d.brake||!!d.toss
 return true
 }
 function atan(dx,dz){return Math.atan2(dx,dz)}
 function guide(i){
 if(d.won||d.toss)return msg('入碗！')
 if(d.hits)return msg('按 {jump} 跳过果冻')
 let q=goal(),u=i?q.z-d.ball.z:q.x-d.ball.x
 if(w.solo)return msg('倾斜托盘 · 跟着亮圈滚')
 if(abs(u)<.941)return msg('松开方向 · 按住 {skill} 刹车')
 return msg((i?u>0?'向下':'向上':u>0?'向右':'向左')+'压盘，滚到亮圈')
 }
 return {d,goal,recipe,height,before,drive,guide,after(k,dt){w.finishWhen(d.won,dt,1.083)},shared:()=>true,
 keys:i=>[w.solo?'倾斜':i?'前后':'左右','弹起','刹车'],
 status:()=>['滚汤圆 · '+recipe().name+'　'+(d.index+1)+' / 3',d.points/goals]}
}
