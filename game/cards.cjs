// Capture the actual in-game cameras, without HUD layers, for the album.
// Run after node build.cjs --test when a featured location changes.
const fs=require('fs')
process.chdir(__dirname)
const inspect=require('./inspect.cjs')
const choices=[
 ['dragon',4.46],['deep',13.92],['voyage',5.379],['festival',5.36],['roofs',9.74],
 ['tower',1.73],[6,3.6],['glacier',6.169],['kite',14.671],['whale',12.286],[10,1.271]
]
;(async()=>{
 const {testStop}=await import('./tour.mjs')
 const {paths}=await import('./adventure.js')
 let selected=process.argv.slice(2).map(Number)
 fs.mkdirSync('postcards',{recursive:true})
 await inspect(async({ev})=>{
 for(let [id,[level,target]] of choices.entries()){
 if(selected.length&&!selected.includes(id))continue
 const stills=[[id,typeof level==='number'?null:level,target]]
 if(paths[id].length>1)for(let [part,room]of paths[id].entries()){
 if(room!==level)stills.push([id+'-'+part,room,0])
 }
 for(let [file,where,time]of stills){
 let log=time?testStop(level,false,{quiet:true}).log:[]
 let bytes=await ev(([id,where,target,log])=>{
 lab.s.solo=false;lab.s.cinema=true
 lab.openAct(id,!!target,null,where?{room:where}:id===2?{end:true}:null)
 const w=lab.world,api=lab.api,frame=Math.round(target*60)
 api.quality(2);api.fx.reset()
 const control=(m,old)=>({x:!!(m&8)-!!(m&4),z:!!(m&2)-!!(m&1),jump:!!(m&16),press:!!(m&16)&&!(old&16),use:!!(m&32),fire:!!(m&32)&&!(old&32)})
 let prev=0,elapsed=0
 for(let [mask,n]of log){
 for(let j=0;j<n&&elapsed<frame;j++){
 let k=[control(mask,prev),control(mask>>6,prev>>6)]
 w.step(k);for(let c of k)c.press=c.fire=false
 w.step(k);prev=mask;elapsed++
 }
 if(elapsed>=frame)break
 }
 // A race has two chase cameras. Use a third, wide lens over the pair.
 if(where==='glacier')api.stage.view=()=>{
 let [a,b]=w.actors,x=.5*(a.x+b.x),y=.5*(a.y+b.y),z=.5*(a.z+b.z)
 return {eye:[x-1.65,y+3.715,z+9.28],look:[x+.84,y+.41,z-4.77],fov:55.3}
 }
 api.fx.reset()
 for(let p of w.actors)p.teleport=true
 for(let i=0;i<5;i++)api.frame(1.022+w.t+.016*i,.016,1,target?'solo':'cine',0,i===0,target?w.t:1.97+.016*i)
 let c=document.createElement('canvas')
 c.width=768;c.height=432
 let g=c.getContext('2d');g.imageSmoothingQuality='high'
 g.drawImage(api.canvas,0,0,c.width,c.height)
 return c.toDataURL('image/webp',.87).split(',')[1]
 },[id,where,time,log])
 fs.writeFileSync('postcards/'+file+'.webp',Buffer.from(bytes,'base64'))
 console.log(file,where||id,Math.round(bytes.length*.75/1024)+' KB')
 }
 }
 },'test.html',true,1536)
})().catch(e=>{console.error(e);process.exitCode=1})
