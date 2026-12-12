// Original pentatonic theme. Strings and air are synthesized locally by Web Audio.
const {sin,PI,pow,exp,max,min}=Math
const TAU=2*PI,freq=n=>440*pow(2,(n-69)/12)
let seed=649208
const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
const phrases=[
 [69,2,76,1,78,1,81,3,78,1],[76,2,74,1,73,1,69,4],
 [66,2,69,1,73,1,74,3,76,1],[69,4,0,2,64,1,66,1],
 [69,2,76,2,81,2,83,1,81,1],[78,2,76,1,74,1,76,4],
 [73,1,74,1,76,1,78,1,74,2,71,2],[69,6,0,2],
 [76,3,78,1,81,2,83,2],[85,3,83,1,81,2,78,2],
 [74,2,76,1,74,1,71,3,69,1],[66,4,0,2,64,2],
 [69,3,73,1,76,2,78,2],[81,2,78,1,76,1,74,3,73,1],
 [71,2,73,1,74,1,76,2,64,2],[69,5,0,3]
]
const chords=[[45,52,57,61],[42,49,57,61],[38,45,54,57],[45,52,57,61],[45,52,59,61],[42,49,57,64],[38,45,54,59],[45,52,57,64],[38,45,54,59],[40,47,56,62],[42,49,57,64],[38,45,54,59],[45,52,57,61],[38,45,54,57],[40,47,56,62],[45,52,59,61]]
export function score(){
 let ac=null,master,music,fx,reverb,white,muted=false,paused=false,when=0,bar=0,mode=0,notes=new Map(),buffers=new Map(),buses
 let room='',nextBubble=0
 const curve=(g,t,a,b,d)=>{g.setValueAtTime(a,t);g.exponentialRampToValueAtTime(b,t+d)}
 function open(){
 if(ac){
 if(ac.state==='suspended')ac.resume().catch(()=>{})
 return
 }
 try{
 ac=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'})
 master=ac.createGain();master.gain.value=muted?0:.73
 let limiter=ac.createDynamicsCompressor()
 limiter.threshold.value=-11;limiter.knee.value=19;limiter.ratio.value=7;limiter.attack.value=.009;limiter.release.value=.23
 master.connect(limiter);limiter.connect(ac.destination)
 music=ac.createGain();fx=ac.createGain();music.gain.value=.54;fx.gain.value=.69
 music.connect(master);fx.connect(master)
 reverb=ac.createConvolver()
 let ir=ac.createBuffer(2,ac.sampleRate*2.74,ac.sampleRate)
 for(let i=0;i<2;i++){let data=ir.getChannelData(i)
 for(let j=0;j<data.length;j++)data[j]=noise()*pow(1-j/data.length,3.92)*(j<ac.sampleRate*.019?.1:1)
 }
 reverb.buffer=ir;let wet=ac.createGain();wet.gain.value=.278;music.connect(reverb);fx.connect(reverb);reverb.connect(wet);wet.connect(master)
 white=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate)
 let p=white.getChannelData(0)
 for(let i=0;i<p.length;i++)p[i]=noise()
 for(let [center,vol,f] of [[1200,.021,.19],[334,.025,.23],[3400,.004,.51]]){
 let src=ac.createBufferSource(),filter=ac.createBiquadFilter(),a=ac.createGain(),lfo=ac.createOscillator(),gain=ac.createGain()
 src.buffer=white;src.loop=true;filter.type='bandpass';filter.frequency.value=center;filter.Q.value=.89
 a.gain.value=vol;lfo.frequency.value=f;gain.gain.value=vol*.44;lfo.connect(gain);gain.connect(a.gain)
 src.connect(filter);filter.connect(a);a.connect(music);src.start(0,Math.random());lfo.start()
 }
 when=ac.currentTime+.13
 ac.resume().catch(()=>{})
 }catch(e){ac=null}
 }
 function attach(src,gain,bus,time,volume,pan=0){
 let v=ac.createGain();v.gain.value=volume
 src.connect(gain);gain.connect(v)
 if(pan&&ac.createStereoPanner){let p=ac.createStereoPanner();p.pan.value=pan;v.connect(p);p.connect(bus)}
 else v.connect(bus)
 }
 function pluck(note,t,vol=.19,bus=music,pan=0,soft=false){
 let base=soft?45:Math.round((note-45)/12)*12+45
 let id=base+1000*Number(soft)
 if(!buffers.has(id)){
 let hz=freq(base),length=soft?3.67:2.841,rate=24000
 let ar=ac.createBuffer(1,Math.round(rate*length),rate)
 let data=ar.getChannelData(0)
 let table=new Float32Array(4096)
 for(let j=0;j<table.length;j++)table[j]=sin(j*TAU/table.length)
 let phase=0,scale=hz*4096/rate,d=soft?.89:1.52,volume=.66
 let gain=exp(-d/rate),partials=[1,.39,.171,.124,.091,.069]
 const steps=[1,exp(-1.5/rate),exp(-2.67/rate),exp(-6.53/rate),exp(-11/rate),exp(-141/rate)]
 for(let j=0;j<data.length;j++){
 let u=j/rate,a=phase+22*table[Math.floor(j*4.5*4096/rate)&4095]
 let sig=table[a&4095]+partials[1]*table[(a*2.004)&4095]+partials[2]*table[(a*3.012+118)&4095]+partials[3]*table[(a*4.037)&4095]
 if(!soft)sig+=partials[5]*noise()+partials[4]*table[(a*6.164)&4095]
 data[j]=sig*volume*min(1,u/(soft?.122:.006),(length-u)*4)
 phase+=scale;volume*=gain
 for(let k=1;k<6;k++)partials[k]*=steps[k]
 }
 buffers.set(id,ar)
 }
 let n=ac.createBufferSource();n.buffer=buffers.get(id);n.playbackRate.value=pow(2,(note-base)/12)
 attach(n,ac.createGain(),bus,t,vol,pan);n.start(t)
 }
 function hum(hz,end,t,duration,level,bus=fx,shape='sine',rise=.009,pan=0){
 let osc=ac.createOscillator(),a=ac.createGain()
 osc.type=shape;curve(osc.frequency,t,hz,end,duration)
 a.gain.setValueAtTime(.0001,t);a.gain.linearRampToValueAtTime(level,t+rise);a.gain.exponentialRampToValueAtTime(.0001,t+duration)
 attach(osc,a,bus,t,1,pan);osc.start(t);osc.stop(t+duration+.02)
 }
 function wind(hz,end,t,d,level,pan=0){
 let fl=ac.createBiquadFilter(),src=ac.createBufferSource(),v=ac.createGain()
 src.buffer=white;fl.type='bandpass';fl.Q.value=1.15
 curve(fl.frequency,t,hz,end,d)
 v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(level,t+.013);v.gain.exponentialRampToValueAtTime(.00011,t+d)
 src.connect(fl);attach(fl,v,fx,t,1,pan)
 src.start(t,Math.random());src.stop(t+d+.003)
 }
 function chime(m,t,v=.151,pan=0){
 let f=freq(m)
 hum(f,f*.999,t,1.25,v,fx,'sine',.006,pan)
 hum(f*2.007,f*2.004,t,1.01,v*.47,fx,'sine',.006,pan)
 hum(f*3.96,f*3.936,t,.481,v*.23,fx,'sine',.005,pan)
 }
 // A breath and two quiet harmonics give the high passages their own voice.
 function flute(m,t,len,vol,pan){
 const f=freq(m),d=min(1.812,max(.182,len))
 for(let k of [1,2,3]){
 let osc=ac.createOscillator(),env=ac.createGain(),lfo=ac.createOscillator(),depth=ac.createGain()
 osc.frequency.setValueAtTime(f*k*.986,t)
 osc.frequency.exponentialRampToValueAtTime(f*k,t+.058)
 lfo.frequency.value=4.528+.284*k
 depth.gain.value=f*k*.00314
 lfo.connect(depth);depth.connect(osc.frequency)
 env.gain.setValueAtTime(.0001,t);env.gain.linearRampToValueAtTime(vol*(k===1?1:k===2?.217:.059),t+.064)
 env.gain.exponentialRampToValueAtTime(vol*(k===1?.552:k===2?.101:.037),t+d*.684)
 env.gain.exponentialRampToValueAtTime(.0001,t+d+.139)
 attach(osc,env,music,t,1,pan)
 lfo.start(t);osc.start(t);lfo.stop(t+d+.141);osc.stop(t+d+.143)
 }
 }
 function phrase(number,t){
 if(mode===4&&!room)return .5
 const race=room==='glacier',parade=room==='dragon',kitchen=room==='festival',roof=room==='roofs'
 const cave=room==='deep',air=room==='whale',clock=room==='tower'
 let fast=mode===6||mode===9&&!air||mode===10||race||parade||kitchen||roof
 let breath=mode===8||mode===9||mode===7&&!race&&number%4<2||mode===2||cave
 let k=(number+(mode*3)%16)%16,c=chords[k],len=fast?(mode===10?.277:.297):mode===2?.334:.385,mel=phrases[k]
 if(cave||air){
 // A low answering voice and a very sparse upper line leave space for the
 // pearl pickups in the cave and the little paper planes on the whale.
 len=cave?.469:.427
 let bass=freq(c[0])
 hum(bass*.999,bass*1.001,t,len*8,.171,music,'sine',.447,-.38)
 pluck(c[2]+12,t+.182,.149,music,.33,true)
 for(let j of [0,3,5]){
 let f=freq(c[j%4]+24)
 hum(f,f*.996,t+j*len,1.539,.087,music,'sine',.072,sin(j)*.47)
 }
 if(air||number%2===0)flute(mel[0]-12,t+len,1.71,.128,.297)
 if(air){
 hum(bass*1.49,bass*1.98,t+2*len,1.97,.091,music,'sine',.571,-.28)
 hum(bass*1.99,bass*1.483,t+5*len,1.46,.075,music,'sine',.239,-.247)
 }
 return len*8
 }
 if(clock){
 for(let j=0;j<8;j++){
 let hi=(j%2===0),f=hi?1379:988
 hum(f,f*.78,t+j*len,.042,.051,music,'triangle',.002,hi?.46:-.46)
 }
 if(number%4===0)hum(330,328,t,2.41,.088,music,'sine',.01,-.36)
 }
 if(parade||roof||race){
 len=parade?.243:race?.224:.282
 for(let j of race?[0,2,4,6]:[0,3,4,7]){
 let tm=t+j*len
 hum(j%2?267:191,62,tm,.274,.106,music,'sine',.004,.1)
 if(race)pluck(c[j%3]+36,tm+.037,.038,music,.338)
 }
 }
 if(kitchen){
 len=.267
 for(let j of [1,3,6])pluck(c[j%3]+24,t+len*(j+.313),.116,music,-.39)
 }
 if(mode===3||mode===5){
 for(let z of [0,4])hum(128+z*16,67,t+z*len,.391,.101,music,'sine',.008)
 }
 if(mode===7&&!race||mode===8){
 for(let z of [0,3,5])pluck(c[(z+1)%4]+24,t+z*len+.034,.048,music,-.404)
 }
 if(fast){
 for(let z of [0,3,4,6])hum(z===0?132:161,58,t+z*len,.328,z===0?.153:.097,music)
 for(let z of [1,2,5,7])pluck(c[z%3]+12,t+z*len+.016,.142,music,.22)
 }
 pluck(c[0],t,.231,music,-.12,true)
 pluck(c[0]+12,t+.034,.12,music,.213,true)
 let pattern=mode===2||fast?[0,2,3,1,2,3,2,1]:[0,1,3,-1,2,-1,1,3]
 for(let j=0;j<8;j++)if(pattern[j]>=0)pluck(c[pattern[j]]+(j===7?12:0),t+j*len+noise()*.006,.081+((8-j)%4)*.009,music,sin(j*2.872)*.58)
 let u=0
 for(let j=0;j<mel.length;j+=2){
 let m=mel[j],beats=mel[j+1]
 if(m){
 let when=t+u*len+.013,d=beats*len
 if(breath)flute(m,when+.017,d*.942,j===0?.158:.12,-.254)
 pluck(m,when,breath?.067:j===0?.184:.141,music,.145)
 if((number%32)>=16||beats>=3){
 let f=freq(m)*.5
 hum(f*.987,f*1.006,when,d*1.32,.086,music,'sine',min(.187,d*.381),-.39)
 hum(f*1.99,f*2.011,when+.003,d*.981,.026,music,'sine',min(.159,d*.312),-.4)
 }
 }
 u+=beats
 }
 return len*8
 }
 function pump(){
 if(!ac||ac.state!=='running')return
 if(room==='deep'&&!muted&&!paused&&ac.currentTime>nextBubble){
 let f=286+noise()*97
 for(let j=0;j<3;j++)hum(f*(1+j*.3),f*(1.2+j*.45),ac.currentTime+.041+j*.092,.122,.048,music,'sine',.014,noise()*.61)
 nextBubble=ac.currentTime+1.51+.821*noise()
 }
 if(when<ac.currentTime-.12)when=ac.currentTime+.03
 if(when<ac.currentTime+.34)when+=phrase(bar++,when)
 }
 function play(e){
 if(!ac||muted)return
 let {type,i,n}=typeof e==='string'?{type:e}:e,t=ac.currentTime+.008,pan=i===0?-.38:i===1?.38:0
 if(room==='voyage'&&type==='splash'){
 // A paddle stroke should not be as loud as a fall into the river.
 wind(869,173,t,.392,.116,pan)
 wind(2820,821,t+.058,.331,.059,pan)
 hum(174,101,t,.192,.053,fx,'sine',.008,pan)
 return
 }
 if(room==='deep'&&type==='return'){
 if(n===1)hum(407,713,t,.165,.044,fx,'sine',.019,pan)
 return
 }
 if(room==='dragon'&&type==='beacon'){
 hum(148,53,t,.33,.249,fx,'sine',.006,pan)
 wind(756,197,t+.027,.395,.169,pan)
 return
 }
 if(room==='festival'&&type==='land'){
 hum(323,144,t,.187,.161,fx,'sine',.004,pan)
 hum(147,233,t+.061,.176,.094,fx,'sine',.009,pan)
 return
 }
 if(room==='glacier'&&type==='land'){
 wind(3737,609,t,.435,.139,pan)
 hum(113,75,t,.165,.084,fx,'sine',.01,pan)
 return
 }
 switch(type){
 case 'wet':wind(901,145,t,.651,.17,pan);hum(282,125,t,.312,.061);break
 case 'swell':wind(342,1779,t,.97,.217);hum(91,62,t,1.44,.173);break
 case 'warn':chime(83,t,.052,pan);break
 case 'breathe':
 hum(109,164,t,1.694,.164,fx,'sine',.487)
 hum(211,322,t+.068,1.484,.054,fx,'sine',.363)
 wind(94,584,t,1.472,.211)
 ;[57,62,69,76].forEach((v,k)=>pluck(v,t+.15*k,.12,fx,0,true));break
 case 'pearl':chime(n+12,t,.104,pan);pluck(n,t,.164,fx,pan);break
 case 'whiff':wind(211,1600,t,.813,.275,pan);hum(441,880,t,.53,.064);break
 case 'count':pluck(n,t,.164,fx,0,true);hum(i?261:149,68,t,.31,i?.058:.101);wind(4200,1520,t,.119,.04);break
 case 'rhythm':hum(i?171:113,54,t,.512,.286,fx,'sine',.003,pan);pluck(n,t,.34,fx,pan);chime(n+12,t+.084,.064,pan);break
 case 'late':pluck(64,t,.072,fx);break
 case 'gong':hum(128,115,t,1.94,.181);[45,57,64,69,73,76].forEach((v,j)=>chime(v,t+.058*j,.079));break
 case 'page':hum(280,438,t,.107,.058);break
 case 'start':case 'complete':[57,64,69,76].forEach((m,k)=>chime(m,t+.114*k,.104));break
 case 'final':[45,52,57,61,64,69,76,81].forEach((m,k)=>{pluck(m,t+.138*k,.191,fx);if(k>2)chime(m,t+.138*k,.077)});break
 case 'swap':pluck(69,t,.106,fx,pan);pluck(76,t+.063,.106,fx,-pan);break
 case 'jump':wind(528,2400,t,.249,.097,pan);hum(i?330:230,i?716:580,t,.29,.052,fx,'sine',.009,pan);break
 case 'step':wind(i?1251:861,268,t,.11,.083,pan);hum(i?193:151,91,t,.11,.059,fx,'sine',.006,pan);break
 case 'land':wind(940,183,t,.21,.118,pan);hum(141,61,t,.25,.13,fx,'sine',.006,pan);break
 case 'skid':wind(1811,492,t,.169,.088,pan);break
 case 'splash':
 wind(1431,92,t,.881,.367,pan);wind(4230,1200,t+.11,.624,.134,pan)
 for(let k=0;k<7;k++){let f=349+noise()*170;hum(f,f*1.74,t+.092+k*.047,.188,.047,fx,'sine',.016,pan)}
 break
 case 'return':chime(74,t,.068,pan);chime(78,t+.127,.058,pan);break
 case 'cast':wind(i?762:392,i?4910:1886,t,.623,.158,pan);pluck(i?76:69,t,.151,fx,pan);break
 case 'rise':case 'sink':wind(181,681,t,1.1,.154,pan);(type==='rise'?[64,69,73,76]:[76,73,69,64]).forEach((n,k)=>pluck(n,t+k*.193,.106,fx,pan));break
 case 'grow':chime(i?81:76,t,.106,pan);wind(821,1962,t,.423,.074,pan);break
 case 'gem':case 'beacon':(type==='gem'?[81,88,93]:[52,64,76]).forEach((n,k)=>chime(n,t+.086*k,.104,pan));break
 }
 }
 function gain(){if(ac){master.gain.setTargetAtTime(muted?0:.721,ac.currentTime,.05);music.gain.setTargetAtTime(paused?.184:.563,ac.currentTime,.076)}}
 return {open,play,pump,mute(v){muted=v;gain()},pause(v){paused=v;gain()},level(k,r=''){mode=k;room=r||'';nextBubble=0},
 get active(){return ac?.state||'silent'}}
}
