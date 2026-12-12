import * as T from 'three'
import {put,makeGroup,colors as C,rv} from './craft'
import {building,twin,dyes} from './scenery'
const {sin,cos,PI}=Math
const ink=['#8b301f','#0c535d','#2a2435','#4c3030']
const edge=['#ffd292','#85fff1','#e6b774','#ffc888']
// Text is painted on the prop itself, including the thin double border of the seal.
export function letter(root,x,y,z,w,h,i=2,style=0){
 let canvas=document.createElement('canvas')
 let tall=style===0?256:168
 canvas.height=tall;canvas.width=Math.min(896,Math.round(w/h*tall))
 let c=canvas.getContext('2d'),u=canvas.width,v=canvas.height
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 let g=new T.PlaneGeometry(w,h),mat=new T.MeshBasicMaterial({map:tex,transparent:style===0,depthWrite:style!==0,side:T.DoubleSide})
 let plate=put(root,new T.Mesh(g,mat),x,y,z)
 plate.userData.disposeTexture=true
 if(style===0)plate.renderOrder=2
 let prev=''
 function change(s,sel=false,dim=false){
 let id=s+' '+sel+' '+dim
 if(prev===id)return
 prev=id
 c.clearRect(0,0,u,v)
 let bg=ink[i],fg=edge[i]
 c.fillStyle=sel?fg:bg;c.strokeStyle=sel?bg:fg
 if(style===0){
 let r=u*.49
 c.lineWidth=u*.018
 c.beginPath();c.arc(u/2,v/2,r,0,2*PI);c.fill();c.stroke()
 c.lineWidth=u*.007
 c.beginPath();c.arc(u/2,v/2,r-.042*u,0,2*PI);c.stroke()
 c.fillStyle=sel?bg:fg
 for(let a=0;a<4;a++)for(let b of [-1,0,1]){
 let rad=a*PI*.5+PI*.25+.081*b
 c.beginPath();c.arc(u*.5+u*.4*sin(rad),v*.5+v*.4*cos(rad),b?2:4,0,PI*2);c.fill()
 }
 }else{
 c.fillRect(0,0,u,v);c.lineWidth=5;c.strokeRect(6,6,u-12,v-12);c.lineWidth=1.5;c.strokeRect(15,15,u-30,v-30)
 }
 c.fillStyle=sel?bg:'#ffedb0'
 c.textAlign='center';c.textBaseline='middle'
 let size=style===0?v*.579:v*.657
 c.font='bold '+size+'px KaiTi, STKaiti, SimSun, serif'
 c.fillText(s,u*.501,v*.529,u*(style===0?.715:.851))
 mat.color.setScalar(dim?.463:1)
 tex.needsUpdate=true
 }
 return {plate,change}
}
export function scroll(b,g,x,y,z,w,d,i=2){
 const c=i===2?C.gold:twin[i]
 b.box(x,y-.23,z,w-.08,.318,d-.147,C.bark,.032,1)
 b.box(x,y-.104,z,w-.232,.2,d-.08,0xd6ae78,.04,4)
 b.box(x,y-.047,z,w-.504,.106,d-.211,i===2?0x925247:i?0x156365:0xa03923,0,4)
 for(let s of [-1,1]){
 let X=x+s*(w*.5-.095)
 b.pillar(X,y-.033,z,.147,.147,d+.173,C.bronze,12,3,[PI*.5,0,0])
 b.box(x,y+.016,z+s*(d*.5-.22),w-.521,.014,.036,C.gold,0,3)
 b.box(x,y+.007,z+s*(d*.5-.332),w-.521,.01,.013,c,0,5.751)
 for(let l of [-1,1]){
 b.pillar(X,y-.033,z+l*d*.5,.173,.173,.212,C.gold,10,3,[PI*.5,0,0])
 b.box(X-.431*s,y+.018,z+l*(d*.5-.501),.18,.031,.18,c,.008,6.48,[0,.785,0])
 g.at(X-.431*s,y+.074,z+l*(d*.5-.501),1.166,c,.497)
 }
 }
}
export function agate(b,x,y,z,i,r=1){
 b.pillar(x,y+.021,z,r,r,.061,0x272638,32,4)
 b.ring(x,y+.047,z,r,.032,C.brass,3)
 b.ring(x,y+.051,z,r*.906,.018,twin[i]||C.gold,5.924)
 for(let k=0;k<8;k++){
 let a=k*PI/4
 b.box(x+sin(a)*r*.768,y+.051,z+cos(a)*r*.768,r*.095,.018,r*.094,C.brass,0,4,[0,a+PI*.25,0])
 }
}
