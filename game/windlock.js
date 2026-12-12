import {hints,stepper} from './riddles.js'
import {parseWind,windSolution} from './slatPath.js'
import {msg,who} from './journey.js'
export const locks=[5,11,17]
export const pinPlans=[
 ['..HH..','...C..','AA.C..','.DDD..','..B...','..B...'],
 ['H.JBGG','H.JBKI','.AA.KI','.CCCFF','DDEE.L','.....L'],
 ['DDEKK.','..EFBG','AA.FBG','...JJG','..CIHH','..CI..']
].map(parseWind)
export function windlocks(w,d,save){
 let a=d.lock={on:false,index:0,released:save.released?.slice()||[],hint:hints(),vel:[{},{}],flash:0}
 d.hint=a.hint
 const coupled=j=>locks.includes(j)&&!a.released[j]
 const finished=()=>a.state[0]===4
 const chosen=i=>a.board.banks[i][a.pick[i]]
 const stamp=()=>({pos:a.state.slice(),pick:a.pick.slice(),n:a.moves,idx:a.index})
 function record(){w.keep({at:d.at.slice(),lit:d.lit,released:a.released.slice(),pieces:a.on?stamp():null})}
 function start(j,pieces){
 a.index=locks.indexOf(j);a.on=true;a.board=pinPlans[a.index]
 a.state=(pieces?.pos||a.board.initial).slice()
 a.pick=pieces?.pick?.slice()||[a.board.banks[0].indexOf(0),0]
 a.moves=pieces?.n||0;a.hold=.243;a.history=[];a.row=j
 a.hint.clear();a.vel=[{},{}];a.early=[null,null];a.flash=0;a.path=windSolution(a.board,a.state)
 a.axis=[0,0];a.bump=[0,0];a.moveWait=[0,0]
 a.smooth=a.state.slice()
 w.message=null
 for(let p of w.actors){
 p.vx=p.vz=0;p.tap=p.request=0
 p.angle=p.i?-2.253:2.253
 }
 record()
 }
 function check(){
 let j=d.at[0]
 if(!a.on&&coupled(j)&&d.at[1]===j&&d.lit.every(v=>v[j])&&w.actors.every(p=>p.floor===d.rows[p.i][j]))start(j)
 }
 function move(i,delta){
 let j=chosen(i),o=a.board.blocks[j],col=a.state[j]+delta
 let slots=o.cells[col]
 let other=a.board.blocks.some((u,k)=>k!==j&&u.cells[a.state[k]].some(x=>slots?.includes(x)))
 if(!slots||other){
 a.bump[i]=.263;w.emit({type:'late',n:55,i});return
 }
 a.history.push(stamp())
 a.state[j]=col;a.moves++;a.bump[i]=0
 w.act(i,.298)
 w.emit({type:'count',i,n:o.h?71:64})
 a.path=windSolution(a.board,a.state)
 a.hint.clear()
 if(finished()){
 w.emit({type:'gong'})
 for(let p of w.actors)w.spark('grow',p.x,p.y+.037,p.i,1,p.z)
 }else record()
 }
 function step(k,dt){
 a.hold=Math.max(0,a.hold-dt)
 a.hint.update(k,dt)
 for(let j=0;j<a.smooth.length;j++)a.smooth[j]+=(a.state[j]-a.smooth[j])*(1-Math.exp(-21*dt))
 if(finished()){
 a.flash+=dt
 if(a.flash>.572){
 a.released[a.row]=true;a.on=false;record()
 w.say('纸鸢解开了！借风眼飞往下一座岛。',2.283)
 }
 }else if(a.hold){
 if(a.hold<.141)for(let i=0;i<2;i++)if(k[i].pulse||k[i].fire||k[i].press)a.early[i]={...k[i]}
 }else{
 for(let i=0;i<=1;i++){
 a.bump[i]=Math.max(0,a.bump[i]-dt)
 let v=a.early[i]||k[i],n=a.board.banks[i].length
 a.early[i]=null
 if(v.press&&a.history.length){
 let h=a.history.pop();a.state=h.pos;a.pick=h.pick;a.moves=h.n
 a.path=windSolution(a.board,a.state);a.hold=.171;a.hint.clear()
 w.emit({type:'page'});record();break
 }
 let dir=stepper(dt,v,a.vel[i],.428)
 let u=dir===2||dir===3?1:dir?-1:0
 if(v.fire||dir&&dir%2!==i){
 a.pick[i]=(a.pick[i]+(v.fire?1:u)+n)%n;a.bump[i]=0
 w.emit({type:'page'})
 }else if(u){move(i,u);if(finished())break}
 }
 }
 for(let v of k){v.x=v.z=0;v.use=v.fire=v.press=v.jump=false}
 }
 function guide(i){
 if(finished())return msg('风锁打开了！')
 let o=chosen(i)
 if(a.hint.on&&a.path?.length){
 let [j,dir]=a.path[0]
 if(a.board.blocks[j].i!==i)return who(w,1-i,'下一步由搭档移动')
 return msg(j===o?'把这根木条往'+(i?(dir>0?'下':'上'):(dir>0?'右':'左'))+'推一格':'按 {skill} 选发光的木条')
 }
 if(a.bump[i])return msg('被挡住了，先挪动别的木条')
 return msg((i?'左右选条，上下移动':'上下选条，左右移动')+'　{jump} 撤回')
 }
 const status=()=>['解风锁　'+(a.index+1)+' / 3　·　已移 '+a.moves+' 格',null]
 const board=()=>a.on?'<em>烬管横条</em>　把金色纸鸢移到右侧出口　<i>汐管竖条</i>':''
 if(save.pieces)start(locks[save.pieces.idx],save.pieces)
 return {a,step,start,guide,check,record,coupled,status,board,chosen}
}
