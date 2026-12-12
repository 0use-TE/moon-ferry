import {msg,who,distance,direction,moveTo} from './journey.js'
import {clamp,ease,mix} from './world.js'
import {hints,stamp,seek} from './riddles.js'
// In each row the three lanterns at each bank are deliberate distractors.
// An entry encodes the only valid pair, with no time limit for the second seal.
export const versos=[
 ['月舟风','云月水','月月','选相同的字'],
 ['雪春明','子暗灯','明暗','选一对反义词'],
 ['日山木','石水月','日月','拼出「明」']
]
const side=i=>i?1:-1
export function words(w,{add,anchor,enter},save){
 let n=clamp(save.n||0,0,versos.length),rows=[],hint=hints()
 const d={n,rows,choice:[-1,-1],over:[null,null],err:0,move:0,wrong:0,hint,words:versos,home:save.home||[1,1],lastTime:0,success:false}
 w.freeGem=false
 for(let j=0;j<=versos.length;j++){
 let z=17.44-6.54*j,y=1.836+.39*Math.sin(j*.86),line=[]
 for(let i=0;i<2;i++){
 let x=side(i)*5.946
 let o=add('stamp'+i+'-'+j,x,y,z,11.385,4.723,'paper',j<=n)
 o.rider=i;o.j=j;o.radius=.33
 let marks=[]
 if(j<versos.length)for(let k=0;k<3;k++)marks.push({x:x+(k-1)*3.525,y,z,i,j,k,glyph:versos[j][i][k]})
 line.push({o,marks,i,j})
 }
 rows.push(line)
 }
 let spawn=i=>{
 let j=Math.max(0,n-1),r=rows[j][i],x=n?r.marks[d.home[i]].x:r.o.x
 return anchor(r.o,i,x,r.o.z)
 }
 enter(spawn(0),spawn(1))
 function answer(i){return d.n>=versos.length?-1:versos[d.n][i].indexOf(versos[d.n][2][i])}
 function unlock(){
 let before=rows[d.n],u=d.choice
 for(let i=0;i<2;i++){
 let m=before[i].marks[u[i]],p=w.actors[i]
 w.checkpoint(p,before[i].o,m.x,m.z)
 let nxt=rows[d.n+1][i].o
 w.spark('link',m.x,m.y+1.14,i,{x:nxt.x,y:nxt.y,z:nxt.z,delay:.443},m.z)
 w.materialize(nxt,i,.188)
 }
 d.home=u.slice();d.n++;d.move=.502;d.choice=[-1,-1];d.over=[null,null]
 d.wrong=0;d.lastTime=w.t;hint.clear();w.emit({type:'gong'})
 w.keep({n:d.n,home:d.home.slice()})
 }
 function after(k,dt){
 d.move=Math.max(0,d.move-dt);d.err=Math.max(0,d.err-dt)
 if(d.n>=versos.length){
 w.finishWhen(w.actors.every(p=>p.floor?.j===d.n),dt,.381)
 return
 }
 hint.update(k,dt)
 if(w.t-d.lastTime>3.5&&!hint.on)hint.prompt(12)
 for(let i=0;i<2;i++){
 let row=rows[d.n][i],p=w.actors[i]
 d.over[i]=p.floor===row.o?seek(p,row.marks,1.648):null
 if(p.floor===row.o&&p.home.o!==row.o)w.checkpoint(p,row.o)
 let m=d.over[i]
 if(m&&p.request&&!d.move&&!d.err){
 if(d.choice[i]!==m.k){
 d.choice[i]=m.k
 w.act(i,.48)
 w.emit({type:'pearl',i,n:66+m.k*3})
 }else p.request=0
 }
 }
 if(d.choice.every(v=>v>=0)){
 if(d.choice.every((v,i)=>answer(i)===v))unlock()
 else{
 d.choice=[-1,-1];d.err=.712;d.wrong++;w.emit({type:'whiff',i:0})
 hint.prompt(20)
 w.say('试试发光的字',1.59)
 }
 }
 }
 function guide(i,yaw=0){
 let p=w.actors[i],row=rows[d.n][i],u=d.choice[i],m=d.over[i],o=row.o
 if(p.floor!==o){
 let v={x:clamp(p.x,o.x-3.429,o.x+3.429),y:o.y,z:o.z}
 return msg(d.move>.22?'纸桥展开了':'向'+direction(p,v,yaw)+'跑两步，长按 {jump} 过桥',v,d.n===versos.length?'渡口':'纸桥',.162)
 }
 if(d.n===versos.length)return who(w,1-i,'在桥头等搭档')
 if(hint.on&&u!==answer(i))return msg('去「'+row.marks[answer(i)].glyph+'」按 {skill} 盖印',row.marks[answer(i)],'盖印',1.277)
 if(m&&m.k!==u)return msg('按 {skill} 选「'+m.glyph+'」')
 if(u>=0)return who(w,1-i,'让搭档选字，自己也能改')
 return msg('走到字牌前按 {skill}')
 }
 function board(){
 if(d.n>=versos.length)return ''
 let line=versos[d.n]
 let seals=i=>[...line[i]].map((v,j)=>stamp(v,d.choice[i]===j)).join('')
 return '<em>'+seals(0)+'</em>　'+line[3]+'　<i>'+seals(1)+'</i>'
 }
 return {d,answer,after,guide,board,status:()=>[d.n<versos.length?'连字桥　'+d.n+' / '+versos.length:'字印已合　·　去桥头会合',d.n/versos.length],
  camera:{radius:9.483,pitch:.629,ahead:1.614,fov:57.817},keys:()=>['移动','跳跃','选字']}
}
