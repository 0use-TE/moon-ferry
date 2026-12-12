const {chromium}=require('playwright-core'),path=require('path'),url=require('url')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 try{
 const p=await browser.newPage({hasTouch:true,isMobile:true,viewport:{width:390,height:844},deviceScaleFactor:1.25})
 const cdp=await p.context().newCDPSession(p)
 let err=[]
 p.on('pageerror',e=>err.push(e))
 await p.goto(url.pathToFileURL(path.resolve('test.html')).href+'?manual=1')
 await p.waitForFunction('!!window.lab')
 const ev=(fn,v)=>p.evaluate(fn,v)
 const add=n=>ev(n=>lab.advance(n,false),n)
 const screen=async name=>p.screenshot({path:'t-touch-'+name+'.png'})
 const center=async id=>{let b=await p.locator('#'+id).boundingBox();return {x:b.x+.5*b.width,y:b.y+.5*b.height,w:b.width}}
 const touch=async(type,...a)=>{
 await cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:a.map(({x,y},id)=>({id,x,y,force:1,radiusX:2,radiusY:2}))})
 }
 const loc=async()=>await ev(()=>lab.world.actors.map(p=>[p.floor?.id,p.x,p.z,p.y]))
 let touchOne=async id=>p.locator('#'+id).tap({timeout:2900})
 async function cross(portrait){
 let stick=await center('stick'),jump=await center('jumpTouch')
 let up={x:stick.x+stick.w*(portrait?.36:0),y:stick.y-stick.w*(portrait?0:.36)}
 await touch('Start',stick)
 await touch('Move',up)
 await add(50)
 await touch('Start',up,jump)
 await add(23);await screen(portrait?'vert-jump':'wide-jump')
 await add(27)
 await touch('End');await add(14)
 await touchOne('actTouch');await add(29)
 }
 let a=await ev(()=>[lab.s.choice,matchMedia('(pointer:coarse)').matches,document.querySelector('#wrap').getBoundingClientRect().toJSON()])
 console.log('ROTATION',a);assert.equal(a[0],1);assert.ok(a[1])
 await screen('v-menu')
 await touchOne('solo');await add(48)
 await screen('v-start')
 await cross(true)
 let v=await loc();console.log(v)
 assert.equal(v[0][0],'torch');assert(await ev(()=>lab.world.ember))
 await touchOne('swapTouch');await add(29)
 assert.equal(await ev(()=>lab.s.active),1)
 await p.setViewportSize({width:844,height:390});await p.waitForTimeout(162)
 await add(1);await screen('wide-start')
 await cross(false)
 assert(await ev(()=>lab.world.tide))
 v=await loc()
 console.log(v);assert.equal(v[1][0],'spring')
 await touchOne('pauseB');await p.waitForTimeout(278);await screen('wide-help')
 await touchOne('resume')
 for(let [id,info,tag]of [[0,{room:'words'},'words'],[1,{room:'lily',n:3},'lily'],[5,{room:'loom',n:11},'loom'],[8,{at:[5,5],lit:[{5:true},{5:true}],pieces:{idx:0}},'lock'],[6,{section:1,grid:{}},'maze']]){
 await ev(([id,v])=>lab.openAct(id,true,null,v),[id,info])
 await add(40);await touchOne('getHint');await add(7);await screen('wide-'+tag)
 if(tag==='maze'){
 let a=await ev(()=>lab.world.place.d.maze.ends[0])
 let q=await center('stick')
 await touch('Start',q)
 let on={x:q.x+(a===2?1:a===4?-1:0)*q.w*.3,y:q.y+(a===1?-1:a===3?1:0)*q.w*.3}
 await touch('Move',on);await add(10);await touch('End');await add(85)
 assert.equal(await ev(()=>lab.world.place.d.maze.moves),1)
 await touchOne('jumpTouch');await add(18)
 assert.equal(await ev(()=>lab.world.place.d.maze.moves),0)
 }
 }
 assert.deepEqual(err,[])
 console.log('PORTRAIT AND LANDSCAPE TOUCH + JUMP + SWAP + CAST + PUZZLES PASS')
 }finally{await browser.close()}
})()
