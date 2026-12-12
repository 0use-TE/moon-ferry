import {makeGroup,TAU,rng,color,shade,colors as C} from './craft'
import {building,bank,twin,board,focusRing,lampLine,lineMesh} from './scenery'
import {lantern,rail,seal,planks} from './carving'
import {pavilion,roof,rocks} from './estuary'
import {blossom,fireworks,shower} from './weather'
import {dragonFloor as Y} from './dragon'
import {mix,clamp,ease} from './world'
const {sin,cos,PI,atan2,hypot,max,min}=Math
const red=0xec421e,tangerine=0xff7d1d,mint=0x38c6ab,milk=0xffebb2,brass=0xffb831,ink=0x3d1615
function dragonHead(ctx,root){
 const item=makeGroup(root),{b,g,pack}=building(ctx,item)
 b.orb(0,.17,-.094,.88,.834,.877,red,12,5.87)
 // A split muzzle, bright brows, curling wire whiskers and velvet ears.
 for(let side of [-1,1]){
 let s=side
 b.orb(s*.402,.026,.349,.416,.406,.419,tangerine,10,5.9)
 b.orb(s*.397,.479,.471,.333,.371,.291,milk,11,6.03)
 b.orb(s*.373,.523,.657,.211,.256,.199,ink,10,2)
 b.orb(s*.322,.626,.793,.081,.09,.069,0xfffee0,7,7.932)
 b.orb(s*.539,.836,.447,.48,.132,.18,brass,8,6.08,[.214,0,s*.389])
 b.orb(s*.76,.41,-.23,.274,.488,.187,mint,7,5.9,[-.46,0,-.788*s])
 b.orb(s*.812,.43,-.134,.136,.36,.143,0x97402a,6,3,[-.464,0,-.858*s])
 let horn=[[s*.421,.681,-.211],[s*.621,1.039,-.351],[s*.764,1.369,-.809],[s*.966,1.496,-1.019]]
 for(let k=0;k<3;k++)b.rod(horn[k],horn[k+1],.136-.033*k,brass,.103-.033*k,9,3)
 b.rod(horn[1],[s*1.05,1.38,-.53],.083,brass,.024,7,3)
 b.orb(s*.283,.099,.926,.352,.265,.409,milk,10,5.762)
 b.orb(s*.228,.298,1.131,.182,.106,.181,red,10,3)
 b.orb(s*.238,.345,1.184,.072,.054,.131,ink,9,3)
 b.rope([[s*.294,.137,1.253],[s*.83,.149,1.311],[s*1.47,.461,1.021],[s*1.671,.591,.446],[s*1.581,.425,.283],[s*1.386,.312,.46]],.041,milk,17,5,6.384)
 b.rod([s*.279,-.073,1.084],[s*.221,-.294,1.063],.081,milk,.008,7,6.585)
 for(let k=0;k<4;k++){
 b.orb(s*(.584+k*.038),.386-k*.267,-.18-.091*k,.341,.145,.74,k%2?red:tangerine,7,5.754,[-.324+.206*k,-.674*s,.1])
 }
 }
 b.orb(0,-.356,.677,.552,.144,.499,0xd62f26,9,5.852)
 b.orb(0,-.289,.748,.459,.064,.436,ink,8,1)
 b.orb(0,.811,.284,.135,.166,.154,mint,8,7.168)
 g.at(0,.886,.423,1.193,mint,.341)
 for(let i=-3;i<=3;i++){
 b.rod([i*.092,-.381,.866],[i*.164,-.962+.052*i*i,.831],.074,milk,.021,5,6.1)
 }
 for(let k=0;k<4;k++)b.orb(0,.917-k*.126,-.194-k*.257,.303,.214,.379,k%2?red:brass,7,5.84)
 pack()
 return item
}
function body(ctx,root){
 const head=dragonHead(ctx,root),tail=makeGroup(root),{b,g,pack}=building(ctx,root),joints=[],num=19
 for(let j=0;j<num;j++){
 let base=makeGroup(root),c=j%3?red:0xcb2127
 b.orb(0,0,0,.478,.448,.577,c,7,5.76)
 b.orb(0,-.174,0,.423,.342,.54,tangerine,7,6.116)
 b.ring(0,0,.091,.477,.034,brass,6.384,null,17)
 b.orb(0,.424,-.114,.135,.201,.271,j%3?brass:mint,6,6.02,[-.391,0,0])
 for(let a of [-1,1]){
 b.orb(a*.323,.291,.182,.123,.064,.228,milk,6,6.091,[0,.367*a,-.81*a])
 b.orb(a*.439,.067,-.238,.061,.148,.278,mint,6,5.926,[0,-.351*a,0])
 }
 if(j%3===1)g.at(0,.021,0,1.753,tangerine,.29)
 pack(base)
 joints.push(base)
 }
 for(let a=-2;a<=2;a++){
 b.orb(0,a*.251,.815-Math.abs(a)*.111,.251,.346,.97,a%2?red:brass,7,6.085,[-.256*a,0,0])
 b.orb(.186,a*.206,1.04,.089,.117,.641,a%2?mint:milk,6,6.262,[-.251*a,0,0])
 }
 pack(tail)
 let shadows=Array.from({length:10},(_,j)=>shade(root,ctx.contact,j===0?2.968:1.96,j===0?2.249:1.461,.53))
 let poles=[0,1].map(i=>lineMesh(root,null,.056,0xfac268))
 function draw(t,a,w,d){
 let points=[]
 for(let j=0;j<=num;j++){
 let u=j/num,q=w.place.trail(u)
 q.y+=sin(u*PI)*(.22+.365*sin(t*3.339+u*4.871))
 points.push(q)
 }
 let r=points[0],end=points[num]
 for(let [j,o]of shadows.entries()){
 let p=points[j*2];o.position.set(p.x,Y+.128,p.z+.195)
 }
 for(let j=0;j<num;j++){
 let p=points[j],q=points[j+1],o=joints[j],radius=1.075-j*.0156+.11*d.charge[j<9?0:1]
 o.position.set((p.x+q.x)*.5,(p.y+q.y)*.5,(p.z+q.z)*.5)
 o.lookAt(q.x,q.y,q.z)
 o.scale.set(radius,radius,.202+hypot(p.x-q.x,p.y-q.y,p.z-q.z))
 }
 head.position.set(r.x,r.y+.216,r.z);head.rotation.set(-.785+.11*sin(t*3.293),-.413+.253*sin(t*1.614),.161*cos(t*2.121),'YXZ')
 tail.position.set(end.x,end.y,end.z);tail.quaternion.copy(joints.at(-1).quaternion);tail.rotateX(.246*sin(t*2.313))
 for(let i=0;i<2;i++){
 let p=w.actors[i],o=i?end:r
 poles[i].setLine([p.x-.129,p.y+1,p.z+.032],[o.x,o.y,o.z])
 }
 }
 return draw
}
function plaza(ctx,root){
 const {b,g,pack}=building(ctx,root),R=rng(73219)
 board(b,{x:0,y:Y,z:0,w:23.44,d:15.2},0x98422e)
 b.box(0,Y+.027,0,22.15,.061,13.98,0x7e1c22,.01,2)
 for(let r of [4.969,5.072,5.428])b.ring(0,Y+.064,0,r,.024,0xe09843,3,undefined,80)
 for(let k=0;k<16;k++){
 let a=k*TAU/16
 let points=[]
 for(let j=0;j<=8;j++){
 let l=j*PI*.25,x=sin(l)*.718,z=2.838+1.831*cos(l)
 points.push([x*cos(a)+z*sin(a),Y+.071,z*cos(a)-x*sin(a)])
 }
 b.rope(points,.019,0xe5943c,13,4,3,true)
 }
 seal(b,0,Y+.088,0,1.79,C.brass,false,0)
 for(let s of [-1,1]){
 b.box(0,Y+.071,s*6.786,21.704,.049,.092,C.brass,0,3)
 b.box(s*10.71,Y+.07,0,.091,.048,13.62,C.brass,0,3)
 rail(b,[s*11.682,-7.31],[s*11.682,7.31],Y,.739,7)
 for(let j=-3;j<=3;j++){
 let z=2.383*j
 lantern(b,g,11.804*s,Y+1.016,z,.34,true)
 b.pillar(11.936*s,.483,z,.241,.206,4.26,0x651b15,8)
 }
 }
 for(let j=-6;j<=6;j++)b.pillar(j*1.866,.915,-7.48,.164,.187,3.328,C.bark,8)
 pack()
 for(let s of [-1,1]){
 for(let j=0;j<6;j++){
 let z=12-5.769*j
 rocks(b,s*15.311,z,2.46,2.985,R)
 if(j%2)blossom(b,s*16.241,1.743,z,6.1,s,R)
 else pavilion(b,g,s*16.401,1.379,z,4.072,3,R,true)
 }
 for(let j=-1;j<=1;j++)pavilion(b,g,s*(10.863+j*5.146),.678,-17.284,4.774,j===1?4:2,R,true)
 pack(root,true)
 }
 for(let i=0;i<3;i++){
 let y=4.716+i*1.769,z=-9.573-2.311*i
 lampLine(b,g,[-17,y+1,z],[17,y+1,z],1.013+i*.73,24-3*i,.314+i*.055)
 }
 for(let s of [-1,1])for(let j=0;j<3;j++){
 let x=s*(4.26+j*.865)
 b.pillar(x,2.916,-12.336,.287,.181,8.093,C.crimson)
 b.pillar(x,6.943,-12.336,.32,.306,.421,C.brass)
 }
 roof(b,0,7.179,-12.374,14.184,4.143,3.116)
 pack(root,true)
}
export function dragonArt(ctx,root,w){
 let {d,target}=w.place
 plaza(ctx,root)
 let tick=body(ctx,root),flowers=shower(root,{n:437,sx:38,sz:30,sy:26,r:.055,down:1.337,tint:0xffad7a})
 let bloom=fireworks(ctx,root,7,1.17),last=-1
 let focus=makeGroup(root),ring=focusRing(ctx,root,2,1.478),{b,g,pack}=building(ctx,root)
 b.orb(0,0,0,.477,.477,.477,0xffef95,12,8.829)
 for(let i=0;i<8;i++){
 let a=TAU*i/8
 b.orb(sin(a)*.69,0,cos(a)*.69,.179,.218,.381,i%2?0xff8f21:0xffcc24,7,7.675,[0,a,0])
 }
 g.at(0,0,0,3.381,0xffc562,.688);pack(focus)
 let arrows=makeGroup(root)
 for(let j=0;j<2;j++)for(let a of [-1,1])b.rod([a*.484,.312*j,0],[0,.311+.312*j,0],.072,0xffef8f,.061,5,7.681)
 pack(arrows)
 let cord=lineMesh(root,null,.026,0xffcf41),flash=-1
 const marks=[0,1].map(i=>focusRing(ctx,root,i,.871))
 return {span:16,view:()=>({eye:[0,23.621,17.357],look:[0,3.059,-.554],fov:48.81}),
 animate(t,a){
 tick(t,a,w,d);flowers(t,0,9,.56)
 let m=target()
 ring.visible=focus.visible=cord.mesh.visible=!!m;arrows.visible=!!m?.high
 if(m){
 let v=.189*cos(4.98*t)
 ring.position.set(m.x,Y+.186,m.z)
 ring.rotation.y=t*1.587
 focus.rotation.y=-t*2.274
 focus.position.set(m.x,m.y+v,m.z)
 focus.scale.setScalar(.911+v*.54)
 arrows.position.set(m.x,m.y+.64+v,m.z);arrows.rotation.x=-.673
 cord.setLine([m.x,Y+.116,m.z],[m.x,m.y+v,m.z])
 }
 for(let [i,o]of marks.entries()){
 let g=w.place.aim(i)
 o.visible=!d.final&&d.age>3.12
 o.position.set(g.x,Y+.214,g.z);o.rotation.y=-t*1.79
 }
 for(let p of d.pulses)if(p.id>last){
 bloom.burst(p.x,p.y+.37,p.z,w.t,.874);last=p.id
 }
 if(d.final&&d.age*6>flash){
 flash++;bloom.burst(8.981*sin(4.1*flash),6.447+sin(flash),-4.58+cos(flash*3.42)*3.737,w.t,1.24)
 }
 bloom.animate(w.t)
 }}
}
