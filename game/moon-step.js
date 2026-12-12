// A single source for the interactive jump, gallery, light trail and exported motion.
const {sin,cos,PI,min,max}=Math
export const crossing=4.973
export const stepSpan=crossing/1.54
export const top=t=>{t=min(1,max(0,t));return 5.442*t*(1-t)}
export const dashTime=quick=>quick?.397:.476
export const dashRise=(t,quick)=>(.923+(quick?.219:0))*sin(t*PI)
export const advance=t=>1-(1-t)**1.76
function smooth(t){t=min(1,max(0,t));return t*t*(3-2*t)}
export const weight=u=>smooth(u*6.4)*smooth((1-u)*2.179)
// Two jumps over the same gap with a turn on each platform. Pass through the
// apex of the second jump without accelerating to show both ways of crossing.
export function recital(t){
 let stage=((t*60%180)+180)%180,second=stage>=90
 let f=stage%90,age=(f-13)/60,quick=!second,launch=quick?1/6:19/60
 let u=min(1,max(0,(age-launch)/dashTime(quick))),dir=quick?1:-1
 let tilt=PI*smooth((f-62)/21)+(quick?0:PI)
 let y=0,z=-stepSpan*.5
 if(age>0&&age<=launch){
 y=top(age/.691)/1.54
 z+=.458*sin(age*PI/.691)/1.54
 }else if(age>launch){
 y=(top(launch/.691)*(1-u)+dashRise(u,quick))/1.54
 let start=z+.458*sin(launch*PI/.691)/1.54
 z=start+(stepSpan*.5-start)*advance(u)
 }
 return {y,z:z*dir,yaw:tilt,dash:weight(u),floor:age<=0||u===1}
}
