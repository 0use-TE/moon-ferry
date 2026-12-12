import {windPanel} from './windlock-art'
import {makeGroup,put,rv,colors as C,color,TAU,rng} from './craft'
import {building,board,dyes,twin,focusRing,pad,lampLine} from './scenery'
import {lantern,seal,hanging,grass} from './carving'
import {pine,paper} from './estuary'
import {wings,rising,peak,cloudBed} from './sails'
import {ease,mix} from './world'
const {PI,sin,cos,abs,max,min,atan2}=Math
function isle(ctx,root,o,i,r){
 const {x,y,z,w,d,high,j}=o,s=i?1:-1
 let island=makeGroup(root,x,y,z),{b,g,pack}=building(ctx,island),X=w*.5,Z=d*.5
 const point=(a,l,Y)=>[l*X*cos(a),Y,l*Z*sin(a)]
 b.pillar(0,-4.326,0,1.106,2.716,7.44,0x354563,8,2)
 for(let k=0;k<9;k++){
 let a=TAU*k/9+.256,v=r(.62,.834),h=r(1.66,4.907),c=k%2?0x4b566a:0x363959
 b.orb(...point(a,v,-.916-h),1.112,h*1.139,1.197,c,5,2,[r(-.22,.181),a,r(-.138,.1)])
 b.orb(...point(a,.946,-.582),.592,.29,.535,k%3===0?0x777e49:0x337065,6,4)
 if(k%3===1){
 let [u,_,v]=point(a,1.019,0)
 b.rod([u,-.42,v],[u,-1.789,v],.027,C.brass,.019,4,3)
 lantern(b,g,u,-1.922,v,.239,true)
 }
 }
 for(let k=0;k<12;k++){
 let Y=-.632-.139*k,h=.193-.009*k
 b.orb(s*(X+.03+.27*sin(k*.381)),Y,-.176+k*.035,h*1.3,h,h,0x75b797,4,4)
 }
 let sign=(i+j)%2===0?1:-1
 if(j%3!==2||j===20){
 let u=s*(X+.097),v=sign*.895
 b.orb(u,-.587,v,.942,.701,.989,0x416151,6,4)
 pine(b,u,-.156,v,r(2.982,4.117),s,r,j%3===1,true)
 }
 pack(island,true)
 let cuts=12
 b.pillar(0,-.517,0,2.821,3.056,.283,0x612b20,cuts,1)
 b.pillar(0,-.393,0,3.041,3.167,.127,C.brass,cuts,3)
 let n=11,step=d/n
 for(let k=0;k<n;k++){
 let v=step*(k-5),u=Math.max(0,abs(v)-(Z-1.59)),half=X-Math.max(0,1.48-Math.sqrt(max(0,1.59**2-u*u)))
 b.box(0,-.165,v,half*2,.324,step-.013,color(high?0x984029:0x94533c,r(.842,1.178)),.032,1)
 for(let a of [-1,1]){
 b.box(a*(half-.116),-.086,v,.182,.231,step-.009,0xb88142,.019,3)
 if(k%2===1)b.pillar(a*(half-.116),.042,v,.055,.046,.044,C.gold,7,3)
 }
 }
 for(let k of [-1,1]){
 b.box(0,-.061,(Z-.097)*k,w-1.137,.176,.138,C.brass,.012,3)
 let u=(X-.268)*k
 if(k===s){
 hanging(b,g,u,0,-1.227,k,.935)
 grass(b,u,.043,-1.116,.585,r,9,true)
 }else{
 b.pillar(u,.169,-1.318,.194,.201,.349,C.dark,6,2)
 lantern(b,g,u,.483,-1.318,.217,true)
 }
 }
 if(high||j===20)pad(b,{x:0,y:0,z:0},i,1.714,true)
 else seal(b,0,.032,0,1.578,C.gold,false,1)
 if(j<20){
 let a=atan2(o.next.x-x,z-o.next.z)
 const move=(u,v)=>[v*sin(a)+u*cos(a),.043,-v*cos(a)+u*sin(a)]
 for(let a of [-1,1])for(let v of [2.021,2.334])b.rod(move(.316*a,v),move(0,v+.252),.051,twin[i],.056,4,7.239)
 }
 if(high){
 let x=-s*(X-.27)
 for(let z of [-.33,.417])b.pillar(x,1.139,z,.072,.067,2.27,C.crimson,7)
 b.box(x,2.134,.028,.154,.163,1.241,C.brass,.02,3)
 b.pillar(x,1.765,.019,.244,.142,.34,C.gold,10,3)
 b.box(x,1.226,.019,.024,.692,.263,dyes[i],0,5.462)
 }
 pack()
 return island
}
export function windArt(ctx,root,w){
 let {d,airGate}=w.place,{b,g,pack}=building(ctx,root),r=rng(6539),pieces=[],fans=[],tracks=[],clouds=[]
 for(let i=0;i<2;i++){
 const s=i?1:-1
 for(let [j,o] of d.rows[i].entries()){
 o.next=d.rows[i][j+1]
 let island=isle(ctx,root,o,i,r)
 pieces.push({o,island})
 if(o.high){
 let mark=focusRing(ctx,island,i,1.926),flow=rising(ctx,root,d.jets[i][j],i)
 fans.push((t)=>{mark.visible=!!d.lit[i][j];mark.rotation.y=t*.689;flow(t,airGate(i,j))})
 }
 }
 tracks.push(focusRing(ctx,root,i,2.22))
 }
 for(let k=0;k<19;k++){
 let z=33.481-k*18.754,base=makeGroup(root,0,0,z),air=makeGroup(base)
 for(let a of [-1,1]){
 let x=a*r(22.001,32.994),R=r(4.145,8.792),Y=r(-2.516,21.736)
 peak(b,g,x,Y,0,R,r(18,33.559),r,(k+(a===1?1:0))%5===0?1:2)
 peak(b,g,a*r(39,62),r(2.594,29),-11,r(7.728,16.25),35,r,0)
 }
 cloudBed(ctx,base,r)
 pack(base,true)
 for(let j=0;j<16;j++){
 let x=r(14.16,29.71)*(j%2?1:-1)
 paper(b,g,x,r(3.326,29.218),r(-9,9),r(.159,.463),true,r)
 }
 pack(air,true)
 clouds.push({base,air,z})
 }
 const last=d.rows[0].at(-1),kite=wings(ctx,root,0)
 let end={x:0,px:0,y:last.y+1.681,py:last.y+1.681,z:last.z-2.34,pz:last.z-2.34,angle:PI}
 lampLine(b,g,[-7.29,last.y+4.109,last.z-2.19],[7.29,last.y+4.109,last.z-2.19],.711,7,.183)
 for(let s of [-1,1])b.pillar(s*7.29,last.y+2.054,last.z-2.187,.093,.071,4.23,C.crimson,7)
 pack()
 let sails=[0,1].map(i=>wings(ctx,root,i))
 let panel=windPanel(ctx,root,w)
 function animate(t,a){
 panel.draw(t)
 let [left,right]=w.actors
 const near=(z,r=72)=>min(abs(left.z-z),abs(right.z-z))<r
 for(let {o,island} of pieces)island.visible=near(o.z)
 for(let {base,air,z} of clouds){
 base.visible=near(z,88)
 air.position.set(.96*sin(t*.66+z),.719*sin(t*.72+z),0)
 }
 for(let i=0;i<2;i++){
 let p=w.actors[i],track=tracks[i],next=d.rows[i][d.at[i]+1]
 track.visible=!d.lock.on&&!!next
 if(next){track.position.set(next.x,next.y+.037*sin(t*3.42),next.z);track.rotation.y=t*.48}
 sails[i](p,t,a,d.flight[i],.931)
 }
 for(let fn of fans)fn(t)
 end.py=end.y=last.y+1.49+.333*sin(1.74*t);end.bank=.22*sin(1.23*t)
 kite(end,t,a,1,1.337)
 }
 return {animate,view:panel.view,usesView:()=>d.lock.on,shot:f=>({eye:[-12.31+f*16.92,20.94-f*2.33,30.84-f*1.43],look:[0,12.61+f*.995,13.73-f*9.69],fov:57.47})}
}
