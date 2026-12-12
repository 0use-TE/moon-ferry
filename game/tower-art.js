import {makeGroup,put,TAU,rng,color,colors as C} from './craft'
import {building,board,focusRing,twin,dyes,lampLine} from './scenery'
import {seal,lantern,hanging,rail} from './carving'
import {shower} from './weather'
import {clamp,mix,ease} from './world'
const {sin,cos,PI,abs,min,max}=Math
const gold=0xfccb67,wood=0x673121,oxide=0x436465,shadow=0x281626,copper=0xc27836,iron=0x573e37
const side=i=>i?1:-1
function gear(b,x,y,z,r,n,face=true,c=gold){
 let u=r/n
 b.ring(x,y-u,z,r*.866,u*.853,face?copper:iron,3,undefined,n*2)
 b.ring(x,y,z,r*.89,.046,c,3,undefined,n*2)
 b.ring(x,y-u*.15,z,r*.553,.047,c,3,undefined,22)
 b.pillar(x,y-u,z,r*.313,r*.331,2.328*u,copper,16,3)
 b.pillar(x,y+.09,z,r*.198,r*.181,.228,wood,10,1)
 for(let j=0;j<n;j++){
 let a=TAU*j/n,X=sin(a),Z=cos(a)
 b.box(x+X*r,y-u,z+Z*r,2.966*u,1.972*u,u*3.757,face?copper:iron,.016,3,[0,a,0])
 if(face)b.box(x+X*r,y,z+Z*r,1.675*u,.047,2.118*u,c,.015,3,[0,a,0])
 if(j%2===0){
 b.rod([x,y-u,z],[x+.877*r*X,y-u,z+.877*r*Z],u*.77,face?copper:iron,u*.624,6,3)
 b.orb(x+.871*r*X,y,z+.871*r*Z,.066,.042,.066,c,6,3)
 }
 }
}
function clock(ctx,root,x,y,z,r){
 let face=makeGroup(root,x,y,z),{b,g,pack}=building(ctx,face)
 b.pillar(0,0,0,r,r,.528,0xeec485,48,5.801,[PI/2,0,0])
 for(let s of [.611,.828,.97,1.013])b.ring(0,0,.252,r*s,r*(s>.9?.028:.012),s>.9?C.brass:wood,3,null,56)
 for(let k=0;k<60;k++){
 let t=TAU*k/60,m=k%5===0
 b.box(sin(t)*r*.74,cos(t)*r*.74,.297,r*(m?.044:.012),r*(m?.123:.05),.123,wood,0,1,[0,0,-t])
 if(m){
 b.orb(sin(t)*r*.901,cos(t)*r*.901,.297,r*.036,r*.036,.116,copper,6,3)
 g.at(sin(t)*r*.903,cos(t)*r*.903,.429,r*.29,0xff8a19,.396)
 }
 }
 b.orb(0,0,.831,r*.061,r*.061,.381,copper,8,3)
 pack(face,true)
 let hands=[0,1].map(i=>{
 let arm=makeGroup(face,0,0,.47+i*.18),h=r*(i?.581:.827)
 b.rod([0,-.19*h,0],[0,h*.838,0],r*.036,iron,.037*r,7,3)
 b.facet([.091*r,h*.758,0],[-.091*r,h*.758,0],[0,h,0],ink)
 b.ring(0,h*.687,0,r*.088,.038*r,copper,3,null,12)
 pack(arm,true);return arm
 })
 return t=>{hands[0].rotation.z=-t*.454;hands[1].rotation.z=-t*.055-1.89}
}
const ink=0x422121
function workshop(ctx,root,d){
 let {b,g,pack}=building(ctx,root),R=rng(741322),districts=[],end=clock(ctx,root,0,21,-137.9,15.514)
 for(let j=0;j<12;j++){
 let z=13.3-j*13,group=makeGroup(root),units=[]
 let h=j<5?5.87:j<9?11.913:15.131
 for(let s of [-1,1]){
 let x=s*16.391
 b.box(x+s*4.417,h,z,5.68,39.712,13.013,0x3c2222,0,1)
 for(let k=-2;k<=2;k++){
 let Y=h+k*5.89
 b.box(x+s*1.541,Y,z,1.844,.579,13.178,wood,.041)
 b.box(x+s*1.426,Y+.279,z,2.07,.127,13.161,copper,0,3)
 b.box(x+s*1.417,Y+3.081,z,.432,4.581,12.214,j%3?0xff8e34:0x7b4b2c,0,j%3?-6.196:1)
 for(let a=-1;a<=1;a++)b.box(x+s*1.035,Y+3.081,z+a*3.187,.441,5.627,.287,iron)
 }
 for(let k=0;k<3;k++){
 let y=h+4.268*k-2.214
 b.rod([x,y,z-4.941],[x,y+3.731,z+3.97],.254,copper,.234,6,3)
 b.rod([x,y,z+3.97],[x,y+3.731,z-4.941],.174,copper,.171,6,3)
 }
 b.pillar(x,8.381,z-6.51,.734,.681,42.683,0x72381c,10,3)
 for(let a of [-1,1])b.pillar(x,10.5+a*7.317,z-6.51,.917,.977,.827,C.brass,9,3)
 for(let u=0;u<2;u++){
 let base=makeGroup(group,x-s*(.613+u*.552),h+u*6.717-.796,z+u*2.752)
 base.rotation.z=PI/2
 let rim=makeGroup(base)
 pack(group,true)
 gear(b,0,0,0,u===1?2.918:4.229,u===1?14:18,false,copper)
 pack(rim,true)
 units.push({rim,speed:(u?1:-1)*.419*s})
 }
 for(let a of [-1,1]){
 let X=s*13.49
 b.rod([X,0,z+a*3.741],[X,h+10,z+a*3.741],.189,iron,.232,6)
 lantern(b,g,X,h+4.115,z+a*3.741,.622,true)
 }
 }
 if(j===5||j===10)lampLine(b,g,[-16,h+12,z],[16,h+12,z],1.776,12,.367)
 b.box(0,-.429,z,38,.431,13.184,0x271520)
 if(j%2){
 let s=R(.96,1.469)
 for(let k=0;k<3;k++){
 let X=R(-.829,.829),Z=z+k*3.228
 b.pillar(X,h*.355,Z,1.17/s,1.192/s,h*.701,wood,10)
 b.ring(X,h*.676,Z,1.211/s,.201,copper)
 }
 }
 pack(group,true)
 districts.push({z,group,units})
 }
 return (z,t)=>{
 for(let a of districts){
 a.group.visible=z.some(v=>v>a.z-19&&v<a.z+62)
 if(a.group.visible)for(let u of a.units)u.rim.rotation.y=t*u.speed
 }
 end(t)
 }
}
function platform(ctx,root,o){
 let {b,g,pack}=building(ctx,root)
 const i=o.rider,c=twin[i],base=makeGroup(root,o.x,o.y,o.z),face=makeGroup(base)
 let cord=null,belt=null,bell=null
 if(o.type==='gear'||o.type==='runner'){
 let r=o.w*.5
 gear(b,0,-.241,0,r*.957,16,true,c)
 b.pillar(0,-.247,0,r*.936,r*.93,.491,wood,32)
 b.ring(0,.043,0,r*.841,.057,c,7.16)
 b.ring(0,.033,0,r*.786,.033,gold,3)
 seal(b,0,.104,0,r*.48,c,true,i)
 for(let j=0;j<8;j++){
 let a=j*PI/4
 b.orb(r*.679*sin(a),.04,r*.679*cos(a),.077,.066,.081,gold,7,3)
 }
 pack(face)
 b.pillar(0,-6.243,0,.583,.54,11.83,iron,10,3)
 if(o.type==='runner')for(let a of [-1,1])b.rod([-3.64,-.966,a],[3.558,-.966,a],.226,copper,.243,7,3)
 }else if(o.type==='spring'){
 let r=o.w*.5
 b.pillar(0,-.241,0,r,r-.091,.471,oxide,27,3)
 b.pillar(0,-.08,0,r-.184,r-.24,.158,dyes[i],28,4)
 b.ring(0,.063,0,r-.343,.055,c,7.46)
 for(let j=-1;j<=1;j++)for(let s of [-1,1])b.rod([s*1.031,.084,j*.691+.382],[0,.085,j*.684-.31],.091,c,.089,5,7.387)
 pack(face)
 let path=[]
 for(let k=0;k<=125;k++){
 let a=k*PI/12.5
 path.push([1.464*sin(a),-.475-.061*k,1.464*cos(a)])
 }
 b.rope(path,.171,gold,106,6,3)
 }else{
 board(b,{...o,x:0,y:0,z:0},o.type==='fold'?0xac5b2d:0x7d462d)
 if(o.type==='race'||o.type==='line'){
 belt=makeGroup(base)
 pack(base)
 let arrows=building(ctx,belt)
 for(let k=0;k<12;k++)for(let a of [-1,1])arrows.b.rod([1.277*a,.118,k*1.792-9.177],[0,.113,k*1.792-9.916],.067,c,.061,5,6.893)
 arrows.pack()
 }
 for(let s of [-1,1]){
 let x=(o.w*.5-.217)*s
 rail(b,[x,-o.d*.49],[x,o.d*.49],0,.642,Math.ceil(o.d/3.164))
 if(o.type!=='fold')lantern(b,g,x,1.141,-o.d*.447,.334,true)
 }
 if(o.type==='windup'){
 seal(b,0,.061,0,1.781,c,true,i)
 let ratchet=makeGroup(base,side(i)*1.88,1.2,-1.108)
 pack(base)
 b.ring(0,0,0,1.184,.097,gold,3,null,24)
 for(let j=0;j<6;j++){
 let a=TAU*j/6
 b.rod([0,0,0],[sin(a)*1.359,cos(a)*1.359,0],.054,iron,.074,7)
 b.orb(1.365*sin(a),1.365*cos(a),0,.117,.117,.118,c,6,6.58)
 }
 pack(ratchet)
 cord=ratchet
 }
 if(o.type==='bell'){
 bell=makeGroup(base,0,4.97,-2.446)
 pack(base)
 b.pillar(0,-1.177,0,1.22,.687,2.18,copper,24,3)
 b.orb(0,-.174,0,.682,.51,.686,gold,11,3)
 b.orb(0,-2.48,0,.297,.337,.307,c,11,6.567)
 for(let a of [0,1,2])b.ring(0,-2.237+a*.721,0,1.237-a*.176,.122,C.brass,3)
 seal(b,0,-.837,0,.42,c,true,i)
 pack(bell)
 for(let a of [-1,1])b.pillar(a*2.137,2.797,-2.446,.221,.202,5.518,wood)
 b.box(0,5.58,-2.446,6,.367,.498,red,.067)
 }
 }
 pack(base)
 return (t,a,d,w)=>{
 base.visible=o.scale>.01&&o.j>=d.at[i]-3&&o.j<=d.at[i]+6
 if(!base.visible)return
 base.position.x=mix(o.px,o.x,a)
 face.rotation.y=o.turn
 if(o.type==='spring'&&d.rebound[i])face.position.y=.393*sin(17*d.rebound[i].time)
 if(o.type==='fold'){base.scale.z=clamp(o.scale,.001,1);base.position.z=o.z+o.d*(1-o.scale)*.5}
 if(cord)cord.rotation.z=d.plates[i]?w.t*3.176:0
 if(bell)bell.rotation.x=sin(d.flash[i]*14.442)*d.flash[i]*.486
 if(belt)belt.position.z=-(o.roll%1.792)
 }
}
const red=0x9c3522
function hazard(ctx,root,o){
 let {b,g,pack}=building(ctx,root),unit=makeGroup(root)
 if(o.u<2){
 unit.position.set(o.deck.x,o.deck.y+8.751,o.z)
 b.rod([0,0,0],[0,-7.726,0],.112,C.brass,.082,8,3)
 b.orb(0,-7.721,0,1.036,1.104,1.018,copper,12,3)
 b.ring(0,-7.721,0,1.023,.119,C.gold,3,null,24)
 b.ring(0,-7.721,0,.866,.081,0xff7042,7.218,[PI/3,0,.12])
 b.orb(0,-7.721,.958,.333,.343,.124,red,10,6.985)
 g.at(0,-7.721,.997,2.7,0xff7547,.569)
 }else{
 b.rod([-3.883,0,0],[3.883,0,0],.296,copper,.288,13,3)
 for(let j=-6;j<=6;j++){
 b.ring(j*.559,0,0,.327,.071,j%2?C.gold:0xff7032,6.944,[0,PI/2,0],15)
 }
 }
 pack(unit)
 return visible=>{
 unit.visible=visible
 if(o.u<2)unit.rotation.z=o.ang
 else{unit.position.set(o.x,o.y,o.z);unit.rotation.x=o.ang}
 }
}
export function towerArt(ctx,root,w){
 let d=w.place.d,city=workshop(ctx,root,d),lanes=d.lanes.map((path,i)=>({
 pads:path.map(o=>platform(ctx,root,o)),
 arms:d.arms[i].map(o=>hazard(ctx,root,o)),
 ring:focusRing(ctx,root,i,1.913),
 dust:shower(root,{sx:29,sy:23,sz:32,n:429,r:.038,len:1.886,tint:0xffcb55,down:-.836,wind:-.367})
 }))
 return {span:21,animate(t,a){
 city(w.actors.map(p=>p.z),(d.phase[0]+d.phase[1])*.5)
 for(let [i,{pads,arms,ring,dust}]of lanes.entries()){
 let p=w.actors[i],q=w.place.goal(i)
 dust(d.phase[i],p.x,p.y+4,p.z)
 pads.forEach(f=>f(t,a,d,w))
 arms.forEach((f,j)=>f(abs(p.z-d.arms[i][j].z)<39))
 ring.visible=q.on&&(q.type!=='race'&&q.type!=='line'&&q.type!=='fold')
 ring.position.set(q.x,q.y+.123,q.z);ring.rotation.y=t*.578
 }
 }}
}
