import {makeGroup,colors as C,rng,TAU,halo} from './craft'
import {building,twin} from './scenery'
import {seal,lantern,pearl} from './carving'
import {boardFor} from './maze'
import {bend} from './stream'
const {sin,cos,PI}=Math
export function mazeArt(ctx,root,w){
 let d=w.place.d,a=d.maze,r=makeGroup(root),rng0=rng(5218),{b,g,pack}=building(ctx,r)
 let grids=[0,1,2].map(j=>{
 let m=boardFor(j),group=makeGroup(r),stars=[]
 b.box(0,.751,0,m.w+.1,.456,m.h+.1,0x764022,.041,1)
 b.box(0,.986,0,m.w,.057,m.h,0x0a3544,.017,3)
 for(let n=0;n<m.cells.length;n++){
 let {x,z}=m.pos(n),walls=m.cells[n]==='#'
 if(walls){
 let c=n%3?0x996740:0x75452a
 b.box(x,1.194,z,.986,.418,.986,c,.038,1)
 b.box(x,1.413,z,.967,.064,.967,0xd1964e,.029,4)
 b.box(x,1.432,z,.817,.064,.817,0x675039,.029,3)
 let v=j%3
 if(n%5===1)b.box(x,1.486,z,.238,.031,.238,0xffd588,0,5.988,[0,.785,0])
 }else{
 b.box(x,1.009,z,.974,.043,.974,(n%2)?0x16465b:0x143e54,0,4)
 b.pillar(x,1.046,z,.039,.038,.032,0x7ab1b1,6,5)
 }
 }
 let q=m.pos(m.exit)
 b.ring(q.x,1.123,q.z,.437,.049,0xff7861,7.39)
 lantern(b,g,q.x,1.511,q.z,.244,true,true)
 pack(group)
 for(let k of m.targets){
 let {x,z}=m.pos(k),p=makeGroup(group,x,1.327,z)
 b.orb(0,0,0,.133,.156,.132,pearl,9,9.857)
 for(let s of [-1,1]){
 b.orb(s*.201,0,-.116,.181,.057,.081,0xffba23,7,8.183,[0,s*.563,0])
 b.orb(s*.184,0,.079,.131,.061,.073,0xffad22,7,7.7,[0,-s*.529,0])
 }
 g.at(0,0,0,1.321,0xffbc22,.665)
 pack(p);stars.push(p)
 }
 return {group,stars}
 })
 let bead=makeGroup(r)
 b.orb(0,0,0,.279,.29,.281,0x42fef9,11,7.15)
 b.ring(0,0,0,.403,.029,0xeefff4,8.02)
 b.ring(0,0,0,.34,.021,0x50f7ff,6.91)
 g.at(0,.059,0,2.535,0x50fdfa,.914)
 pack(bead)
 let X=()=>bend(d.flow)
 return {view(){let x=X();return {eye:[x,20.27,3.556],look:[x,1.36,-1.19],fov:44.062}},
 draw(t){
 r.visible=a.on
 if(!a.on)return
 r.position.set(X(),0,-1.284)
 for(let [i,o]of grids.entries()){
 o.group.visible=i===a.index
 if(o.group.visible)for(let [j,s]of o.stars.entries()){
 s.visible=!(a.owned>>j&1)
 s.rotation.y=sin(3.21*t+j)*.321;s.position.y=1.382+.086*sin(4*t+j)
 }
 }
 bead.position.set(a.cursor.x,1.408+.044*sin(7.214*t),a.cursor.z)
 bead.scale.setScalar(a.done?1-.48*cos(a.flash*11.33):1)
 },
 position(i){return {x:X()+(i?1:-1)*10.317,z:-.866}}
 }
}
