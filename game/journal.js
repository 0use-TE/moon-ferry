import {save,load} from './keepsake.js'
import {journey,count} from './route.js'
import {firstRoom,roomStage,paths} from './adventure.js'
import {anchorState} from './anchors.js'
const schema=3
const slotKey=solo=>solo?'voyage.one':'voyage.two'
const suffix=part=>part>=0?'.'+part:''
const visitKey=(solo,id,part)=>'visit.'+(solo?1:2)+'.'+id+suffix(part)
const object=v=>v&&typeof v==='object'&&!Array.isArray(v)
const validTime=v=>Number.isFinite(v)&&v>=0
export function readRecord(d){
 if(!object(d)||!journey.includes(d.id)||!object(d.stats)||!Array.isArray(d.stats.gems)||d.stats.gems.length!==count)return null
 let {stats,id,resume}=d
 let room=object(resume)?resume.room:null
 if(room==='sluice')room='lily'
 if(room&&roomStage[room]!==id)return null
 // Rooms redesigned in this edition have different board sizes and indices.
 // Stay in the same room, retaining the campaign, both modes and its moons.
 if(room){
 if(d.schema!==schema||room!==resume.room)resume={room}
 }else if(id===2)resume=resume?.end?resume:firstRoom(id)
 else if(id===0||id===1)resume=resume?.shore===id&&Array.isArray(resume.at)?resume:null
 else if(d.schema!==schema||!object(resume))resume=null
 const part=d.practice&&Number.isInteger(d.part)&&d.part>=0&&d.part<paths[id].length?d.part:-1
 if(part>=0&&paths[id][part]!== (resume?.room??null))return null
 return {schema,id,part,updated:validTime(d.updated)?d.updated:0,stats:{time:validTime(stats.time)?stats.time:0,falls:validTime(stats.falls)?stats.falls:0,
  gems:stats.gems.map(Boolean),scores:object(stats.scores)?stats.scores:{},splits:object(stats.splits)?stats.splits:{}},
  solo:!!d.solo,practice:!!d.practice,resume}
}
const campaign=()=>readRecord(load('lantern'))
export function perMode(solo){
 let a=campaign()
 if(a&&a.solo===solo)return a
 let d=readRecord(load(slotKey(solo)))
 return d?.solo===solo?d:null
}
export function visit(solo,id,part=-1){
 let item=readRecord(load(visitKey(solo,id,part)))
 return item?.practice&&item.id===id&&item.part===part&&item.solo===solo?item:null
}
export function savepoint(){
 let p=load('lastSpot')
 let main=(p?.practice&&visit(!!p.solo,p.id,p.part))||campaign()||perMode(false)||perMode(true)
 if(main)return main
 let latest=null
 for(let solo of [false,true])for(let id of journey)for(let j=-1;j<paths[id].length;j++){
 let slot=visit(solo,id,j)
 if(slot&&(!latest||slot.updated>latest.updated))latest=slot
 }
 return latest
}
export const archive=()=>{let a=load('gems');return Array.isArray(a)&&a.length===count?a.map(Boolean):Array(count).fill(false)}
export function remember(stats){
 let old=archive(),now=old.map((had,i)=>had||!!stats.gems[i])
 if(now.some((v,i)=>old[i]!==v))save('gems',now)
}
export function legacy(){
 let d=campaign()
 if(d)save(slotKey(d.solo),d)
 for(let solo of [true,false]){
 let item=perMode(solo)
 if(item)remember(item.stats)
 }
}
export function checkpoint(w,s){
 let item={schema,updated:Date.now(),id:w.stage,stats:w.stats,solo:s.solo,practice:s.practice,part:s.part,resume:anchorState(w)}
 remember(w.stats)
 if(s.practice)save(visitKey(s.solo,w.stage,s.part),item)
 else{save(slotKey(s.solo),item);save('lantern',item)}
 save('lastSpot',s.practice?{practice:true,id:w.stage,part:s.part,solo:s.solo}:null)
}
export function best(solo,id,part=-1){let n=load('time.'+slotKey(solo)+'.'+id+suffix(part));return validTime(n)&&n>0?n:null}
export function cleared(w,s){
 let id=w.stage,t=w.stats.splits[id],pb=best(s.solo,id,s.part)
 if(validTime(t)&&t>0&&(!pb||t<pb))save('time.'+slotKey(s.solo)+'.'+id+suffix(s.part),t)
 remember(w.stats)
 if(s.practice){
 save(visitKey(s.solo,id,s.part),null);save('lastSpot',null)
 }else if(id===2){
 let other=perMode(!s.solo)
 save(slotKey(s.solo),null);save('lantern',other);save('lastSpot',null)
 }
 return !!pb&&t<pb
}
export function clockText(t){
 t=Math.floor(t||0)
 return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
}
