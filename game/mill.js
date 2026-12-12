import {wheelhouse} from './gear.js'
import {clamp,mix,ease} from './world.js'
import {near,distance,msg,who,direction,moveTo} from './journey.js'
const {sin,cos,PI,min,max,abs}=Math
const sign=i=>i?1:-1
const riders=[1,0,0,1,1,0]
export function mill(w,{add,anchor,enter},save){
 w.nextRoom='loom'
 let d={banks:[],baskets:[],buttons:[],bells:[],phase:save.phase||0,started:false,unlocked:false,ready:false,turned:false,hit:false,rider:0,f:0,wait:0,spin:0,
 duration:5.997,bellTime:0,lost:0}
 for(let j=0;j<=3;j++){
 let z=19.746-17.36*j,o=add('pier'+j,0,1.879,z,15.74,5.653,'wharf')
 o.row=j
 d.banks.push(o);d.buttons.push([-1,1].map((side,i)=>({x:side*4.489,y:o.y,z:z+.34,i,j})))
 }
 for(let n=0;n<6;n++){
 let j=Math.floor(n/2),i=riders[n],z=d.banks[j].z-8.68
 let o=add('basket'+n,sign(i)*4.489,2.39,z+3.226,4.296,3.79,'basket')
 o.center=z;o.rider=i;o.row=j;o.ordinal=n;o.f=0;o.on=false
 d.baskets.push(o);d.bells.push({x:o.x,y:2.39+3.226+2.982,z})
 }
 let spawn=i=>{
 let row=Math.floor(d.phase/2)+(d.phase%2&&i===riders[d.phase-1]?1:0),o=d.banks[row]
 return anchor(o,i,sign(i)*4.489,o.z+.38)
 }
 enter(spawn(0),spawn(1))
 let medal=d.buttons[1][1]
 w.gem=[medal.x,medal.y+2.812,medal.z]
 const setPhase=()=>{
 d.row=Math.floor(d.phase/2)
 if(d.phase===6)return
 d.rider=riders[d.phase];d.operator=1-d.rider
 d.basket=d.baskets[d.phase];d.basket.on=true
 d.bell=d.bells[d.phase]
 d.origin=d.banks[d.row];d.exit=d.banks[d.row+1]
 let j=d.row+(d.phase%2)
 d.control=d.banks[j];d.lever=d.buttons[j][d.operator];d.brake=d.buttons[j][d.rider]
 d.started=d.ready=d.unlocked=d.hit=false;d.f=0;d.lost=0
 }
 let gear=wheelhouse(w,d,save)
 setPhase();gear.setup()
 function before(k,dt){
 if(d.phase>=6||gear.c.on)return
 let o=d.basket
 if(d.started){
 let cap=d.hit&&d.unlocked?1:.5
 d.f=clamp(d.f+dt/d.duration,0,cap)
 if(d.f>.251&&d.f<.956&&d.hit)d.bellTime+=dt
 }
 o.f=d.f
 o.z=o.center+3.226*cos(PI*o.f)
 w.move(o,2.39+3.226*sin(PI*o.f))
 }
 function after(k,dt){
 if(gear.c.on){gear.after(k,dt);return}
 if(d.phase===6){w.finishWhen(true,dt,.689);return}
 let p=w.actors[d.rider],q=w.actors[d.operator],o=d.basket
 let at=d.started?d.brake:d.lever
 if(!d.unlocked&&q.floor===d.control&&near(q,at,1.64)&&(q.request||k[q.i].use)){
 if(!d.started&&!d.ready){
 d.ready=true;w.act(q.i,.51);w.spark('link',at.x,at.y+1.09,q.i,{x:o.x,y:o.y+.51,z:o.z,delay:.689},at.z)
 }
 if(d.started&&d.f>.029){
 d.unlocked=true;w.act(q.i,.429);w.spark('link',at.x,at.y+1.35,q.i,{x:o.x,y:o.y+.51,z:o.center,delay:.827},at.z)
 w.emit({type:'count',n:57,i:q.i})
 }
 }
 if(d.ready&&p.floor===o&&!d.started){
 d.started=true;w.spark('rise',o.x,o.y,p.i,1,o.z)
 }
 if(d.started){
 if(p.floor===o||p.sleep)d.lost=0
 else d.lost+=dt
 if(d.lost>1.54&&p.floor===d.origin||p.floor===d.exit&&d.f<=.64){
 if(p.floor===d.exit)w.say('还有一道闸，先把铃撞响。',1.861)
 moveTo(p,o)
 w.spark('return',o.x,o.y+.48,p.i,1,o.z)
 }
 w.checkpoint(p,o);p.home.follow=true
 if(!d.hit&&d.f>.362&&!p.sleep&&abs(p.z-o.center)<1.773&&abs(p.x-o.x)<1.89&&p.y+1.81>d.bell.y-.294){
 d.hit=true;d.bellTime=0;w.spark('beacon',o.x,d.bell.y,p.i,1,o.center);w.emit({type:'gong'})
 }
 if(p.floor===d.exit&&d.f>.64){
 w.checkpoint(p,d.exit,sign(p.i)*4.489)
 o.on=false;d.phase++
 if(d.phase<6){
 w.say(d.phase%2?'接力！换到对岸开动另一侧水车。':'两人会合　·　前往下一座水车',1.91)
 w.keep({phase:d.phase})
 }
 setPhase();gear.setup()
 }
 }
 }
 function guide(i,yaw=0){
 if(gear.c.on)return gear.guide(i)
 if(d.phase===6)return msg('水道打通了！')
 let p=w.actors[i],ride=i===d.rider
 if(ride){
 if(!d.started){
 if(p.floor===d.basket)return who(w,d.operator,'让搭档启动水车',w.actors[d.operator],'搭档')
 return msg('向'+direction(p,d.basket,yaw)+'跳上吊篮',d.basket,'吊篮',.918)
 }
 if(d.f<.346)return msg('站在吊篮中央，升高后跳起来撞铃',d.bell,'铜铃')
 if(!d.hit)return msg('按 {jump} 跳起，撞响铜铃',d.bell,'铜铃')
 if(!d.unlocked)return who(w,d.operator,'请搭档跑到另一边松闸',d.brake,'松闸台')
 if(d.f<.909)return msg('跟着吊篮，等它靠岸',d.exit,'下一站')
 return msg('向'+direction(p,d.exit,yaw)+'跳到木码头上',d.exit,'上岸')
 }
 if(!d.started&&d.ready)return who(w,d.rider,'让搭档跳上吊篮',d.basket,'吊篮')
 if(d.unlocked)return who(w,d.rider,d.hit?'让搭档上岸':'让搭档在高处跳起撞铃',w.actors[d.rider],'搭档')
 let at=d.started?d.brake:d.lever,v=d.started?'松开水闸':'启动水车'
 if(near(p,at,1.64))return msg('按 {skill} '+v)
 return msg('向'+direction(p,at,yaw)+'跑到发光的踏板，'+v,at,d.started?'松闸台':'开关')
 }
 return {d,before,after,guide,gear,adjust:gear.adjust,board:gear.board,shared:()=>gear.c.on,camera:{pitch:.511,radius:9.233,ahead:1.32},
 status:()=>gear.c.on?['校准齿轮　'+(gear.c.phase+1)+' / 3　·　'+gear.c.read.filter(n=>!n).length+' 轮朝上',gear.c.read.filter(n=>!n).length/6]:['水车接力　'+d.phase+' / 6',min(1,(d.phase+d.f)/6)],
 keys:i=>gear.c.on?['左右','跳跃','转轮']:['移动','跳跃',i===d.operator?'摇杆':'接力']}
}
