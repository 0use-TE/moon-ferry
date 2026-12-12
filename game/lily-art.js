import {colors as C,makeGroup,TAU,rng,rv,color} from './craft'
import {bank,board,building,dyes,twin,pad,lampLine,focusRing} from './scenery'
import {seal,lantern,flower,grass,hanging,rail,petal,movingBase} from './carving'
import {rocks,willow,pavilion,lotusField,roof} from './estuary'
import {clamp,ease,mix} from './world'
import {adjacent} from './lattice'
const {PI,sin,cos,min,max,abs}=Math
const {gold,slate,brass,bark,bronze}=C
const paint=[0xffb534,0x5cecdc]
function carve(ctx,root,set,next,R){
 let {o,cells,n}=set,{x,y,z,w,d}=o,{b,g,pack}=building(ctx,root)
 b.box(x,y-.601,z,w-.371,1.193,d-.264,0x20374a,.067,2)
 b.box(x,y-.562,z,w+.092,.184,d+.063,brass,.03,3)
 b.box(x,0,z,w-1.75,2*y-1.354,d-1.711,0x293648,.061,2)
 for(let a of [-1,1]){
 let X=x+a*(w*.5-.078),Z=z+a*(d*.5-.096)
 b.box(X,y-.151,z,.31,.354,d,0x64303a,.041)
 b.box(x,y-.157,Z,w,.35,.333,0x70303a,.042)
 b.box(X,y+.017,z,.063,.035,d,gold,0,3)
 b.box(x,y+.019,Z,w,.037,.057,gold,0,3)
 for(let k=-2;k<=2;k++){
 let V=z+k*2.673
 b.pillar(X+.084*a,y*.5-.12,V,.176,.166,y+.389,bark,8)
 b.pillar(X+.084*a,y+.114,V,.234,.233,.16,brass,8,3)
 if(k%2){
 lantern(b,g,X+.084*a,y+.431,V,.236,true)

 }
 }
 for(let s of [-1,1]){
 let U=X+a*.079,V=z+s*(d*.5-.048)
 b.pillar(U,y-.114,V,.458,.388,.862,slate,8,2)
 b.pillar(U,y+.334,V,.402,.391,.117,brass,8,3)
 lantern(b,g,U,y+.686,V,.292,true)
 }
 }
 if(next){
 for(let c of cells){
 let X=c.x,Z=c.z,base=c.stone?0x232738:(c.a+c.b)%2?0x285060:0x335668
 b.box(X,y-.136,Z,2.571,.283,2.563,base,.053,2)
 for(let a of [-1,1])for(let h of [-1,1]){
 let u=X+1.155*a,v=Z+1.155*h,edge=c.stone?0x704544:0xba975b
 b.box(u,y+.023,v-.17*h,.033,.018,.371,edge,0,3)
 b.box(u-.17*a,y+.024,v,.382,.02,.033,edge,0,3)
 b.box(u-.088*a,y+.03,v-.088*h,.094,.016,.094,edge,0,3,[0,.785,0])
 }
 if(c.stone){
 b.box(X,y+.034,Z,2.412,.139,2.389,0x0e1922,.063,2)
 b.box(X,y+.129,Z,2.314,.145,2.247,0x151c2b,.118,2)
 for(let s of [-1,1]){
 b.box(X,y+.214,Z,.104,.042,1.633,0xa9835e,0,3,[0,PI*.25*s,0])
 b.box(X+s*.966,y+.211,Z,.043,.026,1.973,0x523934,0,3)
 b.box(X,y+.211,Z+s*.971,1.946,.026,.052,0x594539,0,3)
 }
 }else if(c.goal>=0){
 let i=c.goal
 b.pillar(X,y+.048,Z,1.135,1.143,.051,dyes[i],36,4)
 seal(b,X,y+.094,Z,.892,twin[i],true,i)
 b.ring(X,y+.104,Z,1.075,.068,twin[i],7.843,undefined,44)
 for(let a of [-1,1])for(let s of [-1,1]){
 let u=X+a*.907,v=Z+s*.894
 b.box(u,y+.105,v,.239,.044,.233,twin[i],.013,7.432,[0,PI*.25,0])
 g.at(u,y+.104,v,1.595,twin[i],.535)
 }
 }else{
 b.ring(X,y+.019,Z,.116,.02,0x9b9378,3,undefined,10)
 b.box(X,y+.017,Z,.056,.043,.052,0x846d54,0,3)
 }
 }
 for(let i=0;i<2;i++){
 let v=next[i][n][1],X=v.x,Z=o.z-o.d*.5
 b.box(X,y-.156,Z-.143,2.35,.287,.235,dyes[i],.042,4)
 for(let a of [-1,1])b.box(X+.183*a,y+.024,Z,.473,.055,.116,twin[i],.018,6.947,[0,-a*.613,0])
 }
 }else{
 board(b,o)
 for(let i=0;i<2;i++){
 let s=i?1:-1,u=s*4.175
 pad(b,{x:u,y,z},i,1.741,true)
 hanging(b,g,u+2.614*s,y,z-2.872,s,1.611)
 }
 lampLine(b,g,[-10.4,y+5.741,z-5.879],[10.4,y+5.741,z-5.879],1.708,15,.248)
 }
 pack()
 for(let i=0;i<2;i++){
 let s=i?1:-1,X=s*11.713,Z=z-1.186
 rocks(b,X,Z,2.746,2.242,R)
 if(n%2===i)pavilion(b,g,X,1.621,Z,3.079,1.834,R,true)
 else willow(b,X,1.392,Z,5.72,-s,R)
 for(let k=0;k<5;k++){
 let a=Z-6+k*2.871
 lotusField(b,g,X+s*R(-1.56,2.621),a,1.497,R,6)
 }
 if(next){
 let q=next[i][n][1],v=next[i][n][2]
 for(let e of [q,v]){
 let x=e.x+3.46*s
 b.pillar(x,e.y*.481,e.z,.239,.182,e.y+1.257,C.crimson,8)
 b.pillar(x,e.y+.494,e.z,.233,.221,.098,brass,8,3)
 lantern(b,g,x,e.y+.932,e.z,.357,true)
 }
 }
 }
 pack(root,true)
}
function token(ctx,root,i){
 let {b,g,pack}=building(ctx,root),piece=makeGroup(root)
 const dark=i?0x03a6a3:0xec5e1b,c=paint[i]
 b.pillar(0,.03,0,.79,.948,.123,dyes[i],32,4)
 b.ring(0,.084,0,.921,.048,gold,3)
 for(let j=0;j<9;j++)petal(b,TAU*j/9,.02,.994,.252,.239,.083,dark,c,6.368,false,6)
 for(let j=0;j<7;j++)petal(b,TAU*j/7+.311,.049,.693,.241,.434,.074,dark,c,7.001,false,6)
 for(let j=0;j<5;j++)petal(b,TAU*j/5,.042,.407,.171,.465,.118,dark,0xffe9aa,6.649,false,5)
 b.orb(0,.361,0,.245,.185,.239,0xffdf99,8,7.378)
 g.at(0,.488,0,2.132,c,.508)
 pack(piece)
 return piece
}
function trace(ctx,root,i){
 let {b,g,pack}=building(ctx,root),piece=makeGroup(root)
 for(let a of [1,-1]){
 for(let j of [0,1]){
 let z=-.324+j*.43,X=.469*a
 b.rod([X,.07,z+.448],[0,.07,z],.094,paint[i],.102,5,7.811)
 g.at(X,.083,z+.448,1.264,paint[i],.641)
 }
 }
 pack(piece,false,false);return piece
}
function jet(ctx,parent,o){
 let {b,g,pack}=building(ctx,parent),r=makeGroup(parent,o.x,0,o.z),h=makeGroup(r),s=makeGroup(r)
 let tint=twin[o.rider]
 for(let j=0;j<9;j++){
 let a=TAU*j/9,X=cos(a),Z=sin(a),v=[]
 for(let i=0;i<=8;i++){
 let t=i/8,q=.943-.418*sin(t*PI)
 v.push([X*q,t,Z*q])
 }
 b.rope(v,.048,j%2?tint:0x51ddeb,13,4,6.621)
 b.orb(X,.109,Z,.097,.058,.094,0xa9ffff,5,6.4)
 }
 pack(h,false,false)
 for(let j=0;j<21;j++){
 let a=TAU*j/21,X=cos(a),Z=sin(a),R=1.634+.254*cos(j*15),height=.169+.771*(j*13%21)/21
 b.orb(X*R,height,Z*R,.061,.119,.056,tint,6,7.84)
 }
 b.ring(0,.043,0,2.291,.064,tint,7.624)
 pack(s,false,false)
 let base=movingBase(ctx,parent,o)
 return (t,a)=>{
 let Y=mix(o.py,o.y,a)
 r.visible=base.root.visible=o.scale>.001
 if(!r.visible)return
 r.scale.setScalar(o.scale)
 base.root.position.y=Y-(1-o.scale)*.73
 base.root.scale.setScalar(.187+.813*o.scale)
 h.scale.y=Y-.13;h.rotation.y=t*1.829
 let x=o.shine/.558
 s.scale.y=.5+4.252*sin(PI*x)
 s.rotation.y=-t*1.143;s.position.y=Y+.057
 }
}
export function lilyArt(ctx,root,w){
 let {d}=w.place,{b,g,pack}=building(ctx,root),R=rng(3105)
 let town=bank(ctx,root,13,{end:-126,margin:14.5,span:18.6,rows:13,near:false,bridge:-121.34})
 let sets=[],bases=[]
 for(let set of d.set){
 let block=makeGroup(root)
 bases.push(block)
 carve(ctx,block,set,set.n<d.set.length-1?d.fountains:null,R)
 if(set.n===d.set.length-1)continue
 for(let i=0;i<2;i++)for(let j=1;j<=2;j++)sets.push(jet(ctx,block,d.fountains[i][set.n][j]))
 }
 let feet=[0,1].map(i=>{
 let q=makeGroup(root)
 b.ring(0,.292,0,.634,.04,twin[i],7.612)
 b.ring(0,.296,0,.697,.011,gold,6.191)
 for(let a=0;a<4;a++)b.box(.761*cos(PI*a*.5),.296,.761*sin(PI*a*.5),.116,.043,.116,twin[i],.007,7.41,[0,PI*.25,0])
 pack(q,false,false)
 return q
 })
 let guide=[0,1].map(i=>({piece:token(ctx,root,i),marker:focusRing(ctx,root,i,.999),arrow:trace(ctx,root,i)}))
 function animate(t,a){
 town(t)
 for(let [j,o]of bases.entries())o.visible=j>=d.n-1&&j<=d.n+2
 for(let fn of sets)fn(t,a)
 let {o,cells,pos,goals}=d.pool
 for(let i=0;i<2;i++){
 let p=w.actors[i],foot=feet[i]
 foot.visible=!d.won
 foot.position.set(mix(p.px,p.x,a),o.y,mix(p.pz,p.z,a))
 foot.rotation.y=t*.531
 foot.scale.setScalar(w.solo&&i!==w.active?.717:1)
 let {piece,marker,arrow}=guide[i],c=cells[pos[i]],g=d.anim[i],m=d.over[i],clue=d.clue?.i===i?d.clue:null
 let l=g?ease(g.u):1
 piece.position.set(g?mix(g.src.x,c.x,l):c.x,o.y+.167+.046*sin(2.551*t+i)+.362*sin(PI*l),g?mix(g.src.z,c.z,l):c.z)
 piece.rotation.y=t*.276+l*TAU
 piece.scale.setScalar(c.q===goals[i]?.767:1)
 marker.visible=arrow.visible=false
 if(d.won){
 let j=d.at[i],target=w.place.jumpGoal(i)
 if(target){
 marker.visible=true;marker.rotation.y=t*.831
 marker.scale.setScalar(j?1.917:1.136)
 marker.position.set(j?target.x:d.fountains[i][d.n][1].x,j?target.y+.043:o.y+.053,j?target.z:o.z-5.272)
 }
 continue
 }
 if(clue){
 let q=cells[clue.from];marker.visible=true;marker.position.set(q.x,q.y+.111,q.z);marker.rotation.y=t*1.15
 marker.scale.setScalar(1.079)
 }
 let h=clue?.h??m?.h
 if(h!=null&&!g){
 let q=cells[adjacent(pos[i],h)]
 if(q&&q.q!==pos[1-i]&&!q.stone){
 let b=.526+.059*sin(t*5.1)
 arrow.position.set(mix(c.x,q.x,b),o.y+.271,mix(c.z,q.z,b));arrow.rotation.y=-h*PI*.5;arrow.visible=true
 }
 }
 }
 }
 return {animate,usesView:()=>!d.won,view:()=>{let o=d.pool.o;return {eye:[0,o.y+21.16,o.z+14.073],look:[0,o.y+.271,o.z+.88],fov:46.372}},span:19.415}
}
