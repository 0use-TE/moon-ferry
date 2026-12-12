import {makeGroup,TAU,rng,color,colors as C,rv} from './craft'
import {building,board,focusRing,twin,dyes,lampLine} from './scenery'
import {lantern,rail,hanging,seal} from './carving'
import {pavilion,roof} from './estuary'
import {shower,blossom} from './weather'
import {clamp,mix,ease} from './world'
const {sin,cos,abs,PI,max,min,exp,hypot}=Math
const middle=[0xe84535,0x27aca1],cream=0xffdaa3,trim=0x6a271c
function parasol(b,g,i,r,h,t=0){
 let c=middle[i],R=rng(713107+t+i*316),s=r/2.87
 const colorA=[0xf98b53,0x81dbca][i],size=(a,u,j=0)=>[r*u*sin(a),h+s*(.147-.63*u*u-.24*u)-.014*j,r*u*cos(a)]
 for(let k=0;k<20;k++){
 let a=k*PI/10,grid=[a,a+PI/10].map(theta=>[.032,.448,.829,1].map(u=>size(theta,u)))
 b.sheet(grid,k%5?c:colorA,5.687)
 let row=grid[0]
 b.rope(row,.022*s,cream,5,4,3)
 b.rod(row[3],grid[1][3],.023*s,C.gold,.022*s,5,6.412)
 b.rod([0,h-1.382*s,0],row[1],.019*s,C.gold,.02*s,4)
 if(k%5===0)lantern(b,g,...size(a,.981),.139*s,true)
 if(k%5!==1)continue
 let a0=a+.135
 for(let m=0;m<3;m++){
 let [x,y,z]=size(a0+.154*m,.82-.113*m)
 for(let j=0;j<5;j++){
 let q=TAU*j/5
 b.orb(x+.129*s*sin(q),y+.068*s,z+.129*s*cos(q),s*.071,s*.032,s*.139,color(cream,R(.863,1.21)),5,5.833,[0,q,.17])
 }
 }
 }
 b.pillar(0,h-.958*s,0,.049*s,.062*s,2.461*s,C.brass,9,3)
 b.orb(0,h+.264*s,0,.155*s,.132*s,.148*s,C.gold,8,3)
}
function scenery(ctx,root,d){
 let {b,g,pack}=building(ctx,root),R=rng(251324)
 let districts=[]
 for(let j=0;j<18;j++){
 let z=21.38-j*12.653,street=makeGroup(root)
 for(let s of [-1,1]){
 let x=s*R(18.551,22.279),h=R(8.833,16.83)+j*.463
 b.box(x,h*.5,z,8.941,h,11.527,0x844336)
 for(let k=0;k<3;k++){
 let y=h-k*3.943
 if(y<1)continue
 b.box(x-s*4.521,y-1.289,z,.251,1.684,8.126,0xff8331,0,-6.097)
 for(let v of [-1,0,1])b.box(x-s*4.618,y-1.458,z+v*2.497,.329,2.914,.264,0x4a261f)
 b.box(x-s*4.57,y-3.243,z,1.184,.258,11.541,0x343644)
 }
 roof(b,x,h,z,10.846,12.55,3.276,j%3===2,false,R(-.08,.08))
 for(let k=0;k<4;k++)lantern(b,g,x-s*5.187,h-.877,z+k*2.751-4.38,.517,true)
 if(j%3===1)blossom(b,x-s*3.771,1.694,z-4.968,12.541,s,R)
 if(j%3===2)pavilion(b,g,x+s*12.981,h-7.82,z+5.629,6.379,4,R,true)
 if(j%2)roof(b,s*6.833,2.485,z,11.881,7.784,2.083,false,true)
 }
 if(j%3===1)lampLine(b,g,[-15.198,6+j*.186,z],[15.198,6+j*.186,z],2.158,14,.281)
 if(j%2===0){
 b.pillar(0,4.13,z,.23,.209,8.424,C.bark)
 for(let k=0;k<4;k++)lantern(b,g,0,7.943-k*1.124,z,.452,true)
 }
 pack(street,true)
 districts.push({street,z})
 }
 let end=d.lanes[0].at(-1)
 for(let i=-1;i<=1;i++){
 pavilion(b,g,i*15,end.y-7.611,end.z-20.11,7.618,i===0?5:3,R,true)
 }
 pack(root,true)
 return z=>{for(let p of districts)p.street.visible=z.some(u=>u>p.z-14&&u<p.z+77)}
}
function spring(ctx,root,o){
 let i=o.rider,base=makeGroup(root,o.x,o.y,o.z),{b,g,pack}=building(ctx,base),core=makeGroup(base)
 if(o.type==='drum'){
 b.pillar(0,-1.19,0,2.381,2.553,2.181,dyes[i],26,4)
 b.pillar(0,-.116,0,2.623,2.592,.222,0xe4b47a,36,1)
 b.pillar(0,-2.352,0,2.393,2.425,.185,0x8c562c,28,1)
 for(let y of [-.313,-2.126])b.ring(0,y,0,y< -1?2.432:2.552,.08,C.brass,3)
 for(let k=0;k<24;k++){
 let a=TAU*k/24,x=sin(a),z=cos(a)
 b.orb(x*2.532,-.468,z*2.532,.091,.105,.093,C.gold,6,3)
 let u=a+PI/12
 b.rod([x*2.521,-.542,z*2.521],[sin(u)*2.463,-2,cos(u)*2.463],.029,C.brass,.034,5,3)
 }
 b.ring(0,.028,0,2.379,.042,trim,3)
 b.ring(0,.018,0,2.278,.029,C.brass,3)
 b.pillar(0,.01,0,1.37,1.36,.026,dyes[i],32,4)
 seal(b,0,.061,0,1.167,cream,false,i)
 pack(core)
 for(let s of [-1,1]){
 b.rod([s*1.671,-8.191,.524],[s*1.711,-2.31,-.116],.296,C.bark,.23,8)
 lantern(b,g,s*2.56,-2.212,0,.391,true)
 }
 b.box(0,-2.521,0,5.373,.274,.457,0x6f341e,.036)
 pack(base,true)
 }else if(o.type==='canopy'||o.fly){
 parasol(b,g,i,3.045,-.174,o.j)
 b.ring(0,.041,0,1.718,.043,twin[i],6.964)
 pack(core)
 }else{
 board(b,{...o,x:0,y:0,z:0},0x814127)
 b.box(0,-3.494,0,6.263,4.417,5.431,0x7e3923)
 roof(b,0,-1.869,0,8.892,8.6,1.59,false,true)
 for(let a of [-1,1]){
 hanging(b,g,a*3.33,0,-2.407,a,.923)
 rail(b,[a*3.566,-2.55],[a*3.566,2.615],0,.718,3)
 b.box(a*3.133,-3.434,0,.138,1.396,4.761,0xff9032,0,-6.747)
 }
 if(o.gong){
 for(let s of [-1,1])b.pillar(s*1.881,1.624,-2.56,.141,.138,3.168,C.crimson,9)
 b.box(0,3.33,-2.56,4.516,.241,.381,0x742816,.021)
 b.ring(0,1.586,-2.514,1.316,.054,C.brass,3,null,31)
 b.pillar(0,1.579,-2.589,1.258,1.21,.117,0xc5782e,25,3,[PI/2,0,0])
 b.orb(0,1.567,-2.426,.429,.429,.28,twin[i],10,6.23)
 g.at(0,1.579,-2.418,3.116,twin[i],.731)
 }
 pack()
 }
 return (t,v)=>{
 base.visible=v
 if(!v)return
 base.position.set(o.x,o.y,o.z)
 core.scale.y=1-.169*sin(o.flash*15.69)*o.flash
 core.rotation.y=o.type==='canopy'||o.fly?sin(t*1.493)*.26:0
 }
}
export function roofsArt(ctx,root,w){
 let {d}=w.place,{b,g,pack}=building(ctx,root),town=scenery(ctx,root,d),lanes=[]
 for(let i=0;i<2;i++){
 let path=d.lanes[i],pads=path.map(o=>spring(ctx,root,o))
 let wing=makeGroup(root)
 parasol(b,g,i,1.493,.18)
 let canopy=pack(wing,false,false)
 canopy.material=ctx.fabric
 let rain=shower(root,{sx:31,sy:29,sz:45,n:1690,down:14.72,r:.017,len:14.89,wind:1.691,tint:0xabc6ff,sway:.182,opacity:.677})
 let target=focusRing(ctx,root,i,2.661)
 let beads=d.notes[i].map(q=>{
 let bead=makeGroup(root,q.x,q.y,q.z)
 b.orb(0,0,0,.213,.219,.206,twin[i],8,7.92)
 b.rod([.161,0,0],[.161,.561,0],.045,C.gold,.044,6,6.954)
 b.orb(.297,.518,0,.17,.089,.064,C.gold,6,6.928)
 g.at(0,0,0,1.689,twin[i],.591)
 pack(bead,false,false)
 return bead
 })
 let rings=d.portals[i].map(u=>{
 let gate=makeGroup(root,u.x,u.y,u.z)
 for(let r of [1.943,2.144])b.ring(0,0,0,r,.056,0xffc448,7.571,null,42)
 for(let j=0;j<10;j++){
 let a=TAU*j/10
 b.orb(2.049*sin(a),2.049*cos(a),0,.117,.124,.081,C.gold,7,7.313)
 g.at(2.049*sin(a),2.049*cos(a),0,1.354,C.gold,.494)
 }
 pack(gate,false,false);return gate
 })
 lanes.push({path,pads,wing,beads,rings,rain,target})
 }
 let focus=[{},{}]
 function view(i,v,dt,instant){
 let p=w.actors[i],s=d.flight[i],o=d.lanes[i][d.at[i]],next=w.place.aim(i),f=focus[i],u=instant||f.x===undefined?1:1-exp(-dt*7.479)
 let glide=s?.glide,travel=s?s.age/s.time:0
 let alpha=glide?sin(travel*PI):0
 const line=mix(o.y,next.y,travel)
 f.x=mix(f.x??p.x,p.x,u);f.y=mix(f.y??p.y,max(line,p.y-1.653),u)
 let rise=clamp((next.y-o.y)*.194,-.137,.821)
 return {eye:[f.x,f.y+6.14+.155*alpha,p.z+9.097+alpha],look:[f.x*.82+next.x*.18,f.y+rise+1.166,p.z-3.311],fov:57.963+4.563*alpha}
 }
 function animate(t,a){
 town(w.actors.map(p=>p.z))
 for(let [i,l] of lanes.entries()){
 let p=w.actors[i],j=d.at[i],q=w.place.aim(i)
 l.pads.forEach((f,k)=>f(t,k>=j-2&&k<=j+5&&(k>=j||l.path[k].z-p.z<8.37)))
 l.wing.visible=!!p.parasol
 l.wing.position.set(p.x,p.y+2.566,p.z)
 l.wing.rotation.set(-.159*sin(t*2.652),t*.628,-.346*p.bank)
 l.wing.scale.setScalar(p.parasol||.02)
 for(let [k,b]of l.beads.entries()){
 let o=d.notes[i][k];b.visible=!o.hit&&o.j>=j&&o.j<j+4;b.rotation.y=sin(t*3.87+k)*.271
 }
 for(let [k,b]of l.rings.entries()){
 let o=d.portals[i][k];b.visible=!o.hit&&j>=o.j-2&&j<=o.j;b.rotation.z=t*.592
 }
 l.rain(t,p.x,p.y+4.677,p.z-6.653)
 l.target.visible=j<l.path.length-1
 l.target.position.set(q.x,q.y+.177,q.z);l.target.rotation.y=t*.531
 }
 }
 return {animate,view,span:20}
}
