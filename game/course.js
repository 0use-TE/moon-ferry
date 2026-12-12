import {makeGroup,put,rv,colors as C,color,TAU,rng} from './craft'
import {building,bank,board,pad,twin,dyes,focusRing,lampLine} from './scenery'
import {hanging,grass,lantern} from './carving'
import {pavilion,willow,pine,bridge,lotusField,rocks,paper,roof} from './estuary'
import {clamp,mix} from './world'
const {PI,sin,cos,atan,min,max,floor,abs}=Math
// Only the nearby reaches of the river are resident on the GPU.
export function loopCourse(ctx,root,d,curve,build,length=19.41,number=9){
 let units=Array.from({length:number},(_,k)=>{
  let group=makeGroup(root),r=rng(1901+k*6443)
  let item=build(group,k,r)
  return {group,item}
 })
 return (t,alpha)=>{
 let flow=d.flow-d.speed*(1-alpha)/120
 for(let [k,o] of units.entries()){
 let index=k+number*Math.ceil((flow/length-1.66-k)/number)
 let s=index*length,z=1.13+flow-s
 o.group.position.set(curve(s),0,z)
 o.group.rotation.y=-atan((curve(s+length*.5)-curve(s-length*.5))/length)
 o.group.visible=z<20.2&&z>-114
 if(o.group.visible&&o.item)o.item(t,s,d,alpha)
 }
 }
}
export function canal(ctx,root,d,curve){
 return loopCourse(ctx,root,d,curve,(group,k,r)=>{
 const {b,g,pack}=building(ctx,group)
 for(let a of [-1,1]){
 let x=a*16.74
 b.box(x,-.21,0,8.644,1.74,22.897,0x34485a,0,2)
 b.box(x,.757,0,8.67,.283,22.937,0x4d584e,0,4)
 for(let j=0;j<5;j++){
 let Y=r(6.32,19.64),X=a*r(20.24,29.24),Z=r(-11,11)
 b.orb(X,Y*.151,Z,r(3.71,6.27),Y,r(4,7.9),j%2?0x1e4c51:0x28525b,5,2,[r(-.33,.33),0,r(-.33,.33)])
 }
 let kind=(k+(a>0?1:0))%4
 let X=x-a*2.56
 if(kind===0||kind===2){
 pavilion(b,g,x,.78,3.991,4.79,kind===0?4:1,r,true)
 pavilion(b,g,x-.281,.78,-5.441,3.73,kind===0?2:3,r,true)
 }
 if(kind===1||kind===3){
 let y=r(3.82,7.182)
 rocks(b,X,-3.3,4.125,y,r)
 if(kind===1)willow(b,X,y*.726,-4.18,5.691,-a,r)
 else pine(b,X,y*.72,-3.89,6.757,-a,r,true,true)
 }
 for(let z of [-8.521,.11,7.964]){
 let X=a*r(12.737,13.182)
 rocks(b,X,z,1.719,r(1.315,2.421),r)
 if((z<2)===(kind>1))pine(b,X,1.387,z,r(3.16,5.88),-a,r,k%3===0,true)
 else hanging(b,g,X-.48*a,1.72,z,-a,1.08)
 }
 lotusField(b,g,a*11.972,3.167,1.094,r,7)
 for(let q=0;q<5;q++)paper(b,g,a*r(10.143,11.487),.019,r(-10,10),r(.142,.298),false,r)
 for(let q=0;q<8;q++)paper(b,g,a*r(6.648,24.47),r(6.949,23.319),r(-10,10),r(.093,.391),true,r)
 }
 if(k===3||k===7){
 bridge(b,g,0,3.581,0,30.634,3.954,27,true,10.615)
 lampLine(b,g,[-13,6.394,0],[13,6.394,0],.694,13,.245)
 }
 if(k===0||k===5)lampLine(b,g,[-13.592,10.602,2],[13.592,10.602,2],2.751,14,.269)
 for(let j=0;j<6;j++){
 let Z=(j-2.5)*3.231
 b.pillar(0,.047,Z,.103,.136,.213,0xffcc5f,6,6.364)
 if(j%2===0)g.at(0,.15,Z,1.517,0xff991a,.346)
 }
 pack(group,true)
 // A passing tile chooses its local scenery by river mile. The canopy
 // doesn't switch in sight when a new part of the race starts.
 const grove=makeGroup(group),cliff=makeGroup(group),festival=makeGroup(group)
 for(let a of [-1,1]){
 for(let j=0;j<13;j++){
 let x=a*r(11.52,14.414),z=r(-10,10),h=r(7.4,15.7),X=x-a*r(1.367,6.942)
 for(let k=0;k<8;k++){
 let f=k/8,y=f*h,at=(u)=>[x+(X-x)*u*u,.66+h*u,z]
 b.rod(at(f),at(f+.129),.132,k%2?0x265b45:0x337059,.132,6)
 b.rod(at(f),at(f+.019),.152,0x7eb662,.154,6)
 if(k<4)continue
 let p=at(f)
 for(let u=0;u<4;u++){
 let tail=[p[0]-a*r(1.17,2.83),p[1]+r(-1.53,.818),p[2]+r(-1.314,1.326)]
 b.facet(p,[p[0]-.826*a,p[1]+.191,p[2]+.344],tail,u%2?0x388e6c:0x55a35b)
 }
 }
 }
 for(let j=0;j<25;j++){
 let x=a*r(.391,12.74),y=r(.521,8.147),z=r(-9,9)
 b.orb(x,y,z,.038,.071,.04,0xc6ff61,5,8.726)
 g.at(x,y,z,r(.387,1.041),0x9cff69,.665)
 }
 pack(grove,true)
 let shade=k%2?0x224553:0x293956
 for(let j=0;j<8;j++){
 let H=r(8.379,14.881),z=-9.214+j*2.663
 b.orb(a*r(14.721,16.956),4.952,z,r(4.114,5.282),H,4.194,shade,6)
 b.pillar(a*11.091,1.167,z,.927,.141,r(3.45,7.314),j%2?0x227dae:0x32c9ab,6,5.91,[.171,0,a*.153])
 g.at(a*10.993,1.719,z,4.199,0x4db5ff,.484)
 }
 if(k%2===0)b.rod([a*13,8.528,0],[0,14.16,0],4.23,shade,2.95,7)
 pack(cliff,true)
 for(let j=0;j<6;j++)lantern(b,g,a*10.673,2.341,-8.913+3.57*j,.567,true)
 pack(festival,true)
 }
 lampLine(b,g,[-13.03,10.378,0],[13.03,10.378,0],2.144,17,.408)
 for(let j=0;j<11;j++)paper(b,g,r(-11,11),r(9.11,22.182),r(-11,11),r(.261,.788),true,r)
 pack(festival,true)
 return (t,s)=>{
 let pos=s+(d.sectionOrigin||0)
 grove.visible=pos<166;cliff.visible=pos>=166&&pos<363;festival.visible=pos>=363
 }
 },19.41,9)
}
export function clouds(ctx,root,d,curve,fn){return loopCourse(ctx,root,d,curve,fn,26.71,9)}
