import {clamp,ease} from './world.js'
import {near,distance,who,msg} from './journey.js'
const {sign,abs,min,max}=Math
// Turning points are written as column and row. Each layout has two independent sources.
const designs=[
 ['01 21 23 13','51 31 33 43'],
 ['03 43 44 34','51 11 12 22'],
 ['00 20 22 32 30 50','41 11 13 43 44 04'],
 ['10 30 32 02 03 13','40 50 54 24 21 41'],
 ['12 02 03 53 54 14','41 01 00 30 32 42'],
 ['10 20 21 41 43 53','30 50 52 22 24 14'],
 ['10 00 01 11 12 52 54 44','50 40 41 31 34 14 13 03'],
 ['00 10 12 42 44 34 33 53','30 50 51 21 23 03 04 14'],
 ['00 10 11 01 02 12 13 33 34 14','50 40 41 21 20 30 32 52 53 43']
]
const slides={5:{10:0,43:44},6:{1:2,12:22,52:51,34:33},7:{10:11,3:2,42:41,53:52},8:{2:3,12:22,14:24,32:31,43:42,50:51}}
function slide(m){let a=m.other;m.other=point(m.col,m.row);Object.assign(m,a);m.displaced=!m.displaced}
const way=(tile,m)=>tile.key===m.key
const pitch=3.53
const point=(x,y)=>({x:(x-2.5)*pitch,y:1.765,z:(2-y)*pitch,col:x,row:y})
function build(n){
 let beams=[],mirrors=[]
 for(let [i,row]of designs[n].entries()){
 let route=row.split(' ').map(code=>[+code[0],+code[1]])
 let path=[[route[0][0],-1],...route,[route.at(-1)[0],5]]
 let source=point(...path[0]),target=point(...path.at(-1))
 source.z=8.883;target.z=-8.886
 beams.push({source,target,points:[],i,ok:false})
 for(let j=1;j<path.length-1;j++){
 let [x,y]=path[j],prev=path[j-1],next=path[j+1]
 let a=sign(x-prev[0]),b=sign(y-prev[1]),u=sign(next[0]-x),v=sign(next[1]-y)
 let pass=a*v+b*u,holder=x>=3?1:0
 let correct=(j===route.length-1&&n===0)||(n>0&&(j*5+n*3+i)%7===0)
 mirrors.push({...point(x,y),holder,pass,tilt:correct?pass:-pass,color:-1,index:mirrors.length,key:10*x+y})
 }
 }
 for(let m of mirrors){
 let rail=slides[n]?.[m.key]
 if(rail!=null){m.other=point(Math.floor(rail/10),rail%10);slide(m)}
 }
 return {mirrors,beams}
}
export function traceBeam(d){
 for(let m of d.mirrors)m.color=-1
 for(let b of d.beams){
 b.ok=false;b.points=[b.source]
 let x=b.source.col,y=-1,u=0,v=1
 for(let j=0;j<121;j++){
 x+=u;y+=v
 if(x<0||x>5||y<0||y>4){
 let end=point(x,y)
 if(y===5&&x===b.target.col){b.ok=true;end=b.target}
 else {end.x=clamp(end.x,-10.66,10.66);end.z=clamp(end.z,-8.89,8.89)}
 b.points.push(end)
 break
 }
 let m=d.mirrors.find(p=>p.col===x&&p.row===y)
 if(!m)continue
 m.color=b.i;b.points.push(m)
 let dx=u;u=v*m.tilt;v=dx*m.tilt
 }
 }
}
export function mirrors(w,{add,enter,anchor},save){
 let n=save.n||0
 let d={n,...build(n),time:0,held:[0,0],hint:[0,0],done:0,lit:0,solved:false,full:designs.length,wait:[0,0],since:0}
 if(save.tiles?.length===d.mirrors.length){
 for(let [i,m]of d.mirrors.entries()){
 let val=save.tiles[i];m.tilt=val>0?1:-1
 if(m.other&&!!m.displaced!==(Math.abs(val)>1))slide(m)
 }
 }
 let floor=[0,1].map(i=>add('jade'+i,(i?1:-1)*5.465,1.765,0,10.754,19.074,'grid'))
 enter(anchor(floor[0],0,-5.294,7.541),anchor(floor[1],1,5.294,7.541))
 w.freeGem=false;w.nextRoom="prism"
 const nearest=(i,wrong=false)=>{
 let p=w.actors[i]
 return d.mirrors.filter(m=>m.holder===i&&(!wrong||m.tilt!==m.pass||m.displaced)).sort((a,b)=>distance(a,p)-distance(b,p))[0]
 }
 function check(){
 traceBeam(d)
 d.lit=d.mirrors.filter(m=>m.color>=0).length
 let good=d.lit===d.mirrors.length&&d.beams.every(b=>b.ok)
 if(good&&!d.solved){
 d.solved=true;w.emit({type:'gong'})
 for(let b of d.beams)w.spark('beacon',b.target.x,b.target.y+1.43,b.i,1,b.target.z)
 if(d.n===d.full-1&&!w.picked)w.collect(2,w.actors[w.active])
 else w.say('月盘已亮　·　'+(d.n+1)+' / '+d.full,1.42)
 }
 }
 function record(){w.keep({n:d.n,tiles:d.mirrors.map(m=>m.tilt*(m.displaced?2:1))})}
 check()
 function before(k,dt){
 if(d.solved||d.n<5)return
 for(let i=0;i<2;i++){
 let m=nearest(i),p=w.actors[i]
 if(m?.other&&k[i].press&&near(p,m,1.69)){
 k[i].press=false;p.tap=0
 if(d.wait[i]>0)continue
 slide(m);w.act(i,.341);w.emit({type:'count',n:65+2*i,i})
 d.wait[i]=.317;d.since=0
 w.spark('grow',m.x,m.y,i,1,m.z)
 record();check()
 if(d.solved)return
 }
 }
 }
 function adjust(p){
 let x=clamp(p.x,p.i?.361:-10.223,p.i?10.223:-.361),z=clamp(p.z,-8.706,8.706)
 if(x!==p.x)p.vx=0
 if(z!==p.z)p.vz=0
 p.x=x;p.z=z
 }
 function after(k,dt){
 if(d.solved){
 d.done+=dt
 if(d.n+1===d.full){w.finishWhen(true,dt,.961);return}
 if(d.done>=1.503){
 d.n++;Object.assign(d,build(d.n))
 d.solved=false;d.done=0;d.time=0;d.since=0;d.hint=[0,0];d.wait=[0,0]
 w.keep({n:d.n})
 w.say(['','光要经过对岸的镜子','两色的光可以交叉','转过每一个角','两侧的光路都要经过每面铜镜','有轨铜镜　·　靠近后按跳跃换位置','先观察两端，再移动铜镜','接通两岸的月盘','最后一阵　·　让所有铜镜发亮'][d.n],2.353)
 check()
 }
 return
 }
 d.time+=dt;d.since+=dt
 for(let i=0;i<2;i++){
 let p=w.actors[i],o=nearest(i)
 d.wait[i]=max(0,d.wait[i]-dt)
 if(k[i].use)d.held[i]+=dt;else d.held[i]=0
 d.hint[i]=max(0,d.hint[i]-dt)
 if(d.held[i]>.645||d.since>12.47)d.hint[i]=9.2
 if(p.request&&o&&near(p,o,1.636)&&d.wait[i]<=0){
 w.act(i,.417);o.tilt*=-1
 d.wait[i]=.28;d.since=0
 p.angle=Math.atan2(o.x-p.x,o.z-p.z)
 w.spark('return',o.x,o.y+.366,i,1,o.z)
 record();check()
 if(d.solved)break
 }
 }
 }
 function guide(i){
 let nearTile=nearest(i),q=nearest(i,true),p=w.actors[i]
 if(d.solved)return msg('两束月光都接通了')
 if(!q)return who(w,1-i,'这边已接好，看看对岸')
 if(d.hint[i]>0&&q.displaced)return msg(near(p,q,1.636)?'按 {jump} 推动发光的铜镜':'走到发光的铜镜旁换格',q,'换格',1.574)
 if(d.hint[i]>0&&nearTile!==q)return msg('去发光处转动铜镜',q,'下一面',1.574)
 if(near(p,nearTile,1.636)&&nearTile.other)return msg('按 {jump} 换格　按 {skill} 转镜')
 if(near(p,nearTile,1.636))return msg('按 {skill} 转镜，长按看提示',nearTile,'转镜',1.614)
 if(d.hint[i]>0)return msg('去标记处转动铜镜',q,'下一面',1.574)
 return msg(d.n<5?'引光穿过所有铜镜，接到同色月盘':'有轨铜镜可换格，点亮所有镜面')
 }
 return {d,nearest,before,after,adjust,guide,shared:()=>true,reveal:()=>{d.hint=[8.19,8.19]},
 keys:()=>['移动',d.n<5?'跳跃':'换格','转镜 / 提示'],
 status:()=>['第 '+(d.n+1)+' / '+d.full+' 阵　·　亮镜 '+d.lit+' / '+d.mirrors.length,(d.n+d.lit/d.mirrors.length)/d.full]}
}
export {build as diagram,pitch as spacing}
