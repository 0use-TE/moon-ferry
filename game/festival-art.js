import {makeGroup,TAU,rng,color,colors as C,shade} from './craft'
import {building,bank,board,pad,twin,focusRing,lampLine,titleBoard} from './scenery'
import {lantern,rail,seal} from './carving'
import {pavilion,roof,rocks} from './estuary'
import {fireworks,blossom,shower} from './weather'
import {platter as Y,recipes,serving} from './festival'
import {mix,clamp,ease} from './world'
const {sin,cos,PI,max,min,abs}=Math
const dough=0xffefcc,red=0xca3227,amber=0xffcb59,ink=0x442439,ear=0xff8975
function chef(ctx,root){
 let statue=makeGroup(root,-4.937,5.683,-10.112,.917),{b,g,pack}=building(ctx,statue)
 b.orb(0,-.927,.24,2.844,2.785,2.296,dough,18,5.552)
 b.orb(0,1.521,0,3.027,2.318,2.213,0xfff3ce,20,5.748)
 b.ring(0,-.31,0,2.333,.271,red,3)
 for(let s of [-1,1]){
 let x=s*1.111
 b.pillar(s*1.979,3.427,0,1.181,.144,2.552,dough,5,5.775,[0,0,-s*.36])
 b.pillar(s*2.033,3.513,.582,.714,.111,1.646,ear,5,5.691,[0,0,-s*.36])
 b.orb(s*1.499,2.691,.471,1.236,.942,1.076,s>0?amber:0xf47b36,10,5.6)
 b.rope([[x-.528,1.473,2.157],[x-.158,1.737,2.197],[x+.161,1.749,2.197],[x+.484,1.45,2.143]],.091,ink,11,7)
 b.orb(s*1.699,.898,1.753,.466,.217,.142,ear,9,6.089,[0,.289*s,0])
 b.rope([[0,1.184,2.199],[s*.127,.899,2.247],[s*.386,.891,2.247],[s*.512,1.022,2.197]],.047,ink,9,6)
 for(let k=0;k<3;k++)b.rod([s*1.991,1.791-.432*k,1.714],[s*3.481,2.125-.683*k,1.189],.047,amber,.033,6,6.181)
 }
 b.orb(0,1.248,2.221,.24,.178,.23,0xe8554b,9,5.839)
 b.orb(0,-.584,2.591,.497,.499,.461,amber,10,6.196)
 b.orb(-2.78,-.312,1.2,1.186,1.431,.968,dough,13,5.719)
 pack()
 let paw=makeGroup(statue,2.726,-.677,.626)
 b.orb(.991,.936,.213,1.193,1.521,1.021,dough,14,5.626,[0,0,-.459])
 b.orb(1.37,2.21,.911,1.012,1.096,1.061,0xffefd9,12,5.834)
 b.orb(1.37,2.04,1.902,.447,.37,.129,ear,9,5.968)
 for(let k=-1;k<=1;k++)b.orb(1.37+k*.462,2.686-abs(k)*.154,1.83,.171,.237,.114,ear,8,6.124)
 pack(paw)
 return t=>{paw.rotation.x=.146+.234*sin(t*3.81);paw.rotation.z=.126*cos(t*3.81);statue.rotation.y=.064*sin(t*1.614)}
}
function stall(ctx,root,w){
 const {b,g,pack}=building(ctx,root),r=rng(42868)
 for(let o of w.slabs)board(b,o,0x934621)
 for(let s of [-1,1]){
 for(let j=0;j<3;j++){
 if(j===0&&s<0)continue
 let x=s*(6.318+5.641*j)
 b.pillar(x,2.438,-8.926,.221,.201,9.937,0x9f341c)
 b.pillar(x,7.427,-8.926,.321,.351,.671,C.brass)
 b.orb(x,7.898,-8.926,.348,.443,.354,amber,6,6.13)
 for(let k=0;k<3;k++)lantern(b,g,x,6.472-k*1.431,-8.926,.637,true,true)
 }
 for(let j=0;j<3;j++){
 let z=6.131-5.932*j
 blossom(b,s*16.236,.491,z-.471,7.262,s,r)
 pavilion(b,g,s*20.166,.794,z,5.621,2,r,true)
 }
 roof(b,s*10.379,6.351,-12.99,9,4.729,2.641,true,true)
 for(let j=0;j<6;j++){
 let x=s*(7.428+j*1.195)
 b.box(x,5.346,-11.437,1.147,1.758,.051,j%2?0xb62222:0xe15933,0,5.652)
 b.pillar(x,3.802,-11.437,.172,.18,3.171,C.bark)
 }
 }
 for(let s of [-1,1])lampLine(b,g,[6*s,8.661,-11.913],[19.927*s,8.893,-12.81],1.687,10,.374)
 pack(root,true)
 let dx=serving.x,dy=serving.y,dz=serving.z
 b.pillar(dx,dy-1.381,dz,1.578,3.244,2.277,dough,40,4)
 b.pillar(dx,dy-.351,dz,2.991,3.253,.434,red,40,4)
 b.ring(dx,dy-.132,dz,3.241,.106,amber,6.497,undefined,48)
 b.pillar(dx,dy-.184,dz,2.932,3.196,.229,0xffb261,40,5.831)
 for(let i=0;i<8;i++){
 let a=TAU*i/8
 b.orb(2.484*sin(a),dy-.167,2.484*cos(a)+dz,.414,.421,.442,i%2?dough:0xff9e79,9,5.658)
 }
 for(let k=0;k<2;k++){
 let q=k*.561
 b.rod([1.741+q,dy+.011,dz-.494],[4.774+q*1.41,dy+4.114,dz+.61],.081,0x89241e,.143,8,1)
 b.rod([4.688+q*1.392,dy+4.001,dz+.58],[4.972+q*1.434,dy+4.443,dz+.703],.144,amber,.148,8,3)
 }
 pack()
 titleBoard(ctx,root,'元 宵',-10.012,4.675,-10.124,0,4.866,1.774,'#ab201c')
 titleBoard(ctx,root,'团 圆',9.354,4.675,-10.124,0,4.866,1.774,'#a62a21')
}
function tray(ctx,root){
 let table=makeGroup(root,0,Y,0),{b,g,pack}=building(ctx,table)
 b.box(0,-.458,0,18.91,.846,11.979,0x701918,.263,4)
 b.box(0,-.294,0,18.989,.17,12.021,amber,.041,3)
 b.box(0,-.08,0,17.879,.154,11.043,0xbb6928,.071,1)
 for(let j=0;j<22;j++){
 let x=j*.806-8.46
 b.box(x,-.012,0,.773,.113,10.891,0xd48640,.037,1)
 for(let i=-1;i<=1;i+=2)b.pillar(x,.058,i*5.137,.059,.071,.041,0x995119,8)
 }
 for(let s of [-1,1]){
 b.box(0,.288,s*5.753,18.949,.732,.591,red,.098,4)
 b.box(0,.657,s*5.753,18.98,.094,.569,amber,.021,3)
 b.box(s*9.211,.311,0,.586,.731,11.621,red,.093,4)
 b.box(s*9.211,.671,0,.549,.089,11.71,amber,.031,3)
 for(let j=-5;j<=5;j++)b.orb(j*1.649,.324,s*6.032,.088,.087,.054,C.gold,6,3)
 }
 for(let [a,i] of [[0,0],[PI/2,1]]){
 for(let q of [-1,1]){
 let x=i?9.228:q*3.131,z=i?q*2.346:5.753
 for(let s of [-1,1])b.box(x+q*.331*(1-i),.742,z+q*.331*i,.793,.083,.166,twin[i],.009,7.3,[0,a+s*q*.732,0])
 }
 }
 seal(b,0,.079,0,3.861,0xab5624,false,1)
 pack()
 return table
}
export function festivalArt(ctx,root,w){
 const {d,goal,height,recipe}=w.place,table=tray(ctx,root),cat=chef(ctx,root),{b,g,pack}=building(ctx,root)
 stall(ctx,root,w)
 let rain=shower(root,{n:588,sz:31,sx:45,sy:19,down:2.65,len:2.341,r:.056,tint:0xffdf71,opacity:.71})
 const pyros=fireworks(ctx,root,6,1.157)
 let balls=recipes.map(({color:c})=>{
 let unit=makeGroup(root),item=makeGroup(unit)
 b.orb(0,0,0,.893,.882,.898,c,17,5.718)
 for(let s of [-1,1]){
 b.orb(s*.29,.366,.75,.099,.129,.064,ink,8)
 b.orb(s*.452,.161,.742,.161,.079,.052,0xfa7870,8,6.481)
 }
 b.rope([[-.21,.18,.852],[0,.087,.891],[.21,.18,.852]],.036,ink,9,5)
 pack(item)
 return {unit,item}
 })
 let shadow=shade(root,ctx.contact,2.693,1.784,.76)
 let bumpers=[0,1,2].map(j=>{
 let o=makeGroup(root)
 b.pillar(0,.463,0,.846,.651,.831,0x97393e,12,5.691)
 b.orb(0,.849,0,.693,.228,.679,0xf55644,12,5.681)
 b.ring(0,.182,0,.838,.048,C.gold,6.612)
 b.orb(.21,1.087,0,.337,.066,.133,0x58db95,6,6.02,[0,.51,.619])
 pack(o);return o
 })
 let mark=makeGroup(root),flower=makeGroup(mark),target=focusRing(ctx,mark,2,1.376)
 b.pillar(0,.144,0,1.139,1.14,.117,0x883516,26)
 for(let k=0;k<5;k++){
 let a=k*TAU/5
 b.orb(.491*sin(a),.249,.494*cos(a),.224,.082,.413,0xffb247,8,6.628,[0,a,0])
 }
 b.orb(0,.327,0,.33,.194,.33,0xfff9aa,9,7.24)
 g.at(0,.394,0,3.794,0xffde88,.614)
 pack(flower)
 const arrow=makeGroup(root)
 for(let i of [-1,1])b.rod([i*.38,0,.39],[0,0,-.121],.084,0xfffb95,.083,6,7.763)
 pack(arrow)
 const medals=recipes.map(({color},i)=>{
 let o=makeGroup(root,(i-1)*1.499,serving.y+.236,serving.z)
 b.orb(0,0,0,.761,.753,.761,color,13,5.91);pack(o);return o
 })
 let old=0
 return {span:16,light(ctx){ctx.overhead()},view:()=>({eye:[-1.183,22.071,17.395],look:[0,4.232,-1.358],fov:52.38}),
 animate(t,a){
 rain(t,0,8,-3);cat(t)
 table.rotation.z=-d.tilt[0]*.074;table.rotation.x=d.tilt[1]*.074
 let q=goal()
 if(q){
 mark.position.set(q.x,q.y+.034,q.z)
 flower.rotation.y=t*1.223
 mark.rotation.copy(table.rotation)
 target.rotation.y=t*1.699
 }
 mark.visible=!!q
 let v=d.ball,x=mix(v.px,v.x,a),z=mix(v.pz,v.z,a),y=mix(v.py,v.y,a)
 for(let [i,{unit,item}] of balls.entries()){
 unit.visible=d.index===i&&!d.won
 if(!unit.visible)continue
 unit.position.set(x,y,z);item.rotation.set(v.rx,0,v.rz)
 let puff=d.flash*.338
 unit.scale.set(1+puff,1-puff*.79,1+puff)
 }
 for(let [i,o] of medals.entries())o.visible=i<d.index||d.won
 let h=height(x,z)
 shadow.position.set(x,h+.148,z);shadow.visible=!d.toss;shadow.rotation.x=-PI/2+table.rotation.x;shadow.rotation.y=table.rotation.z
 shadow.material.opacity=.64/(1+v.hop)
 arrow.visible=!!q&&!d.toss
 if(q){
 let orientation=Math.atan2(x-q.x,z-q.z)
 arrow.rotation.y=orientation;arrow.position.set(x-1.36*sin(orientation),h+.868,z-1.36*cos(orientation))
 }
 for(let [j,o] of bumpers.entries()){
 let r=d.bumps[j]
 o.visible=!!r
 if(r){
 o.position.set(r.x,height(r.x,r.z),r.z)
 o.scale.set(1+r.time*.62,1-r.time,1+r.time*.62)
 }
 }
 if(d.points!==old){
 old=d.points
 if(d.toss||d.n===0)for(let i of [-1,1])pyros.burst(i*8.66,6.361,-7.18,t,1.278)
 else pyros.burst(x,h+.628,z,t,.547)
 }
 pyros.animate(t)
 }}
}
