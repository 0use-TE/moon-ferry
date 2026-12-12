// The two orientations have disjoint inputs. Each move shifts one bamboo rail by one square.
export function parseWind(lines){
 let obj={},blocks=[]
 for(let i=0;i<36;i++){
 let key=lines[Math.floor(i/6)][i%6]
 if(key==='.')continue
 ;(obj[key]??=[]).push(i)
 }
 for(let [key,spots]of Object.entries(obj).sort()){
 let j=spots[0],m=spots.length,h=spots[1]-j===1,n=h?j%6:Math.floor(j/6),slot=h?Math.floor(j/6):j%6
 if(![2,3].includes(m)||spots.some((v,k)=>v!==j+(h?1:6)*k)||n+m>6)throw Error('malformed rail')
 let cells=Array.from({length:7-m},(_,k)=>Array.from({length:m},(_,j)=>h?6*slot+k+j:6*(k+j)+slot))
 blocks.push({key,h,m,slot,n,cells,i:h?0:1})
 }
 let banks=[0,1].map(i=>blocks.map((b,j)=>b.i===i?j:null).filter(j=>j!==null).sort((a,b)=>blocks[a].slot-blocks[b].slot||blocks[a].n-blocks[b].n))
 return {blocks,banks,initial:blocks.map(o=>o.n)}
}
export function windSolution({blocks},start,cap=50000){
 const taken=new Int8Array(36)
 let list=[{state:start,path:[]}],seen=new Set([start.join('')])
 for(let {state,path} of list){
 if(state[0]===4)return path
 taken.fill(0)
 for(let j=0;j<blocks.length;j++)for(let spot of blocks[j].cells[state[j]])taken[spot]=1
 for(let j=0;j<blocks.length;j++){
 let b=blocks[j],p=state[j]
 for(let k of [-1,1]){
 let v=p+k,cells=b.cells[v]
 if(!cells||taken[cells[k===1?b.m-1:0]])continue
 let s=state.slice();s[j]=v
 let key=s.join('')
 if(seen.has(key))continue
 seen.add(key)
 if(seen.size>cap)return null
 list.push({state:s,path:[...path,[j,k]]})
 }
 }
 }
 return null
}
