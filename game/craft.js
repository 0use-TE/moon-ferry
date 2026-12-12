import * as T from 'three'
const {PI,sin,cos,pow,max,min,hypot}=Math
export const V=T.Vector3,TAU=2*PI,rv=(x,y,z)=>new V(x,y,z)
export const put=(g,a,x=0,y=0,z=0,s=1)=>{a.position.set(x,y,z);a.scale.setScalar(s);g.add(a);return a}
export const makeGroup=(g,x=0,y=0,z=0,s=1)=>put(g,new T.Group(),x,y,z,s)
export function rng(seed=3721){
 let s=seed>>>0
 return (a=0,b=1)=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return a+(b-a)*s/4294967296}
}
export const colors={brass:0xd89c49,gold:0xfdd082,dark:0x342138,bark:0x432b2a,heart:0x903f2a,crimson:0xb13c22,slate:0x344959,bronze:0x915232,sea:0x68cbbc,reed:0x729355,zinc:0x576978,porcelain:0xdcd6ad}
const geos=new Map(),tones=new Map()
const cache=(s,f)=>{if(!geos.has(s))geos.set(s,f());return geos.get(s)}
const getC=c=>{if(c.isColor)return c;if(!tones.has(c))tones.set(c,new T.Color(c));return tones.get(c)}
export const color=(c,a=1)=>getC(c).clone().multiplyScalar(a)
const eye=new T.Quaternion(),up=rv(0,1,0),vec=a=>a.isVector3?a:rv(...a)
const orient=a=>!a?eye:a.isQuaternion?a:new T.Quaternion().setFromEuler(Array.isArray(a)?new T.Euler(...a):new T.Euler(0,a,0))
const P=rv(),N=rv(),origin=rv(),unit=rv(1,1,1)
function geometry(p,idx){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(idx);g.computeVertexNormals();return g
}
function board(w,h,d,b){
 const p=[],idx=[]
 const rim=(y,a)=>{
 let x=w/2-a,z=d/2-a,t=b*.63
 return [[-x+t,y,-z],[-x,y,-z+t],[-x,y,z-t],[-x+t,y,z],[x-t,y,z],[x,y,z-t],[x,y,-z+t],[x-t,y,-z]]
 }
 let A=rim(-h/2,b*.7),B=rim(-h/2+b,0),C=rim(h/2-b,0),D=rim(h/2,b*.7)
 function panel(q){let k=p.length/3;for(let v of q)p.push(...v);for(let i=1;i<q.length-1;i++)idx.push(k,k+i,k+i+1)}
 panel(D);panel([...A].reverse())
 for(let [u,v] of [[A,B],[B,C],[C,D]])for(let i=0;i<8;i++){let j=(i+1)%8;panel([u[i],u[j],v[j],v[i]])}
 return geometry(p,idx)
}
export class Craft{
 constructor(){this.reset()}
 reset(){this.p=[];this.n=[];this.hue=[];this.surface=[];this.mask=null;this.idx=[]}
 add(g,c,m=0,o=origin,s=unit,q=eye){
 let {position:v,normal:n}=g.attributes,k=this.p.length/3,C=getC(c)
 for(let i=0;i<v.count;i++){
 P.fromBufferAttribute(v,i).multiply(s).applyQuaternion(q).add(o)
 N.fromBufferAttribute(n,i).divide(s).normalize().applyQuaternion(q)
 this.p.push(P.x,P.y,P.z);this.n.push(N.x,N.y,N.z)
 this.hue.push(C.r,C.g,C.b);this.surface.push(m)
 if(m<0){if(!this.mask)this.mask=new Map();let uv=g.attributes.uv;this.mask.set(k+i,uv.getX(i)+2*uv.getY(i))}
 }
 if(g.index)for(let i of g.index.array)this.idx.push(k+i)
 else for(let i=0;i<v.count;i++)this.idx.push(k+i)
 return this
 }
 box(x,y,z,w,h,d,c,b=0,m=1,r=null){
 b=min(b,w*.29,h*.33,d*.29)
 if(b>.003){
 let g=cache([w,h,d,b].map(x=>x.toFixed(3)).join('/'),()=>board(w,h,d,b))
 return this.add(g,c,m,rv(x,y,z),unit,orient(r))
 }
 return this.add(cache('box',()=>new T.BoxGeometry()),c,m,rv(x,y,z),rv(w,h,d),orient(r))
 }
 orb(x,y,z,w,h,d,c,n=8,m=0,r=null){
 return this.add(cache('o'+n,()=>n<5?new T.IcosahedronGeometry(1,0):new T.SphereGeometry(1,n,Math.ceil(n*.56))),c,m,rv(x,y,z),rv(w,h,d),orient(r))
 }
 pillar(x,y,z,bot,top,h,c,n=12,m=1,r=null){
 let k=top/max(.00001,bot)
 let g=cache('tube'+n+'|'+k.toFixed(3),()=>new T.CylinderGeometry(k,1,1,n,1))
 return this.add(g,c,m,rv(x,y,z),rv(bot,h,bot),orient(r))
 }
 rod(a,b,r,c,r2=r,n=7,m=1){
 a=vec(a);b=vec(b);let mid=a.clone().lerp(b,.5),d=b.clone().sub(a),h=d.length()
 if(h<.0001)return this
 return this.pillar(mid.x,mid.y,mid.z,r,r2,h,c,n,m,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
 }
 rope(points,r,c,seg=12,n=5,m=0,loop=false){
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(points.map(vec),loop),seg,r,n,loop)
 this.add(g,c,m);g.dispose();return this
 }
 ring(x,y,z,r,rad,c,m=3,rot=[-PI*.5,0,0],n=32,a=TAU){
 let g=cache('ring'+n+'|'+(rad/r).toFixed(4)+'|'+a.toFixed(3),()=>new T.TorusGeometry(1,rad/r,6,n,a))
 return this.add(g,c,m,rv(x,y,z),rv(r,r,r),orient(rot))
 }
 facet(a,b,c,col,m=0){
 let p=vec(a),q=vec(b),r=vec(c),n=q.clone().sub(p).cross(r.clone().sub(p)).normalize(),C=getC(col),k=this.p.length/3
 for(let v of [p,q,r]){this.p.push(v.x,v.y,v.z);this.n.push(n.x,n.y,n.z);this.hue.push(C.r,C.g,C.b);this.surface.push(m)}
 this.idx.push(k,k+1,k+2);return this
 }
 sheet(grid,c,m=0,flip=false,gradient=null){
 let rows=grid.length,cols=grid[0].length,p=[],idx=[]
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
 let v=grid[i][j];if(v.isVector3)p.push(v.x,v.y,v.z);else p.push(...v)
 if(i&&j){let f=i*cols+j,e=f-1
 if(flip)idx.push(f,e-cols,e,f,f-cols,e-cols);else idx.push(e,e-cols,f,e-cols,f-cols,f)}
 }
 let off=this.hue.length,g=geometry(p,idx);this.add(g,c,m);g.dispose()
 if(gradient)for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
 let C=getC(gradient(i/(rows-1),j/(cols-1))),k=off+(i*cols+j)*3
 this.hue[k]=C.r;this.hue[k+1]=C.g;this.hue[k+2]=C.b
 }
 return this
 }
 flush(parent,mat,x=0,y=0,z=0){
 if(!this.idx.length)return null
 let geo=new T.BufferGeometry()
 for(let [key,ar] of [['position',this.p],['normal',this.n],['color',this.hue],['surface',this.surface]])geo.setAttribute(key,new T.Float32BufferAttribute(ar,key==='surface'?1:3))
 if(this.mask){
 let a=new Uint8Array(this.surface.length*2)
 for(let [k,q] of this.mask){a[k*2]=(q%2)*255;a[k*2+1]=(q>=2?255:0)}
 geo.setAttribute('uv',new T.BufferAttribute(a,2,true))
 }
 geo.setIndex(this.idx);geo.computeBoundingSphere()
 let mesh=put(parent,new T.Mesh(geo,mat),x,y,z);mesh.receiveShadow=true;mesh.castShadow=true
 this.reset();return mesh
 }
}
export function noiseMap(){
 let a=new Uint8Array(256*256*4),r=rng(26575)
 for(let i=0;i<a.length;i++)a[i]=r()*256
 let t=new T.DataTexture(a,256,256,T.RGBAFormat)
 t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
 return t
}

export function studioMat(tex,remote=false){
 let m=remote?new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}):new T.MeshStandardMaterial({vertexColors:true,roughness:.81,metalness:.035,side:T.DoubleSide})
 const cutPlane={value:new T.Vector3()},sun={value:0}
 m.userData.cut=cutPlane;m.userData.sun=sun
 m.customProgramCacheKey=()=>remote?'distant':'ink'
 m.onBeforeCompile=s=>{
 s.uniforms.pulp={value:tex};s.uniforms.cutPlane=cutPlane;s.uniforms.sun=sun
 let prefix='varying vec3 paperCoord;varying float varnish;varying vec2 sash;\n'
 s.vertexShader=prefix+'attribute float surface;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npaperCoord=position;varnish=surface;sash=uv;')
 s.fragmentShader=prefix+'uniform sampler2D pulp;uniform vec3 cutPlane;uniform float sun;\n'+s.fragmentShader
 s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 if(cutPlane.z>.05){
 float diff=cutPlane.z-vViewPosition.z;
 float z=max(.2,vViewPosition.z);
 vec2 disp=(vViewPosition.xy/z-cutPlane.xy/cutPlane.z)*cutPlane.z;
 float f=length(disp*vec2(1.1,.794));
 float cut=(1.-smoothstep(1.25,2.04,f))*smoothstep(.53,1.21,diff);
 ${remote?'cut=max(cut,smoothstep(.7,1.28,diff));':'cut=max(cut,smoothstep(cutPlane.z-.96,cutPlane.z-.49,diff));'}
 if(!(vViewPosition.z<cutPlane.z-1.18||f<1.22))cut=0.;
 cut*=1.-smoothstep(1.07,1.344,disp.y);
 float threshold=fract(52.982*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
 if(cut>threshold)discard;
 }
 vec3 pp=paperCoord;
 vec2 p0=vec2(pp.x+.397*pp.y,pp.z+.916*pp.y);
 vec3 tooth=texture2D(pulp,p0*vec2(.564,.837)).rgb;
 float broad=texture2D(pulp,p0*.01946).r;
 float dust=(tooth.r+tooth.g+tooth.b)/3.-.5;
 float amount=.32;
 ${remote?'':`if(varnish>.5 && varnish<1.5){
 vec2 p1=vec2(pp.x+.08*pp.y,pp.z+.94*pp.y);
 float knot=texture2D(pulp,vec2(p1.x*.006,p1.y*.035)).b;
 vec3 fiber=texture2D(pulp,vec2(p1.x*.039,p1.y*.434+.005*(knot+broad))).rgb;
 float stripe=sin(117.*p1.y+4.49*knot+4.*broad);
 diffuseColor.rgb*=1.+.23*(knot-.52)+.36*(fiber.r-.51)+.16*(fiber.g-.52)+.045*stripe;
 } else if(varnish>1.5&&varnish<2.5){
 vec3 lith=texture2D(pulp,p0*.124).rgb;
 diffuseColor.rgb*=.86+.26*lith.b+.21*(lith.g-.45);
 amount=.47;
 }else if(varnish>3.5&&varnish<5.5){
 float strips=sin((pp.y+pp.x*.32+pp.z*.3)*339.3);
 diffuseColor.rgb*=.958+.042*strips;
 amount=.55;
 }`}
 diffuseColor.rgb*=1.+amount*dust+.222*(broad-.49);
 `)
 .replace('#include <opaque_fragment>',`
 float ink=1.-sun;
 vec3 shade=vec3(.68,.81,.914);
 ${remote?'shade=vec3(.41,.586,.748);':''}
 float lightness=smoothstep(5.4,6.64,abs(varnish));
 outgoingLight*=mix(vec3(1.),shade,ink*(1.-.9*lightness));
 ${remote?'outgoingLight=mix(outgoingLight,vec3(.014,.079,.114),smoothstep(12.,44.,vViewPosition.z)*.46);':''}
 #include <opaque_fragment>`)
 .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(varnish>2.5 && varnish<3.5)roughnessFactor=.36;')
 .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(varnish>2.5 && varnish<3.5)metalnessFactor=.39;')
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(varnish<0.){
 vec2 tile=sash;
 vec2 edge=min(tile,1.-tile);
 vec2 aa=max(vec2(.009),fwidth(tile)*.45);
 vec2 grid=abs(fract(tile*vec2(3.,2.)+.5)-.5)/vec2(3.,2.);
 float muntin=smoothstep(.021-aa.x,.021+aa.x,grid.x)*smoothstep(.024-aa.y,.024+aa.y,grid.y);
 float pane=smoothstep(.049-aa.x,.049+aa.x,edge.x)*smoothstep(.073-aa.y,.073+aa.y,edge.y);
 float interior=pane*(.067+.933*muntin);
 vec3 lamp=diffuseColor.rgb*(-varnish-5.3);
 lamp*=.65+.91*max(0.,1.-2.18*length((tile-vec2(.47,.32))*vec2(1.,.69)));
 lamp*=mix(vec3(1.08,.75,.61),vec3(1.22,1.15,.79),interior);
 diffuseColor.rgb=mix(vec3(.064,.019,.009),diffuseColor.rgb,interior);
 totalEmissiveRadiance+=lamp*interior;
 }
 if(varnish>5.5){totalEmissiveRadiance+=diffuseColor.rgb*(varnish-5.3);}
 if(varnish>4.5 && varnish<5.5)totalEmissiveRadiance+=diffuseColor.rgb*.34;
 `)
 }
 return m
}
export function glowTexture(hard=false){
 let n=96,a=new Uint8Array(n*n*4)
 for(let i=0;i<n*n;i++){
 let d=hypot((i%n+.5)/n-.5,(Math.floor(i/n)+.5)/n-.5)*2
 let t=hard?Math.min(1,1.7*pow(max(0,1-d*d),3)):pow(max(0,1-d),3.55)
 a[i*4]=a[i*4+1]=a[i*4+2]=255;a[i*4+3]=Math.round(255*t)
 }
 const tex=new T.DataTexture(a,n,n,T.RGBAFormat)
 tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.needsUpdate=true;return tex
}
export function halo(parent,texture,x,y,z,width,tint,alpha=.65){
 let m=new T.SpriteMaterial({map:texture,color:tint,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:alpha,toneMapped:false})
 const obj=put(parent,new T.Sprite(m),x,y,z,width)
 obj.renderOrder=4;return obj
}
export function shade(parent,texture,w,d,opacity=.73,col=0x091221){
 let m=new T.MeshBasicMaterial({map:texture,color:col,depthWrite:false,transparent:true,opacity,polygonOffset:true,polygonOffsetFactor:-2})
 let mesh=put(parent,new T.Mesh(new T.PlaneGeometry(w,d),m));mesh.rotation.x=-PI/2;mesh.renderOrder=1
 return mesh
}
// Add many light coronas using a single indexed draw. Quad billboards are sized
// in world units and rendered after the opaque miniature set.
export class Glows{
 constructor(){this.a=[]}
 at(x,y,z,span,c,alpha=.78){this.a.push(x,y,z,span,c,alpha)}
 flush(group){
 if(!this.a.length)return
 let v=[],s=[],colors=[],uv=[],indices=[]
 for(let i=0;i<this.a.length;i+=6){
 let [x,y,z,w,tint,a]=this.a.slice(i,i+6),c=getC(tint),k=v.length/3
 for(let [u,t] of [[0,0],[1,0],[1,1],[0,1]]){
 v.push(x,y,z);uv.push(u,t);s.push(w)
 colors.push(c.r,c.g,c.b,a)
 }
 indices.push(k,k+1,k+2,k,k+2,k+3)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('span',new T.Float32BufferAttribute(s,1));g.setAttribute('tint',new T.Float32BufferAttribute(colors,4))
 g.setIndex(indices)
 let mat=new T.ShaderMaterial({vertexShader:`varying vec2 st;attribute vec4 tint;attribute float span;varying vec4 c;
 void main(){st=uv;vec4 v=modelViewMatrix*vec4(position,1.);c=tint;
 c.a*=1.-smoothstep(24.,72.,-v.z);
 v.xy+=(uv-.5)*span*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*v;}`,
 fragmentShader:`varying vec2 st;varying vec4 c;
 void main(){float d=2.*length(st-.5);gl_FragColor=vec4(c.rgb,c.a*pow(max(0.,1.-d),3.65));
 #include <colorspace_fragment>
 }`,blending:T.AdditiveBlending,depthWrite:false,transparent:true})
 let obj=put(group,new T.Mesh(g,mat));obj.renderOrder=4
 return obj
 }
}
