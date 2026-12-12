import {waterGears} from './gear-art'
import {makeGroup,put,rv,colors as C,color,TAU,rng} from './craft'
import {lantern,seal,hanging,rail,grass,jade,ember,planks} from './carving'
import {building,bank,board,pad,twin,dyes,focusRing,lampLine} from './scenery'
import {roof,lotusField,pavilion,rocks,pine} from './estuary'
import {ease,clamp,mix} from './world'
const {PI,sin,cos,max,min}=Math
const axle=[0,PI/2,0]
const {brass,gold,bark}=C
function makeWheel(w,ctx,root,o){
 let i=o.rider,side=i?1:-1,x=side*8.363,y=2.39,z=o.center,s=3.226,c=twin[i]
 let {b,g,pack}=building(ctx,root)
 let shaft=makeGroup(root,x,y,z),turbine=makeGroup(shaft)
 for(let dx of [-.581,.581]){
 for(let [r,w,m]of [[s,.204,0x6e351e],[s-.31,.082,0xb16431],[.85,.125,0x8b3414]])b.ring(dx,0,0,r,w,m,1,axle,42)
 b.ring(dx+side*.21,0,0,s,.035,brass,3,axle,47)
 b.ring(dx-side*.21,0,0,s,.036,gold,3,axle,47)
 }
 for(let k=0;k<12;k++){
 let a=TAU*k/12,h=s*sin(a),v=s*cos(a)
 for(let q of [-1,1]){
 b.rod([q*.48,0,0],[q*.566,h*1.056,v*1.056],.114,0x9b481c,.188,6)
 b.rod([q*.48,h*.485,v*.485],[q*.54,Math.sin(a+.524)*s*.927,Math.cos(a+.524)*s*.927],.055,0xba7336,.083,6)
 b.orb(q*.754,h,v,.116,.136,.136,brass,7,3)
 }
 b.box(0,h*1.052,v*1.052,1.522,.138,.827,0x693220,.027,1,[-a,0,0])
 b.box(0,h*1.135,v*1.135,1.55,.069,.066,brass,.011,3,[-a,0,0])
 if(k%3===0)b.box(0,h*1.048,v*1.048,1.334,.173,.177,c,.01,6.17,[-a,0,0])
 }
 b.rod([-1.199,0,0],[1.199,0,0],.514,bark,.514,12)
 b.ring(-side*1.119,0,0,.52,.081,brass,3,axle)
 b.ring(-side*1.217,0,0,.305,.038,c,7.706,axle)
 b.rod([-side*.722,0,s],[-side*3.88,0,s],.124,brass,.119,9,3)
 pack(turbine)
 // Timber frame and broad eaves behind the moving buckets.
 for(let a of [-1,1]){
 b.pillar(side*1.691,.034,a*2.876,.224,.166,6.901,0x6d3923,8)
 b.rod([side*1.638,-2.31,a*3.241],[side*1.638,.51,0],.246,0x77341e,.183,7)
 b.box(side*1.754,3.688,a*2.876,1.53,.15,.291,0x913f17,.016)
 b.rod([side*1.93,.302,-3.526],[side*1.93,.302,3.526],.164,0x723422,.164,6)
 lantern(b,g,side*1.233,2.795,a*3.488,.417,true)
 }
 roof(b,side*1.512,3.725,0,3.947,9.35,1.795,false,true)
 pack(shaft)
 let basket=makeGroup(root,o.x,o.y,o.z),h=o.w*.5-.094,D=o.d*.5-.122
 board(b,{...o,x:0,y:0,z:0},0x8c4c2c)
 for(let a of [-1,1]){
 rail(b,[h*a,-D],[h*a,D],0,.634,2)
 b.box(h*a,-.283,0,.182,.151,o.d+.03,c,0,6.825)
 b.box(0,-.264,D*a,o.w,.126,.089,c,0,6.241)
 }
 b.pillar(0,-.566,0,.78,1.4,.239,C.bark,14)
 seal(b,0,.042,0,1.16,c,true,i)
 pack(basket)
 let bell=makeGroup(root,o.x,y+s+2.982,z)
 b.pillar(0,.215,0,.423,.256,.637,0xbd7225,16,3)
 b.pillar(0,-.13,0,.51,.419,.161,gold,16,3)
 b.ring(0,.011,0,.422,.039,C.bark)
 b.ring(0,.59,0,.122,.048,C.brass,3,null)
 b.orb(0,-.22,0,.114,.136,.114,c,8,8.321)
 b.ring(0,.023,0,.852,.031,c,7.39,null,36)
 g.at(0,.063,0,2.08,c,.588)
 pack(bell)
 return (t,a,d)=>{
 let active=d.phase===o.ordinal
 turbine.rotation.x=active?-PI*o.f:-t*(.253+.041*i)+o.row*1.624
 basket.visible=active
 if(active){basket.position.z=mix(o.pz,o.z,a);basket.position.y=mix(o.py,o.y,a)}
 bell.visible=active&&(!d.hit||d.bellTime<.608)
 if(bell.visible){
 bell.rotation.z=.124*sin(3.512*t)+.374*sin(t*16)*(d.hit?1:0)
 bell.scale.setScalar(d.hit?1-ease(d.bellTime/.61):1)
 }
 }
}
export function millArt(ctx,root,w){
 let d=w.place.d,bat=building(ctx,root),{b,g,pack}=bat
 let bg=bank(ctx,root,5,{span:20.98,margin:14.539,end:-44.879,rows:7,bridge:-40.5}),R=rng(4324)
 let anim=d.baskets.map(o=>makeWheel(w,ctx,root,o))
 for(let j=0;j<d.banks.length;j++){
 let o=d.banks[j]
 board(b,o,j%2?0x9b6139:0xa55d34)
 for(let i=0;i<2;i++){
 let a=i?1:-1,x=a*7.3
 pad(b,d.buttons[j][i],i,1.346)
 hanging(b,g,x,o.y,o.z-1.916,a,.929)
 for(let u of [-1,1]){
 b.pillar(x,.82,o.z+u*2.3,.279,.274,2.264,bark,8)
 b.pillar(x,1.798,o.z+u*2.3,.289,.289,.21,brass,8,3)
 }
 for(let k=0;k<4;k++){
 let X=a*(k+1)*.717,Z=o.z+.351
 b.facet([X,o.y+.044,Z],[X-.271*a,o.y+.04,Z+.254],[X-.271*a,o.y+.041,Z-.254],C.gold,4)
 }
 lotusField(b,g,a*2.14,o.z-5.1,1.671,R,11)
 for(let h=0;h<3;h++){
 let X=a*(11.625+h*.61),Y=.174+h*.041,Z=o.z-h*.694
 rocks(b,X,Z,1.741,1.551,R,h===1)
 }
 if(j%2===i)pavilion(b,g,a*11.867,1.612,o.z,3.11,2,R,true)
 else pine(b,a*11.827,1.236,o.z,5.741,a,R,true,true)
 }
 if(j===d.banks.length-1)lampLine(b,g,[-8.136,8.23,o.z-3.19],[8.136,8.23,o.z-3.19],1.547,10,.234)
 pack()
 }
 let marks=[focusRing(ctx,root,0,1.54),focusRing(ctx,root,1,1.54)]
 let gears=waterGears(ctx,root,w)
 return {span:18,view:gears.view,usesView:()=>d.cogs.on,shot:f=>({eye:[-7.99+8.21*f,9.315+2.085*f,25.97-7.51*f],look:[-.351,3.56,8.214-f*7.942],fov:61.8}),
 animate(t,a){
 bg(t);gears.draw(t)
 anim.forEach(fn=>fn(t,a,d))
 for(let i=0;i<2;i++){
 let mark=marks[i],o=d.started?d.brake:d.lever
 mark.visible=!d.cogs.on&&d.phase<d.baskets.length&&o.i===i&&!d.unlocked&&(d.started||!d.ready)
 if(mark.visible){mark.position.set(o.x,o.y+.081,o.z);mark.rotation.y=t*.771}
 }
 }}
}
