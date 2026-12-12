import {colors as C,makeGroup,rv,TAU,rng,color,halo} from './craft'
import {lantern,hanging,seal,rail} from './carving'
import {building,bank,board,focusRing,twin,dyes,lampLine,lineMesh} from './scenery'
import {agate,letter} from './inscription'
import {rocks,willow,pavilion,lotusField,roof} from './estuary'
import {mix,ease,clamp} from './world'
const {abs,PI,sin,cos,max,min}=Math
const {brass,bark,gold,slate}=C
function ratchet(ctx,root,o,i){
 let {b,g,pack}=building(ctx,root),base=makeGroup(root),rim=makeGroup(base)
 let shade=twin[i]
 b.pillar(0,-.269,0,1.84,1.891,.483,0x71301d,40,1)
 b.pillar(0,-.063,0,1.726,1.716,.123,dyes[i],40,4)
 b.pillar(0,-.683,0,1.684,1.827,.159,bark,24)
 for(let j=0;j<16;j++){
 let a=j*PI/8,x=sin(a),z=cos(a)
 b.box(1.971*x,-.317,1.971*z,.454,.506,.443,0x92562c,.039,1,[0,a,0])
 b.box(1.981*x,-.064,1.981*z,.296,.051,.229,brass,.017,3,[0,a,0])
 b.pillar(1.91*x,-.025,1.91*z,.057,.049,.039,C.slate,7,2)
 if(j%2===0){
 b.box(1.001*x,.021,1.001*z,.13,.063,1.453,0xb8652f,.021,3,[0,a,0])
 b.box(1.081*x,.043,1.081*z,.031,.033,1.126,shade,0,7.602,[0,a,0])
 }
 if(j%4===0)g.at(x*1.618,.093,z*1.618,.886,shade,.389)
 }
 b.ring(0,-.061,0,1.824,.051,brass,3)
 b.ring(0,-.344,0,1.88,.06,shade,7.165)
 b.ring(0,.017,0,1.628,.042,shade,7.534)
 b.pillar(0,-.02,0,.751,.731,.156,0x221827,12,2)
 b.ring(0,.058,0,.719,.037,gold,3)
 seal(b,0,.083,0,.635,shade,true,i)
 pack(rim)
 for(let j=0;j<5;j++)b.pillar(0,-.85-j*.687,0,.491,.492,.816,bark,10)
 b.pillar(0,-.79,0,.741,.849,.227,brass,10,3)
 pack(base)
 return (t,a)=>{
 base.visible=o.scale>.003
 base.scale.setScalar(.217+o.scale*.783)
 base.position.set(mix(o.px,o.x,a),mix(o.py,o.y,a)-.961*(1-o.scale),o.z)
 rim.rotation.y=(i?-1:1)*(o.seq%2?1:-1)*(t*.844+o.seq)
 }
}
function pulley(ctx,root,i){
 let mount=makeGroup(root),shaft=makeGroup(mount),wheel=makeGroup(mount),bob=makeGroup(wheel)
 let {b,g,pack}=building(ctx,root)
 b.pillar(0,.196,0,.158,.143,.392,bark,8)
 b.pillar(0,.174,0,.199,.198,.113,brass,8,3)
 pack(mount)
 b.pillar(0,.5,0,.083,.056,.989,0x8b3724,9)
 b.pillar(0,.5,.048,.025,.023,.971,twin[i],6,6.896)
 for(let j=1;j<=7;j++)b.pillar(0,j/8,0,.099,.097,.021,gold,9,3)
 pack(shaft)
 b.ring(0,0,0,.323,.071,brass,3,null,26)
 b.ring(0,0,0,.254,.027,twin[i],7.484,null,26)
 for(let k=0;k<6;k++){
 let a=TAU*k/6
 b.rod([0,0,.023],[sin(a)*.294,cos(a)*.294,.023],.033,C.gold,.033,6,3)
 }
 b.orb(0,0,.049,.112,.112,.113,twin[i],7,7.24)
 g.at(0,0,.084,1.169,twin[i],.513)
 pack(bob)
 let line=lineMesh(root,null,.038,i?0x88e6c6:0xffaa39)
 return (x,y,z,h,X,Y)=>{
 mount.position.set(x,y,z);shaft.scale.y=h
 wheel.position.y=h;bob.rotation.z=h*1.434+x*.681
 line.setLine([x,y+h,z],[X,Y,z])
 }
}
function frame(ctx,parent){
 const {b,g,pack}=building(ctx,parent),ring=makeGroup(parent),track=makeGroup(ring),hit=makeGroup(ring)
 for(let r of [.988,1.129])b.ring(0,0,0,r,.043,gold,3,null,48)
 for(let j=0;j<12;j++){
 let a=j*PI/6,x=sin(a),y=cos(a),k=j%3===0
 b.box(x*1.063,y*1.063,0,k?.216:.117,k?.222:.114,.104,k?gold:brass,.016,3,[0,0,-a+.785])
 if(k){
 b.orb(x*1.071,y*1.071,.088,.065,.074,.074,0xffe5a2,9,7.48)
 g.at(x*1.074,y*1.074,.109,.991,0xffc06a,.597)
 b.rod([.749*x-.104*y,.749*y+.104*x,.074],[.613*x,.613*y,.074],.035,0xffeb89,.035,7,7.137)
 b.rod([.749*x+.104*y,.749*y-.104*x,.074],[.613*x,.613*y,.074],.035,0xffeb89,.035,7,7.137)
 }
 }
 b.ring(0,0,0,.935,.031,0xffde77,7.717,null,51)
 pack(track)
 b.ring(0,0,0,1.227,.037,0x77ffdb,8.17,null,46)
 b.ring(0,0,0,.918,.056,0x77ffdb,7.76,null,42)
 g.at(0,0,.131,3.511,0x4ceab1,.723)
 pack(hit)
 return (x,y,z,t,good)=>{
 ring.position.set(x,y,z);track.rotation.z=.128*sin(t*1.493);hit.visible=good
 hit.scale.setScalar(1+.053*sin(t*6.77))
 }
}
export function loomArt(ctx,root,w){
 let {b,g,pack}=building(ctx,root),{d,arc,row,path}=w.place
 let bg=bank(ctx,root,15,{margin:16.526,span:20.579,rows:14,end:-127.11,near:false,bridge:-116.7}),R=rng(19729)
 let blocks=[],wheels=[]
 for(let [j,v]of d.rows.entries()){
 let base=makeGroup(root),Z=v[0].o.z
 for(let r of v){
 let {o,i}=r,s=i?1:-1
 let stage=makeGroup(base,o.x,o.y,o.z)
 board(b,{...o,x:0,y:0,z:0},j%2?0x965433:0x71331e)
 for(let a of [-1,1]){
 for(let u of [-1,1]){
 b.pillar(a*4.279,-o.y*.5,u*1.976,.183,.178,o.y+.219,bark,7)
 b.pillar(a*4.279,-.592,u*1.976,.217,.211,.147,brass,8,3)
 }
 b.box(0,-.36,a*2.424,o.w-.279,.129,.066,twin[i],.012,6.516)
 }
 if(r.pads.length){
 for(let m of r.pads){
 let x=m.x-o.x
 agate(b,x,.012,.108,i,1.231)
 seal(b,x,.078,.117,.694,brass,false,i)
 b.box(x,.059,-1.804,1.196,.083,.273,dyes[i],.025,4)
 for(let k=0;k<m.h;k++)b.box(x+(k-(m.h-1)/2)*.279,.112,-1.823,.157,.062,.176,twin[i],.013,7.591)
 }
 b.box(0,.168,-2.179,8.728,.211,.203,0x4b2221,.026)
 b.box(0,.299,-2.172,8.697,.041,.095,brass,.009,3)
 }else{
 hanging(b,g,s*3.753,0,-1.77,s,1.109)
 seal(b,0,.084,0,1.364,twin[i],true,i)
 }
 pack(stage)
 blocks.push({stage,o,j,base})
 if(j<d.trips.length)for(let q of d.trips[j][i])if(q.seq)wheels.push(ratchet(ctx,base,q,i))
 let x=s*13.666,h=o.y+.349
 b.pillar(x,h*.483,Z,.268,.239,h+.309,C.crimson,9)
 b.pillar(x,h-.09,Z,.397,.397,.173,gold,9,3)
 if(j===d.trips.length-1){
 rocks(b,x,Z-8.841,2.28,2.16,R)
 pavilion(b,g,x,1.738,Z-8.841,3.495,2.685,R,true)
 willow(b,x+2.516*s,1.237,Z-4.219,5.267,-s,R)
 hanging(b,g,x,h-.02,Z,-s,1.234)
 }else{
 lantern(b,g,x,h+.671,Z,.509,true)
 }
 lotusField(b,g,x,Z-2.541,1.626,R,9)
 if(j%4===2)lampLine(b,g,[x,h+5.714,Z+9.421],[x,h+6.973,Z-6.069],1.838,8,.291)
 if(j===0){
 let U=x+s*.833,V=Z-8.42
 for(let z of [Z+2.344,Z-5.41,Z-12.249,V-9.714]){
 b.pillar(U,3.814,z,.393,.268,8.71,0x8c291d,8)
 b.pillar(U,7.662,z,.427,.444,.527,brass,9,3)
 }
 b.box(U,8.062,V-.441,1.334,.379,24.149,C.crimson,.071)
 roof(b,U,8.226,V,4.326,25.719,2.341,false,true)
 }
 pack(base,true)
 }
 }
 let rig=makeGroup(root),left=pulley(ctx,rig,0),right=pulley(ctx,rig,1),target=frame(ctx,rig)
 let lanternRig=makeGroup(rig),handle=makeGroup(lanternRig)
 b.rod([0,1.167,0],[0,.609,0],.026,C.brass,.026,7)
 b.ring(0,1.171,0,.121,.036,gold,3,null,19)
 lantern(b,g,0,0,0,.571,true,true)
 pack(handle)
 let indicators=[0,1].map(i=>({pad:focusRing(ctx,rig,i,1.342),hint:focusRing(ctx,rig,i,1.067),
  letters:[0,1,2].map(k=>letter(rig,0,0,0,.939,.939,i)),aim:focusRing(ctx,root,i,1.808)}))
 let old=-1,knob=[0,0],lift=[0,0],delay=0,last=w.t
 function animate(t,a){
 bg(t)
 for(let {base,j,o,stage}of blocks){
 base.visible=j>=d.n-2&&j<=d.n+4
 stage.visible=o.scale>.001&&j>=d.n
 if(stage.visible){stage.scale.setScalar(.19+.81*o.scale);stage.position.y=o.y-(1-o.scale)*.71}
 }
 wheels.forEach(fn=>fn(t,a))
 let {x,y,z}=d.centres[d.n],u=z-2.182,dt=max(0,w.t-last)
 last=w.t
 let snap=old!==d.n
 old=d.n
 rig.visible=!d.won||d.shine>.334
 let clue=d.hint.on?w.place.options():null
 for(let i=0;i<2;i++){
 let k=d.cart[i],pads=row()[i].pads,m=pads[k]
 let v=m.x,h=2.703+d.values[i]*.636
 let l=snap?1:1-Math.exp(-dt*16.17)
 knob[i]=mix(knob[i],v,l);lift[i]=mix(lift[i],h,l)
 let {pad,hint,letters,aim}=indicators[i],goal=w.place.next(i)
 pad.position.set(m.x,y+.042,z+.169)
 pad.rotation.y=t*.715
 hint.visible=!!clue
 if(clue){let at=pads[clue.pick[i]];hint.position.set(at.x,y+.116,z+.107);hint.rotation.y=-t*1.359}
 for(let [j,tag]of letters.entries()){
 let v=pads[j]
 tag.plate.visible=d.n>=4;tag.change(String(v.h),k===j)
 tag.plate.position.set(v.x,y+.237,z+1.759);tag.plate.rotation.x=-.832
 }
 aim.visible=d.won&&!!goal
 if(aim.visible){
 aim.position.set(goal.x,goal.y+.028,goal.z)
 aim.rotation.y=-t*.683
 }
 }
 let X=.5*(knob[0]+knob[1]),Y=y+(lift[0]+lift[1])*.5
 left(knob[0],y,u,lift[0],X,Y-.118)
 right(knob[1],y,u,lift[1],X,Y-.118)
 lanternRig.position.set(X,Y-1.289,u)
 handle.rotation.z=.039*sin(3.119*t)+.124*(d.column*1.4365-X)
 handle.rotation.y=.141*sin(t*.748)
 target(d.goal[2]*1.4365,y+1.414+d.goal[3]*.318,u-.083,t,d.fit)
 }
 function view(i,v){
 let {y,z}=d.centres[d.n]
 let delta=d.won&&!arc()?clamp((z-(w.actors[0].z+w.actors[1].z)*.5)/6.399,0,1):0
 let C=d.centres[d.n+1]
 z=mix(z,C.z,delta);y=mix(y,C.y,delta)
 return {eye:[0,y+9.066,z+16.526],look:[0,y+2.564,z-1.097],fov:46.957}
 }
 return {animate,view,usesView:()=>!d.won||!arc(),span:18.85}
}
