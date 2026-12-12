// Stable resume positions for the opening shores, lift and final boat.
// Save only solid ground and completed switches. Velocity and a half-grown
// support never survive a reload. The puzzle rooms have their own records.
const {max,min,round}=Math
function surface(w,id,i){
 let o=w.ops[id],x=o.x,z=o.z
 if(w.stage===0){
 if(id==='west'||id==='east')z=9.52
 if(id==='altar')x=i?.738:-.738
 }
 if(w.stage===1){
 if(id==='west'){x=i?2.34:-2.42;z=12.21}
 if(['tile3','rest','bloom','east'].includes(id))x=(i?1:-1)*.837
 }
 return {o,x,z}
}
function warp(p,{o,x,z}){
 p.x=p.px=x;p.z=p.pz=z;p.y=p.py=o.y;p.floor=o;p.home={o,x,z}
}
function visible(o,on){
 o.kind=o.scale=+on;o.on=on;o.growing=false
}
function mooring(p){
 let m=p.floor||p.home.o
 return m.id
}
export function anchorState(w){
 if(w.place)return w.resume
 if(w.stage===2){
 return {end:true,gate:w.gate,tide:w.tide,stamp:w.seal.slice(),flow:round(w.flow*1000)/1000,
  deck:w.actors.map(p=>[Math.round(p.x*1000)/1000,Math.round(p.z*1000)/1000])}
 }
 let at=w.actors.map(mooring)
 if(!w.ember&&!w.tide&&!w.charge&&at[0]==='west'&&at[1]===(w.stage?'west':'east'))return null
 return {shore:w.stage,at,ember:w.ember,tide:w.tide,lift:!!w.charge,pair:!!w.pair}
}
export function restored(w,data){
 if(!data||w.place)return
 let q=w.ops
 if(w.stage===2&&data.end){
 w.gate=max(0,min(3,data.gate|0))
 w.flow=max(0,min(46,Number(data.flow)||0))
 w.tide=!!data.tide;w.tideHeight=w.tide?1:0
 let o=q.boat;o.y=o.py=o.base+w.tideHeight*2.82
 for(let [j,b]of w.lights.entries()){
 b.z+=w.flow;b.lit=j<w.gate;b.t=b.lit?1:0
 }
 for(let p of w.actors){
 let pos=data.deck?.[p.i]
 if(w.gate===3)w.seal[p.i]=!!data.stamp?.[p.i]
 if(pos?.length===2&&pos.every(Number.isFinite)){
 warp(p,{o,x:max(-2.13,min(2.13,pos[0])),z:max(-4.59,min(4.59,pos[1]))})
 }
 }
 return
 }
 if(data.shore!==w.stage||!data.at)return
 w.ember=!!data.ember;w.tide=!!data.tide
 if(w.stage===0){
 visible(q.lamp,w.ember);visible(q.lily,w.tide)
 }else if(w.stage===1){
 visible(q.lift,!w.ember)
 for(let key of ['tile1','tile2','tile3'])visible(q[key],w.ember)
 visible(q.bloom,w.tide)
 if(!w.ember&&data.lift&&['lift','spire'].includes(data.at[0])){
 w.charge=w.lift=1;q.lift.y=q.lift.py=q.lift.base+3.33
 }
 if(w.tide&&data.pair&&data.at.every(id=>id==='east'||id==='bloom')){
 w.pair=w.bloom=1;q.bloom.y=q.bloom.py=q.bloom.base+2.34
 }
 }
 for(let p of w.actors){
 let id=data.at[p.i]
 if(Object.hasOwn(q,id)&&q[id].on)warp(p,surface(w,id,p.i))
 }
}
// The last safe platform is also the immediate respawn point. Mark a save
// only on a new landing or a change of a puzzle switch, never every frame.
export function keepLanding(w){
 if(w.stage===2){
 let tag=w.gate+'-'+w.tide+'-'+w.seal[0]+'-'+w.seal[1]
 if(tag!==w.landingTag){w.landingTag=tag;w.version++}
 return
 }
 let key=(+w.ember)+2*(+w.tide)+4*w.charge+8*w.pair
 if(key!==w.landingTag){w.landingTag=key;w.version++}
 for(let p of w.actors){
 let o=p.floor
 if(!o||p.lastSlab===o)continue
 p.lastSlab=o;w.version++
 if(w.stage===0||o!==w.ops.lift||p.i===0)p.home=surface(w,o.id,p.i)
 }
}
