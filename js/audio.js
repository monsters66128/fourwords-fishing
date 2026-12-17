// Original melodies. Each bar has a bass note, chord and eight melody steps.
const soundtrack=(()=>{
 const prefs={music:48,water:34,fx:82,mute:false}
 try{
  const saved=JSON.parse(localStorage.fishingMix||'{}')
  for(const k of ['music','water','fx'])if(Number.isFinite(saved[k]))prefs[k]=Math.max(0,Math.min(100,saved[k]))
  prefs.mute=saved.mute===true
 }catch{}
 let ctx,channels,noise,scene=-2,step=0,next=0,timer,failed=false
 const tracks=[
  [124,[
   [48,52,55, 72,0,76,79,81,79,76,0],
   [43,47,50, 74,0,71,74,79,0,74,71],
   [45,48,52, 72,76,81,0,84,83,81,76],
   [41,45,48, 77,0,76,72,69,0,0,67],
   [48,52,55, 72,74,76,0,79,76,84,0],
   [50,53,57, 81,0,77,74,72,74,77,0],
   [43,47,50, 71,74,79,0,83,81,79,74],
   [48,52,55, 76,0,74,0,72,0,0,0]]],
  [96,[
   [45,48,52, 76,0,81,0,84,0,83,81],
   [41,45,48, 79,77,0,72,0,0,69,0],
   [48,52,55, 67,0,72,0,76,0,79,0],
   [43,47,50, 74,0,71,74,0,0,0,0],
   [45,48,52, 69,72,76,0,81,0,0,76],
   [50,53,57, 77,0,81,84,86,0,84,81],
   [40,44,47, 80,0,83,0,76,0,0,71],
   [45,48,52, 72,0,76,0,69,0,0,0]]],
  [144,[
   [38,41,45, 62,69,74,0,77,76,74,69],
   [34,38,41, 70,0,74,77,82,0,81,77],
   [36,40,43, 79,0,76,72,67,72,76,0],
   [33,37,40, 73,0,76,0,81,0,0,69],
   [38,41,45, 74,0,81,0,86,84,81,77],
   [43,46,50, 79,82,81,79,74,0,70,0],
   [33,37,40, 69,73,76,0,81,79,76,73],
   [38,41,45, 74,0,69,0,62,0,0,0]]]
 ]
 const hz=m=>440*2**((m-69)/12)
 function mix(){
  if(!channels)return
  for(const k of Object.keys(channels))channels[k].gain.setTargetAtTime(prefs.mute?0:prefs[k]/100,ctx.currentTime,.015)
 }
 function status(){
  const label=document.getElementById('audioState')
  if(label)label.textContent=failed?'無法啟動音訊，請檢查瀏覽器設定。':prefs.mute?'目前已靜音':ctx?.state==='running'?'音訊已啟動':'請按「試聽音效」啟動聲音'
 }
 function wake(){
  if(document.hidden)return
  try{
   if(!ctx||ctx.state==='closed'){
    const AC=window.AudioContext||window.webkitAudioContext
    if(!AC)throw Error('Web Audio unavailable')
    ctx=new AC()
    const out=ctx.createDynamicsCompressor()
    out.threshold.value=-10;out.ratio.value=5;out.knee.value=8
    out.connect(ctx.destination)
    channels={}
    for(const k of ['music','water','fx']){
     const g=ctx.createGain();g.gain.value=0;g.connect(out);channels[k]=g
    }
    noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
    const data=noise.getChannelData(0)
    for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
    mix()
    ctx.onstatechange=()=>{status();if(ctx.state==='running')pump()}
    clearInterval(timer);timer=setInterval(pump,70);scene=-2
   }
   failed=false
   if(ctx.state!=='running')ctx.resume().catch(()=>{failed=true;status()})
   status()
  }catch{failed=true;status()}
 }
 function play(source,bus,t,len,peak,attack=.012,filter=null){
  const g=ctx.createGain()
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(peak,t+attack)
  g.gain.exponentialRampToValueAtTime(.0001,t+len)
  if(filter){source.connect(filter);filter.connect(g)}else source.connect(g)
  g.connect(channels[bus]);source.start(t);source.stop(t+len+.01)
 }
 function note(bus,f,t,len,v,type='sine',end=f){
  const o=ctx.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t)
  if(end!==f)o.frequency.exponentialRampToValueAtTime(end,t+len)
  play(o,bus,t,len,v,Math.min(.014,len*.2))
 }
 function wash(bus,t,len,v,from,to,attack){
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter()
  s.buffer=noise;s.loop=true;f.type='bandpass';f.Q.value=.68
  f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,t+len)
  play(s,bus,t,len,v,attack,f)
 }
 function beat(id,i,t,dt){
  const bars=tracks[id][1],bar=bars[Math.floor(i/8)%bars.length],k=i%8,m=bar[k+3]
  if(m&&prefs.music){
   const len=dt*(bar[k+4]?2.1:3.8)
   note('music',hz(m),t,len,.205,id===1?'sine':'triangle')
   note('music',hz(m+12),t,.19,.046)
   if(id===1)note('music',hz(m),t+dt*1.5,.6,.05)
  }
  if(prefs.music){
   if(k%4===0)note('music',hz(bar[0]+(k===4?7:0)),t,dt*4,.19,'triangle')
   if(k%2===1)note('music',hz(bar[[1,2,0,2][(k-1)/2]]+12),t,dt*2,.105)
   if(id!==1&&k%4===0)note('music',142,t,.19,.14,'sine',48)
   if(k%4===2)wash('music',t,.1,.065,5100,2600,.004)
  }
  if(prefs.water){
   if(i%16===0)wash('water',t,dt*22,id===0?.33:.28,id===0?1350:420,id===0?460:150,dt*6)
   if(id!==0&&i%16===11)for(let j=0;j<3;j++)note('water',320+j*100,t+j*.14,.18,.09,'sine',830+j*150)
  }
 }
 function pump(){
  if(ctx?.state!=='running'||document.hidden||prefs.mute)return
  const id=Math.max(0,stage),dt=30/tracks[id][0],now=ctx.currentTime
  if(scene!==stage){scene=stage;step=0;next=now+.05}
  if(next<now)next=now+.02
  while(next<now+.2){beat(id,step++,next,dt);next+=dt}
 }
 function fx(event){
  if(prefs.mute||!prefs.fx)return
  wake()
  if(!ctx||failed)return
  const t=ctx.currentTime+.025
  function chime(notes,spacing=.11,len=.48,v=.32,delay=0){
   notes.forEach((m,i)=>{
    const at=t+delay+i*spacing
    note('fx',hz(m),at,len,v,'triangle')
    note('fx',hz(m+12),at,len*.65,v*.28)
   })
  }
  switch(event){
   case 'cast':wash('fx',t,.42,.52,550,5500,.13);note('fx',850,t,.29,.12,'sine',230);break
   case 'bite':wash('fx',t,.23,.28,2200,470,.015);chime([83,88],.115,.4);break
   case 'reel':
    for(let i=0;i<12;i++){
     wash('fx',t+i*.056,.045,.34,4100,1250,.002)
     note('fx',420+21*i,t+i*.056,.05,.15,'triangle',230)
    }
    wash('fx',t+.51,.52,.56,3100,420,.038)
    for(let j=0;j<5;j++)note('fx',360+j*63,t+.55+j*.048,.16,.16,'sine',920+j*124)
    break
   case 'wrong':chime([64,60,55],.15,.5);break
   case 'right':chime([72,76,79],.1);break
   case 'coin':chime([88,95],.075,.38,.24,.34);break
   case 'combo':chime([79,84,88,91,96],.085,.57,.25,.52);break
   case 'clear':chime([60,67,72,76,79,84],.13,.85);chime([67,72,76],.01,.9,.17,.65);break
   case 'chest':wash('fx',t,.26,.35,220,1700,.06);chime([67,71,74,79,83,86,91],.085,.75,.29,.12);break
   default:chime([67,72,76,79],.13,.68)
  }
 }
 function change(key,value){
  prefs[key]=value
  if(key!=='mute'&&value>0)prefs.mute=false
  try{localStorage.fishingMix=JSON.stringify(prefs)}catch{}
  wake();mix();status()
  const toggle=document.getElementById('allMute')
  if(toggle)toggle.textContent=prefs.mute?'解除靜音':'全部靜音'
  nav()
 }
 function panel(){
  if(busy||stage>=0&&rig.phase==='pull')return
  wake()
  pop('聲音設定','<p id="audioState" role="status"></p>'+Object.entries({music:'背景音樂',water:'海浪與水下環境',fx:'遊戲音效'}).map(([key,title])=>
   `<label style="display:block;text-align:left;margin:16px 0">${title}<output style="float:right">${prefs[key]}%</output><input style="display:block;width:100%;height:28px;accent-color:#0476bb" type="range" min="0" max="100" value="${prefs[key]}" oninput="this.previousElementSibling.value=this.value+'%';soundtrack.change('${key}',+this.value)" onchange="if('${key}'==='fx')soundtrack.fx('right')"></label>`
  ).join('')+'<button class="secondary" onclick="soundtrack.test()">♫ 試聽音效</button><button id="allMute" class="secondary" onclick="soundtrack.toggle()">'+(prefs.mute?'解除靜音':'全部靜音')+'</button><br>','完成')
  status()
 }
 function test(){
  if(!prefs.fx){document.getElementById('audioState').textContent='請先調高遊戲音效音量';return}
  if(prefs.mute)change('mute',false)
  fx('start')
 }
 for(const e of ['pointerdown','keydown','click'])document.addEventListener(e,wake,true)
 document.addEventListener('visibilitychange',()=>{
  if(!ctx)return
  if(document.hidden)ctx.suspend().catch(()=>{})
  else wake()
 })
 return {panel,change,fx,test,toggle:()=>change('mute',!prefs.mute),get muted(){return prefs.mute||!(prefs.music||prefs.water||prefs.fx)}}
})()
