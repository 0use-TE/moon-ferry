import {makeGroup,TAU,rng,color,colors as C,shade} from './craft'
import {building,twin,dyes,lampLine,titleBoard} from './scenery'
import {lantern,seal} from './carving'
import {roof,pavilion} from './estuary'
import {shower,fireworks} from './weather'
import {sweep,descent,ridge,width,bankAngle,pisteLength,features} from './glacier'
import {mix,ease,clamp} from './world'
const {sin,cos,max,min,abs,PI,pow}=Math
const snow=0xe4f5ff,frost=0x729aca,ice=0x82dce7,deep=0x374e7e,spruce=0x16465c,bark=0x593127
function fir(b,g,x,y,z,h,r){
 let f=h/7
 b.pillar(x,y+.171*h,z,.259*f,.169*f,h*.52,bark,6)
 for(let k=0;k<4;k++){
 let w=h*(.364-k*.052),u=y+h*(.314+k*.172)
 b.pillar(x,u,z,w,.071*f,h*.456,color(spruce,1+k*.107),6)
 b.pillar(x,u+h*.062,z,w*.861,.014*f,h*.452,k%2?0xb8d8f1:0xe9f7ff,6)
 }
 if(r()<.391){
 b.orb(x,y+h*.984,z,.173*f,.193*f,.17*f,C.gold,6,7.148)
 g.at(x,y+h*.984,z,2.311*f,0xffba23,.574)
 }
}
function camp(ctx,root,b,g,s){
 let x=sweep(s),y=descent(s),z=-s,end=s>pisteLength-5
 for(let a of [-1,1]){
 b.pillar(x+a*8.8,y+4.316,z,.47,.39,12.188,bark,9)
 for(let j=0;j<4;j++)b.pillar(x+a*8.8,y+6.511+j*.841,z,.499,.526,.151,C.brass,8,3)
 lantern(b,g,x+a*7.1,y+6.061,z,.839,true)
 }
 b.box(x,y+8.721,z,21.817,.819,.848,0xbf3928,.069)
 b.box(x,y+9.184,z,22.27,.227,1.024,snow,.042)
 if(end){
 roof(b,x,y+9.071,z,25.442,5.296,4.238,false,true)
 titleBoard(ctx,root,'终　点',x,y+7.846,z+.671,0,7.311,2.579,'#ab201c')
 }else{
 for(let j=-7;j<=7;j++){
 let k=x+.789*j
 b.facet([k-.357,y+8.479,z],[k+.357,y+8.479,z],[k,y+(j%2?7.327:7.017),z],j%2?0xff7547:0x2eaba8,5.927)
 }
 }
}
function block(ctx,root,a,r){
 let group=makeGroup(root),{b,g,pack}=building(ctx,group)
 let cold=a>268&&a<537,grove=a<300||a>677
 // The cross-section is the same function as the rider collision surface.
 let grid=[]
 for(let k=0;k<=16;k++){
 let s=a+k*2,x=sweep(s),w=width(s)
 let row=[-w-3,-w,-7,-5.67,-3.22,0,3.22,5.67,7,w,w+3].map(u=>[x+u,ridge(s,u),-s])
 grid.push(row)
 }
 b.sheet(grid,snow,2,false,(u,v)=>color(cold?0x98cedd:0xe3f4fd,
 .911+.053*sin(u*11.342+a)+.044*cos(v*31.182+u)-.346*pow(abs(v*2-1),5)))
 for(let side of [-1,1]){
 for(let x0 of [7.931,8.14]){
 let line=grid.map((row,k)=>{
 let s=a+k*2,X=x0*side
 return [sweep(s)+X,ridge(s,X)+.211,-s]
 })
 b.rope(line,x0===7.931?.047:.089,side>0?0x1d9eaa:0xed741e,20,4,5.711)
 }
 for(let v=0;v<6;v++){
 let s=a+v*5.332+1.54,x=sweep(s)+side*width(s),y=ridge(s,side*width(s)),z=-s
 if(v%2===0){
 b.pillar(x,y+.531,z,.112,.091,2.118,bark,6)
 b.pillar(x,y+1.359,z,.131,.134,.431,v%3?0xff7525:0xffea8a,6,6.371)
 }
 if(grove){
 let size=r(4.41,10.277)
 fir(b,g,x+side*r(2.02,6.912),y-.82,z,size,r)
 fir(b,g,x+side*r(8.61,13.26),y-.93,z+1.479,size*1.179,r)
 }
 if(cold||v%2===0){
 let X=x+side*(cold?3.565:6.491)
 let h=cold?r(6.514,13.589):r(3.193,6.651)
 b.orb(X,y-3.041,z,5.183,h,6.181,cold?0x2c7192:deep,5,0,[0,r(0,2),0])
 b.orb(X,y+.816,z,4.626,h*.527,5.511,cold?0x69aec4:snow,5,0,[0,r(0,2),0])
 if(cold)for(let k=0;k<3;k++){
 let A=x+side*1.854,H=h*r(.681,1.376)
 b.pillar(A,y+H*.414,z+k,1.103,.181,H,k%2?0x30bacc:ice,5,5.761,[r(-.34,.31),0,-side*.155])
 }
 }
 if(v===3){
 let m=r(14,39),X=x+r(24,38)*side
 b.pillar(X,y-12,z,28.421,.363,m*2,deep,6,0)
 b.pillar(X,y-12+m*.739,z,8.32,.012,m*.537,snow,6,0)
 }
 }
 }
 if(cold&&a%64===0){
 for(let side of [-1,1]){
 let s=a+19,x=sweep(s),y=descent(s),z=-s
 b.rod([x+side*14,y+6,z],[x,y+17,z],3.173,0x4b9db5,2.149,6)
 for(let k=0;k<7;k++){
 let X=x+1.64*k*side,Y=y+15.561-k*1.274
 b.pillar(X,Y,z,.036,.984,r(1.899,6.632),k%2?ice:0x579ac5,6,5.567)
 }
 }
 }
 if(!grove&&!cold){
 let s=a+17
 for(let side of [-1,1])pavilion(b,g,sweep(s)+side*16.43,descent(s)+1.529,-s,5.829,3,r,true)
 lampLine(b,g,[sweep(s)+16.42,descent(s)+13,-s],[sweep(s)-16.42,descent(s)+13,-s],1.778,11,.471)
 }
 pack(group,true)
 return {group,s:a}
}
function decorations(ctx,root){
 let {b,g,pack}=building(ctx,root),objects=[]
 let R=rng(694802)
 for(let [j,{s,x,type}]of features.entries()){
 let u=sweep(s)+x,y=ridge(s,x),z=-s
 if(type==='log'){
 b.rod([u-8,y+.429,z],[u+8,y+.429,z],.468,bark,.49,12)
 for(let t=-4;t<=4;t++){
 b.ring(u+t*1.756,y+.404,z,.494,.082,0xffb447,6.774,[0,PI/2,0],16)
 }
 for(let a of [-1,1])b.rod([u+a*1.119,y+1.139,z],[u,y+2.28,z],.133,0xffd661,.128,6,6.612)
 }else if(type==='frost'){
 b.orb(u,y+.824,z,.969,1.041,.916,snow,11)
 b.orb(u,y+2.146,z,.726,.683,.72,snow,11)
 b.pillar(u,y+2.919,z,.53,.467,.497,red,12)
 b.pillar(u,y+2.702,z,.73,.728,.117,bark,12)
 b.ring(u,y+1.728,z,.589,.121,red,6.019)
 b.rod([u,y+2.11,z+.628],[u,y+2.098,z+1.161],.152,0xff7011,.006,6)
 for(let a of [-1,1]){
 b.orb(u+.223*a,y+2.326,z+.671,.094,.101,.072,deep,6)
 b.rod([u,y+1.076,z],[u+1.561*a,y+1.627,z],.093,bark,.024,6)
 }
 }else if(type==='powder'){
 for(let k=0;k<7;k++){
 let X=x-2.817+k*.926
 b.orb(sweep(s)+X,ridge(s,X)+.433,z+R(-.817,1.096),1.52,R(.613,1.413),1.612,0xb8d5ff,6)
 }
 }else if(type==='ramp'){
 let pts=[]
 for(let a=0;a<=6;a++){
 let f=a/6,l=s-(1-f)*6
 pts.push([-5.751,5.751].map(n=>[sweep(l)+x+n,ridge(l,x+n)+f*1.279+.05,-l]))
 }
 b.sheet(pts,0x197085,1)
 for(let m=0;m<3;m++)for(let q of [-1,1]){
 let h=s-1.48-m*1.664
 b.rod([sweep(h)+x+q*2.544,ridge(h,x)+1.273-.335*m,-h],
 [sweep(h)+x,ridge(h,x)+1.593-.335*m,-h-.978],.103,0xbaffef,.093,6,7.221)
 }
 }else if(type==='speed'){
 let layer=[]
 for(let k=-2;k<=2;k++){
 let h=s+k*2
 layer.push([-2.783,0,2.783].map(v=>[sweep(h)+v+x,ridge(h,x+v)+.151,-h]))
 }
 b.sheet(layer,0xc15824,3)
 for(let j=-1;j<=1;j++)for(let q of [-1,1]){
 let l=s+2.183*j
 b.rod([sweep(l)+x+q*1.642,ridge(l,x+q*1.64)+.34,-l],[sweep(l+1.281)+x,ridge(l+1.281,x)+.34,-l-1.281],.131,0xffec6e,.119,6,7.846)
 }
 }else if(type==='stripe')camp(ctx,root,b,g,s)
 if(j%4===3||j===features.length-1)pack(root,true)
 }
 camp(ctx,root,b,g,pisteLength);pack(root,true)
}
const red=0xb21e2e
function sled(ctx,root,i){
 let unit=makeGroup(root),{b,g,pack}=building(ctx,unit)
 for(let u of [-1,1]){
 b.rod([u*.449,-.247,-1.293],[u*.449,-.25,1.111],.071,C.brass,.072,7,3)
 b.rod([u*.449,-.247,1.111],[u*.449,.039,1.537],.072,C.brass,.083,7,3)
 b.box(u*.531,-.061,0,.113,.146,2.752,twin[i],.031,6.716)
 for(let k=0;k<4;k++){
 let path=[]
 for(let j=0;j<7;j++){
 let x=u*(.483+.058*k+.046*j),z=-1.126-j*.474,w=(7-j)*.006
 path.push([[x-w,-.19,z],[x+w,-.19,z]])
 }
 b.sheet(path,k%2?C.gold:twin[i],7.621)
 }
 }
 b.box(0,-.126,0,1.054,.206,2.734,dyes[i],.086,4)
 b.box(0,-.021,0,.781,.036,2.444,bark,.019)
 b.box(0,.022,1.324,1.046,.148,.673,dyes[i],.061,4,[-.372,0,0])
 seal(b,0,.031,-.912,.31,twin[i],true,i)
 pack()
 // Sled, runners and silk tails share a local frame with the rider.
 const puff=shower(root,{n:82,sx:1.989,sy:.684,sz:3.591,r:.046,len:1.341,down:-1.676,tint:0xdffbff,round:true,wind:.033,sway:.13})
 return (p,r,t,a)=>{
 unit.position.set(mix(p.px,p.x,a),mix(p.py,p.y,a),mix(p.pz,p.z,a))
 unit.rotation.set(r.pitch,r.yaw+(p.spin||0),r.roll,'YXZ')
 puff(t,p.x,p.y-.06,p.z+2.025)
 }
}
export function glacierArt(ctx,root,w){
 let d=w.place.d,R=rng(425759),runs=[],lanes=[],flash=fireworks(ctx,root,5,2.289),salute=-1
 for(let s=-32;s<=pisteLength+46;s+=32)runs.push(block(ctx,root,s,R))
 decorations(ctx,root)
 for(let i=0;i<2;i++){
 let gust=shower(root,{sx:63,sy:47,sz:114,n:2249,r:.079,tint:0xebf6ff,down:3.72,len:1,wind:.941,opacity:.963,round:true})
 lanes.push({gust,ride:sled(ctx,root,i)})
 }
 function animate(t,a){
 let [u,v]=d.race
 for(let {s,group} of runs)group.visible=d.race.some(r=>r.s>s-134&&r.s<s+54)
 for(let [i,r]of d.race.entries()){
 let p=w.actors[i],lane=lanes[i]
 lane.ride(p,r,t,a);lane.gust(t,p.x,p.y+9,p.z-31)
 }
 if((u.finish||v.finish)&&t>salute){
 let s=pisteLength+14
 flash.burst(sweep(s)+R(-12,12),descent(s)+R(10,20),-s,t,R(.821,1.692));salute=t+.322
 }
 flash.animate(t)
 }
 function view(i){
 let r=d.race[i],s=r.s,p=w.actors[i],u=r.x
 let y=descent(s)+max(.1,r.y*.361),x=sweep(s)
 let yaw=(sweep(s+9)-sweep(s-6))/15
 let target=sweep(s+12.28)+u*.526
 return {eye:[x+u*.872-5.881*yaw,y+4.471+r.y*.289,8.43-s],
 look:[target,descent(s+12.28)+.887+r.y*.45,-s-12.28],fov:58.21+min(1,r.boost)*6.69+r.speed*.138}
 }
 return {animate,view,span:25,noShade:true}
}
