import {recital} from './moon-step'
const {sin,cos,PI}=Math
const tau=2*PI
export const motions=[
 {name:'LeafRide',frames:204,label:'踏叶'},
 {name:'Glide',frames:156,label:'滑翔'},
 {name:'KiteBank',frames:252,label:'乘风'},
 {name:'LanternSwing',frames:230,label:'荡灯'},
 {name:'MoonDash',frames:180,label:'踏光'}
]
export function extraPose(p,j,t){
 let spec=motions[j]
 p.dash=p.surf=p.bank=p.wings=p.airPitch=p.swing=p.ropeZ=0;p.hang=false
 if(!spec)return 0
 let f=t*tau*60/spec.frames
 if(j===0){
 p.surf=1;p.bank=.32*sin(f)+.093*sin(3*f)
 p.vy=0
 return .063*cos(2*f)
 }
 if(j===4){
 let o=recital(t),prev=recital(t-1/60)
 p.dash=o.dash;p.floor=o.floor;p.vy=(o.y-prev.y)*60
 p.vz=(o.z-prev.z)*60;p.angle=o.yaw
 p.ropeZ=o.z
 if(o.floor&&!prev.floor)p.land=7.78
 return o.y
 }
 if(j===3){
 let L=7.46/1.138,A=.749,omega=tau*60/spec.frames
 // Third harmonic correction follows the actual 7.46 m pendulum.
 let a=A*(sin(f)+A*A/192*(sin(f)+sin(3*f)))
 let u=A*omega*(cos(f)+A*A/192*(cos(f)+3*cos(3*f)))
 p.floor=null;p.hang=true;p.swing=a;p.vz=L*cos(a)*u;p.vy=L*sin(a)*u
 p.ropeZ=L*sin(a)
 return L*(1-cos(a))
 }
 p.wings=1
 if(j===1){
 p.airPitch=.074*sin(2*f);p.bank=.143*sin(f)
 p.floor=null;p.vy=-1.678;p.vz=4.026
 return .16*sin(f)+.038*sin(2*f)
 }
 p.surf=1;p.vy=0
 p.bank=.489*sin(f)+.061*sin(3*f)
 p.airPitch=.183*cos(2*f)
 return .215*cos(f)+.039*sin(3*f)
}
// Local prop transforms are shared by the turntable and the independent GLB files.
export function setSail(wing,p,t,weight=1){
 let z=-.518
 wing({x:0,y:-.128,z,px:0,py:-.128,pz:z,angle:0,bank:p.bank,airPitch:p.airPitch},t,1,weight,.852)
}
export function setLeaf(deck,p,t){
 deck.rotation.set(-.033+.027*sin(t*3.46),Math.PI-p.bank*.421,-p.bank*.157+.019*sin(4.62*t))
 deck.position.y=-.028
 deck.scale.setScalar(.879)
}
