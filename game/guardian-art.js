import {replayScales} from './scales-art'
import * as T from 'three'
import {makeGroup,put,rv,colors as C,color,TAU,rng,halo} from './craft'
import {building,twin,dyes,focusRing,bank,pad,lineMesh} from './scenery'
import {seal,lantern,pearl} from './carving'
import {radius,point,centre,deckZ,deckHeight} from './guardian'
import {bridge,lotusField,paper} from './estuary'
import {koi} from './koi'
import {clamp,mix,ease} from './world'
const {sin,cos,PI,abs,min,max,hypot}=Math
function disk(ctx,root,i,r){
 let {b,g,pack}=building(ctx,root),R=radius,a=centre(i),v=deckHeight,z=deckZ,c=twin[i]
 const at=(u,x,h=0)=>[a+x*sin(u),v+h,z-x*cos(u)]
 for(let j=0;j<20;j++){
 let u=TAU*j/20
 let p=at(u,R-.882,-.866)
 b.pillar(...p,.293,.34,1.27,C.bark,8,1)
 if(j%4===1)lantern(b,g,...at(u,R-.143,-.714),.271,true)
 }
 b.pillar(a,v-.427,z,R-.396,R-.127,.571,0x9b3524,64,1)
 b.pillar(a,v-.301,z,R-.195,R-.054,.333,C.brass,64,3)
 b.pillar(a,v-.123,z,R,R,.216,0x354e58,64,2)
 for(let j=0;j<24;j++){
 let u=TAU*j/24,R0=R-.068
 let pl=i?0x245455:0x693431
 const q=(x,r,h)=>at(u+x*TAU/24,r,h)
 let c0=color(pl,r(.71,1.162))
 for(let k=0;k<2;k++){
 let grid=[k*.5+.004,k*.5+.496].map(v=>[q(v,1.621,0),q(v,R0-.261,0)])
 b.sheet(grid,c0,1)
 }
 b.rod(q(.001,1.45,0),q(.001,R0-.1,0),.014,C.bronze,.014,4,3)
 b.box(...q(.5,R-.191,.011),.558,.046,.138,j%3===1?C.gold:C.brass,.014,3,-u-.13)
 if(j%3===1)b.pillar(...q(.5,5.561,.039),.073,.074,.059,c,7,6.625)
 }
 b.ring(a,v-.05,z,R-.081,.093,C.brass,3,undefined,68)
 b.ring(a,v+.019,z,R-.389,.04,C.gold,3,undefined,68)
 for(let R1 of [1.36,1.57,2.274,2.376,5.336])b.ring(a,v+.024,z,R1,R1>2?.018:.04,0xf5ba6f,3,undefined,46)
 pad(b,{x:a,y:v+.015,z},i,1.312,false)
 for(let j=0;j<8;j++){
 let u=TAU*j/8,s=point(i,j)
 b.pillar(s.x,v+.012,s.z,1.319,1.336,.048,j===7?0x192533:0x273c48,32,2)
 b.ring(s.x,v+.057,s.z,1.314,.028,C.brass,3,undefined,30)
 b.ring(s.x,v+.061,s.z,.968,.009,C.brass,3,undefined,28)
 for(let p of [-1,1]){
 let way=[at(u+PI/8,2.517,.042),at(u+PI/8+p*.063,2.819,.042),at(u+PI/8+p*.029,3.681,.042),at(u+PI/8+p*.074,4.679,.042),at(u+PI/8,5.273,.042)]
 b.rope(way,.015,C.gold,12,3,3)
 }
 if(j===7)seal(b,s.x,v+.061,s.z,1.124,C.gold,false,1)
 else{
 let count=j+1
 for(let k=0;k<count;k++){
 let angle=k*TAU/max(1,count)
 b.orb(s.x+sin(angle)*.488,v+.067,s.z+cos(angle)*.488,.073,.013,.113,0xd78e41,6,3,[0,angle,0])
 }
 }
 }
 pack()
}
function scaleOrb(ctx,root,i){
 let {b,g,pack}=building(ctx,root),node=makeGroup(root),c=twin[i]
 b.orb(0,0,0,.274,.328,.274,0xffedb7,11,7.928)
 for(let k=0;k<4;k++){
 let a=k*TAU/4
 b.orb(.286*sin(a),.128,.286*cos(a),.066,.251,.071,c,6,7.874,[.371,a,0,'YXZ'])
 }
 g.at(0,0,0,4.534,c,.977)
 b.ring(0,0,0,.46,.023,c,7.817,[.54,0,.83],25)
 b.ring(0,0,0,.459,.024,c,6.896,[-.81,.43,-.78],25)
 for(let j=0;j<8;j++){
 let a=TAU*j/8
 b.orb(.53*sin(a),.29*sin(a*2),.53*cos(a),.046,.046,.046,c,5,7.772)
 }
 pack(node,false,false)
 return node
}
function shell(ctx,root,i){
 let {b,g,pack}=building(ctx,root),o=makeGroup(root),c=twin[i]
 for(let k=0;k<6;k++){
 let a=TAU*k/6
 let path=[]
 for(let j=0;j<=16;j++){
 let u=j/16,q=u*PI*.736-.84
 path.push([1.23*cos(q)*sin(a+u*.943),1.297*sin(q),1.23*cos(q)*cos(a+u*.943)])
 }
 b.rope(path,.027,c,16,4,6.871)
 g.at(...path[9],2.665,c,.349)
 }
 b.ring(0,-.741,0,1.091,.039,c,7.174,undefined,45)
 b.ring(0,.886,0,.964,.016,c,7.578,undefined,45)
 pack(o,false,false)
 let mat=new T.MeshBasicMaterial({transparent:true,blending:T.AdditiveBlending,color:c,opacity:.141,depthWrite:false})
 put(o,new T.Mesh(new T.SphereGeometry(1.246,23,14),mat))
 return o
}
function wave(ctx,root,j){
 let group=makeGroup(root),{b,g,pack}=building(ctx,group)
 const n=192
 let geo=new T.PlaneGeometry(1,1,n,10)
 let material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
 uniforms:{size:{value:0},time:ctx.tick,wave:{value:j?1:0}},
 vertexShader:`uniform float size,time; varying vec2 delta;
 void main(){
 float a=uv.x*6.2831853;
 float q=uv.y;
 float r=size+(q-.714)*1.568;
 float ripple=.5*(sin(27.*a+time*7.)+sin(19.*a-time*6.3));
 float v=.2+.391*exp(-139.*pow(abs(q-.735),2.))+.087*ripple;
 delta=vec2(q,ripple);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(r*sin(a),v,r*cos(a),1.);
 }`,fragmentShader:`varying vec2 delta;uniform float wave;
 void main(){
 float q=delta.x;
 float froth=exp(-257.*pow(abs(q-.735),2.));
 float shine=smoothstep(.67,.994,delta.y);
 vec3 tint=mix(vec3(.042,.672,1.),vec3(.667,.244,1.),wave);
 float fade=smoothstep(.03,.617,q)*(1.-smoothstep(.797,.991,q));
 vec3 light=tint*(.886+shine)+froth*vec3(.737,1.,1.);
 gl_FragColor=vec4(light,fade*(.521+froth*.467));
 #include <colorspace_fragment>
 }`})
 let item=put(group,new T.Mesh(geo,material));item.frustumCulled=false;item.renderOrder=3
 let rings=makeGroup(group),c=j?0xc693ff:0x6bf4ff
 for(let k=0;k<122;k++){
 let a=TAU*k/122,r=1-.019*sin(60*a)
 b.orb(r*sin(a),.387+.266*sin(a*45),r*cos(a),.003,.059,.003,c,4,7.456)
 if(k%3===1)g.at(sin(a),.427,cos(a),.09,c,.392)
 }
 pack(rings,false,false)
 return v=>{
 group.visible=!!v&&v.r>.01&&v.r<27
 if(!group.visible)return
 material.uniforms.size.value=v.r
 group.position.set(v.x,deckHeight+.03,v.z)
 rings.scale.set(v.r,1,v.r)
 }
}
function sparks(ctx,root){
 const {b,g,pack}=building(ctx,root),r=rng(692530),group=makeGroup(root)
 for(let j=0;j<93;j++){
 let a=TAU*j/23,x=sin(a)*r(3,12),y=r(-3.44,4.39),z=cos(a)*r(1.23,3.27)
 let q=r(.017,.062)
 b.orb(x,y,z,q,q*1.391,q,j%3===0?pearl:0xff9d31,4,7.691)
 if(j%5===1)g.at(x,y,z,r(1.02,2.22),0xffb941,.381)
 }
 pack(group,false,false)
 return(t,model)=>{
 let pos=model.root.position
 group.position.set(pos.x,pos.y+.51*sin(t*1.6),pos.z)
 group.rotation.y=.174*sin(t*.733)
 }
}
export function guardianArt(ctx,root,w){
 let {d,eta}=w.place,model=koi(ctx,root,d),back=bank(ctx,root,10,{span:24,margin:17.181,end:-35,rows:6,near:false})
 const {b,g,pack}=building(ctx,root),r=rng(1294831),rings=[],sphere=[],wards=[],altar=[],danger=[]
 for(let i=0;i<2;i++){
 disk(ctx,root,i,r)
 let a=i?1:-1
 for(let k=0;k<4;k++){
 lotusField(b,g,a*r(13.246,15.328),-14.38+k*7.297,2.764,r,9)
 }
 pack(root,true)
 rings.push(focusRing(ctx,root,i,1.476));sphere.push(scaleOrb(ctx,root,i));wards.push(shell(ctx,root,1-i))
 altar.push(focusRing(ctx,root,2,2.021))
 let warn=makeGroup(root)
 for(let k=0;k<12;k++){
 let a=k*TAU/12,c=0xffdf58
 b.ring(0,.204,0,1.064,.049,c,7.619,[-PI*.5,0,a],6,TAU*.056)
 }
 pack(warn,false,false)
 danger.push(warn)
 }
 let waves=[0,1].map(j=>wave(ctx,root,j))
 let cast=lineMesh(root,null,.039,0x91efff),star=sparks(ctx,root)
 let shine=halo(root,ctx.soft,0,.67,-8.761,9,0xff6111,.913)
 let memory=replayScales(ctx,root,w)
 const focus=[0,1].map(i=>[centre(i),deckZ])
 return {span:17.77,lit:true,
 shot:f=>{
 let p=model.root.position
 return {eye:[-9.762+17.484*f,6.16+3.716*f,6.644+10.891*f],look:[p.x*.59-1.245,5.606-f*2.73,-10.278+f*9.271],fov:42.41+f*11.244}
 },
 view(i,v,dt,instant){
 if(d.memory.on)return memory.view()
 let x=centre(i),p=w.actors[i],q=focus[i],inter=instant?1:1-Math.exp(-dt*6.51)
 q[0]=mix(q[0],p.x,inter);q[1]=mix(q[1],p.z,inter)
 let slide=(q[0]-x)*.394,shift=(q[1]-deckZ)*.743
 let f=d.ending?ease((d.enter-1.29)*.56):0
 return {eye:[x+slide,9.178+shift*.13-f*2.192,14.177+shift+1.292*f],
 look:[x*.843+slide-f*x*.697,3.061+f*2.851,.947+shift-f*8.581],fov:61.973-10.591*f}
 },
 animate(t,a){
 model.animate(t);back(t);star(t,model);memory.draw(t)
 for(let j=0;j<2;j++)waves[j](d.wakes[j])
 let loc=model.root.position
 ctx.cargo.position.set(loc.x,3.81,loc.z+2.254);ctx.cargo.intensity=9.785+2.669*sin(t*2.6);ctx.cargo.distance=12.727
 shine.position.set(loc.x,.208,loc.z)
 cast.mesh.visible=d.guard>=0&&(d.link>0||d.charge>0&&!d.guarded)
 if(cast.mesh.visible){
 let [A,B]=w.actors
 cast.setLine([A.x,A.y+1.28,A.z],[B.x,B.y+1.28,B.z])
 cast.mesh.material.opacity=.261+.651*max(d.charge,d.link)
 }
 for(let i=0;i<2;i++){
 let o=d.beads[i],q=d.spirits[i],p=w.actors[i],ring=rings[i],orb=sphere[i],ward=wards[i],lit=altar[i],warn=danger[i],f=d.started?clamp(d.clock/d.period):0
 let x=mix(p.px,p.x,a),y=mix(p.py,p.y,a),z=mix(p.pz,p.z,a)
 ring.visible=!d.memory.on&&!d.lit&&!q.caught
 ring.position.set(o.x,deckHeight+.064,o.z)
 ring.rotation.y=t*1.071;ring.scale.setScalar(.998+.04*sin(t*3.42))
 lit.visible=!d.memory.on&&d.offering&&!d.ending||d.guard===i&&!d.lit
 if(lit.visible){
 lit.position.set(o.x,o.y+.139,o.z);lit.rotation.y=-t*.87
 lit.scale.setScalar(d.offering?1.206-.39*d.hold[i]:1.158-.348*d.charge)
 }
 orb.visible=d.started&&!q.caught&&!d.offering
 if(orb.visible){
 let s=ease(f*1.347),h=sin(s*PI)
 let Y=d.high?2.478:1.081
 let high=mix(loc.y,Y+deckHeight,s)+2.841*h
 orb.position.set(mix(loc.x,o.x,s),high+.122*sin(5.93*t+i),mix(loc.z,o.z,s))
 orb.rotation.set(.281*sin(t*3.71),t*2.339,.396*cos(4.241*t))
 let size=.79+.242*s
 orb.scale.setScalar(size)
 }
 ward.visible=d.guarded&&i!==d.guard&&!d.offering
 if(ward.visible){
 ward.position.set(x,y+1.01,z);ward.rotation.y=-1.13*t
 ward.scale.setScalar(.917+.058*sin(t*4.283))
 }
 let left=eta(i)
 warn.visible=!d.offering&&!d.ending&&left<.89&&!q.caught
 if(warn.visible){
 warn.position.set(x,deckHeight+.093,z);warn.scale.setScalar(.792+.65*clamp(left/.765))
 warn.rotation.y=-t*1.882
 }
 }
 }}
}
