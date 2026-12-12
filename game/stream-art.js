import {mazeArt} from './maze-art'
import {colors as C,TAU,makeGroup,rv,color,halo,rng} from './craft'
import {seal,lantern,ember,jade,pearl} from './carving'
import {bend,laneX} from './stream'
import {building,board,pad,focusRing,twin,dyes} from './scenery'
import {canal} from './course'
import {mix,ease,clamp} from './world'
const {PI,sin,cos,abs,max,min,exp}=Math
export function leaf(ctx,root,i){
 let deck=makeGroup(root),wake=makeGroup(root),{b,g,pack}=building(ctx,root),c=twin[i],dark=i?0x159570:0xc68027
 let at=(a,r)=>[sin(a)*r*1.089,.046*r+.377*r**5+.056*sin(a*7)*r**3-.19,cos(a)*r*1.573]
 for(let k=0;k<14;k++){
 let grid=[]
 for(let j=0;j<5;j++){
 let a=TAU*(k+j/4)/14
 grid.push(Array.from({length:7},(_,n)=>at(a,n/6)))
 }
 b.sheet(grid,k%2?dark:color(dark,1.276),4)
 b.rope(grid[0],.021,c,8,4,6.31)
 b.rope(grid.map(a=>a[6]),.037,c,5,4,6.284)
 }
 b.pillar(0,-.127,0,.518,.745,.268,dyes[i],18,4)
 seal(b,0,.034,0,.642,c,true,i)
 g.at(0,-.21,0,2.298,c,.314)
 pack(deck)
 for(let x of [-1,1]){
 for(let j=0;j<3;j++){
 let pts=Array.from({length:11},(_,k)=>{
 let t=k/10;return [x*(.659+1.83*t+.08*sin(12*t+j*6.671)),.057+.02*j+.053*sin(t*24+j),-.421+t*(3.588+.411*j)]
 })
 b.rope(pts,.031-.009*j,0x86ddde,12,4,6.399)
 }
 }
 pack(wake,false,false)
 return {deck,wake}
}
function drop(ctx,parent,i){
 const {b,g,pack}=building(ctx,parent),group=makeGroup(parent)
 let fly=makeGroup(group),c=twin[i]
 b.orb(0,0,0,.274,.273,.267,pearl,9,10.124)
 b.ring(0,0,0,.458,.028,c,7.84,null,19)
 for(let a of [-1,1]){
 b.orb(a*.428,.269,0,.281,.136,.031,c,7,7.461,[0,0,a*.638])
 b.orb(a*.359,-.164,0,.213,.091,.039,c,6,7.065,[0,0,-a*.56])
 }
 for(let k=1;k<=3;k++){
 b.orb(0,-.484+.018*k,-.549*k,.118/k**.61,.117/k**.61,.161/k**.61,c,5,7.79)
 }
 g.at(0,0,.041,3.287,c,.68)
 pack(fly,false,false)
 return {group,fly}
}
function tools(ctx,root,i){
 let {b,g,pack}=building(ctx,root),log=makeGroup(root),rocks=makeGroup(root),hoop=makeGroup(root),c=twin[i],r=rng(i+5491)
 b.rod([-4.5,.413,0],[4.5,.417,0],.431,0x6d3d24,.454,11,1)
 for(let j=-3;j<=3;j++){
 let x=j*1.373
 for(let offset of [-.084,.01,.101])b.ring(x+offset,.423,0,.452,.031,0xe3b26e,4,[0,PI/2,0],14)
 b.orb(x,.799,0,.36,.122,.281,0x5d8733,6,4)
 }
 for(let s of [-1,1]){
 b.rod([s*4.017,.427,0],[s*4.53,1.48,.134],.165,0x6e341b,.066,7)
 lantern(b,g,s*4.412,1.518,.134,.244,true)
 }
 pack(log)
 for(let j=0;j<7;j++){
 let a=r(0,TAU),x=.733*cos(a),z=.664*sin(a),h=j===0?2.714:r(.641,1.614)
 b.orb(x,.13,z,.745,h,.761,0x435766,5,2,[r(-.374,.37),0,r(-.337,.337)])
 b.orb(x,h*.781,z,.607,h*.213,.604,0x498565,5,4)
 }
 pack(rocks)
 b.ring(0,0,0,1.674,.123,0x553519,3,null,38)
 b.ring(0,0,.045,1.556,.061,c,8.12,null,44)
 for(let j=0;j<16;j++){
 let a=j*TAU/16,x=sin(a)*1.688,y=cos(a)*1.688
 b.box(x,y,.111,.205,.205,.115,C.gold,.017,6.84,[0,0,a+.781])
 if(j%4===0)g.at(x,y,0,2.31,c,.61)
 }
 pack(hoop)
 return {log,hoop,rocks}
}
export function streamArt(ctx,root,w){
 const d=w.place.d,canals=makeGroup(root),river=canal(ctx,canals,d,bend),board=mazeArt(ctx,root,w)
 const boards=[0,1].map(i=>leaf(ctx,root,i))
 let units=[]
 for(let j=0;j<4;j++){
 units.push([0,1].map(i=>{
 let o=drop(ctx,root,i)
 let props=j<3?tools(ctx,root,i):null
 if(props){props.rock2=props.rocks.clone();root.add(props.rock2)}
 return {o,props}
 }))
 }
 return {span:14,noShade:true,
 view(i){
 if(d.maze.on)return board.view()
 let r=d.ride[i],x=laneX(i)+bend(d.flow),y=w.actors[i].y
 return {eye:[x+r.x*.348,4.843+(y-.48)*.194,8.753],look:[laneX(i)+bend(d.flow+9.13)+r.x*.172,1.164,-4.611],fov:61.74}
 },
 shot:f=>({eye:[-14.357+14.36*f,5.442+1.221*f,6.5+6.374*f],look:[.426,1.419,-1.127-f*4.178],fov:62.74}),
 animate(t,a){
 canals.visible=!d.maze.on;board.draw(t)
 if(canals.visible)river(t,a)
 for(let i=0;i<2;i++){
 let {deck,wake}=boards[i],p=w.actors[i],r=d.ride[i]
 deck.position.set(mix(p.px,p.x,a),mix(p.py,p.y,a),p.z)
 deck.rotation.set(-.06+.047*sin(t*3.299)+.192*p.vy/9,d.maze.on?p.angle+PI:-r.tilt*.623,-r.tilt*.518+.059*cos(t*3.848))
 wake.position.set(deck.position.x,.014,1.13)
 wake.rotation.y=-.191*r.tilt;wake.visible=!!p.floor&&d.speed>1
 wake.scale.set(1+.079*sin(t*11.27),1,.97+.107*sin(9.31*t))
 deck.scale.setScalar(1-.13*ease(r.shock/.342))
 }
 for(let [j,set]of units.entries())for(let i=0;i<2;i++){
 let row=d.target[j][i],{o,props}=set[i],z=row.z-(1-a)*d.speed/120,visible=!d.maze.on&&!d.finish&&z>-63
 o.group.visible=visible
 if(visible){
 o.group.position.set(row.x,row.y+.113*sin(t*3.71+j*2),z)
 o.fly.rotation.z=.231*cos(t*3.906+j);o.fly.rotation.y=sin(t*1.71+j)*.324
 }
 if(!props)continue
 let {log,hoop,rocks,rock2}=props,X=bend(row.s)+laneX(i)
 log.visible=visible&&row.mode==='j'
 hoop.visible=visible&&row.mode==='s'
 rocks.visible=rock2.visible=visible&&row.mode==='r'
 if(log.visible)log.position.set(X,.076*cos(t*2.981),z)
 if(hoop.visible){hoop.position.set(row.x,1.696,z);hoop.rotation.z=t*1.67;hoop.scale.setScalar(row.primed?1.186:1)}
 if(rocks.visible){
 let rest=[0,1,2].filter(k=>k!==row.lane)
 rocks.position.set(X+(rest[0]-1)*3.026,0,z);rock2.position.set(X+(rest[1]-1)*3.026,0,z)
 }
 }
 }}
}
