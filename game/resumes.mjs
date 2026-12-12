import assert from 'node:assert/strict'
import {testStop} from './tour.mjs'
import {roomStage,paths,nextRoom,firstRoom} from './adventure.js'
import {readRecord} from './journal.js'
import {newRun,journey} from './route.js'
import {readDials} from './gear.js'

assert.equal(journey.length,11)
for(let id of journey){
 const rooms=paths[id]
 assert.equal(rooms[0],firstRoom(id)?.room??null)
 for(let i=0;i<rooms.length;i++){
 let expect=i+1===rooms.length?null:(rooms[i+1]??{end:true})
 assert.deepEqual(nextRoom(id,rooms[i]),expect)
 }
 let stats=newRun();stats.gems[id]=true;stats.time=365
 let a=readRecord({stats,id,resume:{n:25,maze:{}}})
 assert(a.stats.gems[id]);assert.equal(a.stats.time,365)
 assert.deepEqual(a.resume,firstRoom(id))
}
const old=(id,resume)=>readRecord({stats:newRun(),id,resume})
assert.deepEqual(old(1,{room:'sluice'}).resume,{room:'lily'})
assert.deepEqual(old(7,{room:'prism',n:6}).resume,{room:'prism'})
assert.deepEqual(old(2,{room:'voyage',reach:2}).resume,{room:'voyage'})
assert.deepEqual(old(2,{end:true,gate:2}).resume,{end:true,gate:2})
assert.equal(old(0,{room:'unknown'}),null)
assert.equal(old(4,{room:'deep'}),null)
let reps=0
for(let solo of [false,true])for(let id of Object.keys(roomStage)){
 let keys=new Set(),r=0
 let run=testStop(id,solo,{quiet:true,controller(w,t,k){
 if(w.version!==r){
 r=w.version
 if(w.resume)keys.add(JSON.stringify(w.resume))
 }
 return k
 }})
 assert(run.w.solved,id)
 assert(keys.size>0,id+' no saved state')
 for(let data of keys){
 let resume=JSON.parse(data)
 let slot=readRecord({stats:newRun(),schema:3,solo,id:roomStage[id],resume})
 assert.deepEqual(slot.resume,resume)
 let v=testStop(id,solo,{quiet:true,resume:slot.resume,max:183})
 if(!v.w.solved)console.log(id,data,v.w.place.status(),v.w.actors.map(p=>[p.floor?.id,p.x,p.z]))
 assert(v.w.solved,id)
 reps++
 }
 console.log('ROOM',id,solo?'solo':'coop',keys.size)
}
let set=new Set()
for(let n=0;n<4096;n++){
 let vector=Array.from({length:6},(_,j)=>n>>(2*j)&3)
 set.add(readDials(vector).join(''))
}
assert.equal(set.size,4096)
console.log(reps,'room resumes and v2 migration passed')
