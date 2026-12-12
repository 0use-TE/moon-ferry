import {makeGroup,colors as C,TAU,rng,halo,rv} from './craft'
import {bank,building,twin,pad,focusRing,lampLine,titleBoard} from './scenery'
import {hanging,lantern,seal} from './carving'
import {letter,scroll,agate} from './inscription'
import {jars} from './sluice'
import {ease,mix,clamp} from './world'
const {PI,cos,sin}=Math
export function sluiceArt(ctx,root,w){
 let d=w.place.d,horizon=bank(ctx,root,1,{margin:12,span:20,end:-24,bridge:-14,rows:6})
 let {b,g,pack}=building(ctx,root)
 for(let [i,v]of d.row.entries()){
 scroll(b,g,v.x,v.y,v.z,v.w,v.d,i)
 for(let q of d.pads[i]){
 agate(b,q.x,q.y,q.z,i,1.408)
 seal(b,q.x,q.y+.072,q.z,.94,twin[i],false,i)
 }
 for(let a of [-1,1])hanging(b,g,a*7.266,v.y,v.z-1.218,-a,.698)
 }
 let z=-3.31,y=1.317
 for(let a of [-1,1]){
 b.pillar(a*7.683,3.024,z-.388,.167,.114,6.937,C.crimson,12,1)
 lantern(b,g,a*7.683,6.933,z-.388,.468,true)
 }
 lampLine(b,g,[-8.74,8.193,-9.445],[8.74,8.193,-9.445],1.22,11,.245)
 pack()
 let tanks=d.pads[0].map((m,k)=>{
 let {x}=m
 b.pillar(x,.547,z,1.952,1.783,1.33,C.slate,24,2)
 b.pillar(x,1.067,z,1.936,1.878,.538,C.bronze,36,3)
 b.pillar(x,y+.02,z,1.691,1.697,.13,0x113344,40,3)
 for(let j=0;j<4;j++){
 let a=TAU*(j+.5)/4,X=x+1.736*cos(a),Z=z+1.736*sin(a)
 b.pillar(X,3.224,Z,.083,.066,3.963,C.brass,8,3)
 b.orb(X,5.272,Z,.119,.148,.119,C.gold,7,6.1)
 }
 for(let h of [.11,.31,3.764,3.929])b.ring(x,y+h,z,1.715,.064,C.brass,3)
 b.pillar(x,y+2.314,z-1.43,.168,.078,4.613,C.brass,12,3)
 for(let s of [-1,1])b.box(x+s*1.43,y+.411,z+1.02,.126,.674,.151,C.gold,.017,3)
 let label=letter(root,x,1.787,z+1.903,3.227,.961,2,1)
 label.plate.rotation.x=-.347
 let water=makeGroup(root,x,y+.068,z),rim=makeGroup(root,x,y,z)
 pack()
 b.pillar(0,.5,0,1.565,1.565,1,0x127d92,48,4.81)
 b.pillar(0,.977,0,1.563,1.559,.037,0x6bffe9,48,6.001)
 b.ring(0,.996,0,1.52,.037,0xa3ffff,6.712)
 pack(water)
 b.ring(0,0,0,1.791,.036,0xffc450,6.86)
 for(let a of [-1,1]){
 b.box(a*1.801,0,0,.196,.196,.196,C.gold,.015,6.881,[0,0,.785])
 g.at(a*1.801,0,0,1.68,C.gold,.587)
 }
 pack(rim)
 return {label,water,rim,x}
 })
 let lights=[0,1].map(i=>[focusRing(ctx,root,i,1.34),focusRing(ctx,root,i,1.51)])
 let trail=Array.from({length:18},(_,j)=>{
 let star=makeGroup(root);b.orb(0,0,0,.094,.103,.17,0x97fffe,6,7.173);g.at(0,0,0,1.057,0x50feff,.526)
 pack(star);return star
 })
 function animate(t){
 horizon(t)
 let f=ease(1-d.flash/.597)
 for(let [k,o] of tanks.entries()){
 let peak=d.task.cap[k],v=mix(d.old[k],d.level[k],f)
 let h=3.788*v/peak
 o.water.scale.y=.027+h
 o.rim.position.y=y+.126+3.79*d.task.goal[k]/peak
 o.label.change(jars[k]+'  '+d.level[k]+' / '+peak,d.level[k]===d.task.goal[k])
 }
 for(let i=0;i<2;i++)for(let [j,o]of lights[i].entries()){
 let k=j?d.pick[i]:d.over[i]?.k
 if(!j&&d.hint.on)k=w.place.answer(i)
 o.visible=k!=null&&k>=0
 if(o.visible){
 let m=d.pads[i][k]
 o.position.set(m.x,m.y,m.z);o.rotation.y=t*(j?.62:-.462)
 }
 }
 for(let [k,o]of trail.entries()){
 let u=f*1.711-k*.039
 o.visible=!!d.fall&&u>0&&u<1
 if(o.visible){
 let [from,to]=d.fall
 let x=mix(tanks[from].x,tanks[to].x,u)
 o.position.set(x,y+.23+mix(tanks[from].water.scale.y,tanks[to].water.scale.y,u)+3.274*sin(u*PI),z+.139*cos(k*3.447))
 }
 }
 }
 return {animate,span:21,view:()=>({eye:[0,15.882,20.287],look:[0,2.415,1.91],fov:46.084})}
}
