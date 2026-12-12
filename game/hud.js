import {numberOf,count,scenes} from './route'
import {Vector3} from 'three'
import {acts,clamp,names} from './world'
const {min,max,hypot,abs,sin,cos}=Math
export const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)]
const icon=id=>'<svg><use href="#'+id+'"/></svg>',key=k=>'<kbd>'+k+'</kbd>'
const set=(el,text)=>{if(el.dataset.last!==text){el.dataset.last=text;el.innerHTML=text}}
const bind=(q,k)=>'<span>'+key(q)+k+'</span>'
function mapFor(s,i){
 const pad=s.padCount&&(s.solo||s.padCount>1||i)
 if(pad)return ['左摇杆','A','X','右摇杆','LB']
 if(s.solo&&s.touch)return ['摇杆','跳',i?'潮':'燃','拖动','⇌']
 return s.layout.legend(s.solo?0:i)
}
export function mission(w,i,s,angle=0){
 const p=w.actors[i],j=w.actors[0],r=w.actors[1],q=w.ops,solo=s.solo
 const [,jump,use,,switcher]=mapFor(s,i)
 const go=(text,o=null,label='',y=.321)=>({text,o,label,y})
 const direction=o=>{
 let x=o.x-p.x,z=o.z-p.z
 let a=Math.atan2(x*cos(angle)-z*sin(angle),-(x*sin(angle)+z*cos(angle)))
 return ['前','右前','右','右后','后','左后','左','左前'][(Math.round(a*4/Math.PI)+8)%8]
 }
 const skill=(tag,label='')=>go('按 '+key(use)+' '+tag,null,label)
 const wait=(n,msg,platform=null)=>go(solo?'按 '+key(switcher)+' 换'+names[n]+'，'+msg:msg,platform,platform?names[n]:'',2.63)
 if(w.place&&(!p.sleep||w.place.noIndicator)){
 let m=w.place.guide(i,angle)
 let keys={swap:switcher,skill:use,jump,move:mapFor(s,i)[0]}
 return {...m,y:m.y??.4,text:m.text.replace(/\{(swap|skill|jump|move)\}/g,(_,v)=>key(keys[v]))}
 }
 if(p.sleep)return go(w.stage===8?'风会把你送回上一座岛…':'水有点凉，马上回来…')
 let f=p.floor?.id||'',to=q[i?'spring':'torch']
 if(w.stage===0){
 let step=q[i?'lamp':'lily'],on=i?w.tide:w.ember,other=i?w.ember:w.tide
 if(!on){
 if(p.floor===to)return skill(i?'唤醒莲花，给烬开路':'点燃石灯，给汐开路')
 let near=p.z<7.45,marker=i?'莲纹台':'灯台'
 if(!p.floor&&p.jumping)return go('向'+direction(to)+'，按住 '+key(jump)+' 跳上石台',to,marker)
 return go(near?'继续向'+direction(to)+'，长按 '+key(jump)+' 起跳':'向'+direction(to)+'跑，到光圈处长按 '+key(jump),to,marker)
 }
 if(!other)return wait(i?0:1,i?'等烬点亮对岸的灯':'等汐唤醒水下的莲花',w.actors[1-i])
 if(f==='altar'){
 if(!w.picked)return go('跳起来拾取月牙',null)
 return wait(i?0:1,'在河灯旁会合')
 }
 if(f==='west'||f==='east')return go('跳上前方石台',to)
 if(p.floor===step||p.z< -2.68)return go('跳到河灯旁，与伙伴会合',q.altar,'河灯',.977)
 return go('向'+direction(step)+'方跳上'+(i?'灯台':'莲台'),step,i?'灯台':'莲台')
 }
 if(w.stage===1){
 if(!w.ember){
 if(!i){
 if(f==='spire')return skill('取火，点亮汐脚下的路')
 if(f==='lift'&&!w.charge)return wait(1,'让汐在码头唤潮')
 if(w.charge||p.z<4.14)return go(w.lift<.9?'等莲台升到最高处':'往前跳到高台取火',q.spire,'取火')
 return go('跳上莲台，等汐在码头唤潮',q.lift,'登上莲台')
 }
 if(f!=='west')return go('返回起点的木码头',q.west,'木码头')
 if(w.charge)return wait(0,'让烬跳到高台取火',j)
 return j.floor===q.lift?skill('唤潮，送烬上去'):wait(0,'留在码头，等烬登上莲台',j)
 }
 if(f==='east')return wait(1-i,'在高处的码头会合')
 if(f==='bloom'||p.z< -11.11){
 if(w.bloom>.905||p.z< -14.23)return go('往前跳上码头',q.east,'上岸')
 if(w.pair)return go('站稳，等莲台升到最高处')
 return wait(1-i,'两人站上莲台，一起上升')
 }
 if(f==='rest'){
 if(!w.tide)return i?skill('召唤双人莲台'):wait(1,'让汐在这座石台唤莲',r)
 return go('跳上大莲台，两人一起升起',q.bloom,'双人莲台')
 }
 if(f==='west'||p.z>7.77)return go('跳上金色灯台',q.tile1,'灯台')
 if(f==='tile1'||p.z>2.64)return go('沿着金色灯台向前跳',q.tile2,'灯台')
 if(f==='spire')return go('向'+direction(q.tile3)+'跳下，落到宽灯台上',q.tile3,'向下跳')
 if(f==='tile2'||p.z>-1.714)return go('跳上宽灯台',q.tile3,'灯台')
 return go('跳上前方的石台',q.rest,'莲纹台')
 }
 let [bow,aft]=w.stations(),boat=q.boat
 if(w.gate===3){
 if(w.seal[i]){
 if(w.seal[1-i])return go('一起放灯')
 return wait(1-i,'让伙伴也在船中施法')
 }
 if(hypot(p.x,p.z)>1.83||p.floor!==boat)return go('回到船中央放灯',boat,'船中央')
 return skill(i?'送出河灯':'点亮河灯')
 }
 let light=w.lights[w.gate],raised=w.gate!==1
 if(i){
 if(!aft)return go('往船尾走，站到青色莲纹上',{x:0,y:boat.y,z:3.51},'船尾')
 if(w.tide!==raised)return skill(raised?'升起纸船，对准高灯':'降下纸船，对准低灯')
 if(!bow)return wait(0,'等烬走到船头',j)
 if(abs(w.tideHeight-Number(raised))>.14)return go(raised?'潮水正在升起':'潮水正在退去')
 return wait(0,'留在船尾，让烬点灯')
 }
 if(!bow)return go('往船头走，站到金色花纹上',{x:0,y:boat.y,z:-3.53},'船头')
 if(!aft)return wait(1,'让汐站在船尾掌潮',r)
 if(w.tide!==raised)return wait(1,raised?'让汐把船升高':'让汐把船降下')
 let pos={x:0,y:light.y,z:light.z}
 let action=w.gate===2?'按住 '+key(use)+' 举火，再按 '+key(jump)+' 跳起':'按住 '+key(use)+' 点灯'
 return go(light.z< -14.75?'靠近下一盏引路灯':action,pos,'第'+['一','二','三'][w.gate]+'盏',1.36)
}
function panel(el,i){
 el.innerHTML='<div class="badge"></div><div class="pin"><span></span><svg><use href="#pin"/></svg></div><div class="job"></div><div class="keys"></div>'
 return {el,badge:el.querySelector('.badge'),pin:el.querySelector('.pin'),label:el.querySelector('.pin span'),sym:el.querySelector('.pin svg'),job:el.querySelector('.job'),keys:el.querySelector('.keys')}
}
const pos=new Vector3()
function locate(pin,target,cam,t){
 let {o,label,y}=target
 pin.pin.hidden=!o
 if(!o)return
 let local=pos.set(o.x,o.y+y,o.z).applyMatrix4(cam.matrixWorldInverse)
 let back=local.z>-.1
 pos.applyMatrix4(cam.projectionMatrix)
 let px=.5+pos.x*.5,py=.5-pos.y*.5
 if(back){px=px<.5?.97:.03;py=.82}
 let x=clamp(px,.127,.875),yy=clamp(py,.202,.762)-.008*sin(t*3.16)
 let outside=back||px<.055||px>.945||py>.883||py<.053
 pin.label.textContent=label
 pin.sym.classList.toggle('edge',outside)
 pin.sym.firstElementChild.setAttribute('href',outside?'#arrow':'#pin')
 pin.sym.style.transform=outside?'rotate('+Math.atan2(py-.5,px-.5)+'rad)':''
 pin.pin.style.left=x*100+'%';pin.pin.style.top=yy*100+'%';pin.pin.style.transform='translate(-50%,-100%)'
}
export function HUD(api,s){
 let panels=$$('.panel').map(panel)
 let hud=$('#hud'),act=$('#act'),steps=$('#steps'),cnt=$('#moons span'),toast=$('#toast')
 function update(w,t){
 let solo=s.solo
 let share=!!w.place?.shared?.()
 hud.classList.toggle('split',!solo)
 hud.classList.toggle('shared',share)
 set(act,acts[w.stage])
 set(steps,String(numberOf(w.stage)).padStart(2,'0')+' / '+count)
 let status=w.place?.status?.()
 $('#objective').hidden=!status
 if(status){
 set($('#paceText'),status[0])
 let bar=$('#objective .progress')
 bar.hidden=status[1]==null
 bar.firstElementChild.style.transform='scaleX('+clamp(status[1]||0)+')'
 }
 set(cnt,w.stats.gems.filter(Boolean).length+' / '+count)
 set($('#swapHero span'),'切换到'+names[1-s.active])
 $('#swapHero kbd').textContent=mapFor(s,s.active)[4]
 let board=w.place?.board?.()||''
 let help=$('#getHint'),puzzle=$('#puzzle')
 help.hidden=!(w.place?.reveal||board&&w.place?.d?.hint?.prompt)
 set(help,s.touch?'提示':'提示 '+key(s.padCount?'Y':'G'))
 puzzle.hidden=!board
 if(board)set(puzzle,board)
 let line=''
 if(w.brief&&w.t>.27&&w.t<7.424&&!board){
 let story=scenes[w.stage]
 line='<b style="color:var(--'+(story.voice==='烬'?'jin':'xi')+')">'+story.voice+'</b>　'+(w.t>3.861?story.line2:story.line)
 }
 let notice=w.message?.text||line
 toast.classList.toggle('active',!!notice)
 toast.classList.toggle('clearance',!!board)
 if(notice)set(toast,notice)
 $('#actTouch').textContent=s.active?'潮':'燃'
 panels[1].el.hidden=solo
 for(let k=0;k<(solo?1:2);k++){
 let i=solo?s.active:k,a=panels[k],m=mission(w,i,s,api.views[i].yaw),map=mapFor(s,i)
 a.el.classList.toggle('xi',!!i)
 let plate='<div class="medal">'+icon(i?'hare':'fox')+'</div>'+names[i]+(solo?'':'<small>P'+(i+1)+'</small>')
 set(a.badge,plate);set(a.job,icon(i?'lotus':'sun')+m.text)
 let tips=w.place?.keys?.(i)||['移动','跳跃',i?'唤潮':'点灯']
 set(a.keys,tips.map((v,j)=>v?bind(map[j],v):'').join('')+(api.views[i].fixed?'':bind(map[3],'视角')))
 locate(a,share?{o:null}:m,api.views[i].cam,t)
 }
 }
 function guide(){
 let row=(i,spec)=>'<div class="guideRow" style="--tint:var(--'+(i?'xi':'jin')+')"><strong>'+icon(i?'hare':'fox')+names[i]+'</strong>'+bind(spec[0],'移动')+bind(spec[1],'跳跃')+bind(spec[2],i?'唤潮':'点灯')+bind(spec[3],'转镜头')+'</div>'
 let html=row(0,s.layout.legend(0))+row(1,s.layout.legend(1))
 html+='<p>拖动各自画面转视角，滚轮缩放，双击回正。按 '+key(s.layout.legend(0)[5])+' / '+key(s.layout.legend(1)[5])+' 也可回正。<br>长按跳得更高，空中可转向。落水回到最近落脚点。'+key('G')+' 看机关提示。</p>'
 html+='<p><b>单人</b>　按 '+key('Tab')+' 换角色，两套按键都能操控当前角色。<br><b>手柄</b>　左摇杆移动，右摇杆转镜头，A 跳跃，X 施法，LB 切换角色。<br>双人接一支手柄时由汐使用，接两支时按连接顺序分配。</p>'
 set($('#guide'),html)
 }
 return {update,guide}
}
