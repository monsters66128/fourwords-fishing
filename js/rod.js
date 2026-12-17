let rig
function setupRod(){
 const sea=document.querySelector('.play')
 sea.insertAdjacentHTML('beforeend','<canvas id="line"></canvas><button class="grip" aria-label="拖曳釣竿瞄準"></button>')
 const canvas=sea.querySelector('canvas'),ctx=canvas.getContext('2d'),grip=sea.querySelector('.grip'),bar=sea.querySelector('.status')
 const kid=sea.querySelector('.kid')
 const all=[...sea.querySelectorAll('.fish')]
 let phase='aim',target,then,x=.55,drag=false,queued=false

 function hint(){
 bar.innerHTML='<span>'+wallet()+' ｜ '+(stage===2?'配對 '+pairs+'/3':stage===1?'黃金魚 '+gold:'答對 '+score)+' ｜ '+combo+' 連擊</span><b>'+(first===null?'拖曳竿柄或點魚拋竿':'再釣一條近義魚')+'</b>'
 bar.title=rods[save.rod]
 }
 hint()
 const clock=()=>performance.now()
 const center=b=>{const r=b.getBoundingClientRect(),p=sea.getBoundingClientRect();return [r.left-p.left+r.width/2,r.top-p.top+r.height/2]}
 function cast(i){
 if(busy||modal.open||!all[i]||all[i].disabled)return
 if(phase==='bite'||phase==='cast'){if(target===i)reel();return}
 if(phase!=='aim')return
 if(first===i){pick(i);hint();return}
 soundtrack.fx('cast');target=i;phase='cast';then=clock();queued=false
 all[i].classList.add('target')
 bar.innerHTML='<b>拋竿中…</b>'
 }
 function reel(){
 if(phase==='cast'){queued=true;return}
 if(phase!=='bite'||modal.open)return
 soundtrack.fx('reel');phase='pull';then=clock()
 bar.innerHTML='<b>收線中！</b>'
 }
 rig={cast,reel,get phase(){return phase}}
 bar.onclick=reel
 sea.onpointermove=e=>{
 if(phase!=='aim')return
 x=e.clientX/sea.clientWidth
 if(drag){
 const hover=document.elementFromPoint(e.clientX,e.clientY)?.closest('.fish')
 all.forEach(b=>b.classList.toggle('aimed',b===hover))
 }
 }
 grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);drag=true}
 grip.onpointercancel=()=>{drag=false;all.forEach(b=>b.classList.remove('aimed'))}
 grip.onpointerup=e=>{
 grip.onpointercancel()
 const i=all.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest('.fish'))
 if(i>=0)cast(i);else if(phase==='bite')reel()
 }
 function stroke(points,width,color){
 ctx.beginPath();ctx.moveTo(...points[0])
 if(points.length===3)ctx.quadraticCurveTo(...points[1],...points[2]);else ctx.lineTo(...points[1])
 ctx.lineCap='round';ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
 }
 function dot(a,b,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(a,b,r,0,Math.PI*2);ctx.fill()}
 function draw(t){
 if(!sea.isConnected)return
 requestAnimationFrame(draw)
 const W=sea.clientWidth,H=sea.clientHeight,h=sea.querySelector('.banner').offsetHeight,d=Math.min(devicePixelRatio,2)
 if(canvas.width!==Math.round(W*d)||canvas.height!==Math.round(H*d)){canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)}
 ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,W,H)
 const b=all[target],active=phase!=='aim',time=Math.max(0,t-then)
 const pose=phase==='pull'?2:active||drag?1:0
 kid.style.backgroundPosition=pose*50+'% '+stage*50+'%'
 const [cx,cy]=center(kid),size=kid.offsetWidth
 const base=[cx+size*[.165,.36,-.017][pose],cy+size*[[-.12,-.15,-.29],[-.15,-.17,-.32],[-.11,-.14,-.30]][stage][pose]]
 grip.style.left=base[0]+'px';grip.style.top=base[1]+'px'
 const castP=phase==='cast'?Math.min(1,time/430):1,p=phase==='pull'?Math.min(1,time/820):0
 const angle=active?center(b)[0]/W:x
 const bend=phase==='bite'?Math.sin(time/50)*6+9:phase==='cast'?-Math.sin(castP*Math.PI)*35:Math.sin(t/400)*3
 const small=W/H<1.08
 const tip=[W*(small?.48+.15*angle:.318+.084*angle),Math.max(H*.112,base[1]-size*(pose===2?.01:.19)+bend)]
 const mid=[base[0]+size*.16,Math.min(base[1]-size*.5,tip[1]-size*.3)+bend*.35]
 const ink='#081c47',color=colors[save.rod]
 for(const [width,c] of [[10,ink],[6,color],[1,'white']])stroke([base,mid,tip],width,c)
 for(let i=1;i<6;i++){
 let u=i/5,v=1-u;let [a,y]=tip.map((z,k)=>v*v*base[k]+2*v*u*mid[k]+u*u*z)
 dot(a,y,5,ink);dot(a,y,2.5,'#fff6bb')
 }
 ctx.save();ctx.translate(...base);ctx.scale(small?.65:1,small?.65:1);ctx.translate(-base[0],-base[1]);stroke([base,[base[0]-18,base[1]+18]],13,ink)
 dot(...base,19,ink);dot(...base,15,color);dot(...base,10,ink);dot(...base,6,'#fff')
 let turn=phase==='pull'?time/30:0
 dot(base[0]+12*Math.cos(turn),base[1]+12*Math.sin(turn),4,'white')
 ctx.restore();let ax=tip[0],ay=tip[1]+Math.min(52,H*.09)
 if(active){
 b.style.transform=''
 const [tx,ty]=center(b.querySelector(".sprite")),dx=(tip[0]-tx)*p,dy=(tip[1]+46-ty)*p-60*Math.sin(p*Math.PI)
 if(p)b.style.transform='translate('+dx+'px,'+dy+'px) rotate('+Math.sin(p*14)*16+'deg) scale('+(1-p*.48)+')'
 ax+=(tx+dx-b.querySelector(".sprite").offsetWidth*.39*(1-p)-ax)*castP;ay+=(ty+dy-ay)*castP-115*Math.sin(castP*Math.PI)
 if(phase==='bite'||p){
 for(let i=0;i<9;i++){
 const f=(time/500+i*.21)%1
 dot(ax+Math.sin(i*5)*f*65,ay+f*f*65-90*f,4*(1-f),'#d4ffff')
 }
 }
 }
 const path=[tip,[(tip[0]+ax)/2+Math.sin(castP*Math.PI)*60,(tip[1]+ay)/2], [ax,ay]]
 stroke(path,4,'#082453aa');stroke(path,2,'#fff')
 dot(ax,ay,10,ink);dot(ax,ay,8,'white');dot(ax,ay-3,6,'#ff4433')
 if(phase==='cast'&&castP>=1){
 phase='bite';then=t;soundtrack.fx('bite');bar.innerHTML='<button class="haul">咬鉤了！點我收線 ↑</button>'
 if(queued)reel()
 }
 if(p>=1){
 b.style.transform='';b.classList.remove('target');phase='aim'
 pick(target);hint()
 }
 }
 requestAnimationFrame(draw)
}
document.addEventListener('keydown',e=>{
 if(stage>=0&&!modal.open&&e.code==='Space'&&rig?.phase==='bite'){e.preventDefault();rig.reel()}
})


