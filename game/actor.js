import * as T from 'three'
import {lampH,lead as barOffset} from './swing'
import {matchPaw} from './hands'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {PI,sin,cos,abs,min,max,sqrt,atan2,acos,hypot,exp}=Math
export const clamp=(x,a=0,b=1)=>max(a,min(b,x)),mix=(a,b,t)=>a+(b-a)*t,ease=(a,b,p)=>{let t=clamp((p-a)/(b-a));return t*t*(3-2*t)},damp=(a,b,s,t)=>mix(a,b,1-exp(-s*t))
const V=T.Vector3,tau=2*PI
const arr=(x,y,z)=>new V(x,y,z)
const cw=.124,cs=sqrt(1-cw*cw)
export function puppet(model){
 const fox=model.name==='Jin',sign=fox?1:-1,X0=fox?594:963
 const root=new T.Group(),joints={},home={},bones=[],ids={}
 root.name=model.name
 const where=(x,y,z)=>new V((x-X0)*.002,(933-y+cw*z)*.002/cs,z*.002)
 function bone(name,parent,x,y,z){
  let b=new T.Bone();b.name=name;joints[name]=b;home[name]=where(x,y,z)
  ids[name]=bones.length;bones.push(b);b.position.copy(home[name])
  if(parent){b.position.sub(home[parent]);joints[parent].add(b)}else root.add(b)
  return b
 }
 const hip=bone('pelvis',null,X0,582,0),body=bone('body','pelvis',X0,550,0)
 const skull=bone('skull','body',fox?627:948,fox?337:344,0)
 const e1=bone('earA','skull',fox?524:949,200,-24),e2=bone('earB','skull',fox?653:1019,fox?153:211,-31)
 const flop=bone('flop','earB',1105,155,-15)
 const shoulder=[],elbow=[],thigh=[],shin=[],sole=[],rest=[]
 for(let i=0;i<2;i++){
 const [a,b,c,A,E]=fox?
 (i===0?[[541,650,22],[483,783,36],[429,902,63],[550,406,12],[494,468,40]]:
 [[637,650,-17],[637,779,-34],[604,883,-45],[696,411,-12],[761,483,-20]]):
 (i===0?[[921,604,5],[932,794,3],[955,901,35],[886,400,44],[873,443,132]]:
 [[1006,600,-12],[1035,792,-35],[1062,885,-55],[1029,401,-12],[1068,488,-32]])
 thigh.push(bone('thigh'+i,'pelvis',...a));shin.push(bone('shin'+i,'thigh'+i,...b));sole.push(bone('sole'+i,'shin'+i,...c))
 shoulder.push(bone('shoulder'+i,'body',...A));elbow.push(bone('elbow'+i,'shoulder'+i,...E))
 let H=home['thigh'+i],K=home['shin'+i],F=home['sole'+i],D=K.clone().sub(H),U=F.clone().sub(K)
 rest.push({H,F,up:atan2(D.x,-D.y),lo:atan2(U.x,-U.y),l1:hypot(D.x,D.y),l2:hypot(U.x,U.y)})
 }
 let tail=bone('tail','pelvis',fox?562:1000,613,-72),tip=bone('tip','tail',406,696,-185),end=bone('end','tip',287,829,-105)
 let cloth=bone('cloth','body',fox?559:951,368,fox?-48:0),lower=bone('lower','pelvis',609,540,0)
 let light=bone('light','body',fox?577:934,560,94),pouch=bone('pouch','body',1001,583,92)
 const meshByMat=new Map(),eyelids=[]
 // Assign each separate sewn panel to its own leg, even where the two overlap.
 function panels(g,part){
 const a=g.attributes.position,idx=g.index.array
 let roots=Int32Array.from({length:a.count},(_,i)=>i),sx=new Float32Array(a.count),count=new Int32Array(a.count),top=new Float32Array(a.count).fill(9),bot=new Float32Array(a.count).fill(-9)
 const find=i=>{while(roots[i]!==i)i=roots[i]=roots[roots[i]];return i}
 for(let i=0;i<idx.length;i+=3){let r=find(idx[i]);roots[find(idx[i+1])]=r;roots[find(idx[i+2])]=r}
 for(let i=0;i<a.count;i++){let r=find(i);sx[r]+=a.getX(i);count[r]++;top[r]=min(top[r],a.getY(i));bot[r]=max(bot[r],a.getY(i))}
 return Int8Array.from(roots,(_,i)=>{let r=find(i);if(part!=='Bloomers'){
 let lowY=933-top[r]*496,highY=933-bot[r]*496
 if(!fox&&part==='Arm.L')return highY<353&&count[r]>105?1:0
 return lowY>526||highY>(fox?476:503)?1:0
 }
 return sx[r]/count[r]*500+X0<(fox?578:994)?0:1})
 }
 const allBones=(part,X,Y,Z,panel)=>{
 let x=X*500+X0,y=933-Y*500*cs+Z*500*cw,z=Z*500
 switch(part){
 case 'Head':return ['skull']
 case 'Ear.L':return ['earA']
 case 'Ear.R':return fox?['earB']:['earB','flop',ease(1063,1145,x)]
 case 'Tunic':return y>600&&z<-69?['tail']:['body']
 case 'Brush':return x>=387?['tail','tip',ease(490,379,x)]:['tip','end',ease(376,241,x)]
 case 'Scarf':return ['body','cloth',ease(567,426,x)]
 case 'Skirt':return ['pelvis','lower',ease(539,667,y)]
 case 'Mantle':case 'Cape':case 'Dew':return ['body','cloth',ease(403,621,y)]
 case 'Letter':return ['body','pouch',ease(532,605,y)]
 case 'Lantern':case 'Pendant':return ['body','light',ease(548,598,y)]
 case 'Obi':case 'Waist':return ['pelvis','body',.6]
 case 'Foot.L':case 'Foot.R':{
 let i=part.endsWith('L')?0:1
 if(y<818)return ['thigh'+i,'shin'+i,ease(fox?751:765,fox?809:807,y)]
 return ['shin'+i,'sole'+i,ease((i?850:868),(i?897:901),y)]
 }
 case 'Bloomers':{
   let i=panel
   if(y<741)return ['pelvis','thigh'+i,ease(fox?615:569,fox?716:701,y)]
   return ['thigh'+i,'shin'+i,ease(fox?748:762,fox?824:824,y)*.61]
 }
 case 'Arm.L':case 'Arm.R':{
   let i=part.endsWith('L')?0:1
   let t=panel?(!fox&&!i?ease(463,426,y):ease(i?455:444,i?489:478,y)):0
   return ['shoulder'+i,'elbow'+i,t]
 }
 case 'Hand.L':return ['elbow0']
 default:return ['body']
 }
 }
 // Preserve the atlas vertices while assigning skin weights in character space.
 for(let o of model.children){
 let part=o.name.slice(model.name.length+1)
 for(let m of o.children){
 const g=m.geometry,a=g.attributes.position,n=a.count
 const index=new Uint16Array(n*4),weight=new Float32Array(n*4)
 const isEye=part==='Head'&&m.material.name.endsWith('glass')
 let panel=(part==='Bloomers'||part.startsWith('Arm.'))?panels(g,part):null
 let blink=isEye?new Float32Array(n*3):null
 for(let i=0;i<n;i++){
 let x=a.getX(i),y=a.getY(i),z=a.getZ(i)
 let [b1,b2,t=0,b3,t2=0]=allBones(part,x,y,z,panel?.[i]),s=i*4
 index[s]=ids[b1];index[s+1]=ids[b2]||0;index[s+2]=ids[b3]||0
 weight[s]=max(0,1-t-t2);weight[s+1]=t;weight[s+2]=t2
 if(isEye){
 let px=x*500+X0,py=933-y*500*cs+z*500*cw
 let mid=fox?(px<701?267+.079*(px-630):247-.59*(px-720)):(px<926?245+.29*(px-880):281+.15*(px-970))
 let affected=fox?py<261||px<688:py<276||px>939
 if(affected){
 blink[3*i+1]=(py-mid)*.00194
 blink[3*i+2]=-.009
 }
 }
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(index,4))
 g.setAttribute('skinWeight',new T.BufferAttribute(weight,4))
 if(isEye){
 g.morphTargetsRelative=true;g.morphAttributes.position=[new T.BufferAttribute(blink,3)]
 }
 let key=m.material.name+(isEye?'|eye':'')
 if(!meshByMat.has(key))meshByMat.set(key,{mat:m.material,geo:[],isEye})
 meshByMat.get(key).geo.push(g)
 if((fox?part==='Arm.L':part==='Hand.L')&&m.material.name.endsWith('felt')){
 meshByMat.get(key).geo.push(matchPaw(g,fox,where,ids.elbow1))
 }
 }}
 const skel=new T.Skeleton(bones)
 root.updateMatrixWorld(true);skel.calculateInverses()
 for(let {mat,geo,isEye} of meshByMat.values()){
 let g=geo.length===1?geo[0]:mergeGeometries(geo)
 if(!g)throw Error('Merge failed for '+mat.name)
 let skin=new T.SkinnedMesh(g,mat);skin.frustumCulled=false;skin.bind(skel,new T.Matrix4())
 if(isEye)eyelids.push(skin)
 root.add(skin)
 if(geo.length>1)geo.forEach(g=>g.dispose())
 }
 const chest0=hip.position.clone(),B0=body.position.clone()
 const lightHome=light.position.clone(),pouchHome=pouch.position.clone()
 const hand=new T.Vector3()

 // The neutral sculpture faces the viewer. Use spatial IK so feet support the
 // body along the local forward axis, independently of the current world yaw.
 const Q=T.Quaternion,axisY=new V(0,1,0),v0=new V(),v1=new V(),knee=new V(),u=new V(),tmp=new V()
 const aQ=new Q(),bQ=new Q(),cQ=new Q(),desired=new Q(),neutral=new Q(),eu=new T.Euler()
 const arms=[fox?where(524,557,84):where(897,345,82),fox?where(696,561,17):where(1026,565,-51)]
 for(let i=0;i<2;i++){
 let r=rest[i],K=home['shin'+i]
 r.A=K.clone().sub(r.H);r.B=r.F.clone().sub(K)
 r.L=r.A.length();r.M=r.B.length()
 r.A.normalize();r.B.normalize()
 r.S=home['elbow'+i].clone().sub(home['shoulder'+i]).normalize()
 r.E=arms[i].clone().sub(home['elbow'+i]).normalize()
 let centre=fox?(i?where(694,561,8):where(522,558,87)):(i?where(1021,576,-54):where(898,347,84))
 r.palm=centre.sub(home['elbow'+i])
 r.lower=r.palm.length();r.upper=home['elbow'+i].distanceTo(home['shoulder'+i])
 r.palm.normalize()
 }
 function leg(i,x,y,z,dy,roll,weight){
 let {A,B,L,M,H}=rest[i]
 v0.set(x-H.x,y-H.y-dy,z-H.z)
 let length=clamp(v0.length(),abs(L-M)+.018,L+M-.00005),span=(L*L+length*length-M*M)/(2*length)
 v0.setLength(length)
 u.set(i?.105:-.105,0,1)
 u.addScaledVector(v0,-u.dot(v0)/(length*length)).normalize()
 knee.copy(v0).multiplyScalar(span/length).addScaledVector(u,sqrt(max(0,L*L-span*span)))
 v1.copy(v0).sub(knee)
 aQ.setFromUnitVectors(A,knee.normalize())
 bQ.setFromUnitVectors(B,v1.normalize())
 cQ.copy(aQ).invert().multiply(bQ)
 thigh[i].quaternion.copy(neutral).slerp(aQ,weight)
 shin[i].quaternion.copy(neutral).slerp(cQ,weight)
 // Straighten the splayed paws gradually in flight.
 desired.setFromEuler(eu.set(roll,(i?-1:1)*(fox?.89:.84),0,'YXZ'))
 cQ.copy(bQ).invert().multiply(desired)
 sole[i].quaternion.copy(neutral).slerp(cQ,weight)
 }
 function arm(i,swing,bend,splay,weight,reach){
 let r=rest[i],side=i?1:-1
 v0.set(side*splay,-cos(swing),sin(swing)).normalize()
 v1.set(side*(.105+reach),-cos(swing+bend),sin(swing+bend)).normalize()
 aQ.setFromUnitVectors(r.S,v0)
 bQ.setFromUnitVectors(r.E,v1)
 // Never interpolate through the inverted elbow of the rabbit's lifted paw.
 cQ.copy(aQ).invert().multiply(bQ)
 shoulder[i].quaternion.copy(neutral).slerp(aQ,weight)
 elbow[i].quaternion.copy(neutral).slerp(cQ,weight)
 }
 // Two-bone IK in the current rib cage frame. Place the centre of each
 // paw on the horizontal rail even as the torso rocks under the hinge.
 function lockGrip(i,weight){
 let {S,palm,upper:L,lower:M}=rest[i],side=i?1:-1
 let q=body.quaternion
 v0.set(side*.248,lampH/1.138,barOffset/1.138).applyAxisAngle(axisY,sign*.105)
 v0.sub(hip.position).sub(body.position).applyQuaternion(cQ.copy(q).invert()).sub(shoulder[i].position)
 let len=clamp(v0.length(),abs(L-M)+.008,L+M-.00001),d=(len*len+L*L-M*M)/(2*len)
 v0.setLength(len)
 u.set(side*.765,-1,-.075)
 u.addScaledVector(v0,-u.dot(v0)/(len*len)).normalize()
 knee.copy(v0).multiplyScalar(d/len).addScaledVector(u,sqrt(max(0,L*L-d*d)))
 v1.copy(v0).sub(knee)
 aQ.setFromUnitVectors(S,knee.normalize())
 bQ.setFromUnitVectors(palm,v1.normalize())
 cQ.copy(aQ).invert().multiply(bQ)
 shoulder[i].quaternion.slerp(aQ,weight)
 elbow[i].quaternion.slerp(cQ,weight)
 }
 let phase=0,walk=0,air=0,land=0,run=0,skill=0,pose=0,swish=0,turn=0,lean=0,yaw=0,grip=0,arc=0
 const stepAngle=(x,y)=>atan2(sin(y-x),cos(y-x))
 const src=arms[fox?1:0].clone().sub(home[fox?'elbow1':'elbow0'])
 const lantern=new T.Vector3(),lampPoint=(fox?where(552,653,151):where(935,570,112)).sub(home.light)
 const foots=[new V(),new V()]
 function animate(p,t,dt,portrait=false){
 let speed=hypot(p.vx||0,p.vz||0),bearing=p.angle??(p.face>0?PI*.5:-PI*.5),target=clamp(speed/4.88)
 if(p.teleport){
 air=0;land=0;walk=0;lean=0;turn=0;run=0;phase=0;grip=0;arc=0;p.teleport=false;swish=0;skill=0
 yaw=bearing;pose=portrait?0:1
 }
 grip=damp(grip,p.hang?1:0,p.hang?22:15,dt)
 arc=damp(arc,p.swing||0,9.71,dt)
 let idle=t*(fox?2.98:3.23)+(fox?.4:2.85),breath=sin(idle)
 if(p.land){land=min(1,p.land/8.15);if(p.land>4.4)phase=phase>.5?.607:.107;p.land=0}
 land*=exp(-dt*12)
 let delta=stepAngle(yaw,bearing),twist=clamp(delta,-1,1)
 yaw+=clamp(delta*(1-exp(-dt*21)),-dt*21,dt*21)
 turn=damp(turn,twist,9,dt)
 walk=damp(walk,p.floor?target:0,p.floor?17:21,dt)
 air=damp(air,p.floor?0:1,p.floor?32:18,dt)
 run=damp(run,target,12,dt);skill=damp(skill,p.cast?1:0,p.cast?16:7.5,dt)
 pose=damp(pose,portrait?0:1,8,dt)
 lean=damp(lean,target,13,dt)
 swish=damp(swish,clamp(p.vy*.117,-1,1),8,dt)
 // Stride length includes the world scale. Swing interval contains both aerial phases.
 if(p.floor)phase=(phase+dt*speed/2.13)%1
 let cycle=sin((phase+.06)*tau),bounce=-cos((phase-.18)*2*tau),lift=clamp((p.vy+1)/8,-1,1)
 let tuck=air*(1-Math.pow(abs(lift),1.75)),brake=(p.brake||0)/.13
 let dy=breath*.008-.022*pose-walk*(.066-(fox?.039:.048)*bounce)-.105*land-.057*tuck-.012*run-.034*brake
 hip.position.copy(chest0);hip.position.y+=dy
 hip.position.x+=.02*walk*sin(phase*tau)
 root.rotation.y=(p.spin!=null?mix(sign*.041,yaw-sign*.105,pose)+p.spin:portrait?(p.stageYaw||0)+sign*.041:yaw-sign*.105)
 root.scale.set(1,1,1)
 body.rotation.set(.157*lean+.071*lift*air+.19*land+.063*skill-.12*brake,-.141*cycle*walk+.17*turn,
 .009*breath-.13*turn*run+.062*cycle*walk,'YXZ')
 body.position.copy(B0);body.position.y+=.009*breath+.013*walk*bounce
 // The original sculpt already includes a three-quarter turn and a pronounced
 // head tilt. Correct the baked eye line before layering the live animation.
 const restYaw=fox?mix(-.246,-.412,pose):mix(.166,.226,pose)
 const level=fox?-.27:.306
 skull.rotation.set((fox?.017:.004)+.01*breath-.102*swish-.093*lean-.07*land-(p.gaze||0)*.427+(p.talking?.037*sin(t*8.11):0),
 restYaw+.028*cos(idle*.39)+.041*cycle*walk+.212*twist,
 level+sign*(.004*sin(idle*.62)+.007*breath+.042*skill-.016*lean)+.045*turn-.028*walk*cycle+sign*(p.talking?.048*sin(t*4.15):0),'YXZ')
 if(p.rowing){
 let force=p.power||0,a=p.oar||0
 body.rotation.x+=.137+.193*force*cos(a-.34)
 body.rotation.y+=sign*.201*force*sin(a)
 body.rotation.z-=sign*(.071+force*.113*sin(a-.51))+p.bank*.88
 skull.rotation.x-=force*.162*cos(a-.34)
 skull.rotation.y-=sign*.189*force*sin(a)
 hip.position.y-=.039+force*.051*(1+sin(a))
 }
 let ride=p.surf||0,tilt=p.bank||0,dash=p.dash||0
 if(dash){
 body.rotation.x+=dash*.496
 body.rotation.z-=dash*.069*sign
 skull.rotation.x-=dash*.247
 skull.rotation.y+=dash*sign*.21
 }
 if(ride){
 body.rotation.z+=tilt*.523
 body.rotation.x+=ride*(.157+.034*sin(t*3.83))-(p.airPitch||0)*.59
 skull.rotation.z-=tilt*.466
 skull.rotation.y+=tilt*.371
 skull.rotation.x-=ride*.096
 hip.position.y-=ride*.063
 dy-=ride*.063
 }
 if(grip>.001){
 body.rotation.x=mix(body.rotation.x,.046-arc*.235,grip)
 body.rotation.z*=1-grip*.759
 skull.rotation.x=mix(skull.rotation.x,-.164+arc*.093,grip)
 }
 let flutter=sin(idle*1.8)+sin(idle*2.63)*.45
 e1.rotation.z=.029*flutter+sign*(.095*land-.046*swish)+.08*turn
 e2.rotation.z=.026*cos(idle*1.66)+sign*(.11*land-.04*swish)+.085*turn
 e1.rotation.x=walk*.164*sin(phase*2*tau-.45)+.171*land-.18*swish-.243*lean
 e2.rotation.x=walk*.128*sin(phase*2*tau-.91)+.136*land-.151*swish-.216*lean
 flop.rotation.z=.052*sin(idle*1.25)+.17*swish-.19*land-.12*walk*sin(phase*2*tau-.61)-.084*turn
 flop.rotation.x=.18*swish+.17*walk*cycle
 if(!fox)tail.position.z=home.tail.z-chest0.z+pose*.078
 tail.rotation.set(0,fox?-.714*pose+.112*sin(idle*.54)+.189*walk*cycle-.405*turn:0,
 fox?-.079+.047*sin(idle*.69)-run*.37-.157*land+.109*swish+walk*.091*cos(phase*2*tau-.83):.052*breath,'YXZ')
 tip.rotation.z=fox?.062*cos(idle*.87)+.094*swish+.11*walk*cos(phase*tau-1.2)-.16*lean:0
 tip.rotation.y=.111*cos(idle*.6)+.2*walk*sin(phase*tau-1.7)-.21*turn
 end.rotation.z=fox?.097*sin(idle*1.01)+walk*.108*cos(phase*tau-1.49):0
 cloth.rotation.z=fox?.093*sin(idle*1.61)+.158*swish+.117*walk*sin(phase*2*tau-.7)+.095*lean:-.03*sin(idle)-.04*turn
 cloth.rotation.y=(fox?-.72:0)*pose+.091*cos(idle*.88)+.12*walk*cycle-.15*turn
 cloth.rotation.x=fox?0:.12*run-.096*swish-.067*walk*bounce
 lower.rotation.x=-lean*.097+.063*swish
 if(ride){
 cloth.rotation.x+=(fox?.103:.186)*ride
 cloth.rotation.z+=ride*(.094+.063*sin(13*t))
 e1.rotation.x-=ride*(.232+.056*cos(11*t));e2.rotation.x-=ride*(.31+.07*sin(7*t))
 tail.rotation.z-=ride*(.323+.082*sin(6.7*t))
 }
 if(grip>.001){
 e1.rotation.x-=grip*.189;e2.rotation.x-=grip*.257
 cloth.rotation.z+=grip*.257*cos(3.483*t)
 tail.rotation.z-=grip*(.591-.419*arc)
 tip.rotation.y+=grip*.272*sin(t*3.16-.693)
 }
 if(dash){
 tail.rotation.z-=dash*.516;tip.rotation.z-=dash*.127
 e1.rotation.x-=dash*.396;e2.rotation.x-=dash*.482
 cloth.rotation.x+=dash*.233;cloth.rotation.z+=dash*.208
 }
 light.rotation.z=sign*(walk*.275*sin(phase*tau-1.3)+.21*swish+.061*sin(idle*1.3))-.2*turn
 light.rotation.x=-.122*lean-.166*walk*bounce
 pouch.rotation.z=-.17*walk*cos(phase*tau)-.12*swish+.042*breath
 for(let i=0;i<2;i++){
 let q=(phase+i*.5)%1,side=i?1:-1,{F,H}=rest[i]
 let push=clamp((q-.356)/.644),footLift=sin(PI*push)
 let ret=push*(1-push)*(1-2*push)
 let sweep=q<.356?.334-1.876*q:-.334+.668*ease(0,1,push)-.74*ret
 let x=H.x+side*(.054-.017*walk+.029*air)
 let y=F.y+(fox?.169:.188)*walk*footLift**1.56
 let z=.022+.032*side+walk*sweep
 let ax=i?-.277:.257,ay=F.y+(i?.121:.089)+(i?.106:.061)*lift+tuck*.078
 let extend=max(ease(-.7,-6,p.vy)*air,min(1,land*1.87))
 z=mix(z,ax*(1-extend*.53),air)
 y=mix(y,ay-(ay-F.y)*.906*extend,air)
 let bend=.41*footLift*walk+.22*air*(i?1:-1)*(1-.68*extend)+.175*swish*(1-.77*extend)
 if(grip>.001){
 let pump=.246*arc+.096*sin(2.93*t)
 z=mix(z,pump+side*.142+.006,grip)
 y=mix(y,F.y+.156+abs(pump)*.412+side*.052,grip)
 bend=mix(bend,.237-.721*pump,grip)
 }
 if(dash){
 z=mix(z,i?-.475:.227,dash)
 y=mix(y,F.y+(i?.288:.305),dash)
 bend=mix(bend,i?-.58:.29,dash)
 }
 leg(i,x+side*.077*ride,y,z-side*.142*ride,dy,bend,pose)
 let rhythm=cos((phase-.12)*tau)
 let swing=walk*side*rhythm*(fox?.974:.86)-.219*walk+.58*air*side-.063*breath
 let elbowBend=.34+walk*.93+.36*air+.11*land
 let splay=(fox?.45:.47)+.21*walk+1.66*air+.131*land
 let wide=air*.86
 if(dash){
 swing=mix(swing,i?1.763:-.942,dash)
 splay=mix(splay,i?.726:.987,dash)
 wide=mix(wide,i?.274:.624,dash)
 elbowBend=mix(elbowBend,i?.336:.891,dash)
 }
 if(ride){swing+=ride*(side*.371+.173*sin(t*3));splay+=ride*2.136;wide+=ride*(1.769+side*.396*sin(t*2.376))}
 if(p.wings){splay+=p.wings*3.6;wide+=p.wings*4.1;swing+=p.wings*.49}
 if(fox&&i===1){
 swing=mix(swing,1.55,skill);elbowBend=mix(elbowBend,.65,skill);splay=mix(splay,.6,skill);wide=mix(wide,.45,skill)
 }else if(!fox){
 swing=mix(swing,1.06,skill);elbowBend=mix(elbowBend,1.13,skill);splay=mix(splay,1.41,skill);wide=mix(wide,1.14,skill)
 }else{swing-=.67*skill;splay+=.74*skill;wide+=.52*skill}
 if(grip>.001){
 swing=mix(swing,1.546+arc*.135,grip)
 elbowBend=mix(elbowBend,.815,grip)
 splay=mix(splay,.72,grip)
 wide=mix(wide,-.082,grip)
 }
 if(p.rowing){
 const force=p.power||0,a=p.oar||0,outer=fox?i===1:i===0
 swing=(outer?.886:.984)+force*(outer?.392:.317)*cos(a+.146)
 elbowBend=(outer?.618:.817)+force*.163*sin(a)
 splay=outer?1.11:.132
 wide=outer?.792:-.167
 }
 arm(i,swing,elbowBend,splay,Math.max(pose,p.wave&&i===(fox?1:0)?p.wave:0),wide)
 if(grip>.0001)lockGrip(i,grip)
 }
 // The belt hook swings forward over the raised knee. Measure knee elevation
 // in pelvis space to keep the same clearance as the character changes heading.
 let lead=fox?0:1
 tmp.copy(shin[lead].position).applyQuaternion(thigh[lead].quaternion).add(thigh[lead].position)
 let ahead=ease(.083,.345,tmp.z)*ease(-.492,-.124,tmp.y)
 let kick=max(lean,air*.734,land),draw=max(air*.91,ahead,land,lean*.81)
 let swing=clamp(.055+draw*.67+.246*ahead+.16*skill)*pose
 if(fox){
 light.rotation.x=-.943*swing-.063*walk*bounce+.038*swish
 light.position.copy(lightHome)
 light.position.z+=pose*(.015+.057*kick+.049*ahead+.026*land)
 light.position.y+=pose*(.006+.025*kick+.014*land)
 lower.rotation.x-=.154*draw
 }else{
 pouch.position.copy(pouchHome)
 pouch.position.z+=pose*(.014+.07*draw+.086*ahead)
 pouch.position.x+=pose*(.016+.056*draw+.044*ahead)
 pouch.position.y+=pose*(.021*draw+.045*ahead)
 pouch.rotation.x=-.57*swing+.083*swish
 light.position.copy(lightHome)
 light.position.z+=pose*(.01+.069*draw+.044*ahead)
 light.rotation.x=-.39*swing
 }
 let blink=(t+(fox?1.73:.39))%(fox?4.25:3.64)
 for(let skin of eyelids)skin.morphTargetInfluences[0]=.986*ease(0,.074,blink)*(1-ease(.09,.177,blink))
 root.updateWorldMatrix(true,true)
 hand.copy(src).applyMatrix4(elbow[fox?1:0].matrixWorld)
 lantern.copy(lampPoint).applyMatrix4(light.matrixWorld)
 for(let i=0;i<2;i++)foots[i].setFromMatrixPosition(sole[i].matrixWorld)
 }
 return {root,animate,hand,lantern,foots,bones,joints,sign,skel}
}
