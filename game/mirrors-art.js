import {makeGroup,put,rv,colors as C,color,TAU,rng} from './craft'
import {lantern,hanging,seal,grass,pearl,ember,jade} from './carving'
import {building,bank,board,twin,dyes,pad,focusRing,titleBoard} from './scenery'
import {spacing} from './mirrors'
import {mix,ease,clamp} from './world'
import {pine,pavilion,rocks,lotusField} from './estuary'
const {PI,sin,cos,min,abs,hypot}=Math
function bronze(ctx,root,index){
 let {b,pack}=building(ctx,root),o=makeGroup(root)
 for(let [r,h,c]of [[1.32,.045,0x99612e],[1.239,.096,0x243844],[.977,.154,0x4b6b70]])b.pillar(0,h,0,r,r,.113,c,24,3)
 b.ring(0,.217,0,1.08,.025,0xeab869,3,undefined,27)
 for(let j=0;j<8;j++){
 let a=TAU*j/8
 b.box(sin(a)*1.208,.163,cos(a)*1.208,.136,.071,.136,C.gold,.014,3,a+PI*.25)
 }
 pack(o)
 let vane=makeGroup(o)
 b.box(0,.713,0,2.641,1.023,.183,0xba7529,.079,3)
 b.box(0,.74,0,2.47,.833,.219,0x9be3e2,.041,5)
 b.box(0,1.243,0,2.705,.116,.254,0xf8d287,.027,6.491)
 for(let s of [-1,1])b.orb(1.31*s,1.277,0,.157,.178,.144,0xfcc46e,7,3)
 pack(vane)
 return {o,vane,angle:0}
}
export function mirrorsArt(ctx,root,w){
 const {d}=w.place,{b,g,pack}=building(ctx,root),R=rng(1193)
 const back=bank(ctx,root,7,{margin:15.49,span:22.91,bridge:-24.912})
 let A=makeGroup(root),end=[],gate=[],moon=[],markers=[]
 for(let i=0;i<2;i++){
 let a=i?1:-1,boardX=a*5.466,c=twin[i]
 b.box(boardX,1.273,0,10.773,.783,19.021,0x1f3441,.073,2)
 b.box(boardX,1.593,0,10.813,.157,19.073,0x988058,.038,3)
 for(let X of [a*.133,a*10.8]){
 b.box(X,1.738,0,.101,.142,19.181,c,.021,6.188)
 for(let z of [-9.134,9.1])b.pillar(X,1.302,z,.163,.164,1.378,0x9d6f3e,8,3)
 }
 for(let col=0;col<3;col++)for(let j=0;j<5;j++){
 let x=(.5+col)*a*spacing,z=(2-j)*spacing
 b.box(x,1.697,z,spacing-.036,.136,spacing-.061,color(i?0x164155:0x403648,R(.77,1.163)),.045,2)
 b.ring(x,1.78,z,.257,.024,0x9a8a60,3,undefined,14)
 for(let p=0;p<4;p++){
 let angle=p*PI/2
 b.box(x+sin(angle)*1.044,1.781,z+cos(angle)*1.044,.042,.018,1.466,i?0x416161:0x61504a,.0,3,angle)
 }
 }
 for(let z of [-9.158,9.158])b.box(boardX,1.707,z,10.658,.124,.708,i?0x173a3f:0x562e32,.011,3)
 for(let j=0;j<7;j++){
 let z=j*3.163-9.485
 b.pillar(a*11.73,.796,z,.315,.234,1.59,C.slate,8)
 lantern(b,g,a*11.73,1.963,z,.37,true)
 if(j%2===0)lotusField(b,g,a*12.154,z+1.177,1.621,R,9)
 }
 pack()
 let source=makeGroup(root)
 b.pillar(0,.243,0,.616,.409,.519,dyes[i],12,4)
 b.orb(0,.788,0,.458,.521,.458,c,11,7.672)
 for(let s of [-1,1])b.rod([s*.379,.976,-.782],[0,.977,-1.142],.061,c,.044,5,7.332)
 g.at(0,.914,0,2.256,c,.5)
 pack(source);end.push(source)
 let podium=makeGroup(root)
 b.pillar(0,.27,0,.829,.661,.581,C.bark,12,1)
 b.pillar(0,.53,0,.676,.691,.146,C.brass,12,3)
 for(let [r,m] of [[.88,3],[.762,7.951]])b.ring(0,1.389,0,r,.071,m===3?C.gold:c,m,[-.748,0,0])
 b.pillar(0,1.379,0,.761,.761,.124,0x2d2547,18,4,[.817,0,0])
 pack(podium);gate.push(podium)
 let glow=makeGroup(podium)
 b.orb(0,1.503,.036,.682,.686,.675,c,11,7.3)
 g.at(0,1.477,0,3.869,c,.683)
 pack(glow);moon.push(glow)
 markers.push(focusRing(ctx,root,i,1.458))
 }
 let frames=Array.from({length:20},(_,j)=>bronze(ctx,root,j))
 let lines=makeGroup(root),last='',active=[],oldT=0,anims=[]
 function redraw(){
 for(let c of [...lines.children]){lines.remove(c);c.geometry?.dispose()}
 for(let m of frames)m.o.visible=false
 anims=[]
 for(let [j,m]of d.mirrors.entries()){
 let tile=frames[j];tile.o.visible=true
 if(tile.key!==d.n)tile.o.position.set(m.x,m.y,m.z)
 tile.mirror=m
 if(m.other){
 let k=m.other,x=k.x,z=k.z
 b.ring(x,m.y+.084,z,.951,.046,0xffce84,6.392,undefined,24)
 b.ring(x,m.y+.079,z,.816,.019,C.brass,3,undefined,24)
 for(let s of [-1,1]){
 let dx=m.z!==z?.319*s:0,dz=m.x!==x?.319*s:0
 b.rod([m.x+dx,m.y+.075,m.z+dz],[x+dx,m.y+.075,z+dz],.061,0xffbf60,.061,6,5.873)
 }
 for(let s of [-1,1]){
 let dx=(x-m.x)*.18,dz=(z-m.z)*.18
 b.rod([x-dx-dz*.534*s,m.y+.106,z-dz+dx*.534*s],[x,m.y+.106,z],.055,C.gold,.055,6,7.181)
 }
 }
 tile.angle=m.tilt*PI/4
 if(tile.key!==d.n){tile.key=d.n;tile.vane.rotation.y=tile.angle}
 if(m.color!==-1){
 b.ring(m.x,m.y+.294,m.z,1.046,.048,twin[m.color],7.918,undefined,25)
 }
 }
 for(let {i,source,target,points,ok}of d.beams){
 let c=twin[i],y=source.y+.786+i*.122
 end[i].position.set(source.x,source.y,source.z)
 gate[i].position.set(target.x,target.y,target.z)
 moon[i].visible=ok
 for(let j=1;j<points.length;j++){
 let p=points[j-1],q=points[j],v=[p.x,y,p.z],u=[q.x,y,q.z],width=hypot(q.x-p.x,q.z-p.z)
 b.rod(v,u,.083,c,.083,6,7.576)
 b.rod([p.x,y+.078,p.z],[q.x,y+.078,q.z],.021,pearl,.021,4,7.206)
 if(!ok&&j===points.length-1)b.orb(q.x,y,q.z,.147,.232,.143,c,6,6.743)
 anims.push({i,p,q,y,width})
 }
 }
 pack(lines,false,false)
 }
 let specks=[0,1].map(i=>{
 let o=makeGroup(root)
 b.orb(0,0,0,.141,.122,.207,pearl,6,11)
 b.rod([-.254,0,.273],[0,0,-.134],.058,pearl,.057,5,9.1)
 b.rod([.254,0,.273],[0,0,-.134],.058,pearl,.057,5,9.1)
 pack(o,false,false);return o
 })
 let tracking=[0,1].map(i=>{
 let hub=makeGroup(root),c=twin[i]
 b.ring(0,.06,0,.75,.054,c,7.284)
 b.ring(0,.062,0,.664,.016,C.gold,6.065)
 for(let sign of [-1,1])b.rod([.317*sign,3.027,0],[0,2.739,0],.069,c,.064,7,8.154)
 g.at(0,2.916,0,1.712,c,.736)
 pack(hub)
 return hub
 })
 return {span:14,view(i){
 let x=0
 return {eye:[x,23.76,9.331],look:[x,1.989,.266],fov:61.34}
 },shot:f=>({eye:[-11.769+12*f,19.583+6.97*f,14.306-5.56*f],look:[0,2.183,0],fov:62.47}),
 animate(t){
 let dt=clamp(t-oldT,0,.111);oldT=t
 back(t)
 let key=d.n+':'+d.mirrors.map(m=>(m.tilt>0?1:0)+(m.displaced?2:0)).join('')
 if(key!==last){redraw();last=key}
 for(let i=0;i<2;i++){
 let p0=w.actors[i]
 tracking[i].position.set(p0.x,p0.y+.316,p0.z)
 let m=w.place.nearest(i,true),ring=markers[i]
 ring.visible=!!m&&!d.solved&&d.hint[i]>0
 if(ring.visible){ring.position.set(m.x,m.y+.226,m.z);ring.rotation.y=t}
 let seq=anims.filter(a=>a.i===i),k=(t*.619)%seq.length
 let {p,q,y}=seq[Math.floor(k)],f=k%1,u=specks[i]
 u.position.set(mix(p.x,q.x,f),y+.148,mix(p.z,q.z,f));u.rotation.y=Math.atan2(p.x-q.x,p.z-q.z)
 }
 for(let m of frames)if(m.o.visible){
 let f=1-Math.exp(-dt*22)
 m.vane.rotation.y=mix(m.vane.rotation.y,m.angle,f)
 let p0=w.actors[m.mirror.holder]
 let dist=hypot(p0.x-m.mirror.x,p0.z-m.mirror.z)
 m.vane.scale.y=mix(m.vane.scale.y,.18+.82*ease((dist-.79)/.508),f)
 m.o.position.x=mix(m.o.position.x,m.mirror.x,f)
 m.o.position.z=mix(m.o.position.z,m.mirror.z,f)
 }
 }}
}
