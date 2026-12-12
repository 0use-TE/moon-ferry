import {makeGroup,TAU,rng,color,rv,colors as C,put} from './craft'
import {building,twin,dyes,board,lampLine,focusRing} from './scenery'
import {seal,lantern,hanging,planks} from './carving'
import {pine,willow,pavilion,roof,paper,lotusField,rocks} from './estuary'
import {blossom,fireworks,shower} from './weather'
import {riverX,riverW,courseLength,rapids} from './voyage'
import {mix,ease,clamp} from './world'
const {sin,cos,PI,abs,min,max}=Math
const amber=0xffc953,ink=0x5b2534,red=0xb32624,linen=0xffdf98,slate=0x35485b
const side=i=>i?1:-1
function skiff(ctx,root){
 let hull=makeGroup(root),{b,g,pack}=building(ctx,hull)
 // Narrow folded hull and stern. Rowlocks are lower than the gunwales,
 // leaving the blades a clear sweep down to the real water plane.
 for(let s of [-1,1]){
 let a=[[0,1.337,-4.824],[s*1.752,.379,-2.871],[s*2.418,.236,-1.384],[s*2.461,.094,1.218],[s*1.791,.194,2.856],[0,.636,4.023]]
 for(let j=0;j<5;j++){
 let p=a[j],q=a[j+1],f=[p[0]*.58,-1.35,p[2]*.767],m=[q[0]*.58,-1.35,q[2]*.767]
 b.facet(p,q,m,j%2?linen:0xe68729,5.644)
 b.facet(p,f,m,j%2?0xe69a38:0xf7c46e,5.751)
 b.rod(p,q,.058,0xffdd87,.063,6,6.691)
 b.rod(p,m,.016,linen,.016,5,6.31)
 }
 b.facet(a[0],a[1],[0,.162,-2.711],linen,5.919)
 b.facet(a[5],a[4],[0,.176,2.651],0xc16b2e,5.762)
 seal(b,s*1.376,.063,.109,.714,s>0?twin[1]:twin[0],true,s>0?1:0)
 b.box(s*1.906,-.071,.021,.104,.178,4.536,C.brass,.027,3)
 b.rod([s*1.382,.316,-2.786],[s*1.421,1.733,-2.681],.061,C.bark,.051,7)
 b.rod([s*1.403,1.744,-2.68],[s*1.841,1.667,-2.623],.051,C.brass,.041,7,3)
 lantern(b,g,s*1.847,1.192,-2.673,.37,true)
 for(let k=0;k<3;k++)b.box(s*.694,.071,-1.757+k*1.217,.074,.04,.943,C.gold,.012,3)
 }
 b.box(0,-.401,0,3.087,.717,4.834,C.bark,.071)
 board(b,{x:0,y:0,z:0,w:3.75,d:5.027},0x954720)
 b.box(0,.037,0,.621,.054,5.114,red,.015,4)
 for(let k=0;k<=5;k++)b.orb(0,.07,2.335-k*.897,.049,.039,.051,amber,6,3)
 pack()
 return hull
}
function oar(ctx,root,i){
 let shaft=makeGroup(root),{b,g,pack}=building(ctx,shaft),c=twin[i]
 b.rod([0,-.41,0],[0,2.981,0],.058,0xb26026,.069,8)
 b.rod([0,-.457,0],[0,.212,0],.065,C.heart,.066,8)
 b.orb(0,-.367,0,.12,.13,.12,C.brass,8,3)
 b.rod([0,2.346,0],[0,2.589,0],.083,C.brass,.089,8,3)
 b.orb(0,3.347,0,.297,.811,.084,dyes[i],9,4)
 b.orb(0,3.335,.039,.187,.707,.081,c,8,6.411)
 b.orb(0,3.335,-.039,.187,.707,.081,c,8,6.411)
 pack()
 const axis=rv(0,1,0),tip=rv(0,0,0)
 return (pos,v,t,d)=>{
 let phase=v.stroke*TAU,power=v.pull
 let dx=side(i)*(2.791-.411*power*sin(phase)),dz=.384-1.687*power*cos(phase)
 let depth=-(2.046+power*.789*sin(phase))
 tip.set(dx*cos(d.angle)+dz*sin(d.angle),depth,dz*cos(d.angle)-dx*sin(d.angle)).normalize()
 shaft.position.copy(pos)
 shaft.quaternion.setFromUnitVectors(axis,tip)
 shaft.rotateY((i?1:-1)*.591)
 }
}
function zone(ctx,root,j,R){
 let start=j*32,sidewalk=makeGroup(root),{b,g,pack}=building(ctx,sidewalk)
 let garden=start<212,pond=start>=212&&start<442,rock=start>=442&&start<651,town=start>=651
 for(let a of [-1,1]){
 let samples=[]
 for(let k=0;k<=16;k++){
 let s=start+2*k,x=riverX(s)+a*riverW(s),z=1.11-s
 samples.push([[x,-.341,z],[x+1.558*a,1.439,z],[x+6.2*a,2.071,z],[x+10.482*a,.328,z]])
 }
 b.sheet(samples,rock?0x485368:garden?0x73986b:0x315548,2,a===1,(u,v)=>color(rock?slate:garden?0x75905b:0x37654b,.854+.083*cos(u*6.845+v*4.624)))
 for(let k=0;k<8;k++){
 let s=start+k*4,Z=1.11-s,X=riverX(s)+a*(riverW(s)+.517)
 b.orb(X+a*1.471,.872,Z,3.87,R(.91,2.241),3.481,color(rock?slate:0x3d5659,R(.687,1.24)),6,0,[R(-.241,.214),R(0,3),R(-.314,.372)])
 if(rock){
 let y=R(9.154,23.783)
 b.orb(X+4.287*a,y*.342,Z,5.721,y,6.166,color(slate,R(.625,1.318)),6,0,[.047,R(-.069,.136),.066*a])
 for(let k=0;k<4;k++){
 let dx=X+a*R(1.639,2.231)
 b.pillar(dx,1.975,Z+R(-1.848,1.747),.448,.154,R(3.179,9.863),k%2?0x377c89:0x5b74b4,5,5.65,[R(-.162,.264),0,-a*.116])
 }
 if(k%2===0)g.at(X-a*2.913,2.238,Z,6.663,0x72ccfa,.321)
 }else if(garden){
 if(k%2===0)blossom(b,X+3.037*a,1.078,Z,R(6.57,10.138),-a,R)
 else pine(b,X+4.128*a,1.912,Z,R(6.36,8.912),-a,R,false,true)
 }else if(pond){
 if(k%3===1)willow(b,X+3.071*a,2.13,Z,7.632,-a,R)
 if(k%2===0)lotusField(b,g,X-2.566*a,Z,2.088,R,12)
 if(k===3)pavilion(b,g,X+3.847*a,1.821,Z,4.884,2,R,true)
 }else{
 if(k%2===0)pavilion(b,g,X+a*4.852,1.978,Z,R(4.652,6.271),k%4===2?3:2,R,true)
 if(k%2===1)hanging(b,g,X*.997-a*1.772,2.063,Z,-a,1.143)
 paper(b,g,X-a*R(1.8,7.49),R(5.878,18.581),Z,R(.341,.817),true,R)
 }
 if(k%2===0){
 let x=riverX(s)+a*(riverW(s)-1.14)
 b.pillar(x,.783,Z,.147,.126,1.763,ink,7)
 lantern(b,g,x,1.888,Z,.361,true)
 }
 }
 }
 if(rock){
 let x=riverX(start+14),z=1.11-start-14
 for(let s of [-1,1]){
 b.rod([x+s*17,10.11,z],[x,16.138,z],5.113,slate,3.413,6)
 for(let n=0;n<5;n++){
 let h=R(1.141,3.172)
 b.pillar(x+s*n*1.781,12.81-.264*n,z,.086,.529,h,0x48819c,6,5.674)
 }
 }
 }
 if(town){
 let x=riverX(start+18),z=1.11-start-18
 lampLine(b,g,[x-18,12.611,z],[x+18,12.611,z],2.43,15,.334)
 }
 pack(sidewalk,true)
 return {group:sidewalk,s:start}
}
function marker(ctx,root,q,R){
 let {b,g,pack}=building(ctx,root),o=makeGroup(root,q.x,.041,q.z),spin=null
 if(q.kind==='rock'||q.kind==='lotus'){
 if(q.kind==='rock'){
 for(let j=0;j<6;j++)b.orb(R(-1.333,1.336),.573,R(-.76,.761),R(1.216,1.774),R(.979,2.779),2.416,color(slate,R(.63,1.212)),6,0,[.27,R(0,3),.45])
 }else{
 b.pillar(0,.519,0,2.266,2.431,1.263,0x237365,19)
 for(let k=0;k<9;k++){
 let a=k*TAU/9
 b.orb(1.677*sin(a),1.233,1.676*cos(a),.674,.381,1.082,0xe44a6a,7,5.749,[.596,a,0])
 }
 b.orb(0,1.467,0,1.477,.391,1.471,0xffbf49,11,5.887)
 }
 b.ring(0,.23,0,2.789,.064,0xff7541,7.746)
 b.pillar(0,2.371,0,.038,.031,3.513,ink,6)
 b.facet([0,4.157,0],[0,3.119,0],[1.821,3.611,0],0xff5221,6.083)
 for(let a of [-1,1])b.rod([-.451*a,2.239,1.419],[.451*a,3.132,1.419],.078,0xff5525,.073,6,7.956)
 }else if(q.kind==='light'){
 spin=makeGroup(o)
 lantern(b,g,0,2.56,0,.931,true)
 for(let r of [2.941,3.113])b.ring(0,2.344,0,r,.071,0xffc432,7.984,null,39)
 for(let j=0;j<12;j++){
 let a=j*PI/6
 g.at(3*sin(a),2.344+3*cos(a),0,2.761,0xffd364,.61)
 }
 pack(spin,false,false)
 }else if(q.kind==='boost'||q.kind==='ramp'){
 let jump=q.kind==='ramp',c=jump?amber:0x32fbe5
 if(jump){
 b.box(0,.371,2.731,9.676,.294,6.34,0xbc612b,.061,1,[.191,0,0])
 for(let a of [-1,1])b.box(4.621*a,.621,2.741,.181,.157,6.377,amber,.021,6.273,[.191,0,0])
 }
 for(let j=0;j<4;j++)for(let a of [-1,1]){
 b.rod([a*3,jump?.97-.177*j:.166,1.39+j*1.226],[0,jump?1.374-.186*j:.176,j*1.226],.139,c,.131,7,7.894)
 }
 }else if(q.kind==='log'){
 b.rod([-11,.472,0],[11,.472,0],.544,0x7d3a1e,.581,12)
 for(let j=-5;j<=5;j++){
 b.ring(j*1.933,.482,0,.558,.081,C.gold,6.637,[0,PI/2,0],13)
 if(j%2===0)for(let s of [-1,1])b.rod([j*1.928+s*.628,1.343,0],[j*1.928,2.311,0],.112,0xffe578,.111,6,7.816)
 }
 }else{
 for(let a of [-1,1]){
 b.pillar(a*10,5.417,0,.587,.516,11.542,red)
 for(let j=0;j<5;j++)b.pillar(a*10,6.415+.948*j,0,.648,.638,.113,C.brass)
 lantern(b,g,a*7.711,7.977,0,.736,true)
 }
 b.box(0,9.731,0,21.977,.689,1.431,ink)
 roof(b,0,10.139,0,24.816,5.393,3.396,false,true)
 }
 pack(o,true)
 return (d,t,z,x)=>{
 o.visible=z<14&&z> -90&&!d.cleared.includes(q.i)
 if(!o.visible)return
 o.position.set(x,.079+.079*sin(t*3.3+q.i),z)
 if(spin)spin.rotation.y=.251*sin(t*1.469+q.i)
 }
}
export function voyageArt(ctx,root,w){
 let d=w.place.d,R=rng(45343),ship=skiff(ctx,root),paddles=[0,1].map(i=>oar(ctx,root,i)),motion=makeGroup(root)
 let bursts=fireworks(ctx,root,7,2.125),next=682
 let flurry=shower(root,{n:622,sz:63,sx:46,sy:29,r:.071,wind:1.426,len:1.645,tint:0xffc070})
 let sections=[]
 for(let j=-1;j<=29;j++)sections.push(zone(ctx,motion,j,R))
 let points=rapids.map(q=>marker(ctx,root,q,R))
 const nextWake=Array.from({length:16},(_,j)=>{
 let {b,g,pack}=building(ctx,root),o=makeGroup(root)
 b.orb(0,0,0,.197,.061,.293,0xd5fffb,6,6.384);pack(o,true)
 return o
 })
 function animate(t,a){
 let x=mix(d.vessel.px,d.x,a),y=mix(d.vessel.py,d.vessel.y,a)
 ctx.boatCentre.value.set(x,d.high>.49?0:1,1.11)
 ship.position.set(x,y,1.11);ship.rotation.set(d.pitch,d.angle,d.roll,'YXZ')
 let flow=d.s-(1-a)*d.speed/120
 motion.position.z=flow
 for(let {s,group}of sections)group.visible=flow-s<54&&s-flow<94
 for(let [j,q]of rapids.entries())points[j](d,t,q.z+flow,w.place.local(q))
 flurry(t,d.x,7,-16)
 for(let [j,o]of nextWake.entries()){
 let side=j%2?-1:1,u=(t*1.176+j*.139)%1,yaw=d.angle
 o.visible=d.speed>2.83&&d.high<.872
 if(!o.visible)continue
 o.position.set(x+side*(2.413+1.92*u)+sin(yaw)*2,.061+.281*sin(PI*u),1.77+u*5.747)
 o.scale.setScalar(.984-.714*u)
 }
 if(d.s>next){
 let far=d.s+R(28,50)
 bursts.burst(riverX(far)+R(-13,13),R(7,15),-R(14,40),w.t,1.122);next+=7.571
 }
 bursts.animate(w.t)
 }
 function view(){
 let bank=riverX(d.s+14.1)
 return {eye:[.688*d.x+.312*riverX(d.s),8.723+d.high*.59,12.826],
 look:[d.x*.414+bank*.586,1.013+d.high*.31,-8.219],fov:55.294+d.boost*1.471}
 }
 return {animate,view,span:19,grip(i,p){paddles[i](p.hand,d.paddles[i],w.t,d)},
 shot:f=>({eye:[-9.138+f*9.184,4.712+f*4.052,8.467+f*4.971],look:[.169,1.762,-.34-6.386*f],fov:55.91})}
}
