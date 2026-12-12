import {counterpoint} from './echo.js'
import {msg} from './journey.js'
import {clamp} from './world.js'
const {abs,round,floor,max,min}=Math
const notes=[69,73,76,78,76,73,69,66,69,74,76,78,81,83,81,78,76,73,74,76,78,81,85,83,81,78,74,76,73,69,66,64,69]
export const musicLines=[
 // 9 bars, 11 bars, 13 bars. Two interlocking voices.
 ['102120201','120102021','000100010','000010010',2.808],
 ['21010201021','02120120201','01001100010','00110010100',2.382],
 ['0212021012011','2010201210211','1001101010011','0110010110101',2.097]
]
export function drums(w,{add,anchor,enter},save){
 const pads=[[],[]],deck=[]
 let d={pads,deck,round:save.round||0,n:0,notes,ready:[false,false],hit:[false,false],timer:0,metre:0,beat:-1,
 points:save.points||0,combo:save.combo||0,done:save.done||0,visible:0,
 flash:[0,0],early:[false,false],total:notes.length,offset:0,open:0,playing:false,complete:false}
 const left=i=>i?5.559:-5.559
 w.freeGem=false
 for(let i=0;i<2;i++){
 let x=left(i)
 deck[i]=add('drumDeck'+i,x,1.866,2.92,10.855,5.04,'drums')
 for(let j=0;j<3;j++)pads[i][j]={x:x+(j-1)*3.363,y:1.866,z:2.92}
 }
 enter(anchor(deck[0],0),anchor(deck[1],1))
 function cue(){
 let q=musicLines[d.round]
 d.length=q[4]
 d.column=[+q[0][d.n],+q[1][d.n]]
 d.hop=[+q[2][d.n],+q[3][d.n]]
 d.dot=d.column.map((j,i)=>pads[i][j])
 d.hit=[false,false];d.early=[false,false]
 d.timer=d.beat=0;d.beat=-1
 }
 cue()
 function adjust(p){
 p.z=deck[p.i].z;p.vz=0
 let x=left(p.i),v=clamp(p.x,x-3.852,x+3.852)
 if(v!==p.x)p.vx=0;p.x=v
 p.angle=Math.PI
 }
 const e=counterpoint(w,d,save,finishVerse)
 d.hint=d.echo.hint
 function before(k,dt){
 if(d.complete)return
 if(d.echo.on){e.before(k,dt);return}
 if(d.playing){
 d.timer+=dt;d.metre=clamp(d.timer/d.length)
 let beat=floor(d.timer*4/d.length)
 if(beat!==d.beat){
 d.beat=beat
 if(beat<4)w.emit({type:'count',n:[45,52,57,64][beat],i:beat})
 else if(beat%2===0)w.emit({type:'late',n:69})
 }
 }
 for(let i=0;i<2;i++){
 let m=k[i],p=w.actors[i],auto=w.solo&&i!==w.active
 let dx=d.dot[i].x-p.x
 if(auto){
 m.x=abs(dx)>.242&&d.playing?Math.sign(dx):0
 m.use=true;m.fire=!d.ready[i]
 m.jump=true
 m.press=!!(d.playing&&d.hop[i]&&d.timer>d.length-.271&&!d.hit[i]&&p.floor)
 }
 m.z=0
 if(d.playing&&d.hop[i]&&(m.press||!p.floor)&&d.metre>.55&&abs(dx)<1.617)d.early[i]=true
 }
 }
 function after(k,dt){
 for(let i=0;i<2;i++)d.flash[i]=max(0,d.flash[i]-dt*2.1)
 if(d.echo.on){e.after(k,dt);return}
 if(d.complete){d.open+=dt;w.finishWhen(true,dt,1.641);return}
 if(!d.playing){
 for(let i=0;i<2;i++)if(!d.ready[i]&&(w.actors[i].request||k[i].use||w.solo&&w.active!==i)){d.ready[i]=true;w.act(i,.271)}
 if(d.ready.every(Boolean)){d.playing=true;d.timer=0;w.emit({type:'gong'});w.say('接住落下的音符　·　第一段',1.211)}
 return
 }
 for(let i=0;i<2;i++){
 let p=w.actors[i],at=abs(p.x-d.dot[i].x)<1.581
 if(d.hit[i]||!at)continue
 let right=d.hop[i]?d.early[i]||!p.floor||k[i].press:k[i].use||p.request
 if(!right||d.timer<d.length-.028)continue
 d.flash[i]=1;d.hit[i]=true
 if(!d.hop[i])w.act(i,.372)
 let r=d.dot[i]
 w.spark('grow',r.x,r.y,i,1,r.z)
 w.emit({type:'rhythm',i,n:notes[d.done]-(i?0:12)})
 }
 if(d.hit.every(Boolean)){
 let clear=d.timer<d.length+.307
 d.done++;d.n++
 if(clear){d.points++;d.combo++}else d.combo=0
 if(d.points>=21&&!w.picked)w.collect(2,w.actors[w.active])
 if(d.n>=musicLines[d.round][0].length){e.start();return}
 cue()
 }
 }
 function finishVerse(){
 d.round++;d.n=0;d.playing=true
 if(d.round===musicLines.length){
 d.complete=true;d.playing=false
 w.stats.scores.drums=d.points;w.say('合奏完成　·　准拍 '+d.points+' / '+d.total,2.4)
 w.emit({type:'gong'});return
 }
 w.keep({round:d.round,points:d.points,done:d.done,combo:d.combo})
 w.say(d.round===1?'第二段　·　轮唱':'尾声　·　合奏',1.28)
 w.emit({type:'gong'})
 cue()
 }
 function guide(i){
 if(d.echo.on)return e.guide(i)
 if(d.complete)return msg('水门开了！')
 if(!d.playing)return msg(d.ready[i]?'等伙伴准备好':'按 {skill} 准备合奏')
 let p=w.actors[i],dx=d.dot[i].x-p.x,q=['左鼓','中鼓','右鼓'][d.column[i]]
 if(d.hit[i])return msg('已接住，等另一声鼓响')
 let on=abs(dx)<1.58
 let urge=d.timer>d.length?'补上这一拍':q
 let label=d.hop[i]?'跳':'奏'
 return msg((on?urge:'往'+(dx>0?'右':'左')+'跑到'+q)+'　'+(d.hop[i]?(d.early[i]?'已起跳':'按 {jump} 跳起'):'按住 {skill}'),d.dot[i],label,.6)
 }
 return {d,e,board:e.board,before,after,adjust,guide,noIndicator:true,keys:()=>d.echo.on?['左右','跳跃','敲鼓']:['左右','跃音','和音'],status:()=>d.echo.on?e.status():!d.playing&&!d.complete?['跟着发光的鼓面移动　·　准拍 21 次得月牙',null]:
 ['合奏 '+d.done+' / '+d.total+'　·　准拍 '+d.points+'　·　连击 '+d.combo,d.done/d.total]}
}
