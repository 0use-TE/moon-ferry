import * as T from 'three'
import {flightRoom} from './flightRoom'
import {createLens} from './lens.js'
import {effects} from './effects.js'
import {puppet} from './actor.js'
import {gallery} from './gallery.js'
import {unpack,readBytes} from './unpack'
import {polish} from './studio'
import {river} from './river.js'
import {put,makeGroup,halo,shade,rv} from './craft.js'
import {construct,mainDeck} from './stage.js'
import {clamp,mix,ease,under} from './world.js'
const {PI,sin,cos,abs,max,min}=Math
const damp=(a,b,s,t)=>mix(a,b,1-Math.exp(-s*t))
export async function display(container){
 let renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'})
 renderer.autoClear=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.info.autoReset=false
 let canvas=renderer.domElement;container.prepend(canvas)
 let [model,bg,clouds]=await Promise.all([unpack(readBytes(document.getElementById('actors'))),new T.TextureLoader().loadAsync(document.getElementById('matte').textContent.trim()),new T.TextureLoader().loadAsync(document.getElementById('clouds').textContent.trim())])
 clouds.colorSpace=T.SRGBColorSpace
 bg.colorSpace=T.SRGBColorSpace
 let scene=new T.Scene(),ctx=river(scene,bg,clouds),crew=['Jin','Xi'].map(name=>puppet(model.getObjectByName(name)))
 let boat=model.getObjectByName('Boat');put(scene,boat)
 let hot=halo(boat,ctx.soft,0,.119,.091,.984,0xff972a,.452)
 let cargoLight=new T.PointLight(0xff932b,1.5,1.9,1.7)
 ctx.cargo=cargoLight;scene.add(cargoLight)
 const podium=mainDeck(ctx,scene)
 for(let i=0;i<2;i++){
 let p=crew[i];polish(p.root)
 p.root.traverse(o=>{if(o.isSkinnedMesh){o.castShadow=true;o.receiveShadow=false;o.frustumCulled=true;o.boundingSphere=new T.Sphere(rv(0,.922,0),1.461)}})
 put(scene,p.root);p.shade=shade(scene,ctx.contact,1.43,.962,.81)
 p.glow=halo(scene,ctx.soft,0,0,0,i?.5:1.03,i?0x32e9b9:0xff7a18,i?.325:.51)
 p.key={teleport:true,vx:0,vy:0,vz:0,floor:true,angle:0}
 }
 const fx=effects(ctx,scene,crew),lens=createLens(renderer),room=gallery(),rides=flightRoom(ctx,scene,room)
 let pass=null,cinematic=true
 const views=[0,1].map(()=>({cam:new T.PerspectiveCamera(54,1.77,.094,125),focus:rv(),eye:rv(),yaw:0,pitch:.426,radius:8.88,fov:55,set:false,delay:0}))
 let world=null,stage=null,ratio=1,w,h,quality=1,title=1,gap=0,order=1
 function resize(W=container.clientWidth,H=container.clientHeight,factor=1){
 if(!W||!H)return
 ratio=factor
 w=Math.floor(W*ratio/2)*2;h=Math.floor(H*ratio/2)*2
 renderer.setSize(w,h,false)
 }
 resize()
 function install(g){
 if(stage){
 stage.root.removeFromParent()
 stage.root.traverse(o=>{
 if(o.isMesh)o.geometry.dispose()
 if(o.userData.disposeTexture)o.material.map?.dispose()
 if(o.material&&o.material!==ctx.mat&&o.material!==ctx.farMat&&o.material!==ctx.fabric)o.material.dispose()
 })
 stage=null
 }
 fx.reset();gap=0;order=1
 world=g
 if(g)stage=construct(ctx,scene,g)
 for(let view of views){
 view.set=false;view.preset=world?.place?.camera||{};view.fixed=!!stage?.view
 view.fov=view.preset.fov||55
 }
 for(let p of crew)p.key.teleport=true
 }
 function location(cam,pos,target,fov){
 cam.position.copy(pos);cam.fov=fov;cam.lookAt(target);cam.updateMatrixWorld();cam.updateProjectionMatrix()
 }
 function follow(i,dt,instant){
 let v=views[i],p=world.actors[i],cam=v.cam
 let r=v.radius,a=v.yaw,b=v.pitch
 if(stage.view&&(!stage.usesView||stage.usesView())){
 let {eye,look,fov}=stage.view(i,v,dt,instant)
 location(cam,rv(...eye),rv(...look),fov)
 return
 }
 let pos=crew[i].root.position,o=p.floor
 let Y=o||v.preset.air?pos.y:Math.min(v.focus.y-.74+dt*.98,pos.y)
 if(!v.set||instant){
 v.focus.set(pos.x,pos.y+.878,pos.z);v.set=true
 }else{
 v.focus.x=damp(v.focus.x,pos.x,12,dt)
 v.focus.z=damp(v.focus.z,pos.z,12,dt)
 v.focus.y=damp(v.focus.y,max(1.25,Y+.878),o?9:4.52,dt)
 }
 let target=v.focus.clone()
 let dir=rv(sin(a),0,cos(a))
 target.addScaledVector(dir,-(v.preset.ahead??1.62))
 target.y+=v.preset.raise||0
 v.eye.copy(target).addScaledVector(dir,cos(b)*r);v.eye.y+=r*sin(b)
 location(cam,v.eye,target,v.fov)
 }
 function renderView(cam,start,width,i,cut=true){
 for(let m of [ctx.mat,ctx.farMat])m.userData.cut.value.set(0,0,0)
 ctx.reflect(renderer,cam,width,h,quality===2?.667:quality?.446:0,i,width!==w,world?.stage)
 if(!title&&cut){let eye=crew[i].root.position.clone();eye.y+=.96;eye.applyMatrix4(cam.matrixWorldInverse).negate();for(let m of [ctx.mat,ctx.farMat])m.userData.cut.value.copy(eye)}
 // A shadow pass may rebind the main target. Keep the same viewport on both.
 if(pass){pass.viewport.set(start,0,width,h);pass.scissor.copy(pass.viewport);pass.scissorTest=true}
 renderer.setRenderTarget(pass)
 renderer.setViewport(start,0,width,h);renderer.setScissor(start,0,width,h);renderer.setScissorTest(true)
 renderer.render(scene,cam);renderer.setScissorTest(false)
 }
 function frame(t,dt,a=1,mode='solo',active=0,instant=false,elapsed=0){
 for(let v of views){
 let fixed=!!stage?.view&&(!stage.usesView||stage.usesView())
 if(v.fixed!==fixed){v.set=false;v.yaw=0;v.fixed=fixed}
 }
 let end=mode==='end',outro=mode==='outro',cine=mode==='cine'
 let close=cine&&elapsed<1.449&&world.stage<2&&!world.place,year=world?.stage||0
 let launch=outro?ease((elapsed-.786)/4.231):0
 let study=mode==='gallery'
 if(study)room.step(dt)
 title=mode==='title'||end||study?1:0
 let share=!!world?.place?.shared?.(),split=mode==='coop'&&!share,width=split?w/2:w,aspect=width/h
 let flying=study&&room.act>=6
 rides.on(flying)
 podium.visible=!!title&&!flying
 if(stage)stage.root.visible=!title
 if(flying)ctx.time(t,0,room.t*6,0,room.act===6||room.act>=9?6:9)
 else ctx.time(t,title,!title&&world?.flow||0,!title&&world?.stage===2?1:0,!title?world?.stage:-1,!title?world?.room:null)
 if(!title){
 if(stage&&!title&&stage.light)stage.light(ctx,t)
 if(share&&!cine&&(world.room==='dragon'||world.room==='lily'||world.stage===7||world.stage===10||world.stage===5))ctx.overhead()
 stage.animate(t,a)
 let [j,r]=world.actors,dx=r.x-j.x,dz=r.z-j.z,dy=Math.abs(r.y-j.y)
 if(Math.abs(dx)>.37)order=dx>0?1:-1
 let overlap=Math.max(0,Math.sqrt(Math.max(0,.954**2-dz*dz))-Math.abs(dx))
 let bias=j.sleep||r.sleep?0:order*overlap*.5*(1-ease((dy-.37)/1.11))
 gap=instant?bias:damp(gap,bias,16,dt)
 }
 for(let i=0;i<2;i++){
 let p=crew[i],acting=close||outro,data=study?room.cast[i]:title||acting?p.key:world.actors[i]
 if(data===p.key){
 data.stageYaw=close?PI:0;data.gaze=outro?ease((elapsed-1.19)/1.872):0
 data.wave=outro?.231*sin(PI*ease((elapsed-.63)/2.72)):0;data.cast=!!(outro&&elapsed>.41&&elapsed<2.34)
 data.talking=close&&i===1-year&&elapsed>.23&&elapsed<1.37
 }
 let pos=p.root.position,scale=title?1:data.modelScale||1.138
 if(flying)pos.copy(rides.position(i))
 else if(study){
 let anchor=.784+(room.id===0?.053:-.019)
 pos.set(anchor+(i?1:-1)*room.pair*room.width*.5,room.height,0)
 }else if(title){
 pos.set((i?.39:-.355)+(end?-.989:.944),0,0)
 }else if(close){let a=world.actors[i];pos.set(a.x,a.y,a.z)}
 else if(outro){pos.set(i?.622:-.554,world.ops.boat.y,.341)}
 else pos.set(mix(data.px,data.x,a)+(i?gap:-gap),mix(data.py,data.y,a),mix(data.pz,data.z,a))
 let visible=!data.sleep&&(!study||room.id===i||room.id===2)&&!data.hide
 p.root.visible=visible;p.shade.visible=visible;p.glow.visible=visible
 if(!visible&&!study)continue
 p.animate(data,study?room.t:t,study?room.dt:dt,study?room.pose:!!title||acting)
 if(!visible)continue
 if(!title&&!acting&&stage.pose)stage.pose(i,p,t,a)
 p.root.scale.setScalar(scale);p.root.updateMatrixWorld(true)
 p.glow.position.copy(p.lantern).sub(pos).multiplyScalar(scale).add(pos)
 p.hand.sub(pos).multiplyScalar(scale).add(pos)
 if(!title&&!acting&&stage.grip)stage.grip(i,p,t,a)
 let floor=title?{y:0}:acting?world.actors[i].floor:data.floor||under(world,pos.x,pos.y,pos.z)
 let y=floor?.y||0,alt=max(0,pos.y-y)
 p.shade.position.set(pos.x,y+.033,pos.z)
 p.shade.material.opacity=(floor?.74:.36)/(1+alt*.53)
 if(!title&&stage.noShade||flying)p.shade.visible=false
 p.shade.rotation.z=-p.root.rotation.y
 p.shade.scale.setScalar(scale*(1+min(.4,.11*alt)))
 }
 if(study){
 boat.visible=false
 cargoLight.intensity=room.id===1?.09:.118
 cargoLight.distance=.873
 let lamp=crew[room.id===1?1:0].glow.position
 cargoLight.color.set(room.id===1?0x39ffe8:0xff932b)
 cargoLight.position.copy(lamp);cargoLight.position.z+=.101
 }else if(outro){
 let f=launch
 boat.visible=true
 boat.position.set(.331*sin(elapsed*2.57)*f,world.ops.boat.y+.102+f*5.437+.058*sin(3.49*elapsed),.775+1.241*sin(f*PI)-f*f*7.297)
 boat.rotation.set(.106*sin(elapsed*2.4),-.174+f*PI*1.33,.084*cos(elapsed*2.876));boat.scale.setScalar(1.31+f*.74)
 hot.material.opacity=.78
 }else if(title){
 hot.material.opacity=.452
 boat.rotation.set(0,0,0)
 boat.visible=true;boat.position.set(end?-.978:.94,.016+(end?.104*ease(elapsed*.44)+.056*sin(elapsed*2.419):0),.185);boat.scale.setScalar(1.008);boat.rotation.y=-.09+.101*sin(t)
 }else{
 boat.visible=world.stage===0&&!world.place
 if(boat.visible){
 let o=world.ops.altar;boat.position.set(0,o.y+.048+.046*sin(t*2),o.z-.295);boat.scale.setScalar(2.91);boat.rotation.y=.22*sin(t)
 }
 }
 if(!study)cargoLight.color.set(0xff932b)
 if(study){}else if(boat.visible){
 cargoLight.position.copy(boat.position).add(rv(0,.125,.16).multiplyScalar(boat.scale.x))
 cargoLight.intensity=title?.109:outro?.392:.962;cargoLight.distance=1.9
 }else if(world.stage===1&&!world.place){
 let o=world.ops.spire;cargoLight.distance=4.2;cargoLight.position.set(o.x-1.34,o.y+1.36,o.z-1.28);cargoLight.intensity=world.ember?2.76:.13
 }else if(world.stage===2&&!world.place)cargoLight.distance=3.51
 else if(!stage.lit)cargoLight.intensity=0
 for(let v of views)v.cam.aspect=aspect
 if(flying){
 let {eye,focus,center}=rides.camera()
 location(views[0].cam,eye,focus,32.92)
 ctx.lightAt(center.x,center.y,0,7)
 }else if(study){
 let zoom=room.range/(1+.123*room.height)
 let x=.8*(1-1/zoom),v=.82+room.height*.911+room.pan+.437*ease((room.range-1)/1.02)
 location(views[0].cam,rv(x,v+.53/zoom,4.986/zoom),rv(x,v,0),32.92)
 ctx.lightAt(.8,0,0,3.88)
 }else if(title){
 location(views[0].cam,rv(.064*sin(t*.27),1.45+.042*sin(t*.513),5.03+(end?.223*(1-ease(elapsed/3)):0)),rv(.047,1.006,0),33.1)
 ctx.lightAt(.82,0,0,5)
 }else if(outro){
 let e=world.ops.boat.y,drift=ease((elapsed-1.24)/4.53)
 let eye=rv(-.541+1.21*drift,e+1.46+drift*1.611,4.056+drift*3.08)
 let aim=rv(0,e+1.13+drift*2.618,.18-drift*4.513)
 location(views[0].cam,eye,aim,42.8+drift*11.53)
 ctx.lightAt(0,2,0,9)
 }else if(close){
 let p=world.actors[1-year],a=year?-1:1,dx=a*(.79-.119*elapsed),Y=p.y
 let eye=rv(p.x+dx+.35*a,Y+1.472,p.z-3.857+.163*elapsed)
 let target=rv(p.x+dx,Y+1.292+.035*sin(elapsed),p.z)
 location(views[0].cam,eye,target,41.719)
 ctx.lightAt(p.x,p.y,p.z,7)
 }else if(cine&&stage.shot){
 let {eye,look,fov}=stage.shot(ease(elapsed/3.29),elapsed)
 location(views[0].cam,rv(...eye),rv(...look),fov)
 ctx.lightAt(...look,18)
 }else if(cine&&world.room){
 // Short vignettes for the optional individual scenes. The clock and
 // controls stay frozen while the lens moves through the live set.
 let f=ease(elapsed/3.37),[a,b]=world.actors
 let x=(a.x+b.x)*.5,y=(a.y+b.y)*.5,z=(a.z+b.z)*.5
 let eye,aim,angle=58
 if(stage.view&&(!stage.usesView||stage.usesView())){
 let shot=stage.view(0,views[0],dt,true),q=stage.view(1,views[1],dt,true)
 eye=rv(...shot.eye).lerp(rv(...q.eye),.5)
 aim=rv(...shot.look).lerp(rv(...q.look),.5)
 eye.x+=5.83*(f-.42);eye.y+=2.7*(1-f);eye.z+=2.91*(1-f)
 angle=shot.fov+3.664*(1-f)
 }else{
 eye=rv(x-7.84+9.51*f,y+7.78+1.87*f,z+12.61-2.898*f)
 aim=rv(x,y+1.93,z-3.347-1.218*f)
 }
 location(views[0].cam,eye,aim,angle)
 ctx.lightAt(aim.x,aim.y,aim.z,17)
 }else if(cine){
 let f=ease(world.stage===2?elapsed/3.34:(elapsed-1.45)/1.96),j=world.stage
 let eye=[rv(-5.4+9.73*f,8.14+1.88*f,22.1-2.36*f),rv(11.8-9.64*f,9.76+.82*f,18.57-1.718*f),rv(-5.875+9.35*f,5.69+1.156*f,11.144+1.32*f)][j]
 let look=[rv(.21,2.11,1.513),rv(-1,3.96,4.38),rv(0,2.882,-1.55)][j]
 location(views[0].cam,eye,look,j===0?59.3:j===1?53.51:54.21)
 ctx.lightAt(0,2,4,18)
 }else{
 for(let i=0;i<2;i++)follow(i,dt,instant)
 let B=crew[0].root.position,G=crew[1].root.position
 ctx.lightAt((B.x+G.x)*.5,(B.y+G.y)*.5,(B.z+G.z)*.5,stage.span||(split?17:13))
 }
 fx.time(t,dt,world,h,!!title,outro?{position:boat.position,elapsed,launch}:null,study?room:null)
 renderer.info.reset()
 renderer.shadowMap.needsUpdate=quality>0
 pass=lens.begin(w,h,cinematic?quality:0)
 renderView(views[split||title||cine||outro?0:active].cam,0,width,split||cine||outro?0:active,!cine&&!outro&&!share)
 if(split)renderView(views[1].cam,width,width,1)
 if(pass)lens.end(w,h,split,title,cine||outro,close?1:outro?1-ease((elapsed-1.44)/3.21):0)
 }
 return {frame,room,film(value){cinematic=value},fx,install,resize,views,crew,ctx,canvas,renderer,scene,get stage(){return stage},quality(q){quality=q;renderer.shadowMap.enabled=q>0}}
}
