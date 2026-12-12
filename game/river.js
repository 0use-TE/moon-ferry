import * as T from 'three'
import {noiseMap,studioMat,glowTexture,TAU,rv} from './craft.js'
const {sin,cos,min,max,PI}=Math
// The light sources change with each part of the journey. A shared sky
// uniform keeps the reflection, atmospheric perspective and backdrop in sync.
//                 fog        edge        ambient    horizon    haze        density   water tint (linear)
const weather={
 words:         [0x50558a,0xfab8ff,0xd4ceff,0x8567b0,.27,.023,[1.9,.74,1.26]],
 swing:         [0x3a6586,0x92e1dc,0xbbdeee,0x699bc6,.23,.019,[1,1.17,1.13]],
 dragon:        [0x994959,0xff9577,0xffded0,0xf98564,.48,.024,[3.41,.61,.77]],
 1:             [0x1e686b,0x68efcf,0xcdffef,0x3c9da5,.36,.023,[.41,1.45,.83]],
 lily:          [0x2a6570,0x9cf2e8,0xd4ecff,0x3a9e8b,.26,.033,[.46,1.35,1.24]],
 deep:          [0x10547a,0x5eefff,0xa4eaff,0x063a62,1,.038,[.24,.82,1.65]],
 3:             [0x91505e,0xffbd86,0xffded4,0xb74459,.34,.023,[2.66,.61,.89]],
 festival:      [0x56296a,0xff927b,0xffd1e0,0xab437e,.26,.017,[2.71,.38,1.13]],
 4:             [0x455982,0x80beff,0xd5e6ff,0x587db4,.42,.032,[1,.81,1.66]],
 roofs:         [0x555d8f,0xa5dfff,0xf5ebff,0x7c81b6,.45,.027,[1.22,.76,1.41]],
 5:             [0x786052,0xffca79,0xffe8cd,0xd89661,.35,.025,[2.86,.97,.54]],
 loom:          [0x8a5550,0xffb67c,0xffecd4,0xc26658,.4,.027,[2.82,.78,.8]],
 tower:         [0x843d32,0xff9355,0xffe8cd,0xa7633c,.61,.034,[4.63,.58,.24]],
 6:             [0x196148,0x7fffb6,0xccffbd,0x218061,.38,.024,[.36,1.3,.59]],
 7:             [0x574988,0xbaacff,0xdecffe,0x825497,.38,.021,[2.42,.52,1.78]],
 prism:         [0x4c719b,0x9be9ff,0xe2eeff,0x50a6ea,.48,.023,[1.36,1.21,2.62]],
 glacier:       [0x7daad3,0x89eeff,0xdef5ff,0x81d9ff,.52,.021,[1.1,1.4,2]],
 8:             [0x9b86ac,0xffcaa6,0xffe6cb,0xffc18a,.19,.017],
 kite:          [0xce8d87,0xffbb8c,0xffefc7,0xffc676,.31,.014],
 9:             [0x827cb5,0xadb7ff,0xece5ff,0x8399df,.12,.014],
 whale:         [0x4760aa,0x98edff,0xb7d7ff,0x5678c9,.38,.016],
 10:            [0x284878,0xffc565,0xffeddb,0x3c4493,.17,.017,[.56,.81,1.48]],
 voyage:        [0x536996,0xffde94,0xf3e9ff,0xc699a9,.26,.022,[.95,1.21,1.33]]
}
const skyCommon=`
uniform sampler2D vista;
uniform vec4 horizonShade;
uniform float time;
float starNoise(vec2 q) {
 vec3 w=fract(q.xyx*vec3(.1031,.1030,.0973));w+=dot(w,w.yzx+33.33);
 return fract((w.x+w.y)*w.z);
}
vec3 distant(vec3 d){
 float lon=atan(d.x,-d.z);
 float lat=asin(clamp(d.y,-1.,1.));
 float u=.404+lon*.692;
 float v=.37+lat*1.24;
 float tint=1.;
 if(u<0.){tint=.73;u=.405-abs(mod(-u,.81)-.405);}
 if(u>1.){tint=.87;u=.65+abs(mod(u-1.,.7)-.35);}
 vec3 base=texture2D(vista,vec2(clamp(u,.001,.999),clamp(v,.335,.996))).rgb;
 float rear=smoothstep(2.54,3.02,abs(lon));
 float u2=.27+sin(lon)*.26;
 base=mix(base*tint,texture2D(vista,vec2(u2,clamp(v,.335,.996))).rgb*.66,rear);
 tint=1.;
 vec3 horizon=mix(vec3(.168,.327,.377),vec3(.029,.119,.167),smoothstep(.01,.26,lat));
 vec3 deep=mix(vec3(.007,.028,.076),vec3(.0016,.006,.032),smoothstep(.19,1.15,lat));
 vec3 sky=mix(base*tint,deep,smoothstep(.854,1.08,v));
 sky=mix(sky,horizon,.13*(1.-smoothstep(.02,.225,lat)));
 sky=mix(sky,horizon,1.-smoothstep(-.04,.005,lat));
 vec2 a=vec2(lon*cos(lat),lat)*110.;
 float dotScale=starNoise(floor(a));
 float spark=(1.-smoothstep(.025,.124,length(fract(a)-.5)))*smoothstep(.972,.998,dotScale);
 sky+=spark*(.57+.31*sin(time*1.9+dotScale*3621.))*vec3(1.,.83,.54)*smoothstep(.2,.38,lat);
 return mix(sky,horizonShade.rgb*(.14+.86*exp(-abs(lat)*5.)),horizonShade.a);
}
`
export function river(scene,tex,clouds){
 let noise=noiseMap()
 const horizonShade={value:new T.Vector4()},tintWater={value:rv(1,1,1)}
 const tick={value:0},skyTex={value:tex},skyParams={horizonShade,vista:skyTex,time:tick,menu:{value:0},clouds:{value:clouds},altitude:{value:0}}
 let sky=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthTest:true,depthWrite:false,uniforms:skyParams,
 vertexShader:`varying vec3 ray;varying vec2 st;void main(){
 vec3 v=vec3(position.x/projectionMatrix[0].x,position.y/projectionMatrix[1].y,-1.);
 ray=v*mat3(viewMatrix);st=uv;gl_Position=vec4(position.xy,.999999,1.);
 }`,
 fragmentShader:skyCommon+`uniform float menu,altitude;uniform sampler2D clouds;varying vec3 ray;varying vec2 st;
 void main(){
 vec3 d=normalize(ray);
 vec3 c=distant(d);
 if(altitude>.01){
 float lon=atan(d.x,-d.z);
 float lat=asin(clamp(d.y,-1.,1.));
 float u=.481+lon*.511;
 float v=.466+lat*.898;
 if(u<.0)u=.12-abs(mod(-u,.24)-.12);
 if(u>1.)u=.86+abs(mod(u-1.,.28)-.14);
 if(v<.208)v=.208*exp((v-.208)*3.987);
 vec3 high=texture2D(clouds,clamp(vec2(u,v),.001,.999)).rgb;
 high=mix(high,vec3(.016,.026,.136),smoothstep(.84,1.23,v));
 float cloudsLow=smoothstep(.49,1.47,-lat);
 high=mix(high,vec3(.197,.233,.547),cloudsLow*.817);
 vec3 alt=texture2D(clouds,vec2(.178+.126*sin(lon),clamp(v,.003,.986))).rgb*.886;
 high=mix(high,alt,smoothstep(2.64,3.111,abs(lon)));
 high=mix(high,horizonShade.rgb*(.36+.84*exp(-abs(lat)*3.)),horizonShade.a);
 c=mix(c,high,altitude);
 }
 if(menu>.01){vec2 uv=(st-.5)*.944+vec2(.5,.5)+vec2(.003*sin(time*.14),.003*cos(time*.21));
 vec3 titleSky=texture2D(vista,uv).rgb;
 c=mix(c,titleSky,menu);}
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }`
 }))
 sky.frustumCulled=false;sky.renderOrder=150;scene.add(sky)
 const fog=new T.FogExp2(0x336881,.0214)
 scene.fog=fog
 let plane=new T.PlaneGeometry(300,300)
 plane.rotateX(-PI*.5)
 let uniforms={horizonShade,tintWater,time:tick,vista:skyTex,waves:{value:noise},reflection:{value:null},projRef:{value:new T.Matrix4()},low:{value:0},
 drift:{value:0},ship:{value:0},boatCentre:{value:rv(0,0,0)},castPos:{value:[rv(0,-50,0),rv(0,-50,0)]}}
 let water=new T.Mesh(plane,new T.ShaderMaterial({
 uniforms,vertexShader:`uniform mat4 projRef;varying vec3 pos;varying vec4 reflectionPoint;
 void main(){pos=position;reflectionPoint=projRef*vec4(pos,1.);gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);}`,
 fragmentShader:skyCommon+`
 uniform vec3 tintWater;uniform sampler2D reflection,waves;uniform vec3 castPos[2];uniform float drift,ship,low;uniform vec3 boatCentre;
 varying vec4 reflectionPoint;varying vec3 pos;
 vec3 rip(vec2 p,float f){return texture2D(waves,p*f).xyz-.5;}
 float gauss(float x){return exp(-x*x);}
 void main(){
 vec3 eye=cameraPosition-pos;
 float dist=length(eye);eye/=dist;
 vec2 p=pos.xz-vec2(0.,drift);
 vec2 d=vec2(time*.119,time*.093);
 vec3 a=rip((p+d)*vec2(.40,1.),.019);
 vec3 b=rip((p-d*.737)*vec2(.84,1.4),.046);
 vec3 c=rip((p+d*.584)*vec2(.28,1.),.131);
 vec2 slope=.49*a.xy+.29*b.yx+.119*c.xz;
 float wake=0.;
 if(ship>.01){
 float along=pos.z-boatCentre.z+5.7;
 float r=abs(pos.x-boatCentre.x)-min(3.3,along*.885)-along*.161;
 float rim=gauss(r*2.36)*smoothstep(.0,3.,along)*(1.-smoothstep(8.,23.,along));
 wake=ship*(boatCentre.z!=0.?boatCentre.y:1.)*rim*(.69+.29*sin(9.*r+drift*2.31)+c.y*.81);
 slope+=vec2(.24*wake,-.48*wake);}
 vec3 N=normalize(vec3(slope.x*.226,1.,slope.y*.276));
 float v=clamp(dot(eye,N),0.,1.);
 float fres=.244+.736*pow(1.-v,3.52);
 vec3 D=reflect(-eye,N);
 vec2 screen=reflectionPoint.xy/reflectionPoint.w*.5+.5;
 vec2 uv=screen+slope*vec2(.026,.061)*min(1.,12./dist);
 float area=smoothstep(.012,.083,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
 vec3 sky=distant(vec3(D.x,D.y*.675,D.z));
 vec3 ref=texture2D(reflection,clamp(uv,.002,.998)).rgb;
 ref=mix(sky,ref,area*(1.-low)*.917);
 vec3 body=mix(vec3(.003,.027,.063),vec3(.004,.114,.151),.51+.65*a.z+.26*b.y+.13*c.x);
 float strand=smoothstep(.296,.482,b.z*.67+c.y*.29+a.x*.275);
 float foam=max(0.,strand)*smoothstep(.008,.17,v);
 vec3 col=mix(body*tintWater,ref,clamp(fres+.096,0.,.974));
 col+=vec3(.115,.418,.43)*foam*(.48+.25*a.y);
 col+=vec3(.173,.599,.626)*wake;
 float spec=dot(D,normalize(vec3(.056,.214,-1.)));
 col+=vec3(1.,.679,.33)*pow(max(0.,spec),825.)*.82;
 vec2 footprint=pos.xz;
 for(int i=0;i<2;i++){
 vec3 cp=castPos[i];float f=length(cp.xz-footprint);
 col+=vec3(.25,.875,.814)*gauss((f-(time-cp.y)*2.6)*9.)*clamp(1.-(time-cp.y),0.,1.);
 }
 col=mix(col,vec3(.072,.236,.287),smoothstep(19.,112.,dist)*.69);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`
 }))
 water.renderOrder=125;scene.add(water)
 const camera=new T.PerspectiveCamera(46,1.77,.1,130)
 const pool=[0,1].map(()=>({
   rt:new T.WebGLRenderTarget(512,288,{depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter}),
   pv:new T.Matrix4(),pos:rv(),dir:new T.Quaternion(),stamp:-999,width:0,height:0,place:null
 }))
 const look=rv(),n=rv(0,1,0)
 uniforms.reflection.value=pool[0].rt.texture
 let drop=0,mat=studioMat(noise),farMat=studioMat(noise,true),seq=0
 // Balanced mode alternates the eyes. Reproject each prior reflection with
 // its own saved VP matrix so camera translation never moves the riverbank.
 function reflect(renderer,view,w,h,res,slot=0,shared=false,stage=0){
 uniforms.low.value=res>0?0:1
 if(!water.visible||res<=0||skyParams.menu.value>.85||skyParams.altitude.value>.8)return
 let r=min(res,768/h)
 let data=pool[slot],{rt}=data
 let W=max(2,Math.floor(w*r)),H=max(2,Math.floor(h*r))
 uniforms.reflection.value=rt.texture
 uniforms.projRef.value=data.pv
 if(res<.53&&W===data.width&&H===data.height&&data.place===stage&&
    (shared?((seq&1)!==slot):tick.value-data.stamp<.029)&&
    tick.value-data.stamp<.069&&view.position.distanceToSquared(data.pos)<2.86&&Math.abs(view.quaternion.dot(data.dir))>.991)return
 data.width=W;data.height=H;data.stamp=tick.value;data.pos.copy(view.position);data.dir.copy(view.quaternion);data.place=stage
 rt.setSize(W,H)
 camera.copy(view)
 view.getWorldDirection(look);look.reflect(n)
 camera.position.y*=-1
 camera.up.set(0,-1,0);camera.lookAt(look.add(camera.position));camera.updateMatrixWorld()
 uniforms.projRef.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 let menu=skyParams.menu.value
 skyParams.menu.value=0
 water.visible=false
 renderer.setRenderTarget(rt)
 renderer.clear()
 renderer.render(scene,camera)
 renderer.setRenderTarget(null)
 water.visible=menu<.85;skyParams.menu.value=menu
 }
 let main=new T.DirectionalLight(0xffe1b2,1.78)
 main.position.set(7,11,6)
 main.castShadow=true
 main.shadow.mapSize.set(1024,1024)
 main.shadow.bias=-.00019;main.shadow.normalBias=.023;main.shadow.radius=2.16
 let d=main.shadow.camera
 d.near=.2;d.far=62;d.left=-15;d.right=15;d.top=14;d.bottom=-14;d.updateProjectionMatrix()
 let rim=new T.DirectionalLight(0x91e4ff,2.74);rim.position.set(-5,5,-7)
 let fill=new T.HemisphereLight(0xe8f0ff,0xb6cbe7,1.216)
 let edge=new T.DirectionalLight(0xffca7a,1.011);edge.position.set(3,1,-4)
 scene.add(main,main.target,rim,fill,edge)
 return {water,boatCentre:uniforms.boatCentre,sky,reflect,mat,farMat,noise,fabric:studioMat(noise),soft:glowTexture(),contact:glowTexture(true),tick,
 ripple(x,z){uniforms.castPos.value[(drop++)%2].set(x,tick.value,z)},
 time(t,title=0,flow=0,ship=0,place=0,room=null){
 seq++;mat.userData.sun.value=title;tick.value=t;skyParams.menu.value=title;uniforms.drift.value=flow;uniforms.ship.value=ship;uniforms.boatCentre.value.set(0,0,0);water.visible=title<.85
 main.intensity=1.17+title*.405;rim.intensity=2.39+title*.66;fill.intensity=1.087+title*.571
 edge.intensity=.86+title*.97
 let flying=place===8||place===9||room==='glacier'
 const m=weather[room||place],hue=new T.Color(m?.[3]??0x000000)
 horizonShade.value.set(hue.r,hue.g,hue.b,m?.[4]||0)
 tintWater.value.set(...(m?.[6]||[1,1,1]))
 rim.color.set(m?.[1]??0x91e4ff)
 fill.color.set(m?.[2]??0xe8f0ff)
 skyParams.altitude.value=flying?1:0
 if(flying){water.visible=false;main.intensity=1.829;rim.intensity=2.874;fill.intensity=1.664}
 fog.color.set(m?.[0]??0x336881)
 fog.density=m?.[5]??(.0245-.001*title)
 },
 overhead(){
 fog.density*=.594;main.intensity*=1.19;fill.intensity*=1.297;rim.intensity*=1.123
 },
 lightAt(x,y,z,width=15){
 main.position.set(x+11,y+19,z+8)
 main.target.position.set(x,y,z)
 if(d.right!==width){d.right=d.top=width;d.left=d.bottom=-width;d.updateProjectionMatrix()}
 }}
}
