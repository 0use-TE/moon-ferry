import {save,load,persistent} from './keepsake'
import {anchorState} from './anchors'
import {journey,nextStop,count,numberOf,newRun,acts,moonClues} from './route'
import {display} from './viewer'
import {keyboardLayout,bindKeys} from './bindings'
import {input} from './inputs'
import {score} from './music'
import {Realm,stepTime,scenes,clamp,ease,still,names} from './world'
import {HUD,$,$$} from './hud'
const {min,max,abs}=Math
const validSave=d=>d&&journey.includes(d.id)&&d.stats&&Array.isArray(d.stats.gems)&&d.stats.gems.length===count?d:null
const savepoint=()=>validSave(load('lantern'))
const slotKey=solo=>solo?'voyage.one':'voyage.two'
const perMode=solo=>{
 let latest=savepoint()
 return latest&&latest.solo===solo?latest:validSave(load(slotKey(solo)))
}
const archive=()=>{let a=load('gems');return Array.isArray(a)&&a.length===count?a:Array(count).fill(false)}
function remember(stats){
 const known=archive(),now=known.map((seen,i)=>seen||!!stats.gems[i])
 if(now.some((v,i)=>known[i]!==v))save('gems',now)
}
function legacy(){
 let d=savepoint()
 if(d){save(slotKey(d.solo),d);remember(d.stats)}
}
const write=(el,text)=>{if(el.textContent!==text)el.textContent=text}
const unlocked=()=>clamp(load('reached')||1,1,count)
const clockText=t=>Math.floor(t/60)+' 分 '+String(Math.floor(t)%60).padStart(2,'0')+' 秒'
const s={layout:keyboardLayout(load('keyboard')),screen:'loading',solo:false,active:0,modal:false,elapsed:0,swapping:0,touch:false,padCount:0,muted:load('muted')===true,quality:load('graphics')||'auto',q:1,choice:0}
let sound=score(),keyboard,prepared,api,pad,hud,world,amount=0,clock=0,last=0,fade=0,transition=null,idle=0,winTime=0,stale=true
let savedVersion=0,playSaveAt=0,chosenStop=0,mapSolo=false
let frames=0,duration=0,automatic=1,scale=1,perfStatus=60,checkAt=0
let lab=__TEST__&&location.search.includes('manual'),prefersTouch=matchMedia('(pointer:coarse)').matches
const visible=node=>node&&!node.hidden
const valid=v=>Number.isInteger(v)&&v>=0&&v<=2
const selected=()=>$$('.choice').filter(visible)
function pick(index,feedback=true){
 let a=selected()
 s.choice=(index+a.length)%a.length
 a.forEach((el,i)=>el.classList.toggle('chosen',s.choice===i))
 if(feedback)sound.play('page')
}
function markQuality(q,force=false){
 if(!['auto','0','1','2'].includes(q))q='auto'
 s.quality=q
 s.q=q==='auto'?automatic:Number(q)
 if(!force)save('graphics',q)
 for(let b of $$('[data-q]'))b.classList.toggle('active',b.dataset.q===q)
 api.quality(s.q);resize()
}
function resize(){
 let box=$('#stage'),cap=s.q===2?2200:s.q===1?1440:1040
 if(s.quality==='auto')cap*=scale
 api.resize(box.clientWidth,box.clientHeight,min(window.devicePixelRatio||1,cap/box.clientWidth));stale=true
}
function showPage(){
 let menu=s.screen==='title',live=s.screen==='play',cine=s.screen==='cine'||s.screen==='outro',end=s.screen==='end'
 $('#title').hidden=!menu;$('#hud').hidden=!live;$('#cine').hidden=!cine;$('#finish').hidden=!end
 $('#gallery').hidden=s.screen!=='gallery'
 $('#portraits').hidden=!menu
 $('#tools').hidden=!(live||menu)||s.modal;$('#pauseB').hidden=!live
 $('#modal').hidden=!s.modal
 for(let id of ['#title','#hud','#tools','#touch'])$(id).inert=s.modal
 $('#wrap').classList.toggle('fingers',live&&s.touch&&s.solo)
 $('#touch').hidden=!live||s.modal||!s.solo||!s.touch
 $('#stage').style.cursor=live||s.screen==='gallery'?'grab':'default'
 stale=true
}
function page(screen){
 s.screen=screen;s.modal=false;s.elapsed=0
 amount=0;winTime=0;pad.clear();s.swapping=0
 $('#wrap').focus({preventScroll:true})
 if(screen==='title'){
 let item=savepoint()
 $('#continue').hidden=!item
 if(item)$('#continue small').textContent=(item.solo?'单人':'双人')+' · '+scenes[item.id].label
 s.solo=false;s.active=0
 if(prefersTouch){
 $('#solo small').textContent='触屏游玩';$('#coop small').textContent='键盘手柄'
 }
 pick(!item&&prefersTouch?1:0,false)
 }
 if(screen==='cine'){
 for(let p of world.actors)p.teleport=true
 let t=scenes[world.stage]
 $('#scn').textContent='归 灯　·　'+String(numberOf(world.stage)).padStart(2,'0')+' / '+count
 $('#sceneTitle h2').textContent=t.label
 }
 if(screen==='outro'){
 $('#sceneTitle').style.opacity=0
 api.fx.reset();sound.play('final');$('#sceneTitle').style.opacity=0
 }
 if(screen==='end'){
 api.fx.reset();let gems=world.stats.gems.filter(Boolean).length
 $('#souvenir').innerHTML='<svg><use href="#moon"/></svg> 月牙　'+gems+' / '+count+(gems===count?'　·　今夜月圆':'')
 $('#resultTime').textContent=clockText(world.stats.time)+'　·　落水 '+world.stats.falls+' 次'
 remember(world.stats)
 save(slotKey(s.solo),null)
 save('lantern',perMode(!s.solo));sound.play('gem')
 }
 sound.pause(false)
 showPage()
}
function cue(fn,d=.32){
 if(transition)return
 transition={fn,d};pad.clear()
}
function storeProgress(){
 if(!world||s.screen==='end')return
 let record={id:world.stage,stats:world.stats,solo:s.solo,resume:anchorState(world)}
 remember(world.stats);save(slotKey(s.solo),record);save('lantern',record)
 savedVersion=world.version;playSaveAt=clock+6.5
}
function openAct(id,skip=false,stats=null,resume=null){
 if(id===2&&!resume&&!skip)resume={room:'voyage',reach:0}
 let prev=world?.stats
 let story=stats||prev
 if(!story)story=newRun()
 if(id===0&&prepared&&!resume){world=prepared;world.stats=story;prepared=null}
 else{world=new Realm(id,story,e=>{api.fx.emit(e);sound.play(e)},{solo:s.solo,resume});api.install(world);prepared=null}
 s.active=0;pad.center(0);pad.center(1)
 world.solo=s.solo;world.active=0
 save('reached',max(unlocked(),numberOf(id)))
 sound.level(id)
 page('play');world.brief=!skip&&(!resume||world.room==='voyage'&&!resume.guide);storeProgress()
}
function start(solo,keep=false){
 if(transition)return
 sound.open();sound.play('start')
 let data=keep?savepoint():null
 s.solo=data?!!data.solo:!!solo;s.touch=s.solo&&prefersTouch
 cue(()=>{world=null;openAct(data?.id||0,false,data?.stats||null,data?.resume||null)},.31)
}
function back(){
 cue(()=>{page('title');api.install(null);world=null;sound.level(0)})
}
function pause(on=true){
 if(transition||s.screen==='loading'||s.screen==='end')return
 if((s.screen==='cine'||s.screen==='outro')&&!s.modal){cue(()=>page(s.screen==='cine'?'play':'end'),.15);return}
 s.modal=on;sound.pause(on);pad.clear()
 let menu=s.screen==='title'
 if(on){
 if(!menu)storeProgress()
 write($('#dialogTitle'),menu?'同行指南':'稍歇片刻')
 $('#back').hidden=$('#retry').hidden=menu
 $('#replayB').hidden=menu||!!world?.room
 $('#resume').textContent=menu?'知道了':'继续'
 hud.guide();showStops()
 }
 $('#wrap').focus({preventScroll:true})
 showPage();last=performance.now()
}
function mute(toggle=true){
 if(toggle){s.muted=!s.muted;save('muted',s.muted);sound.open()}
 sound.mute(s.muted)
 $('#mute use').setAttribute('href',s.muted?'#silence':'#sound')
 $('#mute').setAttribute('aria-pressed',String(s.muted))
}
function swap(){
 if(!s.solo||s.screen!=='play'||s.modal||world.solved||transition||s.swapping>.141)return
 s.active=1-s.active
 s.swapping=.228;sound.play('swap')
 pad.clear();api.views[s.active].set=false
}
function action(id){
 if(s.screen==='loading')return
 if(id==='sound'){mute();return}
 if(transition)return
 if(id==='away'){
 pad.clear()
 if(s.screen==='play'&&!s.modal&&!world.solved)pause()
 return
 }
 if(s.screen==='gallery'){
 if(id==='pause')leaveGallery()
 else if(id==='portraits')leaveGallery()
 else api.room.control(id)
 return
 }
 if(s.modal&&keyboard.handle(id))return
 if(id==='pause'){pause(!s.modal);return}
 if(s.modal){
 if(id==='select'){if(document.activeElement?.tagName==='BUTTON'&&document.activeElement.closest('#modal'))document.activeElement.click();else pause(false)}
 else if(id==='prev'||id==='next'){
 let buttons=$$('#modal .small').filter(visible)
 let k=buttons.indexOf(document.activeElement)
 buttons[(k+buttons.length+(id==='prev'?-1:1))%buttons.length].focus()
 }
 return
 }
 if(s.screen==='title'){
 if(id==='portraits'){sound.play('page');cue(()=>{api.room.reset();page('gallery')},.239);return}
 if(id==='prev'||id==='next')pick(s.choice+(id==='prev'?-1:1))
 if(id==='select')selected()[s.choice].click()
 }else if((s.screen==='cine'||s.screen==='outro')&&id==='select')cue(()=>page(s.screen==='cine'?'play':'end'),.18)
 else if(s.screen==='play'){
 if(id==='hint'){
 let scene=world.place
 if(scene?.reveal)scene.reveal()
 else if(scene?.d.hint?.prompt)scene.d.hint.prompt(9)
 sound.play('page')
 }
 if(id==='swap')swap()
 if(id==='touch'&&!s.touch){s.touch=true;showPage()}
 }else if(s.screen==='end'&&id==='select')back()
}
function showStops(){
 let menu=s.screen==='title',saved=savepoint()
 chosenStop=menu?saved?.id??0:world.stage
 mapSolo=menu?!!saved?.solo:s.solo
 const book=archive()
 const current=()=>menu?perMode(mapSolo):null
 let select=()=>{
 $('#routeLabel').textContent=String(numberOf(chosenStop)).padStart(2,'0')+'　'+acts[chosenStop]
 $('#routeHint').textContent=scenes[chosenStop].goal
 let entry=current(),same=menu&&entry?.id===chosenStop
 let found=book[chosenStop]||(!menu&&world.stats.gems[chosenStop])
 $('#moonHint').textContent=(found?'月牙已收录　':'月牙　')+moonClues[chosenStop]
 $('#moonHint').classList.toggle('collected',found)
 $('#routeMode').textContent=mapSolo?'单人 ⇌':'双人 ⇌'
 $('#goStop').textContent=same?'继续行程':'从这里出发'
 let time=menu?entry?.stats?.time:world?.stats.time
 $('#journeyInfo').textContent=(persistent()?'':'仅本次保存　')+(time?clockText(time)+'　·　':'')+'月牙 '+book.filter(Boolean).length+' / '+count+'　·　已到达 '+unlocked()+' / '+count
 $('#routeMode').hidden=!menu
 $('#goStop').disabled=!menu&&chosenStop===world.stage
 for(let [j,b]of $$('#routeList button').entries())b.classList.toggle('lit',journey[j]===chosenStop)
 }
 let gems=book
 $('#routeList').innerHTML=journey.map((id,j)=>'<button title="'+acts[id]+'" '+(j>=unlocked()?'disabled':'')+' aria-label="'+acts[id]+'">'+(gems[id]?'<svg><use href="#moon"/></svg>':j+1)+'</button>').join('')
 for(let [j,b]of $$('#routeList button').entries())b.onclick=()=>{chosenStop=journey[j];sound.play('page');select()}
 $('#routeMode').onclick=()=>{mapSolo=!mapSolo;chosenStop=current()?.id??0;select()}
 $('#goStop').onclick=()=>{
 if(transition)return
 let entry=current(),stat=menu?(entry?.stats||newRun()):world.stats
 let resumed=entry?.id===chosenStop?entry.resume:null
 sound.open();sound.play('start');s.solo=mapSolo;s.touch=s.solo&&prefersTouch
 cue(()=>{world=null;openAct(chosenStop,false,stat,resumed)},.33)
 }
 select()
}
function leaveGallery(){
 if(transition||s.screen!=='gallery')return
 sound.play('page')
 cue(()=>{api.fx.reset();for(let p of api.crew)p.key.teleport=true;page('title')},.218)
}
function bind(){
 $('#getHint').onclick=()=>{action('hint');$('#wrap').focus({preventScroll:true})}
 $('#portraits').onclick=()=>action('portraits')
 api.room.bind(leaveGallery)
 $('#solo').onclick=()=>start(true);$('#coop').onclick=()=>start(false);$('#continue').onclick=()=>start(false,true)
 for(let b of $$('.choice')){
 b.addEventListener('pointerenter',()=>{if(s.screen==='title'&&!s.modal&&!transition)pick(selected().indexOf(b),false)})
 b.addEventListener('focus',()=>pick(selected().indexOf(b),false))
 }
 $('#again').onclick=()=>start(s.solo);$('#home').onclick=back
 $('#help').onclick=$('#pauseB').onclick=()=>pause()
 $('#resume').onclick=$('#closeB').onclick=()=>pause(false)
 $('#retry').onclick=()=>cue(()=>openAct(world.stage,true,null,world.room?{room:world.room,reach:world.place.d.reach}:null))
 $('#replayB').onclick=()=>{
 if(!world||s.screen!=='play'||world.room)return
 cue(()=>{pad.clear();api.fx.reset();page('cine')},.21)
 }
 $('#back').onclick=back
 $('#skip').onclick=()=>action('select')
 $('#mute').onclick=()=>{mute();$('#wrap').focus({preventScroll:true})}
 $('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}
 $('#wrap').focus({preventScroll:true})
 }
 $('#swapHero').onclick=()=>{swap();$('#wrap').focus({preventScroll:true})}
 for(let el of $$('[data-q]'))el.onclick=()=>markQuality(el.dataset.q)
 window.addEventListener('resize',resize);window.addEventListener('blur',()=>action('away'))
 window.addEventListener('pagehide',()=>{if(s.screen==='play')storeProgress()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)action('away')})
 for(let e of ['pointerdown','keydown'])window.addEventListener(e,()=>sound.open(),{once:true,capture:true})
 api.canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();action('away')
 $('#loading').hidden=false;$('#loading span').textContent='正在重新连接显卡…'
 })
 api.canvas.addEventListener('webglcontextrestored',()=>location.reload())
}
function cinematic(){
 const t=s.elapsed,shot=scenes[world.stage],line=t>3.33?shot.line2:shot.line
 let title=$('#sceneTitle')
 title.style.left=world.stage>=2?'0%':world.stage?'21%':'-21%'
 title.style.top=world.stage>=2?'9.23cqw':'18.91cqw'
 title.style.opacity=clamp(1-(t-1.82)/1.1)
 let box=$('#talk')
 let alpha=t<.471?0:t<3.31?min(1,(t-.47)*3,(3.31-t)*5):min(1,(t-3.31)*5,(6.63-t)*3)
 box.style.opacity=max(0,alpha)
 if(box.dataset.line!==line){
 box.innerHTML='<strong style="color:var(--'+(shot.voice==='烬'?'jin':'xi')+')">'+shot.voice+'</strong>'+line
 box.dataset.line=line
 }
 if(t>6.47)cue(()=>page('play'),.22)
}
function step(dt){
 pad.controllers();sound.pump()
 if(transition){
 fade+=dt/transition.d
 if(fade>=1){
 let f=transition.fn;transition=null;fade=1
 f();last=performance.now();checkAt=clock+.9
 }
 }else if(fade>0)fade=max(0,fade-dt*2.59)
 if(s.modal)return
 s.elapsed+=dt;clock+=dt;s.swapping=max(0,s.swapping-dt)
 if(s.screen==='cine')cinematic()
 if(s.screen==='outro'){
 let box=$('#talk');let f=s.elapsed
 let line=f<3?'烬　这次，你写了什么？':'汐　你先拆开看看。'
 write(box,line);box.dataset.line='';box.style.opacity=String(ease((f-.31)/.42)*(1-ease((f-4.92)/.81))*ease(Math.abs(f-3)/.29))
 if(f>6.55)cue(()=>page('end'),.536)
 }
 if(s.screen==='play'&&!transition){
 amount+=dt
 while(amount+1e-8>=stepTime){
 world.active=s.active;world.step(pad.read(stepTime))
 amount-=stepTime
 }
 if(world.version!==savedVersion||clock>=playSaveAt)storeProgress()
 if(world.solved){
 winTime+=dt
 if(winTime>.218)cue(()=>{
 let id=world.stage
 let next=world.nextRoom
 if(next)openAct(id,true,null,typeof next==='string'?{room:next}:next)
 else if(id===2)page('outro')
 else openAct(nextStop(id))
 },.206)
 }
 }
}
function draw(dt){
 let mode=s.screen==='play'?s.solo?'solo':'coop':s.screen
 api.frame(clock,dt,clamp(amount/stepTime),mode,s.active,stale,s.elapsed)
 if(s.screen==='play')hud.update(world,clock)
 $('#curtain').style.opacity=String(max(ease(fade),s.swapping>0?.43*s.swapping/.228:0));stale=false
}
function tick(now){
 let delta=last?(now-last)*.001:0;last=now
 let dt=clamp(delta,0,.085)
 if(s.screen==='play'&&s.quality==='auto'&&!s.modal&&!transition&&clock>checkAt){
 duration+=min(.182,delta);frames++
 if(duration>2.4){
 perfStatus=frames/duration
 if(perfStatus<48){
 if(scale>.89){scale=.867;resize()}
 else if(perfStatus<37&&automatic>0){automatic=0;scale=1;markQuality('auto',true)}
 }
 frames=duration=0
 }
 }
 step(dt)
 if(!s.modal||stale||transition||fade>0)draw(s.modal?0:dt)
 requestAnimationFrame(tick)
}
async function init(){
 legacy()
 api=await display($('#stage'))
 pad=input(api,s,action);hud=HUD(api,s)
 keyboard=bindKeys(s,codes=>save('keyboard',codes),()=>{pad.clear();hud.guide()},()=>sound.play('page'))
 bind();mute(false);markQuality(s.quality,true)
 // Compile both the mirrored and main passes under the loading card.
 prepared=new Realm(0,null,e=>{api.fx.emit(e);sound.play(e)})
 api.install(prepared)
 await new Promise(resolve=>requestAnimationFrame(resolve))
 api.frame(0,0,0,'solo',0,true)
 page('title');fade=1;draw(1/60)
 $('#loading').hidden=true
 if(__TEST__){
 window.lab={s,api,action,start,draw,step,pad,sound,openAct,get world(){return world},get fps(){return perfStatus},
 advance(count=1,render=true,dt=1/60){for(let i=0;i<count;i++){step(dt);if(render)draw(dt)}if(!render)draw(dt)}}
 }
 if(!lab){last=performance.now();requestAnimationFrame(tick)}
 else{fade=0;draw(1/60)}
}
init().catch(e=>{
 console.error(e);$('#loading').hidden=false
 $('#loading span').textContent='无法启动 3D 场景，请用已开启硬件加速的新版 Edge 或 Chrome 打开。'
})
