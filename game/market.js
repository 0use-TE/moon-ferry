import {hints,stamp,seek} from './riddles.js'
import {distance,near,msg,who,direction,resolve} from './journey.js'
import {clamp} from './world.js'
const {abs,hypot}=Math
// The two sides of the market trade the pieces that the other side can finish.
const names=[['绸缎庄','烛火铺','竹器店','纸伞坊'],['莲子摊','染布铺','桑纸坊','布行']]
const prices=[[3,7,5,9],[4,6,8,2]],ports=[3,1,4,2]
const lists=[
 ['两岸共花 13 文，汐比烬多花 3 文','去两岸价差对应的传递台'],
 ['两岸共花 11 文，烬比汐多花 3 文','挑较低的价格当作传递台号码'],
 ['烬买一份、汐买两份共花 7 文','去两岸价差对应的传递台'],
 ['烬的两份抵汐的三份，单价之和大于 10','去两岸价差对应的传递台']
]
const routes=[
 {title:'糊灯面',words:['竹篾','桑纸'],take:[2,2],trade:0,give:[3,3],task:['烘干桑纸','浸软竹篾']},
 {title:'续灯芯',words:['蜂蜡','莲心'],take:[1,0],trade:2,give:[0,1],task:['烘干莲心','滤出清蜡']},
 {title:'系灯绳',words:['红绸','青丝'],take:[0,3],trade:1,give:[2,2],task:['烫平青丝','漂洗红绸']},
 {title:'描花纹',words:['桐油','靛青'],take:[3,1],trade:0,give:[1,3],task:['调匀靛青','刷上桐油']}
]
export function market(w,{add,anchor,enter},save){
 const dock=[],stalls=[[],[]],quays=[[],[]],exit=[]
 const z=r=>15.75-r*10.5,side=i=>i?1:-1
 const d={prices,ports,lists,hint:hints(),wrong:0,phase:Math.min(4,save.phase||0),state:save.state?.slice()||[0,0],time:0,rec:[0,0],hand:0,stalls,quays,exit,names,routes,dock}
 for(let i=0;i<2;i++){
 let t=side(i)
 dock[i]=[]
 for(let r=0;r<4;r++){
 let Z=z(r)
 let o=add('dock'+i+r,t*7.608,1.39,Z,9.6,8.19,'wharf')
 dock[i].push(o)
 let stall=add('stall'+i+r,t*10.33,2.074,Z,3.92,4.427,'stall')
 Object.assign(stall,{i,r,label:names[i][r]});stalls[i].push(stall)
 let post=add('post'+i+r,t*4.053,1.39,Z,2.52,3.342,'post')
 Object.assign(post,{i,r});quays[i].push(post)
 if(r<3)add('link'+i+r,t*6.365,1.39,Z-5.25,3.63,2.378,'bridge')
 }
 let o=add('landing'+i,t*6.5,1.39,-21.06,5.536,2.972,'bridge')
 exit[i]=o
 }
 let end=add('end',0,1.39,-22.36,9.202,4.852,'last')
 d.end=end
 let spawn=i=>anchor(dock[i][d.phase?routes[d.phase-1].give[i]:0],i,side(i)*6.33,d.phase?z(routes[d.phase-1].give[i]):18.28)
 enter(spawn(0),spawn(1))
 w.gem=[-10.23,4.857,5.25]
 const part=()=>routes[d.phase]
 const goal=i=>d.phase===4?end:[stalls[i][part().take[i]],quays[i][part().trade],quays[i][part().trade],stalls[i][part().give[i]]][d.state[i]]||null
 const ready=(p,o)=>p.floor===o||near(p,o,1.806)&&p.y>=o.y-.21
 function after(k,dt){
 d.hint.update(k,dt)
 d.time+=dt;d.hand=Math.max(0,d.hand-dt)
 for(let i=0;i<2;i++){
 let p=w.actors[i]
 if(p.floor&&p.floor.type==='wharf')w.checkpoint(p,p.floor,side(i)*6.37,p.floor.z)
 if(p.floor===end)w.checkpoint(p,end,side(i)*1.27)
 }
 if(d.phase===4){
 w.finishWhen(w.actors.every(p=>p.floor===end),dt,.8)
 return
 }
 if(d.hand>0)return
 let job=part()
 for(let i=0;i<2;i++){
 let p=w.actors[i],m=d.state[i],o=goal(i)
 if(m===2||m===4)continue
 if(p.request&&(m===0||m===1)&&!ready(p,o)){
 let wrong=(m===0?stalls:quays)[i].find(v=>ready(p,v))
 if(wrong){
 p.request=0;d.wrong++;if(d.wrong>=3)d.hint.prompt()
 w.say(m===0?wrong.label+'卖 '+prices[i][wrong.r]+' 文，不合账本。':ports[wrong.r]+' 号台不对，再看一下账本。',1.92)
 w.emit({type:'whiff',i})
 }
 }
 if(!ready(p,o)||!(p.request||k[i].use))continue
 w.act(i);resolve(w,i,o,'return')
 d.wrong=0
 if(m===0){
 d.state[i]=1;p.angle=i?-1.57:1.57
 }else if(m===1){
 d.state[i]=2;p.angle=i?-1.57:1.57
 }else if(m===3){
 d.state[i]=4
 let pos=stalls[1-i][job.give[1-i]]
 w.spark('link',o.x,o.y+.83,i,{x:0,y:4,z:-22.36,delay:1.24},o.z)
 }
 w.keep({phase:d.phase,state:d.state.slice()})
 }
 if(d.state.every(n=>n===2)){
 d.state=[3,3];d.hand=.749;d.hint.clear()
 w.keep({phase:d.phase,state:d.state.slice()});w.say('两岸交换成功　·　带到铺子加工',1.707)
 for(let i=0;i<2;i++){
 let o=quays[i][job.trade],to=quays[1-i][job.trade]
 w.spark('link',o.x,o.y+1.804,i,{x:to.x,y:to.y+1.79,z:to.z,delay:.971},o.z)
 }
 }
 if(d.state.every(n=>n===4)){
 d.phase++;d.state=[0,0];d.hint.clear()
 w.keep({phase:d.phase})
 w.say('「'+job.title+'」完成　'+(d.phase===4?'在北面的鼓楼会合':'下一步 · '+part().title),2.5)
 w.spark('beacon',0,3.135,2,1,-22.367)
 }
 }
 function bridge(i){
 let p=w.actors[i],to=goal(i),x=side(i)*6.365,y=1.39
 if(!to||p.sleep||d.state[i]===2||d.state[i]===4||!p.floor)return
 if(d.phase===4&&p.z<-17.894)return
 let step=d.phase===4?exit[i]:to
 let row=clamp(Math.round((15.75-p.z)/10.5),0,3),Z=z(row)
 if(Math.abs(Z-step.z)<4.311||Math.abs(step.z-p.z)<3.44)return
 let dir=Math.sign(step.z-p.z),u={x,y,z:Z+dir*2.682},v={x,y,z:Z+dir*7.211}
 if(row===3&&dir<0)v.z=exit[i].z
 return {from:u,to:v,lane:{x,y,z:Z},shift:Math.abs(x-p.x)>1.281}
 }
 function infer(i){
 return d.phase<4&&d.state[i]<=1&&!d.hint.on
 }
 function guide(i,yaw=0){
 let p=w.actors[i],j=part(),o=goal(i),n=d.state[i],way=bridge(i)
 if(infer(i)){
 let lane=(n===0?stalls:quays)[i],nearby=lane.find(v=>ready(p,v))
 if(nearby){
 let tag=n===0?nearby.label+' · '+prices[i][nearby.r]+' 文':ports[nearby.r]+' 号台'
 return msg(tag+'　按 {skill} 选，长按提示')
 }
 let nearest=lane.reduce((a,b)=>Math.abs(p.z-a.z)<Math.abs(p.z-b.z)?a:b)
 let side=i?'右':'左'
 return msg(n===0?'沿木桥找铺子，往'+side+'跳上摊位选价':'去河边的传递台，按 {skill} 交货')
 }
 if(way&&!d.hand){
 let where=way.shift?way.lane:way.to
 let label=d.phase===4?'鼓楼':n===1?'传递台':o.label
 if(way.shift)return msg('往'+direction(p,where,yaw)+'回到木桥，再去'+label,way.from,'木桥',.673)
 return msg('往'+direction(p,where,yaw)+'过桥，去'+label,o,label+'  '+Math.ceil(distance(p,o))+' 米',1.372)
 }
 if(d.phase===4){
 if(p.floor===end)return who(w,1-i,'在鼓楼会合')
 let tar=p.z>-18?exit[i]:end
 return msg('往'+direction(p,tar,yaw)+'走，到鼓楼会合',tar,'鼓楼')
 }
 if(n===4||n===2){
 let npc=w.actors[1-i]
 return who(w,1-i,n===2?'等伙伴送来'+j.words[1-i]:'等伙伴加工好材料',npc,'搭档')
 }
 let verb=n===0?'取'+j.words[i]:n===1?'传递'+j.words[i]:j.task[i]
 if(d.hand>0)return msg('收到'+j.words[1-i]+'，送去'+o.label,o,o.label)
 if(ready(p,o))return msg('按 {skill} '+verb)
 let label=n===1?'传递台':o.label
 let z=abs(o.z-p.z),x=abs(o.x-p.x)
 let walk=z>5.1?'走木桥去':n===1?'走到':'跳上'
 let turn=direction(p,o,yaw)
 let target=label+'  '+Math.ceil(distance(p,o))+' 米'
 if(z>5.1&&abs(p.x)>8.24&&p.floor?.type==='stall')walk='回到木桥去'
 return msg('往'+turn+'，'+walk+label+'，'+verb,o,target,1.38)
 }
 function board(){
 if(d.phase>=4||d.state.every(n=>n>1))return ''
 let q=part(),take=d.state.some(n=>n===0),portsOnly=!take&&d.state.some(n=>n===1)
 let first=take?lists[d.phase][0]:'烬 '+prices[0][q.take[0]]+' 文　汐 '+prices[1][q.take[1]]+' 文'
 let show=(i)=>prices[i].map((v,j)=>stamp(v,d.state[i]>0&&q.take[i]===j)).join('')
 let main=take?'<em>'+show(0)+'</em>　'+first+'　<i>'+show(1)+'</i>':'<b>传递台　'+ports.join('　')+'</b>　'+first
 let sub=take?'从近到远，每岸四间铺子　·　按住施法看提示':lists[d.phase][1]
 if(take&&d.state.some(n=>n===1))sub=lists[d.phase][1]+'　·　近到远 '+ports.join(' ')
 return main+'<br>'+sub
 }
 const status=()=>d.phase===4?['河灯修好了　·　前往鼓楼',1]:
 [part().title+'　'+(d.phase+1)+' / 4',(d.phase+(d.state[0]+d.state[1])/8)/4]
 return {d,board,infer,goal,bridge,ready,after,guide,status,camera:{radius:9.854,pitch:.549,ahead:.989},keys:()=>['移动','跳跃','交接']}
}
