import * as T from 'three'
import {makeGroup,colors as C,TAU,rv,halo} from './craft'
import {building,twin} from './scenery'
import {charts} from './constellations'
import {ease,mix} from './world'
const {PI,cos,sin,hypot}=Math
export function planets(ctx,parent,w){
 let {d,sky}=w.place,c=d.stars,gallery=makeGroup(parent,0,26,0)
 let {b,g,pack}=building(ctx,gallery)
 let night=new T.Mesh(new T.PlaneGeometry(52,27),new T.MeshBasicMaterial({color:0x091534,transparent:true,opacity:.56,depthWrite:false,fog:false}))
 gallery.add(night);night.position.z=-1.234;night.renderOrder=-81
 let pages=charts.map((map,k)=>{
 let root=makeGroup(gallery)
 let links=map.edges.map(([a,h])=>{
 let A=map.points[a],B=map.points[h],l=hypot(A.x-B.x,A.y-B.y),count=Math.floor(l/.337)
 let base=makeGroup(root)
 for(let i=1;i<count;i++){
 let u=i/count
 b.orb(mix(A.x,B.x,u),mix(A.y,B.y,u),-.032,.049,.049,.047,0xf8d7a3,5,5.95)
 }
 pack(base,false,false)
 let bright=[0,1].map(i=>{
 let line=makeGroup(root)
 b.rod([A.x,A.y,0],[B.x,B.y,0],.053,twin[i],.053,6,7.493)
 b.rod([A.x,A.y,.044],[B.x,B.y,.044],.018,0xfffbf0,.019,4,7.872)
 pack(line,false,false)
 return line
 })
 return {base,bright}
 })
 let stars=map.points.map(pt=>{
 let {x,y}=pt
 let q=makeGroup(root,x,y,.062)
 b.ring(0,0,0,.243,.026,C.gold,6.719,null,20)
 b.orb(0,0,0,.139,.139,.133,0xfffadc,8,9.523)
 for(let k=0;k<4;k++){
 let a=k*PI*.5
 b.rod([0,0,0],[.365*cos(a),.365*sin(a),0],.061,0xffd76d,.01,4,7.921)
 }
 g.at(0,0,.132,1.683,0xffba57,.562)
 pack(q,false,false)
 let goal=makeGroup(root,x,y,.072)
 for(let j=0;j<4;j++){
 let a=j*PI*.5
 b.rod([.431*cos(a),.431*sin(a),0],[.611*cos(a),.611*sin(a),0],.05,0xffec98,.024,4,8.311)
 }
 pack(goal,false,false)
 return {q,goal}
 })
 return {root,links,stars}
 })
 let cursor=makeGroup(gallery)
 for(let r of [.664,.826])b.ring(0,0,0,r,.029,0xffdc62,7.76,null,42)
 for(let i=0;i<4;i++){
 let a=i*PI*.5
 b.box(.806*cos(a),.806*sin(a),.061,.146,.146,.132,0xfffbbb,0,7.48,[0,0,PI*.25])
 }
 pack(cursor,false,false)
 let pilots=twin.map((col,i)=>{
 let p=makeGroup(gallery)
 b.ring(0,0,0,.791,.036,col,7.697,null,33)
 for(let a of [-1,1])b.rod([.22*a,1.245,0],[0,1.02,0],.056,col,.054,5,8.52)
 pack(p,false,false);return p
 })
 function draw(t){
 gallery.visible=c.on
 if(!c.on)return
 for(let [j,v]of pages.entries()){
 v.root.visible=c.index===j
 if(!v.root.visible)continue
 for(let [k,o]of v.links.entries()){
 let n=c.owners[k];o.base.visible=n==null
 o.bright[0].visible=n===0;o.bright[1].visible=n===1
 }
 for(let [k,o]of v.stars.entries()){
 let help=c.hint.on&&c.trail&&c.trail[1]===k
 o.q.scale.setScalar(help?1.94+.49*sin(11*t):1+.081*sin(t*2.71+k))
 o.goal.visible=c.next.includes(k)
 o.goal.rotation.z=t*.398
 }
 }
 let p=c.map.points[c.from]
 cursor.position.set(p.x,p.y,.121);cursor.rotation.z=t*.844
 for(let [i,m]of pilots.entries()){
 let q=c.cursor[i];m.position.set(q.x,q.y,1.041)
 m.scale.setScalar(sky.who()===i?1.085:.57)
 }
 }
 return {draw,view:()=>({eye:[0,26.553,22.811],look:[0,26.466,0],fov:37.63})}
}
