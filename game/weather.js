import * as T from 'three'
import {makeGroup,TAU,rng,color,colors as C,put} from './craft'
import {building} from './scenery'
import {clamp,mix,ease} from './world'
const {sin,cos,PI,pow,max,min}=Math
// Merged, seeded foliage. Branches really fork at the ends of their parents
// so the close silhouette also works when the camera travels above the trees.
export function blossom(b,x,y,z,h,side,r,tints=[0xe98898,0xfeacc3,0xd44668,0xf7698b]){
 const m=side*h,at=(u,v,w)=>[x+m*u,y+v*h,z+w*h]
 let root=at(0,0,0),a=at(.09,.33,.027),v=at(-.018,.6,.091)
 b.rod(root,a,h*.074,0x492333,h*.057)
 b.rod(a,v,h*.059,0x5f3235,h*.039)
 for(let j=0;j<6;j++){
 let s=j*2.39,l=r(.2,.421),q=at(sin(s)*l,.65+r(-.18,.24),cos(s)*l),p=j%3?v:a
 b.rod(p,q,.023*h,0x583238,h*.011)
 for(let k=0;k<3;k++){
 let head=[q[0]+r(-.112,.111)*h,q[1]+r(.051,.225)*h,q[2]+r(-.111,.117)*h]
 b.rod(q,head,.011*h,0x733f33,.003*h,5)
 let R=h*r(.116,.209)
 b.orb(...head,R,R*r(.56,.8),R*.973,color(tints[(j+k)%4],r(.74,1.193)),5,2,[0,r(0,6),r(-.52,.512)])
 }
 }
}
// Short-lived starbursts with radial streaks and gravity. No per-particle meshes.
export function fireworks(ctx,root,n=5,size=1,seed=7924){
 let rand=rng(seed),sparks=[],last=0,{b,g,pack}=building(ctx,root)
 for(let j=0;j<n;j++){
 let parent=makeGroup(root),c=[0xffcd45,0xff5748,0xff8fbe,0x3efbe6,0xa4b4ff][j%5]
 for(let k=0;k<61;k++){
 let a=TAU*k/61,s=sin(a),v=cos(a),depth=rand(-.56,.56)
 let r=rand(1.71,3.041),p=(u)=>[u*s,u*v,u*depth],shade=k%4?c:0xfff0a8
 b.rod(p(r-rand(.125,.665)),p(r),.012,shade,.033,4,7.786)
 g.at(...p(r),.481,shade,.624)
 }
 for(let k=0;k<20;k++){
 let a=k*TAU/20
 g.at(1.238*sin(a),1.238*cos(a),rand(-1,1),.313,0xffef96,.846)
 }
 pack(parent,false,false)
 parent.visible=false
 sparks.push({parent,t:-10,mag:1})
 }
 function burst(x,y,z,t,mag=1){
 let o=sparks[last++%n]
 Object.assign(o,{x,y,z,t,mag})
 }
 function animate(t){
 for(let o of sparks){
 let a=t-o.t,u=o.parent
 u.visible=a>=0&&a<1.33
 if(!u.visible)continue
 let stretch=1-pow(1-clamp(a/1.347),3),drop=1-ease((a-.853)/.489)
 u.position.set(o.x,o.y+size*(1.44*a-1.958*a*a),o.z)
 let radius=max(.001,stretch*drop*size*o.mag)
 u.scale.set(radius,radius*(1-.124*a),radius)
 u.rotation.set(-.36*sin(a*1.296),.18*cos(a*1.257),.175*a)
 }
 }
 return {burst,animate}
}
// Wind-driven petals, motes or droplets. Vertex motion happens on the GPU.
// Re-centering at the camera reuses the same volume over a long course.
export function shower(root,{seed=6,n=580,sx=33,sy=18,sz=42,wind=.89,down=.87,r=.092,len=1.5,
 tint=0xff9bac,opacity=.89,round=false,sway=1.3}={}){
 const random=rng(seed),v=[],uv=[],base=[]
 for(let i=0;i<n;i++){
 let x=random(-.5,.5),y=random(-.5,.5),z=random(-.5,.5),f=random(.561,1.39)
 for(let [u,w]of [[-1,-1],[1,-1],[-1,1],[1,-1],[1,1],[-1,1]]){
 v.push(x*sx,y*sy,z*sz);uv.push(u,w);base.push(f)
 }
 }
 let geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(v,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('size',new T.Float32BufferAttribute(base,1))
 let uniforms={t:{value:0},centre:{value:new T.Vector3()},space:{value:new T.Vector3(sx,sy,sz)},
 wind:{value:wind},down:{value:down},tint:{value:new T.Color(tint)},opacity:{value:opacity},
 ell:{value:len},r:{value:r},sway:{value:sway},disk:{value:round?1:0}}
 let m=new T.ShaderMaterial({uniforms,side:T.DoubleSide,depthWrite:false,transparent:true,
 vertexShader:`uniform float t,wind,down,r,ell,sway; uniform vec3 centre,space;
 attribute float size; varying vec2 coord; varying float amount;
 void main(){
 vec3 p=position;
 float a=t*size+position.x*.66;
 p+=vec3(wind*t+.75*sway*sin(1.34*a), -size*down*t, sway*cos(a));
 p=mod(p-centre+.5*space,space)-.5*space;
 amount=(1.-smoothstep(.28,.5,abs(p.y)/space.y))*(1.-smoothstep(.28,.5,abs(p.z)/space.z));
 vec4 eye=viewMatrix*vec4(p+centre,1.);
 amount*=smoothstep(1.7,7.,-eye.z)*(.7+.3*sin(a));
 float spin=ell>3.?.08:a;
 float u=cos(spin),v=sin(spin);
 coord=uv;
 eye.xy+=mat2(u,v,-v,u)*vec2(uv.x,uv.y*ell)*r*size;
 gl_Position=projectionMatrix*eye;}`,
 fragmentShader:`uniform float opacity,disk;uniform vec3 tint;varying vec2 coord; varying float amount;
 void main(){
 float dist=mix(abs(coord.x)+.85*abs(coord.y),dot(coord,coord),disk);
 gl_FragColor=vec4(tint,opacity*amount*(1.-smoothstep(.34,1.,dist)));
 #include <colorspace_fragment>
 }`})
 let mesh=put(root,new T.Mesh(geometry,m))
 mesh.renderOrder=32;mesh.frustumCulled=false
 return (t,x,y,z)=>{uniforms.t.value=t;uniforms.centre.value.set(x,y,z)}
}
