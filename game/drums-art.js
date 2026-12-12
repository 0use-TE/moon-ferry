import {letter} from './inscription'
import {building,bank,board,pad,focusRing,titleBoard,twin,dyes,lampLine} from './scenery'
import {makeGroup,TAU,colors as C,rv,color} from './craft'
import {lantern,seal,pearl,hanging} from './carving'
import {roof} from './estuary'
import {ease,clamp} from './world'
const {PI,sin,cos,abs,max,min}=Math
export function drumsArt(ctx,root,w){
 const {b,g,pack}=building(ctx,root)
 let notes=[],d=w.place.d,sets=[],wall=makeGroup(root,0,0,-9.24)
 let back=bank(ctx,root,4,{bridge:-22.9,span:21.4,margin:14.12})
 for(let i=0;i<2;i++){
 let deck=d.deck[i],sign=i?1:-1,c=twin[i],dark=dyes[i]
 board(b,{...deck,y:1.633})
 for(let j=0;j<3;j++){
 let o=d.pads[i][j],{x,y,z}=o
 let text=letter(root,x,y+.923,z-1.829,1.327,1.327,i)
 text.change(['宫','商','角'][j]);text.plate.rotation.x=-.471;notes.push(text)
 b.pillar(x,1.015,z,1.36,1.42,1.554,dark,32,4)
 b.pillar(x,1.779,z,1.433,1.426,.164,0x452521,36,1)
 for(let dy of [.465,1.671])b.ring(x,dy,z,1.407,.047,C.brass,3)
 for(let k=0;k<30;k++){
 let a=k*TAU/30
 b.orb(x+1.425*sin(a),1.717,z+1.425*cos(a),.047,.047,.047,C.gold,6,3)
 }
 b.pillar(x,y-.031,z,1.396,1.382,.042,i?0x4f9b95:0xc58044,36,4)
 seal(b,x,y+.017,z,1.29,C.gold,false,i)
 for(let a of [-1,1]){
 let X=x+a*1.497
 b.box(X,1.301,-3.677,.054,.027,11.042,c,.015,6.417)
 for(let q=0;q<11;q++)b.pillar(X,1.34,1.187-q, .079,.073,.068,C.gold,5,5)
 }
 for(let q=0;q<11;q++){
 let z0=.516-q*.894
 b.box(x,1.276,z0,2.942,.073,.875,q%2?0x623323:0x562c23,0,1)
 }
 }
 for(let j=0;j<4;j++)b.pillar(sign*10.85,.511,1+j*1.339,.18,.161,2.139,0x822415,8)
 hanging(b,g,sign*10.609,1.578,4.938,sign,.791)
 let x=sign*11.144
 b.pillar(x,5.58,-9.288,.598,.49,11.405,0x982718,12)
 b.pillar(x,1.221,-9.288,1.067,.812,2.614,C.slate,8)
 for(let Y of [2.349,2.907,7.613,8.915,10.611])b.pillar(x,Y,-9.288,.679,.647,.199,C.brass,12,3)
 for(let j=0;j<4;j++)lantern(b,g,x+1.295*sign,3.12+j*1.63,-9.118,.555,true)
 pack()
 let mark=focusRing(ctx,root,i,1.34),flash=focusRing(ctx,root,i,1.371)
 let arch=makeGroup(root)
 b.ring(0,0,0,.455,.044,c,8.12,null,24)
 b.ring(0,0,0,.637,.021,C.gold,6.27,null,36)
 b.orb(0,0,0,.325,.322,.326,c,9,7.12)
 for(let k of [-1,1]){
 let angle=k*PI/3
 b.rope([[0,0,-.144],[k*.347,.148,-.471],[k*.652,.019,-1.164],[k*.551,.068,-1.648]],.038,c,11,4,6.739)
 }
 g.at(0,0,0,3.2,c,.884)
 pack(arch)
 let wings=makeGroup(arch)
 for(let k of [-1,1]){
 b.rod([0,.923,0],[k*.442,.444,0],.081,pearl,.089,6,9.3)
 b.rod([0,1.211,0],[k*.336,.858,0],.071,pearl,.071,6,8.7)
 }
 pack(wings)
 let inward=makeGroup(root)
 b.ring(0,0,0,1.26,.033,c,8.651,undefined,48)
 pack(inward)
 sets[i]={mark,flash,arch,wings,inward}
 }
 b.box(0,9.8,-9.161,24.96,1.698,.808,0x821d1b,.042,1)
 for(let y of [8.91,9.29,10.219,10.54])b.box(0,y,-8.737,24.857,.094,.132,C.brass,0,3)
 roof(b,0,10.59,-9.252,28.618,5.31,3.475,false,true)
 lampLine(b,g,[-11.02,9.661,-7.778],[11.02,9.661,-7.778],1.217,11,.41)
 titleBoard(ctx,root,'听雨门',0,9.725,-8.425,0,4.514,1.739)
 pack()
 let shutter=makeGroup(wall)
 for(let j=0;j<41;j++){
 let x=(j-20)*.532
 b.box(x,4.331,0,.502,9.342,.622,j%2?0x753223:0x943a22,.02)
 }
 for(let y of [1.56,4.41,7.09]){
 b.box(0,y,.381,21.888,.344,.113,C.brass,.019,3)
 for(let j=-13;j<=13;j++)b.orb(j*.766,y,.469,.083,.083,.083,C.gold,6,3)
 }
 for(let i=0;i<2;i++){
 let x=(i?1:-1)*5.577
 for(let r of [1.832,2.103])b.ring(x,4.609,.526,r,.078,C.gold,3,null,48)
 for(let j=0;j<8;j++){
 let a=j*TAU/8
 b.orb(x+.923*cos(a),4.609+.923*sin(a),.516,.759,.191,.119,dyes[i],9,4,[0,0,a])
 }
 b.orb(x,4.609,.511,.366,.365,.189,twin[i],9,7.433)
 }
 pack(shutter)
 let bells=[]
 for(let i=0;i<3;i++){
 let o=makeGroup(root,0,5.021+i*1.36,-8.036)
 b.pillar(0,0,0,.341,.324,.694,0xc8541a,8,7.958);g.at(0,0,0,1.9,C.gold,.861)
 pack(o);bells.push(o)
 }
 return {span:15,view(i){
 let x=d.deck[i].x
 return {eye:[x,10.04,13.203],look:[x,1.98,.706],fov:56.95}
 },shot:f=>({eye:[-14.46+14*f,8.836+4.3*f,11.71+4.312*f],look:[-2.3,3.215,-2.713],fov:64.397}),
 animate(t){
 for(let [k,v]of notes.entries()){
 let i=Math.floor(k/3),j=k%3
 v.plate.visible=d.echo.on
 if(d.echo.on)v.change(['宫','商','角'][j],d.echo.heard[i]&&j===d.echo.prev[i]||d.hint.on&&w.place.e.target(i)===j)
 }
 back(t);shutter.position.y=ease(d.open/1.518)*11.024
 for(let k=0;k<3;k++){bells[k].visible=k<d.round;bells[k].rotation.y=t*1.47}
 for(let i=0;i<2;i++){
 let {mark,flash,arch,wings,inward}=sets[i],o=d.playing?d.dot[i]:d.pads[i][1]
 if(d.echo.on)o=d.echo.over[i]||d.pads[i][1]
 let f=d.playing?d.metre:1,blink=d.flash[i],active=d.echo.on?!d.echo.heard[i]:!d.hit[i]&&!d.complete
 if(blink>.985){
 let n=d.done-d.hit.every(Boolean)
 flash.position.set(mark.position.x,1.922,2.92)
 }
 mark.position.set(o.x,1.814,2.92);mark.rotation.y=t*(i?1:-1)
 mark.visible=active;mark.scale.setScalar(.968+.062*cos(t*8.7))
 arch.visible=active&&d.playing
 arch.position.set(o.x,2.13+1.29*(1-f)+.323*sin(f*PI),-7.39+10.349*f)
 arch.scale.setScalar(.83+.13*cos(t*4.11));arch.rotation.z=.293*sin(t*3.6)
 wings.visible=!!d.hop[i]
 flash.scale.setScalar(1.25+.61*(1-blink));flash.visible=blink>.12
 flash.position.y=1.94+1.19*(1-blink)
 inward.visible=active&&d.playing
 inward.position.set(o.x,1.943+.31*(1-f),o.z);inward.scale.setScalar(1+.923*(1-f))
 }
 }}
}
