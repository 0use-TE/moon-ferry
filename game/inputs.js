import {clamp,still} from './world'
const {abs,hypot,cos,sin}=Math
const $=s=>document.querySelector(s)
const keys=new Set(['KeyW','KeyA','KeyS','KeyD','Space','KeyF','KeyQ','KeyE','KeyR','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftRight','ShiftLeft','ControlRight','Enter','BracketLeft','BracketRight','Backslash','NumpadEnter','Numpad0','Period','Comma','Slash','Escape','Tab','KeyM','KeyH','KeyC','KeyV','KeyG','KeyX','KeyJ','Numpad4','Numpad6','KeyZ','Backspace'])
export function input(display,state,action){
 const down=new Set(),edge=new Set(),touch={x:0,z:0,identifier:-1},pointer=new Map(),prior=new Map(),pads=[null,null]
 let cam=[0,0],suppress=[false,false]
 const has=(...codes)=>codes.some(c=>down.has(c)),hit=(...codes)=>codes.some(c=>edge.has(c))
 function clear(){
 down.clear();edge.clear();touch.x=0;touch.z=0;touch.identifier=-1
 pointer.clear();cam.fill(0)
 $('#stick i').style.transform='none';for(let b of document.querySelectorAll('#touch .held'))b.classList.remove('held')
 }
 function onKey(e){
 let code=state.screen==='play'&&!state.modal?state.layout.translate(e.code):e.code
 if(e.altKey||e.metaKey||e.ctrlKey&&code!=='ControlRight')return
 if(state.screen==='gallery'&&!e.altKey&&!e.ctrlKey&&!e.metaKey){
 if(code==='Tab')return
 if((code==='Enter'||code==='Space')&&e.target?.matches('button:focus-visible'))return
 if(e.repeat&&code!=='KeyQ'&&code!=='KeyE')return
 let id={ArrowUp:'hero',ArrowDown:'hero',ArrowLeft:'prev',ArrowRight:'next',Space:'select',Enter:'select',KeyZ:'slow',KeyT:'orbit',KeyR:'reset',Equal:'zoom',Minus:'zoom'}[code]
 if(code==='KeyQ'||code==='KeyE'){e.preventDefault();display.room.drag(code==='KeyQ'?-.14:.14,0);return}
 if(id){e.preventDefault();display.room.control(id,code==='Minus'?-.207:code==='Equal'?.207:code==='ArrowUp'?-1:1);return}
 if(code==='KeyD'){e.preventDefault();display.room.control('action',10);return}
 if(/^Digit[0-9]$/.test(code)){e.preventDefault();display.room.control('action',(+code.at(-1)||10)-1);return}
 }
 if(!keys.has(code))return
 if(code==='Tab'&&(state.modal||state.screen!=='play')){return}
 if((code==='Space'||code==='Enter')&&e.target?.tagName==='BUTTON'&&e.target.matches(':focus-visible')&&state.screen!=='play'&&state.sheet!=='map')return
 e.preventDefault()
 if(e.repeat||down.has(code))return
 if(state.screen==='loading')return
 if(code==='KeyV'){action('portraits');return}
 if(code==='KeyM'){action('sound');return}
 if(code==='Escape'||code==='KeyH'){action('pause');return}
 if(state.sheet==='map'){
 let key={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',KeyA:'prev',KeyD:'next',KeyX:'toggleMode',KeyQ:'subPrev',KeyE:'subNext'}[code]
 if(key){action(key);return}
 }
 if(state.modal||state.screen!=='play'){
 if(['KeyW','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code))action(code==='KeyW'||code==='ArrowUp'||code==='ArrowLeft'?'prev':'next')
 if(['Enter','NumpadEnter','Space'].includes(code))action('select')
 return
 }
 if(code==='KeyG'){action('hint');return}
 if(code==='Tab'||code==='KeyC'){action('swap');return}
 down.add(code);edge.add(code)
 }
 window.addEventListener('keydown',onKey)
 window.addEventListener('keyup',e=>down.delete(state.layout.translate(e.code)))
 const area=display.canvas
 area.addEventListener('contextmenu',e=>e.preventDefault())
 const rotated=matchMedia('(pointer:coarse) and (orientation:portrait)')
 const getPoint=e=>rotated.matches?{x:e.clientY,y:-e.clientX}:{x:e.clientX,y:e.clientY}
 const pick=e=>state.solo?state.active:rotated.matches?e.clientY<area.getBoundingClientRect().top+area.clientWidth*.5?0:1:e.clientX<area.getBoundingClientRect().left+area.clientWidth*.5?0:1
 area.addEventListener('pointerdown',e=>{
 if(state.modal||state.screen!=='play'&&state.screen!=='gallery')return
 if(e.pointerType==='touch'&&state.solo)action('touch')
 area.setPointerCapture(e.pointerId)
 pointer.set(e.pointerId,{...getPoint(e),i:pick(e)})
 })
 area.addEventListener('pointermove',e=>{
 let start=pointer.get(e.pointerId);if(!start||state.modal)return
 let {x:px,y:py}=getPoint(e)
 if(state.screen==='gallery'){
 let other=[...pointer.values()].find(p=>p!==start),u=1/area.clientHeight
 if(other){
 let dist=hypot(other.x-start.x,other.y-start.y)
 if(dist>2)display.room.depth(Math.log(Math.max(2,hypot(other.x-px,other.y-py))/dist))
 }else display.room.drag((px-start.x)*u*4.64,(py-start.y)*u*2.22/display.room.range)
 start.x=px;start.y=py;return
 }
 if(state.screen!=='play')return
 let v=display.views[start.i]
 let unit=3.98/area.clientHeight
 if(v.fixed)return
 v.yaw-=(px-start.x)*unit
 v.pitch=clamp(v.pitch+(py-start.y)*unit*.67,.088,1.145)
 start.x=px;start.y=py
 })
 for(let id of ['pointerup','pointercancel','lostpointercapture'])area.addEventListener(id,e=>pointer.delete(e.pointerId))
 area.addEventListener('wheel',e=>{
 if(state.screen==='gallery'){e.preventDefault();display.room.depth(-e.deltaY*.00133);return}
 if(state.modal||state.screen!=='play')return
 e.preventDefault()
 let v=display.views[pick(e)]
 v.radius=clamp(v.radius+.0055*e.deltaY,5.07,14.91)
 },{passive:false})
 area.addEventListener('dblclick',e=>state.screen==='gallery'?display.room.control('reset'):center(pick(e)))
 function center(i){
 let v=display.views[i]
 v.yaw=0;v.pitch=v.preset?.pitch??.412;v.radius=v.preset?.radius??8.84;cam[i]=0
 }
 let base=$('#stick')
 function steer(e){
 if(touch.identifier!==e.pointerId)return
 let q=base.getBoundingClientRect(),x=(e.clientX-q.left-q.width*.5)/(q.width*.34),z=(e.clientY-q.top-q.height*.5)/(q.height*.34)
 if(rotated.matches)[x,z]=[z,-x]
 let length=hypot(x,z)
 touch.x=length>.17?x/Math.max(1,length):0;touch.z=length>.17?z/Math.max(1,length):0
 $('#stick i').style.transform='translate('+touch.x*60+'%,'+touch.z*60+'%)'
 }
 base.onpointerdown=e=>{base.setPointerCapture(e.pointerId);touch.identifier=e.pointerId;steer(e)}
 base.onpointermove=steer
 base.onlostpointercapture=e=>{if(touch.identifier===e.pointerId){touch.identifier=-1;touch.x=touch.z=0;$('#stick i').style.transform='none'}}
 for(let [el,code] of [['#jumpTouch','Space'],['#actTouch','KeyF']]){
 let button=$(el)
 button.onpointerdown=e=>{button.setPointerCapture(e.pointerId);down.add(code);edge.add(code);button.classList.add('held')}
 button.onlostpointercapture=()=>{down.delete(code);button.classList.remove('held')}
 }
 $('#swapTouch').onclick=()=>action('swap')
 function controllers(){
 let list=[]
 try{list=Array.from(navigator.getGamepads?.()||[]).filter(Boolean)}catch{}
 let live=new Set(list.slice(0,2).map(p=>p.index))
 let lost=[...prior.keys()].filter(id=>!live.has(id))
 for(let id of lost)prior.delete(id)
 if(lost.length||list.length<state.padCount&&state.padCount<=2){clear();action('away')}
 state.padCount=list.length
 pads.fill(null)
 for(let [n,p] of list.slice(0,state.solo?1:2).entries()){
 let i=state.solo?state.active:list.length===1?1:n
 let old=prior.get(p.index)||[]
 let held=j=>!!p.buttons[j]?.pressed,tap=j=>held(j)&&!old[j]
 let axis=j=>abs(p.axes[j]||0)>.184?p.axes[j]:0
 prior.set(p.index,p.buttons.map(b=>b.pressed))
 if(tap(9)||tap(1)&&state.modal){action('pause');return}
 if(state.screen==='gallery'){
 if(tap(1))action('pause')
 if(tap(12)||tap(13))display.room.control('hero',tap(12)?-1:1)
 if(tap(4)||tap(5))display.room.control('hero',tap(4)?-1:1)
 if(tap(14)||tap(15))action(tap(14)?'prev':'next')
 if(tap(0))action('select')
 if(tap(2))display.room.control('slow')
 if(tap(3))display.room.control('orbit')
 if(tap(11))display.room.control('reset')
 if(axis(2)||axis(3))display.room.drag(axis(2)*.041,axis(3)*.017)
 continue
 }
 if(state.screen!=='play'||state.modal){
 if(tap(12)||tap(14))action(state.sheet==='map'&&tap(12)?'up':'prev')
 if(tap(13)||tap(15))action(state.sheet==='map'&&tap(13)?'down':'next')
 if(state.sheet==='map'&&tap(2))action('toggleMode')
 if(state.sheet==='map'&&(tap(4)||tap(5)))action(tap(4)?'subPrev':'subNext')
 if(tap(0))action('select')
 continue
 }
 if(tap(3))action('hint')
 if(tap(4)||tap(5)){action('swap');return}
 if(tap(11))center(i)
 pads[i]={x:axis(0)||(+held(15)-held(14)),z:axis(1)||(+held(13)-held(12)),yaw:-axis(2),pitch:axis(3),pulse:tap(12)||tap(13)||tap(14)||tap(15),jump:held(0),press:tap(0),use:held(2)||held(7),fire:tap(2)||tap(7)}
 if(pads[i].press)edge.add('a'+i)
 if(pads[i].fire)edge.add('b'+i)
 }
 }
 function read(dt){
 let out=still()
 for(let i=0;i<2;i++){
 let solo=state.solo
 if(solo&&i!==state.active)continue
 let v=display.views[i],k=out[i],pad=pads[i]
 let primary=solo||!i,secondary=solo||i
 const axisKey=code=>has(code)||hit(code)
 let x=(primary?(+axisKey('KeyD')-axisKey('KeyA')):0)+(secondary?(+axisKey('ArrowRight')-axisKey('ArrowLeft')):0)
 let z=(primary?(+axisKey('KeyS')-axisKey('KeyW')):0)+(secondary?(+axisKey('ArrowDown')-axisKey('ArrowUp')):0)
 let angle=(primary?(+has('KeyQ')-has('KeyE')):0)+(secondary?(+has('BracketLeft','Numpad4')-has('BracketRight','Numpad6')):0)
 if(primary&&hit('KeyR')||secondary&&hit('Backslash'))center(i)
 let jump=primary?['Space','KeyJ']:[],cast=primary?['KeyF']:[]
 if(secondary){jump.push('ShiftRight','ShiftLeft','ControlRight','Numpad0','Period');cast.push('Enter','NumpadEnter','Slash')}
 if(solo&&state.touch&&!x&&!z){x=touch.x;z=touch.z}
 if(pad){
 if(!x&&!z){x=pad.x;z=pad.z}
 angle+=pad.yaw
 v.pitch=clamp(v.pitch+dt*pad.pitch*1.77,.088,1.145)
 }
 cam[i]+=(angle-cam[i])*(1-Math.exp(-dt*19))
 v.yaw=v.fixed?0:v.yaw+cam[i]*dt*2.68
 let ca=cos(v.yaw),sa=sin(v.yaw)
 k.x=x*ca+z*sa;k.z=z*ca-x*sa
 k.pulse=primary&&hit("KeyW","KeyA","KeyS","KeyD")||secondary&&hit("ArrowUp","ArrowLeft","ArrowDown","ArrowRight")||!!pad?.pulse
 k.jump=has(...jump)||!!pad?.jump;k.press=hit(...jump,'a'+i)
 k.use=has(...cast)||!!pad?.use;k.fire=hit(...cast,'b'+i)
 }
 edge.clear()
 return out
 }
 return {read,clear,controllers,center,has}
}
