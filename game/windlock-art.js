import {TAU,colors as C,makeGroup,halo} from './craft'
import {building,twin} from './scenery'
import {letter} from './inscription'
import {lantern} from './carving'
import {ease,mix} from './world'
import {pinPlans} from './windlock'
const {sin,cos,PI}=Math
export function windPanel(ctx,root,w){
 const {d,locks}=w.place,a=d.lock
 const base=makeGroup(root),{b,g,pack}=building(ctx,base)
 base.visible=false
 b.box(0,0,-.171,6.367,6.329,.32,0x432434,.095,1)
 for(let x=0;x<6;x++)for(let y=0;y<6;y++){
 let X=x-2.5,Y=2.5-y
 b.box(X,Y,.005,.979,.979,.084,y===2?0x66402e:(x+y)%2?0x213655:0x2a3d52,.037,3)
 b.box(X,Y,.063,.117,.117,.021,0x836149,.006,3,[0,0,.785])
 }
 for(let s of [-1,1]){
 b.box(0,s*3.096,.137,6.481,.166,.296,C.brass,.037,3)
 for(let y of [-1.489,2.017]){
 let h=y<0?3.126:2.107
 b.box(s*3.093,y,.137,.201,h,.281,C.brass,.041,3)
 }
 for(let t of [-1,1]){
 b.orb(s*3.064,t*3.092,.17,.159,.166,.122,C.gold,7,3)
 b.ring(s*3.306,t*2.752,-.103,.314,.059,C.brass,3,null,20)
 }
 b.rod([3.272,.518+s*.348,.246],[3.693,.518,.246],.089,0xffe47e,.077,6,8.079)
 }
 b.box(-3.093,.5,.137,.201,1.183,.281,C.brass,.039,3)
 g.at(3.406,.518,.329,2.418,0xffcc63,.697)
 pack()
 let groups=pinPlans.map((data,i)=>{
 let sheet=makeGroup(base)
 let list=data.blocks.map((o,j)=>{
 let node=makeGroup(sheet),long=o.m-.084,short=.889,c=j===0?0xffba35:o.i?0x1e8886:0xb3442a
 b.box(0,0,.213,long,short,.309,c,.066,1)
 b.box(0,0,.372,long-.245,.663,.048,j===0?0xffb629:o.i?0x37b7b4:0xcc6731,.019,4)
 for(let s of [-1,1]){
 let x=s*(long*.5-.197)
 b.box(x,0,.409,.092,.77,.064,C.brass,.014,3)
 for(let t of [-1,1]){
 b.orb(x,.245*t,.462,.041,.042,.048,C.gold,6,3)
 b.rod([s*.177,t*.138,.434],[s*.344,0,.434],.031,j===0?0x6b2716:C.gold,.038,6,j===0?3:5.981)
 }
 }
 if(!j){
 b.facet([.01,0,.441],[-.409,.27,.441],[-.163,-.193,.441],0xfffbce,5.673)
 b.facet([-.18,.009,.464],[.382,0,.463],[-.428,-.248,.46],0xfffbce,6.724)
 g.at(0,0,.471,1.627,0xffbe2a,.471)
 }
 pack(node)
 let edge=makeGroup(node),col=twin[o.i]
 for(let s of [-1,1]){
 b.box(0,s*.397,.425,long-.104,.037,.042,col,.01,8.474)
 b.box(s*(long*.5-.056),0,.425,.037,.827,.042,col,.01,8.474)
 g.at(s*(long*.5-.094),0,.462,.792,col,.632)
 }
 pack(edge)
 node.rotation.z=o.i?-PI/2:0
 return {node,edge}
 })
 return {sheet,list}
 })
 let cursor=new Array(2).fill().map((_,i)=>{
 let g0=makeGroup(base),t=letter(g0,0,0,.601,.593,.593,i)
 t.change(i?'汐':'烬',true);return g0
 })
 function draw(t){
 base.visible=a.on
 if(!a.on)return
 let o=d.rows[0][a.row]
 base.position.set(0,o.y+3.252,o.z-2.532);base.rotation.x=-.123
 base.scale.setScalar(1.432)
 for(let [j,v]of groups.entries()){
 v.sheet.visible=j===a.index
 if(!v.sheet.visible)continue
 let selected=[locks.chosen(0),locks.chosen(1)]
 for(let [k,n]of v.list.entries()){
 let b=a.board.blocks[k],loc=a.smooth[k]+(b.m-1)*.5
 let X=b.h?loc-2.5:b.slot-2.5,Y=b.h?2.5-b.slot:2.5-loc
 let active=selected[b.i]===k
 if(k===0)X+=ease(a.flash/.576)*1.732
 n.node.position.set(X,Y,active?.075:0)
 n.edge.visible=active||a.hint.on&&a.path?.[0]?.[0]===k&&sin(11.62*t)>.14
 if(active){
 let error=a.bump[b.i]>.01
 n.node.position.z+=error?.067*sin(48*t):.016
 cursor[b.i].position.set(X-(b.h?.553:0),Y+(b.h?0:.553),.064)
 }
 }
 }
 }
 function view(){
 let o=d.rows[0][a.row]
 return {eye:[0,o.y+6.81,o.z+16.396],look:[0,o.y+3.339,o.z-2.179],fov:39.751}
 }
 return {draw,view}
}
