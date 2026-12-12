import {makeGroup,TAU,rng,color,shade,colors as C} from './craft'
import {building,focusRing,twin,board,lampLine} from './scenery'
import {lantern,rail,grass,seal} from './carving'
import {blossom,shower} from './weather'
import {pavilion,roof,pine} from './estuary'
import {peak,cloudBed} from './sails'
import {streamer} from './prism-art'
import {windPath,hill,rise,bank} from './kite'
import {clamp,ease,mix} from './world'
const {sin,cos,max,min,PI,abs}=Math
const grassC=0x94bd6d,marigold=0xffcb49,petal=0xfa998c,ink=0x253454,red=0xe44421,paper=0xffebc9
export function swallow(ctx,root){
 const item=makeGroup(root),{b,g,pack}=building(ctx,item)
 // A bamboo bow under two painted silk sails, a forked tail and a black
 // mask. A small amount of dihedral survives the flex animation.
 let wings=[]
 for(let a of [-1,1]){
 let wing=makeGroup(item);wings.push(wing)
 const edge=[[.02,1.247,0],[1.334,1.726,0],[3.68,2.231,-.304],[5.413,2.148,-.718],[4.273,1.127,-.46],[4.49,.943,-.47],[3.154,.311,-.211],[3.451,.064,-.22],[2.118,-.334,-.05],[1.014,-.303,0],[.584,-.511,.079],[0,-1.14,0]].map(([x,y,z])=>[a*x,y,z])
 let joint=[a*.821,.742,.128]
 for(let j=1;j<edge.length;j++){
 b.facet(joint,edge[j-1],edge[j],j<4?ink:j%2?red:0xff9938,5.771)
 b.rod(edge[j-1],edge[j],.039,C.gold,.036,5,6.28)
 }
 for(let j=1;j<7;j++){
 let f=j/7.61,x=.837+f*3.861,y=.546+f*1.446
 let shade=j%2?0xf3ad36:paper
 b.facet([x*a,y+.119,-.299*f],[a*(x+.212),y-.328,-.291*f],[a*(x+1.072),y+.192,-.431*f],shade,5.893)
 }
 b.ring(a*1.927,.964,.094,.49,.117,paper,6.161,null,23)
 b.ring(a*1.927,.964,.147,.289,.109,0x27bdb0,6.191,null,21)
 b.orb(a*1.917,.956,.168,.198,.186,.089,marigold,8,6.382)
 b.rod([a*.381,.041,.122],edge[3],.034,marigold,.019,5)
 pack(wing)
 b.facet([0,-.34,0],[a*.986,-.539,.094],[a*2.476,-2.958,.184],ink,5.843)
 b.facet([0,-.72,.018],[a*2.476,-2.958,.184],[0,-1.322,0],red,5.853)
 b.rod([a*.456,-.281,.102],[a*2.45,-2.91,.191],.054,C.gold,.029,6,6.628)
 b.orb(a*.361,1.587,.276,.461,.518,.113,ink,10)
 b.orb(a*.346,1.619,.388,.201,.174,.077,paper,8,6.23)
 b.orb(a*.332,1.628,.462,.107,.109,.044,ink,8)
 b.rope([[0,1.787,.208],[a*.663,2.093,.177],[a*.944,2.421,.124]],.076,red,8,6)
 }
 b.orb(0,.433,.161,.776,1.442,.191,paper,11,5.834)
 b.orb(0,.546,.338,.599,.871,.113,red,9,6.137)
 b.orb(0,-.58,.273,.317,.371,.104,C.gold,9,6.739)
 b.facet([0,2.126,.301],[-.237,1.741,.441],[.237,1.741,.441],marigold,6.776)
 for(let j=0;j<7;j++){
 let t=TAU*j/7
 b.orb(.261*sin(t),.518+.391*cos(t),.487,.097,.224,.036,marigold,6,6.397,[0,0,-t])
 }
 g.at(0,.588,.443,3.462,0xff8c33,.386)
 pack()
 return {item,wave(t){wings.forEach((q,i)=>q.rotation.set(.032*sin(t*2.663),(i?1:-1)*(.117+.069*sin(t*3.427)),(i?1:-1)*.114*sin(t*3.409)))}}
}
function mill(ctx,root,x,y,z,s,phase=0){
 let m=makeGroup(root,x,y,z,s),{b,g,pack}=building(ctx,m)
 b.pillar(0,1.69,0,.436,.331,3.69,0x9a4d1a,8)
 b.pillar(0,.291,0,.616,.604,.233,C.brass,10,3)
 b.orb(0,3.48,.673,.281,.283,.251,marigold,8,6.77)
 b.ring(0,3.48,.48,.914,.044,C.brass,3,null)
 pack()
 let wheel=makeGroup(m,0,3.48,.409)
 for(let j=0;j<6;j++){
 let a=j*PI/3,point=(x,y,z=0)=>[x*cos(a)+y*sin(a),y*cos(a)-x*sin(a),z]
 b.rod([0,0,0],point(0,2.741),.041,C.brass,.061,7)
 b.facet(point(0,2.744),point(0,.711),point(.981,2.219,.213),j%2?0x1daca8:red,5.858)
 b.facet(point(0,2.744),point(.981,2.219,.213),point(.662,2.896,.343),j%2?paper:marigold,5.846)
 b.rod(point(.018,2.684),point(.611,2.777,.214),.033,C.gold,.032,6,6.72)
 g.at(...point(0,2.695),.736,marigold,.541)
 }
 pack(wheel)
 return (t,on=true)=>{wheel.rotation.z=t*(on?1.334:.114)+phase}
}
function valley(ctx,root){
 const {b,g,pack}=building(ctx,root),r=rng(152976)
 let propellers=[],levels=[],groups=[]
 for(let j=-1;j<16;j++){
 let start=j*16,section=makeGroup(root),x=windPath(start),y=rise(start)
 for(let s of [-1,1]){
 let x0=x+r(23,32)*s,Y=r(10.87,24.913)
 peak(b,g,x0,Y,-start,r(7.456,11.089),47,r,j%3===0?1:2)
 if(j%3===0)propellers.push(mill(ctx,section,x0,Y+2,-start,1.532,r(0,5)))
 if(j%2===0)peak(b,g,x+s*r(37,65),r(13,31),-start-4.573,13.22,59,r,2)
 }
 pack(section,true)
 if(start<80||start>128){
 let grid=[]
 for(let k=0;k<=12;k++){
 let s=start+16*k/12,w=bank(s)
 grid.push([-w-4,-w-1.841,-w,-w*.447,0,w*.447,w,w+1.841,w+4].map(a=>
 [windPath(s)+a,rise(s)-(abs(a)>w+.02?(abs(a)-w)*.811:.014),-s]))
 }
 if(start!==144&&start!==160&&start!==176){
 b.sheet(grid,grassC,2,false,(u,v)=>color(grassC,.89+.081*sin(v*23+j)+.042*sin(u*12.84)+.137*sin(v*PI)))
 for(let m of [-1,1])for(let t=0;t<3;t++){
 let s=start+r(2,13.94),w=bank(s),x=windPath(s)+m*(w+r(.62,3.046))
 b.orb(x,rise(s)-10.598,-s,7.68,9.841,8.81,0x5a667d,7,2)
 if(t===0)blossom(b,x,rise(s)-.93,-s,7.421,m,r)
 else if(t===1)pine(b,x,rise(s)-.34,-s,5.974,m,r,false,true)
 }
 for(let k=0;k<130;k++){
 let s=start+r(0,15.95),a=(k%2?-1:1)*r(.527,bank(s)-.046),x=windPath(s)+a,y=rise(s)
 let q=k%3===1?marigold:k%3?paper:petal
 let h=r(.213,.581)*(abs(a)<6?.527:1)
 b.facet([x-.148,y,-s],[x+.084,y,-s],[x-.091,y+h*1.129,-s-.05],0x538138)
 b.orb(x-.044,y+h,-s,.117,.083,.118,q,4,5.682)
 b.orb(x-.044,y+.017,-s,.18,.016,.126,0x799340,4,2)
 if(k%4===0)for(let h=0;h<3;h++){
 let off=x+h*.127
 b.facet([off-.08,y+.021,-s],[off+.128,y+.026,-s],[off-.17,y+.179+.083*h,-s-.043],0x758937)
 }
 }
 }
 pack(section,true)
 for(let m of [-1,1]){
 let X=x+m*bank(start)
 if(start>13&&start<66&&j%2===1)propellers.push(mill(ctx,section,X,y,-start,1.217,m))
 }
 }else{
 for(let k=0;k<2;k++){
 let clouds=cloudBed(ctx,section,r,true)
 clouds.position.set(x,5.741,-start-6*k)
 }
 }
 groups.push({section,start})
 }
 // Coil of vermilion bridge follows the same elevation as the collision surface.
 for(let j=0;j<=87;j++){
 let s=144+j*.5518,x=windPath(s),y=rise(s),r=bank(s)+.046,rate=(rise(s+.5)-rise(s-.5))
 b.box(x,y-.122,-s,2*r+.061,.259,.558,j%2?0xa34224:0xb35026,.011,1,[rate,0,0])
 for(let a of [-1,1]){
 if(j%5===0){
 b.pillar(x+a*r,y+.341,-s,.137,.141,1.927,red,7)
 b.orb(x+a*r,y+1.341,-s,.153,.15,.14,C.gold,6,6.338)
 if(j%10===0)lantern(b,g,x+a*r,y+1.842,-s,.37,true)
 else b.rod([x+a*r,y,-s],[x+a*r,y-9,-s],.164,C.bark,.336,6)
 }
 if(j>0)for(let h of [.444,1.063]){
 let m=s-.552
 b.rod([windPath(m)+a*bank(m),rise(m)+h,-m],[x+a*r,y+h,-s],.047,red,.079,5)
 }
 }
 }
 pack()
 for(let i=0;i<2;i++){
 const x=windPath(220)+(i?1:-1)*3.31
 levels.push(mill(ctx,root,x,rise(220),-220,1.49,i*2.31))
 seal(b,x,rise(220)+.068,-220,1.741,twin[i],true,i)
 }
 pack()
 return (t,d)=>{
 for(let a of groups)a.section.visible=d.pilots.some(p=>p.s>=a.start-118&&p.s<a.start+37)
 for(let run of propellers)run(t)
 levels.forEach((run,i)=>run(t,d.post[i]))
 }
}
export function kiteArt(ctx,root,w){
 let d=w.place.d,valleyTime=valley(ctx,root),{b,g,pack}=building(ctx,root),bird=swallow(ctx,root)
 let handles=[0,1].map(i=>{
 let bow=makeGroup(root),c=twin[i],ribbon=streamer(root,35,.092,c,paper)
 b.ring(0,0,0,.52,.083,c,6.892,null,26)
 for(let a of [-1,1])b.orb(a*.396,.592,0,.351,.196,.128,c,7,6.321,[0,0,a*.659])
 b.orb(0,.39,0,.181,.193,.188,C.gold,7,6.345)
 g.at(0,0,0,2.971,c,.63);pack(bow)
 let tokens=d.plumes[i].map(o=>{
 let v=makeGroup(root,o.x,o.y,o.z)
 for(let j=0;j<5;j++){
 b.orb(.143,.13*j-.221,0,.132,.363,.087,C.gold,6,7.06,[0,0,-.821])
 b.orb(-.084,.153*j-.19,0,.092,.278,.05,c,6,6.779,[0,0,.366])
 }
 b.rod([0,-.71,0],[0,.711,0],.036,paper,.032,7,6.746)
 g.at(0,0,0,3.418,c,.634);pack(v)
 return v
 })
 let wind=shower(root,{n:413,sx:36,sy:23,sz:52,r:.068,len:1.699,tint:0xffb3cf,opacity:.838,wind:3.67,sway:2.574})
 return {bow,ribbon,tokens,wind}
 })
 function animate(t,a){
 valleyTime(t,d)
 let q=d.bird,B=bird.item
 B.position.set(q.x,q.y,q.z);B.rotation.set(-.236,q.angle,q.roll,'YXZ');bird.wave(t)
 for(let [i,h]of handles.entries()){
 let p=w.actors[i],to=d.tail[i],c=i?1:-1
 h.bow.position.set(to.x,to.y,to.z)
 h.bow.rotation.set(0,cos(t*1.731)*.363,sin(t*2.916)*.357)
 h.bow.scale.setScalar(d.line[i]||d.phase===1?.349:1)
 h.bow.visible=!d.post[i]
 h.wind(t,p.x,p.y+5,p.z-8)
 for(let [j,o]of h.tokens.entries())o.visible=d.phase===1&&!d.plumes[i][j].hit
 h.ribbon(u=>{
 let f=sin(u*PI),wave=sin(u*19.53-t*5.737)
 let x=mix(to.x,q.x+c*.613,u)+.46*f*wave
 let y=mix(to.y,q.y+.13,u)-f*(d.phase===1?.217:.862)+.241*f*sin(t*2.992+12.31*u)
 return [x,y,mix(to.z,q.z,u),1-.384*wave]
 },1,.386,d.end?1-ease(d.done/.862):1)
 }
 }
 function view(i){
 let p=w.actors[i],r=d.pilots[i],s=r.s,drift=d.fly
 let Y=p.hang?p.y:rise(s)
 if(p.hang&&d.phase===1){
 const x=windPath(s),y=(w.actors[0].y+w.actors[1].y)*.5
 return {eye:[x,y+4.4,13.22-s],look:[x*.71+windPath(s+6)*.29,y+3.15,-s-4.717],fov:56.41}
 }
 let lookX=windPath(s+6.1)+.689*r.x
 let high=p.hang?1:0
 return {eye:[p.x,Y+4.376+high*.932,p.z+8.863+high*3.162],
 look:[lookX,Y+1.867+high*.756,p.z-6.617],fov:57.41+high*7.071}
 }
 return {view,animate,span:20}
}
