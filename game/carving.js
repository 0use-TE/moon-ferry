import * as T from 'three'
import {Craft,Glows,colors as C,makeGroup,put,TAU,rv,color,rng,halo} from './craft.js'
const {PI,abs,min,max,cos,sin,pow,sqrt,floor}=Math
const {gold,brass,bark,sea,bronze,slate,porcelain}=C
export const ember=0xff952e,jade=0x50fbe6,pearl=0xffeaaf
const warm=[0x833d27,0x794532,0x834832,0x9a5134,0xad6541,0x9d5939]
const stone=[0x566772,0x576772,0x677681,0x71818a]
export function lantern(b,h,x,y,z,r=.37,lit=true,close=false){
 if(close===-1){
 // The threads and internal ribs are subpixel on a string across the street.
 b.orb(x,y,z,r,r*1.086,r,lit?0xff6319:0x97441b,10,lit?7.167:5)
 for(let s of [-1,1])b.pillar(x,y+s*r*1.012,z,r*.442,r*.445,r*.194,0x9b4b22,7,3)
 b.pillar(x,y-1.537*r,z,.142*r,.109*r,.833*r,0xdc3d16,5,4)
 if(lit&&h)h.at(x,y,z,r*9.09,0xff7614,.838)
 return
 }
 let count=close?16:10,m=close?24:(r<=.26?11:14)
 let ring=lit?0x942e10:0x696164
 b.orb(x,y,z,r,1.085*r,r,lit?0xff6a19:0x954823,m,lit?7.06:5)
 for(let s of [-1,1]){
 b.pillar(x,y+s*r*1.026,z,r*.457,r*.457,r*.116,0x672719,m,1)
 b.pillar(x,y+s*r*1.101,z,r*.404,r*.404,r*.078,brass,m,3)
 b.pillar(x,y+s*r*.951,z,r*.5,r*.5,r*.065,lit?0xfa6e22:0x7f352a,m,5)
 }
 if(close||r>.255){
 for(let i=0;i<count;i++){
 let a=i*TAU/count,L=[]
 for(let j=0;j<=7;j++){
 let v=(j/7-.5)*2.18
 L.push([x+r*cos(a)*cos(v)*1.019,y+r*1.088*sin(v),z+r*sin(a)*cos(v)*1.019])
 }
 b.rope(L,r*.0196,ring,7,4,close?6.01:5)
 }
 if(close)for(let i=-6;i<=6;i++){
 let u=i*.117,rw=r*sqrt(1-u*u)
 b.ring(x,y+1.079*r*u,z,rw,.008*r,0xfcd16c,6.037,undefined,22)
 }
 }
 let yy=y-r*1.3
 b.orb(x,yy,z,r*.172,r*.214,r*.172,0xce4924,7)
 b.pillar(x,yy-.64*r,z,.189*r,.089*r,.91*r,0xbc2a14,8,4)
 b.pillar(x,yy-.237*r,z,.143*r,.143*r,.119*r,brass,8,3)
 if(close){
 for(let i=0;i<9;i++){
 let a=i*TAU/9
 b.rod([x+cos(a)*r*.079,yy-.31*r,z+sin(a)*r*.081],[x+cos(a)*r*.18,yy-r*(1.07+.14*sin(i*33)),z+sin(a)*r*.16],r*.024,i%2?0xd44017:0xb11e0e,r*.009,4,4)
 }}
 if(lit&&h)h.at(x,y,z,r*9.09,0xff7614,.838)
}
export function hanging(b,h,x,y,z,side=1,scale=1,close=false){
 const s=scale,t=(X,Y,Z=0)=>[x+s*side*X,y+s*Y,z+s*Z]
 b.box(...t(0,1.74),.188*s,3.48*s,.19*s,bark,.029*s)
 b.box(...t(.52,3.14),1.71*s,.132*s,.154*s,0x753923,.025*s)
 b.box(...t(.412,3.34),1.72*s,.051*s,.21*s,brass,.014*s,3,[0,0,side*.058])
 b.rod(t(0,2.45),t(.73,3.18),.062*s,0x582c25,.058*s,7)
 for(let Y of [.32,.5,2.99,3.49])b.pillar(...t(0,Y),.152*s,.137*s,.075*s,brass,8,3)
 b.pillar(...t(0,.18),.233*s,.183*s,.364*s,slate,8,2)
 b.rod(t(1.022,3.21),t(1.022,2.78),.024*s,0x9a4423,.024*s,5)
 b.orb(...t(0,3.59),.098*s,.139*s,.098*s,gold,7,3)
 lantern(b,h,...t(1.022,2.275),.436*s,true,close)
}
export function grass(b,x,y,z,s,random,count=8,cool=false){
 for(let j=0;j<count;j++){
 let a=random(0,TAU),len=s*random(.36,1.13),r=random(.35,.87),X=cos(a),Z=sin(a),w=s*random(.041,.127)
 let start=[x+X*len*.13,y,z+Z*len*.13],tip=[x+X*len*r,y+len*random(.38,1),z+Z*len*r]
 let A=[x+X*len*r*.43+Z*w,y+len*.417,z+Z*len*r*.43-X*w],B=[A[0]-2*Z*w,A[1],A[2]+2*X*w]
 let col=color(cool?0x2e8e7a:0x859040,random(.52,1.32))
 b.facet(start,A,B,col,4);b.facet(A,tip,B,color(col,1.38),4)
 }
}
function bollard(b,x,y,z,s=1,tall=false){
 let u=tall?1.4:.82
 b.pillar(x,y+(u*.5-.091)*s,z,.146*s,.152*s,s*(u+.211),0x673723,9)
 b.pillar(x,y+(u+.02)*s,z,.167*s,.16*s,.126*s,0x3b2a24,9,3)
 b.pillar(x,y+(u+.094)*s,z,.125*s,.13*s,.037*s,brass,9,3)
 for(let k=0;k<3;k++)b.pillar(x,y+(u-.29+k*.068)*s,z,.173*s,.172*s,.069*s,k===1?0xad8348:0x80512c,9,4)
}
export function rail(b,a,b1,y,s=1,posts=2,cord=true){
 let [x,z]=a,[endX,endZ]=b1,dx=(endX-x)/posts,dz=(endZ-z)/posts
 for(let i=0;i<=posts;i++){
 let x0=x+i*dx,z0=z+i*dz
 bollard(b,x0,y,z0,s)
 if(i&&cord){
 b.rope([[x0-dx,y+.57*s,z0-dz],[x0-dx*.5,y+.335*s,z0-dz*.5],[x0,y+.57*s,z0]],.043*s,0xb78c53,9,5,4)
 }
 }
}
export function planks(b,x,y,z,w,d,seed=1,close=false,boat=false){
 let rand=rng(seed+906),N=Math.ceil(d/(close?.367:.47)),step=d/N
 for(let i=0;i<N;i++){
 let start=z-d*.5+step*(i+.5),j=rand(-.008,.008),W=w+rand(-.024,.029)
 let c=warm[floor(rand(0,warm.length))]
 b.box(x,y-.126+j,start,W,.251,step-.014,c,.036,1)
 for(let side of [-1,1]){
 let pos=x+side*(w*.5-.249)
 b.pillar(pos,y+j+.005,start,.036,.031,.019,0x965f39,8,3)
 if(close||i%2===0)b.pillar(pos-side*.107,y+j+.004,start+.026,.021,.021,.019,0x452b1d,7,3)
 }
 if(close||i%2===0)for(let j=0;j<(close?4:2);j++){
 let a=rand(.15,w*.4),x0=x+rand(-1,1)*(w-a)*.44,z0=start+rand(-.36,.36)*step
 let pts=Array.from({length:5},(_,i)=>[x0+a*(i/4-.5),y+.007,z0+rand(-.014,.014)])
 b.rope(pts,rand(.0012,.005),color(c,rand(.38,.86)),5,3,1)
 }
 }
 for(let side of [-1,1]){
 b.box(x+side*(w*.5-.071),y+.036,z,.136,.083,d+.07,0x603324,.024,1)
 b.box(x+side*(w*.5-.061),y+.08,z,.031,.011,d+.09,brass,.003,3)
 b.box(x,y-.329,z+side*(d*.5-.056),w+.04,.193,.169,bark,.031)
 b.box(x,y-.237,z+side*(d*.5-.046),w+.06,.049,.167,brass,.01,3)
 }
}
export function dock(b,h,o,seed,menu=false){
 let {x,y,z,w,d}=o,r=rng(seed*3+199)
 planks(b,x,y,z,w,d,seed,menu)
 b.box(x,y-.476,z,w-.24,.438,d-.263,0x4b2724,.047)
 for(let side of [-1,1]){
 let X=x+side*(w*.5-.244)
 for(let j=-1;j<=1;j++){
 let Z=z+j*(d*.5-.29)
 b.pillar(X,y*.5-.28,Z,.25,.22,y+.56,0x512d25,10)
 for(let y0 of [.24,y*.64,y-.584])b.pillar(X,y0,Z,.275,.275,.1,0x2c2a2a,10,3)
 b.rod([X,y*.32,Z],[X-side*.64,y-.29,Z],.118,0x56301e)
 }
 rail(b,[X,z-d*.5+.23],[X,z+d*.5-.23],y,.89,3)
 if(!menu||side===1)hanging(b,h,X,y,z-d*.5+.7,side,.92,menu)
 for(let j=0;j<5;j++)grass(b,X,y,z+r(-d*.47,d*.47),r(.16,.42),r,7,side===1)
 }
}
export function seal(b,x,y,z,r,c,glow=false,type=0){
 let m=glow?7.84:3
 b.ring(x,y,z,r,.021,c,m)
 b.ring(x,y+.01,z,r*.872,.01,c,m)
 for(let i=0;i<8;i++){
 let a=i*PI*.25,q=(R,t=0)=>[x+cos(a+t)*r*R,y+.009,z+sin(a+t)*r*R]
 b.box(...q(.936),r*.113,.024,r*.088,c,.002,m,-a+PI*.25)
 if(type!==2){
 let R=type===1?(i%2?.43:.762):.673
 b.rope([q(.139),q(R*.63,-.274),q(R),q(R*.64,.232),q(.139)],.013,c,9,3,m)
 }else b.box(...q(.44),r*.439,.022,.036,c,.004,m,-a)
 }
 b.ring(x,y+.011,z,r*.157,.019,c,m,undefined,14)
}

export function plinth(b,h,o,seed){
 let {w,d,x,y,z,type,id}=o,R=rng(seed+35),s=type==='tower'
 let rows=Math.ceil(d/1.12),cols=Math.ceil(w/1.27),W=w/cols,D=d/rows
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
 let cx=x+(j-(cols-1)*.5)*W,cz=z+(i-(rows-1)*.5)*D,c=stone[floor(R(0,stone.length))]
 b.box(cx,y-.127+R(-.005,.003),cz,W-.017,.252,D-.017,c,.032,2)
 }
 b.box(x,y-.315,z,w+.081,.158,d+.081,0x26373e,.045,2)
 b.box(x,y-.411,z,w,.079,d,brass,.012,3)
 b.box(x,y-.552,z,w-.26,.233,d-.25,0x394449,.058,2)
 if(s){
 b.pillar(x,(y-.57)/2,z,1.08,1.5,y-.53,0x364956,8,2,PI/8)
 for(let i=0;i<4;i++){
 let a=PI*.5*i
 for(let j of [-1,1]){
 let X=x+cos(a)*1.013+j*sin(a)*.43,Z=z+sin(a)*1.013-j*cos(a)*.43
 b.pillar(X,y*.4,Z,.146,.221,y*.84,0x924830,8)
 b.rod([X,y-1.53,Z],[X+cos(a)*.77,y-.617,Z+sin(a)*.77],.128,0xdf8b46,.19)
 }}
 for(let h of [1.18,1.41,3.91,4.24])b.pillar(x,h,z,1.493,1.54,.142,brass,8,3,PI/8)
 }else{
 b.box(x,(y-.61)*.5-.06,z,w-.57,y-.5,d-.59,0x273847,.042,2)
 for(let i=0;i<4;i++){
 let a=PI*.5*i,X=cos(a),Z=sin(a)
 let len=i%2?w-.68:d-.68
 for(let j=-1;j<=1;j++){
 let cx=x+X*(w*.5-.25)+Z*j*len*.42,cz=z+Z*(d*.5-.25)+X*j*len*.42
 b.box(cx,(y-.59)*.5,cz,.247,y-.551,.234,0x576473,.022,2)
 b.box(cx,y-.757,cz,.273,.147,.272,0xb17945,.014,3)
 }
 let cx=x+X*(w*.5-.17),cz=z+Z*(d*.5-.17)
 b.box(cx,y-.993,cz,.184,.419,.419,bronze,.018,3,[PI/4,-a,0,'YXZ'])
 b.box(cx+X*.028,y-.993,cz+Z*.028,.169,.273,.273,0xffae51,.015,7,[PI/4,-a,0,'YXZ'])
 h.at(cx+X*.194,y-.99,cz+Z*.194,1.92,0xff7d22,.58)
 }
 }
 for(let side of [-1,1]){
 b.box(x,y+.009,z+side*(d*.5-.088),w-.12,.023,.059,brass,.003,3)
 b.box(x+side*(w*.5-.084),y+.009,z,.068,.023,d-.13,brass,.003,3)
 for(let end of [-1,1]){
 let X=x+side*(w*.5-.185),Z=z+end*(d*.5-.185)
 b.box(X,y+.025,Z,.229,.061,.229,gold,.015,3,PI*.25)
 b.pillar(X,y+.069,Z,.081,.055,.043,0xac6336,8,3)
 grass(b,X,y+.04,Z,R(.21,.53),R,8,true)
 }
 }
 let tone=id==='spring'||id==='rest'?jade:gold
 seal(b,x,y+.025,z,min(w,d)*.285,tone,false,id==='spring'||id==='rest'?1:0)
 if(id==='altar'){
 for(let j of [-1,1]){
 let X=x+j*(w*.5-.41)
 hanging(b,h,X,y,z-d*.5+.34,j,.918)
 rail(b,[X,z-d*.5+.73],[X,z-d*.5+1.71],y,.87,1)
 }
 }
}
// Bent petals with a raised midrib and rolled tip, shaped in polar coordinates.
export function petal(b,a,root,outer,width,height,y,base,edge,lumen=5,lines=false,div=9){
 let ca=cos(a),sa=sin(a),mesh=[],across=lines?7:5
 for(let i=0;i<=div;i++){
 let f=i/div,r=root+(outer-root)*f,n=pow(max(.0001,sin(PI*f)),.67)
 let row=[]
 for(let j=0;j<across;j++){
 let t=j*2/(across-1)-1,ac=width*t*n,along=r-.098*width*t*t*n
 row.push([ca*along+sa*ac,y+height*(f*f*.68+.26*f+.062*t*t*n)-n*.094*height,sa*along-ca*ac])
 }
 mesh.push(row)
 }
 let c1=color(base),c2=color(edge)
 b.sheet(mesh,base,lumen,false,(u,v)=>c1.clone().lerp(c2,max(0,min(1,.08+.73*u**1.63+.158*abs(v-.5)*2))))
 if(lines){
 let m=(across-1)/2
 b.rope(mesh.map(row=>row[m]),.012,edge,div,3,6.8)
 b.rope(mesh.map(row=>row[0]),.0095,edge,div,3,6.27)
 }
}
export function flower(b,s=1,open=1,water=false){
 for(let i=0;i<9;i++)petal(b,i*TAU/9,.025*s,s*.48*open,.138*s,.283*s,-.06*s,water?0xcd6285:0x398f92,water?0xffdbb3:0x9ffff1,5.62,false,5)
 for(let i=0;i<7;i++)petal(b,(i+.5)*TAU/7,.023*s,s*.318*open,.115*s,.432*s,-.024*s,0xc78b83,0xfff2cb,6.12,false,5)
 b.orb(0,.162*s,0,.119*s,.157*s,.119*s,0xffb342,8,8.15)
}
function lotus(m,o,mat,h){
 let b=new Craft(),r=o.d*.5,k=o.w/o.d
 // A stable luminous core is surrounded by two whorls of translucent-looking petals.
 b.pillar(0,-.316,0,r*.745,r*.973,.525,0x157872,32,5)
 b.pillar(0,-.059,0,r*.978,r,.095,0x268e87,48,5)
 b.ring(0,-.034,0,r*.981,.037,0xa5ffeb,7.63,undefined,48)
 b.ring(0,-.006,0,r*.763,.014,0x8bffee,7,undefined,40)
 seal(b,0,.012,0,.631*r,0x69f8d4,true,1)
 for(let i=0;i<15;i++)petal(b,i*TAU/15,.08*r,1.144*r,.253*r,.773*r,-.706*r,0x205571,0x8dffdc,5.99,true)
 for(let i=0;i<10;i++)petal(b,(i+.347)*TAU/10,.06*r,1.08*r,.336*r,.423*r,-.647*r,0x173464,0x47dfcc,5.3)
 b.orb(0,-r*.388,0,r*.63,r*.276,r*.63,0x218285,16,5)
 h.at(0,-.25,0,r*3.06,0x39ffe7,.4)
 for(let i=0;i<8;i++)h.at(cos(PI*.25*i)*r,.065,sin(PI*.25*i)*r,r*1.01,0x39ffe7,.42)
 m.scale.x=k;b.flush(m,mat)
}
function fireStone(m,o,mat,h){
 let b=new Craft(),r=o.d*.5
 b.pillar(0,-.44,0,r*.427,r*.856,.673,0xad4021,16,6.37,PI/16)
 for(let i=0;i<16;i++){
 let a=i*TAU/16,X=cos(a),Z=sin(a)
 b.rod([X*r*.43,-.774,Z*r*.43],[X*r*.888,-.144,Z*r*.888],.04,0x9f381b,.041,5,3)
 b.box(X*r*.977,-.179,Z*r*.977,.193,.237,.159,brass,.019,3,-a)
 h.at(X*r*.788,-.336,Z*r*.788,1.59,0xff7b19,.47)
 }
 b.pillar(0,-.91,0,r*.23,r*.48,.315,0x703424,16,3)
 b.pillar(0,-.772,0,r*.526,r*.521,.102,0xffbd52,16,7)
 b.pillar(0,-.171,0,r,r,.249,0x71301f,32,1)
 b.pillar(0,-.045,0,r,r*.984,.09,0xb96532,32,5)
 b.ring(0,-.022,0,r,.039,0xffab3b,6.56)
 b.ring(0,-.252,0,r,.036,0xffb348,7.3)
 seal(b,0,.013,0,r*.813,0xffb950,true,0)
 b.flush(m,mat);m.scale.x=o.w/o.d
}
export function movingBase(ctx,parent,o){
 let root=makeGroup(parent,o.x,o.y,o.z),body=makeGroup(root),h=new Glows()
 if(o.type==='lotus')lotus(body,o,ctx.mat,h)
 else fireStone(body,o,ctx.mat,h)
 h.flush(body)
 return {root,body}
}
