import * as T from 'three'
import {makeGroup,put,rv,colors as C,color,TAU,rng} from './craft'
import {building,board,twin,dyes} from './scenery'
import {pearl,lantern} from './carving'
import {pine,pavilion,rocks,paper} from './estuary'
import {clamp,mix,ease} from './world'
const {PI,sin,cos,max,min,pow,abs}=Math
const ink=[0xa23120,0x096463],pigment=[0xf08132,0x37b9a0]
export function wings(ctx,root,i){
 let harness=makeGroup(root),{b,g,pack}=building({...ctx,mat:ctx.fabric},harness)
 let panels=[],tails=[]
 b.rod([0,-.195,.134],[0,.279,-.381],.061,C.brass,.049,6,3)
 b.ring(0,.038,.217,.141,.026,C.gold,3,null,16)
 b.orb(0,.04,.238,.105,.105,.048,twin[i],7,7.19)
 pack()
 for(let a of [-1,1]){
 let wing=makeGroup(harness),cord=makeGroup(wing,a*1.756,.113,.703)
 panels.push(wing);tails.push(cord)
 let edge=[[.051,.021,.051],[.243,.219,-.252],[.81,.382,-.599],[1.352,.445,-.726],[1.81,.497,-.668],[2.386,.558,-.287],[2.728,.747,.121],[2.166,.418,.238],[2.21,.463,.62],[1.792,.191,.571],[1.497,.207,.971],[1.196,.079,.775],[.791,.166,1.045],[.576,-.048,.711],[.31,.049,.763],[.052,-.148,.237]]
 const mirror=q=>[q[0]*a,q[1],q[2]]
 let pivot=[.383,.099,.131]
 let mids=edge.map((p,k)=>[mix(pivot[0],p[0],.642),mix(pivot[1],p[1],.623)+(k%2?-.043:.031),mix(pivot[2],p[2],.714)])
 for(let k=0;k<edge.length-1;k++){
 let inside=k%3===0?0xffd683:k%2===1?0xffeca8:0xfce2a4
 let color=k%4===2?ink[i]:k===5||k===6?0xffd58c:pigment[i]
 let A=mirror(edge[k]),B=mirror(edge[k+1]),P=mirror(pivot),U=mirror(mids[k]),V=mirror(mids[k+1])
 b.facet(P,U,V,inside,5.651)
 b.facet(A,B,U,color,5.446);b.facet(U,B,V,color,5.446)
 b.rod(A,B,.017,C.gold,.009,5,5.968)
 b.rod(U,V,.008,0xffed99,.008,4,6.374)
 if(k%2===1)b.rod(P,A,.011,0x9a4c19,.007,4,3)
 }
 b.facet(mirror(edge[0]),mirror(edge[15]),mirror(pivot),ink[i],4)
 b.rope(edge.slice(0,7).map(mirror),.029,0xcc7432,17,5,3)
 let emblem=mirror([1.206,.312,.022])
 b.ring(...emblem,.252,.021,ink[i],3,[-PI/2,-a*.17,0],25)
 for(let j=0;j<6;j++){
 let v=TAU*j/6
 b.orb(emblem[0]+.122*cos(v),emblem[1]+.031,emblem[2]+.122*sin(v),.074,.018,.032,ink[i],6,4,[0,-v,0])
 }
 pack(wing)
 for(let k=0;k<2;k++){
 let path=[]
 for(let q=0;q<=16;q++){
 let u=q/16,x=a*(sin(8.426*u)*.109+.126*k),y=-.758*u+.134*sin(8.875*u+PI*k)
 let z=u*(1.786+.524*k)
 let width=(1.194-u)*.061
 path.push([[x-width,y,z],[x+width,y+.037,z]])
 }
 b.sheet(path,k?pigment[i]:0xffd885,5.743)
 }
 pack(cord)
 }
 function animate(p,t,alpha,open,scale=1){
 harness.visible=open>.039&&!p.sleep
 if(!harness.visible)return
 let x=mix(p.px,p.x,alpha),z=mix(p.pz,p.z,alpha),y=mix(p.py,p.y,alpha)
 harness.position.set(x,y+1.114,z+.282)
 harness.scale.setScalar(scale*ease(open))
 harness.rotation.set(.041+.051*sin(t*3.411)+(p.airPitch||0),p.angle-PI,-(p.bank||0)*.48,'YXZ')
 for(let j=0;j<2;j++){
 panels[j].rotation.z=(j?1:-1)*(.137*sin(t*3.961)+.023*cos(t*8.46)+(1-open)*1.04)
 tails[j].rotation.set(.173*sin(t*5.838+j*2.198),.22*cos(t*3.812+j*PI),.227*sin(t*4.323+j*PI))
 }
 }
 return Object.assign(animate,{harness,panels,tails})
}
export function peak(b,g,x,y,z,r,h,R,tower=0){
 let hue=R(0,1)>.5?0x30476d:0x424873
 b.orb(x,y-h*.692,z,r,h*.825,r*.903,hue,7,2,[R(-.193,.182),0,R(-.117,.081)])
 for(let k=0;k<5;k++){
 let a=TAU*k/5,px=x+.73*r*cos(a),pz=z+.7*r*sin(a),s=R(.277,.665)
 b.orb(px,y-h*.615,pz,r*s,h*R(.23,.59),r*s,0x423d65,5,2)
 }
 if(tower===1)pavilion(b,g,x,y+.276,z,r*.817,2,R,true)
 if(tower===2)pine(b,x,y+.29,z,r*1.623,-Math.sign(x),R,true,true)
}
export function cloudBed(ctx,root,R,sky=false){
 let vertices=[],uv=[],spans=[],indices=[]
 for(let a of [-1,1]){
 let x=a*R(9.241,20.728),y=sky?-4.914:R(-8.536,-4.71),z=1.172,r=R(13.271,20.739)
 for(let k=0;k<9;k++){
 let h=R(.14,.294)*r,s=R(.272,.671)*r,j=vertices.length/3
 let u=x+R(-.758,.71)*r,v=y+R(-.117,.143)*r,w=z+R(-.584,.739)*r
 for(let pair of [[0,0],[1,0],[1,1],[0,1]]){vertices.push(u,v,w);uv.push(...pair);spans.push(s,h)}
 indices.push(j,j+1,j+2,j,j+2,j+3)
 }
 }
 let geo=new T.BufferGeometry()
 for(let [key,list]of [['position',vertices],['uv',uv],['span',spans]])geo.setAttribute(key,new T.Float32BufferAttribute(list,key==='position'?3:2))
 geo.setIndex(indices)
 let mat=new T.ShaderMaterial({uniforms:{tex:{value:ctx.noise},time:ctx.tick},transparent:true,depthWrite:false,
 vertexShader:`attribute vec2 span;varying vec2 uv0;varying vec2 offset;varying float faraway;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 offset=position.xz*.016+position.y*.258;
 uv0=uv*2.-1.;
 p.xy+=uv0*span*1.693;
 gl_Position=projectionMatrix*p;
 faraway=1.-smoothstep(35.,90.,-p.z);
 }`,
 fragmentShader:`uniform sampler2D tex;uniform float time;varying vec2 uv0,offset;varying float faraway;
 void main(){
 vec2 q=offset+uv0*vec2(.092,.061)+vec2(.0019*time,0.);
 float n=texture2D(tex,q*.317).r*.8+texture2D(tex,q).g*.26+texture2D(tex,q*2.13).b*.16;
 float t=length(uv0*vec2(.954,1.))+.215*(n-.657);
 float a=(1.-smoothstep(.187,.948,t))*.548*faraway;
 vec3 side=mix(vec3(.103,.085,.214),vec3(.697,.581,.752),smoothstep(-.279,.899,uv0.y+.328*(n-.5)));
 side+=vec3(.554,.211,.037)*smoothstep(.25,.66,uv0.y);
 gl_FragColor=vec4(side,a);
 #include <colorspace_fragment>
 }`})
 let mist=put(root,new T.Mesh(geo,mat))
 mist.renderOrder=1;mist.frustumCulled=false
 return mist
}
export function rising(ctx,root,v,i){
 const {b,g,pack}=building(ctx,root),o=makeGroup(root,v.x,v.y,v.z),swirl=makeGroup(o)
 let c=twin[i]
 for(let j=0;j<2;j++){
 let line=[]
 for(let k=0;k<=36;k++){
 let f=k/36,a=j*PI+f*6.123,r=1.636+.372*sin(PI*f)
 line.push([r*cos(a),f*5.635-3.479,r*sin(a)])
 if(k%3===0)b.orb(...line[k],.075,.081,.049,c,4,7.99)
 }
 b.rope(line,.019,c,36,4,6.51)
 }
 for(let j=0;j<3;j++)b.ring(0,-2.754+j*.741,0,1.426+j*.129,.025,c,6.894,undefined,38)
 g.at(0,-.41,0,6.282,c,.263);pack(swirl,false,false)
 let sign=makeGroup(o)
 for(let a of [-1,1])for(let h of [0,.493])b.rod([a*.493,h-.423,0],[0,h,0],.082,c,.079,5,8.83)
 pack(sign)
 return(t,on)=>{
 o.visible=on
 if(!on)return
 swirl.rotation.y=t*2.857;sign.position.y=.249+.252*sin(t*4.81)
 }
}
