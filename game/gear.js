import {msg,who} from './journey.js'
import {clamp} from './world.js'
import {hints,seek,stamp} from './riddles.js'
const puzzles=[[1,1,0,1,0,1],[1,0,2,1,1,2],[2,1,3,2,2,1]]
const arrow=['↑','→','↓','←']
const mod=n=>(n%4+4)%4
// The two innermost gears mesh across the banks.
export const dialValue=(v,j)=>v[j]-(v[j-1]||0)-(v[j+1]||0)
export const readDials=a=>a.map((v,j)=>mod(-dialValue(a,j)))
export function wheelhouse(w,d,saved){
 const hint=hints(),c=d.cogs={on:false,phase:0,pads:[],over:[null,null],hint,wait:[0,0],chime:0,done:false,drift:0}
 d.hint=hint
 function write(){
 w.keep({phase:d.phase,cogs:c.on?c.moves.slice():null,done:!c.on})
 }
 function setup(){
 let a=d.phase
 c.on=a<6&&a%2===0&&!(a===saved.phase&&saved.done)
 if(!c.on)return
 let j=Math.floor(a/2),o=d.banks[j]
 d.basket.on=false
 c.phase=j;c.moves=(a===saved.phase&&saved.cogs||puzzles[j]).slice()
 c.read=readDials(c.moves);c.turn=c.read.slice();c.smooth=c.turn.slice()
 c.ground=o;c.chime=0;c.done=false;c.drift=0;c.over=[null,null];c.wait=[0,0];hint.clear()
 c.pads=Array.from({length:6},(_,n)=>({x:(n-2.5)*2.45,z:o.z+.762,y:o.y,j:n,i:n<3?0:1}))
 }
 function adjust(p){
 if(!c.on)return
 let x=clamp(p.x,p.i?.38:-6.86,p.i?6.86:-.38)
 if(p.x!==x)p.vx=0;p.x=x;p.z=c.ground.z+.762;p.vz=0;p.angle=Math.PI
 }
 function want(i){
 let p=w.actors[i]
 return c.pads.filter(o=>o.i===i&&c.moves[o.j]).sort((a,b)=>Math.abs(a.x-p.x)-Math.abs(b.x-p.x))[0]
 }
 function after(k,dt){
 hint.update(k,dt);c.drift+=dt
 for(let j=0;j<6;j++)c.smooth[j]+=(c.turn[j]-c.smooth[j])*(1-Math.exp(-dt*17.624))
 if(c.done){
 c.chime+=dt
 if(c.chime>.693){
 c.on=false;d.basket.on=true;write()
 w.say('齿轮对齐了！一人上吊篮，另一人启动水车。',2.748)
 }
 return
 }
 for(let i=0;i<2;i++){
 let p=w.actors[i]
 c.wait[i]=Math.max(0,c.wait[i]-dt)
 let o=c.over[i]=seek(p,c.pads.filter(m=>m.i===i),1.332)
 if(!o||!p.floor||!p.request||c.wait[i])continue
 c.wait[i]=.229;c.drift=0
 let j=o.j
 w.act(i,.302);w.emit({type:'count',n:49+j*3,i})
 c.moves[j]=mod(c.moves[j]-1)
 c.read=readDials(c.moves)
 for(let u of [j-1,j,j+1])if(u>=0&&u<6)c.turn[u]+=u===j?1:-1
 if(c.read.every(v=>v===0)){
 c.done=true;c.chime=0;w.emit({type:'gong'})
 w.spark('beacon',0,o.y+2.32,2,1,o.z-3.764)
 break
 }
 write()
 }
 }
 function guide(i){
 if(c.done)return msg('箭头都向上了！')
 let o=c.over[i]
 if(hint.on||c.drift>30){
 let q=want(i)
 if(!q)return who(w,1-i,'这边好了，换搭档转')
 return msg('去 '+(q.j+1)+' 号轮，按 '+c.moves[q.j]+' 次 {skill}')
 }
 if(o)return msg('按 {skill} 转 '+(o.j+1)+' 号轮　长按看提示')
 return msg('往左右跑，站到齿轮前')
 }
 function board(){
 if(!c.on)return ''
 const face=c.read.map((r,n)=>stamp(arrow[r],r===0))
 return '<em>'+face.slice(0,3).join('')+'</em>　让箭头全部朝上　<i>'+face.slice(3).join('')+'</i><br>按下的轮顺时针转一格，两边相邻的轮反着转'
 }
 return {c,setup,adjust,after,want,guide,board,write}
}
