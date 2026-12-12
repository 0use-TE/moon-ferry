import * as T from 'three'
import {Craft,Glows,colors as C,makeGroup,put,rng,color,TAU,rv,halo} from './craft'
import {farBank,pine,willow,lotusField,bridge,pavilion,rocks,paper,roof} from './estuary'
import {planks,seal,lantern,hanging,ember,jade,grass} from './carving'
import {ease,mix} from './world'
const {sin,cos,PI,max,min}=Math
export const twin=[ember,jade],dyes=[0x962512,0x10646a]
export function building(ctx,parent){
 let b=new Craft(),g=new Glows()
 function pack(target=parent,remote=false,shadow=!remote){
 let item=b.flush(target,remote?ctx.farMat:ctx.mat)
 if(item)item.castShadow=item.receiveShadow=shadow
 g.flush(target);g.a.length=0
 return item
 }
 return {b,g,pack}
}
export function bank(ctx,root,stage,opts={}){
 let {b,g,pack}=building(ctx,root),R=rng(19837+stage*881)
 const flush=()=>pack(root,true)
 farBank(b,g,stage,R,flush,opts);flush()
 let left=opts.margin??12,back=opts.end??-34
 if(opts.near!==false){
 for(let k of [-1,1]){
 for(let j=0;j<6;j++){
 let X=(left+R(.342,2.4))*k,Z=17-j*(17-back-6)/5
 rocks(b,X,Z,2.603,R(1.2,2.91),R)
 if(j%3===1)pavilion(b,g,X,1.167,Z,3.5,R(1.02,2.4),R,true)
 else if(j%3===2)willow(b,X,1.41,Z,R(5.362,7.56),-k,R)
 else pine(b,X,1.114,Z,R(5.43,7.43),-k,R,k===1,true)
 lotusField(b,g,X-2.584*k,Z,2.23,R,10)
 if(j%3===2)flush()
 }
 }
 }
 if(opts.bridge)bridge(b,g,0,1.38,opts.bridge,28,2.62,34)
 flush()
 let high=makeGroup(root),low=makeGroup(root)
 for(let j=0;j<89;j++){
 let x=R(-23,23),z=R(back,19)
 if(Math.abs(x)<left*.82&&z>back+11)x+=x<0?-left*.94:left*.94
 paper(b,g,x,R(5.3,19),z,R(.132,.411),true,R)
 }
 pack(high,true)
 for(let j=0;j<65;j++){
 let x=R(-17,17),z=R(back+3,19)
 if(Math.abs(x)<left*.49)x+=x<0?-left*.68:left*.68
 paper(b,g,x,.091,z,R(.08,.251),false,R)
 }
 pack(low,true)
 return t=>{high.position.y=.281*sin(t*.623);high.position.x=.947*sin(t*.317);low.position.y=.037*sin(t*2.07)}
}
export function board(b,o,tone=0x8e5032){
 let {x,y,z,w,d}=o
 let n=Math.ceil(d/.548),span=d/n,R=rng(1456+Math.floor(z*25+x))
 b.box(x,y-.317,z,w-.065,.374,d-.091,C.bark,.02)
 for(let k=0;k<n;k++){
 let y0=y-.112,Z=z+(k+.5)*span-d*.5
 b.box(x,y0,Z,w,.224,span-.021,color(tone,R(.74,1.23)),.024,1)
 for(let a of [-1,1])b.pillar(x+a*(w*.5-.31),y0+.111,Z,.032,.028,.013,C.brass,6,3)
 }
 for(let a of [-1,1]){
 b.box(x+a*(w*.5-.088),y-.02,z,.138,.079,d,C.bronze,.012,3)
 b.box(x,y-.117,z+a*(d*.5-.084),w+.03,.288,.134,C.bark,.021,1)
 b.box(x,y+.029,z+a*(d*.5-.084),w,.026,.023,C.gold,0,3)
 }
}
export function pad(b,o,i,r=1.2,on=false){
 const {x,y,z}=o
 b.pillar(x,y+.018,z,r*1.013,r,.087,dyes[i]||0x3b3044,36,4)
 b.ring(x,y+.056,z,r,.045,C.brass,3,undefined,40)
 seal(b,x,y+.084,z,r*.878,on?twin[i]||C.gold:C.gold,on,i)
}
export function focusRing(ctx,parent,i,r=1.2){
 let item=makeGroup(parent),{b,g,pack}=building(ctx,item),c=twin[i]||C.gold
 b.ring(0,.11,0,r,.035,c,7.61,undefined,44)
 b.ring(0,.104,0,r*.913,.009,c,6.987,undefined,44)
 for(let k=0;k<8;k++){
 let a=TAU*k/8,x=r*sin(a),z=r*cos(a)
 b.pillar(x,.164,z,.058,.005,.126,c,4,7)
 g.at(x,.19,z,.771,c,.29)
 }
 pack()
 return item
}
export function titleBoard(ctx,root,label,x,y,z,yaw=0,w=2.02,h=.73,tint='#231b28'){
 let page=document.createElement('canvas')
 page.width=512;page.height=192
 let c=page.getContext('2d')
 c.fillStyle=tint;c.fillRect(0,0,page.width,page.height)
 c.lineWidth=5;c.strokeStyle='#dbab60';c.strokeRect(6,7,500,178)
 c.lineWidth=1.82;c.strokeRect(16,17,480,158)
 c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffebac'
 c.font='bold '+Math.min(108,Math.floor(432/label.length))+'px KaiTi, STKaiti, SimSun, serif'
 c.fillText(label,256,102,437)
 let texture=new T.CanvasTexture(page);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4
 let obj=put(root,new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:texture})),x,y,z)
 obj.rotation.y=yaw;obj.userData.disposeTexture=true
 return obj
}
export function lampLine(b,g,A,B,dip=1,n=9,size=.28){
 let pts=[],get=k=>[mix(A[0],B[0],k),mix(A[1],B[1],k)-4*dip*k*(1-k),mix(A[2],B[2],k)]
 for(let u=0;u<=8;u++)pts.push(get(u/8))
 b.rope(pts,.032,0x54301c,19,4)
 for(let i=1;i<=n;i++){
 let v=i/(n+1),[x,y,z]=get(v)
 b.rod([x,y,z],[x,y-size,z],.016,0x904524,.018,4)
 lantern(b,g,x,y-size*1.58,z,size*(i%3===0?1.32:1),true,-1)
 }
}
export function lineMesh(root,coords,r=.034,color=0xffb02b){
 let mesh=put(root,new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color,transparent:true,opacity:.94})))
 function setLine(A,B){
 let dir=rv(...B).sub(rv(...A)),len=dir.length()
 if(!mesh.geometry.attributes.position){mesh.geometry.dispose();mesh.geometry=new T.CylinderGeometry(r,r,1,6)}
 mesh.scale.set(1,len,1);mesh.position.copy(rv(...A)).addScaledVector(dir,.5)
 mesh.quaternion.setFromUnitVectors(rv(0,1,0),dir.normalize())
 }
 if(coords)setLine(...coords)
 return {mesh,setLine}
}
