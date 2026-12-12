// Stable IDs keep earlier saves compatible. The boat (2) is the finale.
export const journey=[0,1,3,4,5,6,7,8,9,10,2]
export const count=journey.length
export const numberOf=id=>journey.indexOf(id)+1
export const nextStop=id=>journey[numberOf(id)]
export const folio=id=>String(numberOf(id)).padStart(2,'0')
const data=[
 ['隔岸','汐','烬，你看！桥下那盏灯，是不是我们的？','点亮两岸，荡过悬灯，舞龙追烟花。','在两人会合的石台中央起跳。'],
 ['借潮','烬','灯芯泡透了，咱们去借一朵水里的火。','乘莲台借火，潜进夜光洞唤醒水母。','跳上取火高台，在中央再跳一次。'],
 ['放河灯','汐','再划一程吧，天亮前还来得及。','合桨穿过桃林与石峡，在万灯河放灯。','登上纸船，船升起后在中央起跳。'],
 ['花灯集','烬','先修好灯。再吃一碗……不，两碗汤圆！','逛夜市换灯纸，摇晃大盘滚汤圆。','到烛火铺前，在地毯上起跳。'],
 ['听雨巷','汐','听，还是小时候那支曲子。','合着雨声敲鼓，撑伞飞过青瓦屋顶。','两人一起踩准 6 个鼓点。'],
 ['水车坊','烬','这次换我摇水车，你先上！','乘吊篮、抬花灯，踩着齿轮攀上钟楼。','汐在第二座码头的右踏板上起跳。'],
 ['追萤河','汐','别惊动它们。萤火虫在给我们带路。','踏叶追光，穿过竹林、晶洞和灯海。','两人同时接住同一排萤火，累计 10 次。'],
 ['折月台','烬','把月光接上，雪地就亮了。','转镜接月光，牵绳过桥，坐雪橇竞速。','让两座镜阵都亮起来。'],
 ['借东风','汐','糟了，纸鸢的线断了！快追！','乘风滑翔，追上纸鸢，抓住飘带过峡谷。','汐飞到第四座落脚岛，在中央起跳。'],
 ['云中信','烬','原来寄往云上的信，都在鲸鱼背上。','穿风环传信，搭上云鲸投递纸飞机。','共同穿环 7 次，传信 2 次。'],
 ['唤灯鲤','汐','别怕，我们带你回河里。','跳过涟漪接流光，为灯鲤配对金鳞。','两人都避开水波，接住 6 轮流光。']
]
export const scenes=data.map(([label,voice,line,goal,clue])=>({label,voice,line,goal,clue}))
export const acts=scenes.map(s=>s.label)
export const newRun=()=>({time:0,falls:0,gems:Array(count).fill(false),scores:{},splits:{}})
