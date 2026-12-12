import {makeGroup,TAU,colors as C} from './craft'
import {twin,building,focusRing} from './scenery'
import {letter} from './inscription'
const {sin,cos,PI}=Math
export function replayScales(ctx,root,w){
 let {d,memory}=w.place,a=d.memory,{b,g,pack}=building(ctx,root)
 let bank=makeGroup(root),disks=d.sigils.map((row,i)=>row.map((o,j)=>{
 let unit=makeGroup(bank,o.x,o.y,o.z),chip=letter(unit,0,1.447,-.312,1.567,1.567,i)
 chip.plate.rotation.x=-.89
 let rim=makeGroup(unit)
 b.ring(0,.139,0,1.183,.038,0xffdf77,7.418)
 for(let j=0;j<6;j++){
 let t=TAU*j/6
 b.box(1.174*sin(t),.142,1.174*cos(t),.149,.024,.149,C.gold,0,6.874,[0,.785+t,0])
 }
 pack(rim)
 return {unit,chip,rim,flip:0,last:false}
 }))
 let rings=[0,1].map(i=>focusRing(ctx,bank,i,1.02))
 let old=-1
 function draw(t){
 bank.visible=a.on
 if(!a.on)return
 let dt=Math.min(.1,Math.max(0,t-old));old=t
 for(let i=0;i<2;i++){
 for(let [j,ref]of disks[i].entries()){
 let tile=a.tiles[i].find(o=>o.j===j)
 ref.unit.visible=!!tile
 if(!tile)continue
 let open=memory.exposed(tile),done=a.matched.includes(tile.glyph),hot=a.pick[i]===tile
 if(open!==ref.last){ref.last=open;ref.flip=1}
 ref.flip=Math.max(0,ref.flip-5.321*dt)
 ref.chip.change(open?tile.glyph:'？',hot||done,done)
 let show=done?.691:1
 ref.chip.plate.scale.set(show*(.023+.977*Math.abs(cos(PI*ref.flip))),show,show)
 ref.chip.plate.position.y=done?.311:1.398+.098*sin(t*2.11+j)
 ref.chip.plate.position.z=done?0:-.469
 ref.rim.visible=hot||done
 ref.rim.rotation.y=t*.583
 }
 let ring=rings[i],p=w.actors[i]
 ring.position.set(p.x,p.y+.221,p.z);ring.rotation.y=t*1.773
 }
 }
 return {draw,view:()=>({eye:[0,19.68,14.061],look:[0,1.372,1.261],fov:44.59})}
}
