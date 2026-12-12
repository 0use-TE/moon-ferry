// Each pedestal is one jump away on the x or z axis.  The thread can stretch
// across a knight's move (sqrt 5), but cannot span a 2 by 2 diagonal.
// Vertices of the search graph are (Jin's tile, Xi's tile, collected shards).
export const directions=[[0,-1],[1,0],[0,1],[-1,0]]
export const bridges=[
 ['.AB.','1oo2','oJXo'],
 ['1BA2','1ooo','o.oo','oJX.'],
 ['1oAB2','12oao','o.o.o','oJXob'],
 ['.oBAo1','.bobo2','2oo*oo','ooob..','1oJX..']
]
export function routeOf(layout){
 const tiles=[],index=[],start=[],end=[]
 let mask=0,w=layout[0].length,h=layout.length
 for(let [r,row] of layout.entries()){
  index.push([])
  for(let [c,ch] of [...row].entries()){
   if(ch==='.')continue
   let u=tiles.length,owner='JAa1'.includes(ch)?0:'XBb2'.includes(ch)?1:2
   let bit='*12'.includes(ch)?mask+1:0
   mask|=bit
   let gate='AB'.includes(ch)
   index[r][c]=u
   if('JX'.includes(ch))start[owner]=u
   if(gate)end[owner]=u
   tiles.push({u,c,r,bit,owner,gate})
  }
 }
 let n=tiles.length
 const link=(a,b)=>{
  let t=tiles[a],o=tiles[b]
  return (t.c-o.c)**2+(t.r-o.r)**2<=5
 }
 for(let t of tiles){
  t.next=directions.map(([x,z])=>index[t.r+z]?.[t.c+x]??-1)
  t.close=tiles.map(o=>link(t.u,o.u))
 }
 function target(at,i,v){return tiles[at[i]].next[v]??-1}
 function error(at,i,v){
  let u=target(at,i,v)
  if(u<0)return 1
  if(u===at[1-i])return 2
  let o=tiles[u]
  if(o.owner===1-i)return 3
  return o.close[at[1-i]]?0:4
 }
 function go(at,i,v){
  let u=target(at,i,v)
  return [i?at[0]:u,i?u:at[1],at[2]|tiles[u].bit]
 }
 const finish=at=>at[0]===end[0]&&at[1]===end[1]&&at[2]===mask
 const key=at=>at[0]+n*(at[1]+n*at[2])
 const idList=new Map()
 function solve(at){
  if(idList.has(key(at)))return idList.get(key(at))
  let q=[at],pre=[null],seen=new Set([key(at)])
  for(let j=0;j<q.length;j++){
   let node=q[j]
   if(finish(node)){
    let path=[]
    idList.set(key(node),path)
    while(j){
     let [prev,i,v]=pre[j]
     path=[{i,v,u:q[j][i]},...path]
     j=prev
     idList.set(key(q[j]),path)
    }
    return path
   }
   for(let v=0;v<4;v++)for(let i=0;i<2;i++){
    if(error(node,i,v))continue
    let to=go(node,i,v),k=key(to)
    if(seen.has(k))continue
    seen.add(k);q.push(to);pre.push([j,i,v])
   }
  }
  return null
 }
 return {tiles,w,h,start:[...start,0],end,mask,key,error,target,go,finish,solve}
}
