import * as T from 'three'
import {Craft,Glows,makeGroup,put,TAU,rv,colors as C,rng,color,halo,shade} from './craft'
import {lantern,petal,seal,ember,pearl,jade,flower,planks,rail,hanging} from './carving'
import {mix,clamp,ease} from './world'
const {sin,cos,PI,max,min,hypot,abs,pow}=Math
const {bark,bronze,brass,gold,slate}=C
export function altar(ctx,root,o,i){
 let c=i?jade:ember
 let x=o.x+(i?1:-1)*(o.w*.5-.38),z=o.z-(o.d*.5-.594)
 let parent=makeGroup(root,x,o.y,z),b=new Craft(),h=new Glows()
 b.box(0,.064,0,.679,.144,.679,0x283b4a,.048,2,PI*.25)
 b.pillar(0,.181,0,.364,.317,.137,0x7e8674,8,2,PI/8)
 b.pillar(0,.28,0,.241,.204,.132,0xad6f34,8,3,PI/8)
 b.pillar(0,.516,0,.188,.123,.489,0x3b484f,8,2,PI/8)
 b.pillar(0,.779,0,.192,.225,.117,brass,8,3,PI/8)
 for(let j=0;j<7;j++){
 let a=j*TAU/7
 b.rod([cos(a)*.174,.341,sin(a)*.174],[cos(a)*.125,.721,sin(a)*.125],.015,0xbf8845,.013,4,3)
 petal(b,a,0,.429,.151,.272,.756,0x67442e,0xf3ae42,3,false,5)
 }
 b.pillar(0,.869,0,.273,.385,.125,0x6f3a28,12,3)
 b.ring(0,.935,0,.343,.036,gold,3,undefined,16)
 b.pillar(0,.937,0,.342,.342,.02,0x291b26,16,2)
 b.ring(0,.281,0,.222,.029,c,6.45,undefined,16)
 b.ring(0,.668,0,.155,.023,c,6.35,undefined,16)
 b.flush(parent,ctx.mat)
 let idle=makeGroup(parent,0,1.185,0),flame=makeGroup(parent,0,.951,0)
 let gem=new Craft()
 gem.orb(0,0,0,.12,.192,.12,i?0x38b699:0xf0761a,4,6.07)
 gem.ring(0,0,0,.239,.017,brass,3,null,22)
 gem.flush(idle,ctx.mat)
 let haze=halo(parent,ctx.soft,0,1.26,0,1.836,c,.457)
 if(i)flower(b,1.27)
 else {
 for(let j=0;j<5;j++){
 let a=j*TAU/5
 b.orb(cos(a)*.085,.192,sin(a)*.086,.116,.234,.116,0xff620f,9,7.83,[.37,a,.27,'YXZ'])
 }
 b.orb(.021,.348,.026,.149,.396,.151,0xffb136,11,8.11,[.097,0,-.143])
 }
 b.flush(flame,ctx.mat)
 let base=makeGroup(root,o.x,o.y+.027,o.z)
 seal(b,0,0,0,min(o.w,o.d)*.295,c,true,i)
 b.flush(base,ctx.mat)
 const local=halo(parent,ctx.soft,0,.934,0,1.37,c,.533)
 return (t,w)=>{
 let on=i?w.tide:w.ember
 flame.visible=on;idle.visible=!on;base.visible=on
 idle.rotation.y=t*1.612;idle.position.y=1.304+.103*sin(t*2.877)
 flame.rotation.y=t*(i?.32:2.43);flame.scale.y=1+.118*sin(t*11.87)+.062*sin(t*14.43)
 haze.scale.setScalar(on?2.627+.25*sin(t*6):1.52)
 local.material.opacity=on?.84:.285
 }
}
export function ferry(ctx,parent,o){
 let root=makeGroup(parent,o.x,o.y,o.z),body=makeGroup(root)
 let b=new Craft(),h=new Glows()
 let {w,d}=o
 let side=w*.5+.22,length=d*.5+.343
 // Irregular folded mulberry paper hull around an inset timber deck.
 let tones=[0xfdd191,0xe9a555,0xfbbb65,0xffdf96,0xffbb54]
 for(let s of [-1,1]){
 let X=side*s
 let pts=[[-.94,.285,.67],[-.55,.12,1.],[-.11,.53,1.037],[.15,.316,1.043],[.62,.193,1.],[1.,.325,.63]]
 for(let i=0;i<5;i++){
 let A=pts[i],B=pts[i+1]
 let a=[A[2]*X,A[1],A[0]*length],b1=[B[2]*X,B[1],B[0]*length]
 let u=[A[2]*X*.566,-1.382,A[0]*length*.842],v=[B[2]*X*.566,-1.382,B[0]*length*.842]
 b.facet(a,b1,u,tones[i],5);b.facet(u,b1,v,tones[(i+3)%5],5)
 b.rod(a,b1,.027,0xffdf84,.027,5,7.21)
 b.rod(u,b1,.014,0xffe59a,.014,4,6.13)
 }
 let A=[0,1.261,-length*1.276],B=[0,.762,length*1.253]
 for(let dir of [-1,1]){
 let e=dir<0?A:B,f=dir<0?pts[0]:pts[5]
 let pt=[f[2]*X,f[1],f[0]*length],low=[f[2]*X*.566,-1.382,f[0]*length*.842]
 b.facet(e,pt,low,0xf5ae55,5)
 b.facet([0,-1.38,length*dir*.774],e,low,0xffcf7f,6.08)
 b.rod(e,pt,.029,0xffe9ac,.031,5,6.53)
 b.rod(e,low,.026,brass,.024,5,5)
 }
 for(let i=0;i<3;i++){
 let z=(i-1)*3.691
 b.rod([X,.235,z],[s*.69,-1.231,z*.971],.035,0xffcf68,.083,6,5)
 }
 b.box(s*(side-.213),-.184,0,.194,.366,d*.796,bark,.027)
 rail(b,[s*(side-.395),-4.017],[s*(side-.395),4.017],0,.74,4)
 }
 b.box(0,-.712,0,w*.84,1.082,d*.821,0x412725,.08,1)
 planks(b,0,0,0,w-.133,d-.163,44,false,true)
 b.box(0,-.005,0,.927,.031,d-.283,0x7e3024,0,4)
 for(let s of [-1,1]){
 b.box(.374*s,.015,0,.028,.018,d-.283,brass,0,3)
 let c=s<0?ember:jade
 let r=1.247,z=s*3.497
 b.pillar(0,.021,z,r,r,.027,s===1?0x145766:0x8b2c12,32,4)
 b.ring(0,.049,z,r,.027,brass)
 seal(b,0,.05,z,r*.87,c,true,s>0?1:0)
 for(let a of [-1,1]){
 b.box(a*2.053,.032,z,.292,.04,2.652,s<0?0x9c321d:0x1c746b,.009,4)
 b.box(a*2.043,.054,z,.035,.023,2.52,c,.006,6.52)
 }
 hanging(b,h,2.656*s,0,s*2.008,s,.802,true)
 h.at(0,-.573,z,4.92,c,.41)
 }
 seal(b,0,.037,0,.936,0xffdc91,false,2)
 b.flush(body,ctx.mat)
 h.flush(body)
 return {root,body}
}
function arch(ctx,root,i,light){
 let group=makeGroup(root,0,0,light.z),b=new Craft(),g=new Glows(),odd=(i%2)
 let span=5.503,Y=9.521,beam=makeGroup(group),roof=new Craft(),glows=new Glows()
 for(let sign of [-1,1]){
 let X=sign*span
 b.pillar(X,.68,0,.887,.789,1.764,0x33475c,8,2)
 b.pillar(X,1.64,0,.887,.741,.206,brass,8,3)
 b.pillar(X,5.611,0,.386,.316,8.84,0xa72d12,12)
 for(let h of [2.017,2.444,7.56,8.941,9.889]){
 b.pillar(X,h,0,.466,.441,.164,brass,12,3)
 b.pillar(X,h+.125,0,.411,.401,.067,0x57231a,12,1)
 }
 roof.rod([X,7.757,0],[X-sign*1.54,9.261,0],.119,0x792719,.228,8)
 for(let j=0;j<3;j++){
 let x=X-sign*(.641+.704*j),y=7.241+j*.638
 roof.rod([x,9.49,0],[x,y,0],.023,0x8f2421,.027,6)
 lantern(roof,glows,x,y,0,.383-.056*j,true)
 }
 hanging(b,g,X,1.56,0,sign,.822)
 }
 roof.box(0,Y-.86,0,13.42,.281,.393,0x8f3012,.06)
 roof.box(0,Y-.658,0,13.53,.11,.402,brass,.03,3)
 let profile=[]
 for(let j=0;j<=16;j++){
 let t=j/8-1,H=Y+Math.pow(abs(t),4)*.869
 profile.push([t*7.518,H,0])
 }
 for(let [dy,r,c] of [[.328,.365,0x263745],[.05,.236,0x91361b],[-.146,.124,brass]])roof.rope(profile.map(([x,y,z])=>[x,y+dy,z]),r,c,18,6)
 b.flush(group,ctx.mat);g.flush(group);roof.flush(beam,ctx.mat);glows.flush(beam)
 let pendant=makeGroup(group,0,light.y,0)
 let empty=makeGroup(pendant),lit=makeGroup(pendant),h=new Glows()
 lantern(b,h,0,0,0,.828,true,true);b.flush(lit,ctx.mat);h.flush(lit)
 lantern(b,null,0,0,0,.828,false,true);b.flush(empty,ctx.mat)
 let ring=makeGroup(pendant)
 b.ring(0,0,0,1.16,.047,0xffcd52,6.93,null,48)
 for(let k=0;k<12;k++){
 let a=TAU*k/12
 b.box(1.16*cos(a),1.16*sin(a),.003,.114,.115,.116,gold,0,6.781,[0,0,a+.7854])
 }
 b.flush(ring,ctx.mat)
 let anchor=new Craft()
 anchor.rod([0,0,0],[0,1,0],.033,0x733421,.033,5)
 let cord=anchor.flush(group,ctx.mat)
 let smog=halo(pendant,ctx.soft,0,0,.43,4.752,0xff951a,.327)
 return (t,w)=>{
 group.position.z=light.z
 group.visible=light.z<15.8
 beam.position.y=light.lit?ease(light.t/1.61)*13:0
 beam.visible=beam.position.y<12.91
 let y=light.lit?light.y+min(14,light.t*light.t*1.681):light.y+.047*sin(t*2.58)
 pendant.position.y=y
 pendant.rotation.z=.048*sin(t*1.63+i)
 cord.visible=!light.lit
 cord.position.y=y+.86;cord.scale.y=max(.01,Y-cord.position.y)
 empty.visible=!light.lit;lit.visible=light.lit;ring.visible=w.gate===i
 ring.rotation.z=t*.536
 smog.material.opacity=light.lit?.235:w.gate===i?.31+.46*w.progress:.06
 }
}
export function boatLights(ctx,parent,w){
 let lamps=w.lights.map((l,i)=>arch(ctx,parent,i,l))
 let light=ctx.cargo
 return t=>{
 lamps.forEach(a=>a(t,w))
 let b=w.lights[w.gate];light.intensity=0
 if(b){light.position.set(b.x,b.y,b.z+.72);light.intensity=.17+w.progress*3.44}
 }
}
