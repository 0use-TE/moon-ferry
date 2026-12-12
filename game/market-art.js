import {letter} from './inscription'
import {crosstown} from './trails'
import {colors as C,makeGroup,rv,rng,TAU,halo,color} from './craft'
import {hanging,lantern,seal,ember,jade,rail,grass,petal} from './carving'
import {pavilion,roof,bridge,lotusField,pine,willow,paper} from './estuary'
import {building,bank,board,focusRing,pad,titleBoard,twin,dyes,lampLine} from './scenery'
import {mix,clamp,ease} from './world'
const {sin,cos,PI,abs}=Math
const warm=[0xdd442b,0x24928b,0xe8a145,0x26567c]
const {brass,bark,gold,crimson}=C
function merchant(ctx,root,build,stall){
 let {b,g}=build,{i,r,x,y,z,label}=stall,side=i?1:-1
 let at=(u,v,t)=>[x+u*side,y+v,z+t],dye=warm[(i*3+r)%4]
 b.box(...at(2.964,.035,0),2.354,1.452,5.061,0x8a3721,.052)
 b.box(...at(2.893,.807,0),2.535,.135,5.29,0xb17247,.041)
 for(let j=0;j<10;j++){
 let k=(j-4.5)*.497
 b.box(...at(1.744,.305,k),.061,.782,.436,j%2?0x8b3216:0x9c4922,.03)
 b.box(...at(4.113,1.809,k),.123,3.391,.458,j%2?0xa33620:0x991c0c,.01)
 }
 for(let a of [-1,1]){
 for(let u of [1.86,3.996]){
 b.pillar(...at(u,1.568,a*2.38),.109,.099,3.97,bark,8)
 b.pillar(...at(u,2.711,a*2.38),.138,.124,.173,brass,8,3)
 }
 lantern(b,g,...at(1.29,2.01,a*2.29),.334,true)
 b.rod(at(1.29,2.431,a*2.29),at(1.29,2.964,a*2.29),.023,brass)
 }
 for(let j=0;j<11;j++){
 let t=(j-5)*.531,edge=j%2?dye:color(dye,1.53)
 let grid=[]
 for(let k=0;k<=5;k++){
 let u=k/5
 grid.push([at(3.996-3.038*u,3.533-u*.566+.211*sin(TAU*u*.569),t-.2665),at(3.996-3.038*u,3.533-u*.566+.211*sin(TAU*u*.569),t+.2665)])
 }
 b.sheet(grid,edge,4)
 b.box(...at(.973,2.744,t),.058,.353,.525,edge,.016,4)
 b.orb(...at(.971,2.589,t),.034,.152,.256,edge,6,4)
 b.box(...at(.941,2.67,t),.016,.038,.536,gold,0,3)
 }
 roof(b,...at(3.287,3.555,0),3.29,6.18,1.245,false,true)
 titleBoard(ctx,root,label,...at(.958,3.467,0),-side*PI/2,2.768,1.04)
 for(let k=-3;k<=3;k++){
 let c=warm[(k+r+5)%4]
 if((r+i)%3===1){
 let size=.23*(k%2?.746:1)
 lantern(b,g,...at(2.53,1.302,k*.55),size,k%3!==0,-1)
 }else if((r+i)%3===0){
 for(let n=0;n<3;n++)b.pillar(...at(2.509,1.058+n*.251,k*.55),.142,.142,.838,n===1?0xecba67:c,9,4,[0,0,PI/2])
 }else{
 b.pillar(...at(2.128,1.281,k*.571),.153,.108,.847,0xffd594,8,4,[0,0,k*.023])
 b.pillar(...at(2.128,1.277,k*.571),.156,.14,.092,dye,8,4)
 }
 }
}
export function marketArt(ctx,root,w){
 const {d,goal}=w.place
 let bat=building(ctx,root),{b,g,pack}=bat,R=rng(4281)
 let bg=bank(ctx,root,3,{span:23.65,near:false,end:-38})
 const markers=[],items=[],aloft=[]
 for(let i=0;i<2;i++){
 let side=i?1:-1
 for(let n=0;n<4;n++){
 let o=d.dock[i][n],st=d.stalls[i][n],post=d.quays[i][n],z=o.z
 board(b,o,i?0x8e5743:0x9c6443)
 for(let j of [-1,1]){
 let Z=z+j*2.974
 b.pillar(3.234*side,.72,Z,.22,.186,2.233,bark,8)
 b.pillar(3.234*side,1.69,Z,.224,.192,.104,brass,8,3)
 if(j===(n%2?1:-1))hanging(b,g,3.139*side,o.y,Z,-side,.83)
 else grass(b,3.289*side,o.y,Z,.41,R)
 b.pillar(11*side,.451,Z,.327,.299,1.613,bark,8)
 }
 b.box(st.x,st.y-.456,z,st.w-.125,.75,st.d-.139,0x481c16,.032)
 board(b,st,0x87402a)
 let carpet=warm[(st.r+st.i*3)%4]
 b.box(st.x,st.y+.005,st.z,3.104,.052,3.233,carpet,.032,4)
 for(let a of [-1,1]){
 b.box(st.x+a*1.441,st.y+.042,st.z,.036,.022,3.114,gold,0,3)
 b.box(st.x,st.y+.043,st.z+1.492*a,2.96,.023,.039,gold,0,3)
 }
 seal(b,st.x,st.y+.049,st.z,.924,gold,false,i)
 merchant(ctx,root,bat,st)
 let cost=letter(root,st.x,st.y+1.34,st.z-1.82,1.667,.775,i,1)
 cost.change([['绸','蜡','竹','火'],['莲','染','纸','滤']][i][n]);cost.plate.rotation.y=-side*.497;cost.plate.rotation.x=-.232
 let mark=letter(root,post.x,post.y+.849,z-1.271,.97,.97,i)
 mark.plate.rotation.x=-.35;mark.plate.rotation.y=side*.346;mark.change(String(d.ports[n]))
 pad(b,post,i,1.178)
 if(n<3)board(b,w.ops['link'+i+n],0xb47b4d)
 lotusField(b,g,1.029*side,z-2.581,1.1,R,8)
 pack()
 }
 board(b,d.exit[i])
 let group=makeGroup(root)
 lantern(b,g,0,0,0,.207,true,true)
 b.ring(0,.0,0,.414,.012,twin[i],6.627,undefined,29)
 pack(group)
 items[i]=group;markers[i]=focusRing(ctx,root,i,1.205)
 for(let n=0;n<8;n++)paper(b,g,side*R(.572,2.15),.084,18-5.12*n,R(.138,.214),false,R)
 }
 board(b,d.end)
 let shrine=makeGroup(root,0,1.4,-22.44)
 b.pillar(0,.082,0,1.57,1.54,.183,0x6b2620,36,4)
 seal(b,0,.184,0,1.415,gold,true,2)
 pack(shrine)
 for(let i=0;i<3;i++){
 let o=makeGroup(shrine,0,1.23,0)
 let c=[0xffce75,0xd53e19,0xff8e15][i]
 if(i===0){
 for(let a of [-1,1]){
 b.facet([0,0,-.551],[0,0,.551],[a*.826,.569,.0],c,5)
 b.facet([0,0,-.551],[a*.826,.569,0],[-a*.826,.569,0],0xffc270,6.3)
 b.facet([0,0,.551],[a*.826,.569,0],[-a*.826,.569,0],0xffc270,6.3)
 }
 }else if(i===1){b.orb(0,.743,0,.18,.43,.18,ember,12,8);g.at(0,.6,0,2.534,ember,.71)}
 else for(let a of [-1,1])b.rope([[a*.712,.521,0],[a*.979,.49,0],[a*1.145,.139,.191],[a*1.358,.034,.39]],.05,c,17,5,4)
 pack(o);aloft.push(o)
 }
 for(let s of [-1,1]){
 pine(b,s*6.014,.51,-25.1,6.48,-s,R,true,true)
 willow(b,s*18.69,.61,22.95,4.172,s,R)
 pavilion(b,g,s*6.951,.29,-26.872,4.356,3,R,true)
 }
 pack(root,true)
 for(let j of [0,1,2,3,4]){
 let z=20.578-j*10.447
 for(let a of [-1,1]){
 b.pillar(a*12.04,4.256,z,.147,.109,8.739,crimson,7)
 b.orb(a*12.04,8.726,z,.217,.34,.227,gold,6,3)
 }
 lampLine(b,g,[-12.04,8.601,z],[12.04,8.601,z],1.697,13,.294);pack(root,true)
 }
 bridge(b,g,0,1.32,-29.991,34,3.967,39)
 pack(root,true)
 let lead=crosstown(ctx,root,w)
 return {span:21,shot:f=>({eye:[-13.51+11.61*f,9.385+f*2.91,23.812-5.38*f],look:[-.53,2.31,4.314-f*6.37],fov:62}),
 animate(t,a){
 bg(t);if(w.t)lead(t)
 for(let i=0;i<2;i++){
 let point=goal(i),p=w.actors[i],mark=markers[i]
 mark.visible=!!point&&!false&&d.state[i]!==2&&d.state[i]!==4
 if(mark.visible){mark.position.set(point.x,point.y+.089,point.z);mark.rotation.y=t*(i?.711:-.712)}
 let item=items[i];item.visible=!p.sleep&&!d.phase&&(d.state[i]===1||d.state[i]===2||d.state[i]===3)&&!d.hand
 item.position.set(mix(p.px,p.x,a)+(i?.64:-.64),mix(p.py,p.y,a)+1.22+.162*sin(t*4.37),mix(p.pz,p.z,a)+.382)
 item.rotation.y=t*1.681
 }
 for(let i=0;i<3;i++){
 let o=aloft[i];o.visible=!!d.phase;o.position.y=1.197+.122*sin(t*2.092);o.rotation.y=t*.733
 }
 }}
}
