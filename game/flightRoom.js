import {building,twin} from './scenery'
import {stepSpan,recital} from './moon-step'
import {streamer} from './prism-art'
import {makeGroup,rv} from './craft'
import {ropeStudy} from './swing-art'
import {leaf} from './stream-art'
import {wings} from './sails'
import {setSail,setLeaf} from './motionExtras'
import {mix} from './world'
export function flightRoom(ctx,scene,room){
 let tray=makeGroup(scene),units=null
 tray.visible=false
 const layout=()=>{
 let pair=room.id===2,sky=room.act===7||room.act===8
 if(room.act===10){let span=pair?7.821:6.853;return {pair,sky,span,sep:2.466,center:pair?0:.142*span,alt:.728}}
 if(room.act===9){let span=pair?8.451:7.735;return {pair,sky,span,sep:2.549,center:pair?0:.139*span,alt:1.793}}
 let span=sky?(pair?12.71:9.03):(pair?7.32:5.853),sep=sky?5.341:2.612
 let center=pair?0:.142*span,alt=sky?10.67:.363
 return {pair,sky,span,sep,center,alt}
 }
 function on(active){
 tray.visible=active
 if(!active)return
 if(!units){
 units=[0,1].map(i=>{
 let obj=makeGroup(tray)
 let wing=wings(ctx,obj,i),{deck,wake}=leaf(ctx,obj,i)
 wake.visible=false
 let swing=ropeStudy(ctx,obj,i)
 let bridge=makeGroup(tray),{b,g,pack}=building(ctx,bridge)
 for(let s of [-1,1]){
 let z=s*stepSpan*.5
 b.pillar(0,-.345,z,.623,1.058,.542,0x22314a,32,4)
 b.pillar(0,-.112,z,1.048,1.054,.084,twin[i],32,7.462)
 b.pillar(0,-.032,z,1.058,1,.07,i?0x15565f:0x85351a,32,4)
 b.ring(0,.004,z,.929,.022,twin[i],6.745)
 b.ring(0,.005,z,.853,.01,0xffefc8,5.512)
 for(let k=0;k<8;k++){
 let u=k*Math.PI/4
 b.box(.724*Math.sin(u),.007,z+.724*Math.cos(u),.078,.023,.083,0xecc480,.004,5.3,u+Math.PI/4)
 g.at(.974*Math.sin(u),-.123,z+.974*Math.cos(u),.769,twin[i],.341)
 }
 }
 pack()
 let pulse=[streamer(bridge,27,.064,twin[i],0xfff1d3),streamer(bridge,27,.022,0xffffdd,twin[i])]
 return {obj,wing,deck,swing,bridge,pulse}
 })
 }
 let {pair,sky,span,sep,center,alt}=layout()
 for(let [i,o] of units.entries()){
 let p=room.cast[i]
 o.obj.visible=pair||i===room.id
 let x=center+(i?.5:-.5)*(pair?sep:0)
 let y=alt+p.bob
 let ride=room.act===9,z=p.ropeZ||0,dashing=room.act===10
 o.obj.position.set(x+Math.sin(p.spin)*z,y,Math.cos(p.spin)*z);o.obj.rotation.y=p.spin
 o.bridge.visible=dashing&&o.obj.visible
 if(dashing){
 o.bridge.position.set(x,alt,0);o.bridge.rotation.y=p.spin
 for(let j=0;j<2;j++)o.pulse[j](f=>{
 let a=recital(room.frame-(1-f)*.319),u=j?1:-1
 return [u*(.118+.154*Math.sin(f*3.342)),.691+a.y+u*.106,a.z,f*1.1+.062]
 },.39,.725,p.dash)
 }
 o.swing.mount.visible=ride
 if(ride)o.swing.pose(p,room.t,true)
 o.deck.visible=!sky&&!ride&&!dashing
 if(o.deck.visible)setLeaf(o.deck,p,room.t)
 o.wing.harness.visible=sky
 if(sky)setSail(o.wing,p,room.t)
 }
 }
 function position(i){return units[i].obj.position}
 function camera(){
 let {pair,sky,span,sep,center,alt}=layout()
 let zoom=room.range
 let x=center*(1-1/zoom)
 if(room.act===10){
 let p=room.cast[0],r=p.ropeZ
 x+=Math.sin(p.spin)*r*(.332+Math.max(0,zoom-1)*.409)
 let z=Math.cos(p.spin)*r*.451,y=alt+1.073+room.pan+.654*p.bob+.283*(zoom-1),L=span*.954/zoom
 return {eye:rv(x,y+.162*L,z+L),focus:rv(x,y,z),center:rv(x,alt,z)}
 }
 if(room.act===9){
 let p=room.cast[0],r=p.ropeZ
 x+=Math.sin(room.turn)*r*.911
 let z=Math.cos(room.turn)*r*.922,y=alt+1.626+room.pan+.81*p.bob-.526*(zoom-1),L=span*.954/zoom
 return {eye:rv(x,y+.116*L,z+L),focus:rv(x,y,z),center:rv(x,alt,z)}
 }
 let y=alt+.943+room.pan+.327*(zoom-1),dist=span*.949/zoom
 return {eye:rv(x,y+dist*(sky?.157:.224),dist),focus:rv(x,y,0),center:rv(center,alt,0)}
 }
 return {on,position,camera}
}
