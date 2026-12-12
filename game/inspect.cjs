const fs=require('fs'),{chromium}=require('playwright-core')
module.exports=async function inspect(test,run='test.html',manual=true,width=1280){
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--autoplay-policy=no-user-gesture-required']})
try{
let p=await b.newPage({viewport:{width,height:Math.round(width*9/16)}})
let errors=[]
p.on('pageerror',e=>{console.log('PAGE ERROR',e);errors.push(e)})
p.on('console',m=>{if(!m.text().includes('ReadPixels'))console.log(m.type(),m.text().slice(0,1608))})
await p.goto(require('url').pathToFileURL(require('path').resolve(run)).href+(manual?'?manual=1':''))
await p.waitForFunction('document.getElementById("loading").hidden',null,{timeout:14000})
let ev=(fn,args)=>p.evaluate(fn,args)
let advance=(count,all=false)=>ev(([count,all])=>lab.advance(count,all),[count,all])
let shot=async name=>{
 await p.screenshot({path:'t-'+name+'.png'})
}
let key=p.keyboard
let state=async()=>ev(()=>({mode:lab.s.screen,solo:lab.s.solo,active:lab.s.active,t:lab.s.elapsed.toFixed(2),world:lab.world?.stage,act:lab.world?.actors.map(p=>[p.floor?.id,p.x.toFixed(2),p.z.toFixed(2)]),message:[...document.querySelectorAll('.job')].map(q=>q.textContent),fps:lab.fps,sound:lab.sound.active}))
await test({p,key,advance,shot,ev,state,errors})
if(errors.length)throw errors[0]
}finally{await b.close()}
}
if(require.main===module)module.exports(async({p,key,advance,shot,ev,state})=>{
 console.log(await state());await shot('menu')
 await key.press('h');await shot('guide')
 await key.press('Escape')
 await key.press('Enter');await advance(101);await shot('intro');console.log(await state())
 await key.press('Space');await advance(46);await shot('start');console.log(await state())
 await key.down('w');await key.down('ArrowUp');await advance(50)
 await key.down('Space');await key.down('ShiftRight');await advance(19)
 await shot('jump')
 await advance(30);console.log(await state())
 for(let k of ['w','ArrowUp','Space','ShiftRight'])await key.up(k)
 await key.press('f');await key.press('Enter')
 await advance(66);await shot('after');console.log(await state())
 await key.press('Escape');await shot('pause')
})
