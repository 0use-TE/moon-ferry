import {hints} from './riddles.js'
import {clamp,approach,ease,mix} from './world.js'
import {direction,who,msg,distance,near} from './journey.js'
const {PI,sin,cos,abs,hypot,min,max}=Math
// The first stretch reads the names on the route. On the second, pair two different
// number lanterns. The final reach uses the boat's log to reconstruct the journey.
const sets=[
 [['听雨','河巷台',[1]],['水车','坊台集',[0]],['追萤','台巷河',[2]],['折月','信台集',[1]],['借东','风灯舟',[0]],['云中','巷潮信',[2]]],
 [['凑 8 文','356',[1,0]],['凑 11 文','742',[0,1]],['凑 7 文','452',[2,1]],['凑 9 文','457',[1,0]],['凑 12 文','375',[1,2]],['凑 10 文','829',[0,1]]],
 [['连字桥上，白与水拼出了','明泉鸣',[1]],['听雨巷里，最左的鼓叫','商角宫',[2]],['镜阵里，光要照亮每一面','镜旗鼓',[0]],['借东风里，烬负责的竹条是','竖斜横',[2]],['家书之后，第二幅星图是','鱼花鸢',[0]],['守渡的灯，化成了一条','龙鲤蛇',[1]]]
]
const charts=[
 [[4.869,3.496,5.748,4.272,2.908],[.01,.49,.083,.557,.396]],
 [[4.869,6.614,3.548,4.905,3.145,5.326,3.478],[0,.49,.46,.45,.36,.521,.327]],
 [[4.869,3.311,5.993,4.659,2.775,4.735,6.133,4.321,2.517],[.01,.474,.291,.496,.04,.553,.33,.574,.493]]
]
const signed=i=>i?1:-1
const columns=[-7.879,0,7.879]
export function voyage(w,{add,anchor,enter},save){
 let reach=clamp(save.reach||0,0,2),records=sets[reach]
 const depth=21.195,leave=57.27,length=depth*records.length+12.221,port=leave-length
 let chart=charts[reach],last=chart[0].length-1
 let d={reach,records,columns,length,leave,port,last,gates:records.map(([clue,marks,keys],j)=>({clue,marks,keys,lit:[],z:leave-(j+1)*depth})),
  guide:save.guide||0,x:save.x||0,move:save.move||0,vel:0,drift:0,dock:!!save.dock,done:[false,false],
  at:save.at?.slice()||[-1,-1],lit:save.lit?.map(l=>l.slice())||[[],[]],paths:[[],[]],slabs:[],
  hints:0,stopped:0,hint:hints(),tide:0,helm:0,paint:0,total:0,lastGate:0,
  lane:1,blocked:false,stroke:0,crew:[[.52,-2.691],[-.52,2.61]]}
 w.freeGem=false
 w.nextRoom=reach===2?{end:true}:{room:'voyage',reach:reach+1}

 for(let i=0;i<d.guide;i++)d.gates[i].lit=d.gates[i].keys.slice()
 if(save.pair&&d.gates[d.guide])d.gates[d.guide].lit=save.pair.slice()
 if(d.dock){d.guide=records.length;d.x=0;d.move=length}
 const vessel=add('ferry',d.x,1.592,leave-d.move,5.867,10.66,'vessel')
 vessel.radius=1.351;d.vessel=vessel
 const base=add('landing',0,1.712,port-8.955,15.636,5.361,'harbor')
 d.base=base
 let Y=base.y
 for(let n=0;n<=last;n++){
 Y+=chart[1][n]
 for(let i=0;i<2;i++){
 let x=signed(i)*chart[0][n],z=base.z-n*5.731
 let o=n?add('float'+i+'r'+n,x,Y,z,4.332,4.332,i?'ember':'lotus',!!d.lit[1-i][n-1]&&!!d.lit[i][n-1]):base
 if(n){o.rider=i;o.j=n;o.initial=x;d.slabs.push(o)}
 d.paths[i].push({x,y:Y,z,i,n,o})
 }
 }
 let wharf=add('beacons',0,Y+.391,base.z-5.731*(last+1),15.16,5.123,'harbor')
 d.end=wharf
 for(let i=0;i<2;i++)d.paths[i].push({x:signed(i)*3.641,z:wharf.z,y:wharf.y,i,n:last+1,o:wharf})
 function spawn(i){
 if(!d.dock||d.at[i]<0)return anchor(vessel,i,vessel.x+d.crew[i][0],vessel.z+d.crew[i][1])
 let q=d.paths[i][d.at[i]]
 return anchor(q.o,i,q.x,q.z)
 }
 enter(spawn(0),spawn(1))
 const gate=()=>d.gates[d.guide]
 const puzzle=()=>gate()?gate().keys.filter(j=>!gate().lit.includes(j)):[]
 const rower=()=>reach===1?(gate()?.lit.length||0)%2:(d.guide+reach)%2
 function record(){
 w.keep({reach,dock:d.dock,guide:d.guide,move:d.move,x:d.x,at:d.at.slice(),lit:d.lit,pair:gate()?.lit.slice()})
 }
 function walkBoat(k,dt){
 let a=w.solo?k[w.active]:k[0],b=w.solo?a:k[1],v=gate()
 d.hint.update(k,dt)
 d.stroke=max(0,d.stroke-dt)
 let dx=a.x,thrust=clamp(-b.z),stop=b.z>.33
 let target=dx*8.361,pace=stop?0:thrust*(reach===1?9.641:10.717)
 if(!v){
 target=clamp(-d.x*2.141,-6.843,6.843)
 pace=min(10.783,1.63+(d.length-d.move)*1.032)
 }
 d.vel=approach(d.vel,target,(abs(target)<.01?36:21)*dt)
 d.x=clamp(d.x+dt*d.vel,-8.643,8.643)
 if(abs(d.x)>=8.636)d.vel=0
 d.helm=mix(d.helm,d.vel/8.31,1-Math.exp(-dt*4.826))
 d.drift=approach(d.drift,pace,(stop?26:15.319)*dt)
 let cap=v?(d.guide+1)*depth-10.96:d.length
 d.move=min(cap,d.move+dt*d.drift)
 d.blocked=!!v&&d.move>=cap-.006
 if(d.blocked)d.drift=0
 d.stopped=d.blocked?d.stopped+dt:0
 d.lane=clamp(Math.round(d.x/columns[2])+1,0,2)
 let lane=d.lane,nearby=v&&cap-d.move<5.383,ready=abs(d.x-columns[lane])<1.887
 let i=rower(),cast=w.solo?k[w.active]:k[i]
 if(v&&nearby&&ready&&!d.stroke&&(cast.use||cast.fire)){
 d.stroke=.314
 let p=w.actors[i]
 if(puzzle().includes(lane)){
 v.lit.push(lane)
 w.act(i,.423)
 w.spark('link',p.x,p.y+1.23,i,{x:columns[lane],y:4.728,z:v.z,delay:.489},p.z)
 if(!puzzle().length){
 v.sol=lane;d.lastGate=w.t;d.guide++;d.hint.clear()
 w.spark('beacon',columns[lane],4.711,i,1,v.z)
 }else{w.say('点一盏了，再用另一盏凑齐总数。',1.502);w.emit({type:'pearl',i,n:71})}
 record()
 }else if(cast.fire){
 w.say(v.lit.includes(lane)?'这一盏已经亮了。':'不对，再试试旁边的灯。',1.49)
 w.emit({type:'whiff',i})
 }
 }
 if(d.stopped>8.841)d.hint.prompt()
 vessel.x=d.x;vessel.z=leave-d.move
 w.move(vessel,1.59+.099*sin(2.47*w.t))
 w.flow=d.move
 if(d.move>=d.length-.0001){
 d.dock=true;d.drift=d.vel=0;d.x=vessel.x=0;d.helm=0
 for(let p of w.actors){
 p.x=p.px=d.crew[p.i][0];p.z=p.pz=vessel.z+d.crew[p.i][1];p.y=p.py=vessel.y
 p.vx=p.vz=p.vy=0;p.floor=vessel;p.angle=PI;p.request=p.tap=0;p.cast=false
 w.checkpoint(p,vessel,p.x,p.z)
 }
 w.say('靠岸了！跳上木码头，给对岸开路。',2.349)
 record()
 }
 }
 function before(k,dt){
 if(!d.dock){walkBoat(k,dt);return}
 w.move(vessel,1.597+.057*sin(w.t*2.122))
 for(let i=0;i<2;i++)for(let m of d.paths[i]){
 let o=m.o,n=m.n
 if(n<1||n>last)continue
 if(reach&&n%2===0)m.x=o.x=o.initial+signed(i)*(.556+reach*.331)*sin(w.t*(.719+reach*.26)+n)
 if(reach===2&&n%2===1){
 m.y=o.base+.321*sin(w.t*1.433+n*2)
 w.move(o,m.y)
 }
 }
 }
 function drive(p,k,dt){
 if(d.dock)return false
 let [x,z]=d.crew[p.i]
 p.px=p.x;p.py=p.y;p.pz=p.z
 p.x=vessel.x+x;p.y=vessel.y;p.z=vessel.z+z
 p.spell=max(0,p.spell-dt);p.cast=!!p.spell
 p.surf=.346;p.bank=-d.helm*.342;p.angle=PI-.182*d.helm
 p.vx=p.vz=p.vy=0
 return true
 }
 function after(k,dt){
 if(!d.dock)return
 for(let i=0;i<2;i++){
 let p=w.actors[i],o=p.floor
 p.surf=0;p.bank=0
 if(!o||p.sleep)continue
 let n=o===base?0:o===wharf?last+1:o.j
 if(n==null||n<d.at[i])continue
 let m=d.paths[i][n]
 if(n>d.at[i]){
 d.at[i]=n;w.checkpoint(p,o,m.x,m.z)
 if(n>0&&n<=last)p.home.follow=true
 record()
 }
 if((p.request||k[i].use)&&!d.lit[i][n]&&distance(p,m)<(n===0||n>last?1.728:2.26)){
 w.act(i,.419);d.lit[i][n]=true
 if(n===last+1){
 d.done[i]=true;w.spark('beacon',m.x,m.y+1.88,i,1,m.z)
 }else if(n<last){
 let v=d.paths[1-i][n+1],target=v.o
 p.angle=Math.atan2(v.x-p.x,v.z-p.z)
 w.spark('link',p.x,p.y+1.154,i,{x:v.x,y:v.y+.188,z:v.z,delay:.41},p.z)
 if(d.lit[1-i][n]){
 w.materialize(target,i,.147);w.materialize(d.paths[i][n+1].o,1-i,.147)
 }
 }
 record()
 }
 if(n===last+1&&d.lit[i][n])d.done[i]=true
 }
 w.finishWhen(d.done.every(Boolean),dt,.46)
 }
 function guide(i,yaw=0){
 let p=w.actors[i],n=d.at[i]
 if(!d.dock){
 let v=gate(),pick=puzzle()
 if(!v)return msg('收帆，准备跳上码头')
 let lane=d.lane,nearby=(d.guide+1)*depth-d.move<16.313,ready=abs(d.x-columns[lane])<1.887
 let say=d.hint.on?'选「'+v.marks[pick[0]]+'」':ready?'对准了「'+v.marks[lane]+'」':'挪到灯正前方'
 let go=nearby&&ready&&(w.solo||rower()===i)?'　按 {skill} 点灯':''
 if(w.solo)return msg((nearby?'左右掌舵':'前进找灯')+'，'+say+go)
 if(!i)return msg('左右掌舵，'+say+go)
 if(nearby&&rower()===0)return msg('等烬点灯　按住前进可以续航')
 return msg(nearby?say+go:'按住前进扬帆，向后收帆减速')
 }
 let row=d.paths[i],sign=i?1:-1
 if(n<0){
 let q={x:clamp(p.x,-2.34,2.34),z:base.z,y:base.y}
 return msg('走到船头，长按 {jump} 跳上码头',q,'上岸')
 }
 let m=row[n]
 if(n===last+1||n<last&&!d.lit[i][n]){
 if(d.lit[i][n])return who(w,1-i,'等伙伴点亮另一盏')
 if(p.floor===m.o&&distance(p,m)<(n===0||n>last?1.728:2.26))return msg('按 {skill} '+(n===last+1?'点亮河闸':'铺出对岸下一步'))
 return msg('往'+direction(p,m,yaw)+'走，到自己的印记上',m,'印记')
 }
 if(n<last&&!d.lit[1-i][n])return who(w,1-i,'让搭档也为你开路',w.actors[1-i],'搭档')
 let q=row[n+1]
 if(!q.o.on)return msg('莲台正在展开')
 return msg('向'+direction(p,q,yaw)+'长按 {jump} 跳过去',q,n===last?'河闸':'落脚处')
 }
 function status(){
 let label=['灯谜渡','算珠渡','旧梦渡'][reach]
 return [label+'　'+(d.dock?'河闸　烬 '+max(0,d.at[0])+'　汐 '+max(0,d.at[1])+' / '+(last+1):'灯列 '+d.guide+' / '+records.length),(d.guide+(max(0,d.at[0])+max(0,d.at[1]))*.5)/(records.length+last+1)]
 }
 function board(){
 let g=gate()
 if(d.dock||!g)return ''
 let text=reach===0?'补全地名　'+g.clue+'＿':g.clue
 let words=[...g.marks].map((s,j)=>g.lit.includes(j)?'✓'+s:s)
 return text+'　<b>'+words.join('　')+'</b>　'+(w.solo?'到灯前按施法':rower()?'<i>汐来点灯</i>':'<em>烬来点灯</em>')
 }
 return {d,before,after,drive,guide,status,gate,puzzle,rower,board,shared:()=>!d.dock,
  camera:{radius:9.59,pitch:.522,ahead:1.423,fov:54.201},keys:i=>d.dock?['移动','跳跃','开路']:[w.solo?'航行':i?'扬帆':'掌舵','', '点灯']}
}
