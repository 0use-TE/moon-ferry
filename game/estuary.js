import * as T from 'three'
import {Craft,Glows,rv,makeGroup,put,rng,TAU,color,colors as C} from './craft'
import {grass,lantern,hanging,flower,rail,ember,jade,planks} from './carving'
const {PI,sin,cos,abs,pow,min,max,round,floor,hypot}=Math
const pick=(a,R)=>a[floor(R(0,a.length))]
const {gold,brass,bark,slate,bronze}=C
export function roof(b,x,y,z,w,d,h,tall,tiles,rot=0){
 const point=(u,v,l=0)=>[x+u*cos(rot)+v*sin(rot),y+l,z+v*cos(rot)-u*sin(rot)]
 let a=w*.5,c=d*.5,r=tall?.064*a:.481*a
 for(let side=0;side<4;side++){
 let nodes=[],segs=tiles?12:6,rows=tiles?4:3,f=side<2
 for(let j=0;j<=segs;j++){
 let strip=[],p=(j/segs-.5)*2
 for(let i=0;i<=rows;i++){
 let t=i/rows,m=Math.abs(p),X=t*a+(1-t)*r
 let u=f?p*X:X*(side===2?1:-1),v=f?t*c*(side?1:-1):p*t*c
 strip.push(point(u,v,h*(1.-t*(1.67-.68*t)+t*t*(.327*m**3+.063*m))))
 }
 nodes.push(strip)
 }
 let col=side===0?0x183345:side===1?0x254455:0x213a46
 b.sheet(nodes,col,2,side===1||side===2,(u,v)=>color(col,.64+.45*v+.14*sin(50*u)))
 let eave=nodes.map(q=>q[rows])
 b.rope(eave,.107*h,0x25313b,segs,5,2)
 b.rope(eave.map(([x,y,z])=>[x,y-.098*h,z]),.061*h,0x9c6737,segs,4,3)
 let beam=nodes[0]
 b.rope(beam,.114*h,0x46575a,rows+2,5,2)
 if(tiles)for(let k=1;k<segs;k++)b.rope(nodes[k],h*.035,0x45646c,4,3,2)
 let tip=beam[rows],outer=[x+(tip[0]-x)*1.043,tip[1]+.191*h,z+(tip[2]-z)*1.043]
 b.rod(tip,outer,.122*h,brass,.039*h,6,3)
 b.orb(...outer,h*.047,h*.097,h*.047,gold,5,3)
 }
 if(tall){
 b.pillar(x,y+h*1.182,z,.145*h,.022*h,.589*h,brass,7,3)
 b.orb(x,y+h*1.467,z,.083*h,.126*h,.083*h,gold,6,6)
 }else b.rope([-1,-.74,0,.74,1].map(m=>point(r*1.18*m,0,h*(1.+pow(abs(m),6)*.174))),.128*h,0x354953,7,5,2)
}
export function pavilion(b,g,x,y,z,size,stories,R,far=false,open=false){
 let rot=R(-.24,.24),tall=stories>=3,S=size
 for(let level=0;level<stories;level++){
 let top=level+1>=stories,w=S*(tall?1:1.35),d=S*(tall?1:.91),h=S*(tall?.54:.578)
 const at=(u,v,l=0)=>[x+u*cos(rot)+v*sin(rot),y+l,z+v*cos(rot)-u*sin(rot)]
 b.box(x,y+.052,z,w+.077*S,.112*S,d+.084*S,0x433331,0,1,rot)
 if(!open)b.box(x,y+.48*h,z,w*.956,h*.903,d*.929,level%2?0x654023:0x864330,0,1,rot)
 for(let side=0;side<4;side++){
 let across=side<2?k=>at(k*w,d*(side?.5:-.5),.511*h):k=>at(w*(side===2?.5:-.5),k*d,.511*h)
 let n=far?3:4
 for(let i=0;i<n;i++){
 let v=(i+.5)/n-.5
 let c=R()>.22?pick([0xff8127,0xff9a41,0xffbb52,0xe96d1e],R):0x5d3323
 let power=c===0x5d3323?1:R(6.1,7.84),angular=rot+(side>1?PI*.5:0)
 if(!open)b.box(...across(v),.812*(side<2?w:d)/n,h*.583,S*.029,c,0,power>1?-power:1,angular)
 if(!far&&!open)b.box(...across(v),.012*S,h*.523,S*.052,bark,0,1,angular)
 }
 if(!far)b.box(...across(0),(side<2?w:d)*.981,.015*S,S*.047,bark,0,1,rot+(side>1?PI*.5:0))
 }
 for(let k of [-1,1])for(let j of [-1,1]){
 b.pillar(...at(.5*w*k,.5*d*j,.49*h),.044*S,.035*S,h,0x9f3824,6,1)
 if(!far&&j===1){let L=at(k*w*.403,d*.588,h*.656)
 b.orb(...L,S*.066,S*.082,S*.066,0xff6020,7,7.82)
 g.at(...L,S*.787,0xff7817,.75)}
 }
 b.box(x,y+.925*h,z,w*1.21,h*.119,d*1.206,0x8f351e,0,1,rot)
 let H=S*(top?.439:.238)
 roof(b,x,y+h,z,w+S*.58,d+S*.593,H,tall&&top,!far&&top,rot)
 y+=h+H*.611
 S*=.893
 }
}
export function rocks(b,x,z,scale,y,R,moss=true){
 for(let j=0;j<7;j++){
 let a=j*TAU/7,r=(j===0?0:R(.47,.96))*scale,w=scale*(j===0?1:R(.217,.53)),h=y*(j===0?1:R(.32,.78)),X=x+r*cos(a),Z=z+r*sin(a)
 let base=pick([0x264255,0x395565,0x375969,0x334451],R)
 b.orb(X,.073,Z,w,h,w*R(.672,1.12),base,6,2,[R(-.26,.26),a,R(-.29,.29)])
 if(moss&&j<5)b.orb(X,h*.759,Z,w*.774,h*.337,w*.683,pick([0x446154,0x286456,0x386146],R),6,4)
 }
}
export function pine(b,x,y,z,s,sign,R,autumn=false,remote=false){
 const pos=(X,Y,Z)=>[x+X*s*sign,y+Y*s,z+Z*s]
 let path=[[0,-.061,0],[.019,.188,.016],[.144,.361,-.022],[.116,.5,-.037],[.183,.68,-.073],[.295,.8,-.05],[.313,.947,-.048]]
 for(let i=1;i<path.length;i++)b.rod(pos(...path[i-1]),pos(...path[i]),s*(.0556-i*.0069),0x3b2b27,s*(.05-i*.00651),7)
 for(let i=0;i<6;i++){
 let q=path[i+1],left=i%2?-1:1
 let tip=[q[0]+left*R(.14,.4)*(1.-.054*i),q[1]+R(.104,.197),q[2]+R(-.18,.25)]
 let half=[q[0]+(tip[0]-q[0])*.64,q[1]+.033,q[2]+(tip[2]-q[2])*.58]
 b.rod(pos(...q),pos(...half),(.027-i*.002)*s,0x422d28,s*.014,5)
 b.rod(pos(...half),pos(...tip),s*.015,0x583926,s*.0058,5)
 let off=.177-.009*i,c=autumn?pick([0xb4371a,0xc44616,0xa73419,0x9d2315,0xc85616],R):pick([0x27604e,0x174c42,0x21483e,0x295a4d],R)
 let p0=pos(...tip)
 b.orb(...p0,s*off*1.52,s*.087,s*off,color(c,.62),8,4,[0,R(),R(-.271,.23)])
 let N=remote?4:11
 for(let j=0;j<N;j++){
 let a=TAU*j/N,span=R(.062,.136)*s,h=R(.032,.08)*s
 let col=color(c,R(.72,1.6)),u=p0[0]+cos(a)*s*off*.9,v=p0[2]+sin(a)*s*off*.686
 b.orb(u,p0[1]+h*.767,v,span,h,.96*span,col,remote?4:6,4,[R(-.26,.26),a,R(-.061,.129)])
 }
 }
}
export function willow(b,x,y,z,len,side,R,close=false){
 let q=[[x,y,z],[x+.083*side*len,y+.44*len,z+.037*len],[x+.27*side*len,y+.74*len,z],[x+.464*side*len,y+.836*len,z-.046*len]]
 b.rope(q,len*.046,0x3e3025,11,7,1)
 for(let j=0;j<(close?11:7);j++){
 let start=q[j%3?2:1],u=R(.26,.92)*len*side,v=R(-.469,.361)*len
 let tip=[x+u,y+R(.768,1.15)*len,z+v]
 b.rope([start,[start[0]*.43+tip[0]*.57,tip[1]+len*.063,z+v*.58],tip],len*R(.009,.017),0x3b392c,6,4)
 for(let k=0;k<(close?4:2);k++){
 let X=tip[0]+len*R(-.128,.102),Z=tip[2]+len*R(-.115,.106),Y=tip[1]-R(0,.071)*len,L=R(.263,.705)*len
 let pts=[tip,[X,Y,Z],[X+len*.046,Y-.51*L,Z+.012*len],[X,Y-L,Z+.064*len]]
 b.rope(pts,.0021*len,0x506d3f,8,3,4)
 let curve=new T.CatmullRomCurve3(pts.map(k=>rv(...k))),num=close?23:12
 for(let i=0;i<num;i++){
 let p=curve.getPoint(.984*i/num+.013),dir=i%2?1:-1,H=R(.046,.111)*len
 let tip=[p.x+dir*H*.423,p.y-H,p.z+R(-.6,.44)*H]
 let q=[p.x+dir*H*.498,p.y-H*.413,p.z+.055*H]
 let r=[q[0]-dir*H*.254,q[1]-.071*H,q[2]+.049*H]
 let c=color(pick([0x307049,0x447f56,0x56935a,0x557a46,0x286250],R),R(.62,1.37))
 b.facet(p,q,r,c,4);b.facet(r,q,tip,color(c,1.28),4)
 }
 }
 }
}

export function farBank(b,h,stage,R,chop,opt={}){
 let last=opt.end??(stage===2?-69:-34)
 for(let sign of [-1,1]){
 let n=opt.rows??(stage===2?12:8)
 for(let i=0;i<n;i++){
 let z=24+i*(last-24)/(n-1)+R(-1.8,1.8),w=R(3.22,5.59),near=opt.span?opt.span+R(-1.4,1.4):stage===2?R(16,19):R(20,25)
 let x=sign*near
 let y=R(.53,1.24)
 b.box(x,y*.32,z,11.38,y*1.28,10.94,0x32464a,0,2)
 b.box(x,y,z,11.58,.24,10.98,0x516c57,0,4)
 for(let j=0;j<2;j++){
 let X=x+R(-2.1,2.1),Z=z+R(-2.546,2.515)+j*4.11
 let s=R(3.72,7.32),H=R(5.7,17.2)
 b.orb(X+sign*8.46,H*.1,Z,s,H*.8,s*1.261,0x285566,7,2,[.06,R(-.6,.31),R(-.19,.23)])
 b.orb(X+sign*8.46,H*.835,Z,s*.445,H*.084,s*.65,0x305749,6,4)
 }
 let big=i%4===2
 pavilion(b,h,x,y,z,w,big?R(3,4.97):round(R(.87,2.24)),R,true)
 pine(b,x-sign*4.262,y,z+R(-1.5,2.5),R(2.8,6.32),-sign,R,i%4===0,true)
 rocks(b,x-sign*5.44,z+.49,R(2.09,3.41),R(.75,1.61),R)
 if(i%2||i===n-1)chop()
 }
 for(let i=0;i<4;i++){
 let x=sign*(4.4+i*6.57)
 pavilion(b,h,x,.61,last,R(3.13,4.89),i===1?5:1,R,true)
 b.box(x,.2,last,7.51,.881,6.57,0x344c51,0,2)
 pine(b,x+sign*2.872,.71,last+2.04,R(3,5),-sign,R,false,true)
 }
 }
 chop()
 for(let i=0;i<7;i++){
 let x=-19+i*6.69
 let z=opt.rear??(stage>2?40:28)
 b.box(x,.269,z,8.66,.78,11,0x324750,0,2)
 pavilion(b,h,x,.68,z,R(2.55,4.51),i===3?4:1,R,true)
 }
}
// Arched wooden bridge in the middle distance.
export function bridge(b,g,x,y,z,w,H,n,full=true,channel=0){
 let arc=(t)=>[x+w*(t-.5),y+sin(t*PI)*H,z],L=w/n
 for(let i=0;i<n;i++){
 let t=(i+.5)/n,[X,Y]=arc(t),angle=Math.atan(cos(t*PI)*PI*H/w)
 let len=(L+.02)/cos(angle)
 if(!full&&i===floor(n*.5))continue
 b.box(X,Y,z,len,.184,2.01,0x763a26,0,1,[0,0,angle])
 for(let side of [-1,1]){
 let Z=z+side*.985
 b.box(X,Y-.346,Z,len,.563,.202,0x9e331e,0,1,[0,0,angle])
 b.box(X,Y-.543,Z,len,.067,.227,brass,0,3,[0,0,angle])
 for(let dh of [.393,.874])b.box(X,Y+dh,Z,len,.087,.11,dh>.48?0xce4621:0x883022,0,1,[0,0,angle])
 if(i%2===0){
 b.pillar(X,Y+.47,Z,.089,.081,1.141,0x9b3524,6)
 b.orb(X,Y+1.089,Z,.119,.142,.119,brass,7,3)
 }
 }
 if(i%5===0&&abs(X-x)>=channel){b.pillar(X,Y*.5-.212,z,.365,.311,Y,0x4b302b,8);b.pillar(X,Y-.518,z,.497,.531,.418,brass,9,3)}
 if(i%7===0)hanging(b,g,X,Y+.05,z-.785,i<n*.5?1:-1,.731)
 }
}
export function lotusField(b,h,x,z,r,R,count){
 for(let j=0;j<count;j++){
 let X=x+R(-r,r),Z=z+R(-r,r),S=R(.15,.576),Y=R(.014,.056)
 b.pillar(X,Y,Z,S*.65,S,.036,pick([0x257968,0x216857,0x3f8557,0x438460],R),11,4)
 if(j%4===0){
 let s=S*R(.52,.856)
 for(let k=0;k<7;k++){
 let a=k*TAU/7
 b.orb(X+s*.48*sin(a),Y+s*.38,Z+s*.48*cos(a),s*.24,s*.22,s*.586,0xff93a5,6,5,[-.63,a,0,'YXZ'])
 }
 b.orb(X,Y+s*.65,Z,s*.328,s*.436,s*.328,0xffb659,6,6)
 h.at(X,Y+s,Z,1.9*s,0xffba53,.52)
 }
 }
}
export function paper(b,h,x,y,z,size,sky,rand){
 let s=size,c=pick([0xff5624,0xff832b,0xffca68,0xfd7321],rand)
 if(sky){
 b.pillar(x,y,z,.651*s,s,1.766*s,c,6,7.32)
 b.pillar(x,y+.866*s,z,s,s*.768,.207*s,0xb84f22,6,5)
 b.pillar(x,y-.923*s,z,.694*s,.68*s,.103*s,0x712514,6,3)
 b.orb(x,y-s,z,s*.402,s*.213,s*.402,0xffb03e,6,9)
 }else{
 let a=rand(0,PI)
 b.pillar(x,y+.032*s,z,s*.905,s*1.45,s*.432,0xd24f21,6,5,a)
 b.pillar(x,y+.738*s,z,s*.839,s*.86,s*1.533,c,4,7.998,a)
 b.pillar(x,y+1.495*s,z,s*.931,s*.931,.173*s,0xb33818,4,6,a)
 }
 h.at(x,y+.38*s,z,s*9,0xff941b,sky?.83:.794)
}
export function estuary(ctx,root,stage){
 let b=new Craft(),g=new Glows(),R=rng(3701+stage*3887),scenery=makeGroup(root)
 let far=makeGroup(scenery)
 let batch=(group,m=ctx.farMat,shadow=false)=>{
 let item=b.flush(group,m);if(item){item.castShadow=shadow;item.receiveShadow=shadow}
 g.flush(group);g=new Glows()
 }
 farBank(b,g,stage,R,()=>{let mesh=b.flush(far,ctx.farMat);if(mesh){mesh.castShadow=false;mesh.receiveShadow=false}})
 batch(far)
 const island=(x,z,s,y,sign,kind,red=false)=>{
 rocks(b,x,z,s,y,R);grass(b,x-.47*sign*s,y*.917,z,.83,R,16,true)
 if(kind===1)pine(b,x,y*.88,z,R(4.76,7.13),sign,R,red)
 if(kind===2)willow(b,x,y*.84,z,R(4.62,6.79),sign,R)
 if(kind===3)pavilion(b,g,x,y*.81,z,3.07,3,R)
 lotusField(b,g,x+sign*s*1.146,z+.765,1.689,R,9)
 }
 if(stage===0){
 bridge(b,g,0,.924,-20.96,27,2.36,33)
 for(let s of [-1,1]){
 island(s*15.52,6.58,2.42,.941,-s,2)
 island(s*13.13,-.58,2.09,1.16,-s,1,s<0)
 island(s*10.3,-10.69,3.26,1.28,-s,3)
 island(s*7.21,-12.72,2.23,1.35,-s,1,s>0)
 island(s*13.3,20.66,3.79,1.41,-s,1)
 lotusField(b,g,s*4.225,7.71,1.332,R,14)
 lotusField(b,g,s*10.862,3.52,.97,R,13);batch(scenery)
 }
 }else if(stage===1){
 for(let s of [-1,1]){
 island(s*9.67,9.244,2.597,1.99,-s,2)
 island(s*10.19,1.02,2.36,1.91,-s,1,s>0)
 island(s*10.66,-5.41,2.93,1.98,-s,3)
 island(s*7.69,-12.42,2.57,1.67,-s,1,s<0)
 island(s*9.27,-19.44,3.3,4.78,-s,2)
 island(s*12,21.141,3.07,1.31,-s,1);batch(scenery)
 }
 bridge(b,g,0,1.364,-27,27.5,3.6,36)
 }else for(let s of [-1,1])for(let i=0;i<9;i++){
 let k=i%3+1
 island(s*R(10.2,13.35),13.4-i*9.972+R(0,3.45),R(1.921,3.251),R(1.,2.),-s,k,i%2)
 if(i%2||i===8)batch(scenery)
 }
 batch(scenery)
 let float=makeGroup(scenery),high=makeGroup(scenery)
 for(let j=0;j<(stage===2?127:91);j++){
 let x=R(-16,16),z=R(stage===2?-63:-27,19)
 if(stage===0&&abs(x)>4.5&&abs(x)<11.4&&z>-.74&&z<12)continue
 if(stage===1&&abs(x)<4.72&&z<13.5&&z> -20.54)continue
 if(stage===2&&abs(x)<4)x+=Math.sign(x)*5
 paper(b,g,x,.083,z,R(.071,.211),false,R)
 }
 batch(float)
 for(let i=0;i<104;i++){
 let x=R(-26,26),y=R(5.2,21.49),z=R(stage===2?-76:-39,13)
 if(abs(x)<13&&z>-20&&stage<2)continue
 if(stage===2&&abs(x)<7)continue
 paper(b,g,x,y,z,R(.091,.38),true,R)
 }
 batch(high)
 return (t,w)=>{
 scenery.position.z=w.flow||0;float.position.y=.031*sin(t*2.31)
 high.position.y=.212*sin(t*.643);high.position.x=.516*sin(t*.27)
 }
}
