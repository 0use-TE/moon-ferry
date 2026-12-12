import {testStop,F,J,N,L,R} from './tour.mjs'
import {Realm,still} from './world.js'
import {courts} from './lily.js'
import {rules,stateKey} from './lattice.js'
import assert from 'node:assert/strict'
for(let [n,o]of courts.entries()){
 let {graph,plan,attempt}=rules(o.locks,o.goals)
 let total=0
 for(let [id,node]of graph){
 let pos=[Math.floor(id/30),id%30]
 assert.equal(node.length===0,pos.join()===o.goals.join())
 if(node.length)assert(node.ways.length)
 for(let v of node.ways){
 let t=attempt(pos,v.i,v.h)
 assert(t);assert.equal(t.from,v.from);assert.deepEqual(t.next,v.next)
 assert(plan(t.next).length===node.length-1)
 total++
 }
 }
 console.log('COURT',1+n,graph.size,'viable boards',total,'routes',plan(o.pos).length,'moves')
}
let tries=0
for(let i=0;i<2;i++)for(let n=0;n<8;n++)for(let input of [0,N])for(let late of [0,8,17,31,38,45,900,7200]){
 let w=new Realm(0,null,()=>{},{resume:{room:'swing',n,raised:[true,true]}})
 let d=w.place.d,rig=d.rows[n][i].r,p=w.actors[i]
 p.x=rig.x;p.z=rig.launch.z
 let started=-1,dropped=false
 for(let j=0;j<2800+late;j++){
 let k=still(),c=k[i],q=d.tether[i]
 c.z=input?-1:0
 if(!j)c.jump=c.press=true
 if(q?.window&&started<0)started=j
 if(started>=0&&j>=started+late&&q?.window&&!dropped){dropped=c.press=c.jump=true}
 w.step(k)
 if(d.at[i]>n)break
 }
 if(d.at[i]<=n)console.log('failed',i,n,input,late,d.tether[i]?.r,p.z,p.y,started,p.floor?.id)
 assert(d.at[i]>n);assert.equal(w.stats.falls,0);tries++
}
console.log('PENDULUM',tries,'approaches, late grabs, 60s idle, all ok')
for(let id of ['lily','swing'])for(let solo of [false,true]){
 let fallen=false,recovered=false
 let {w}=testStop(id,solo,{quiet:true,max:198,controller(w,t,k){
 let d=w.place.d,p=w.actors[0],test=id==='lily'?d.at[0]===1&&!p.floor:d.tether[0]?.released
 if(test&&!fallen){p.y=-1;p.vy=-4;fallen=true}
 if(fallen&&p.sleep)recovered=true
 return k
 }})
 assert.equal(w.stats.falls,1);assert(recovered);assert(w.solved)
 console.log(id,solo?'solo':'coop','fall recovery OK')
}
let w=new Realm(1,null,()=>{},{resume:{room:'lily',n:2}})
let d=w.place.d,p=w.actors[1],b=d.pool,a=b.rules.plan(b.pos).ways[0]
function fire(q){
 p.x=q.x;p.z=q.z
 let k=still();k[1].fire=true;w.step(k)
 for(let j=0;j<92;j++)w.step(still())
}
assert.equal(a.i,1);fire(b.cells[a.from]);assert.deepEqual(b.pos,a.next)
fire(b.cells[b.pos[1]]);assert.deepEqual(b.pos,courts[2].pos)
console.log('UNDO OK')
