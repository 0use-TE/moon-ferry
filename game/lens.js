import * as T from 'three'
const vertexShader=`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`
function pass(fragmentShader,uniforms){
 let mat=new T.ShaderMaterial({vertexShader,fragmentShader,depthTest:false,depthWrite:false,uniforms})
 let plane=new T.Mesh(new T.PlaneGeometry(2,2),mat);plane.frustumCulled=false
 return plane
}
const combine=`
varying vec2 st;uniform sampler2D beauty,blurred,depth,lights;uniform vec2 px;
uniform float split,menu,film,hi,portrait;
vec2 safe(vec2 uv,float w){
 float p=step(.5,st.x)*.5;
 if(split>.5)uv.x=clamp(uv.x,p+w,p+.5-w);
 return clamp(uv,vec2(w),vec2(1.-w));
}
float luma(vec3 x){return dot(x,vec3(.32,.58,.1));}
vec3 softlight(vec3 a){
 vec3 h=max(vec3(0.),a-.72);
 return min(a,vec3(.72))+.28*(1.-exp(-h*3.31));
}
void main(){
 vec3 c=texture2D(beauty,st).rgb;
 float z=texture2D(depth,st).r;
 float eye=.094*125./(125.-z*(125.-.094));
 float pad=px.x*2.;
 vec3 far=textureLod(blurred,safe(st,pad),.45+portrait*1.192).rgb;
 float defocus=(1.-menu)*smoothstep(13.-portrait*7.,39.-portrait*26.,eye);
 float near=1.-smoothstep(1.2,3.4,eye);
 float focus=defocus*(.411+.18*film+.36*portrait)+near*.42;
 if(z>.9998)focus=.75*portrait;
 c=mix(c,far,focus);
 vec2 uv=safe(st,px.x*12.);
 vec3 glow=textureLod(lights,uv,.41).rgb*.36+textureLod(lights,uv,1.78).rgb*.61+textureLod(lights,uv,3.42).rgb*.76;
 float b=clamp(1.-luma(c)*.53,.24,1.);
 vec2 pos=st;pos.x=mix(st.x,fract(st.x*2.),split);
 float shade=smoothstep(.141,.611,dot(pos-.5,pos-.5));
 c*=mix(vec3(1.),vec3(.867,.952,1.019),defocus);
 c*=1.-shade*mix(.233,.151,menu);
 float L=luma(c);
 vec3 colder=vec3(.936,.992,1.038),amber=vec3(1.057,1.007,.966);
 vec3 tint=mix(colder,amber,smoothstep(.074,.456,L));
 c*=mix(tint,vec3(1.),menu*.49);
 c=mix(vec3(luma(c)),c,1.085);
 c+=glow*vec3(.515,.455,.414)*b*(1.-.51*menu);
 c+=vec3(.0013,.0021,.0043);
 c=softlight(max(c,vec3(0.)));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}
`
const down=`varying vec2 st;uniform sampler2D beauty;uniform vec2 px;
void main(){
 vec2 p=px*.789;
 vec3 c=(texture2D(beauty,st+p).rgb+texture2D(beauty,st-p).rgb+texture2D(beauty,st+p*vec2(1.,-1.)).rgb+texture2D(beauty,st+p*vec2(-1.,1.)).rgb)*.25;
 gl_FragColor=vec4(c,1.);
}`
const bright=`varying vec2 st;uniform sampler2D blurred;
void main(){
 vec3 c=texture2D(blurred,st).rgb;
 float peak=max(max(c.r,c.g),c.b);
 float lum=dot(c,vec3(.295,.57,.135));
 vec3 glow=c*smoothstep(.277,.98,max(peak*.713,lum));
 gl_FragColor=vec4(glow,1.);
}
`
export function createLens(renderer){
 let view=null,camera=new T.Camera()
 let small=new T.WebGLRenderTarget(2,2,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,depthBuffer:false})
 let lights=small.clone()
 let config=-1,lastWidth,lastHeight
 let U={px:{value:new T.Vector2()},beauty:{value:null},depth:{value:null},blurred:{value:small.texture},lights:{value:lights.texture},split:{value:0},film:{value:0},menu:{value:0},portrait:{value:0},hi:{value:0}}
 let reduce=pass(down,U),bloom=pass(bright,U),grade=pass(combine,U)
 function begin(w,h,q){
 if(q===0){renderer.setRenderTarget(null);renderer.setViewport(0,0,w,h);renderer.setScissorTest(false);renderer.clear();return null}
 if(config!==q||w!==lastWidth||h!==lastHeight){
 if(view){view.depthTexture.dispose();view.dispose()}
 const high=q===2&&renderer.extensions.has('EXT_color_buffer_float')
 view=new T.WebGLRenderTarget(w,h,{samples:high?4:2,type:high?T.HalfFloatType:T.UnsignedByteType,
 colorSpace:high?T.LinearSRGBColorSpace:T.SRGBColorSpace,
 depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)})
 U.beauty.value=view.texture;U.depth.value=view.depthTexture
 U.hi.value=high?1:0;U.px.value.set(1/w,1/h)
 small.setSize(Math.round(w/3),Math.round(h/3));lights.setSize(small.width,small.height)
 config=q;lastWidth=w;lastHeight=h
 }
 view.viewport.set(0,0,w,h);view.scissorTest=false;renderer.setRenderTarget(view);renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.clear()
 return view
 }
 function end(w,h,split,title,cine,portrait){
 U.portrait.value=portrait;
 U.split.value=split?1:0;U.menu.value=title?1:0;U.film.value=cine?1:0
 renderer.setRenderTarget(small);renderer.render(reduce,camera)
 renderer.setRenderTarget(lights);renderer.render(bloom,camera)
 renderer.setRenderTarget(null);renderer.setViewport(0,0,w,h);renderer.render(grade,camera)
 }
 return {begin,end}
}
