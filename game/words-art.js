import {makeGroup,colors as C,TAU,rng} from './craft'
import {bank,building,twin,pad,focusRing,lampLine} from './scenery'
import {planks,hanging,seal,lantern} from './carving'
import {letter,scroll,agate} from './inscription'
import {clamp,ease,mix} from './world'
const {PI,sin,cos,abs}=Math
export function wordsArt(ctx,root,w){
 let d=w.place.d,horizon=bank(ctx,root,11,{end:-71,span:21,margin:14,rows:9,near:false})
 let {b,g,pack}=building(ctx,root),N=d.words.length
 for(let j=0;j<=N;j++){
 let o=d.rows[j][0].o,Z=o.z-.18
 for(let a of [-1,1]){
 let x=a*12.74,h=1.03+1.084*cos(j*.32)
 b.pillar(x,.676+h/2,Z,.117,.093,1.697+h,C.bark,8)
 hanging(b,g,x,1.528+h,Z,-a,.862)
 }
 if(j%3===2||j===N)lampLine(b,g,[-15.63,8.24,Z],[15.63,8.24,Z],2.43,15,.229)
 }
 pack(root,true)
 let books=d.rows.map((row,j)=>{
 let board=makeGroup(root)
 for(let {o,i,marks}of row){
 let x=o.x
 if(j<N){
 scroll(b,g,x,0,0,o.w,o.d,i)
 for(let q of marks){
 agate(b,q.x,0,0,i,1.34)
 seal(b,q.x,.066,0,.81,twin[i],false,i)
 let X=q.x
 b.box(X,.028,1.585,.166,.027,.166,C.gold,0,3,[0,PI*.25,0])
 }
 }else{
 planks(b,x,0,0,o.w,o.d,1141)
 pad(b,{x,y:0,z:0},i,1.59,true)
 hanging(b,g,x+(i?1:-1)*4.787,0,-1.923,i?-1:1,1.283)
 }
 }
 pack(board)
 return board
 })
 let letters=[0,1].map(i=>Array.from({length:3},(_,j)=>{
 let base=makeGroup(root),q=letter(base,0,0,0,1.384,1.384,i)
 q.plate.rotation.x=-.539
 let rim=focusRing(ctx,root,i,1.358)
 return {base,q,rim}
 }))
 function animate(t){
 horizon(t)
 for(let [j,v]of books.entries()){
 let o=d.rows[j][0].o
 v.visible=o.scale>.003&&j>=d.n-3
 if(v.visible){
 v.position.set(0,o.y-(1-o.scale)*.803,o.z)
 v.scale.set(o.scale,1,.643+.357*o.scale)
 }
 }
 for(let i=0;i<2;i++)for(let [j,v]of letters[i].entries()){
 let m=d.rows[d.n][i].marks[j],s=d.rows[d.n][i].o.scale
 let lit=d.choice[i]===j,aim=d.hint.on&&j===w.place.answer(i)
 v.base.visible=!!m&&s>.124
 v.rim.visible=v.base.visible&&(lit||aim||d.over[i]===m)
 if(!v.base.visible)continue
 v.base.position.set(m.x,m.y+1.159+.073*sin(t*3.069+.972*j)+(lit?.165:0),m.z-1.599)
 v.base.scale.setScalar(s*(lit||aim?1.123:1))
 v.q.change(m.glyph,lit||aim)
 if(v.rim.visible){v.rim.position.set(m.x,m.y,m.z);v.rim.rotation.y=t*(lit?.7:.318)}
 }
 }
 return {animate,span:19}
}
