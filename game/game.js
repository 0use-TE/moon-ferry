import {save,load,persistent} from './keepsake'
import {savepoint,perMode,visit,archive,legacy,checkpoint,cleared,clockText} from './journal'
import {album} from './album'
import {nextStop,count,folio,newRun,acts} from './route'
import {startAt,firstRoom,paths,roomName,roomGoal,segmentNames,resultText} from './adventure'
import {display} from './viewer'
import {keyboardLayout,bindKeys} from './bindings'
import {input} from './inputs'
import {score} from './music'
import {Realm,stepTime,scenes,clamp,ease} from './world'
import {HUD,$,$$} from './hud'
const {min,max}=Math
const write=(el,text)=>{if(el.textContent!==text)el.textContent=text}
const s={layout:keyboardLayout(load('keyboard')),screen:'loading',solo:false,active:0,modal:false,sheet:null,
 practice:false,part:-1,cinema:load('cinema')!==false,elapsed:0,swapping:0,touch:false,padCount:0,muted:load('muted')===true,quality:load('graphics')||'auto',q:1,choice:0}
let sound=score(),keyboard,atlas,prepared,api,pad,hud,world,amount=0,clock=0,last=0,fade=0,transition=null,winTime=0,stale=true
let savedVersion=0,playSaveAt=0,stampUntil=0,replay=null
let frames=0,duration=0,automatic=1,scale=1,perfStatus=60,checkAt=0
let lab=__TEST__&&location.search.includes('manual'),prefersTouch=matchMedia('(pointer:coarse)').matches
const visible=node=>node&&!node.hidden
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
 if(!keyboard?.active){
 $('#guideSheet').hidden=s.sheet!=='guide'
 $('#mapSheet').hidden=s.sheet!=='map'
 $('#clearSheet').hidden=s.sheet!=='clear'
 }
 for(let id of ['#title','#hud','#tools','#touch'])$(id).inert=s.modal
 $('#wrap').classList.toggle('fingers',live&&s.touch&&s.solo)
 $('#touch').hidden=!live||s.modal||!s.solo||!s.touch
 $('#stage').style.cursor=live||s.screen==='gallery'?'grab':'default'
 stale=true
}
function page(screen){
 s.screen=screen;s.modal=false;s.sheet=null;s.elapsed=0
 amount=0;winTime=0;pad.clear();s.swapping=0
 $('#wrap').focus({preventScroll:true})
 if(screen==='title'){
 let item=savepoint()
 $('#continue').hidden=!item
 if(item)$('#continue small').textContent=(item.solo?'单人':'双人')+' · '+(item.part>=0?roomName(item.id,item.part):acts[item.id])
 s.solo=false;s.practice=false;s.part=-1;s.active=0
 for(let solo of [true,false]){
 let story=perMode(solo)
 $(solo?'#solo small':'#coop small').textContent=story?'主线 · '+folio(story.id):solo?prefersTouch?'触屏游玩':'切换角色':prefersTouch?'键盘手柄':'本地分屏'
 }
 $('#offlineNotice').hidden=persistent()
 pick(!item&&prefersTouch?1:0,false)
 }
 if(screen==='cine'){
 for(let p of world.actors)p.teleport=true
 let scene=scenes[world.stage]
 $('#scn').textContent='归 灯　·　'+folio(world.stage)+' / '+count
 $('#sceneTitle h2').textContent=s.part>=0?roomName(world.stage,s.part):scene.label
 $('#talk').innerHTML='<strong style="color:var(--'+(scene.voice==='烬'?'jin':'xi')+')">'+scene.voice+'</strong>'+scene.line
 if(s.part>=0)$('#talk').textContent=roomGoal(world.stage,s.part)
 $('#talk').style.opacity='0'
 $('#skip kbd').textContent=prefersTouch?'轻触':s.padCount?'A':'空格'
 cinematic()
 }
 if(screen==='outro'){
 $('#sceneTitle').style.opacity=0;$('#talk').style.opacity=0
 api.fx.reset();sound.play('final')
 }
 if(screen==='end'){
 api.fx.reset();let gems=(s.practice?archive():world.stats.gems).filter(Boolean).length
 $('#souvenir').innerHTML='<svg><use href="#moon"/></svg> 月牙　'+gems+' / '+count+(gems===count?'　·　今夜月圆':'')
 $('#resultTime').textContent=(s.practice?'本关 ':'全程 ')+clockText(world.stats.time)+'　·　落水 '+world.stats.falls+' 次'
 sound.play('gem')
 }
 sound.pause(false)
 showPage()
}
function cue(fn,d=.32){
 if(transition)return
 transition={fn,d};pad.clear()
}
function storeProgress(signal=false){
 if(!world||s.screen!=='play'&&s.screen!=='cine'||replay)return
 checkpoint(world,s)
 if(signal&&world.t>.86&&clock>stampUntil+3.5){
 stampUntil=clock+1.55
 $('#saveFlash span').textContent=persistent()?'已保存':'本次有效'
 }
 savedVersion=world.version;playSaveAt=clock+6.5
}
function makeWorld(id,stats,resume){
 return new Realm(id,stats,e=>{api.fx.emit(e);sound.play(e)},{solo:s.solo,resume})
}
function openAct(id,skip=false,stats=null,resume=null){
 if(!resume&&!skip)resume=firstRoom(id)
 let story=stats||world?.stats||newRun()
 if(id===0&&prepared&&!resume){world=prepared;world.stats=story;prepared=null}
 else{
 try{world=makeWorld(id,story,resume)}
 catch(e){
 if(!resume)throw e
 world=makeWorld(id,story,firstRoom(id))
 }
 api.install(world);prepared=null
 }
 s.active=0;pad.center(0);pad.center(1)
 world.solo=s.solo;world.active=0
 stampUntil=-5
 sound.level(id,world.room)
 page(!skip&&s.cinema?'cine':'play')
 storeProgress()
}
function launch(id,solo,data,practice,part=-1){
 if(transition)return
 sound.open();sound.play('start')
 cue(()=>{
 s.solo=solo;s.touch=solo&&prefersTouch;s.practice=practice;s.part=data?.part??part;s.owned=archive()
 world=null;openAct(id,!!data,data?.stats||newRun(),data?.resume||startAt(id,s.part))
 },.29)
}
function start(solo,keep=false){
 let data=keep?savepoint():perMode(!!solo)
 launch(data?.id??0,data?.solo??!!solo,data,!!data?.practice)
}
function startVisit(id,solo,data=null,part=-1){launch(id,solo,data,true,part)}
function back(){
 cue(()=>{page('title');api.install(null);world=null;sound.level(0)})
}
function setSheet(sheet){
 s.sheet=sheet;s.modal=!!sheet;pad.clear()
 $('#wrap').focus({preventScroll:true});sound.pause(s.modal)
 showPage();last=performance.now()
}
function showStops(){
 if(transition)return
 if(s.screen==='play')storeProgress()
 let here=world?{id:world.stage,solo:s.solo,part:s.part,active:s.screen==='play'}:null
 setSheet('map');atlas.open(here,prefersTouch)
 sound.play('page')
}
function leaveMap(){
 if(transition)return
 if(s.screen==='clear'){setSheet('clear');$('#goNext').focus({preventScroll:true})}
 else setSheet(null)
}
function introDone(){
 if(replay){
 world=replay;replay=null;api.install(world);sound.level(world.stage,world.room)
 }
 page('play')
}
function replayScene(){
 if(!world||s.screen!=='play'||transition)return
 cue(()=>{
 replay=world
 world=makeWorld(replay.stage,newRun(),startAt(replay.stage,s.part))
 api.install(world);sound.level(world.stage,world.room);page('cine')
 },.21)
}
function skipScene(){
 if(s.screen==='cine')cue(introDone,.126)
 else if(s.screen==='outro')cue(()=>page('end'),.167)
}
function setCinema(on){
 s.cinema=!!on
 $('#cinemaToggle').setAttribute('aria-pressed',String(s.cinema))
 $('#cinemaToggle span').textContent=on?'开':'关'
}
function pause(on=true){
 if(transition||s.screen==='loading'||s.screen==='end'||s.screen==='clear')return
 if(s.screen==='cine'||s.screen==='outro'){skipScene();return}
 let menu=s.screen==='title'
 if(on){
 if(!menu)storeProgress()
 let place=menu?'归 灯':folio(world.stage)+'　'+acts[world.stage]+(world.room?' · '+segmentNames[world.room]:'')
 write($('#dialogTitle'),menu?'操作与设置':place)
 write($('#journeyInfo'),(menu?'':(s.solo?'单人':'双人')+' · '+(s.part>=0?'单段':s.practice?'自由选关':'主线')+'　'+clockText(world.stats.time)+'　/　')+(persistent()?'本机自动存档':'存档仅本次有效'))
 $('#back').hidden=$('#retry').hidden=$('#replayB').hidden=menu
 $('#resume').textContent=menu?'返回':'继续'
 setCinema(s.cinema);hud.guide(menu?null:world)
 }
 setSheet(on?'guide':null)
}
function afterVisit(){
 let id=world.stage,part=s.part
 return part>=0&&part+1<paths[id].length?[id,part+1]:[nextStop(id),-1]
}
function clearStop(pb){
 page('clear')
 let [next,part]=afterVisit(),single=s.part>=0
 $('#clearIndex').textContent=(single?'单段':'自由选关')+'　·　'+folio(world.stage)+' / '+count
 $('#clearName').textContent=(single?roomName(world.stage,s.part):acts[world.stage])+'　完成'
 let score=resultText(world.stage,world.room,world.stats.scores)
 $('#clearResult').textContent=[(pb?'新纪录　':'用时　')+clockText(world.stats.time),score,world.picked?'月牙已收集':!single?'月牙未拾取':''].filter(Boolean).join('　·　')
 $('#goNext').hidden=next==null
 if(next!=null)$('#goNext').textContent=(visit(s.solo,next,part)?'继续':'')+(part>=0?'下一段':'下一关')
 setSheet('clear')
 $(next==null?'#revisit':'#goNext').focus({preventScroll:true})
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
 if(s.sheet==='map'){atlas.handle(id);return}
 if(id==='pause'){if(s.sheet==='clear')back();else pause(!s.modal);return}
 if(s.modal){
 if(id==='select'){if(document.activeElement?.tagName==='BUTTON'&&document.activeElement.closest('#modal'))document.activeElement.click();else pause(false)}
 else if(id==='prev'||id==='next'){
 let buttons=$('#modal .dialog:not([hidden]) button').filter(visible)
 let k=buttons.indexOf(document.activeElement)
 buttons[(k+buttons.length+(id==='prev'?-1:1))%buttons.length].focus()
 }
 return
 }
 if(s.screen==='title'){
 if(id==='portraits'){sound.play('page');cue(()=>{api.room.reset();page('gallery')},.239);return}
 if(id==='prev'||id==='next')pick(s.choice+(id==='prev'?-1:1))
 if(id==='select')selected()[s.choice].click()
 }else if((s.screen==='cine'||s.screen==='outro')&&id==='select')skipScene()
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
 $('#again').onclick=()=>s.practice?startVisit(2,s.solo,null,s.part):start(s.solo)
 $('#home').onclick=back
 $('#help').onclick=$('#pauseB').onclick=()=>pause()
 $('#resume').onclick=$('#closeB').onclick=()=>pause(false)
 $('#retry').onclick=()=>cue(()=>openAct(world.stage,true,null,world.room?{room:world.room,reach:world.place.d.reach}:world.stage===2?{end:true}:null))
 $('#replayB').onclick=replayScene
 $('#cinemaToggle').onclick=()=>{setCinema(!s.cinema);save('cinema',s.cinema)}
 $('#routeOpen').onclick=$('#atlas').onclick=$('#visitMore').onclick=showStops
 $('#goNext').onclick=()=>{
 let [id,part]=afterVisit()
 if(id!=null)startVisit(id,s.solo,visit(s.solo,id,part),part)
 }
 $('#revisit').onclick=()=>startVisit(world.stage,s.solo,null,s.part)
 $('#back').onclick=$('#visitBack').onclick=back
 $('#cine').onclick=skipScene
 $('#mute').onclick=()=>{mute();$('#wrap').focus({preventScroll:true})}
 $('#full').onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}
 $('#wrap').focus({preventScroll:true})
 }
 $('#swapHero').onclick=()=>{swap();$('#wrap').focus({preventScroll:true})}
 for(let el of $$('[data-q]'))el.onclick=()=>markQuality(el.dataset.q)
 window.addEventListener('resize',resize);window.addEventListener('blur',()=>action('away'))
 window.addEventListener('pagehide',()=>{storeProgress()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)action('away')})
 for(let e of ['pointerdown','keydown'])window.addEventListener(e,()=>sound.open(),{once:true,capture:true})
 api.canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();action('away')
 $('#loading').hidden=false;$('#loading span').textContent='正在重新连接显卡…'
 })
 api.canvas.addEventListener('webglcontextrestored',()=>location.reload())
}
function cinematic(){
 let t=s.elapsed,close=world.stage<2&&!world.place
 let title=$('#sceneTitle')
 title.style.left=close?(world.stage?'21%':'-21%'):'0%'
 title.style.top=close?'18.91cqw':'8.06cqw'
 title.style.opacity=clamp(1-(t-(close?1.14:1.82))/(close?.32:.66))
 title.style.transform='translateY('+(.56-1.04*ease(t/2.26))+'cqw)'
 $('#talk').style.opacity=String(ease((t-.19)/.33)*(1-ease((t-2.77)/.39)))
 if(t>3.18)cue(introDone,.158)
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
 write(box,line);box.style.opacity=String(ease((f-.31)/.42)*(1-ease((f-4.92)/.81))*ease(Math.abs(f-3)/.29))
 if(f>6.55)cue(()=>page('end'),.536)
 }
 if(s.screen==='play'&&!transition){
 amount+=dt
 while(amount+1e-8>=stepTime){
 world.active=s.active;world.step(pad.read(stepTime))
 amount-=stepTime
 }
 if(world.version!==savedVersion||clock>=playSaveAt)storeProgress(world.version!==savedVersion)
 if(world.solved){
 winTime+=dt
 if(winTime>.218)cue(()=>{
 let id=world.stage
 let next=s.part>=0?null:world.nextRoom
 if(next)openAct(id,true,null,typeof next==='string'?{room:next}:next)
 else{
 let pb=cleared(world,s)
 if(id===2&&!world.room)page('outro')
 else if(s.practice)clearStop(pb)
 else openAct(nextStop(id))
 }
 },.206)
 }
 }
}
function draw(dt){
 let mode=s.screen==='play'||s.screen==='clear'?s.solo?'solo':'coop':s.screen
 api.frame(clock,dt,clamp(amount/stepTime),mode,s.active,stale,s.elapsed)
 if(s.screen==='play'){hud.update(world,clock);$('#saveFlash').classList.toggle('active',clock<stampUntil)}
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
 atlas=album(startVisit,sound,leaveMap)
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
