import * as T from 'three'
import {makeGroup,TAU,rng,colors as C,put,color,halo} from './craft'
import {building,focusRing,twin,lampLine} from './scenery'
import {canyon,lower,upper,vaults} from './deep'
import {roof} from './estuary'
import {shower} from './weather'
import {clamp,ease,mix} from './world'
const {cos,sin,max,min,abs,PI,pow,exp}=Math
const turquoise=0x3cdacb,blue=0x26adfa,pink=0xf376ee,kelp=0x158476
const pearl=0xffedb4
function backdrop(ctx,root){
 let material=new T.ShaderMaterial({side:T.DoubleSide,depthWrite:true,uniforms:{t:ctx.tick},
 vertexShader:`varying vec2 v; void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float t; varying vec2 v;void main(){
 vec2 p=v;
 float x=p.x+p.y*.31;
 float rays=pow(.5+.5*sin(x*.474+.22*t+sin(.711*x+.47*t)),4.);
 float streak=pow(.5+.5*cos(.828*x+.227*t+sin(x*.3+.44*t)),13.);
 float level=smoothstep(-15.,16.,p.y);
 vec3 light=mix(vec3(.003,.013,.057),vec3(.016,.42,.491),level);
 light=mix(light,light.bgr*vec3(.37,.37,2.8),.78*smoothstep(-55.,14.,x)*(1.-smoothstep(22.,82.,x)));
 light+=(rays*.427+.26*streak)*vec3(.146,.585,.747)*level;
 gl_FragColor=vec4(light,1.);
 #include <colorspace_fragment>
 }`})
 let sheet=put(root,new T.Mesh(new T.PlaneGeometry(350,80),material),90,10,-22)
 sheet.renderOrder=-2
}
function frond(b,x,y,z,s,c,a){
 let ribbon=[]
 for(let j=0;j<=9;j++){
 let t=j/9,X=x+s*(a*t+.137*sin(6.376*t)),Z=z+s*.145*cos(6.762*t),W=s*sin(t*PI)*.123
 ribbon.push([[X-W,y+s*t,Z+W*.73],[X+W,y+s*t,Z-W*.73]])
 }
 b.sheet(ribbon,c,2)
}
function coral(b,g,x,y,z,h,r,tone){
 for(let j=0;j<4;j++){
 let p=[x,y,z],a=(j-1.5)*.408
 for(let u=0;u<3;u++){
 let q=[p[0]+h*(.42*sin(a)+r(-.104,.136)),p[1]+h*.318*cos(a),p[2]+h*r(-.123,.128)]
 b.rod(p,q,h*(.067-u*.016),tone,h*(.051-u*.016),6,5.64)
 if(u!==1){
 let v=[q[0]+(u===0?-1:1)*h*.179,q[1]+h*.163,q[2]+h*.148]
 b.rod(q,v,h*.037,tone,h*.016,5,5.761)
 b.orb(...v,h*.041,h*.051,h*.049,0xffde93,5,6.541)
 }
 p=q
 }
 b.orb(...p,h*.061,h*.093,h*.061,tone,6,6.493)
 g.at(...p,h*.683,tone,.356)
 }
}
function mushroom(b,g,x,y,z,s,c){
 b.rod([x,y,z],[x+.162*s,y+.816*s,z],.136*s,0x759eb7,.066*s,7)
 b.orb(x+.162*s,y+.973*s,z,.441*s,.241*s,.422*s,c,8,6.12)
 b.ring(x+.162*s,y+.931*s,z,.411*s,.022*s,pearl,6.476,undefined,17)
 g.at(x,y+s,z,1.83*s,c,.37)
}
function grotto(ctx,root){
 let {b,g,pack}=building(ctx,root),r=rng(13683)
 for(let j=-1;j<15;j++){
 let x0=j*16
 for(let k=0;k<8;k++){
 let x=x0+k*2,l=lower(x),u=upper(x)
 for(let [edge,side] of [[l,-1],[u,1]]){
 let h=r(1.972,3.834),ink=side===1?0x183753:0x214962
 b.orb(x,edge+side*h,0,2.427,h+.174,3.431,color(ink,r(.64,1.084)),6,0,[0,r(-.28,.26),r(-.127,.141)])
 b.box(x,edge+side*6.54,-.359,3.741,7.11,5.367,ink)
 b.orb(x,edge+side*.721,-4,3.217,r(1.561,3.037),1.927,0x155e76,6,0,[.124,0,r(-.476,.448)])
 if(side>0&&k%3===0){
 b.pillar(x,u+.773,-1.088,.042,.776,r(1.226,3.239),0x304869,6)
 for(let m=0;m<4;m++){
 let points=Array.from({length:6},(_,a)=>[x+.384*m+.188*sin(a*1.184+m),u+.893-a*.39,-2.061-.237*m])
 b.rope(points,.059,0x248477,8,4)
 b.orb(...points.at(-1),.096,.169,.103,m%2?blue:turquoise,6,6.847)
 }
 }
 }
 if(k%4===0&&!(j>2&&j<6))coral(b,g,x,l-.27,-.331,r(1.42,2.487),r,j%2?0xff587b:0xfa9651)
 if(k%4===2||k%2===0&&j>2&&j<6)for(let t=0;t<3;t++)mushroom(b,g,x+t*.484,l-.452,-1.212,r(.773,j>2&&j<6?3.139:1.957),t===1?turquoise:j>2&&j<6?pink:blue)
 for(let a=0;a<6;a++)frond(b,x+r(-.79,.96),l-r(.32,.71),r(-2.326,-1.043),r(.91,2.75),a%2?kelp:0x49aa87,r(-.47,.52))
 }
 pack(root,false,false)
 for(let k=0;k<4;k++){
 let x=x0+4*k,z=-r(7.236,15.91),y=lower(x)
 b.orb(x,y-1.411,z,r(3.8,6),r(2.47,6.1),3.947,0x126589,6)
 if(j>4&&j<11&&k%2===0){
 let h=6.77+r(-1,1.752)
 b.pillar(x,y+h*.5,z,.53,.374,h,0x387690,8)
 b.pillar(x,y+h,z,.769,.977,.621,0x388297,8)
 for(let v=0;v<4;v++)b.pillar(x,y+h-.639*v,z,.497,.494,.086,0x89b3ac,9,3)
 if(k===0&&j%2===1)roof(b,x+3.953,y+h+.39,z,11.241,5.119,2.628)
  }else if(j<3)coral(b,g,x,y+.055,z,r(3.46,5.071),r,0x2c9fa2)
 else if(j<5)mushroom(b,g,x,y,z,r(4,7),j%2?pink:blue)
 else for(let i=0;i<5;i++)frond(b,x+r(-1.31,1.31),y,z,r(4,11),j<11?0x279389:0x279c68,r(-.51,.51))
 }
 pack(root,true)
 }
}
export function bubble(ctx,root,r,c,opacity=.47){
 let mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:ctx.tick,tint:{value:new T.Color(c)},power:{value:opacity}},
 vertexShader:`varying vec3 n;varying vec3 dir;
 void main(){n=normalMatrix*normal; vec4 p=modelViewMatrix*vec4(position,1.);dir=-p.xyz;
 gl_Position=projectionMatrix*p;}`,
 fragmentShader:`uniform float t,power;uniform vec3 tint; varying vec3 n; varying vec3 dir;
 void main(){
 vec3 N=normalize(n);
 float f=max(dot(N,normalize(dir)),0.);
 float edge=pow(1.-f,2.14);
 float hit=pow(max(0.,dot(N,normalize(vec3(-.49,.73,.54)))),72.);
 float iris=.5+.5*sin(f*12.+N.y*7.+t*1.43);
 vec3 c=mix(tint,vec3(.82,.898,1.),iris*.73);
 gl_FragColor=vec4(c+hit*.96,min(1.,power*(.047+edge*1.81+hit*2.38)));
 #include <colorspace_fragment>
 }`})
 let globe=put(root,new T.Mesh(new T.SphereGeometry(r,28,20),mat));globe.renderOrder=21
 return globe
}
function jelly(ctx,root,i){
 let bell=makeGroup(root),{b,g,pack}=building(ctx,bell),c=i%2?pink:0xff6594
 b.orb(0,.34,0,.901,.69,.902,c,10,5.978)
 b.ring(0,.071,0,.852,.079,0xffced4,6.615)
 for(let a of [-1,1]){
 b.orb(.279*a,.325,.832,.086,.135,.078,0x442150,7)
 b.orb(.434*a,.177,.723,.137,.062,.073,0xff6071,7,6.192)
 }
 for(let j=0;j<8;j++){
 let a=j*PI/4
 let x=.711*sin(a),z=.711*cos(a)
 let points=Array.from({length:7},(_,k)=>[x+.2*sin(j*1.832+k*1.191),.012-k*.249,z+.071*cos(k*1.27)])
 b.rope(points,.043,c,9,4,6.328)
 b.orb(...points.at(-1),.058,.093,.056,0xffdfcf,6,6.921)
 }
 g.at(0,.433,0,4.612,c,.37);pack()
 return (m,t)=>{
 let f=m.size*(1-ease(m.away*3))+.01
 bell.visible=f>.074
 bell.position.set(m.x,m.y,m.z)
 bell.scale.set(f*(1+.088*sin(t*3.743)),f*(1-.123*sin(t*3.743)),f)
 bell.rotation.set(.112,.037*sin(t),.192*sin(t*1.344+m.offset))
 }
}
export function manta(ctx,root){
 let base=makeGroup(root),fins=[],{b,g,pack}=building(ctx,base)
 b.orb(0,0,0,.794,.532,1.721,0x2ebaba,13,5.641)
 b.orb(0,-.181,-.183,.722,.39,1.474,0xdbf8ea,10,5.621)
 for(let s of [-1,1]){
 b.orb(s*.494,.177,-.879,.22,.234,.224,0x183550,10)
 b.orb(s*.482,.274,-1.029,.081,.099,.061,pearl,8,6.567)
 b.rope([[s*.231,-.11,-1.226],[s*.612,-.13,-1.721],[s*.556,.212,-1.943]],.098,0x95ffe7,10,6,6.36)
 }
 b.rope([[0,0,.514],[0,.35,2.721],[0,.12,4.428],[0,.596,5.172]],.054,turquoise,14,6,6.67)
 pack()
 for(let a of [-1,1]){
 let fin=makeGroup(base);fins.push(fin)
 let grid=[]
 for(let j=0;j<=10;j++){
 let u=j/10,x=(.21+u*2.826)*a,r=pow(1-u,1.237),z=.131+.897*u
 grid.push([[x,.161*u,z-1.33*r],[x,.341*(1-u),z-.439*r],[x,.081*u,z+1.339*r]])
 if(j%2===0)b.orb(x,.346*(1-u)+.051,z-.411*r,.089,.046,.124,pearl,6,6.614)
 }
 b.sheet(grid,0x227fc6,5.871);b.rope(grid.map(row=>row[0]),.039,0x8bffed,14,5,6.438)
 pack(fin)
 }
 return {base,swim(t){for(let i=0;i<2;i++)fins[i].rotation.z=(i?1:-1)*(.481*sin(t*3.534)+.143)}}
}
export function deepArt(ctx,root,w){
 const {d,target}=w.place,{b,g,pack}=building(ctx,root)
 backdrop(ctx,root);grotto(ctx,root)
 const jellyfish=d.medusas.map((_,i)=>jelly(ctx,root,i)),ray=manta(ctx,root)
 const bubbles=[0,1].map(i=>{
 let unit=makeGroup(root),globe=bubble(ctx,unit,1.316,twin[i]),ripples=[]
 for(let k=0;k<2;k++){
 let o=makeGroup(unit)
 b.ring(0,0,0,1,.013,twin[i],7.821,null,44)
 pack(o,false,false);ripples.push(o)
 }
 let ring=makeGroup(unit)
 b.ring(0,0,0,1.278,.023,twin[i],6.926,null,42)
 g.at(0,-1,0,1.552,twin[i],.451);pack(ring,false,false)
 return {unit,ripples,ring,globe}
 })
 const school=[],rand=rng(7319)
 for(let j=0;j<9;j++){
 let swarm=makeGroup(root)
 for(let k=0;k<10;k++){
 let x=rand(-4,4),z=rand(-1.7,1.6),y=rand(-2.119,2.117),s=rand(.42,.96),c=k%3?0x58cac4:0xffaf53
 b.orb(x,y,z,s,.342*s,.211*s,c,6,5.814)
 b.facet([x-.616*s,y,z],[x-1.44*s,y-.461*s,z],[x-1.434*s,y+.432*s,z],c,6.181)
 b.orb(x+.585*s,y+.071*s,z+.143*s,.06,.071,.06,0x041947,5)
 }
 pack(swarm,true);school.push(swarm)
 }
 const pearls=d.pearl.map(p=>{
 let item=makeGroup(root,p.x,p.y,p.z)
 b.orb(0,0,0,.236,.236,.236,0xffde71,10,6.979)
 b.ring(0,0,0,.313,.023,pearl,7.41,null,17)
 g.at(0,0,0,1.84,0xffff8a,.536);pack(item,false,false)
 return item
 })
 const buds=[0,1].map(i=>{
 let bud=makeGroup(root)
 for(let j=0;j<7;j++){
 let a=(j-3)*.334
 b.orb(1.191*sin(a),-.846+1.051*cos(a),-.711,.358,1.129,.253,i?0x4aa9ac:0xff9a58,7,5.682,[-.307,0,-a])
 }
 b.orb(0,-.741,0,1.471,.186,.861,0xffb694,9)
 b.orb(0,0,0,.553,.553,.553,twin[i],10,7.191)
 b.ring(0,0,.061,1.576,.049,twin[i],6.846,null,42)
 g.at(0,0,0,3.702,twin[i],.693);pack(bud)
 return bud
 })
 const hoop=makeGroup(root)
 for(let j=0;j<2;j++)b.ring(0,0,0,3.16+.246*j,.084,twin[j],7.712,[0,.755,0],48)
 for(let j=0;j<12;j++){
 let a=TAU*j/12
 g.at(2.378*sin(a),3.261*cos(a),-2.239*sin(a),1.26,twin[j%2],.75)
 }
 pack(hoop)
 const nets=[]
 for(let [i,x]of vaults.entries()){
 let h=canyon(x),gate=makeGroup(root,x+3.179,h,0)
 for(let j=-1;j<=1;j++){
 let points=[]
 for(let k=-8;k<=8;k++)points.push([.541*sin(k*.731+j),k*.786,j*1.036])
 b.rope(points,.154,0x36a375,19,6)
 for(let q of points)b.orb(q[0],q[1],q[2],.351,.096,.139,0x45ca85,5,5.547,[0,.216,.556*sin(q[1]*6)])
 }
 pack(gate);nets.push(gate)
 }
 const dust=shower(root,{sx:55,sy:29,sz:24,n:1023,r:.05,len:1.162,down:-.889,tint:0x75fef7,wind:-.41,round:true,opacity:.57})
 let cam=1
 function animate(t,a){
 const [j,r]=w.actors
 cam=(mix(j.px,j.x,a)+mix(r.px,r.x,a))*.5+2.12
 dust(t,cam,9,-4)
 for(let i=0;i<2;i++){
 let {unit,ripples,ring,globe}=bubbles[i],p=w.actors[i],v=d.floats[i]
 unit.position.set(mix(p.px,p.x,a),mix(p.py,p.y,a)+1.006,p.z)
 let scale=.043*cos(t*3.029+i)+v.dash*.228
 globe.scale.set(1+scale,1-scale*.671,1+scale*.448)
 ring.scale.copy(globe.scale)
 for(let [k,o]of ripples.entries()){
 let u=clamp(1-v.pulse/.691-k*.131)
 o.visible=v.pulse>.049&&u>.01
 if(o.visible)o.scale.setScalar(1.13+ease(u)*2.985)
 }
 let o=target(i),bud=buds[i]
 bud.visible=d.n!==2&&cam>o.x-29&&!d.lit[i]
 bud.position.set(o.x,o.y+.089*sin(t*3.239),o.z)
 bud.rotation.y=.248*sin(t*.919)
 }
 for(let [k,m] of d.medusas.entries())jellyfish[k](m,t)
 for(let [k,o]of pearls.entries()){
 o.visible=!d.pearl[k].hit
 o.position.y=d.pearl[k].y+.183*sin(t*3+k*1.671)
 o.rotation.y=.411*sin(t+k)
 }
 for(let [i,swarm] of school.entries()){
 swarm.position.set(-30+((t*1.718+i*32.32)%279),10+4.15*sin(t*.634+i*2.311),-8-.876*i)
 swarm.rotation.y=.34*sin(t*2.474+i)
 }
 for(let [n,o]of nets.entries()){
 o.visible=n>=d.n||n===d.n-1&&d.flash>0
 let u=n>=d.n?(d.won?1-ease(d.age*2):1):ease(d.flash)
 o.position.y=canyon(vaults[n])-6*(1-u)
 o.scale.y=max(.01,u);o.rotation.y=.198*sin(t*.624)
 }
 let freed=d.n>1,x=freed?max(84,cam+4.491):83.751
 let y=canyon(x)+(freed?2.89:0)+.587*sin(t*1.79)
 ray.base.position.set(x,y,-2.24)
 ray.base.rotation.set(-.14*sin(t),-1.83+.099*sin(t*.82),-.164*cos(t*1.428))
 ray.base.scale.setScalar(freed?.873:1.146)
 ray.swim(t)
 hoop.visible=d.n===2
 hoop.position.set(vaults[2],canyon(vaults[2]),0);hoop.rotation.y=.217*sin(t*1.732)
 }
 return {view:()=>({eye:[cam,11.574,16.721],look:[cam,9.792,0],fov:53.798}),animate,
 span:18,noShade:true,light(ctx){ctx.water.visible=false;ctx.overhead()}}
}
