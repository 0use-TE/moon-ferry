require('./inspect.cjs')(async({ev,key,advance})=>{
 await key.press('v');await advance(50);await key.press('0')
 let results=await ev(()=>{
 let room=lab.api.room,points=[]
 for(let j=0;j<290;j++){
 lab.step(1/60);room.step(1/60)
 if(j%23||j<42)continue
 let pairs=[]
 for(let i=0;i<2;i++){
 let a=lab.api.crew[i],p=room.cast[i]
 for(let n=0;n<12;n++)a.animate(p,room.t,.016667)
 let from=(x,y,z)=>{let v=a.hand.clone();v.set((x-(i?963:594))*.002,(933-y+.124*z)*.002/Math.sqrt(1-.124*.124),z*.002);return v}
 let V=a.hand.clone()
 let data=i?[[[873,443,132],[898,347,84]],[[1068,488,-32],[1021,576,-54]]]:[[[494,468,40],[522,558,87]],[[761,483,-20],[694,561,8]]]
 let ptr=data.map(([el,hand],k)=>{
 let b=a.joints['elbow'+k],pos=from(...hand).sub(from(...el)).applyMatrix4(b.matrixWorld).sub(a.root.position)
 return pos.toArray().map(x=>+x.toFixed(3))
 })
 pairs.push(ptr)
 }
 points.push([+room.cast[0].swing.toFixed(2),...pairs])
 }
 return points
 })
 console.log('pole y=1.0914 z=.2742')
 console.log(JSON.stringify(results))
})
