// Shared conventions for direct manipulation puzzles. Taps commit once.
// Holding the same button for a moment requests a hint and never resets progress.
export const stamp=(s,on=false)=>'<span class="stamp'+(on?' sel':'')+'">'+s+'</span>'
export function hints(n=2){
 let wait=Array(n).fill(0),revealed=0
 return {
   update(inputs,dt,allowed=true){
    revealed=Math.max(0,revealed-dt)
    for(let [i,k] of inputs.entries()){
     wait[i]=k.use&&allowed?wait[i]+dt:0
     if(wait[i]>1.08)revealed=7.19
    }
   },
   clear(){revealed=0;wait.fill(0)},
   prompt(t=6.1){revealed=t},
   get on(){return revealed>0}
 }
}
export function seek(actor,arr,radius=1.59){
 let answer=null,dist=radius
 for(let m of arr){
 let delta=Math.hypot(actor.x-m.x,actor.z-m.z)
 if(delta<dist){answer=m;dist=delta}
 }
 return answer
}
export function stepper(dt,k,time,threshold=.5){
 // The neutral position must be crossed to retrigger a direction.
 let x=Math.abs(k.x)>.44?Math.sign(k.x):0,z=Math.abs(k.z)>.44?Math.sign(k.z):0
 if(!x&&!z){time.latch=0;time.wait=0;return 0}
 let dir=Math.abs(k.z)>Math.abs(k.x)?(z>0?3:1):(x>0?2:4)
 time.wait=Math.max(0,(time.wait||0)-dt)
 if(dir!==time.latch||(!time.wait&&threshold)){
 time.wait=time.latch===dir?.178:threshold;time.latch=dir;return dir
 }
 return 0
}
