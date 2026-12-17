const names=['彩虹冒險港','秘寶珊瑚灣','幻影深海城'], ranks=['見習釣手','菁英釣手','傳奇釣王']
const rules=['錯字獵人｜每題有四條魚，釣起唯一寫錯字的成語魚，看看正確寫法。共 10 題。','情境挑戰｜讀完情境，釣起最貼切的成語魚。共 10 題，每連答對 3 題獲得一條黃金魚。','雙魚配對｜依序點選兩條意思相近的魚。每回合配成 3 組，共 3 回合。']
const paths={
 sound:'M2 9h4l6-5v16l-6-5H2z M15 7Q21 12 15 17l-1-2q4-3 0-6z M18 4Q27 12 18 20l-1-2q7-6 0-12z',
 mute:'M2 9h4l6-5v16l-6-5H2z M14 9l2-2 3 3 3-3 2 2-3 3 3 3-2 2-3-3-3 3-2-2 3-3z',
 full:'M2 2h8v3H5v5H2zM14 2h8v8h-3V5h-5zM2 14h3v5h5v3H2zM19 14h3v8h-8v-3h5z',
 help:'M10 16v-2c0-4 5-4 5-7 0-4-6-4-6 1H5C5-2 19-2 19 7c0 5-5 5-5 9zM10 18h4v4h-4z',
 lock:'M4 10h2V7a6 6 0 0112 0v3h2v12H4zM9 10h6V7a3 3 0 00-6 0zM11 18h2v-2a2 2 0 10-2 0z',
 play:'M4 2Q4 0 7 2L22 11Q24 12 22 13L7 22Q4 24 4 22Z',
 home:'M1 11L12 1l11 10-2 2-2-2v11h-5v-7h-4v7H5V11l-2 2z',
 check:'M2 12l3-3 5 5L20 4l3 3-13 13z'
}
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="'+paths[k]+'"/></svg>'
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const row=id=>bank.find(r=>r[0]===id)
let stage=-1,done=0,sound=true,audio,deck,n,score,combo,gold,choices,answer,first,pairs,busy,miss
try{done=Number(localStorage.idiomCatch)||0}catch{}
function tone(ok=true){
 if(!sound||!window.AudioContext)return
 audio??=new AudioContext()
 ;(ok?[523,659,784]:[330,220]).forEach((f,i)=>{
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.09
 o.frequency.value=f;g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.001,t+.23)
 o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.24)
 })
}
function round(i,t,fn){return '<button class="round" title="'+t+'" aria-label="'+t+'" onclick="'+fn+'">'+icon(i)+'</button>'}
function nav(){
 tools.innerHTML=round(sound?'sound':'mute',sound?'關閉音效':'開啟音效','sound=!sound;nav();tone()')+round('help','玩法說明','help()')+round('full','切換全螢幕','document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()')
}
let resume
function pop(title,body,label='知道了',fn=()=>{},back=false){
 resume=fn
 modal.innerHTML='<h2>'+title+'</h2>'+body+'<button class="go" onclick="modal.close();resume()">'+label+'</button>'+(back?'<button class="secondary" onclick="modal.close();home()">回到首頁</button>':'')
 modal.oncancel=e=>{if(label!=='知道了'&&label!=='繼續遊戲')e.preventDefault()}
 modal.showModal();modal.scrollTop=0
}
function help(){if(busy||stage>=0&&rig.phase==="pull")return;pop('玩法說明','<p>拖曳竿柄到魚身上，或直接點魚拋竿。咬鉤後按「收線」、再點一次魚或按空白鍵。每答對一條魚獲得 10 金幣，連擊增加稀有魚機率。</p>'+rules.map((r,i)=>stage<0||stage===i?'<p class="mean"><b>'+names[i]+'</b>'+r+'</p>':'').join(''))}
function home(){queueMicrotask(dock);
 stage=-1;busy=false
 app.innerHTML=`<section class="home"><div class="dock"></div><div class="intro"><h1 class="logo" data-t="成語">成語<span data-t="小釣手">小釣手</span></h1>
 <div class="ribbon"><b>★</b> 怪盜的秘寶冒險 <b>★</b></div><br>
 <button class="go" onclick="start(${done%3})">${icon('play')}${done===3?'再次冒險':done?'繼續冒險':'開始冒險'}</button></div>
 <div class="stages">${names.map((name,i)=>`<button onclick="start(${i})" class="card ${i>done?'lock':i===done?'current':''}"><div class="scene" style="--pos:${i*50}%"></div><i>STAGE 0${i+1}</i><strong>${name}</strong>${icon(i>done?'lock':i<done?'check':'play')}</button>`).join('')}</div></section>`
}
const situations=[
 [13,'聽說釣到了魚王，小海高興得又揮手又跺腳。',23,29,27],
 [23,'舞者隨著悠揚的琴聲，像蝴蝶般輕盈地旋轉。',13,27,20],
 [29,'小丑一句妙語，讓全場觀眾同時笑出聲。',13,34,11],
 [26,'明天就要比賽了，小海滿心擔憂，躺在床上翻來翻去。',35,2,16],
 [35,'船匠從傍晚一直修船到天亮，一刻也沒停。',2,26,16],
 [16,'敵船可能夜襲，守衛枕著武器，警戒到天亮。',26,31,1],
 [22,'教練求好心切，讓新手一天練十小時，結果大家都受傷了。',32,17,19],
 [32,'為了暫時還清欠款，他又借了利息更高的錢，債務越滾越大。',22,31,19],
 [31,'船長為表決心，親手斷了退路，誓要一戰成功。',19,10,16],
 [19,'面對錯綜複雜的糾紛，隊長迅速果斷地一次解決。',31,15,22],
 [17,'他硬學別人的招牌笑容，結果表情僵硬，反倒惹人笑話。',24,15,25],
 [24,'他從沒自己的主張，大家流行什麼，他就跟著做什麼。',15,17,25],
 [25,'每當有新玩具，他就嫌棄之前最心愛的舊玩具。',24,15,17],
 [34,'看到金魚竟然開口說話，我驚得瞪大眼睛，一句話也說不出來。',11,29,12],
 [11,'洞裡傳來恐怖的低吼，明明很暖和，我卻嚇得直發抖。',34,26,20],
 [38,'他滿腹才學，卻始終找不到賞識他、願意重用他的人。',8,7,10]
]
const synonyms=[
 [1,'身先士卒','帶頭走在前面，作眾人的榜樣。'],
 [2,'深更半夜','夜色已深的時候。'],
 [3,'各式各樣','種類和樣式很多。'],
 [5,'自作自受','自己做了不好的事，自己承擔後果。'],
 [8,'才華橫溢','才華充分顯露，非常出眾。'],
 [9,'斗轉星移','星辰變換位置，比喻時光流逝。'],
 [10,'走投無路','陷入困境，找不到出路。'],
 [11,'毛骨悚然','害怕得汗毛豎起，背脊發涼。'],
 [13,'欣喜若狂','非常高興，幾乎無法控制自己。'],
 [16,'嚴陣以待','做好周密的準備，等待敵人到來。'],
 [18,'油嘴滑舌','說話輕浮、不誠懇。'],
 [20,'七歪八扭','歪斜不正的樣子。'],
 [26,'輾轉不寐','翻來覆去，睡不著覺。'],
 [28,'波光瀲灩','水面波光閃動的樣子。'],
 [31,'背水一戰','在沒有退路的情況下奮力決戰。'],
 [34,'目瞪口呆','因驚訝而瞪大眼睛，說不出話。']
]
function start(i){
 if(i>done)return pop('海域尚未解鎖','<p>先完成「'+names[i-1]+'」就能出航！</p>')
 stage=i;deck=mix([bank,situations,synonyms][i]);n=score=combo=gold=miss=0;tone();question()
}
const mean=a=>'<p class="mean"><b>'+a[1]+'</b>'+a[2]+'</p>'
let swimmers=[]
const seaNames=['珊瑚小丑魚','黃帶蝶魚','藍倒吊','彩虹鸚哥魚','燈籠鮟鱇','銀帶皇帶魚','紫光蝰魚','透明頭桶眼魚','星斑腔棘魚','赤焰龍魚','幻彩翻車魚','金翼飛魚','皇冠龍鯉','紫晶刺魚','翡翠海龍','月光錦鯉']
function sprite(i){
 return '<i class="sprite" role="img" aria-label="'+seaNames[i]+'" style="background-position:'+((i%4)*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>'
}
function question(){
 swimmers=mix([[0,1,2,3],[4,5,6,7],[8,9,10,11,12,13,14,15]][stage]).slice(0,stage===2?6:4)
 busy=false;first=null;pairs=0
 let prompt,head=['錯字獵人','情境挑戰','雙魚配對'][stage]
 if(stage===0){
 answer=deck[n]
 let [a,b]=mix(answer[4].split('、'))[0].split('→')
 choices=mix([answer[1].replace(a,b[0]),...mix(bank.filter(r=>r!==answer)).slice(0,3).map(r=>r[1])])
 prompt='哪一條成語魚有錯字？'
 }else if(stage===1){
 let [id,q,...ids]=deck[n];answer=row(id);choices=mix([id,...ids].map(i=>row(i)[1]));prompt=q;head+=' ｜ 選出最貼切的成語'
 }else{
 choices=mix(deck.slice(n*3,n*3+3).flatMap(a=>[row(a[0]),a]));prompt='依序釣起兩條意思相近的魚！'
 }
 app.innerHTML=`<section class="play s${stage}"><div class="banner scene" style="--pos:${stage*50}%"><div class="kid"></div><div class="charm">${ornament(save.wear)}</div><div class="hud">${round('home','返回首頁','leave()')}<span class="tag">${names[stage]}<small>${rods[save.rod]}</small></span></div></div>
 <div class="quest"><small>${head}　${n+1} / ${stage===2?3:10}</small>${prompt}</div>
 <div class="status">${stage===2?'已配對 0 / 3 組':stage===1?'菁英釣手 ｜ 連答 '+combo+' 題　★ 黃金魚 '+gold+' 條':'見習釣手 · 基礎釣竿 ｜　答對 '+score+' 題'}</div>
 <div class="pool">${choices.map((a,i)=>{let word=stage===2?a[1]:a;return `<button class="fish" onclick="rig.cast(${i})"><div class="swimmer">${sprite(swimmers[i])}</div><span class="${word.length>4?'long':''}">${word}</span></button>`}).join('')}</div></section>`
 setupRod()
}
function leave(){if(rig.phase==="pull")return;if(!busy)pop('要離開這一關嗎？','<p>這次的答題進度會重來，已解鎖的關卡會保留。</p>','繼續遊戲',()=>{},true)}
function pick(i){
 if(busy)return
 const buttons=document.querySelectorAll('.fish'),b=buttons[i],a=choices[i]
 if(stage===2){
 if(first===null||first===i){first=first===i?null:i;b.classList.toggle('chosen');return}
 let j=first;first=null;let other=choices[j],ok=a[0]===other[0]
 tone(ok);buttons[j].classList.remove('chosen')
 if(!ok){miss++;combo=0;return pop('再試一次！',mean(other)+mean(a),'繼續配對')}
 combo++;const loot=collect([other[1],a[1]],true,false,[swimmers[j],swimmers[i]]);busy=true;pairs++;document.querySelector('.status').textContent='已配對 '+pairs+' / 3 組'
 for(let el of [b,buttons[j]]){el.classList.add('jump');el.disabled=true}
 setTimeout(()=>{
 for(let el of [b,buttons[j]])el.classList.add('gone')
 pop('雙魚上鉤！',loot+mean(other)+mean(a),pairs<3?'繼續配對':n===2?'捕獲魚王':'下一回合',()=>{busy=false;if(pairs===3)next()})
 },670);return
 }
 let incorrect=choices.find(w=>!bank.some(r=>r[1]===w))
 let ok=a===(stage===0?incorrect:answer[1])
 tone(ok);score+=+ok;combo=ok?combo+1:0
 let bonus=stage===1&&combo%3===0&&ok
 if(bonus)gold++
 let msg='';b.classList.add('chosen')
 if(stage===0){
 let right=answer[1],idx=[...right].findIndex((v,k)=>incorrect[k]!==v)
 msg='<p>錯字魚「'+incorrect+'」<br><em>'+incorrect[idx]+'</em> → <mark>'+right[idx]+'</mark></p>'+mean(answer)
 }else msg=mean(answer)+(!ok?'<p>你選的「'+a+'」指的是<br>'+bank.find(r=>r[1]===a)[2]+'</p>':'')
 msg=collect([a===incorrect?answer[1]:a],ok,bonus,[swimmers[i]])+msg
 if(bonus)msg='<div class="gold">'+sprite(12)+'</div>連續答對 '+combo+' 題，獲得黃金魚！'+msg
 pop(bonus?'黃金魚上鉤！':ok?'答對了！':stage?'看看兩者的差別':'這條魚的字都正確',msg,n===9?'查看成果':'下一題',next)
}
function next(){
 if(++n<(stage===2?3:10))return question()
 done=Math.max(done,stage+1);try{localStorage.idiomCatch=done}catch{}
 tone()
 pop(stage===2?'傳奇釣王！':names[stage]+' 挑戰完成',stage===2?'<div class="trophy scene"></div><p>成功配對 9 組，失誤 '+miss+' 次<br>捕獲傳說魚王，獲得「傳奇釣王」稱號！</p>':'<p>答對 '+score+' / 10 題'+(stage?'　黃金魚 '+gold+' 條':'')+'</p><p class="mean">解鎖'+(stage?'深海探險船':'冒險船')+'<b>'+names[stage+1]+'</b></p>','🎁 開啟神祕寶箱',chest)
}
nav();home()


