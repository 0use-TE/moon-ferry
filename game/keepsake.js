// Writes are mirrored in memory. A blocked or full browser storage area can
// still support the pause menu, both modes, key bindings and this session.
const key='river.moon.ferry.story2.'
const temporary=new Map()
let writable=true
export function persistent(){return writable}
export function load(k){
 let raw=temporary.get(k)
 if(writable||raw===undefined)try{
  const saved=localStorage.getItem(key+k)
  raw=saved
 }catch{writable=false}
 try{return raw==null?null:JSON.parse(raw)}catch{return null}
}
export function save(k,v){
 let raw=JSON.stringify(v)
 temporary.set(k,raw)
 if(writable)try{localStorage.setItem(key+k,raw)}catch{writable=false}
}
