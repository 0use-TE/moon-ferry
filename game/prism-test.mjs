import assert from 'node:assert/strict'
import {Realm,still} from './world.js'
import {testStop} from './tour.mjs'
import {bridges,routeOf} from './stringPath.js'
let total=0
for(let [i,layout] of bridges.entries()){
 let b=routeOf(layout),q=[b.start],visited=new Map([[b.key(b.start),0]])
 // Build reverse adjacency and flood from the solved state. This checks every
 // legal configuration, including detours with a partly collected set.
 let reverse=new Map(),terminal=new Set(),tiles=[new Set(),new Set()]
 let shortest=Infinity,steps=0
 for(let [index,node] of q.entries()){
  let k=b.key(node)
  if(b.finish(node)){
   terminal.add(k);shortest=Math.min(shortest,visited.get(k))
   continue
  }
  assert.notEqual(node[0],node[1])
  assert(b.tiles[node[0]].close[node[1]])
  for(let id of [0,1]){
   tiles[id].add(node[id])
   for(let v of [0,1,2,3]){
    if(b.error(node,id,v))continue
    let next=b.go(node,id,v),n=b.key(next)
    if(!reverse.has(n))reverse.set(n,[])
    reverse.get(n).push(k);steps++
    if(!visited.has(n)){q.push(next);visited.set(n,visited.get(k)+1)}
   }
  }
 }
 assert.equal(b.solve(b.start).length,shortest)
 for(let j of terminal)for(let k of reverse.get(j)||[])terminal.add(k)
 assert.equal(terminal.size,q.length)
 console.log('court',i+1,'states',q.length,'edges',steps,'minimum',shortest,
  'unreachable',b.tiles.filter(t=>!tiles[0].has(t.u)&&!tiles[1].has(t.u)).map(t=>[t.c,t.r]))
 total+=shortest
}
for(let solo of [true,false])for(let mode of ['charged','early','secondJump']){
 let run=testStop('prism',solo,{quiet:true,controller:(w,t,keys)=>{
  for(let j of [0,1]){
   if(!keys[j])continue
   let s=w.place.d.travel[j]
   if(mode==='charged')keys[j]&=31
   else if(mode==='early')keys[j]=keys[j]|32
   else if(s&&!s.to)keys[j]=s.time>.154?16:0
  }
  return keys
 }})
 assert(run.w.solved)
 assert.equal(run.w.stats.scores.prism,total)
 console.log(mode,solo?'solo':'duo',run.w.t.toFixed(2),total,'dashes')
}
// Non-holding, blocked jumps, simultaneous moves, and an inactive jumper.
const w=new Realm(7,null,()=>{},{resume:{room:'prism'}}),d=w.place.d
function tick(spec,n){
 let keys=still()
 for(let [i,x,z] of spec)Object.assign(keys[i],{x,z,jump:true,press:true})
 for(let j=0;j<n;j++){
  w.step(keys)
  for(let k of keys)k.press=false
 }
}
tick([[0,0,-1]],8);tick([],122)
assert.deepEqual(d.at,d.board.start)
tick([[0,0,-1],[1,0,-1]],111)
assert.equal(d.count,2)
tick([[0,-1,0],[1,1,0]],111)
assert.equal(d.count,3)
assert.equal(d.fault[1],1)
assert(d.board.tiles[d.at[0]].close[d.at[1]])
assert(d.board.solve(d.at))
assert.equal(w.stats.falls,0)
console.log('simultaneous contested jump and short hop OK')
