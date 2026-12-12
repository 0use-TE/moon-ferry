import {makeGroup,TAU,colors as C} from './craft'
import {building,twin,focusRing,dyes} from './scenery'
import {ease} from './world'
import {letter,agate} from './inscription'
const {cos,sin,PI}=Math
export function waterGears(ctx,root,w){
 let d=w.place.d,c=d.cogs,rack=makeGroup(root)
 let {b,g,pack}=building(ctx,rack),parts=[]
 b.box(0,.021,-.076,15.228,.124,3.692,C.bark,.038)
 b.box(0,.091,-.076,14.942,.071,3.514,0x452936,.029,4)
 for(let a of [-1,1])b.box(0,.137,-.076+a*1.666,14.735,.042,.04,C.brass,.012,3)
 b.box(0,1.42,-2.551,15.509,3.377,.766,0x522820,.152)
 for(let y of [.132,2.851]){
 b.box(0,y,-2.166,15.471,.089,.083,C.brass,.021,3)
 b.box(0,y-.136,-2.166,15.471,.033,.074,C.gold,.001,3)
 }
 pack()
 for(let n=0;n<6;n++){
 let i=n<3?0:1,x=(n-2.5)*2.45
 agate(b,x,.139,.762,i,1.048)
 b.pillar(x,1.484,-2.02,1.089,1.089,.151,dyes[i],36,3,[PI*.5,0,0])
 let num=letter(rack,x,.198,1.466,.682,.682,i)
 num.plate.rotation.x=-PI*.5;num.change(''+(n+1))
 pack()
 let disk=makeGroup(rack,x,1.486,-1.692)
 let gold=i?0xdcb060:0xffcd78
 for(let r of [1.03,.806,.47])b.ring(0,0,0,r,r===1.03?.109:.041,gold,3,null,36)
 for(let k=0;k<14;k++){
 let a=TAU*(k+(n%2)*.5)/14
 b.box(1.19*sin(a),1.19*cos(a),0,.226,.328,.221,C.brass,.038,3,[0,0,-a])
 if(k%2===0)b.rod([.197*sin(a),.197*cos(a),0],[.968*sin(a),.968*cos(a),0],.069,0xb16e32,.104,6,3)
 }
 let c0=twin[i]
 b.pillar(0,0,.146,.263,.209,.291,0x421c18,18,3,[PI*.5,0,0])
 b.rod([0,-.537,.321],[0,.586,.321],.067,c0,.088,8,7.142)
 for(let v of [-1,1])b.rod([v*.36,.348,.321],[0,.76,.321],.078,c0,.064,8,7.631)
 b.orb(0,0,.349,.128,.128,.128,C.gold,8,6.773)
 pack(disk)
 let shine=makeGroup(rack,x,1.486,-1.441)
 b.ring(0,0,0,.921,.038,0xffed81,8,undefined,36)
 // The indicator is a separate luminous ring, with its plane facing the levers.
 shine.rotation.x=PI*.5
 g.at(0,.028,.683,1.91,C.gold,.537)
 pack(shine)
 parts.push({disk,shine})
 }
 let rings=[0,1].map(i=>focusRing(ctx,rack,i,1.126))
 return {view:()=>({eye:[0,11.935,c.ground.z+13.423],look:[0,2.232,c.ground.z-.805],fov:44.972}),draw(t){
 rack.visible=c.on
 if(!c.on)return
 rack.position.set(0,c.ground.y,c.ground.z)
 rack.scale.y=1-.991*ease((c.chime-.301)/.421)
 for(let [j,o]of parts.entries()){
 o.disk.rotation.z=-c.smooth[j]*PI*.5;o.shine.visible=!c.read[j]&&Math.abs(c.turn[j]-c.smooth[j])<.19
 }
 for(let i=0;i<2;i++){
 let o=c.hint.on?w.place.gear.want(i):c.over[i],rim=rings[i]
 rim.visible=!!o
 if(o){rim.position.set(o.x,.139,.762);rim.rotation.y=t*.6}
 }
 }}
}
