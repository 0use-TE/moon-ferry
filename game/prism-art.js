import {advance,dashRise} from './moon-step'
import * as T from 'three'
import {makeGroup,put,colors as C,TAU,rv} from './craft'
import {building,bank,twin,focusRing} from './scenery'
import {letter} from './inscription'
import {seal,pearl} from './carving'
import {directions} from './stringPath'
import {ease,mix,clamp} from './world'
const {sin,cos,max,min,PI,hypot,abs,pow}=Math
const ray=[...twin,0xcddfff]
const border=[0xe48736,0x42decb,0xd2dcec],ink=[0x883520,0x11606c,0x545a70]
// A continuous two-layer ribbon along a sampled path. The side vector is in
// the xz plane so the edges stay distinct even for a nearly vertical jump.
export function streamer(root,length,width,tint,end,opacity=.9){
 let geo=new T.BufferGeometry(),seg=[],color=[],a=new T.Color(tint),b=new T.Color(end)
 let attr=new T.BufferAttribute(new Float32Array((length+1)*6),3)
 for(let j=0;j<=length;j++){
 let u=j*2,c=a.clone().lerp(b,j/length)
 for(let k=0;k<2;k++)color.push(c.r,c.g,c.b)
 if(j)seg.push(u-2,u,u+1,u+1,u-1,u-2)
 }
 geo.setAttribute('position',attr);geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 geo.setIndex(seg)
 let raw=put(root,new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,depthWrite:false,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,opacity})))
 raw.renderOrder=3;raw.frustumCulled=false
 function draw(line,sx,sz,amount=1){
 raw.visible=amount>.001
 if(!raw.visible)return
 for(let j=0;j<=length;j++){
 let q=j/length,[x,y,z,r]=line(q),k=r*width*amount
 attr.setXYZ(2*j,x+k*sx,y,z+k*sz)
 attr.setXYZ(2*j+1,x-k*sx,y,z-k*sz)
 }
 attr.needsUpdate=true
 }
 return draw
}
function disc({b,g},o){
 let {x,y,z,tile:t}=o,i=t.owner,c=border[i],open=t.gate
 b.pillar(x,y-.793,z,.647,1.647,1.006,0x1e273c,12,3)
 b.pillar(x,y-.366,z,1.64,1.824,.332,0x58312d,24,3)
 b.pillar(x,y-.219,z,1.813,1.842,.123,c,40,i===2?4:6.27)
 b.pillar(x,y-.12,z,1.84,1.784,.224,ink[i],48,4)
 b.ring(x,y+.004,z,1.758,.049,C.brass,3,undefined,44)
 b.ring(x,y+.021,z,1.635,i===2?.032:.064,c,i===2?5.655:7.406,undefined,44)
 b.ring(x,y+.011,z,1.39,.018,c,4)
 for(let j=0;j<8;j++){
 let a=j*PI/4,q=(r,up=0)=>[x+sin(a)*r,y+up,z+cos(a)*r]
 b.box(...q(1.514,.023),.141,.041,.139,c,.008,i===2?3:6.626,a+PI/4)
 if(j%2)continue
 b.rod(q(1.677,-.117),q(.879,-1.07),.111,C.bronze,.04,5,3)
 if(i!==2)g.at(...q(1.642,.057),1.548,ray[i],.28)
 }
 if(i!==2||open)seal(b,x,y+.023,z,1.282,c,open,i)
 else{
 b.ring(x,y+.027,z,.638,.022,c,4)
 b.ring(x,y+.026,z,.544,.01,c,4)
 for(let side of [-1,1]){
 b.box(x+side*.208,y+.021,z,.153,.025,.148,c,.005,4,.785)
 b.box(x,y+.021,z+side*.208,.153,.025,.148,c,.005,4,.785)
 for(let spin of [-1,1])b.box(x+.714*spin,y+.022,z+.714*side,.153,.032,.164,c,0,4,.785)
 }
 }
 if(open){
 b.ring(x,y+1.31,z-1.006,1.404,.146,C.bronze,3,[.152,0,0],38)
 b.ring(x,y+1.306,z-.917,1.286,.071,c,7.311,[.152,0,0],38)
 for(let s of [-1,1]){
 b.pillar(x+s*1.325,y+.39,z-.993,.23,.157,.74,C.brass,8,3)
 b.orb(x+s*1.328,y+.792,z-1.004,.146,.176,.146,c,7,7.43)
 g.at(x+s*1.325,y+1,z-.976,1.994,c,.653)
 }
 }
}
function jewel(root,k,i){
 let {b,g,pack}=k,gear=makeGroup(root),c=ray[i]
 let tints=i===2?[0xffecdc,0xb0bcff]:i?[0x217cbd,0x61ffbd]:[0xf66616,0xffcf51]
 let u=i===0?5:i===1?6:4
 for(let j=0;j<u;j++){
 let p=n=>[.429*sin(TAU*n/u),-.042,.429*cos(TAU*n/u)]
 b.facet(p(j),p(j+1),[0,.889,0],j%2?tints[0]:c,j%2?5:6.07)
 b.facet(p(j+1),p(j),[0,-.6,0],j%2?tints[1]:c,6.2)
 b.rod([0,.889,0],p(j),.013,pearl,.021,4,7.02)
 b.rod([0,-.6,0],p(j),.012,c,.013,4,7.02)
 }
 b.ring(0,-.089,0,.621,.02,pearl,7.21,[.527,.3,.426])
 b.orb(0,1.041,0,.104,.119,.104,pearl,5,7.91)
 g.at(0,.014,0,3.938,c,.666)
 g.at(0,1.12,0,1.554,pearl,.58)
 pack(gear,false,false)
 return gear
}
export function prismArt(ctx,root,w){
 let back=bank(ctx,root,7,{margin:18.82,end:-26,rows:5})
 let art=building(ctx,root),{b,g,pack}=art
 const {d,err,slab,next,plan}=w.place
 const sky=makeGroup(root)
 for(let [r,hue] of [[17.9,0x6883ca],[18.56,C.brass],[21.117,0x6883ca],[21.365,C.brass]]){
 b.ring(0,.11,0,r,.038,hue,5.016,undefined,112)
 }
 for(let j=0;j<108;j++){
 let a=j*TAU/108,s=j%9===0
 b.box(19.74*sin(a),.127,19.74*cos(a),s?.143:.041,.041,s?1.923:.366,s?C.gold:0xcddfff,.009,s?6:4,a)
 if(s)g.at(18.271*sin(a),.193,18.271*cos(a),2.945,C.gold,.53)
 }
 pack(sky,false,false)
 let layouts=d.boards.map((board,j)=>{
 let group=makeGroup(root)
 let jewels=[],gates=[]
 for(let o of board.slabs){
 disc(art,o)
 for(let f=0;f<2;f++){
 let idx=o.tile.next[f]
 if(idx<0)continue
 let p=board.slabs[idx]
 for(let i of [-1,1]){
 let lift=f?0:.127*i,stride=f?.127*i:0
 b.rod([o.x+lift,o.y-.423,o.z+stride],[p.x+lift,p.y-.423,p.z+stride],.037,C.brass,.037,5,4.236)
 }
 let x=mix(o.x,p.x,.5),y=mix(o.y,p.y,.5)-.386,z=mix(o.z,p.z,.5)
 b.box(x,y,z,.232,.11,.226,0xffe1b2,.013,5.741,PI/4)
 }
 }
 pack(group)
 for(let o of board.slabs){
 let {x,y,z,tile:t}=o
 if(t.bit)jewels.push([o,jewel(group,art,t.owner)])
 if(t.gate){
 let named=letter(group,x,y+2.438,z-.54,1.725,1.725,t.owner)
 named.plate.rotation.x=-.949;named.plate.renderOrder=4;named.change(t.owner?'汐':'烬')
 let halo=focusRing(ctx,group,t.owner,1.881);halo.position.set(x,y,z)
 gates.push([o,halo,named])
 }
 }
 return {group,jewels,gates}
 })
 const arrows=[0,1].map(i=>{
 let root2=makeGroup(root),c=twin[i],on=focusRing(ctx,root,i,1.884),target=focusRing(ctx,root,i,1.913)
 let flight=[streamer(root,19,.138,c,0xffffdc,.877),streamer(root,19,.052,0xfffdec,c,.838)]
 let pointers=[c,0xe76976].map((h,j)=>{
 let m=makeGroup(root2)
 b.rod([0,.342,-1.274],[0,.433,-2.777],.102,h,.111,6,7.76)
 for(let s of [-1,1])b.rod([s*.377,.441,-2.273],[0,.476,-2.851],.095,h,.109,5,7.39)
 if(j)for(let s of [-1,1])b.rod([s*.267,.49,-3.113],[-s*.267,.45,-3.596],.063,0xff8474,.068,6,7.651)
 g.at(0,.459,-2.6,2.026,h,.545)
 pack(m,false,false)
 return m
 })
 let pin=makeGroup(root)
 b.orb(0,0,0,.114,.178,.114,c,6,7.691)
 for(let s of [-1,1])b.rod([.274*s,.226,0],[0,-.126,0],.063,c,.046,6,7.724)
 g.at(0,0,0,1.677,c,.573)
 pack(pin,false,false)
 return {root:root2,on,target,flight,pointers,pin}
 })
 let tip=focusRing(ctx,root,2,2.094)
 let thread=[streamer(root,48,.053,0xffb446,0x9fffea,.986),streamer(root,48,.162,0xee9436,0x5adccc,.49)]
 let pearlObj=makeGroup(root)
 b.orb(0,0,0,.168,.197,.162,pearl,7,7.581)
 b.ring(0,0,0,.297,.023,pearl,6.218)
 g.at(0,0,0,2.231,pearl,.696);pack(pearlObj,false,false)
 function animate(t,a){
 back(t);sky.rotation.y=.02*t
 for(let [j,{group}]of layouts.entries())group.visible=d.n===j
 let {jewels,gates}=layouts[d.n]
 for(let [o,m]of jewels){
 m.visible=!(d.at[2]&o.tile.bit)||d.travel.some(q=>q?.to===o)
 m.position.set(o.x,o.y+1.173+.127*sin(o.x+t*3.37),o.z)
 m.rotation.set(.221*sin(t*1.967),t*1.962+o.x,.081)
 }
 for(let [o,h,n]of gates){
 let open=d.at[2]===d.board.mask
 h.visible=open;h.rotation.y=t*1.78
 n.change(o.tile.owner?'汐':'烬',open)
 }
 let loc=w.actors.map(p=>[mix(p.px,p.x,a),mix(p.py,p.y,a),mix(p.pz,p.z,a)])
 let [[x0,y0,z0],[x1,y1,z1]]=loc,dx=x1-x0,dz=z1-z0,reach=max(.151,hypot(dx,dz))
 let slack=clamp((11.202-reach)/6.128)
 let silk=(u,j=0)=>{
 let q=sin(u*PI),l=q*(.098*cos(17*u-t*4.62)+1.21*slack)
 return [mix(x0,x1,u)+dz*l/reach,mix(y0,y1,u)+1.062+q*(.163+.108*sin(u*11+t*6)-.783*slack),mix(z0,z1,u)-dx*l/reach,1.136+sin(PI*u+t*5)*.197]
 }
 for(let line of thread)line(silk,dz/reach,-dx/reach)
 let [x,y,z]=silk(.5+.417*sin(t*2.373));pearlObj.position.set(x,y,z)
 for(let [i,h]of arrows.entries()){
 let p=w.actors[i],s=d.travel[i],u=slab(i),o=next(i),bad=err(i)
 let v=d.aim[i],en=(!w.solo||w.active===i)&&!s?.to&&!d.done
 let [x,y,z]=loc[i]
 h.root.visible=en;h.root.position.set(u.x,u.y,u.z);h.root.rotation.y=-v*PI/2
 h.pointers[0].visible=!bad;h.pointers[1].visible=!!bad
 h.pin.position.set(x,y+3.344+.103*sin(t*4.83),z)
 h.pin.visible=!w.solo||w.active===i
 h.target.visible=en&&!!o&&!bad
 if(h.target.visible){h.target.position.set(o.x,o.y,o.z);h.target.rotation.y=1.86*t;h.target.scale.setScalar(1+.031*sin(t*5.396))}
 h.on.position.set(x,y+.068,z);h.on.scale.setScalar((w.solo&&w.active===i?.628:.49))
 h.on.rotation.y=t*1.012;h.on.visible=!s
 for(let [j,draw]of h.flight.entries()){
 if(!s?.to){draw(null,0,0,0);continue}
 let [sx,sz]=directions[v],fn=q=>{
 let f=clamp(s.dt/s.duration-(1-q)*.674),r=advance(f)
 let wave=.318*sin(PI*r*2+PI*j)*sin(PI*f)
 return [mix(s.x,s.to.x,r)+wave*sz,mix(s.y,s.to.y,f)+dashRise(f,s.manual)+.962,mix(s.z,s.to.z,r)-wave*sx,1.201*q+.12]
 }
 draw(fn,sz,-sx,p.dash)
 }
 }
 let a0=d.hint.on&&plan()?.[0]
 tip.visible=!!a0
 if(tip.visible){let u=d.board.slabs[a0.u];tip.position.set(u.x,u.y+.185,u.z);tip.rotation.y=t*2.266;tip.scale.setScalar(1.059+.104*sin(t*6.236))}
 }
 function view(i,v){
 // Frame the highest gate just beneath the banner while keeping the
 // southernmost ring above the prompts for both players.
 let row=d.board.h-3
 let range=max(29.53+9.254*row,(d.board.w*4.973+2.4)*1.482/max(.58,v.cam.aspect))
 let theta=1.02,z=-.416+.046*row
 return {eye:[0,2.52+range*sin(theta),range*cos(theta)+z],look:[0,2.52,z],fov:42}
 }
 return {span:18,animate,view,shot:f=>({eye:[-13.17*(1-f),18.711+14.93*f,19.164-6.437*f],look:[0,2.392,.437],fov:54.92})}
}
