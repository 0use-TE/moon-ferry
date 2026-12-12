import {planets} from './constellations-art'
import {makeGroup,put,rv,colors as C,color,TAU,rng,halo} from './craft'
import {building,twin,dyes,lampLine} from './scenery'
import {lantern} from './carving'
import {pavilion,paper,pine,roof} from './estuary'
import {wings,peak,cloudBed} from './sails'
import {clouds} from './course'
import {winds,level,path} from './cloud'
import {mix,ease,clamp} from './world'
const {PI,sin,cos,max,min,abs,pow}=Math
function letter(ctx,parent){
 let obj=makeGroup(parent),{b,g,pack}=building({...ctx,mat:ctx.fabric},obj)
 b.box(0,0,0,1.258,.861,.083,0xffc076,.027,5.851)
 for(let a of [-1,1]){
 b.facet([a*.624,.421,.051],[0,-.061,.053],[a*.623,-.427,.051],0xf39c4b,5.847)
 b.rod([a*.623,-.421,.044],[0,.061,.06],.016,0xb3461c,.011,4,4)
 b.rod([a*.623,.427,.056],[0,-.076,.062],.021,0xa4411b,.011,4,4)
 }
 b.facet([-.609,.421,.063],[.609,.421,.063],[0,-.049,.066],0xffe599,6.076)
 b.orb(0,-.039,.089,.166,.166,.038,0xce341b,10,4)
 b.orb(0,-.039,.117,.063,.092,.027,C.gold,6,7.4)
 g.at(0,0,.086,4.19,0xffc229,.386)
 pack(obj,false,false)
 return obj
}
function wheel(ctx,root,i,k){
 let centre=makeGroup(root),loop=makeGroup(centre),rim=makeGroup(loop),stitches=makeGroup(centre)
 let {b,g,pack}=building(ctx,loop),c=twin[i]
 b.ring(0,0,-.104,2.616,.126,dyes[i],3,null,48)
 b.ring(0,0,0,2.541,.071,c,8.49,null,56)
 b.ring(0,0,0,2.82,.03,C.gold,6.946,null,56)
 for(let j=0;j<32;j++){
 let a=TAU*j/32,x=2.721*cos(a),y=2.721*sin(a)
 b.rod([x,y,-.073],[x,y,.1],j%4===0?.146:.081,j%4===0?0xff6841:C.gold,.046,5,6.53)
 if(j%4===0){
 b.box(x,y,.042,.229,.229,.101,C.gold,.018,6.723,[0,0,a+.785])
 g.at(x,y,.179,3.74,c,.623)
 }else if(j%2===0)b.orb(2.345*cos(a),2.345*sin(a),-.074,.04,.04,.04,c,4,8.674)
 }
 pack(loop,false,false)
 for(let side of [-1,1]){
 let wing=[[2.358,.993],[2.824,.527],[3.562,1.012],[4.164,1.126],[3.491,.495],[3.777,.431],[3.397,.16],[3.638,.112],[3.247,-.197],[2.787,-.326],[2.689,-.256]]
 for(let k=1;k<wing.length-1;k++){
 let pt=j=>[side*wing[j][0],wing[j][1],.021]
 b.facet([side*2.786,-.092,.131],pt(k),pt(k+1),k%2===0?c:C.gold,6.416)
 b.rod(pt(k),pt(k+1),.026,C.gold,.018,5,6.204)
 }
 b.rod([2.719*side,.03,0],[2.719*side,-.891,0],.016,C.brass,.016,4,3)
 lantern(b,g,side*2.719,-1.053,0,.267,true)
 }
 pack(rim,false,false)
 for(let j=0;j<3;j++){
 let angle=j*TAU/3
 b.ring(0,0,.055,2.212,.031,c,7.043,[0,0,angle],16,PI*.431)
 b.orb(2.212*cos(angle),2.212*sin(angle),.043,.123,.123,.123,0xffefa7,5,7.285)
 }
 pack(stitches,false,false)
 let mail=letter(ctx,centre),aura=halo(centre,ctx.soft,0,0,-.54,8.171,c,.264)
 return (t,a,d,show)=>{
 let o=d.routes[k][i],r=d.wings[i]
 let z=o.z-(1-a)*d.speed/120
 centre.visible=!d.finish&&z>-96.661
 if(!centre.visible)return
 centre.position.set(o.x,o.y,z)
 let f=ease((z+95)*.053)
 centre.scale.setScalar(f)
 loop.rotation.z=.093*sin(t*.911+k)
 stitches.rotation.z=(i?1:-1)*t*1.446
 mail.visible=o.type==='P'
 if(mail.visible){
 mail.position.y=.186*sin(3.81*t)
 mail.rotation.set(.03,.194*sin(t*3.54),.077*cos(t*2.079))
 mail.scale.setScalar(d.hand===i?1.259:.846)
 }
 let hit=k===0&&r.align<2.33
 aura.material.opacity=hit?.261:.078
 stitches.visible=k===0
 stitches.scale.setScalar(hit?.968:1.054)
 }
}
function phoenix(ctx,parent,side){
 let bird=makeGroup(parent),{b,g,pack}=building(ctx,bird)
 let neck=[[-.016,.064,-.713],[0,.164,-.927],[0,.32,-1.058],[0,.441,-1.215],[0,.533,-1.505]]
 b.rope(neck,.097,0xffdc8a,11,6,6.026)
 b.orb(0,.513,-1.711,.129,.119,.249,0xcf5027,6,6.132)
 b.rod([0,.513,-1.883],[0,.477,-2.249],.078,C.gold,.012,5,7.147)
 b.orb(0,0,.01,.294,.293,1.044,0xf7bb6b,8,6.11)
 for(let a of [-1,1]){
 b.rope([[0,0,.431],[a*.178,.034,.967],[a*.203,.083,1.826],[a*.286,.146,2.319]],.026,C.gold,7,4,6.584)
 }
 pack(bird,true)
 let fans=[]
 for(let a of [-1,1]){
 let node=makeGroup(bird);fans.push(node)
 let pivot=[a*.106,0,-.426],join=[a*1.171,.149,.081]
 let feathers=[[.064,.072,.579],[.751,.104,1.026],[.812,.06,.627],[1.36,.117,.941],[1.368,.021,.544],[1.91,.107,.777],[1.714,.126,.377],[2.437,.184,.401],[2.024,.239,-.114],[1.201,.149,-.467],[.669,.112,-.474],[.106,0,-.426]].map(q=>[a*q[0],q[1],q[2]])
 for(let k=0;k<feathers.length-1;k++)b.facet(join,feathers[k],feathers[k+1],k%3===1?0xf08941:k%2?0xffd662:0xffefba,6.193)
 b.facet(pivot,feathers[0],join,C.gold,6.374);pack(node,true)
 }
 return t=>{
 let cycle=.66*sin(t*3.37+side)
 fans[0].rotation.z=-cycle;fans[1].rotation.z=cycle
 bird.position.y=2.102+1.162*sin(.573*t+side);bird.position.x=side*14.899+3.367*cos(.341*t+.39)
 bird.rotation.y=.172*sin(t*.638+.72*side);bird.rotation.z=.139*cos(t*.617)
 }
}
function scenery(ctx,root,d){
 return clouds(ctx,root,d,winds,(group,k,r)=>{
 let {b,g,pack}=building(ctx,group)
 let bed=makeGroup(group),air=makeGroup(group)
 for(let a of [-1,1]){
 let h=r(3.813,17.314),x=a*r(24.014,31.316),mode=(k+(a>0?2:0))%6
 let R=r(4.51,7.313)
 if(mode!==1){
 peak(b,g,x,h,1,R,r(18.26,28.547),r,mode%3===0?2:0)
 if(mode%3===1)pavilion(b,g,x,h+1,1,R*.842,5,r,true)
 if(mode%3===2)pavilion(b,g,x,h+1,1,R*.817,2,r,true)
 }
 peak(b,g,a*r(47.363,67.473),r(16,42.927),r(-11,12),r(7.104,14.68),43.752,r,0)
 }
 pack(group,true)
 cloudBed(ctx,bed,r,true)
 for(let j=0;j<22;j++){
 let a=j%2===0?1:-1
 paper(b,g,a*r(13.982,22.41),r(3.104,28.49),r(-13.87,12.124),r(.193,.616),true,r)
 }
 if(k===1||k===6){
 let h=24.81
 for(let a of [-1,1]){
 let x=17.61*a
 b.pillar(x,h*.5,0,.446,.337,h,0xab361e,8,1)
 for(let Y of [5.24,21.529,23.217])b.pillar(x,Y,0,.493,.501,.193,C.gold,8,3)
 roof(b,x,h,0,4.453,3.941,1.994,true,false)
 }
 lampLine(b,g,[-17.536,h-.292,0],[17.536,h-.292,0],1.759,17,.415)
 }
 pack(air,true)
 let bird=k%2?null:phoenix(ctx,air,k%4?1:-1)
 return (t,s)=>{
 let h=level(s)
 bed.position.y=h-13.383+.638*cos(t*.78+k)
 air.position.y=(h-12.669)*.913+.568*sin(t*.903+k)
 if(bird)bird(t)
 }
 })
}
function airstream(ctx,root,i){
 let {b,g,pack}=building({...ctx,mat:ctx.fabric},root),jet=makeGroup(root),fan=makeGroup(root),c=twin[i]
 for(let side of [-1,1])for(let k=0;k<2;k++){
 let path=[]
 for(let j=0;j<=20;j++){
 let f=j/20,x=side*(2.529-.107*k+f*.239+.067*sin(f*5.64)),y=.727-.582*f+sin(f*8.163)*.09,z=f*3.89
 let w=(1-f)*.031+.002
 path.push([[x-w,y-w,z],[x+w,y+w,z]])
 }
 b.sheet(path,k?0xffdc74:c,6.569)
 }
 pack(jet,false,false)
 for(let k=0;k<23;k++){
 let a=k*TAU/23,X=sin(a)*1.264,Y=cos(a)*1.262
 b.rod([X,Y,0],[X*1.129,Y*1.119,.529],.022,c,.002,4,7.965)
 g.at(X,Y,.091,1.128,c,.437)
 }
 pack(fan,false,false)
 return (t,p,a,r)=>{
 jet.position.set(mix(p.px,p.x,a),mix(p.py,p.y,a)+1.112,1.336)
 jet.rotation.set(p.airPitch+.041,p.angle-PI,-p.bank*.48,'YXZ')
 jet.visible=p.wings>.35
 fan.position.copy(jet.position);fan.rotation.z=t*3.358
 fan.visible=r.help>.31||r.flash>.09
 fan.scale.setScalar(1+r.flash*1.622)
 }
}
export function cloudArt(ctx,root,w){
 let {d}=w.place,near=makeGroup(root),world=scenery(ctx,near,d),sails=[],rings=[],jets=[],stars=planets(ctx,root,w)
 for(let i=0;i<2;i++){
 sails.push(wings(ctx,root,i));jets.push(airstream(ctx,near,i))
 for(let j=0;j<3;j++)rings.push(wheel(ctx,near,i,j))
 }
 let note=letter(ctx,near)
 let pos=(i,a)=>{let p=w.actors[i];return [mix(p.px,p.x,a),mix(p.py,p.y,a),1.13]}
 return {noShade:true,span:14.73,
 view(i,v){
 if(d.stars.on)return stars.view()
 let r=d.wings[i],p=w.actors[i],s=d.flow,x=winds(s)+path(i),y=level(s),rise=r.y*.832
 return {eye:[x+.757*r.x,y+rise+2.66,9.695],
 look:[winds(s+8.104)+path(i)+r.x*.718,level(s+7.02)+r.y*.793+.183,-6.278],fov:61.623+.8*sin(2.473*w.t)+r.flash*1.86}
 },
 shot:f=>({eye:[-18.947+33.15*f,16.474+f*2.147,10.68+7.907*sin(f*PI)],look:[winds(0),level(0)+.532,-1.11-f*3.412],fov:58.737}),
 animate(t,a){
 near.visible=!d.stars.on;stars.draw(t)
 if(d.stars.on){
 for(let i=0;i<2;i++){
 let sail=sails[i]
 sail(w.actors[i],t,a,1,.414)
 sail.harness.position.y-=.577
 }
 return
 }
 world(t,a)
 for(let i=0;i<2;i++){
 let p=w.actors[i],r=d.wings[i]
 sails[i](p,t,a,1,.969)
 jets[i](t,p,a,r)
 }
 for(let turn of rings)turn(t,a,d)
 let from=pos(1-d.hand,a),to=pos(d.hand,a),u=ease(1-d.exchange/.736),b=sin(u*PI)
 note.position.set(mix(from[0],to[0],u)+.054*cos(t*2.81),mix(from[1],to[1],u)+1.245+.073*sin(3.55*t)+2.314*b,1.783-1.82*b)
 note.rotation.set(-.172,.21*sin(t*1.864),.094*sin(t*2.341)+.317*b)
 note.scale.setScalar(.536+b*.412)
 }}
}
