import {hints,seek,stamp} from './riddles.js'
import {msg,who} from './journey.js'
const faces=[
 ['灯　鱼　铃　荷　','铃　荷　灯　鱼　'],
 ['春花　秋月霜　叶','叶　花月　秋霜春'],
 ['日鸟山雪木星月舟','雪山舟鸟月日木星']
]
export function scales(w,d,save,record){
 let a=d.memory={on:false,closed:false,reveal:0,tiles:[],hint:hints(),matched:[],turns:0}
 d.hint=a.hint
 const done=()=>a.tiles[0].length===a.matched.length
 const exposed=o=>a.reveal>0||a.hint.on||a.pick[o.i]===o||a.matched.includes(o.glyph)||o.flash>0
 function open(data){
 a.on=true;a.closed=false;a.reveal=[2.617,1.452,.846][d.phase];a.wait=.266
 a.turns=data?.turns||0;a.matched=data?.matched?.slice()||[]
 a.tiles=faces[d.phase].map((row,i)=>[...row].flatMap((glyph,j)=>glyph==='　'?[]:[{...d.sigils[i][j],glyph,flash:0}]))
 a.pick=[null,null];a.over=[null,null];a.hint.clear()
 w.say('看清两边的花纹，在各自的灵台翻出同一对。',2.201)
 }
 function pack(){
 if(!d.offering)return null
 return {closed:a.closed,matched:a.matched.slice(),turns:a.turns}
 }
 function step(k,dt){
 a.reveal=Math.max(0,a.reveal-dt);a.wait=Math.max(0,a.wait-dt);a.hint.update(k,dt)
 if(done()){
 if(a.wait<=0){
 a.on=false;a.closed=true;record()
 w.emit({type:'gong'})
 w.say('鳞片都配好了，回到内侧祭台点灯。',1.984)
 }
 return
 }
 for(let i of [0,1]){
 let p=w.actors[i],all=a.tiles[i]
 for(let o of all)o.flash=Math.max(0,o.flash-dt)
 let o=a.over[i]=seek(p,all,1.497)
 if(a.wait||!p.request||!p.floor||!o||a.matched.includes(o.glyph))continue
 p.request=0
 if(a.pick[i])a.pick[i].flash=.601
 a.pick[i]=o
 w.act(i,.317)
 w.emit({type:'count',n:55+o.j*2,i})
 }
 if(a.pick.every(Boolean)){
 let [u,v]=a.pick
 a.turns++
 if(u.glyph===v.glyph){
 a.matched.push(u.glyph);a.wait=.314
 w.spark('link',u.x,u.y+.721,0,{x:v.x,y:v.y+.758,z:v.z,delay:.537},u.z)
 w.emit({type:'pearl',i:1,n:66+a.matched.length})
 if(!done())record()
 }else{
 w.emit({type:'late',i:0,n:55})
 u.flash=v.flash=1.816;a.wait=.395
 w.say('这两个不同，记住它们的位置。',1.621)
 }
 a.pick=[null,null]
 }
 }
 function guide(i){
 if(done())return msg('一对都没落下！')
 let a0=a.pick[i],b=a.pick[1-i],o=a.over[i]
 if(a0)return who(w,1-i,'让搭档找「'+a0.glyph+'」')
 if(o&&!a.matched.includes(o.glyph))return msg('按 {skill} 翻鳞'+(b?'　找「'+b.glyph+'」':'　长按看提示'))
 return msg(b?'搭档翻出「'+b.glyph+'」，找另一片':'走到一片鳞上，按 {skill} 翻开')
 }
 function board(){
 if(!a.on)return ''
 let pair=a.pick.map(o=>stamp(o?.glyph||'？',!!o))
 return '<em>烬 '+pair[0]+'</em>　两岸找出相同的字　<i>'+pair[1]+' 汐</i>'
 }
 const status=()=>['寻鳞　'+(d.phase+1)+' / 3　·　'+a.matched.length+' / '+a.tiles[0].length+' 对　·　试了 '+a.turns+' 次',a.matched.length/a.tiles[0].length]
 if(save.offering){
 if(!save.memory?.closed){open(save.memory);d.started=true}
 else a.closed=true
 }
 return {a,open,pack,step,status,guide,board,exposed}
}
