import {lampH,lead} from './swing'
import {makeGroup,colors as C,rng,TAU,rv,halo} from './craft'
import {lantern,flower,hanging,grass,seal,rail} from './carving'
import {roof,lotusField,rocks,willow,pavilion} from './estuary'
import {building,twin,dyes,board,bank,focusRing,lampLine} from './scenery'
import {agate} from './inscription'
import {mix,ease,clamp} from './world'
const {sin,cos,PI,max,abs,min}=Math
const {gold,brass,bark,bronze,slate}=C
function harness(ctx,root,r,i){
 let {b,g,pack}=building(ctx,root),L=r.length,shade=twin[i]
 let hinge=makeGroup(root,r.x,r.pivot,r.center),low=makeGroup(hinge,0,-L),stay=makeGroup(low)
 // Two strands flanking the rider. A shorter horizontal rail remains upright.
 for(let a of [-1,1]){
 let x=.696*a
 b.rod([x,0,0],[x,-L,0],.038,0x7b452b,.046,7)
 b.rod([x,.031,.026],[x,-L,.026],.011,C.gold,.018,4,4)
 b.ring(x,.018,0,.227,.066,brass,3,[0,PI/2,0],18)
 for(let j=0;j<8;j++){
 let h=-L+j*.141
 b.pillar(x,h,0,.069,.069,.071,j%2?gold:0x9b3417,7,j%2?3:4)
 }
 b.rod([x,-L+2.086,0],[x,-L+2.646,0],.061,dyes[i],.061,7,4)
 b.ring(x,-L+1.949,0,.137,.027,brass,3,null,18)
 }
 pack(hinge)
 b.rod([-.818,0,0],[.818,0,0],.048,0x973219,.048,10)
 for(let side of [-1,1]){
 b.orb(.812*side,0,0,.089,.111,.101,brass,9,3)
 for(let j=0;j<5;j++)b.rod([(.251+j*.055)*side,0,0],[(.28+j*.055)*side,0,0],.056,gold,.057,8,3)
 b.pillar(side*.765,-.269,0,.063,.034,.451,dyes[i],5,4)
 b.orb(side*.765,-.098,0,.082,.082,.083,gold,7,3)
 }
 pack(stay)
 let lamps=makeGroup(low,0,1.944,0)
 let s=r.study?.286:r.n===1?.525:r.n===2?.482:.452,len=r.study?2.326:r.n===1?1.755:r.n===2?2.516:3.859
 b.rod([-len/2,.024,0],[len/2,.024,0],.058,C.bark,.059,8)
 for(let j=0;j<r.n;j++){
 let x=(j-(r.n-1)*.5)*(r.study?1.981:1.234),h=r.study?-.168:j===1&&r.n===3?.193:0
 b.rod([x,.024,0],[x,-.307-h,0],.023,brass,.023,6,3)
 lantern(b,g,x,-.753-h,0,s,true,!!r.study)
 }
 for(let a of [-1,1]){
 b.orb(a*len/2,.018,0,.087,.096,.084,brass,7,3)
 b.pillar(a*len*.466,-.291,0,.044,.026,.511,C.crimson,6,4)
 }
 pack(lamps)
 let shine=makeGroup(low)
 for(let a of [-1,1]){
 b.rod([a*.696,0,.027],[a*.696,L-.03,.027],.025,shade,.022,5,7.137)
 b.ring(a*.696,.011,0,.108,.034,shade,7.771,null,16)
 g.at(a*.696,.011,0,.98,shade,.58)
 }
 b.rod([-.682,.005,.025],[.682,.005,.025],.045,shade,.045,7,7.278)
 pack(shine,false,false)
 return (t,a,d)=>{
 let moving=r.j===d.n,h=moving&&d.tether[i]
 let theta=mix(r.previous,r.theta,a)
 hinge.rotation.x=theta
 shine.visible=moving&&r.scale>.005
 if(shine.visible)shine.scale.y=.086+ease(r.scale)*.914
 stay.rotation.x=-theta
 lamps.rotation.x=-theta*.938+.071*sin(t*2.76+r.j)
 lamps.position.y=1.941+.382*(h?ease(h.age/.352):r.risen||0)
 }
}
function lintel(b,g,z,h,j){
 for(let s of [-1,1]){
 let x=s*11.417
 b.pillar(x,h/2-.123,z,.351,.266,h+.891,0x982d1c,12)
 for(let a of [.241,h*.45,h-.562,h+.178])b.pillar(x,a,z,.414,.397,.178,brass,11,3)
 b.pillar(x,.651,z,.936,.67,1.674,slate,8,2)
 b.rod([x,h-2.112,z],[x-2.65*s,h+.293,z],.163,0x873618,.198,7)
 b.box(x,h+.674,z,2.674,.202,1.446,0xb7491a,.047)
 for(let a of [-1,1]){
 b.pillar(x,.673,z+a*1.259,.237,.214,1.701,bark,8)
 b.rod([x,1.12,z+a*1.248],[x,3.241,z],.158,bark,.094,9)
 }
 b.box(x-s*.946,h-1.745,z,.858,3.417,.086,dyes[j%2],.016,4)
 b.box(x-s*.946,h-2.024,z+.067,.321,.321,.072,C.gold,.012,3,[0,0,.785])
 }
 b.rod([-11.595,h,z],[11.595,h,z],.186,bronze,.191,10)
 b.box(0,h+.349,z,25.159,.453,.662,0x8f2f17,.064)
 b.box(0,h+.579,z+.072,25.35,.082,.649,brass,.017,3)
 b.box(0,h+.688,z,25.638,.123,.938,slate,.008,2)
 roof(b,0,h+.709,z,26.298,2.781,1.053,false,false)
 for(let u of [-.99,.99]){
 b.pillar(u,h*.5-.14,z,.159,.128,h+.54,C.crimson,8)
 b.pillar(u,.38,z,.466,.317,1.831,slate,8)
 }
 b.box(0,h-1.242,z,1.971,.248,.352,brass,.031,3)
 for(let v of [-1,1])b.box(v*.87,h*.6,z,.132,h*.54,.235,C.gold,.023,3)
 lantern(b,g,0,h-2.485,z,.685,true)
}
export function swingArt(ctx,root,w){
 let {d,get,ready}=w.place,{b,g,pack}=building(ctx,root)
 let town=bank(ctx,root,12,{end:-129,margin:15.651,span:20.879,rows:13,near:false,bridge:-119.41})
 let R=rng(98324),rows=[]
 for(let j=0;j<=d.N;j++){
 let base=makeGroup(root),anim=[],row=d.rows[j]
 let Z=row[0].o.z
 for(let cell of row){
 let {o,i,pads,r}=cell,x=o.x,z=o.z,y=o.y,side=i?1:-1
 board(b,o,j%2?0xa35837:0x824438)
 for(let a of [-1,1]){
 let X=x+a*(o.w*.5-.231)
 for(let k of [-1,1]){
 let Z=z+k*2.287
 b.pillar(X,y/2-.164,Z,.227,.194,y+.454,bark,8)
 for(let hh of [.66,y-.528])b.pillar(X,hh,Z,.236,.238,.126,brass,8,3)
 b.rod([X,y-.549,Z],[X-.842*a,y-1.51,Z],.132,bark,.109,7)
 }
 rail(b,[X,z-2.195],[X,z+2.241],y,.787,2)
 }
 if(j===d.N)hanging(b,g,x+side*3.909,y,z-2.282,side,1.238)
 if(r){
 for(let m of pads){
 agate(b,m.x,y,m.z,i,1.186)
 for(let u=0;u<m.num;u++){
 let X=m.x+(u-(m.num-1)*.5)*.523
 b.pillar(X,y+.063,m.z,.177,.177,.032,twin[i],14,7.124)
 g.at(X,y+.079,m.z,.748,twin[i],.44)
 }
 }
 b.box(r.x,y+.035,z-2.094,1.419,.073,.877,dyes[i],.025,4)
 for(let u of [-.104,.19])for(let a of [-1,1]){
 b.rod([r.x+.341*a,y+.089,z-2.02+u],[r.x,y+.089,z-2.262+u],.044,gold,.044,5,5.916)
 }
 b.box(x,y-.369,z+o.d*.5,o.w,.094,.062,twin[i],.019,6.148)
 }else seal(b,x,y+.049,z,2.044,twin[i],true,i)
 if(i===1&&r)lintel(b,g,r.center,r.pivot,j)
 lotusField(b,g,x*.353,z+4.471,1.548,R,8)
 pack(base)
 if(r)anim.push(harness(ctx,base,r,i))
 let X=side*16.218
 rocks(b,X,z,2.48,2.6,R)
 if((j+i)%3)willow(b,X,1.352,z,4.987,-side,R)
 else pavilion(b,g,X,1.424,z,3.173,2.713,R,true)
 pack(base,true)
 }
 rows.push({base,anim,j})
 }
 let tracks=[0,1].map(i=>({
 ring:focusRing(ctx,root,i,1.304),launch:focusRing(ctx,root,i,.947),landing:focusRing(ctx,root,i,2.053)
 }))
 function animate(t,a){
 town(t)
 for(let {base,anim,j}of rows){
 base.visible=j>=d.n-2&&j<=d.n+4
 if(base.visible)for(let fn of anim)fn(t,a,d)
 }
 for(let i=0;i<2;i++){
 let {r,pads}=get(d.n,i),s=d.tether[i],{ring,launch,landing}=tracks[i]
 if(!r||d.at[i]!==d.n){ring.visible=launch.visible=landing.visible=false;continue}
 let m=d.hint.on||d.raised[i]||d.n<2?r.answer:d.near[i]
 ring.visible=!!m&&!ready()
 if(m){ring.position.set(m.x,m.y+.017,m.z);ring.rotation.y=t*.577}
 launch.visible=ready()&&!s
 if(launch.visible){let q=r.launch;launch.position.set(q.x,q.y+.054,q.z-.438);launch.rotation.y=-t*1.154}
 landing.visible=!!s&&(s.window||s.released)
 if(landing.visible){
 let o=get(d.n+1,i).o
 landing.position.set(r.x,o.y+.045,o.z);landing.scale.setScalar(.793+.083*cos(t*6));landing.rotation.y=t*2
 }
 }
 }
 return {animate,span:18.692}
}
// The model pack uses the very same harness in local character units.
export function ropeStudy(ctx,root,i){
 let length=7.46,unit=1/1.138
 let mount=makeGroup(root,0,lampH*unit,lead*unit,unit)
 mount.rotation.y=PI
 let r={j:0,n:2,study:true,x:0,pivot:length,center:0,length,theta:0,previous:0,scale:1}
 let hold={age:2},d={n:0,tether:[hold,hold]}
 let harnessPose=harness(ctx,mount,r,i)
 let rig=[mount]
 mount.traverse(o=>{if(o.isGroup&&o!==mount)rig.push(o)})
 function pose(p,t,locked=false){
 r.previous=r.theta=p.swing
 mount.position.set(0,lampH*unit-(locked?p.bob:0),lead*unit-(locked?p.ropeZ:0))
 harnessPose(t,1,d)
 }
 return {mount,rig,pose}
}
