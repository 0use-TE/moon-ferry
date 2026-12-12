import {testStop} from './tour.mjs'
import assert from 'node:assert/strict'
import {Realm,still} from './world.js'
import {readDials,dialValue} from './gear.js'
import {tanks,pour,solveWater} from './sluice.js'
import {charts,trail} from './constellations.js'
import {boardFor} from './maze.js'
import {windSolution} from './slatPath.js'
import {pinPlans} from './windlock.js'
let reps=0
for(let solo of [false,true])for(let name of ['words','swing','sluice','lily','loom','prism','voyage0','voyage1','voyage2']){
 let id=name.replace(/[012]$/,''),reach=+name.at(-1)||0
 let keys=new Set(),r=0
 let run=testStop(id,solo,{quiet:true,resume:{room:id,reach},controller:(w,t,k)=>{
 if(w.version!==r){
 r=w.version
 if(w.resume)keys.add(JSON.stringify(w.resume))
 }
 return k
 }})
 assert(run.w.solved,name)
 for(let data of keys){
 let v=testStop(id,solo,{quiet:true,resume:JSON.parse(data),max:171})
 if(!v.w.solved)console.log(name,data,v.w.place.status(),v.w.actors.map(p=>[p.floor?.id,p.x,p.z]))
 assert(v.w.solved)
 reps++
 }
 console.log('ROOM',name,solo?'solo':'coop',keys.size)
}
for(let v of tanks){
 let seeds=[[v.cap[0],0,0]],seen=new Set([seeds[0].join()])
 for(let s of seeds){
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
 let q=pour(s,v.cap,i,j)
 if(seen.has(q.join()))continue
 seeds.push(q);seen.add(q.join())
 }
 let p=solveWater(s,v),i=s
 for(let [a,b]of p)i=pour(i,v.cap,a,b)
 assert.equal(i.join(),v.goal.join())
 }
 console.log('JUG',v.cap,seeds.length,'states')
}
let set=new Set()
for(let n=0;n<4096;n++){
 let vector=Array.from({length:6},(_,j)=>n>>(2*j)&3)
 set.add(readDials(vector).join(''))
}
assert.equal(set.size,4096)
console.log('GEARS',set.size,'states uniquely solvable')
for(let i=0;i<3;i++){
 let m=boardFor(i),q=[m.start],seen=new Set(q)
 for(let from of q){
 assert(m.path(from).length)
 for(let o of m.speeds.get(from))if(o&&!seen.has(o.p)){q.push(o.p);seen.add(o.p)}
 }
 console.log('MAZE',i+1,seen.size,'stopping points, no traps')
}
for(let chart of charts){
 let start=chart.start,list=trail(chart,chart.start,[])
 assert(list.length===chart.edges.length+1)
 let passed=[]
 for(let j=1;j<list.length;j++){
 let ix=chart.edges.findIndex(a=>a.includes(list[j-1])&&a.includes(list[j]))
 assert(ix>=0&&!passed.includes(ix))
 passed.push(ix)
 }
 console.log('SKY',chart.label,passed.length,'edges')
}
for(let o of pinPlans){
 let v=windSolution(o,o.initial)
 assert(v?.length)
 console.log('WIND',o.blocks.length,'blocks, solution in',v.length,'tiles')
}
console.log(reps,'resumes passed')
