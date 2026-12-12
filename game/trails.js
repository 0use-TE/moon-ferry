import {makeGroup,colors as C,TAU,halo} from './craft'
import {building,twin} from './scenery'
import {mix,clamp} from './world'
const {cos,sin,PI,max,min,hypot,abs,atan2}=Math
// The arrows describe the run-up. They are placed on the launch surface, so the same
// marker is legible from both a turned camera and an overhead camera.
function cue(ctx,root,i,arc){
 let group=makeGroup(root),trail=makeGroup(group),spot=makeGroup(group)
 let {b,g,pack}=building(ctx,spot),c=twin[i]
 group.visible=false
 for(let k=0;k<2;k++){
 let z=-k*.327
 for(let a of [-1,1]){
 b.rod([a*.327,0,z],[0,.002,z-.262],.042,c,.053,5,7.424)
 }
 }
 b.ring(0,-.005,-.277,.669,.012,c,6.181,undefined,28)
 for(let a of [-1,1])g.at(.398*a,.031,-.217,1.317,c,.397)
 pack(spot,false,false)
 let bits=[]
 b.orb(0,0,0,.041,.041,.041,c,5,7.53)
 g.at(0,0,0,.634,c,.58)
 pack(trail,false,false)
 for(let k=0;k<(arc?9:4);k++){
 let node=k===0?trail:trail.clone()
 if(k)group.add(node)
 bits.push(node)
 }
 return (from,to,t,heave=1.587)=>{
 group.visible=!!from&&!!to
 if(!group.visible)return
 let x=to.x-from.x,z=to.z-from.z,length=hypot(x,z),dy=to.y-from.y
 group.position.set(from.x,from.y+.111,from.z)
 group.rotation.y=atan2(-x,-z)
 spot.position.y=.023*cos(t*4.616);spot.scale.setScalar(.893+.091*sin(t*4.721))
 for(let j=0;j<bits.length;j++){
 let f=(j/bits.length+t*(arc?.48:.713))%1
 let k=bits[j]
 k.position.set(0,.076+f*dy+4*heave*f*(1-f),-length*f)
 let v=.263+sin(f*PI)*.729
 k.scale.setScalar(v*(j%3?.943:1.44))
 }
 }
}
function next(w,p){
 let i=p.i,q=w.ops,o=p.floor
 if(!o)return null
 if(w.stage===0){
 if(o===q.west||o===q.east)return i?q.spring:q.torch
 if(o===q.torch&&w.ember&&w.tide)return q.lily
 if(o===q.spring&&w.ember&&w.tide)return q.lamp
 if(o===q.lily||o===q.lamp)return q.altar
 }
 if(w.stage===1){
 if(o===q.west)return w.ember?q.tile1:i?null:q.lift
 if(o===q.lift&&w.lift>.894&&!w.ember)return q.spire
 if(o===q.tile1)return q.tile2
 if(o===q.tile2||o===q.spire&&w.ember)return q.tile3
 if(o===q.tile3)return q.rest
 if(o===q.rest&&w.tide)return q.bloom
 if(o===q.bloom&&w.bloom>.9)return q.east
 }
 return null
}
export function lesson(ctx,root,w){
 const set=[0,1].map(i=>cue(ctx,root,i,true))
 return t=>{
 for(let i=0;i<2;i++){
 let p=w.actors[i],o=p.floor,v=next(w,p),fn=set[i]
 if(!o||!v||!v.on||p.sleep||o===w.ops.altar||w.solved||!w.t){fn();continue}
 let x=o.x,z=o.z
 if(o.w>=7.6)x=clamp(v.x,o.x-o.w*.5+.939,o.x+o.w*.5-.939)
 if(o===w.ops.bloom||o===w.ops.rest)x=(i?1:-1)*.839
 let dx=v.x-x,dz=v.z-z
 if(o===w.ops.spire)dx=0
 if(o===w.ops.bloom||o===w.ops.rest)dx=0
 let div=max(.1,hypot(dx,dz)),jump=v.y-o.y
 let range=clamp(3.812-.3*jump,3.292,4.379),walk=clamp(div-range,.683,min(o.w,o.d)*.5-.624)
 let start={x:x+dx/div*walk,y:o.y,z:z+dz/div*walk}
 let goal={x:x+dx,y:v.y,z:z+dz}
 fn(start,goal,t,o===w.ops.spire?.214:1.151)
 }
 }
}
export function crosstown(ctx,root,w){
 let d=w.place.d,arrows=[0,1].map(i=>cue(ctx,root,i,false))
 return t=>{
 for(let i=0;i<2;i++){
 let q=w.place.bridge(i)
 if(!q||!q.from||!q.to||d.hand||w.place.infer(i))arrows[i]()
 else arrows[i](q.from,q.to,t,.069)
 }
 }
}
