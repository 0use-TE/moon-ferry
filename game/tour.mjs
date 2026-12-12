import {roomStage} from './adventure.js'
import {Realm,still,stepTime,clamp} from './world.js'
import {journey,acts,newRun} from './route.js'
import {distance,near} from './journey.js'
const {sin,cos,PI,min,max,abs,round,sign,hypot}=Math
export const N=1,S=2,L=4,R=8,J=16,F=32
const cmd=(x,z)=>{let n=round(Math.atan2(x,-z)/(PI/4));return [N,N|R,R,S|R,S,S|L,L,N|L][(n+8)%8]}
const xy=(x,z)=>({x,z})
function reach(p,q,t=.391){
 let dx=q.x-p.x,dz=q.z-p.z,s=hypot(p.vx,p.vz),d=hypot(dx,dz)
 let brake=s*s*.5/(p.floor?42:24)
 if(d<=t+brake)return 0
 return cmd(dx,dz)
}
const adj=(p,q)=>({x:q.x-p.x,z:q.z-p.z})
function leap(p,o,dt=.24,when=3.97){
 let k=reach(p,o,dt)
 if(!p.floor)return k|J
 if(p.floor===o||p.floor.id===o.id)return k
 if(distance(p,o)<when&&hypot(p.vx,p.vz)>2.25)return k|J
 return k
}
function market(t,w,p,i,ai){
 const place=w.place,{d,goal,ready}=place,side=i?1:-1,o=goal(i),s=d.state[i]
 if(!o||d.hand>0||s===2)return 0
 let lane=side*6.364,dz=o.z-p.z,gap=abs(dz)
 if(d.phase===1){
 if(p.floor===o)return 0
 if(abs(p.x-lane)>1.31&&p.z>o.z+.888)return reach(p,xy(lane,p.z),.169)
 if(p.z>o.z+.888)return reach(p,xy(lane,o.z),.236)
 return reach(p,xy(side*1.36,o.z))
 }
 if(ready(p,o)){
 if(ai.gems&&!w.picked&&o===d.stalls[0][1]){
 let g=xy(w.gem[0],w.gem[2])
 if(distance(p,g)<.52)return J
 return reach(p,g,.169)
 }
 return F
 }
 if(o.type==='stall'&&abs(dz)<1.16){
 let k=reach(p,o,.441)
 return k|(distance(p,o)<4.113?J:0)
 }
 if(gap<1.16)return reach(p,o,.46)
 if(abs(p.x-lane)>1.31)return reach(p,xy(lane,p.z),.169)
 return reach(p,xy(lane,o.z),.26)
}
function drums(t,w,p,i,ai){
 let d=w.place.d
 if(w.solo&&i!==w.active)return 0
 if(!d.playing)return d.complete||d.ready[i]?0:F
 if(d.hit[i])return 0
 let x=d.dot[i].x-p.x,m=abs(x)>.407?(x>0?R:L):0
 return m|(d.hop[i]?d.timer>d.length-.329?J:0:d.timer>d.length-.44?F:0)
}
function mill(t,w,p,i,ai){
 let d=w.place.d
 if(d.phase===d.baskets.length)return 0
 if(d.cogs.on){
 let q=w.place.gear.want(i)
 if(!q||d.cogs.done)return 0
 if(distance(p,q)<.786&&!d.cogs.wait[i]&&!(ai.prior[i]&F))return F
 return reach(p,q,.308)
 }
 if(i===d.rider){
 if(!d.started)return p.floor===d.basket?reach(p,d.basket):leap(p,d.basket,.177,4.101)
 if(d.f<.443)return reach(p,d.basket,.317)
 if(!d.hit)return reach(p,d.basket,.238)|J
 if(d.f<.927)return reach(p,d.basket,.33)
 let goal={x:d.basket.x,z:d.exit.z,y:d.exit.y,id:d.exit.id}
 if(p.floor===d.exit)return 0
 return leap(p,goal,.266,4.097)
 }
 if(d.unlocked||!d.started&&d.ready)return 0
 let mark=d.started?d.brake:d.lever
 if(ai.gems&&!w.picked&&d.control.row===1&&mark.i===1){
 let q=xy(w.gem[0],w.gem[2])
 if(distance(p,q)<.56)return J
 return reach(p,q,.175)
 }
 if(near(p,mark,1.41))return F
 return reach(p,mark)
}
function stream(t,w,p,i,ai){
 if(w.solo&&i!==w.active)return 0

 let d=w.place.d,r=d.ride[i],o=d.target[0][i]
 if(d.finish)return 0
 if(!d.launched)return F
 let x=o.u-r.x-r.u*.063,stage=(d.next-d.flow)/d.goal
 return (abs(x)>.292?(x>0?R:L):0)|(o.mode==='s'&&stage<.641?F:0)|(o.mode==='j'&&stage<.387?J:0)
}
function mirrors(t,w,p,i,ai){
 let {d,nearest}=w.place,m=nearest(i,true)
 if(d.solved||!m)return 0
 let k=reach(p,m,.648)
 if(distance(p,m)<1.056&&!d.wait[i]&&!(ai.prior[i]&(F|J)))return m.displaced?J:F
 return k
}
function wind(t,w,p,i,ai){
 let {d,airGate}=w.place,n=d.at[i],from=d.rows[i][n],goal=d.rows[i][n+1],gate=d.jets[i][n]

 if(!goal)return 0
 if(ai.gems&&i===1&&n===4&&!w.picked){
 if(distance(p,from)<.4)return J
 return reach(p,from,.123)
 }
 if(p.floor&&from.high&&!d.lit[i][n])return F
 if(!airGate(i,n)||from.high&&!d.lit[i][n])return 0
 let target=gate&&!d.raised[i]?gate:goal
 let k=reach(p,target,.108)
 if(p.floor){
 let u=distance(p,from)
 let press=u>.481&&hypot(p.vx,p.vz)>3
 return k|(press?J:0)
 }
 if(distance(p,goal)<1.61)return reach(p,goal,.472)
 return k|J
}
function cloud(t,w,p,i,ai){
 let d=w.place.d,r=d.wings[i],o=d.routes[0][i]
 if(w.solo&&i!==w.active||d.finish)return 0

 if(!d.flying)return F
 let dx=o.u-r.x-.106*r.u,dy=o.v-r.y-.108*r.v,near=hypot(dx,dy)<2.259
 let command=near?J:(abs(dx)>.361?(dx<0?L:R):0)|(abs(dy)>.372?(dy<0?S:N):0)
 return command|(o.type==='P'&&d.hand===i&&d.next-d.flow<d.goal*.939?F:0)
}
function guardian(t,w,p,i,ai){
 let {d,eta}=w.place,q=d.beads[i],r=d.spirits[i]
 if(d.memory.on){
 let a=d.memory
 if(a.wait||a.pick[i])return 0
 let glyph=a.pick[1-i]?.glyph||a.tiles[0].find(o=>!a.matched.includes(o.glyph))?.glyph
 if(!glyph)return 0
 let tile=a.tiles[i].find(o=>o.glyph===glyph)
 if(distance(p,tile)<1.15&&!(ai.prior[i]&F))return F
 return reach(p,tile,.495)
 }
 if(d.ending||d.lit||r.caught||w.solo&&w.active!==i)return 0
 if(!d.started)return F
 let k=reach(p,q,.342),u=distance(p,q)
 if(d.offering||d.guard===i)return k|(u<1.44?F:0)
 let leap=eta(i)<.317||!r.air&&(r.wet||d.high)&&u<1.574&&d.clock>d.period-.294
 if(!p.floor||leap&&!(ai.prior[i]&J))k|=J
 return k
}
function words(t,w,p,i,ai){
 let {d,answer}=w.place,goal=d.rows[d.n][i],v=goal.o
 if(p.floor!==v){
 if(!v.on)return 0
 return leap(p,{x:p.x,z:v.z,id:v.id},.24,4.861)
 }
 if(d.n===d.words.length||d.choice[i]===answer(i))return 0
 let m=goal.marks[answer(i)]
 if(distance(m,p)<.842&&!d.move&&!d.err&&!(ai.prior[i]&F))return F
 return reach(p,m,.381)
}
function voyage(t,w,p,i,ai){
 if(w.solo&&w.active!==i)return 0
 let {d,steer,ahead}=w.place,q=ahead()
 let dx=steer()-d.x-d.u*.174
 return (abs(dx)>1.18?(dx>0?R:L):0)|F|(q?.kind==='log'&&q.s-d.s<d.speed*.466?J:0)
}
function swing(t,w,p,i,ai){
 let {d,get,ready}=w.place,j=d.n
 if(j>=d.N||d.at[i]>j)return 0
 let {r,o,pads}=get(j,i),q=d.tether[i]
 if(q){
 if(q.released)return 0
 return N|(q.window&&r.theta>.549?J:0)
 }
 if(!d.raised[i]){
 if(distance(p,r.answer)<.945&&!(ai.prior[i]&F))return F
 return reach(p,r.answer,.368)
 }
 if(!ready())return 0
 if(abs(p.x-r.x)>.53||abs(p.z-r.launch.z)>.852)return reach(p,r.launch,.21)
 return J
}
function lily(t,w,p,i,ai){
 let {d,jumpGoal}=w.place,j=d.at[i],{rules,pos,cells,o}=d.pool
 if(!d.won){
 if(d.pause)return 0
 let a=rules.plan(pos).ways.filter(v=>v.i===i).sort((u,v)=>distance(cells[u.from],p)-distance(cells[v.from],p))[0]
 if(!a)return 0
 let m=cells[a.from]
 if(p.floor===o&&distance(p,m)<.792&&!d.heat[i]&&!(ai.prior[i]&F))return F
 return reach(p,m,.382)
 }
 let q=jumpGoal(i)
 if(!q)return 0
 if(j===0&&p.floor===o){
 let mark={x:q.x,z:o.z-5.401}
 if(abs(p.x-q.x)>1.071||p.z-mark.z>.319)return reach(p,mark,.169)
 return N|J
 }
 if(j>0&&p.floor){
 if(p.z>p.floor.z-.897)return reach(p,xy(p.floor.x,p.floor.z-1.393),.184)
 return N|J
 }
 if(distance(p,q)<1.159)return reach(p,q,.332)
 return N|J
}
function loom(t,w,p,i,ai){
 let {d,row,path,next,options,arc}=w.place
 if(!d.won){
 if(d.fit)return 0
 let a=options()
 if(a.pick[i]!==d.cart[i])return reach(p,xy(row()[i].pads[a.pick[i]].x,p.z),.214)
 return a.up[i]!==d.up[i]&&!d.wait[i]&&!(ai.prior[i]&F)?F:0
 }
 let q=next(i)
 if(!q||!q.o.on)return 0
 if(!arc())return leap(p,q,.235,4.855)
 if(!q.o.seq)return leap(p,q,.26,4.409)
 let u=d.at[i],o=!u?row()[i].o:path(i)[u-1]
 if(p.floor&&u===0&&abs(q.x-p.x)>1.58)return reach(p,xy(q.x,o.z-.41),.202)
 return leap(p,q,.164,4.439)
}
function prism(t,w,p,i,ai){
 let {d,plan}=w.place,s=d.travel[i]
 if(d.done)return 0
 if(s){
 if(s.to)return 0
 // Exercise both the early dash and a charged jump in each of the four rooms.
 return J|(d.count%4===1&&s.time>.164?F:0)
 }
 let a=plan()?.[0]
 if(a?.i!==i||d.travel.some(q=>q&&!q.to)||ai.prior[i]&J)return 0
 return [N,R,S,L][a.v]|J
}
function dragon(t,w,p,i,ai){
 if(w.solo&&i!==w.active)return 0
 let {aim,target,d}=w.place,q=target()
 if(!q)return F
 return reach(p,aim(i),.42)|(q.high&&d.close&&p.floor?J:0)
}
function deep(t,w,p,i,ai){
 if(w.solo&&w.active!==i||w.place.d.lit[i])return 0
 let {target,seek,d}=w.place,q=seek(i),y=q.y-p.y-.973-p.vy*.152,x=q.x-p.x-p.vx*.101
 let up=abs(y)>.682?(y>0?N:S):0
 let ring=target(i)
 let cast=d.ready[i]||d.medusas.some(o=>!o.away&&o.x>p.x&&o.x-p.x<3.78)
 return up|(x>.273?R:0)|(cast?F:0)
}
function festival(t,w,p,i,ai){
 let {d,goal}=w.place
 if(w.solo&&i!==w.active||d.toss||d.won)return 0
 let q=goal(),v=d.ball
 let x=q.x-v.x-v.vx*.281,z=q.z-v.z-v.vz*.281
 let dx=abs(x)>.644?(x>0?R:L):0,dz=abs(z)>.644?(z>0?S:N):0
 if(!dx&&!dz){
 if(abs(z)>abs(x))dz=z>0?S:N
 else dx=x>0?R:L
 }
 let jump=d.bumps.some(o=>hypot(v.x-o.x,v.z-o.z)<2.883)&&v.hop<=0&&!(ai.prior[i]&J)
 return (w.solo?dx|dz:i?dz:dx)|(jump?J:0)
}
function roofs(t,w,p,i,ai){
 let {d}=w.place,j=d.at[i],o=d.lanes[i][j],s=d.flight[i]
 if(!o.arc||o.gong&&d.gates[i][j]&&!d.gates[1-i][j])return 0
 if(o.gong&&!d.gates[i][j])return F
 if(s?.door){
 let dx=s.door.dx-s.offset-s.du*.166
 return abs(dx)>.27?(dx>0?R:L):0
 }
 return J
}
function tower(t,w,p,i,ai){
 let {d,current,goal}=w.place,o=current(i),q=goal(i)
 if(d.end[i]||d.rebound[i])return 0
 if(o.type==='bell')return F
 if(o.type==='windup'&&!d.plates[i])return F
 if(o.type==='windup'&&!q.on)return 0
 if(o.type==='spring')return J
 if(o.type==='fold'||o.type==='windup')return reach(p,q)
 if((o.type==='line'||o.type==='race')&&p.z>o.z-o.d*.5+1.821)return N|F
 return leap(p,q,.22,5.031)|(o.type==='gear'||q.type==='runner'?F:0)
}
function glacier(t,w,p,i,ai){
 if(w.solo&&w.active!==i)return 0
 let {d,ahead}=w.place,r=d.race[i],q=ahead(i)
 if(r.finish)return 0
 let dx=0
 if(q&&q.s-r.s<31){
 if(q.type==='frost'||q.type==='powder')dx=(q.x<0?4:-4)-r.x
 else if(q.type==='speed'||q.type==='ramp')dx=q.x-r.x
 else dx=-r.x
 }
 let jump=q?.type==='log'&&q.s-r.s<r.speed*.423
 let u=dx-r.rate*.166
 return N|(abs(u)>1.271?(u>0?R:L):0)|(jump?J:0)|(r.charge>=.98||r.vy>9?F:0)
}
function kite(t,w,p,i,ai){
 if(w.solo&&w.active!==i)return 0
 let {d,guidepost}=w.place,q=guidepost(i),r=d.pilots[i]
 if(d.phase===1){
 let dx=(q?.dx||0)+(i?1:-1)*3.21-r.x-.14*r.u
 return (abs(dx)>.441?(dx>0?R:L):0)|F
 }
 if(d.line[i]||d.post[i])return 0
 let near=q.z-p.z> -2.744
 let x=q.x-p.x-r.u*.124
 return (near||d.phase===2?F:0)|(q.z-p.z<-.412?N:0)|(abs(x)>1.606&&q.z-p.z> -4.874?(x>0?R:L):0)
}
function whale(t,w,p,i,ai){
 if(w.solo&&w.active!==i)return 0
 let {d,target}=w.place,q=target(i),dx=q.x-p.x-p.vx*.082
 if(d.mail[i]||d.released[i])return 0
 return (abs(dx)>.541?(dx>0?R:L):0)|(abs(dx)<1.516?F|(q.high?J:0):0)
}
const policies={whale,kite,glacier,tower,roofs,festival,deep,dragon,prism,loom,lily,swing,voyage,words,3:market,4:drums,5:mill,6:stream,7:mirrors,8:wind,9:cloud,10:guardian}
function one(p,i,t,w,ai){
 if(p.sleep)return 0
 return policies[w.room||w.stage](t,w,p,i,ai)
}
const input=(m,old)=>({x:+!!(m&R)-!!(m&L),z:+!!(m&S)-!!(m&N),jump:!!(m&J),press:!!(m&J)&&!(old&J),use:!!(m&F),fire:!!(m&F)&&!(old&F)})
export function testStop(id,solo=false,options={}){
 let ai={gems:options.gems!==false,state:[{},{}],switchIn:0,prior:[0,0],focus:-1},w=new Realm(roomStage[id]??id,newRun(),e=>{if(options.events)options.events.push([w.t,e])},{solo,resume:options.resume||(typeof id==='string'?{room:id}:null)})
 for(let j=0;j<(options.warmup||0);j++)w.step([input(0,0),input(0,0)])
 let log=[],last='',active=0,idle=0,hits=0,changes=0
 let frame=0
 for(;frame<60*(options.max||500)&&!w.solved;frame++){
 let t=w.t,[a,b]=w.actors
 let choice=w.actors.map((p,i)=>one(p,i,t,w,ai))
 if(options.controller)choice=options.controller(w,t,choice)
 let swap=false
 if(solo){
 let other=1-w.active
 if(!ai.switchIn&&(ai.focus===other||ai.focus<0&&!choice[w.active]&&choice[other]&&w.actors[w.active].floor)){
 w.active=other;swap=true;ai.prior=[0,0];ai.switchIn=12
 }
 choice[1-w.active]=0
 if(ai.switchIn>0){choice[w.active]=0;ai.switchIn--}
 }
 let k=choice.map((m,i)=>input(m,ai.prior[i]))
 if(choice[0]||choice[1])active++
 if(k.some(c=>c.fire||c.press))hits++
 let word=choice[0]+choice[1]*64+(swap?4096:0)
 if(!log.length||log.at(-1)[0]!==word){log.push([word,1]);changes++}
 else log.at(-1)[1]++
 w.step(k)
 for(let c of k)c.press=c.fire=false
 w.step(k)
 ai.prior=choice
 if(options.trace){
 let where=w.actors.map(p=>p.floor?.id||'-').join('/')+' '+w.active+' '+w.place?.status?.()?.[0]
 if(where!==last||frame%180===0){
 console.log(t.toFixed(2),where,choice.join(' '),w.actors.map(p=>[p.x,p.y,p.z].map(a=>a.toFixed(2)).join(',')).join(' '),w.stats.falls)
 last=where
 }
 }
 }
 if(!options.quiet)console.log(id,acts[id]||id,solo?'solo':'dual',w.solved?'PASS':'FAIL',w.t.toFixed(2)+'s',w.stats.falls+' falls',w.picked?'moon':'—',hits+' special',changes+' keys',Math.round(active*100/frame)+'% input',JSON.stringify(w.stats.scores))
 return {w,log,ai}
}
if(globalThis.process&&process.argv[1]?.includes('tour.mjs')){
 let args=process.argv.slice(2),ok=true
 let stages=args.map(v=>isNaN(+v)?v:+v).filter(i=>!!policies[i])
 for(let solo of args.includes('solo')?[true]:args.includes('dual')?[false]:[false,true]){
 let time=0
 for(let id of stages.length?stages:Object.keys(policies).map(v=>isNaN(+v)?v:+v)){
 let {w,log}=testStop(id,solo,{trace:args.includes('trace'),max:+process.env.LIMIT||370,gems:!args.includes('fast')})
 if(!w.solved)ok=false
 time+=w.t
 if(args.includes('write'))(await import('node:fs')).writeFileSync('road'+id+(solo?'s':'d')+'.json',JSON.stringify(log))
 }
 console.log('total',time.toFixed(2)+' seconds')
 }
 if(!ok)process.exitCode=1
}
