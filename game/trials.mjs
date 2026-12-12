import {Realm,still} from './world.js'
import {testStop} from './tour.mjs'
import assert from 'node:assert/strict'
const st=[3,4,5,6,7,8,9,10]
for(let solo of [false,true])for(let id of st){
 let resets=[],once=false,sub=0
 let run=testStop(id,solo,{controller:(w,t,k)=>{
 let d=w.place.d
 if(w.version>sub){sub=w.version;if(w.resume)resets.push(JSON.parse(JSON.stringify(w.resume)))}
 if(id===8&&!once&&d.at[0]===4&&!w.actors[0].floor){
 let p=w.actors[0];p.floor=null;p.y=0;p.vy=-6;once=true
 }
 if(id===3&&!once&&d.state[0]===1){
 let p=w.actors[0];if(!solo||!w.active){p.x=0;p.floor=null;p.y=.03;p.vy=-2;once=true}
 }
 if(id===5&&!once&&d.started&&d.f>.32){let p=w.actors[d.rider];p.x=0;p.floor=null;p.y=.03;p.vy=-2;once=true}
 return k
 }})
 assert(run.w.solved)
 if(once)assert.equal(run.w.stats.falls,1)
 let n=0
 for(let save of resets){let replay=testStop(id,solo,{resume:save,quiet:true})
 assert(replay.w.solved)
 n++}
 console.log(id,solo?'solo':'dual',n,'resumes passed')
}
let w=new Realm(5,null,()=>{},{resume:{phase:0,done:true}}),d=w.place.d,p=w.actors[d.rider]
Object.assign(d,{f:.5,started:true})
p.floor=d.exit;p.z=d.exit.z;p.y=d.exit.y
w.step(still())
assert.equal(p.floor,d.basket)
console.log('premature jump rescue OK')
