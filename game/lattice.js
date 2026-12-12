// Inverse search maps every recoverable position to the next shove.
// The person moving the seal must stand on a clear neighbouring square.
export const W=6,H=5,N=W*H
export const offsets=[-W,1,W,-1]
export function adjacent(c,h){
 if((h===1&&c%W===W-1)||(h===3&&c%W===0))return -1
 let s=c+offsets[h]
 return s<0||s>=N?-1:s
}
export const stateKey=c=>c[0]*N+c[1]
export function rules(locks,goals){
 const free=c=>c>=0&&!locks.includes(c)
 function attempt(pos,i,h,rev=false){
 let q=pos[i],other=pos[1-i],from=adjacent(q,h^2)
 if(!free(from)||from===other)return null
 let to=rev?adjacent(from,h^2):adjacent(q,h)
 if(!free(to)||to===other)return null
 let next=pos.slice()
 next[i]=rev?from:to
 return {i,h,from:rev?to:from,target:rev?q:to,next}
 }
 const queue=[goals.slice()],graph=new Map([[stateKey(goals),{length:0,ways:[]}]])
 for(let pos of queue){
 let n=graph.get(stateKey(pos)).length
 for(let i=0;i<2;i++)for(let h=0;h<4;h++){
 let m=attempt(pos,i,h,true)
 if(!m)continue
 let id=stateKey(m.next)
 if(!graph.has(id)){
 queue.push(m.next);graph.set(id,{length:n+1,ways:[]})
 }
 let cell=graph.get(id)
 if(cell.length===n+1)cell.ways.push({i,h,from:m.from,target:m.target,next:pos})
 }
 }
 function plan(pos){
 let v=graph.get(stateKey(pos))
 if(!v)return null
 return v
 }
 return {graph,plan,attempt}
}
