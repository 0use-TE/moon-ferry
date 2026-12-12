// Remap physical keyboard codes before the input sampler. Saved bindings never
// contain HTML, translated characters or layout-dependent event.key strings.
export const defaults=['KeyW','KeyA','KeyS','KeyD','Space','KeyF','KeyQ','KeyE','KeyR',
 'ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ShiftRight','Enter','BracketLeft','BracketRight','Backslash']
const alt=['KeyW','KeyA','KeyS','KeyD','Space','KeyF','KeyQ','KeyE','KeyR',
 'KeyI','KeyJ','KeyK','KeyL','KeyU','KeyO','KeyN','KeyP','KeyB']
const names={ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',ShiftRight:'右 Shift',ShiftLeft:'左 Shift',
 Backquote:'～',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'＼',Semicolon:'分号',Quote:'引号',
 Comma:',',Period:'.',Slash:'/',Enter:'回车',Space:'空格',NumpadEnter:'数字回车',NumpadAdd:'N+',NumpadSubtract:'N-',NumpadMultiply:'N×',NumpadDivide:'N÷',NumpadDecimal:'N.',Home:'Home',End:'End',PageUp:'PgUp',PageDown:'PgDn'}
const reserved=['KeyC','KeyG','KeyM','KeyV','KeyH','Tab','Escape']
const canUse=v=>typeof v==='string'&&!reserved.includes(v)&&(/^(Key[A-Z]|Digit[0-9]|Numpad[0-9])$/.test(v)||Object.hasOwn(names,v))
const word=k=>names[k]||k.replace(/^(Key|Digit)/,'').replace('Numpad','N')
const titles=['向前','向左','后退','向右','跳跃','施法 / 互动','镜头向左','镜头向右','镜头回正']
const people=['烬','汐']
export function keyboardLayout(initial){
 let current=[],mapping=new Map(),legend=[]
 function change(v){
 current=Array.isArray(v)&&v.length===18&&new Set(v).size===18&&v.every(canUse)?v.slice():defaults.slice()
 mapping=new Map(current.map((code,i)=>[code,defaults[i]]))
 legend=[0,1].map(i=>{
 let q=current.slice(i*9,i*9+9).map(word),a=q.slice(0,4)
 let movement=a.every(v=>v.length===1)?a.join(''):a.join(' ')
 if(movement==='↑←↓→')movement='← ↑ ↓ →'
 return [movement,q[4],q[5],q[6]+' '+q[7],'Tab',q[8]]
 })
 }
 change(initial)
 return {change,get codes(){return current.slice()},legend:i=>legend[i],
  translate:v=>mapping.get(v)??(defaults.includes(v)?'':v)}
}
export function bindKeys(state,persist,refresh,play){
 let $=id=>document.getElementById(id),sheet=$('keyboardSheet'),table=$('bindTable'),intro=$('bindNotice'),take=-1,codes=[]
 function note(v){intro.textContent=v}
 function show(){
 table.innerHTML='<strong>操作</strong>'+['fox','hare'].map((v,i)=>'<strong><svg><use href="#'+v+'"/></svg>'+people[i]+'</strong>').join('')+
 titles.map((v,i)=>'<label>'+v+'</label>'+[i,i+9].map(n=>'<button data-key="'+n+'" aria-label="'+people[Number(n>=9)]+v+'">'+word(codes[n])+'</button>').join('')).join('')
 for(let el of table.querySelectorAll('button')){
 el.onclick=()=>{
 for(let other of table.querySelectorAll('button'))if(other.classList.contains('listen')){
 other.classList.remove('listen');other.textContent=word(codes[Number(other.dataset.key)])
 }
 take=+el.dataset.key
 el.classList.add('listen');el.textContent='请按键…'
 note(people[Number(take>=9)]+'　'+titles[take%9]+'　·　按 Esc 取消本次改动')
 play()
 }
 }
 }
 function open(){
 codes=state.layout.codes;take=-1
 $('guideSheet').hidden=true;sheet.hidden=false;show()
 note('先选一个格子，再按新键。重复的按键将互换。')
 $('bindingsBack').focus({preventScroll:true});play()
 }
 function close(store=true){
 if(store){
 state.layout.change(codes);persist(codes);refresh()
 }
 take=-1;sheet.hidden=true;$('guideSheet').hidden=false
 $('editKeys').focus({preventScroll:true});play()
 }
 $('editKeys').onclick=open
 $('bindingsBack').onclick=()=>close()
 $('bindingsCancel').onclick=()=>close(false)
 $('bindingsDefault').onclick=()=>{codes=defaults.slice();take=-1;show();note('已选默认键位。点击保存后生效。');play()}
 $('bindingsAlt').onclick=()=>{codes=alt.slice();take=-1;show();note('双人字母键位　·　烬用 WASD，汐用 IJKL、U、O。');play()}
 let held=new Set()
 window.addEventListener('keyup',e=>held.delete(e.code))
 window.addEventListener('blur',()=>held.clear())
 window.addEventListener('keydown',e=>{
 if(held.has(e.code)){e.stopImmediatePropagation();e.preventDefault();return}
 if(!state.modal||sheet.hidden||take<0)return
 e.stopImmediatePropagation()
 if(e.metaKey||e.altKey||e.ctrlKey)return
 e.preventDefault()
 if(e.repeat)return
 held.add(e.code)
 if(e.code==='Escape'){take=-1;show();note('已取消这一次换键。');return}
 if(!canUse(e.code)){
 note(reserved.includes(e.code)?'这是常用快捷键，请换一个键。':'请用字母、数字、方向键、标点、Shift、空格或回车。')
 return
 }
 let used=codes.indexOf(e.code),prev=codes[take]
 if(used>=0)codes[used]=prev
 codes[take]=e.code
 note(people[Number(take>=9)]+'　'+titles[take%9]+'　'+word(e.code)+(used>=0&&used!==take?'　·　已和'+people[Number(used>=9)]+'的「'+titles[used%9]+'」互换':''))
 let last=take;take=-1;show();play()
 table.querySelector('[data-key="'+last+'"]').focus({preventScroll:true})
 },true)
 function handle(id){
 if(sheet.hidden)return false
 if(id==='pause'){
 if(take>=0){take=-1;show();note('已取消这一次换键。')}else close(false)
 }else if(id==='select')document.activeElement?.closest('#keyboardSheet button')?.click()
 else if(id==='prev'||id==='next'){
 let buttons=Array.from(sheet.querySelectorAll('button'))
 let j=buttons.indexOf(document.activeElement)
 buttons[(j+buttons.length+(id==='prev'?-1:1))%buttons.length].focus()
 }
 return true
 }
 return {open,handle,close,get active(){return !sheet.hidden}}
}
