const assert=require('node:assert/strict')
const inspect=require('./inspect.cjs')
const cfg=process.argv.slice(2),solo=cfg.includes('solo')
inspect(async ({key,p,advance,shot,ev,state,errors})=>{
 const rec=[],pushed=new Set(),cap=cfg.includes('shots')
 let place=0
 let sparse=0
 const wait=async n=>{if(n){if(sparse){await ev(([n,b])=>{for(let j=0;j<n;j++)lab.step(1/60);if(b)lab.draw(1/60)},[n,sparse%24===1]);sparse++}else await advance(n,false);rec.push(['t',n]);place+=n}}
 async function screen(name,force=false){if(cap||force)await shot((solo?'one-':'two-')+name)}
 async function watch(label=''){
 let A=await ev(()=>lab.world?.actors.map(p=>[p.floor?.id||'*',Math.round(p.x*10)/10,Math.round(p.z*10)/10]).flat().join(' ')+' | '+lab.world?.gate+' | '+lab.world?.stats.gems.filter(Boolean).length+' | '+lab.world?.stats.falls)
 console.log(place,label,A)
 }
 const P=[['w','s','a','d','Space','f'],['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftRight','Enter']]
 const move=async(arr,n)=>{
 for(let c of Array.from(pushed))if(!arr.includes(c)){await key.up(c);pushed.delete(c);rec.push(['u',c])}
 for(let c of arr)if(!pushed.has(c)){await key.down(c);pushed.add(c);rec.push(['d',c])}
 await wait(n)
 }
 const off=async(n=14)=>move([],n)
 async function tap(c,t=15){await key.press(c);rec.push(['p',c]);await wait(t)}
 let active=0
 async function who(i){if(solo&&active!==i){await off(3);await tap('Tab',18);active=i}}
 const go=async(i,dir,n1,n2=0,rest=14)=>{
 await who(i)
 let K=P[solo?0:i],combo=dir.map(d=>K[d])
 await move(combo,n1)
 if(n2)await move([...combo,K[4]],n2)
 await off(rest)
 }
 async function both(dir1,dir2,n1,n2=0,rest=14){
 if(solo){
 await go(0,dir1,n1,n2,rest)
 await go(1,dir2,n1,n2,rest)
 }else{
 let both=[...dir1.map(d=>P[0][d]),...dir2.map(d=>P[1][d])]
 await move(both,n1)
 if(n2)await move([...both,'Space','ShiftRight'],n2)
 await off(rest)
 }
 }
 async function fire(i,t=27){await who(i);await tap(P[solo?0:i][5],t)}
 async function floor(a,b,tag){
 await watch(tag)
 let result=await ev(()=>lab.world.actors.map(p=>p.floor?.id||'-'))
 if(a&&result[0]!==a||b&&result[1]!==b){
 await screen('error-'+tag,true)
 throw Error(tag+' expected '+a+' '+b+' got '+result)
 }
 }
 const {paths}=await import('./adventure.js')
 const intros=[]
 const {testStop}=await import('./tour.mjs')
 async function arrive(n,room=null,reach=0){
 let goal=room||n
 let cur=await ev(()=>[lab.s.screen,lab.world?.stage,lab.world?.room,lab.world?.place?.d?.reach||0])
 for(let j=0;j<34&&(cur[0]!=='play'||cur[1]!==n||cur[2]!==room||cur[3]!==reach);j++){
 if(cur[0]==='cine'){
 if(!intros.includes(n))intros.push(n)
 await tap('Space',10)
 }else await wait(9)
 cur=await ev(()=>[lab.s.screen,lab.world?.stage,lab.world?.room,lab.world?.place?.d?.reach||0])
 }
 assert.deepEqual(cur,['play',n,room,reach])
 active=0;await wait(22)
 await screen('start'+goal)
 }
 async function play(id,room=null,extra=null){
 await arrive(id,room,extra?.reach||0)
 let warmup=await ev(()=>lab.world.frames)
 let tag=room||id,run=testStop(tag,solo,{quiet:true,resume:extra,warmup})
 assert(run.w.solved)
 let columns=P.flat();sparse=1
 for(let [word,n]of run.log){
 if(word&4096){await off(0);await tap('Tab',0);active=1-active}
 let codes=columns.filter((c,j)=>(1<<j)&word)
 await move(codes,n)
 }
 sparse=0;await off(3)
 let verify=await ev(()=>[lab.world.solved,lab.world.stage,lab.world.t,lab.world.place?.status?.(),lab.world.picked,lab.world.stats.falls,lab.world.resume])
 console.log(place,'CHECKPOINT',tag,verify.slice(0,6))
 if(!verify[0]||!verify[4]&&room!=='voyage'){
 console.log('STATE',JSON.stringify(verify[6]))
 await watch('bad');await screen('bad'+tag,true)
 throw Error('route failed at '+tag)
 }
 await screen('clear'+tag)
 }
 if(solo)await tap('ArrowDown',1)
 await tap('Enter',47)
 await arrive(0);await screen('begin')
 const F=[0],B=[1]
 await both(F,F,50,49)
 await floor('torch','spring','shore')
 await fire(0);await fire(1,65);await screen('lit')
 await both([0,3],[0,2],18,52)
 await floor('lily','lamp','cross')
 await both([0,3],[0,2],18,52)
 await floor('altar','altar','letter')
 await go(1,[],0,51,97)
 await play(0,'words')
 await play(0,'swing');await play(0,'dragon')
 if(cfg.includes('stop0'))return
 await arrive(1)
 await go(0,F,29,50);await floor('lift','west','lift')
 await fire(1,91);await screen('above')
 await go(0,F,15,50)
 await floor('spire','west','fire')
 await go(0,[],0,54)
 await fire(0,69);await screen('newtiles')
 await go(0,F,51,0,36)
 await floor('tile3','west','drop')
 await go(1,F,29,50);await floor('tile3','tile1','stone1')
 await go(1,F,14,49);await floor('tile3','tile2','stone2')
 await go(1,F,6,46,21);await floor('tile3','tile3','stone3')
 await both(F,F,6,46,22);await floor('rest','rest','checkpoint')
 await fire(1,52);await both([3],[2],20,0,15)
 await both(F,F,14,48)
 await floor('bloom','bloom','pair')
 await wait(94);await screen('bloom')
 await both(F,F,25,51)
 await floor('east','east','top')
 await play(1,'lily');await play(1,'deep')
 if(cfg.includes('stop1'))return
 for(let id of [3,4,5,6,7,8,9,10]){
 for(let room of paths[id])await play(id,room)
 if(cfg.includes('stop'+id))return
 }
 await play(2,'voyage')
 assert.deepEqual(intros,[0,1,3,4,5,6,7,8,9,10,2])
 await arrive(2)
 await screen('boat')
 await go(1,B,26);await fire(1,88)
 await go(0,B,14);await go(0,[],0,54);await screen('tide')
 await go(0,F,39);await floor('boat','boat','light1')
 await go(0,[5],48)
 assert.equal(await ev(()=>lab.world.gate),1)
 await fire(1,94)
 await go(0,[5],147)
 await watch('light2')
 assert.equal(await ev(()=>lab.world.gate),2)
 await fire(1,180)
 await who(0)
 await move(['f','Space'],19);await screen('highest')
 await off(62)
 await floor('boat','boat','light3')
 assert.equal(await ev(()=>lab.world.gate),3)
 await both(B,F,39);await fire(0);await fire(1)
 await wait(166);assert.equal((await state()).mode,'outro')
 await wait(42);await screen('bye');await wait(167);await screen('finish');await wait(245)
 await p.waitForTimeout(890);await screen('ending')
 console.log(await state(),await ev(()=>lab.world.stats))
 assert.equal((await state()).mode,'end')
 assert.deepEqual(await ev(()=>lab.world.stats.gems),Array(11).fill(true))
 assert(await ev(()=>lab.world.stats.time>=600))
 assert(await ev(()=>Object.keys(lab.world.stats.splits).length===11))
 require('fs').writeFileSync('timing-'+(solo?'one':'two')+'.json',JSON.stringify(await ev(()=>lab.world.stats),null,2))
 assert.equal(await ev(()=>lab.world.stats.falls),0)
 assert.equal(errors.length,0)
 require('fs').writeFileSync('keys-'+(solo?'one':'two')+'.json',JSON.stringify(rec))
 await p.locator('#again').click();await wait(66)
 assert.equal((await state()).world,0)
 console.log(solo?'SOLO':'CO-OP','PASS')
})
