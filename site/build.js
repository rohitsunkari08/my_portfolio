(()=>{
const $=s=>document.querySelector(s),hero=$('.hero'),cfg=document.body.dataset,
nodes=[...hero.querySelectorAll('[data-build]')],replay=$('#replay'),pause=$('#pause'),skip=$('#skip'),running=$('#running'),motion=matchMedia('(prefers-reduced-motion: reduce)'),pic=$('.photo img')
let raf,layer,paused,elapsed,last,duration,tasks,cursors
const clamp=x=>Math.min(1,Math.max(0,x)),smooth=x=>x*x*(3-2*x)
function finish(){
 cancelAnimationFrame(raf)
 layer?.remove();layer=null
 nodes.forEach(n=>{n.style.removeProperty('clip-path');n.style.removeProperty('opacity')})
 const restore=running.contains(document.activeElement)
 running.hidden=true;replay.hidden=false
 if(restore) replay.focus({preventScroll:true})
}
function start(long){
 finish()
 if(motion.matches||(!long&&scrollY>hero.offsetTop))return
 const mobile=innerWidth<=680,count=mobile?2:3
 layer=document.createElement('div');layer.className='overlay';layer.ariaHidden='true';hero.append(layer)
 const rect=hero.getBoundingClientRect(),w=rect.width,h=rect.height
 cursors=Array.from({length:count},(_,i)=>{
 const box=document.createElement('div'),ptr=document.createElement('div')
 ptr.className='pointer';box.className='box'
 ptr.style.setProperty('--c',cfg.colors.split(',')[i]);box.style.cssText=ptr.style.cssText
 ptr.innerHTML='<svg width="23" height="26" viewBox="0 0 23 26"><path d="M2 2L21 16L11 17L6 24Z" fill="var(--c)" stroke="white" stroke-linejoin="round" stroke-width="1.5"/></svg><span>'+cfg.labels.split(',')[i]+'</span>'
 layer.append(box,ptr);return {box,ptr,x:w*[.32,.7,.87][i],y:h*[.05,.72,.24][i],queue:[]}
 })
 const order=mobile?[1,0,2,3,4,5,6,7]:[2,0,1,3,4,5,6,7]
 tasks=order.map((idx,i)=>{
 const n=nodes[idx],r=n.getBoundingClientRect(),c=cursors[mobile?i%2:+n.dataset.build]
 const x=Math.max(4,r.left-rect.left-3),y=Math.max(4,r.top-rect.top-3)
 const t={n,x,y,width:Math.min(r.width+6,w-x-5),height:Math.min(r.height+6,h-y-5),a:mobile?i*.103:[0,.04,.08,.25,.31,.56,.64,.72][i],len:mobile?.2:.24}
 c.queue.push(t);return t
 })
 duration=+(long?cfg.replay:cfg.intro);elapsed=0;paused=false;last=performance.now()
 replay.hidden=true;running.hidden=false;pause.textContent='Pause'
 if(long)pause.focus({preventScroll:true})
 frame(last)
}
function frame(now){
 if(!layer||paused)return
 elapsed+=now-last;last=now
 const k=elapsed/duration
 if(k>=1)return finish()
 for(const t of tasks){
 const p=smooth(clamp(((k-t.a)/t.len-.25)/.65))
 t.n.style.opacity=clamp(p*5)
 t.n.style.clipPath=p===1?'none':t.n===pic.parentElement?'inset(0 0 '+(100-p*100)+'% 0)':'inset(0 '+(100-p*100)+'% 0 0)'
 }
 for(const {box,ptr,queue,x,y} of cursors){
 let px=x,py=y
 box.style.opacity=0
 for(const t of queue){
 const u=clamp((k-t.a)/t.len)
 if(!u)break
 const q=smooth(clamp(u*3.6)),d=smooth(clamp((u-.27)*1.5))
 px+=(Math.min(hero.clientWidth-84,t.x+t.width*(.08+.87*d))-px)*q
 py+=(Math.min(hero.clientHeight-53,t.y+t.height*(.08+.86*d))-py)*q
 if(u<1){
 box.style.transform='translate('+t.x+'px,'+t.y+'px)'
 box.style.width=t.width+'px';box.style.height=t.height+'px';box.style.opacity=clamp((u-.15)*10)*clamp((1-u)*9)
 break
 }
 }
 ptr.style.opacity=clamp((k-queue[0].a)*30)*clamp((queue.at(-1).a+queue.at(-1).len-k)*15)
 ptr.style.transform='translate('+px+'px,'+py+'px)'
 }
 raf=requestAnimationFrame(frame)
}
let cancelled=false
function stop(){cancelled=true;finish()}
skip.onclick=stop;replay.onclick=()=>{cancelled=true;start(true)}
pause.onclick=()=>{paused=!paused;pause.textContent=paused?'Resume':'Pause';cancelAnimationFrame(raf);if(!paused){last=performance.now();frame(last)}}
for(const e of ['scroll','resize','pagehide'])addEventListener(e,stop,{passive:true})
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
hero.addEventListener('focusin',stop)
motion.onchange=()=>{stop();$('#controls').hidden=motion.matches}
$('#controls').hidden=motion.matches
if(!pic.complete)pic.onerror=()=>{pic.hidden=true;stop()}
Promise.allSettled([document.fonts.ready,pic.decode()]).then(()=>{
 if(!cancelled&&!location.hash&&!document.hidden&&pic.naturalWidth&&performance.now()<2200)start(false)
})
})()
