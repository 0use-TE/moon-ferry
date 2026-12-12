import * as T from 'three'
import {makeGroup,put,rv,colors as C,color,TAU,rng,halo,studioMat} from './craft'
import {building} from './scenery'
import {ease,mix,clamp} from './world'
const {sin,cos,PI,abs,pow,sqrt,sign,min,max,exp,hypot}=Math
const ivory=0xffe8bb,scarlet=0xc91f12,saffron=0xff761e,honey=0xffbe3e,vermillion=0xf44d18,wine=0x821b21
// Cross sections measured from the wrist of the tail to the nose.
const shape=[[-5.35,.426,.513,.387],[-4.62,.213,.539,.426],[-3.695,.128,.785,.579],[-2.814,.04,1.156,.797],[-2.12,.025,1.528,.981],[-1.219,.012,1.85,1.193],[0,0,2.139,1.391],[1.42,.046,2.228,1.495],[2.373,.051,2.067,1.472],[3.108,.07,1.798,1.377],[3.837,.09,1.393,1.172],[4.456,.018,.952,.819],[4.813,-.067,.51,.537],[4.989,-.091,.097,.106]]
const spine=new T.CatmullRomCurve3(shape.map(v=>rv(v[0],v[1],v[2])))
const thickness=new T.CatmullRomCurve3(shape.map(v=>rv(v[0],v[1],v[3])))
const sections=Array.from({length:401},(_,j)=>{
 let p=spine.getPoint(j/400),v=thickness.getPoint(j/400)
 return [p.x,p.y,p.z,v.z]
})
function profile(x){
 let l=0,r=400
 while(r>l+1){let mid=(l+r)>>1;if(sections[mid][0]>x)r=mid;else l=mid}
 let a=sections[l],b=sections[r],u=clamp((x-a[0])/(b[0]-a[0]))
 return [mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)]
}
function on(x,a,extra=0){
 let [y,h,d]=profile(x)
 return [x,y+sin(a)*(h+extra),cos(a)*(d+extra)]
}
function dye(x,a){
 let u=abs(cos(a)),v=sin(a)
 let hue=color(0xff6727)
 let marble=.488+.388*sin(x*1.878+u*3.732+sin(a*4.721))+.223*sin(4.172*x+2.812*v)
 if(x>2.476)marble=.37+.55*sin(1.983*x+v*3.511)
 let white=max(ease((marble-.492)*5.141),ease((-v-.412)*2.911))
 let top=clamp(.59+.56*v)
 hue.lerp(color(0xe23311),top*.639).lerp(color(ivory),white)
 if(x>2.816&&v>.723)hue.lerp(color(0xcb1b14),ease((v-.72)*8.1))
 return hue
}
function flesh(b,g){
 let grid=[]
 for(let k=0;k<=92;k++){
 let x=mix(-5.35,4.986,k/92)
 grid.push(Array.from({length:49},(_,j)=>on(x,TAU*j/48)))
 }
 b.sheet(grid,vermillion,5.994,true,(u,v)=>dye(mix(-5.35,4.986,u),v*TAU))
 // Narrow cane ribs under the silk. Each scale sits on the actual curved skin.
 for(let k=0;k<18;k++){
 let x=-5.136+k*.544
 let path=Array.from({length:35},(_,j)=>on(x,j/35*TAU,.016))
 b.rope(path,k%3===0?.032:.014,k%3===0?0xed8e32:0x9c4027,35,4,k%3===0?5.674:4,true)
 }
 for(let a of [-.921,.38,1.078,1.572,2.23,2.761,4.062,4.71]){
 let nodes=Array.from({length:26},(_,i)=>on(mix(-5.331,4.854,i/25),a,.021))
 b.rope(nodes,.024,0xe9a43a,31,4,5.427)
 }
 for(let side of [-1,1]){
 let flip=a=>side===1?a:PI-a
 for(let row=-3;row<=4;row++){
 let v=.291*row-.081
 for(let k=0;k<12;k++){
 let x=2.739-k*.581-(row%2===0?.298:0)
 if(x< -4.18||x>2.462)continue
 let left=.54-abs(v)*.11,angle=j=>v+.159*sin(j*PI-PI*.5)
 let edge=Array.from({length:8},(_,q)=>on(x-sin(q/7*PI)*left,flip(angle(q/7)),.055))
 let tip=on(x+.098,flip(v),.044)
 let tone=dye(x,flip(v))
 let path=[]
 for(let j=0;j<=7;j++){
 let Q=edge[j]
 path.push([Q,on(x+.172,flip(angle(j/7)),.038)])
 }
 b.sheet(path,tone,5.887,side===-1)
 b.rope(edge,.016,k%2?0xffba49:0xffca5e,8,4,5.974)
 if((row+k)%3===0)b.orb(...on(x-left*.601,flip(v),.094),.053,.045,.038,0xffde87,5,6.062)
 }
 }
 let cheek=[]
 for(let j=0;j<15;j++){
 let u=j/14
 cheek.push(on(2.481-.361*sin(u*PI),flip(mix(-1.057,.952,u)),.083))
 }
 b.rope(cheek,.091,wine,19,7,4)
 b.rope(cheek.map(([x,y,z])=>[x+.061,y,z+side*.069]),.044,honey,18,5,6.242)
 const eye=[3.653,.494,side*1.125]
 for(let [radius,mul,tint,m] of [[.559,0,0x9e2e13,4],[.506,.079,honey,6.231],[.443,.132,ivory,5.841],[.367,.181,0x2a1321,4],[.263,.242,0x160f20,3]]){
 b.orb(eye[0]+.29*mul,eye[1],eye[2]+side*mul,radius,radius*.989,.167,tint,18,m,[0,.399*side,0])
 }
 b.orb(eye[0]+.177,eye[1]+.137,eye[2]+side*.389,.102,.102,.082,0xffffe2,8,7.353)
 b.orb(eye[0]-.081,eye[1]+.043,eye[2]+side*.368,.039,.039,.039,honey,7,6.741)
 for(let j=0;j<3;j++){
 let x=3.008-j*.253
 b.orb(...on(x,flip(-.137-j*.094),.072),.118,.084,.069,0xf14215,7,5.896)
 }
 let brow=[on(2.962,flip(.491),.137),on(3.201,flip(.696),.107),on(3.754,flip(.844),.11),on(4.013,flip(.822),.113)]
 b.rope(brow,.072,wine,13,5,3)
 // Twin barbels in long calligraphic curves.
 let whiskers=[[4.718,-.09,.643],[5.084,-.073,1.13],[5.192,-.21,1.79],[4.891,-.626,2.252],[3.918,-1.167,2.284],[2.914,-1.751,2.648],[1.992,-1.872,3.073],[1.581,-1.538,3.293],[1.763,-1.214,3.294]]
 b.rope(whiskers.map(([x,y,z])=>[x,y,side*z]),.041,0xffca60,36,5,6.413)
 b.orb(1.767,-1.214,side*3.294,.111,.107,.104,ivory,7,6.951)
 let lip=[[4.42,-.177,.785],[4.78,-.17,.589],[4.99,-.027,.304],[4.978,.032,0]]
 b.rope(lip.map(([x,y,z])=>[x,y,side*z]),.093,wine,12,7,4)
 b.rope(lip.map(([x,y,z])=>[x+.004,y+.098,side*z]),.059,0xf2742d,12,5,5.556)
 }
 b.orb(4.842,-.312,0,.179,.23,.389,0xff8a46,14,5.826)
 b.orb(3.147,1.873,0,.208,.171,.208,honey,10,6.173)
 b.ring(3.144,1.841,0,.297,.047,0x792712,4,[0,0,-.372],22)
 for(let j=0;j<3;j++){
 let r=.131-j*.024
 b.orb(3.02-j*.131,2.095+j*.167,0,r,r,r,0xffd882,7,6.804)
 }
}
function fan(b,edge,inner,tone,depth=22,gloss=false){
 let path=new T.CatmullRomCurve3(edge.map(p=>rv(...p)))
 let bare=new T.CatmullRomCurve3(inner.map(p=>rv(...p)))
 let grid=[],rim=[],bone=[]
 for(let k=0;k<=depth;k++){
 let t=k/depth,tip=path.getPoint(t),root=bare.getPoint(t),row=[]
 for(let q=0;q<=9;q++){
 let s=q/9,p=root.clone().lerp(tip,s)
 p.z+=.059*sin(t*PI*12)*sin(s*PI)
 p.y+=.129*sin(s*PI)*sin(t*5.11)
 row.push(p.toArray())
 }
 grid.push(row);rim.push(row.at(-1));bone.push(row[0])
 }
 let base=color(tone),red=color(0xd53615),gold=color(0xffbb5f),white=color(ivory)
 b.sheet(grid,tone,5.993,true,(u,v)=>base.clone().lerp(red,.49+.39*sin(PI*u*12.22)).lerp(gold,ease((v-.41)*1.551)).lerp(white,ease((v-.79)*5.8)))
 b.rope(rim,.036,gloss?ivory:honey,depth+6,5,gloss?6.653:5.869)
 b.rope(bone,.041,wine,15,4,4)
 for(let j=0;j<=depth;j+=2)b.rope(grid[j],j%6===0?.023:.014,j%6===0?0xffca60:0x9f331a,10,4,j%6===0?6.127:5.652)
}
function fins(b,g){
 fan(b,[[-5.03,.77,0],[-5.863,1.233,-.177],[-7.326,2.052,-.437],[-8.687,2.088,-.163],[-9.621,2.994,.179],[-9.11,1.574,.385],[-8.163,.823,.371],[-6.852,.432,.135],[-7.937,-.272,-.061],[-8.915,-1.322,-.427],[-9.211,-2.188,-.052],[-7.512,-1.539,.207],[-6.669,-.797,.139],[-5.139,-.033,0]],
 [[-5.022,.708,0],[-5.411,.566,0],[-5.501,.361,0],[-5.028,-.088,0]],vermillion,36,true)
 fan(b,[[2.117,2.045,0],[1.439,2.67,-.019],[.426,3.191,-.139],[-.787,3.341,-.047],[-.353,2.791,.079],[-1.536,2.721,.083],[-1.073,2.401,.09],[-2.316,2.073,.063],[-2.086,1.844,.051],[-3.264,1.439,.032],[-3.864,.773,0]],
 [[2.124,2.02,0],[1.154,2.198,0],[-.563,1.94,0],[-1.895,1.421,0],[-3.888,.719,0]],scarlet,26)
 for(let a of [-1,1]){
 let flip=points=>points.map(([x,y,z])=>[x,y,z*a])
 fan(b,flip([[2.477,-.358,1.291],[2.061,-.859,2.412],[1.164,-1.142,3.643],[.012,-1.437,4.079],[-1.01,-1.436,4.599],[-.736,-1.374,3.727],[-1.543,-1.561,3.648],[-1.033,-1.394,2.945],[-1.654,-1.154,2.732],[-.247,-1.27,1.737],[1.422,-1.084,1.196]]),
 flip([[2.446,-.338,1.235],[2.257,-.739,1.372],[1.249,-1.116,1.157]]),saffron,24)
 fan(b,flip([[-1.681,-1.087,.719],[-2.367,-1.576,1.321],[-3.731,-1.911,2.123],[-3.166,-1.562,1.726],[-3.826,-1.656,1.493],[-3.079,-1.136,1.072],[-2.468,-.907,.662]]),
 flip([[-1.681,-1.09,.624],[-2.348,-1.016,.563],[-2.511,-.877,.576]]),scarlet,14)
 }
 for(let k=0;k<3;k++){
 let x=-3.536-k*.517
 let [y,h,d]=profile(x),o=on(x,-PI/2)
 let [X,Y,Z]=o
 let path=[[X,Y,Z],[X-.439,Y-.371,Z],[X-.933,Y-.636,Z],[X-1.224,Y-.617,Z]]
 b.rope(path,.027,C.gold,12,5,5.821)
 b.orb(...path.at(-1),.091,.207,.092,k%2===0?honey:scarlet,7,6.373)
 g.at(...path.at(-1),1.364,honey,.64)
 }
}
function charm(b,g,index,lit){
 let x=1.399-index*1.44,v=.137+.067*sin(index*PI)
 let radi=.507-.032*index
 for(let a of [-1,1]){
 let [u,y,z]=on(x,v,.164)
 let center=[x,y,a*z]
 let path=Array.from({length:25},(_,j)=>{
 let ang=TAU*j/24,f=sin(ang),X=x+cos(ang)*radi
 return [X,y+f*radi,z*a-.061*sin(ang)*a]
 })
 b.rope(path,.068,lit?honey:wine,27,5,lit?7.883:3)
 b.orb(...center,radi*.953,radi*.956,.108,lit?honey:0x59293a,14,lit?6.124:4)
 for(let j=0;j<6;j++){
 let A=j*TAU/6,R=radi*.506
 b.orb(x+R*cos(A),y+R*sin(A),a*(z+.127),.169,.064,.042,lit?0xffefb1:0xda9a52,7,lit?8.716:3,[0,0,A])
 }
 b.orb(x,y,a*(z+.155),.107,.107,.09,lit?ivory:honey,8,lit?7.691:4)
 if(lit)g.at(x,y,a*(z+.256),3.557,honey,.631)
 }
}
function paperSkin(ctx){
 let mat=studioMat(ctx.noise)
 let phase={value:0},glow={value:0}
 let add=mat.onBeforeCompile
 mat.customProgramCacheKey=()=> 'carpSilk'
 mat.onBeforeCompile=shader=>{
 add(shader)
 shader.uniforms.koiPhase=phase;shader.uniforms.breath=glow
 shader.vertexShader='uniform float koiPhase;uniform float breath;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 float f=clamp((2.69-position.x)*.086,0.,1.);
 float flutter=koiPhase+position.x*.456;
 float wide=abs(position.z);
 float paddle=smoothstep(1.52,4.399,wide);
 float tip=smoothstep(3.34,5.,position.x);
 float puff=sin(koiPhase*.879+position.x*.54)*.022;
 transformed.y*=1.+puff;
 transformed.z*=1.+puff;
 transformed.z+=sin(flutter)*f*f*3.51;
 transformed.y+=cos(flutter*.831)*f*1.19;
 transformed.x+=pow(f,3.)*.626*sin(flutter*2.);
 transformed.y+=paddle*(sin(koiPhase*1.217+position.x*.372)*1.044+.261);
 transformed.z+=paddle*sign(position.z)*.26*cos(koiPhase*1.217+position.x*.43);
 transformed.y+=tip*paddle*.283*sin(koiPhase*2.211);
 #include <project_vertex>`)
 shader.fragmentShader='uniform float breath;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=1.+breath*.459;\n#include <opaque_fragment>')
 }
 return {mat,phase,glow}
}
export function koi(ctx,parent,d){
 let root=makeGroup(parent),shell=makeGroup(root),vis=paperSkin(ctx),{b,g,pack}=building({...ctx,mat:vis.mat},shell)
 flesh(b,g);fins(b,g);pack(shell,false,false)
 let marks=[]
 for(let j=0;j<3;j++){
 charm(b,g,j,false);let dark=pack(shell,false,false)
 let gem=makeGroup(shell)
 charm(b,g,j,true);pack(gem,false,false)
 marks.push([dark,gem])
 }
 let light=halo(root,ctx.soft,.41,.173,-1.5,19.37,0xff4b14,.361)
 let belly=halo(root,ctx.soft,.263,-1.363,.146,7.361,0xffb231,.218)
 return {root,animate(t){
 let arrive=d.lit?ease((d.enter-.631)/.47):0,breach=d.ending?ease((d.enter-1.231)/3.97):0
 let beat=d.started?1-ease(d.clock/.91):.183
 vis.phase.value=t*2.164
 vis.glow.value=.141+.131*sin(t*2.48)+.16*d.phase+.271*arrive+breach*.445
 let wave=.49*sin(t*1.823)+.177*sin(t*.526),a=sin(t*.53)
 root.position.set(.856+1.738*a-.57*arrive-1.93*breach,5.379+wave+.416*beat+.418*arrive+4.131*sin(breach*PI),-10.127+1.317*cos(t*.622)+3.71*breach)
 root.rotation.set(.057+.189*sin(t*1.249),-.374+.202*cos(t*.972)-.12*breach,-.112+.146*cos(t*1.682)+.153*beat-.563*breach+.68*sin(breach*PI))
 shell.position.x=.476
 root.scale.setScalar(1.183+.039*sin(t*.912)+.089*breach)
 light.material.opacity=.383+.36*arrive+.117*sin(2.851*t)
 belly.material.opacity=.416+.186*sin(t*1.732)
 for(let [j,[off,on]] of marks.entries()){
 on.visible=d.phase>j||d.phase===j&&arrive>.357
 off.visible=!on.visible
 }
 }}
}
