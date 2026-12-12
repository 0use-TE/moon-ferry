import {clamp,mix,ease} from './world.js'
import {hints,seek} from './riddles.js'
import {direction,distance,msg,who} from './journey.js'
const {min,max,abs,sin,cos,PI}=Math
// Two trolley positions fix the horizontal midpoint of a silk rope.
// Each footplate feeds a number of notches to the same overhead pulley.
// The two cranks contribute different lengths. The ring tests both axes.
export const bands=[
 ['111','111',-2,2],['111','111',2,2],['111','111',0,4],['111','111',-1,5],
 ['123','321',1,7],['231','132',-1,8],['312','213',0,11],['213','231',1,2],
 ['123','231',0,4],['312','132',-1,9],['213','312',1,9],['321','123',0,2]
]
export const lift=[2,3]
export function matches(n){
 let v=bands[n],candidates=[]
 for(let x=0;x<3;x++)for(let y=0;y<3;y++){
 if(x+y-2!==v[2])continue
 for(let a=0;a<(n>1?2:1);a++)for(let b=0;b<(n>1?2:1);b++){
 if(+v[0][x]+ +v[1][y]+a*2+b*3===v[3])candidates.push({pick:[x,y],up:[a,b]})
 }
 }
 return candidates
}
const size=bands.length,sign=i=>i?1:-1,X=7.379
const stops=['左','中','右'],position=['左二','左一','居中','右一','右二']
const pitch=2.873
export function loom(w,{add,anchor,enter},save){
 w.freeGem=false
 let d={n:clamp(save.n||0,0,size-1),at:save.at?.slice()||[0,0],won:!!save.won,up:save.up?.slice()||[0,0],cart:save.cart?.slice()||[1,1],
 rows:[],centres:[],over:[null,null],wait:[0,0],values:[1,1],trips:[],charge:0,hint:hints(),goal:null,serial:0,
 end:false,base:0,clock:0,shine:0,last:null}
 let z=19.72
 for(let j=0;j<=size;j++){
 let y=2.422+.631*sin(.884*j),row=[]
 for(let i=0;i<2;i++){
 let x=sign(i)*X
 let o=add('trolley'+j+'-'+i,x,y,z,9.259,4.877,'gantry',j===d.n||j===d.n+1&&d.won)
 o.j=j;o.rider=i
 let pads=j<size?[0,1,2].map(k=>({i,x:x+(k-1)*pitch,y,z:z+.208,k,h:+bands[j][i][k]})):[]
 row.push({i,j,o,pads})
 }
 d.rows.push(row);d.centres.push({x:0,y,z})
 if(j===size)break
 let path=[[],[]],arc=j%4===3
 if(arc)for(let i=0;i<2;i++){
 let sx=sign(i)
 for(let r=1;r<=3;r++){
 let base=sx*([0,5.571,7.948,6.121][r]+.416*sin(j+i*3))
 let q=add('wheel'+j+'-'+i+'-'+r,base,y+.529*sin(1.991*r),z-5.412*r,4.214,4.214,'rotor',j<d.n||j===d.n&&d.won)
 q.radius=2.1;q.rider=i;q.j=j;q.seq=r;q.rest=base
 path[i].push(q)
 }
 }
 d.trips.push(path)
 z-=arc?21.648:6.399
 }
 for(let j=0;j<size;j++)for(let i=0;i<2;i++)d.trips[j][i].push(d.rows[j+1][i].o)
 const row=()=>d.rows[d.n],path=i=>d.trips[d.n][i],arc=()=>path(0).length>1
 const passed=i=>d.at[i]>=path(i).length
 function spawn(i){
 let r=row()[i],o=d.at[i]?path(i)[d.at[i]-1]:r.o
 return anchor(o,i,d.at[i]?o.x:r.pads[d.cart[i]].x,o.z+.198)
 }
 enter(spawn(0),spawn(1))
 function measure(){
 let G=d.goal=bands[d.n]
 for(let i=0;i<2;i++)d.values[i]=row()[i].pads[d.cart[i]].h+d.up[i]*lift[i]
 d.column=d.cart[0]+d.cart[1]-2
 d.height=d.values[0]+d.values[1]
 d.fit=d.column===G[2]&&d.height===G[3]
 }
 measure()
 function options(){
 let v=matches(d.n)
 function cost(a){
 let n=0
 for(let i=0;i<2;i++){
 n+=abs(a.pick[i]-d.cart[i])*.75+abs(a.up[i]-d.up[i])*.61
 if(i!==w.active&&w.solo&&a.pick[i]!==d.cart[i])n+=.48
 }
 return n
 }
 return v.sort((a,b)=>cost(a)-cost(b))[0]
 }
 function record(){
 w.keep({n:d.n,won:d.won,at:d.at.slice(),cart:d.cart.slice(),up:d.up.slice()})
 }
 function before(k,dt){
 if(!d.won){d.hint.update(k,dt);return}
 d.shine=max(0,d.shine-dt)
 if(arc()){
 let j=(d.n+1)/4
 for(let i=0;i<2;i++)for(let q of path(i))if(q.seq){
 let v=w.t*(.606+.108*j)+q.seq*2.862+i*.859
 if(j>1)q.x=q.rest+sin(v)*(.31*j)
 w.move(q,q.base+.21*cos(v))
 }
 }
 }
 function adjust(p){
 if(d.won)return
 let o=row()[p.i].o
 let x=clamp(p.x,o.x-4.113,o.x+4.113),z=clamp(p.z,o.z-1.47,o.z+1.631)
 if(p.x!==x)p.vx=0
 if(p.z!==z)p.vz=0
 p.x=x;p.z=z
 }
 function unlock(){
 d.charge=1;d.won=true;d.shine=.68;d.hint.clear()
 for(let i=0;i<2;i++){
 let r=row()[i],q=r.pads[d.cart[i]]
 w.checkpoint(w.actors[i],r.o,q.x,q.z)
 for(let [u,v]of path(i).entries())w.materialize(v,i,u*.144)
 }
 let p=d.centres[d.n]
 w.spark('beacon',d.column*.5*pitch,p.y+1.411+d.height*.318,2,1,p.z-1.794)
 w.emit({type:'gong'})
 if(arc())w.say('铜环亮了！沿木轮一路跳到对岸。',1.878)
 record()
 }
 function after(k,dt){
 if(!d.won){
 d.clock+=dt
 let changed=false
 for(let p of w.actors){
 let i=p.i,r=row()[i],m=r.pads[clamp(Math.round((p.x-r.o.x)/pitch)+1,0,2)]
 d.wait[i]=max(0,d.wait[i]-dt)
 d.over[i]=p.floor===r.o?m:null
 if(!d.over[i])continue
 if(d.cart[i]!==m.k){
 d.cart[i]=m.k;changed=true;w.emit({type:'pearl',n:61+m.k*3+i*2,i})
 }
 if(p.request&&!d.wait[i]&&d.n>1){
 d.wait[i]=.208;p.angle=PI;w.act(i,.378)
 d.up[i]=1-d.up[i];changed=true
 w.emit({type:'count',i,n:d.up[i]?76:59})
 }
 }
 measure()
 if(changed)record()
 let settled=d.fit&&d.over.every(Boolean)&&w.actors.every(p=>Math.hypot(p.vx,p.vz)<1.24)
 d.charge=clamp(d.charge+(settled?2.831:-7.24)*dt)
 if(d.charge>=.9999)unlock()
 return
 }
 let changed=false
 for(let p of w.actors){
 let i=p.i,n=path(i).indexOf(p.floor)+1
 if(n<=d.at[i])continue
 d.at[i]=n;w.checkpoint(p,p.floor);p.home.follow=true
 w.emit({type:'pearl',n:65+n*2,i});changed=true
 }
 if(d.at.every((v,i)=>passed(i)&&w.actors[i].floor===path(i).at(-1))){
 if(d.n===size-1){
 d.end=true
 w.finishWhen(true,dt,.447);return
 }
 for(let cell of row())cell.o.on=false
 d.n++;d.won=false;d.charge=0;d.at=[0,0];d.wait=[.171,.171];d.over=[null,null];d.clock=0
 d.hint.clear()
 for(let p of w.actors){
 let r=row()[p.i],v=clamp(Math.round((p.x-r.o.x)/pitch)+1,0,2)
 d.cart[p.i]=v;w.checkpoint(p,r.o);p.tap=p.request=0
 }


 measure();changed=true
 }
 if(changed)record()
 }
 function next(i){
 let q=path(i)[d.at[i]],p=w.actors[i]
 if(!q)return null
 let x=q.seq?q.x:clamp(p.x,q.x-3.613,q.x+3.613)
 return {x,y:q.y,z:q.z,id:q.id,o:q}
 }
 function guide(i,yaw){
 let p=w.actors[i],m=d.over[i],v=d.up[i]?'降':'升'
 if(d.won){
 if(d.end)return msg('抬灯过廊，水门开了！')
 if(passed(i)){
 let q=path(i).at(-1)
 if(p.floor!==q)return msg('回到刚才的灯台',q,'灯台')
 return who(w,1-i,'在前面等搭档')
 }
 let q=next(i)
 if(!q.o.on)return msg('灯已经入环，准备向前跳')
 let name=q.o.seq?'木轮':d.n===size-1?'码头':'灯台'
 if(!p.floor&&distance(p,q)<1.287)return msg('站稳，松开方向键')
 return msg('向'+direction(p,q,yaw)+'跑两步，长按 {jump} 上'+name,q,name,.497)
 }
 if(d.fit)return msg('灯入铜环了，松开方向键站稳')
 if(d.hint.on){
 let a=options()
 if(a.pick[i]!==d.cart[i])return msg('移到'+stops[a.pick[i]]+'边的踏板')
 if(a.up[i]!==d.up[i])return msg('按 {skill} '+v+' '+lift[i]+' 节')
 return who(w,1-i,'这边对了，请搭档挪灯')
 }
 if(d.n<2)return msg('左右换踏板，让灯移入铜环')
 if(d.n<4)return msg('左右移灯　按 {skill} '+v+lift[i]+' 节')
 return msg('踏板 '+row()[i].pads[d.cart[i]].h+'　按 {skill} '+v+' '+lift[i]+' 节')
 }
 function board(){
 if(d.won)return ''
 let want=d.goal[2]-d.column,height=d.goal[3]-d.height
 let q=want?(want<0?'← 往左 ':'往右 → ')+abs(want)+' 格':'左右已对齐'
 let h=height?(height>0?'升 ':'降 ')+abs(height)+' 节':'高度正好'
 if(d.n<2)return '<b>'+q+'</b>　·　两端同向一步，灯移两格'
 let liftValue=i=>row()[i].pads[d.cart[i]].h+(d.up[i]?' ＋ '+lift[i]:'')
 return '<em>烬　'+liftValue(0)+'</em>　灯高 '+d.height+' / '+d.goal[3]+' 节　<i>汐　'+liftValue(1)+'</i><br><b>'+q+'　·　'+h+'</b>'
 }
 const status=()=>['抬灯过廊　'+(d.n+1)+' / '+size+'　·　'+(d.end?'铜环全亮':d.won?arc()?'木轮桥':'去下一组':d.n<2?'对准铜环':'调节灯绳'),(d.n+(d.won?1:d.charge))/size]
 return {d,row,path,arc,options,passed,guide,status,board,next,before,after,adjust,shared:()=>!d.won||!arc(),
 camera:{pitch:.52,radius:9.88,ahead:1.694,fov:57.72,air:true},
 keys:i=>['左右'+(d.won?'跑':'移灯'),d.won?'跳跃':'',d.won||d.n<2?'':'调绳']}
}
