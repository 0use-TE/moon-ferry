import {whale} from './whale.js'
import {kite} from './kite.js'
import {glacier} from './glacier.js'
import {tower} from './tower.js'
import {roofs} from './roofs.js'
import {festival} from './festival.js'
import {deep} from './deep.js'
import {dragon} from './dragon.js'
import {prism} from './prism.js'
// Logic is independent of the renderer. Every stop shares the fixed step, checkpoints and input.
import {loom} from './loom.js'
import {lily} from './lily.js'
import {swing} from './swing.js'
import {voyage} from './voyage.js'
import {words} from './words.js'
import {market} from './market.js'
import {drums} from './drums.js'
import {mill} from './mill.js'
import {stream} from './stream.js'
import {mirrors} from './mirrors.js'
import {wind} from './wind.js'
import {cloud} from './cloud.js'
import {guardian} from './guardian.js'
const stops={whale,kite,glacier,tower,roofs,festival,deep,dragon,prism,loom,lily,swing,voyage,words,3:market,4:drums,5:mill,6:stream,7:mirrors,8:wind,9:cloud,10:guardian}
export function visit(w,add,player,state){
 const anchor=(o,i,x=o.x,z=o.z)=>player(i,o,x,z)
 const enter=(a,b)=>{w.actors=[a,b]}
 return stops[w.room||w.stage](w,{add,anchor,enter},state||{})
}
export function msg(text,o=null,label='',y=.38){return {text,o,label,y}}
export function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
export function near(p,o,r=1.4){return !p.sleep&&p.floor&&distance(p,o)<r&&Math.abs(p.y-o.y)<.83}
export function moveTo(p,o,x=o.x,z=o.z){
 Object.assign(p,{x,z,y:o.y,px:x,pz:z,py:o.y,floor:o,home:{o,x,z},teleport:true,vx:0,vz:0,vy:0,land:0,angle:Math.PI,coyote:0,invul:.3,sleep:0,tap:0,request:0,spell:0,jumping:false,cast:false})
}
export function who(w,i,text,point=null,name=''){
 return msg((w.solo?'按 {swap} 换'+(i?'汐':'烬')+'，':'')+text,point,name,2.78)
}
export function resolve(w,i,point,kind='gem'){
 w.spark(kind,point.x,point.y+.48,i,1,point.z)
}
export function direction(p,o,yaw=0){
 let dx=o.x-p.x,dz=o.z-p.z
 let a=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-(dx*Math.sin(yaw)+dz*Math.cos(yaw)))
 return ['前','右前','右','右后','后','左后','左','左前'][(Math.round(a*4/Math.PI)+8)%8]
}
