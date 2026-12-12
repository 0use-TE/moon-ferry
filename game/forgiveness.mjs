import {testStop} from './tour.mjs'
import {Realm,still} from './world.js'
import assert from 'node:assert/strict'
// Hold on to the previous frame's intent for 100–220 ms at a time.
// This intentionally misses some notes, gates and wave jumps.
for(let id of ['loom','lily','swing','words','sluice','voyage',3,4,5,6,7,8,9,10]){
 let a=0,b=0,results=[]
 for(let delay of [6,9,13]){
 let frame=0,seed=4864,held=[0,0],ttl=[0,0]
 let {w}=testStop(id,false,{gems:false,quiet:true,max:255,controller:(w,t,choice)=>{
 frame++
 return choice.map((m,i)=>{
 if(ttl[i]<=0){
 seed=(seed*48271)%2147483647
 ttl[i]=delay+seed%3;held[i]=m
 }
 ttl[i]--;return held[i]
 })
 }})
 results.push([w.solved?'ok':'miss',w.t.toFixed(1),JSON.stringify(w.stats.scores),w.stats.falls,w.place.status()[0]].join(' '))
 }
 console.log(id,results.join(' | '))
}
for(let id of [3,4,5,6,7,8,9,10]){
 let w=new Realm(id)
 for(let n=0;n<120*180;n++){
 let k=still()
 if(n===0)for(let item of k)item.use=item.fire=true
 w.step(k)
 }
 console.log('unattended',id,w.place.status()[0])
 assert(!w.solved)
}

for(let solo of [false,true])for(let id of [6,9,10]){
 let seen=false
 let {w}=testStop(id,solo,{quiet:true,max:420,controller:(w,t,k)=>{
 let d=w.place.d
 if(t>1&&t<58){return [0,0]}
 if(id===9&&d.at>=d.plan.length||id===6&&d.n>=d.sectionSize||id===10&&d.spirits.some(r=>r.wet))seen=true
 return k
 }})
 console.log('catchup',id,solo?'solo':'coop',w.t.toFixed(1),w.solved,seen)
 assert(seen&&w.solved)
}
