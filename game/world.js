import {nextRoom} from './adventure.js'
import {restored,keepLanding} from './anchors.js'
import {visit} from './journey.js'
import {newRun,scenes,acts} from './route.js'
export {scenes,acts}
// 月渡 · 归灯   First chapter. Coordinates are in metres, Y up.
const {abs,min,max,sign,sin,cos,PI,hypot}=Math
export const stepTime=1/120
export const clamp=(x,a=0,b=1)=>max(a,min(b,x))
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=v=>{let t=clamp(v);return t*t*(3-2*t)}
export const approach=(x,y,d)=>x+clamp(y-x,-d,d)
export const castKey=['F','Enter']
export const names=['烬','汐']
export const blank=()=>({x:0,z:0,jump:false,press:false,use:false,fire:false})
export const still=()=>[blank(),blank()]
export const ALT=1.32
// Signed distance to the outline of the actual board, including round petals.
export function border(o,x,z){
 let r=o.radius,dx=abs(x-o.x)-o.w*.5+r,dz=abs(z-o.z)-o.d*.5+r
 return min(max(dx,dz),0)+hypot(max(dx,0),max(dz,0))-r
}
export function under(g,x,y,z){
 let best
 for(let o of g.slabs)if(o.on&&border(o,x,z)<.14&&y>=o.y-.025&&(!best||o.y>best.y))best=o
 return best
}
function player(i,home,x,z=home.z){
 return {i,x,z,y:home.y,px:x,pz:z,py:home.y,vx:0,vz:0,vy:0,angle:PI,floor:home,face:i?-1:1,land:0,cast:false,spell:0,
 teleport:true,home:{o:home,x,z},coyote:0,tap:0,request:0,sleep:0,invul:0,foot:0,brake:0,was:0,jumping:false,
 hold:0,takeoff:0,apex:false,airT:0,retries:0,lastTry:null}
}
export class Realm{
 constructor(stage=0,stats=null,emit=()=>{},options={}){
 this.stats=stats||newRun()
 this.solo=!!options.solo;this.active=0;this.resume=options.resume||null
 this.version=0;this.place=null;this.freeGem=true
 this.room=options.resume?.room||null
 this.nextRoom=nextRoom(stage,this.room)
 this.brief=false
 this.gem=[0,-30,0];this.stats.scores||={};this.stats.splits||={}
 this.emit=emit;this.stage=stage;this.t=0;this.ops={};this.slabs=[];this.actors=[]
 this.ember=false;this.tide=false;this.down=false;this.solved=false;this.complete=0
 this.charge=0;this.lift=0;this.bloom=0;this.pair=0;this.return=0;this.since=0
 this.sail=0;this.gate=0;this.progress=0;this.blaze=0;this.frames=0;this.message=null
 this.plateau=0;this.seal=[false,false];this.cross=0;this.finish=false
 let add=(id,x,y,z,w,d,type='stone',on=true)=>{
 let platform={id,x,y,z,px:x,pz:z,py:y,w,d,type,on,kind:on?1:0,scale:on?1:0,base:y,
 radius:type==='lotus'||type==='ember'?min(w,d)*.5:type==='boat'?1.34:.15,
 dy:0,from:0,lag:0,growing:false}
 this.ops[id]=platform;this.slabs.push(platform);return platform}
 if(this.room)this.place=visit(this,add,player,this.resume)
 else if(stage===0){
 let a=add('west',-8,1.24,8.18,5.6,6.34,'dock')
 add('torch',-8,1.76,1.54,3.94,3.96)
 add('lily',-4.02,2.06,-2.44,3.9,3.9,'lotus',false)
 add('altar',0,2.48,-6.46,5.34,5.26,'shrine')
 add('lamp',4.02,2.06,-2.44,3.9,3.9,'ember',false)
 add('spring',8,1.76,1.54,3.94,3.96)
 let b=add('east',8,1.24,8.18,5.6,6.34,'dock')
 this.actors=[player(0,a,-8,9.52),player(1,b,8,9.52)]
 this.gem=[0,5.31,-6.46]
 }else if(stage===1){
 let a=add('west',0,1.34,11.9,10.4,5.8,'dock')
 add('lift',-2.42,1.44,5.78,3.94,3.94,'lotus')
 add('spire',-2.56,5.46,.46,4.12,3.8,'tower')
 add('tile1',2.34,1.68,5.78,3.84,3.84,'ember',false)
 add('tile2',2.34,1.94,.67,3.82,3.82,'ember',false)
 add('tile3',0,2.04,-3.52,6.48,3.72,'ember',false)
 add('rest',0,2.42,-7.75,7.66,3.85,'stone')
 add('bloom',0,2.56,-12.74,5.76,4.16,'lotus',false)
 add('east',0,5.5,-18.89,8.38,5.64,'high')
 this.actors=[player(0,a,-2.42,12.21),player(1,a,2.34,12.21)]
 this.gem=[-2.56,8.23,.46]
 }else if(stage===2){
 let a=add('boat',0,1.65,0,5.86,10.66,'boat')
 this.actors=[player(0,a,.52,-1.11),player(1,a,-.52,1.11)]
 this.gem=[0,7.14,0];this.flow=0;this.tideHeight=0
 this.lights=[5.64,2.82,7.20].map((y,i)=>({x:0,z:-13.05-i*15.5,y,lit:false,t:0}))
 }else this.place=visit(this,add,player,this.resume)
 restored(this,this.resume)
 }
 get picked(){return this.stats.gems[this.stage]}
 collect(i=2,point=null){
 if(this.picked)return
 this.stats.gems[this.stage]=true
 let [x,y,z]=point?[point.x,point.y+.91,point.z]:this.gem
 this.spark('gem',x,y,i,1,z)
 this.say('拾得月牙   ·   '+this.stats.gems.filter(Boolean).length+' / '+this.stats.gems.length,2.1)
 this.version++
 }
 keep(state){this.resume=this.room?{...state,room:this.room}:state;this.version++}
 say(text,duration=2){this.message={text,until:this.t+duration}}
 spark(type,x,y,i=2,n=1,z=null){
 if(z===null){let q=this.slabs.find(s=>s.x===x&&abs(s.y-y)<.01)
 z=q&&['rise','sink','grow'].includes(type)?q.z:(this.actors[i]?.z||0)}
 this.emit({type,x,y,z,i,n})
 }
 act(i,time=.56){
 let p=this.actors[i];p.spell=time;p.request=0;p.cast=true
 this.spark('cast',p.x,p.y+1.1,i)
 }
 checkpoint(p,o,x=o.x,z=o.z){p.home={o,x,z}}
 materialize(o,i,delay=0){
 if(o.on||o.growing)return
 o.growing=true;o.lag=delay;o.from=i;o.kind=0
 }
 move(o,y){o.y=y;o.dy=y-o.py}
 updateSlabs(dt){
 const {ops:q,actors:[j,r]}=this
 for(let o of this.slabs){o.py=o.y;o.px=o.x;o.pz=o.z;o.dy=0
 if(o.growing){
 let wait=o.lag;o.lag-=dt
 if(o.lag<=0){
 if(wait>=0||o.kind===0)this.spark('grow',o.x,o.y,o.from)
 o.kind=min(1,o.kind+dt*2.95);o.scale=ease(o.kind)
 if(o.kind>.26)o.on=true
 if(o.kind===1)o.growing=false
 }
 }
 }
 if(this.room)return
 if(this.stage===1){
 if(!this.ember){
 let carrying=j.floor===q.lift
 if(carrying||j.floor===q.spire)this.return=0
 else this.return+=dt
 if(this.charge>0&&this.return>.88&&j.floor!==q.spire){this.charge=0;this.spark('sink',q.lift.x,q.lift.y,1)}
 this.lift=approach(this.lift,this.charge,dt*.8)
 this.move(q.lift,q.lift.base+3.33*ease(this.lift))
 }else if(q.lift.on){
 q.lift.kind=max(0,q.lift.kind-dt*1.7);q.lift.scale=ease(q.lift.kind)
 if(!q.lift.kind)q.lift.on=false
 }
 if(q.bloom.on){
 let valid=p=>p.floor===q.bloom||p.floor===q.east
 if(this.pair&&(!valid(j)||!valid(r))){
 this.cross+=dt
 if(this.cross>.94||j.sleep||r.sleep||(j.floor&&!valid(j))||(r.floor&&!valid(r))){this.pair=0;this.cross=0}
 }else this.cross=0
 this.bloom=approach(this.bloom,this.pair,dt*.81)
 this.move(q.bloom,q.bloom.base+2.34*ease(this.bloom))
 }
 }else if(this.stage===2){
 this.tideHeight=approach(this.tideHeight,this.tide?1:0,dt*.87)
 this.move(q.boat,q.boat.base+2.82*ease(this.tideHeight)+.062*sin(this.t*2.18))
 let dest=-9.36
 let prev=this.flow,light=this.lights[this.gate]
 let drift=light?clamp((dest-light.z)*2.3,0,4.62):4.1
 if(!light)this.sail+=dt
 this.flow+=dt*drift
 for(let b of this.lights){
 b.z+=this.flow-prev
 if(b.lit)b.t+=dt
 }
 }
 }
 fall(p){
 p.sleep=.69;p.floor=null;p.vx=0;p.vz=0;p.vy=0;p.tap=0;p.request=0;p.spell=0;p.cast=false
 this.stats.falls++
 p.retries=p.lastTry===p.home.o?p.retries+1:1
 p.lastTry=p.home.o
 if(this.stage===8)this.spark('return',p.x,p.y,p.i,1,p.z)
 else this.spark('splash',p.x,.075,p.i)
 if(p.retries===2&&!this.place)this.say('靠近边缘起跳，落地松开方向键',2.96)
 }
 respawn(p){
 let {o,x,z}=p.home;if(p.home.follow){x=o.x;z=o.z}p.z=p.pz=z;p.angle=PI
 p.x=p.px=x;p.y=p.py=o.y;p.floor=o;p.coyote=.108;p.teleport=true;p.invul=.3;p.jump=false;p.tap=0;p.request=0
 p.sleep=0;p.airT=0;p.jumping=false;p.face=this.stage===0?(p.i?-1:1):1
 this.spark('return',x,o.y+.2,p.i)
 }
 moveActor(p,k,dt){
 p.px=p.x;p.py=p.y;p.pz=p.z;p.was=p.vx
 p.spell=max(0,p.spell-dt);p.cast=p.spell>0
 if(p.sleep>0){p.sleep-=dt;if(p.sleep<=0)this.respawn(p);return}
 p.invul=max(0,p.invul-dt)
 if(this.place?.prepare)this.place.prepare(p,k,dt)
 p.tap=k.press?.194:max(0,p.tap-dt)
 p.request=k.fire?.29:max(0,p.request-dt)
 if(p.floor&&!p.floor.on)p.floor=null
 // Give the player more leeway after two misses at the same gap.
 // A successful landing restores the normal jump on the very next gap.
 if(p.floor&&p.retries&&p.lastTry!==p.floor)p.retries=0
 let aid=p.retries>=2&&(this.stage<2||this.stage===8||this.room==='tower'||this.room==='loom')
 if(p.floor){p.y+=p.floor.dy;p.x+=p.floor.x-p.floor.px;p.z+=p.floor.z-p.floor.pz;p.coyote=aid?.223:.149;p.jumping=false;p.airT=0}
 else {p.coyote=max(0,p.coyote-dt);p.airT+=dt}
 const grounded=!!p.floor
 let nx=k.x||0,nz=k.z||0,mag=hypot(nx,nz),input=mag>.05
 if(mag>1){nx/=mag;nz/=mag}
 let speed=hypot(p.vx,p.vz),turn=p.vx*nx+p.vz*nz< -speed*.5
 if(input)p.angle=Math.atan2(nx,nz)
 if(turn&&grounded&&speed>3.75&&!p.brake){p.brake=.13;this.spark('skid',p.x,p.y,p.i)}else p.brake=max(0,p.brake-dt)
 let dx=nx*4.88-p.vx,dz=nz*4.88-p.vz
 let impulse=(grounded?(!input?42:turn?56:38):(!input?24:turn?38:28))*dt
 let alpha=min(1,impulse/max(.001,hypot(dx,dz)))
 p.vx+=dx*alpha;p.vz+=dz*alpha
 if(!input&&hypot(p.vx,p.vz)<.05){p.vx=p.vz=0}
 if(p.tap>0&&p.coyote>0){
 // A standing directional jump pushes off with the leading foot.
 // Tapping jump with no direction remains a vertical leap.
 let forward=(p.vx*nx+p.vz*nz)
 if(input&&forward>=0&&forward<2.86){
 let kick=2.86-forward
 p.vx+=nx*kick;p.vz+=nz*kick
 }
 p.vy=this.place?.launch?.(p,k)||8.89;p.floor=null;p.jumping=true;p.coyote=0;p.tap=0;p.hold=0;p.apex=false;p.takeoff=.14
 this.spark('jump',p.x,p.y,p.i)
 }
 p.takeoff=max(0,p.takeoff-dt)
 p.x+=dt*p.vx;p.z+=dt*p.vz
 this.place?.adjust?.(p,k,dt)
 let pad=.186
 if(p.floor?.type==='boat'){
 let x=clamp(p.x,-2.421,2.421),z=clamp(p.z,-4.932,4.932)
 if(x!==p.x)p.vx=0
 if(z!==p.z)p.vz=0
 p.x=x;p.z=z
 }
 if(p.floor&&border(p.floor,p.x,p.z)>pad)p.floor=null
 if(!p.floor){
 p.hold+=dt
 let g=22.85
 if(p.jumping&&p.vy>0&&!k.jump&&p.hold>(aid&&input?.296:.057))g=42
 else if(abs(p.vy)<1.6)g=18.45
 p.vy=max(-13.6,p.vy-g*dt)
 this.place?.air?.(p,k,dt)
 let oldY=p.y;p.y+=dt*p.vy
 let touch=null
 for(let o of this.slabs){
 if(!o.on||o.rider!=null&&o.rider!==p.i||p.vy>.05||oldY<o.py-.016||p.y>o.y+.001)continue
 let early=border(o,p.x,p.z)
 // A moving paw may catch the lip just before its centre passes the edge.
 let toward=(o.x-p.x)*p.vx+(o.z-p.z)*p.vz>1
 if(early>pad+(toward&&p.vy< -2?(aid&&p.jumping&&o!==p.lastTry?.554:.122):0))continue
 if(!touch||touch.y<o.y)touch=o
 }
 if(touch){
 let side=border(touch,p.x,p.z)
 if(side>pad){let dist=hypot(touch.x-p.x,touch.z-p.z);let v=(side-.084)/max(.01,dist);p.x+=v*(touch.x-p.x);p.z+=v*(touch.z-p.z)}
 p.floor=touch;p.y=touch.y;p.land=-p.vy
 if(p.land>1.16)this.spark('land',p.x,p.y,p.i,p.land)
 p.vy=0;p.jumping=false;p.coyote=.109;p.foot=.14
 }
 if(p.y<(this.place?.drain?.(p)??.024))this.fall(p)
 }else{
 p.y=p.floor.y;p.vy=0;p.foot+=hypot(p.x-p.px,p.z-p.pz)
 if(p.foot>=1.035){
 p.foot-=1.035
 if(hypot(p.vx,p.vz)>1.1)this.spark('step',p.x,p.y,p.i)
 }
 }
 if(this.freeGem&&!this.picked&&hypot(p.x-this.gem[0],p.y+1.31-this.gem[1],p.z-this.gem[2])<.625){
 this.collect(p.i)
 }
 }
 finishWhen(b,dt,delay=.55){
 this.complete=b?this.complete+dt:0
 if(this.complete>delay){this.solved=true;this.spark('complete',0,3,2)}
 }
 first(k,dt){
 const {actors:[j,r],ops:q}=this
 for(let [p,source,key,dest] of [[j,q.torch,'ember',q.lamp],[r,q.spring,'tide',q.lily]]){
 if(p.floor===source)this.checkpoint(p,source)
 if(!this[key]&&(p.request||k[p.i].use)&&p.floor===source){
 this[key]=true
 this.act(p.i);p.angle=p.i?-Math.PI*.7:Math.PI*.7
 this.spark('link',source.x,source.y+1.08,p.i,{x:dest.x,y:dest.y,z:dest.z,delay:.63},source.z)
 this.materialize(dest,p.i,.61)
 }
 }
 this.finishWhen(this.ember&&this.tide&&j.floor===q.altar&&r.floor===q.altar,dt,.98)
 }
 second(k,dt){
 const {actors:[j,r],ops:q}=this
 if(!this.ember){
 if(r.floor===q.west&&(r.request||k[1].use)&&!this.charge){
 if(j.floor===q.lift){this.act(1);r.angle=PI;this.charge=1;this.return=0;this.spark('rise',q.lift.x,q.lift.y,1)}
 else if(r.request>0){r.request=0;this.say('汐再等一等，让烬先登上左边的莲台。',2)}
 }
 if(j.floor===q.spire&&(j.request||k[0].use)){
 this.ember=true;this.act(0);j.angle=PI
 this.checkpoint(j,q.spire)
 for(let [o,d] of [[q.tile1,.22],[q.tile2,.42],[q.tile3,.63]]){
 this.spark('link',q.spire.x,q.spire.y+.96,0,{x:o.x,y:o.y,z:o.z,delay:d},q.spire.z)
 this.materialize(o,0,d)
 }
 }
 }
 if(this.ember){
 for(let p of this.actors){
 if(p.floor===q.rest)this.checkpoint(p,q.rest,q.rest.x+(p.i?-.35:.35))
 if(p.floor===q.east)this.checkpoint(p,q.east,p.i?.87:-.87)
 }
 if(!this.tide&&r.floor===q.rest&&(r.request||k[1].use)){
 this.tide=true;this.act(1);r.angle=PI
 this.spark('link',q.rest.x,q.rest.y+1,1,{x:q.bloom.x,y:q.bloom.y,z:q.bloom.z,delay:.38},q.rest.z)
 this.materialize(q.bloom,1,.37)
 }
 }
 if(this.tide&&[j,r].every(p=>p.floor===q.bloom||p.floor===q.east)&&!this.pair){
 this.since+=dt
 if(this.since>.32){this.pair=1;this.since=0;this.spark('rise',q.bloom.x,q.bloom.y,1)}
 }else this.since=0
 this.finishWhen(this.ember&&this.tide&&j.floor===q.east&&r.floor===q.east,dt)
 }
 stations(){
 let [j,r]=this.actors,d=this.ops.boat
 return [j.z< -2.29&&!j.sleep&&j.y>=d.y-.2&&border(d,j.x,j.z)<.3,r.z>2.29&&r.floor===d]
 }
 third(k,dt){
 const {actors:[j,r],ops:{boat}}=this
 let [bow,aft]=this.stations(),b=this.lights[this.gate]
 if(!b){
 this.tide=false;this.blaze=max(0,this.blaze-dt*5)
 for(let p of this.actors){
 if(hypot(p.x,p.z)<1.83&&p.floor===boat&&(p.request||k[p.i].use)&&!this.seal[p.i]){
 this.seal[p.i]=true;this.act(p.i);this.spark('gem',boat.x,boat.y+.7,p.i,1,0)
 }
 }
 this.finishWhen(this.seal[0]&&this.seal[1],dt,.97)
 return
 }
 if(r.request&&aft){this.tide=!this.tide;r.angle=PI;this.act(1);this.spark(this.tide?'rise':'sink',r.x,r.y,1)}
 if(r.request&&r.floor&&!aft){r.request=0;this.say('汐要站到船尾的青色莲纹上，才能掌潮。')}
 if(j.request&&!bow&&j.floor){j.request=0;this.say('烬站到船头的金色花纹上，就能把火送出去。')}
 const charge=bow&&!!(j.request||k[0].use)
 if(charge){j.spell=.18;j.cast=true;j.angle=Math.atan2(-j.x,b.z-j.z)}
 if(aft&&this.tide)r.cast=true
 this.blaze=approach(this.blaze,charge?1:0,dt*8)
 let match=abs(j.y+1.25-b.y)<.65
 if(match&&charge&&aft&&b.z> -14.75){
 this.progress+=dt*(this.gate===2?6.65:2.03)
 if(this.progress>=1){
 b.lit=true;this.gate++;this.progress=0;this.act(0,.42);this.spark('beacon',b.x,b.y,0,this.gate,b.z)
 this.say(['第一盏亮了。放低船身，再来一次！','最后一盏好高！烬，举火跳起来。','引路灯都亮了。回到船中央吧。'][this.gate-1],2.1)
 }
 }else this.progress=max(0,this.progress-dt*1.74)
 }
 step(controls,dt=stepTime){
 if(this.solved)return
 this.t+=dt;this.stats.time+=dt;this.frames++
 this.stats.splits[this.stage]=(this.stats.splits[this.stage]||0)+dt
 if(this.message&&this.message.until<=this.t)this.message=null
 this.updateSlabs(dt)
 this.place?.before?.(controls,dt)
 for(let i=0;i<2;i++)if(!this.place?.drive?.(this.actors[i],controls[i],dt))this.moveActor(this.actors[i],controls[i],dt)
 this.place?.after?.(controls,dt)
 if(this.room)return
 if(this.stage===0)this.first(controls,dt)
 if(this.stage===1)this.second(controls,dt)
 if(this.stage===2)this.third(controls,dt)
 if(this.stage<=2)keepLanding(this)
 }
}
