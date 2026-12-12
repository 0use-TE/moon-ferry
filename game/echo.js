import {msg,who} from './journey.js'
import {hints,stamp,seek} from './riddles.js'
const phrases=[
 ['01202','21010','照着对岸的谱子，从左往右弹'],
 ['1202010','0210121','倒着弹对岸的谱子，从右往左'],
 ['012101202','202101201','正读对岸的谱子，左右鼓交换，中鼓不变']
]
const note=['宫','商','角'],freq=[62,64,66]
export function counterpoint(w,d,save,end){
 let e=d.echo={on:!!save.echo,pos:save.pos||0,heard:[false,false],over:[null,null],hint:hints(),miss:0,wait:0,prev:[-1,-1]}
 const phrase=()=>phrases[d.round]
 const keyIndex=()=>d.round===1?phrase()[0].length-1-e.pos:e.pos
 const target=i=>{
 let q=+phrase()[1-i][keyIndex()]
 return d.round===2?2-q:q
 }
 function store(){w.keep({echo:true,round:d.round,points:d.points,done:d.done,combo:d.combo,pos:e.pos})}
 function start(){
 d.playing=false;e.on=true;e.pos=0;e.heard=[false,false];e.hint.clear();e.wait=.31
 w.say('回声谱　·　请搭档替你弹这一句',1.97)
 w.emit({type:'gong'});store()
 }
 function before(k,dt){
 e.hint.update(k,dt);e.wait=Math.max(0,e.wait-dt)
 for(let i=0;i<2;i++){
 let p=w.actors[i],m=k[i],v=d.pads[i][target(i)]
 if(w.solo&&i!==w.active){
 let x=v.x-p.x
 m.x=Math.abs(x)>.404?Math.sign(x):0
 m.fire=!e.heard[i]&&Math.abs(x)<1.031&&!e.wait
 }
 m.z=0
 }
 }
 function after(k,dt){
 for(let i=0;i<2;i++){
 let p=w.actors[i],v=seek(p,d.pads[i],1.59)
 e.over[i]=v
 if(!v||!p.floor||e.heard[i]||e.wait||!p.request)continue
 p.request=0;let j=d.pads[i].indexOf(v)
 if(j!==target(i)){
 w.emit({type:'late',i,n:freq[j]-5})
 w.say((i?'汐':'烬')+'的鼓音不对，这一拍再听听。',1.441)
 e.miss++;if(e.miss>=2)e.hint.prompt()
 continue
 }
 e.heard[i]=true;w.act(i,.369);e.prev[i]=j;d.flash[i]=1
 w.emit({type:'rhythm',n:freq[j]+(i?12:0),i})
 w.spark('grow',v.x,v.y,i,1,v.z)
 }
 if(e.heard.every(Boolean)){
 e.pos++;e.wait=.257;e.heard=[false,false]
 if(e.pos===phrase()[0].length){
 e.on=false;e.hint.clear();end()
 }else store()
 }
 }
 function guide(i){
 if(e.heard[i])return who(w,1-i,'等另一面鼓响')
 if(e.hint.on)return msg('敲'+['左','中','右'][target(i)]+'鼓「'+note[target(i)]+'」　按 {skill} 确认')
 if(e.over[i])return msg('按 {skill} 敲「'+note[d.pads[i].indexOf(e.over[i])]+'」　长按看提示')
 return msg('跑到鼓面中央，按 {skill} 敲响')
 }
 function board(){
 if(!e.on)return ''
 let page=phrase()
 const line=i=>[...page[i]].map((v,j)=>stamp(note[+v],j===keyIndex())).join('')
 return '<em>烬　'+line(0)+'</em>　<i>'+line(1)+'　汐</i><br>'+page[2]
 }
 const status=()=>['回声谱　'+(d.round+1)+' / 3　·　'+(e.pos+1)+' / '+phrase()[0].length,e.pos/phrase()[0].length]
 return {start,before,after,guide,board,status,target}
}
