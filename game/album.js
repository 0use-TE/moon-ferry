import {paths,roomName,roomGoal} from './adventure'
import {journey,count,folio,scenes,numberOf} from './route'
import {archive,best,visit,clockText,savepoint} from './journal'
import {persistent} from './keepsake'
import {$} from './hud'

export function album(play,sound,close){
 const covers=JSON.parse($('#postcards').textContent)
 $('#postcards').remove()
 const list=$('#routeList')
 let id=0,part=-1,solo=false,book=[],current=null,tabs=[],marks=null
 const pair=$('#mapPair'),one=$('#mapSolo'),fresh=$('#goStop'),resume=$('#resumeStop')
 const cards=journey.map(n=>{
 let b=document.createElement('button'),title=scenes[n].label
 b.innerHTML='<img alt=""><span><em>'+folio(n)+'</em>'+title+'</span><svg><use href="#moon"/></svg>'
 b.querySelector('img').src=covers[n]
 b.setAttribute('aria-label',folio(n)+' '+title)
 b.onfocus=()=>select(n)
 b.onclick=()=>{select(n);sound.play('page')}
 b.ondblclick=()=>primary().click()
 list.appendChild(b)
 return b
 })
 let tail=document.createElement('div')
 tail.id='total'
 tail.innerHTML='<svg><use href="#moon"/></svg><span>月牙</span><strong></strong>'
 list.appendChild(tail)
 function progress(){
 const saved=journey.map(n=>[n,new Set(paths[n].map((_,i)=>i).concat(-1).filter(j=>!!visit(solo,n,j)))])
 for(let [j,b] of cards.entries()){
 let [n,slots]=saved[j]
 b.classList.toggle('marked',!!slots.size)
 b.setAttribute('aria-label',folio(n)+' '+scenes[n].label+(slots.size?'，有存档':''))
 }
 marks={solo,rooms:Object.fromEntries(saved)}
 }
 function select(n,segment=n===id?part:-1){
 id=n;part=segment
 const scene=scenes[n],clip=part>=0
 const track=$('#roomTabs')
 if(track.dataset.id!==String(id)){
 track.dataset.id=id
 tabs=[]
 if(paths[id].length>1)for(let i=-1;i<paths[id].length;i++){
 let tab=document.createElement('button')
 tab.textContent=i<0?'整关':roomName(id,i)
 tab.onclick=()=>{select(id,i);sound.play('page')}
 tabs.push(tab)
 }
 track.replaceChildren(...tabs)
 track.hidden=!tabs.length
 }
 if(marks?.solo!==solo)progress()
 tabs.forEach((b,i)=>{
 b.setAttribute('aria-pressed',String(i-1===part))
 b.classList.toggle('marked',marks.rooms[id].has(i-1))
 })
 $('#cover').src=clip?covers[id+'-'+part]||covers[id]:covers[id]
 $('#routeLabel small').textContent=folio(n)+'　/　'+count+(clip?'　·　'+scene.label:'')
 $('#routeLabel h2').textContent=clip?roomName(id,part):scene.label
 $('#routeHint').textContent=clip?roomGoal(id,part):scene.goal
 $('#moonHint span').textContent=clip?'单独游玩本段':(book[n]?'已收集　':'月牙　')+scene.clue
 $('#moonHint svg use').setAttribute('href',clip?'#play':'#moon')
 $('#moonHint').classList.toggle('collected',!clip&&!!book[n])
 for(let [j,b] of cards.entries()){
 b.setAttribute('aria-pressed',String(journey[j]===id))
 b.classList.toggle('lit',journey[j]===id)
 }
 pair.setAttribute('aria-pressed',String(!solo))
 one.setAttribute('aria-pressed',String(solo))
 let pb=best(solo,n,part)
 $('#bestTime').textContent=!persistent()?'本次有效':pb?'最佳　'+clockText(pb):''
 let slot=visit(solo,n,part),here=atCurrent()
 fresh.textContent=slot?'重新开始':clip?'单玩这段':'开始本关'
 resume.hidden=!here&&!slot
 resume.textContent=here?'返回游戏':clip?'继续本段':'继续本关'
 fresh.parentElement.classList.toggle('returning',!resume.hidden)
 if(slot){
 let at=paths[id].indexOf(slot.resume?.room??null)
 $('#moonHint span').textContent=(persistent()?'已保存':'本次有效')+'　'+roomName(id,at)+'　·　'+clockText(slot.stats.time)
 $('#moonHint svg use').setAttribute('href','#boat')
 $('#moonHint').classList.add('collected')
 }else if(clip)$('#moonHint span').textContent=atMoon(id,part)?(book[n]?'已收集　':'月牙　')+scene.clue:'独立计时'

 }
 const atMoon=(n,p)=>!paths[n][p]
 const primary=()=>resume.hidden?fresh:resume
 const atCurrent=()=>current&&current.solo===solo&&current.id===id&&(current.part??-1)===part
 fresh.onclick=()=>play(id,solo,null,part)
 resume.onclick=()=>{
 if(atCurrent())close()
 else play(id,solo,visit(solo,id,part),part)
 }
 $('#closeMap').onclick=()=>close()
 pair.onclick=()=>{solo=false;select(id);sound.play('page')}
 one.onclick=()=>{solo=true;select(id);sound.play('page')}
 function open(here,preferSolo){
 current=here?.active?here:null
 let item=here||savepoint()
 solo=item?.solo??preferSolo
 book=archive();marks=null
 tail.querySelector('strong').textContent=book.filter(Boolean).length+' / '+count
 for(let [j,b] of cards.entries())b.querySelector('svg').toggleAttribute('hidden',!book[journey[j]])
 select(item?.id??0,item?.part??-1)
 cards[numberOf(id)-1].focus({preventScroll:true})
 }
 function handle(key){
 if(key==='pause'){close();return}
 const active=document.activeElement
 if(key==='select'){
 if(!active.closest('#mapSheet button')||cards.includes(active))primary().click()
 else active.click()
 return
 }
 if(key==='toggleMode'){(solo?pair:one).click();return}
 if(key==='subPrev'||key==='subNext'){
 if(tabs.length)tabs[(part+1+tabs.length+(key==='subPrev'?-1:1))%tabs.length].click()
 return
 }
 let j=numberOf(id)-1
 if(key==='up'||key==='down'){
 if([pair,one].includes(active))return cards[j].focus()
 if(tabs.includes(active))return key==='down'?primary().focus():cards[j].focus()
 if([fresh,resume].includes(active))return tabs.length&&key==='up'?tabs[part+1].focus():cards[j].focus()
 let k=j+(key==='up'?-3:3)
 if(k<0)(solo?one:pair).focus()
 else if(k>=count)(tabs[part+1]||primary()).focus()
 else cards[k].focus()
 }else if(key==='next'||key==='prev'){
 let direction=key==='next'?1:-1
 if(tabs.includes(active)){let b=tabs[(part+1+direction+tabs.length)%tabs.length];b.focus();b.click();return}
 if([pair,one].includes(active))return (active===pair?one:pair).focus()
 if([fresh,resume].includes(active)&&!resume.hidden)return (active===fresh?resume:fresh).focus()
 cards[(j+direction+count)%count].focus()
 }
 }
 return {open,handle}
}
