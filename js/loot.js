const rods=['初學者竹釣竿','精緻木釣竿','黃金釣竿','傳說星光釣竿']
const colors=['#cce36b','#ed8441','#ffd738','#c788ff'],cost=[0,80,240,500]
const kinds=['普通','稀有','史詩','傳說'],species=['珊瑚小丑魚','藍翼飛魚','紫晶蝶魚','星冠龍鯉'],scales=['#ff8240','#11c6ed','#bd72ff','#ffd220']
const prizes=['彩虹星雨','珊瑚燈籠','星月帆船','黃金太陽','極光海螺','深海流星']
let save={coins:0,rod:0,book:{},decor:[],wear:-1}
try{Object.assign(save,JSON.parse(localStorage.fishingV2||'{}'))}catch{}
function persist(){try{localStorage.fishingV2=JSON.stringify(save)}catch{}}
function wallet(){return '<i class="coin" aria-label="金幣">★</i> '+save.coins}
function dock(){
 const bar=document.querySelector('.dock')
 if(bar)bar.innerHTML='<button onclick="gear()">'+wallet()+' ｜ 釣竿</button><button onclick="album()">📖 魚類圖鑑 '+Object.keys(save.book).length+'/51</button><button onclick="locker()">🎁 寶物</button>'
}
function gear(){
 pop('釣竿升級','<p>'+wallet()+' 金幣 · 累積達標自動解鎖</p>'+rods.map((r,i)=>`<button class="item" ${save.coins<cost[i]?'disabled':''} onclick="save.rod=${i};persist();gear()"><i style="background:${colors[i]}"></i><span>${r}<small>稀有以上機率 +${i*5}%</small></span><b>${save.coins<cost[i]?cost[i]+' 金幣':save.rod===i?'已裝備':'裝備'}</b></button>`).join(''))
}
function locker(){
 pop('場景寶物','<p>每次通關都能開啟神祕寶箱。<br>點選已收藏的裝飾，帶它出航！</p>'+prizes.map((r,i)=>`<button class="item" ${save.decor.includes(i)?'':'disabled'} onclick="save.wear=save.wear===${i}?-1:${i};persist();locker()"><span>${ornament(i)}　${r}</span><b>${save.wear===i?'卸下':save.decor.includes(i)?'裝備':'尚未取得'}</b></button>`).join(''))
}
function ornament(i){return ['🌈','🏮','⛵','🔆','🐚','🌠'][i]||''}
const fishIndex=t=>t<4?[0,11,13,12][t]:Math.floor(t/4)-1
function specimen(t){return sprite(fishIndex(t))}
function album(){
 const entries=Object.keys(save.book).reverse()
 pop('成語魚類圖鑑','<p>已收藏 '+entries.length+' / 51　點選成語複習</p><div class="species">'+species.map((s,i)=>'<div>'+specimen(i)+kinds[i]+' × '+entries.filter(w=>save.book[w].some(t=>t%4===i)).length+'</div>').join('')+'</div><div class="words">'+(entries.map(w=>'<button onclick="study('+lessons.findIndex(l=>l[0]===w)+')">'+w+'<small>'+[...new Set(save.book[w].map(i=>kinds[i%4]))].join('・')+'</small></button>').join('')||'<p>釣起第一條魚，開始收藏！</p>')+'</div>')
}
function study(i){
 const [w,z,e]=lessons[i],r=[...bank,...synonyms].find(a=>a[1]===w)
 pop(w,'<p>'+z+'</p><div class="species">'+save.book[w].map(t=>'<div>'+specimen(t)+kinds[t%4]+' · '+seaNames[fishIndex(t)]+'</div>').join('')+'</div><p class="mean">'+r[2]+'</p><p>例句<br>'+e+'</p>','返回圖鑑',album,true)
}
function collect(words,ok,bonus=false,ids){
 const before=save.coins,earn=ok?10*words.length+(bonus?20:0):0
 if(ok){soundtrack.fx('coin');if(combo%3===0)soundtrack.fx('combo')}
 save.coins+=earn
 const chance=.18+.05*save.rod+.05*Math.min(combo,8)
 let text=words.map((w,index)=>{
 const roll=Math.random(),t=(ids[index]+1)*4+(roll<chance*.08?3:roll<chance*.34?2:roll<chance?1:0)
 const list=save.book[w]??=[],fresh=!list.includes(t)
 if(fresh)list.push(t)
 return '<div class="catch">'+specimen(t)+'<span>'+w+' · '+kinds[t%4]+seaNames[fishIndex(t)]+(fresh?' ✦ 新收藏':'')+'</span></div>'
 }).join('')
 let up=cost.findIndex(v=>before<v&&save.coins>=v)
 if(up>0){save.rod=up;text+='<p>已解鎖並裝備 '+rods[up]+'！</p>'}
 persist()
 return text+(ok?'<div class="gain"><i class="coin" aria-label="金幣">★</i> +'+earn+'　'+combo+' 連擊 · 稀有以上 '+Math.round(chance*100)+'%</div>':'')
}
function chest(){
 const id=mix(prizes.map((_,i)=>i).filter(i=>!save.decor.includes(i)))[0]
 if(id!==undefined){save.decor.push(id);save.wear=id}
 save.coins+=30
 const unlocked=cost.findIndex(v=>save.coins-30<v&&save.coins>=v)
 if(unlocked>0)save.rod=unlocked
 persist();soundtrack.fx('chest')
 pop('寶箱開啟！','<div class="prize">'+(ornament(id)||'💰')+'</div><p>'+(id===undefined?'已集滿所有場景裝飾':'獲得並裝備「'+prizes[id]+'」')+'<br><i class="coin" aria-label="金幣">★</i> +30 金幣　共 '+save.coins+' 枚</p>'+(unlocked>0?'<p>已裝備 '+rods[unlocked]+'</p>':''),stage===2?'再次挑戰':'前往下一關',()=>start((stage+1)%3),true)
}

