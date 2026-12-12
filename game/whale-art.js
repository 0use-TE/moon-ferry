import * as T from 'three'
import {makeGroup,TAU,rng,put,colors as C,color} from './craft'
import {building,twin,focusRing} from './scenery'
import {lantern} from './carving'
import {cloudBed} from './sails'
import {shower,fireworks} from './weather'
import {streamer} from './prism-art'
import {altitude,whaleH,onBack,side} from './whale'
import {clamp,mix,ease} from './world'
const {sin,cos,min,max,abs,pow,PI}=Math
const blue=0x154378,teal=0x1a8096,cyan=0x97fae1,ink=0x17163e,paper=0xffefc8
function whaleBody(ctx,root,lite){
 const {b,g,pack}=building(ctx,root),r=rng(753432)
 const at=(x,a,w=1)=>{
 let h=whaleH(x)
 return [x,h*cos(a)*w,1.138*h*sin(a)*w]
 }
 let pts=[]
 for(let j=0;j<=38;j++){
 let x=-17.086+j*37.236/38
 pts.push(Array.from({length:35},(_,k)=>at(x,TAU*k/34)))
 }
 b.sheet(pts,blue,2,false,(u,v)=>{
 let q=cos(v*TAU),t=sin(u*PI)
 return color(q>.391?blue:q>0?teal:q>-.282?0x4eabb1:0x9fdcdc,.917+.169*t+.033*cos(u*79))
 })
 b.orb(19.323,-.109,0,.932,1.443,1.634,teal,9)
 for(let side of [-1,1]){
 let trail=(start,end,a,fun=k=>0)=>Array.from({length:32},(_,j)=>at(mix(start,end,j/31),(a+fun(j/31))*side,1.009))
 for(let n=0;n<5;n++)b.rope(trail(-11.14,18.464,2.022+n*.192,t=>.117*sin(PI*t*2)),.037,0x3b7b93,34,4,5.701)
 b.rope(trail(-16.68,13.681,.916,f=>.097*sin(f*3.5*PI)),.041,C.gold,34,4,6.447)
 b.rope(trail(-16.68,14.351,.974,f=>.096*sin(f*3.5*PI)),.022,C.gold,34,4,6.576)
 for(let k=0;k<16;k++){
 let x=k*1.594-14.839
 let a=at(x,side*(.642+.083*cos(k)),1.012)
 b.orb(...a,.073,.071,.067,paper,6,7.911)
 if(k%3===0)g.at(...a,1.763,cyan,.53)
 }
 for(let k=0;k<114;k++){
 let x=r(-15.94,10.922),u=r(.147,1.606)*side,f=r(.022,.083)
 let a=at(x,u,1.017)
 b.orb(...a,f,f,f,k%2?cyan:paper,5,6.43)
 }
 let v=at(13.27,1.367*side,1.008)
 b.orb(...v,.583,.584,.536,ink,12,6.111)
 b.orb(v[0]+.19,v[1]+.147,v[2]+.443*side,.194,.181,.154,paper,9,6.864)
 b.rope(trail(14.362,19.643,1.668,t=>.224*sin(t*PI)),.087,ink,18,6)
 b.orb(12.083,-.042,v[2]+.463*side,.729,.262,.171,0xfd979a,8,5.738)
 for(let j=0;j<4;j++){
 let a=1.319+.016*j,x=-12+j*3.592
 let list=Array.from({length:19},(_,q)=>{
 let t=q/18*PI*2
 return at(x+1.376*cos(t),side*(a+.177*sin(t)),1.043)
 })
 b.rope(list,.042,C.gold,20,4,6.347,true)
 let p=at(x,side*1.32,1.039)
 b.orb(...p,1.233,.529,.214,0x07305a,9,5.841)
 b.orb(p[0]-.191,p[1],p[2]+side*.193,.391,.374,.161,j%2?cyan:marigold,9,6.488)
 g.at(...p,1.813,j%2?cyan:marigold,.552)
 }
 }
 pack(root,false,false)
 let fins=[]
 for(let v of [-1,1]){
 let wing=makeGroup(root,5.727,-1.112,v*3.176)
 let grid=[]
 for(let j=0;j<=14;j++){
 let t=j/14,x=-9.791*t+.97*sin(t*PI),z=v*7.663*t,y=-1.18*sin(PI*t),span=2.831*pow(1-t,.711)+.064
 grid.push([[x-span,y,z],[x-.291*span,y+.176,z],[x+span,y,z]])
 }
 b.sheet(grid,blue,5.557);b.rope(grid.map(q=>q[0]),.076,cyan,19,5,6.135)
 b.rope(grid.map(q=>q[2]),.109,C.brass,19,4,6.23)
 for(let k=2;k<13;k++)b.orb(...grid[k][2],.119,.142,.147,cyan,6,6.558)
 pack(wing,false,false)
 fins.push({wing,v})
 }
 let tail=makeGroup(root,-14.742,0,0)
 b.orb(-2,.03,0,4.314,1.229,1.449,teal,13,2,[0,0,-.277])
 for(let s of [-1,1]){
 let points=[]
 for(let j=0;j<=10;j++){
 let t=j/10,x=-5.117-2.481*t,y=.901+1.69*t*t,z=t*s*5.83,f=2.412*(1-t)
 points.push([[x-f,y,z],[x+.15,y+.303,z],[x+f,y,z]])
 }
 b.sheet(points,0x176292,2)
 b.rope(points.map(q=>q[2]),.11,cyan,14,6,6.613)
 b.rope(points.map(q=>q[0]),.054,marigold,14,5,6.193)
 }
 pack(tail,false,false)
 return t=>{
 for(let {wing,v}of fins)wing.rotation.x=v*(.187+.265*sin(1.884*t))
 tail.rotation.z=.346*cos(t*2.164);tail.rotation.x=.456*sin(t*1.448)
 }
}
const marigold=0xffba45
export function skyPlane(b,c){
 b.facet([0,0,-1.524],[-1.266,.102,.971],[-.172,.056,.614],paper,6.394)
 b.facet([0,0,-1.524],[1.266,.102,.971],[.172,.056,.614],c,6.421)
 for(let s of [-1,1]){
 b.facet([0,0,-1.524],[s*.172,.058,.616],[0,-.55,1.12],s>0?c:marigold,6.22)
 b.rod([0,0,-1.524],[1.259*s,.102,.971],.02,C.gold,.022,4,7.1)
 }
}
function mailbox(ctx,root,i){
 let {b,g,pack}=building(ctx,root),base=makeGroup(root),c=twin[i],wings=[]
 b.orb(0,-.54,0,1.54,.498,.621,0xe8fcff,9,5.922)
 for(let a of [-1,1])b.orb(.754*a,-.443,.338,.577,.432,.391,0xc0e2fd,8,5.996)
 b.box(0,.414,0,1.381,1.716,.656,0xbe502c,.127,4)
 b.box(0,.529,.338,1.032,.411,.109,ink,.042)
 b.box(0,.272,.489,1.262,.077,.37,marigold,.026)
 for(let s of [-1,1])b.box(.393*s,1.352,0,1.031,.193,.893,c,.072,6.285,[0,0,-s*.496])
 b.ring(0,.432,-.668,1.791,.064,c,6.732,null,39)
 g.at(0,.617,-.676,3.742,c,.351)
 pack(base)
 for(let a of [-1,1]){
 let group=makeGroup(base,a*.741,.46,0)
 for(let j=0;j<3;j++)b.orb(a*.785,j*.362-.363,0,.64+j*.212,.182,.226,j%2?c:paper,7,6.196,[0,0,a*(.111+j*.278)])
 pack(group)
 wings.push({group,a})
 }
 let note=makeGroup(root)
 skyPlane(b,c);pack(note)
 let jet=makeGroup(root)
 for(let j=0;j<16;j++){
 let x=sin(j*3.881),z=cos(j*3.881)
 b.rod([.417*x,0,.416*z],[x*1.103,2.711+.88*sin(j),z*1.131],.076,j%2?0x97deff:cyan,.046,6,6.793)
 g.at(x,2.791+.871*cos(j),z,.721,cyan,.674)
 }
 pack(jet)
 let ring=focusRing(ctx,root,i,1.761)
 let tail=streamer(root,21,.064,c,paper)
 return (t,w,d)=>{
 let q=w.place.target(i),p=w.actors[i],r=d.players[i],m=d.mail[i]
 base.visible=ring.visible=!d.released[i];note.visible=!!m
 base.position.set(q.x,q.y,q.z)
 ring.position.set(q.x,onBack(q.x,w.t)+.243,0)
 ring.rotation.set(0,0,-q.x*.017)
 jet.visible=r.jet>.01;jet.position.set(p.x,onBack(p.x,w.t),0);jet.scale.y=ease(min(1,r.jet/.461))
 for(let {group,a} of wings)group.rotation.z=.342*a*sin(t*5.252)
 if(m){
 note.position.set(m.x,m.y,m.z)
 note.scale.setScalar(.766)
 note.rotation.set(.831,0,side(i)*sin(m.t*5.6)*.779)
 }
 tail(u=>[mix(p.x,m.x,u),mix(p.y+1.3,m.y,u)+.233*sin(t*11+6*u),mix(p.z,m.z,u),u],1,.3,m?.923:0)
 }
}
export function whaleArt(ctx,root,w){
 const r=rng(633531),d=w.place.d,unit=makeGroup(root),body=whaleBody(ctx,unit),post=[0,1].map(i=>mailbox(ctx,root,i))
 const {b,g,pack}=building(ctx,root)
 let clouds=[],fire=fireworks(ctx,root,6,1.433),count=0,plume=shower(root,{sx:83,sy:55,sz:63,n:1276,down:-.383,r:.071,round:true,tint:0xacd4ff})
 for(let j=0;j<5;j++){
 let o=cloudBed(ctx,root,r,true)
 o.position.set(r(-4,4),r(-2,5),-11-j*6.924)
 clouds.push(o)
 }
 let galaxy=makeGroup(root)
 for(let i=0;i<149;i++){
 let x=r(-66,66),y=r(11,44),z=r(-41,-15)
 b.orb(x,y,z,.073,.073,.073,paper,5,7.241)
 g.at(x,y,z,r(.68,2.91),i%2?paper:0x68ccef,.692)
 }
 pack(galaxy,true)
 let train=[]
 for(let k=0;k<24;k++){
 let o=makeGroup(root)
 lantern(b,g,0,0,0,r(.271,.704),true);pack(o,true)
 train.push(o)
 }
 return {span:25,light(ctx){ctx.overhead()},view:()=>({eye:[-1.864,24.713,44.761],look:[-1.11,16.739,0],fov:34.598}),
 animate(t,a){
 unit.position.y=altitude(w.t);body(t)
 for(let run of post)run(t,w,d)
 for(let [j,o]of train.entries()){
 let x=52-(t*(1.538+.234*(j%3))+j*76.117)%104
 o.position.set(x,12.447+8.637*sin(j*4.691)+.723*cos(t*2.164+j),-8-(j%5)*1.736)
 }
 for(let [j,o]of clouds.entries())o.position.x=sin(j*2.119+t*.183)*11
 galaxy.rotation.z=t*.00871;plume(t,0,16,-14)
 for(let q of d.burst)if(q.n*2+q.i>=0&&!q.seen){
 fire.burst(q.x,q.y,q.z,w.t,.927);q.seen=true
 }
 fire.animate(w.t)
 }}
}
