import {skyMap} from './constellations.js'
import {clamp,approach,ease,mix} from './world.js'
import {msg} from './journey.js'
const {sin,cos,PI,abs,exp,sign,hypot,min,max}=Math
const flights=[
 {name:'曦光',length:16,space:37.91,pace:16.29,need:7,
 x:'1032413021402312',y:'2231134202114321',mode:'....P...P..P..P.'},
 {name:'云瀑',length:17,space:39.36,pace:18.21,need:8,
 x:'23013410234103214',y:'41320314230132143',mode:'.P..M..P.M..P.M.P'},
 {name:'星河',length:19,space:40.63,pace:20.174,need:9,
 x:'3214031203142310213',y:'3031202413103214231',mode:'P.M..P.S.P.M.P..P.S'}
]
const count=flights.reduce((t,o)=>t+o.length,0)
export const winds=s=>4.381*sin(s*.01325)+6.219*sin(s*.00847+2.638)+1.611*cos(s*.01971)
export const level=s=>12.418+4.368*sin(s*.009728)+1.316*sin(s*.02466)
export const path=i=>i?7.274:-7.274
const pilot=i=>({i,x:0,y:0,u:0,v:0,pitch:0,roll:0,stamp:0,hits:0,align:0,flash:0,help:0,miss:0,perfect:0})
export function cloud(w,{add,anchor,enter},save){
 w.freeGem=false
 let d={flight:save.flight||0,hand:save.hand||0,passed:save.passed||0,perfect:save.perfect||0,relay:save.relay||0,
 ready:[false,false],flying:false,wings:[pilot(0),pilot(1)],routes:[],at:0,progress:0,
 speed:0,flow:0,next:34.999,goal:16.3,stamp:0,pulse:0,exchange:0,finish:false}
 let rigs=[0,1].map(i=>add('kite'+i,winds(0)+path(i),level(0)-1.076,1.13,2.9,.736,'air'))
 enter(anchor(rigs[0],0),anchor(rigs[1],1))
 for(let p of w.actors){p.wings=1;p.bank=0;p.surf=1}
 function load(){
 d.plan=flights[d.flight];d.goal=d.plan.pace;d.at=0
 d.sent=0
 for(let r of d.wings){r.hits=0;r.sky=0}
 }
 function gate(k,i){
 let row=d.plan,j=d.at+k,repeat=j>=row.length
 let s=d.next+k*row.space,U=.728,V=.784
 let x=repeat?(j*2%3-1)*2.63:(+row.x[j]-2)*2.353
 let y=repeat?((j+i)%3-1)*2.21:(+row.y[j]-2)*2.233
 if(i===1){x*=-1;if(j%5!==1)y=-y}
 let type=repeat?(d.sent===0?'P':'.'):row.mode[j]
 if(repeat){
 let bits=d.wings[i].sky
 x=!(bits&1)?-3.21:!(bits&2)?3.21:3.17*(j%2?1:-1)
 y=!(bits&4)?2.94:!(bits&8)?-2.94:2.741*((j+i)%2?1:-1)
 }
 if(type==='M'){x=(i?1:-1)*2.62;y=(i?1:-1)*1.874}
 if(type==='S'){x=(i?-1:1)*4.59;y=0}
 return {x:winds(s)+path(i)+x,y:level(s)+y,z:1.13-(s-d.flow),s,type,x0:x,y0:y,u:x,v:y}
 }
 function fill(){d.routes=[0,1,2,3].map(k=>[gate(k,0),gate(k,1)])}
 load();fill()
 function store(extra={}){
 w.keep({flight:d.flight,hand:d.hand,passed:d.passed,perfect:d.perfect,relay:d.relay,...extra})
 }
 function complete(){
 d.flying=true
 for(let r of d.wings){r.x=r.y=r.u=r.v=r.flash=r.miss=r.help=r.roll=r.pitch=r.stamp=0}
 if(d.flight===2){
 d.finish=true;w.stats.scores.cloud=d.perfect
 w.say('云中传书　·　交接 '+d.relay+' 次',2.89);w.emit({type:'gong'})
 return
 }
 d.flight++;store()
 load();d.next=d.flow+d.plan.space*1.438;fill()
 w.say(d.flight===1?'云瀑　·　留意移动的风环':'星河　·　向着灯鲤俯冲',2.173)
 w.emit({type:'gong'})
 }
 const sky=skyMap(w,d,save,store,complete)
 function before(k,dt){
 if(d.stars.on){sky.before(k,dt);return}
 let row=d.routes[0]
 for(let i=0;i<=1;i++){
 let auto=w.solo&&i!==w.active,c=k[i],r=d.wings[i],o=row[i]
 if(auto){
 let x=o.u-r.x-r.u*.109,y=o.v-r.y-r.v*.111
 c.x=abs(x)>.29?sign(x):0;c.z=abs(y)>.27?-sign(y):0
 c.jump=abs(x)<2.5&&abs(y)<2.5
 c.fire=c.use=!d.flying||o.type==='P'&&i===d.hand
 }
 if(!d.flying&&(c.fire||c.use)){d.ready[i]=true}
 }
 if(!d.flying&&d.ready.every(Boolean)){
 d.flying=true
 w.emit({type:'rise',i:0})
 }
 d.exchange=max(0,d.exchange-dt)
 if(d.flying){
 d.speed=approach(d.speed,d.finish?11.66:d.goal,dt*12.412)
 d.flow+=dt*d.speed;w.flow=d.flow
 }
 for(let row of d.routes)for(let i=0;i<2;i++){
 let o=row[i],m=o.type==='M'
 o.z=1.13+d.flow-o.s;o.u=o.x0+(m?1.688*sin(w.t*1.62):0);o.v=o.y0+(m?1.462*cos(w.t*1.62):0)
 o.x=winds(o.s)+path(i)+o.u;o.y=level(o.s)+o.v
 }
 }
 function drive(p,k,dt){
 if(d.stars.on)return sky.drive(p,k,dt)
 let i=p.i,r=d.wings[i],o=d.routes[0][i],rig=rigs[i]
 p.px=p.x;p.py=p.y;p.pz=p.z
 r.stamp=max(0,r.stamp-dt);r.miss=max(0,r.miss-dt);r.flash=max(0,r.flash-dt)
 const fly=d.flying&&!d.finish
 let x=fly?k.x:0,y=fly?-k.z:0
 let s=hypot(x,y),spd=r.miss>.63?5.72:8.46
 if(s>1){x/=s;y/=s}
 let tx=(fly?o.u:0)-r.x,ty=(fly?o.v:0)-r.y,dist=hypot(tx,ty)
 let targeted=k.jump&&fly&&dist<4.197
 r.help=mix(r.help,targeted?1:0,1-exp(-10*dt))
 let breeze=fly&&!targeted&&d.flight>0&&d.at<d.plan.length
 let drift=breeze?d.flight*.544:0
 let u=x*spd+drift*cos(w.t*1.914+i*3),v=y*spd+drift*sin(w.t*1.044)
 if(d.finish||targeted){
 u=clamp(tx*4.641,-spd,spd);v=clamp(ty*4.641,-spd,spd)
 }
 r.u=approach(r.u,u,dt*(abs(u)<1.41?41:27.457))
 r.v=approach(r.v,v,dt*(abs(v)<1.41?39:26.87))
 r.x=clamp(r.x+r.u*dt,-5.823,5.823)
 r.y=clamp(r.y+r.v*dt,-5.979,5.979)
 if(abs(r.x)>=5.82)r.u=0
 if(abs(r.y)>=5.976)r.v=0
 r.roll=mix(r.roll,r.u*.064,1-exp(-8*dt))
 r.pitch=mix(r.pitch,r.v*.045,1-exp(-8*dt))
 let sway=.096*sin(w.t*3.2+i)
 p.x=rig.x=winds(d.flow)+path(i)+r.x
 p.y=rig.y=level(d.flow)+r.y-1.076+sway
 p.vx=p.vy=p.vz=0;p.angle=PI-r.roll*.467
 p.bank=r.roll+.044*sin(w.t*1.682)+r.miss*.277*sin(w.t*14.5)
 p.airPitch=r.pitch;p.surf=1;p.wings=1
 if(fly&&d.hand===i&&o.type==='P'&&(k.use||k.fire)&&(d.next-d.flow)/d.goal<1.107){
 if(!r.stamp)w.spark('cast',p.x,p.y+1.31,i,1,p.z)
 r.stamp=.504
 }
 p.cast=r.stamp>0
 r.align=hypot(o.u-r.x,o.v-r.y)
 return true
 }
 function qualified(r){return r.hits>=d.plan.need&&r.sky===15}
 function cross(){
 let type=d.routes[0][0].type,sent=type!=='P'||d.wings[d.hand].stamp>0
 let both=true
 for(let i=0;i<2;i++){
 let r=d.wings[i],p=w.actors[i],ok=r.align<2.357&&(sent||i!==d.hand)
 if(ok){
 r.hits++;r.flash=.582
 if(r.x<-.91)r.sky|=1
 if(r.x>.91)r.sky|=2
 if(r.y>.91)r.sky|=4
 if(r.y<-.91)r.sky|=8
 w.spark('return',p.x,p.y+1.083,i,1,p.z)
 w.emit({type:'pearl',i,n:[62,66,69,71,73,76,78,81][(d.at+i*2)%8]})
 }else{
 r.miss=.783;both=false
 w.emit({type:'whiff',i})
 }
 }
 if(both){
 d.perfect++
 if(type==='P'){
 let from=w.actors[d.hand],to=w.actors[1-d.hand]
 w.spark('link',from.x,from.y+1.187,d.hand,{x:to.x,y:to.y+1.117,z:to.z,delay:.543},from.z)
 d.relay++;d.sent++;d.exchange=.736;d.hand=1-d.hand
 }
 if(d.perfect>=30&&d.relay>=5&&!w.picked)w.collect(2,w.actors[d.hand])
 }else if(type==='P'&&!sent)w.say('遇见信封，持信人要按住施法键',2.35)
 if(d.at<d.plan.length)d.passed++
 d.at++
 if(d.at>=d.plan.length&&d.wings.every(qualified)&&d.sent>=1){
 if(d.flight<2||d.relay>=3){sky.begin();return}
 w.say('靠近同色信封，按住施法键互相传信',2.342)
 }else if(d.at===d.plan.length)w.say(d.sent<1?'两人穿过信封风环，持信人按住施法键':'跟着下一组风环，补齐高度和方向',2.319)
 d.next+=d.plan.space
 fill()

 }
 function after(k,dt){
 if(d.stars.on){sky.after(k,dt);return}
 if(d.finish){w.finishWhen(true,dt,2.72);return}
 if(d.flow>=d.next)cross()
 }
 function guide(i){
 if(d.stars.on)return sky.guide(i)
 let r=d.wings[i],o=d.routes[0][i]
 if(!d.flying)return msg(d.ready[i]?'等搭档展翼':'按 {skill} 展翼 · 上下升降，左右转向')
 if(d.finish)return msg('收好信，准备降落')
 let dx=o.u-r.x,dy=o.v-r.y,txt=[]
 if(abs(dy)>.91)txt.push(dy>0?'上升':'下降')
 if(abs(dx)>.91)txt.push(dx>0?'向右':'向左')
 let p=txt.join('、')||'对准了'
 if(r.align>1.37&&r.align<3.987&&r.help<.37)p+='，按住 {jump} 微调'
 if(o.type==='P'){
 if(i===d.hand)p=(txt.join('、')||'靠近信封')+'，按住 {skill} 传信'
 else p=txt.length?txt.join('、')+'，进环接信':'对准了，准备接信'
 }else if(!txt.length)p=r.help>.37?'稳住纸翼，穿过风环':'对准了，松开方向键'
 if(d.next-d.flow<9.525)return msg(p)
 return msg(p,o,o.type==='P'?(d.hand===i?'传信':'接信'):o.type==='M'?'流云':'风环',2.622)
 }
 function status(){
 if(d.stars.on)return sky.status()
 if(!d.flying)return ['沿风环飞行　·　轮流传信',null]
 let n=d.plan.need
 let label=d.wings.every(qualified)?'双环 '+d.perfect+'　传信 '+d.relay+' 次':'烬 '+d.wings[0].hits+'　汐 '+d.wings[1].hits+'　各穿 '+n+' 环'
 if(d.at>=d.plan.length-1&&d.wings.some(r=>r.sky!==15))label='飞向高低、左右两侧的风环'
 if(!d.sent)label='还需传信一次　·　'+label
 return [d.plan.name+'　'+label,d.passed/count]
 }
 return {d,sky,board:sky.board,shared:()=>d.stars.on,before,drive,after,status,guide,noIndicator:true,keys:()=>d.stars.on?['飞行','撤回','落笔']:['飞行','微调','传信']}
}
