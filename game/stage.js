import {lesson} from './trails'
import {createSite} from './place.js'
import {altar,ferry,boatLights} from './devices'
import * as T from 'three'
import {estuary,willow} from './estuary'
import {Craft,Glows,rv,makeGroup,put,halo,shade,rng,TAU} from './craft.js'
import {dock,plinth,planks,lantern,hanging,seal,rail,movingBase,flower,ember,jade,pearl,grass} from './carving.js'
import {clamp,mix,ease,under} from './world.js'
const {sin,cos,PI,min,max}=Math
function gem(ctx,root,x,y,z){
 let g=makeGroup(root,x,y,z),b=new Craft(),r=.245
 let grid=[]
 for(let i=0;i<=22;i++){
 let a=i/22*PI*1.42+.29*PI,f=sin(i/22*PI),s=r*(.986-.65*f)
 grid.push([[r*cos(a),r*sin(a),-.005],[.56*(r+s*.786)*cos(a),.56*(r+s*.786)*sin(a),.035*f],[s*cos(a),s*sin(a),-.005]])
 }
 b.sheet(grid,0xffdf62,7.26)
 b.orb(.106,.015,0,.052,.052,.052,pearl,6,8)
 b.flush(g,ctx.mat)
 halo(g,ctx.soft,0,0,0,1.79,0xffb42a,.79)
 return g
}
export function mainDeck(ctx,scene){
 let root=makeGroup(scene),b=new Craft(),h=new Glows()
 dock(b,h,{x:0,y:0,z:0,w:8.4,d:3.03},18,true)
 let r=rng(945)
 rail(b,[-3,-1.24],[3,-1.24],0,.46,5)
 willow(b,5.12,.617,-1.74,3.687,-1,r,true)
 for(let i of [-1,1]){
 let X=i===1?2.312:-2.15
 b.rod([X,2.85,.144],[X,2.18,.144],.014,0x9c5225)
 lantern(b,h,X,2.027,.144,.205,true,true)
 }
 b.flush(root,ctx.mat);h.flush(root)
 return root
}
export function construct(ctx,parent,w){
 let root=makeGroup(parent),b=new Craft(),h=new Glows(),moving=new Map()
 if(w.place){
 let special=createSite(ctx,root,w)
 let shard=w.freeGem?gem(ctx,root,...w.gem):null
 function animate(t,a=1){
 special.animate(t,a)
 if(shard){
 let [x,y,z]=w.gem
 shard.visible=!w.picked;shard.rotation.set(.04,.63*sin(t*1.73),-.27-.27*sin(t*.979));shard.position.set(x,y+.091*sin(t*2.94),z)
 }
 }
 return {root,shard,moving,...special,animate}
 }
 for(let [i,o] of w.slabs.entries()){
 if(['dock','high'].includes(o.type))dock(b,h,o,i+15)
 else if(['lotus','ember'].includes(o.type))moving.set(o.id,movingBase(ctx,root,o))
 else if(o.type==='boat')moving.set(o.id,ferry(ctx,root,o))
 else plinth(b,h,o,i+29)
 }
 b.flush(root,ctx.mat);h.flush(root)
 let extras=w.stage<2?[altar(ctx,root,w.ops[w.stage?'spire':'torch'],0),altar(ctx,root,w.ops[w.stage?'rest':'spring'],1)]:[boatLights(ctx,root,w)]
 let teach=w.stage<2?lesson(ctx,root,w):null
 let town=estuary(ctx,root,w.stage),shard=gem(ctx,root,...w.gem)
 function animate(t,a=1){
 town(t,w);if(teach)teach(t);for(let fn of extras)fn(t,w)
 shard.visible=!w.picked;shard.rotation.set(.04, .63*sin(t*1.73),-.27-.27*sin(t*.979));shard.position.y=w.gem[1]+.091*sin(t*2.94)
 for(let [id,base] of moving){
 let o=w.ops[id],m=base.root
 m.visible=o.scale>.001
 if(!m.visible)continue
 m.position.y=mix(o.py,o.y,a)-(1-o.scale)*1.06
 m.scale.setScalar(.34+.66*o.scale)
 if(o.type!=='boat')base.body.position.y=-.013+.013*sin(t*1.5+o.x)
 }
 }
 return {root,animate,shard,moving}
}
