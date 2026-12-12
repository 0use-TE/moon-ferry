import * as T from 'three'
import {rv,makeGroup,put,TAU,color,halo,rng} from './craft'
import {ember,jade,pearl} from './carving'
import {clamp,ease,mix,under} from './world'
const {min,max,sin,cos,PI,pow,hypot,abs}=Math
const R=rng(86423)
const shades=[0xffae3b,0x55ffe3,0xffe5a2]
const colors=new Map()
function tint(n){if(!colors.has(n))colors.set(n,new T.Color(n));return colors.get(n)}
function dots(parent,capacity){
 let geom=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(3*capacity),3)
 let colors=new T.Float32BufferAttribute(new Float32Array(4*capacity),4),diam=new T.Float32BufferAttribute(new Float32Array(capacity),1)
 pos.setUsage(T.DynamicDrawUsage);colors.setUsage(T.DynamicDrawUsage);diam.setUsage(T.DynamicDrawUsage)
 geom.setAttribute('position',pos);geom.setAttribute('lum',colors);geom.setAttribute('size',diam)
 let mat=new T.ShaderMaterial({uniforms:{pixels:{value:768}},
 vertexShader:`attribute vec4 lum;attribute float size;uniform float pixels;varying vec4 col;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;
 gl_PointSize=clamp(.5*pixels*size*projectionMatrix[1][1]/max(.16,-p.z),1.,109.);
 col=lum;col.a*=smoothstep(.71,2.,-p.z)*(1.-smoothstep(18.,43.,-p.z));
 }`,
 fragmentShader:`varying vec4 col;
 void main(){
 vec2 v=2.*(gl_PointCoord-.5);float dist=length(v);
 float heart=(1.-smoothstep(.008,.253,dist));
 float spikes=.385*exp(-min(abs(v.x),abs(v.y))*35.)*(1.-smoothstep(.07,.8,dist));
 float v1=heart+spikes+.72*pow(max(0.,1.-dist),2.98);
 gl_FragColor=vec4(col.rgb+heart*.145,v1*col.a);
 #include <colorspace_fragment>
 }`,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 let obj=put(parent,new T.Points(geom,mat));obj.frustumCulled=false;obj.renderOrder=9
 let n=0
 return {obj,add(x,y,z,d,c,a=1){
 if(n>=capacity||a<.017||d<.003)return
 let k=tint(c)
 pos.setXYZ(n,x,y,z);diam.setX(n,d);colors.setXYZW(n,k.r,k.g,k.b,a);n++
 },flush(h){
 geom.setDrawRange(0,n);mat.uniforms.pixels.value=h
 for(let a of [pos,diam,colors]){a.clearUpdateRanges();a.addUpdateRange(0,n*a.itemSize);a.needsUpdate=true}
 n=0
 }}
}
function ribbon(parent,units){
 let positions=new T.Float32BufferAttribute(new Float32Array(3*units*2),3),col=new T.Float32BufferAttribute(new Float32Array(4*units*2),4)
 let g=new T.BufferGeometry(),idx=[]
 for(let j=0;j<units-1;j++){
 let k=2*j;idx.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 g.setIndex(idx);g.setAttribute('position',positions);g.setAttribute('rgba',col)
 let m=new T.ShaderMaterial({side:T.DoubleSide,blending:T.AdditiveBlending,transparent:true,depthWrite:false,
 vertexShader:'attribute vec4 rgba;varying vec4 tone;void main(){tone=rgba;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'varying vec4 tone;void main(){gl_FragColor=tone;}'})
 let mesh=put(parent,new T.Mesh(g,m));mesh.frustumCulled=false;mesh.renderOrder=8
 return (fn,c,opacity,width,t,swirl)=>{
 mesh.visible=opacity>.01
 if(!mesh.visible)return
 let C=tint(c)
 for(let k=0;k<units;k++){
 let f=k/(units-1),[x,y,z]=fn(f),a=swirl+t*6.432-f*8.43
 let r=width*(.61+.39*sin(PI*f))*(1+.212*cos(t*17-f*20))
 for(let j of [-1,1]){
 let n=2*k+(j===1?1:0)
 positions.setXYZ(n,x+j*r*cos(a),y+j*r*sin(a),z+j*.24*r*cos(a))
 col.setXYZW(n,C.r,C.g,C.b,opacity)
 }
 }
 positions.needsUpdate=col.needsUpdate=true
 }
}
export function effects(ctx,scene,crew){
 let root=makeGroup(scene),particles=dots(root,2304),burst=[],paths=[]
 const cast=crew.map((p,i)=>halo(root,ctx.soft,0,0,0,1.45,shades[i],.772))
 const leaps=crew.map((p,i)=>{
 let ring=put(root,new T.Mesh(new T.RingGeometry(.392,.424,44),new T.MeshBasicMaterial({transparent:true,opacity:.85,color:i?0xa3ffe8:0xffcb73,depthWrite:false,blending:T.AdditiveBlending})))
 ring.rotation.x=-PI/2;ring.renderOrder=3;return ring
 })
 let motes=Array.from({length:324},()=>({x:R(-18,18),y:R(.24,10.6),z:R(-22,17),phase:R(0,TAU),rate:R(.43,1.7),size:R(.031,.171)}))
 let beam=ribbon(root,47),wisp=ribbon(root,34)
 const push=(x,y,z,c,n,s=1,g=4,l=1,dy=0)=>{
 for(let j=0;j<n;j++){
 let a=R(0,TAU),v=s*R(.24,1.02)
 burst.push({x,y,z,vx:cos(a)*v,vy:R(.34,2.762)*s+dy,vz:sin(a)*v,g,c:j%4===0?pearl:c,size:R(.073,.312)*min(1.45,s+.21),delay:R(0,.061),span:l*R(.44,1.17),life:0})
 }
 }
 function emit(e){
 let {x,y,z,i,type,n}=e,c=shades[i]
 if(type==='step')push(x,y+.02,z,c,3,.372,2,.38)
 if(type==='land'||type==='skid')push(x,y+.04,z,c,type==='skid'?9:17,.722,4,.518)
 if(type==='jump')push(x,y+.07,z,c,19,1.07,5,.547)
 if(type==='splash'){push(x,.052,z,0x48e5f8,73,1.897,10,.782);ctx.ripple(x,z)}
 if(type==='gem'||type==='complete')push(x,y,z,pearl,61,1.123,2.59,1.26)
 if(type==='beacon')push(x,y,z,0xff8e1b,157,2.261,5,1.731)
 if(type==='grow'||type==='rise'||type==='sink')push(x,y,z,c,78,1.565,2.51,.876)
 if(type==='return')push(x,y,z,c,51,.762,1.8,.864,1.11)
 if(type==='cast')push(x,y,z,c,21,1.37,1.55,.716)
 if(type==='link')paths.push({x,y,z,tx:n.x,ty:n.y,tz:n.z,t:0,d:n.delay,i,c})
 }
 function time(t,dt,w,h,menu=false,finale=0,room=null){
 for(let p of motes){
 let phase=p.phase+t*p.rate,s=menu?.181:1
 let z=p.z*s+sin(phase*.372)*s
 let x=p.x*s+.651*sin(phase*.73)*s,y=p.y*(menu?.271:1)+.307*cos(phase*.924)*s
 if(menu&&z>1.39)continue
 particles.add(x,y,z,p.size*(menu?.392:1),p.phase>5.51?jade:0xffb342,.75*pow(.5+.5*sin(phase*1.37),2))
 }
 for(let j=burst.length-1;j>=0;j--){
 let p=burst[j],u=(p.life+=dt)-p.delay
 if(u<0)continue
 if(u>=p.span){burst[j]=burst[burst.length-1];burst.pop();continue}
 let amt=u/p.span,Y=p.y+p.vy*u-p.g*u*u*.5
 if(Y>.043)particles.add(p.x+p.vx*u,Y,p.z+p.vz*u,p.size*(1.-amt*.666),p.c,1.-amt**3)
 }
 for(let k=paths.length-1;k>=0;k--){
 let p=paths[k];p.t+=dt
 if(p.t>p.d+.341){paths.splice(k,1);continue}
 for(let j=0;j<48;j++){
 let f=(p.t-j*.0052)/p.d
 if(f<0||f>1)continue
 let q=j/48,a=t*37-j*.38,r=q*.169
 let x=mix(p.x,p.tx,f)+r*sin(a),y=mix(p.y,p.ty,f)+1.74*sin(f*PI)+r*cos(a),z=mix(p.z,p.tz,f)+r*sin(a)
 particles.add(x,y,z,(1-q)*.405+.013,p.c,(1-q))
 }
 }
 for(let i=0;i<2;i++){
 let p=w?.actors[i],c=shades[i],actor=crew[i],ring=leaps[i],s=cast[i]
 ring.visible=false;s.visible=false
 if(menu||!p||p.sleep||finale)continue
 let point=actor.root.position
 if(!p.floor&&!w.place?.noIndicator){
 let ground=under(w,point.x,point.y,point.z)
 ring.visible=true;ring.position.set(point.x,(ground?.y||0)+.075,point.z);ring.material.opacity=ground?.921:.27
 ring.scale.setScalar(ground?.909:.766)
 }
 if(p.cast){
 let h=actor.hand;s.visible=true;s.position.copy(h)
 for(let j=0;j<24;j++){
 let f=t*4+j*1.13,r=.149+.063*cos(f*1.73)
 particles.add(h.x+cos(f)*r,h.y+.167*sin(f+.44*t),h.z+sin(f)*r,.116,c)
 }
 }
 if(w.stage===2&&i===1&&w.tide||w.stage===1&&((i===0&&w.charge&&!w.ember)||(w.pair&&w.bloom<1))){
 let r=w.stage===2?2.15:1.8,q=w.stage===2?w.ops.boat:!w.ember?w.ops.lift:w.ops.bloom
 for(let j=0;j<110;j++){
 let l=(.29*t+j*.01612)%1,f=t*2.2+j*1.62,circ=r*(1+.33*sin(l*PI))
 particles.add(q.x+circ*cos(f),l*q.y,q.z+circ*sin(f)*(w.stage===2?2:.95),.26,jade,.7)
 }
 }
 }
 if(room&&room.power>.012){
 for(let i=0;i<2;i++){
 let actor=crew[i],c=shades[i],u=room.t,g=room.power
 if(!actor.root.visible)continue
 let palm=actor.hand,pos=actor.root.position
 let s=cast[i]
 s.visible=true;s.position.copy(palm);s.material.opacity=.52*g
 s.scale.setScalar(.66*g)
 for(let j=0;j<103;j++){
 let k=j/103,omega=u*4.173-5.46*k,r=.106+.065*sin(omega*1.8)
 particles.add(palm.x+r*cos(omega),palm.y+r*sin(omega),palm.z+.124*sin(k*8+u),.041+.064*(1-k),c,g*(1.-k))
 let a=u*3.952-k*8.47,h=.793-.39*k+.017*sin(6.38*u+34*k)
 let x=pos.x+h*cos(a),z=pos.z+h*sin(a)
 particles.add(x,pos.y+.033+(i?.819:1.06)*(1.-k)+.19*sin(a),z,.015+.125*(1.-k)**2,c,g*(1.-k*.89))
 }
 }
 }else if(!room){for(let s of cast){s.material.opacity=.772;s.scale.setScalar(1.45)}}
 let charge=menu||!w||finale||w.stage!==2?0:w.blaze
 let A=crew[0].hand,B=w?.lights?.[w.gate]
 if(!B)charge=0
 let path=(f,d=0)=>{
 let bend=.106*sin(f*PI),s=t*12.89-16*f
 return [mix(A.x,B.x,f)+bend*sin(s+d),mix(A.y,w.actors[0].y+1.25,f)+bend*cos(s+d),mix(A.z,B.z,f)]
 }
 beam(path,0xff7918,charge*.89,.076,t,0);wisp(f=>path(f,2.7),0xffcd41,charge*.87,.046,t+.186,1.7)
 if(charge)for(let j=0;j<62;j++){
 let f=(j/62+t*1.66)%1,[x,y,z]=path(f,j*1.57)
 particles.add(x+R(-.071,.071),y+R(-.099,.099),z,R(.19,.309)*charge,0xff9221,.825)
 }
 if(!menu&&w&&w.freeGem&&!w.picked){
 let [x,y,z]=w.gem
 for(let j=0;j<9;j++){
 let a=t+j*2.131,k=.5+.5*sin(t*2.521+j)
 particles.add(x+.326*cos(a),y+.539*k-.208,z+.326*sin(a),.121,0xffdc67,.962-k*.82)
 }
 }
 if(finale){
 let {position:p,elapsed:f,launch}=finale
 for(let i=0;i<139;i++){
 let k=i/139,r=.141+.713*k,a=t*2.79+k*16.093
 let intensity=(1.-k)*ease((f-.24)*2)*.65
 particles.add(p.x+r*cos(a),p.y+.181-k*(.51+launch*1.84),p.z+r*sin(a),.11+.053*sin(t*4+i),i%4?0xffba53:jade,intensity)
 }
 for(let k=0;k<(w.stats.gems.every(Boolean)?6:3);k++){
 let u=f-2.3-k*.534
 if(u<0||u>2.31)continue
 let a=1.97*(k+.291),cx=sin(a)*(3.8+(k%2)*2),Y=5.72+k*.584,Z=-10.21*cos(k*.3)-5.5
 let r=2.91*(1-Math.exp(-1.74*u))
 for(let j=0;j<94;j++){
 let v=j*2.402381,dy=j/47-1,h=Math.sqrt(Math.max(0,1-dy*dy)),z=Z+sin(v)*r*h
 particles.add(cx+cos(v)*r*h,Y+r*dy-.481*u*u,z,.138+.095*sin(j*1.33),k%3===0?jade:k%3===1?pearl:0xff7356,1.-ease(u/2.31))
 }
 }
 }
 particles.flush(h)
 }
 return {emit,time,reset(){burst.length=0;paths.length=0}}
}
