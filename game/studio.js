import * as T from 'three'
export function polish(group){
 const seen=new Map
 group.traverse(o=>{
 if(!o.isMesh||seen.has(o.material))return
 let mat=o.material;seen.set(mat,1)
 let fibers=mat.name.endsWith('fibers'),felt=mat.name.endsWith('felt'),glass=mat.name.endsWith('glass')
 if(glass){mat.roughness=.78}
 if(!felt&&!fibers&&!glass)return
 mat.customProgramCacheKey=()=>fibers?'tufts':glass?'glass':'felt'
 mat.onBeforeCompile=(shader)=>{
 shader.vertexShader='varying vec3 designPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndesignPoint=position;')
 shader.fragmentShader=`varying vec3 designPoint;
 float textileNoise(vec3 p){
 p=fract(p*vec3(.1031,.1079,.11369));p+=dot(p,p.yxz+19.19);
 return fract((p.x+p.z)*p.y);}
 `+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 weaveView=normalize(vViewPosition);
 float wool=pow(1.0-clamp(abs(dot(normal,weaveView)),0.0,1.0),3.25);
 float film=textileNoise(floor(designPoint*vec3(1740.,1522.,1866.)))-.5;
 float glint=pow(1.-abs(dot(normal,vec3(0.,0.,1.))),4.);
 float nap=max(.0,dot(normal,normalize(vec3(-.32,.88,-.15))));
 float lumi=dot(diffuseColor.rgb,vec3(.28,.55,.17));
 outgoingLight*=1.+film*${glass?'.032':fibers?'.18':'.216'};
 outgoingLight+=${glass?'vec3(.064,.076,.082)':'vec3(.088,.079,.056)'}*(.22+nap)*wool*(.13+1.3*lumi);
 outgoingLight+=vec3(.043,.06,.072)*glint*nap*(.11+lumi);
 ${fibers?'outgoingLight+=diffuseColor.rgb*(.21+nap*.32);':''}
 #include <opaque_fragment>`)
 }
 })
}
const simplex=`
 float hash(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.0973,.1157));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float noise(vec2 p){vec2 i=floor(p);vec2 u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);}
 float fBm(vec2 p){float a=.52,s=0.;mat2 r=mat2(.80,.60,-.60,.80);for(int i=0;i<5;i++){s+=a*noise(p);p=r*p*2.06+vec2(13.,2.);a*=.48;}return s;}
 float bell(vec2 p){return exp(-dot(p,p));}
`
export function studio(scene){
 const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,.99999,1.);}`,
 fragmentShader:simplex+`varying vec2 st;
 void main(){
 vec2 q=st*2.-1.; float g=fBm(q*2.75+vec2(33.,47.)),h=fBm(q*8.41-123.);
 float glow=.34+.9*bell((q-vec2(.067,.21))*vec2(1.16,.98));
 vec3 c=mix(vec3(.009,.041,.069),vec3(.079,.195,.236),(.18+.77*g+.17*h)*glow);
 c+=vec3(.037,.058,.063)*pow(g,2.1)*bell((q-vec2(.33,.66))*2.);
 c+=vec3(.042,.025,.006)*bell((q+vec2(.5,.31))*vec2(4.,2.));
 c+=vec3(.105,.168,.19)*mix(.57,1.3,g)*(1.-smoothstep(.105,.198,length((q-vec2(.192,1.066))*vec2(1.55,1.))));
 c*=1.-.66*smoothstep(.48,1.5,length(q));
 c+=.011*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(c,1.);
 }`,depthWrite:false,depthTest:false}))
 back.frustumCulled=false;back.renderOrder=-100;scene.add(back)
 const uniforms={hasFox:{value:1},hasHare:{value:1},hasBoat:{value:1},gray:{value:0}}
 const floor=new T.Mesh(new T.PlaneGeometry(18,18),new T.ShaderMaterial({
 uniforms,vertexShader:`varying vec3 P;void main(){P=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 fragmentShader:simplex+`varying vec3 P;uniform float hasFox,hasHare,hasBoat,gray;
 void main(){
 vec2 p=P.xz;
 float h0=fBm(p*vec2(35.,43.));
 float h1=noise(p*420.);
 float h2=fBm(p*vec2(4.,7.));
 float grain=(h0*.25+h1*.38+h2*.37);
 float surround=1.-smoothstep(1.12,3.6,length((p+vec2(.14,0.))*vec2(.73,.99)));
 vec3 color=vec3(.023,.045,.079)+(.5*h2+h0)*vec3(.054,.067,.091);
 float sh=.5*hasFox*bell((p-vec2(-.548,.016))/vec2(.59,.32))+.41*hasHare*bell((p-vec2(.436,-.023))/vec2(.435,.24));
 sh+=.53*hasFox*(bell((p-vec2(-.72,.184))/vec2(.16,.149))+bell((p-vec2(-.288,-.031))/vec2(.172,.142))+bell((p-vec2(-.872,-.28))/vec2(.36,.25)));
 sh+=.66*hasHare*(bell((p-vec2(.339,.12))/vec2(.16,.139))+bell((p-vec2(.65,-.1))/vec2(.163,.138)));
 color*=max(.09,1.-sh);
 color+=vec3(.76,.35,.087)*hasBoat*(.65*bell((p-vec2(-.011,.166))/vec2(.32,.15))+.32*bell((p-vec2(0.,.14))/vec2(.59,.33)))*(1.-.96*gray);
 color+=vec3(.64,.204,.024)*hasFox*bell((p-vec2(-.48,.38))/vec2(.4,.41))*.37*(1.-.9*gray);
 color+=vec3(.11,.084,.076)*grain*bell((p-vec2(-.15,.03))/vec2(1.7,.37));
 color*=.53+.91*grain;
 color+=.026*(hash(gl_FragCoord.xy)-.5);
 gl_FragColor=vec4(color,surround);
 }`,transparent:true,depthWrite:false,side:T.FrontSide}))
 floor.rotation.x=-Math.PI/2;floor.position.y=-.005;floor.renderOrder=-50;scene.add(floor)
 let hemi=new T.HemisphereLight(0xfff8f3,0xffebdf,1.87)
 let bank=new T.Group();scene.add(hemi,bank)
 function light(energy,tone,x,y,z){let a=new T.DirectionalLight(tone,energy);a.position.set(x,y,z);bank.add(a);return a}
 light(1.06,0xffe6cb,3,5,7);light(2.74,0xa4e2ff,-2,4,-3);light(2.12,0xffdeb4,3,1,-3);light(.51,0xe7f4ff,-4,1,4)
 let lamp=new T.PointLight(0xff8424,.095,.54,1.68),note=new T.PointLight(0xffad49,.035,.52,1.84)
 lamp.position.set(-.433,.584,.392);note.position.set(.002,.155,.19);scene.add(note,lamp)
 function halo(x,y,z,s,rgb){
 let m=new T.Mesh(new T.PlaneGeometry(s,s),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{tint:{value:new T.Color(rgb)}},vertexShader:`varying vec2 st; void main(){st=uv;vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);p.xy+=position.xy;gl_Position=projectionMatrix*p;}`,fragmentShader:`varying vec2 st;uniform vec3 tint;void main(){float d=length(st-.5)*2.;gl_FragColor=vec4(tint,pow(max(0.,1.-d),3.7));}`}))
 m.position.set(x,y,z);m.renderOrder=5;scene.add(m);return m
 }
 let lampGlow=halo(-.432,.601,.431,.81,0x855214),boatGlow=halo(-.002,.088,.315,1.01,0x845721)
 // sparse motes suspended in the night air
 const g=new T.BufferGeometry(),arr=[],size=[]
 for(let i=0;i<110;i++){
 let u=Math.sin(i*346.874)*334.35,v=Math.sin(i*43.675)*713.5
 let x=u-Math.floor(u),y=v-Math.floor(v)
 arr.push((x-.54)*6,y*2.9-.23,-.78-.79*(i%13)/12)
 size.push(.7+2.9*(x*y))
 }
 g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setAttribute('s',new T.Float32BufferAttribute(size,1))
 let mote=new T.Points(g,new T.ShaderMaterial({vertexShader:`attribute float s;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=s;}`,fragmentShader:`void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.91,.69,.41,max(0.,1.-d*2.)*.52);}`,blending:T.AdditiveBlending,transparent:true,depthWrite:false}))
 scene.add(mote)
 return {set(mode,clay){
 let j=mode!=='Xi',x=mode!=='Jin',boat=mode==='All'
 uniforms.hasFox.value=+j;uniforms.hasHare.value=+x;uniforms.hasBoat.value=+boat;uniforms.gray.value=+clay
 lampGlow.visible=lamp.visible=j&&!clay;boatGlow.visible=note.visible=boat&&!clay;mote.visible=!clay
 },turn(a){bank.rotation.y=a*.83}}
}
