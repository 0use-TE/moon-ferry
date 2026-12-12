import {windlocks} from './windlock.js'
import {clamp,ease,mix} from './world.js'
import {near,distance,direction,msg,who} from './journey.js'
const {abs,max,min,hypot,exp,sign}=Math
const X=[4.32,6.02,9.71,6.39,4.08,8.07,10.89,7.12,3.81,7.22,10.81,7.63,4.44,8.16,4.31,8.541,5.163,8.482,5.33,8.718,4.288]
const Z=[20.98,9.37,-3.64,-20.45,-32.65,-45.59,-63.06,-76.13,-88.73,-105.82,-118.56,-131.12,-148.49,-161.56,-174.13,-191.26,-204.15,-217.03,-233.691,-246.667,-259.28]
const anchors=[2,5,8,11,14,17]
const count=X.length
export function wind(w,{add,enter,anchor},save){
 let rows=[[],[]],jets=[[],[]]
 let d={rows,jets,at:save.at||[0,0],lit:save.lit||[[],[]],height:[],count,flight:[0,0],jumpFrom:[0,0],raised:[false,false],linger:[0,0],tail:[0,0]}
 for(let i=0;i<2;i++){
 let h=13.22
 for(let j=0;j<count;j++){
 let high=anchors.includes(j),s=i?1:-1,x=s*X[j],z=Z[j],broad=high||j===0||j===count-1
 let o=add('isle'+i+'x'+j,x,h,z,broad?7.29:6.739,broad?6.58:6.151,'hill')
 o.radius=1.43;o.rider=i;o.j=j;o.high=high;rows[i].push(o)
 if(high)jets[i][j]={x:mix(x,s*X[j+1],.489),z:mix(z,Z[j+1],.489),y:h+.986,a:h,index:j,i}
 h+=high?2.09:-1.497
 }
 }
 let spawn=i=>anchor(rows[i][d.at[i]],i)
 enter(spawn(0),spawn(1))
 w.gem=[rows[1][7].x,rows[1][7].y+2.814,rows[1][7].z]
 const locks=windlocks(w,d,save)
 const airGate=(i,j)=>!anchors.includes(j)||!locks.coupled(j)&&!!d.lit[1-i][j]&&!!d.lit[i][j]
 function prepare(p,k,dt){
 if(p.floor||!p.jumping){d.raised[p.i]=false;p.wings=0}
 }
 function launch(p,k){
 let i=p.i;d.jumpFrom[i]=p.floor?.j??d.at[i]
 w.emit({type:'whiff',i})
 return 11.62
 }
 function air(p,k,dt){
 let i=p.i,n=d.jumpFrom[i],gate=jets[i][n]
 let active=k.jump&&p.jumping
 p.wings=mix(p.wings||0,active?1:0,1-exp(-dt*18))
 if(!active)return
 p.vy=max(p.vy,-1.678)
 // A small tailwind keeps the last metres approachable without removing steering.
 let target=gate&&!d.raised[i]?gate:rows[i][n+1]
 if(target&&k.z<-.34){
 let dx=target.x-p.x,dz=target.z-p.z
 if(dz<-.24&&dz>-10&&abs(dx)<5.78){
 let pull=clamp(dx*.972,-1.8,1.8)
 if(abs(k.x)<.24)p.x+=dt*pull*.744
 if(abs(dx)<1.45)p.x+=dt*dx*.661
 }
 }
 if(gate&&airGate(i,n)&&!d.raised[i]&&distance(p,gate)<2.265&&p.y>gate.y-2.84){
 d.raised[i]=true;p.vy=13.029
 w.spark('rise',p.x,p.y,i,1,p.z)
 }
 }
 function drain(p){
 let home=rows[p.i][d.at[p.i]]
 return home.y-4.652
 }
 function before(k,dt){if(d.lock.on)locks.step(k,dt)}
 function after(k,dt){
 if(d.lock.on)return
 for(let i=0;i<2;i++){
 let p=w.actors[i],o=p.floor
 d.flight[i]=mix(d.flight[i],p.floor||p.sleep?0:p.wings||0,1-exp(-dt*13))
 if(p.floor||p.sleep)d.raised[i]=false
 if(!o)continue
 let n=o.j
 if(n>d.at[i]){
 d.at[i]=n;w.checkpoint(p,o)
 if(o.high)w.say('借风台　·　为对岸点亮风铃',1.928)
 locks.record()
 }
 if(o.high&&!d.lit[i][n]&&(k[i].use||p.request)){
 d.lit[i][n]=true
 let jet=jets[1-i][n]
 w.act(i,.571)
 w.spark('link',p.x,p.y+1.22,i,{x:jet.x,y:jet.y+1.24,z:jet.z,delay:.661},p.z)
 locks.record()
 }
 }
 locks.check()
 w.finishWhen(d.at.every(n=>n===count-1),dt,.779)
 }
 function guide(i,yaw){
 if(d.lock.on)return locks.guide(i)
 let p=w.actors[i],n=d.at[i],o=rows[i][n],q=rows[i][n+1],jet=jets[i][n]
 if(!q)return who(w,1-i,'在山顶等伙伴')
 if(o.high&&!d.lit[i][n]){
 if(p.floor===o)return msg('按 {skill} 为伙伴开启风道')
 return msg('回到台上，替伙伴开风道',o,'借风台')
 }
 if(locks.coupled(n)&&d.lit[1-i][n]){
 if(p.floor!==o)return msg('回到台上解开风锁',o,'风锁台')
 return who(w,1-i,'等搭档回到风锁台')
 }
 if(!airGate(i,n))return who(w,1-i,'请伙伴也打开风道',w.actors[1-i],'搭档')
 let tgt=jet&&!d.raised[i]?jet:q
 let delta=distance(p,tgt),label=tgt===jet?'风眼':'落脚岛'
 if(!p.floor){
 if(!p.jumping)return msg('回身跳起，跳跃键要按住',o,'落脚处')
 if(tgt===q&&delta<2.926)return msg('松开 {jump} 和方向键，落在岛上')
 return msg('按住 {jump}，往'+direction(p,tgt,yaw)+'滑翔',tgt,label,2.424)
 }
 return msg('往'+direction(p,tgt,yaw)+'走，长按 {jump} 展翼',tgt,label,1.173)
 }
 return {d,guide,locks,before,board:locks.board,shared:()=>d.lock.on,launch,prepare,air,drain,after,airGate,camera:{pitch:.426,radius:9.341,air:true,ahead:2.473,fov:58.91,raise:.288},
 keys:i=>d.lock.on?[i?'竖移':'横移','撤回','选条']:['转向','按住滑翔','开风道'],status:()=>d.lock.on?locks.status():['山巅　烬 '+d.at[0]+' / 20　汐 '+d.at[1]+' / 20',(d.at[0]+d.at[1])/40]}
}
