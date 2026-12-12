// A chapter has eleven stops. Rooms are checkpoints within the same stop.
export const paths=[
 [null,'words','swing','dragon'],
 [null,'lily','deep'],
 ['voyage',null],
 [null,'festival'],
 [null,'roofs'],
 [null,'loom','tower'],
 [null],
 [null,'prism','glacier'],
 [null,'kite'],
 [null,'whale'],
 [null]
]
export const segmentNames={
 words:'连字桥',swing:'悬灯渡',dragon:'舞龙点花',lily:'莲泉',deep:'夜光洞',
 festival:'汤圆大会',roofs:'鼓上飞檐',loom:'抬灯廊',tower:'钟楼',prism:'牵月桥',
 glacier:'冰川竞速',kite:'追纸鸢',whale:'鲸背邮局',voyage:'激流行舟'
}
export const roomStage=Object.fromEntries(paths.flatMap((a,id)=>a.filter(Boolean).map(r=>[r,id])))
export function firstRoom(id){
 let room=paths[id][0]
 return room?{room}:null
}
export function nextRoom(id,room){
 let p=paths[id],index=p.indexOf(room)
 if(index<0||index+1>=p.length)return null
 return p[index+1]??{end:true}
}

// Optional single-scene starts belong to the eleven existing levels.
// -1 means the full level. A nonnegative value indexes its own path.
const firstScenes=['隔岸点灯','水上升降','放灯仪式','逛灯市','雨中合奏','水车接力','追萤河','月光镜','风谷滑翔','传信飞行','唤灯鲤']
const openingGoals=[
 '跑到光圈长按跳跃，点灯为伙伴开路。','烬跳上莲台，汐留在码头唤潮。','船尾唤潮，船头点灯，最后回船中会合。',
 '找齐蜂蜡和莲心，到月字台交换。','跟随音符换位，长按和音，遇高音跳起。','转动亮起的铜轮，送搭档坐吊篮过河。',
 '左右滑，跳过倒木，接住岸边的萤火。','转动发亮的镜子，让两道月光照到月盘。',
 '乘风滑翔，记得帮搭档打开风道。','按住跳跃键靠近风环，遇到信封就传信。','躲开涟漪，替伙伴撑盾，唤醒灯鲤。'
]
const shortGoals={
 words:'照着提示选字，按互动盖印。',swing:'相互点灯，跃起抓绳，荡向对岸。',dragon:'让龙身扫过火花，跳起顶高处的龙珠。',
 lily:'把两朵莲花推回花印，跟着喷泉起跳。',deep:'潜过水母群，用声波唤醒洞里的灯。',
 voyage:'跟着节奏合桨，冲过加速带，跃过横木。',festival:'一人左右，一人前后，把汤圆滚进花印。',
 roofs:'借鼓面弹起，敲锣开路，撑伞收铃。',loom:'往同一侧移灯，点亮铜环后跳过栈桥。',
 tower:'踩齿轮、躲钟摆，借弹簧登顶敲钟。',prism:'长按跳跃，踏着亮圈收下两枚月晶。',
 glacier:'踩亮加速带，跳过横木，空中转体。',kite:'抓住彩带，荡过峡谷，去风车坡放飞。',
 whale:'搭乘鲸鱼的水柱，跃起投出纸飞机。'
}
export const roomName=(id,part)=>segmentNames[paths[id][part]]||firstScenes[id]
export const roomGoal=(id,part)=>shortGoals[paths[id][part]]||openingGoals[id]
export const startAt=(id,part=-1)=>{
 if(part===-1)return firstRoom(id)
 let room=paths[id][part]
 return room?{room}:id===2?{end:true}:null
}
export function resultText(id,room,scores){
 let times=scores.glacier
 if(room==='glacier'&&times)return '烬 '+times[0].toFixed(2)+' 秒　汐 '+times[1].toFixed(2)+' 秒'
 if(room==='voyage'&&scores.voyage)return '合桨 '+scores.voyage.sync+' 次　灯火 '+scores.voyage.lights
 const stat=room||({4:'drums',6:'stream',9:'cloud',10:'guardian'})[id]
 let title={drums:'准拍',stream:'合拍',cloud:'双环',guardian:'无伤',dragon:'火花',lily:'推莲',deep:'珍珠',festival:'花印',roofs:'铃音',prism:'踏光',kite:'风羽',whale:'投信'}[stat]
 return title&&scores[stat]!=null?title+' '+scores[stat]:''
}
