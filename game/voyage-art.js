import {makeGroup,colors as C,TAU,rv,halo,rng} from './craft'
import {planks,dock,lantern,hanging,seal,rail,flower,movingBase} from './carving'
import {building,twin,bank,focusRing,pad,lampLine} from './scenery'
import {roof,pine,lotusField,pavilion,willow,rocks,paper} from './estuary'
import {ferry} from './devices'
import {letter} from './inscription'
import {mix,ease,clamp} from './world'
const {PI,sin,cos,max,abs}=Math
export function voyageArt(ctx,root,w){
 const {d,rower,puzzle}=w.place
 let {b,g,pack}=building(ctx,root),R=rng(904+d.reach)
 const backdrop=bank(ctx,root,2,{margin:14.67,span:22.462,end:d.end.z-11.24,rows:22,rear:80,near:false})
 let ship=ferry(ctx,root,d.vessel)
 let posts=d.gates.map((v,j)=>{
 let r=makeGroup(root,0,0,v.z),plaques=[],halos=[]
 for(let x of [-11.962,-3.949,3.949,11.962]){
 let sign=x<0?-1:1
 b.pillar(x,.592,0,.726,.634,1.836,C.slate,12,2)
 b.pillar(x,4.044,0,.252,.184,6.887,C.crimson,12,1)
 for(let h of [1.363,1.768,6.536,7.236])b.pillar(x,h,0,.309,.311,.152,C.brass,10,3)
 b.box(x,6.472,0,1.411,.162,1.174,C.bark,.034)
 b.pillar(x,7.684,0,.306,.089,1.057,C.gold,8,3)
 lantern(b,g,x,8.158,0,.317,true)
 }
 b.box(0,7.122,0,24.77,.572,.718,0xa7411b,.058)
 b.box(0,6.869,.433,24.87,.107,.052,C.gold,.022,3)
 for(let k=0;k<3;k++){
 let x=d.columns[k]
 roof(b,x,7.224,0,8.094,3.783,1.446,false,true)
 for(let s of [-1,1]){
 let X=x+2.473*s
 b.rod([X,6.781,0],[X,5.882,0],.023,C.brass,.021,5,3)
 lantern(b,g,X,5.578,.047,.31,true)
 }
 let q=letter(r,x,5.257,.416,2.54,2.54,j%2?1:0)
 q.plate.rotation.x=-.294
 plaques.push(q)
 b.rod([x,5.243,0],[x,7.061,0],.091,C.brass,.08,6,3)
 pack(r)
 let corona=makeGroup(r,x,5.257,.412)
 b.ring(0,0,0,1.43,.055,0xffd166,8.157,null,33)
 for(let n=0;n<12;n++){
 let a=n*PI/6
 b.orb(1.619*sin(a),1.619*cos(a),0,.067,.071,.066,C.gold,5,7.512)
 }
 g.at(0,0,.032,4.215,0xff9912,.379)
 pack(corona)
 halos.push(corona)
 }
 for(let s of [-1,1]){
 let X=s*15.584
 rocks(b,X,-2.652,2.681,R(1.425,3.635),R)
 if(j%2===0)pavilion(b,g,X,1.238,-2.777,3.327,2,R,true)
 else willow(b,X,1.123,-2.577,6.23,-s,R)
 lotusField(b,g,s*12.497,4.69,1.53,R,10)
 for(let h=0;h<9;h++)paper(b,g,s*R(10,18),.022,R(-12,8),R(.111,.228),false,R)
 for(let h=0;h<9;h++)paper(b,g,s*R(6,19),R(8,23),R(-14,11),R(.146,.39),true,R)
 }
 pack(r,true)
 return {r,plaques,halos}
 })
 let marks=[0,1].map(i=>focusRing(ctx,root,i,1.49))
 let land=makeGroup(root)
 for(let [n,o]of [d.base,d.end].entries()){
 dock(b,g,o,24+n)
 for(let i=0;i<2;i++){
 let {x,z,y}=d.paths[i][n?d.last+1:0],s=i?1:-1
 pad(b,{x,y,z},i,1.352)
 b.pillar(6.941*s,y+1.782,z-1.902,.173,.137,3.658,C.crimson,8)
 lantern(b,g,6.941*s,y+3.568,z-1.902,.417,true)
 if(n){
 b.pillar(s*5.062,y+2.271,z-2.219,.237,.189,4.94,C.crimson,10)
 b.box(s*5.062,y+4.198,z-2.077,1.693,.213,1.191,C.gold,.055,3)
 lantern(b,g,x,y+3.16,z-2.271,.622,true)
 }
 }
 if(n){
 b.box(0,o.y+4.604,o.z-2.193,11.915,.652,1.215,C.bark,.072)
 roof(b,0,o.y+4.914,o.z-2.224,15.216,4.86,2.566,false,true)
 let text=letter(land,0,o.y+4.436,o.z-1.483,3.489,1.171,2,1)
 text.change(['灯谜渡','算珠渡','旧梦渡'][d.reach])
 }
 }
 for(let n=0;n<=d.last;n++){
 for(let a of [-1,1]){
 let x=a*11.156,z=d.base.z-n*5.733
 if(n%2)pine(b,x,.481,z,R(4.234,6.813),-a,R,n%3===0,true)
 else hanging(b,g,x,.419,z,-a,1.224)
 rocks(b,x,z,1.849,R(1.123,2.184),R)
 lotusField(b,g,x-a*2.14,z,1.881,R,8)
 }
 if(n%3===2)lampLine(b,g,[-12.91,11.677,d.base.z-n*5.733],[12.91,11.677,d.base.z-n*5.733],1.786,11,.212)
 }
 pack(land)
 let tiles=d.slabs.map(o=>[o,movingBase(ctx,land,o)])
 let arrow=makeGroup(root)
 for(let n=0;n<3;n++)for(let s of [-1,1]){
 b.rod([s*.344,0,n*.467],[0,0,n*.467-.291],.041,0xffed88,.063,6,7.571)
 }
 pack(arrow)
 function animate(t,a){
 backdrop(t)
 let vessel=d.vessel,x=mix(vessel.px,vessel.x,a),z=mix(vessel.pz,vessel.z,a)
 ctx.boatCentre.value.set(x,d.dock?0:1,z)
 ship.root.position.set(x,mix(vessel.py,vessel.y,a),z)
 ship.body.rotation.z=.021*cos(t*2.081)-d.helm*.041
 ship.body.rotation.x=.016*sin(t*2.17)
 ship.body.rotation.y=-d.helm*.036
 for(let [j,{r,plaques,halos}]of posts.entries()){
 r.visible=z+19>d.gates[j].z&&z-90<d.gates[j].z
 if(!r.visible)continue
 for(let [k,u]of plaques.entries()){
 let g0=d.gates[j],lit=g0.lit.includes(k),mark=d.guide===j&&(d.hint.on?puzzle()[0]===k:d.lane===k&&abs(d.x-d.columns[k])<1.9)
 u.change(g0.marks[k],lit||mark,j<d.guide&&!lit)
 let halo=halos[k];halo.visible=lit||mark
 halo.rotation.z=t*.929;halo.rotation.x=-.294
 }
 }
 for(let i=0;i<2;i++){
 let m=marks[i],n=d.at[i],v=d.paths[i][n]
 m.visible=d.dock&&v&&!d.lit[i][n]&&n!==d.last
 if(m.visible){m.position.set(v.x,v.y+.04,v.z);m.rotation.y=t*(i?1:-1)}
 }
 land.visible=z<d.port+65.212
 for(let [o,item]of tiles){
 item.root.visible=o.scale>.002
 if(!item.root.visible)continue
 item.root.position.set(mix(o.px,o.x,a),mix(o.py,o.y,a)-(1-o.scale)*1.041,o.z)
 item.root.scale.setScalar(.317+.683*o.scale)
 }
 arrow.visible=d.dock&&d.at.some(n=>n<0);arrow.position.set(0,vessel.y+.129+.031*sin(t*4.52),z-4.717)
 }
 function view(){
 let o=d.vessel
 return {eye:[d.x*.713,12.78,o.z+13.873],look:[d.x*.712,1.53,o.z-6.551],fov:56.18}
 }
 return {animate,view,usesView:()=>!d.dock,span:19}
}
