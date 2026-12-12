(() => {
  const all = s => [...document.querySelectorAll(s)]
  const one = s => document.querySelector(s)
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const mouse = matchMedia('(hover:hover) and (pointer:fine)')
  const canMove = () => !calm.matches && mouse.matches
  const progress = one('#progress')
  const nav = all('header nav a, .headlinks .contact')
  const stories = all('.story')
  const stages = all('.pipeline li'), nodes=all('.map a')
  const current = all('main>.block')
  let scheduled = false
  function update() {
    scheduled = false
    const height = innerHeight
    const ratio = scrollY/Math.max(1,document.documentElement.scrollHeight-height)
    progress.style.transform = 'scaleX('+Math.max(0,Math.min(1,ratio))+')'
    const section = ratio>=.998 ? current.at(-1) : current.filter(el=>el.getBoundingClientRect().top < height*.38).at(-1)
    nav.forEach(a=>{
      if (section && a.hash === '#'+section.id) a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
    for (const story of stories) {
      const rect=story.getBoundingClientRect()
      if (rect.bottom<0 || rect.top>height) continue
      const pct=(height*.87-rect.top)/(height*.6+rect.height*.3)
      story.querySelectorAll('.flow span').forEach((node,i)=>node.classList.toggle('lit',calm.matches||pct>i*.2))
    }
    stages.forEach((li,i)=>{
      const lit=calm.matches||li.getBoundingClientRect().top<height*.75
      li.classList.toggle('lit',lit)
      nodes[i].classList.toggle('lit',lit)
    })
  }
  function schedule(){if (!scheduled){scheduled=true;requestAnimationFrame(update)}}
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  document.addEventListener('toggle',schedule,true)
  update()

  const watch = new IntersectionObserver(entries=>{
    for(const e of entries) {
      if (!e.isIntersecting)continue
      const el=e.target
      watch.unobserve(el)
      if(calm.matches)continue
      if(!el.hasAttribute('data-count')){
        el.animate([{opacity:.5,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:550,easing:'ease-out'})
        continue
      }
      const raw=el.textContent, number=parseFloat(raw.replaceAll(',',''))
      el.setAttribute('aria-label',raw)
      const digits=raw.match(/\.(\d+)/)?.[1].length||0
      const fmt=new Intl.NumberFormat('en-US',{minimumFractionDigits:digits,maximumFractionDigits:digits})
      const suffix=raw.replace(/[\d,.]/g,'')
      const start=performance.now()
      function tick(now){
        const t=Math.min(1,(now-start)/800), r=el.getBoundingClientRect()
        if(t>=1||r.bottom<0||r.top>innerHeight||calm.matches){el.textContent=raw;return}
        el.textContent=fmt.format(number*(1-(1-t)**3))+suffix
        requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    }
  },{threshold:.12})
  all('.storycopy,.pipeline li,[data-count],.line,.steps>div').forEach(el=>watch.observe(el))

  // The selected skill persists after a hover preview.
  const skills=all('.skill'), targets=all('.matches a'), wires=one('.wires')
  if(skills.length){
    let selected=skills[0], active
    function draw(){
      wires.replaceChildren()
      if(!wires.clientWidth || !active)return
      const area=wires.getBoundingClientRect(), source=active.getBoundingClientRect()
      const x=source.left+source.width/2-area.left, y=source.bottom-area.top+5
      const bend=one('.techlist').getBoundingClientRect().right-area.left+6
      for(const el of targets.filter(el=>el.classList.contains('match'))){
        const rect=el.getBoundingClientRect()
        const end=rect.left-area.left, ey=rect.top+rect.height/2-area.top
        const path=document.createElementNS('http://www.w3.org/2000/svg','path')
        path.setAttribute('d','M'+x+' '+(y-5)+' V'+y+' H'+bend+' C'+(bend+36)+' '+y+' '+(end-36)+' '+ey+' '+end+' '+ey)
        wires.append(path)
      }
    }
    function show(button){
      active=button
      const use=new Map(JSON.parse(button.dataset.uses))
      targets.forEach((a,i)=>{
        a.classList.toggle('match',use.has(i))
        a.querySelector('small').textContent=use.get(i)||''
      })
      skills.forEach(b=>{b.classList.toggle('preview',b===button);b.setAttribute('aria-pressed',String(b===selected))})
      draw()
    }
    skills.forEach(b=>{
      b.onclick=()=>{selected=b;show(b)}
      b.onpointerenter=e=>{if(e.pointerType==='mouse')show(b)}
      b.onpointerleave=()=>show(selected)
      b.onfocus=()=>show(b)
      b.onblur=()=>show(selected)
    })
    show(selected)
    new ResizeObserver(draw).observe(one('.network'))
    document.fonts.ready.then(draw)
    function openExtra(){
      const el=document.getElementById(location.hash.slice(1))
      if(el?.matches('details.entry'))el.open=true
    }
    addEventListener('hashchange',openExtra)
    targets.forEach(a=>a.addEventListener('click',()=>{if(a.hash)document.getElementById(a.hash.slice(1)).open=true}))
    openExtra()
  }

  nav.forEach(a=>{
    const original=a.firstChild.textContent
    a.setAttribute('aria-label',original.trim())
    let id
    a.addEventListener('pointerenter',()=>{
      if(!canMove()||a.classList.contains('contact'))return
      const start=performance.now()
      a.style.width=a.offsetWidth+'px'
      function scan(now){
        const t=(now-start)/240
        if(t>=1){a.firstChild.textContent=original;a.style.width='';return}
        a.firstChild.textContent=original.split('').map((l,i)=>i<original.length*t?l:'<>/01'[Math.floor(now/35+i)%5]).join('')
        id=requestAnimationFrame(scan)
      }
      cancelAnimationFrame(id);id=requestAnimationFrame(scan)
    })
    a.addEventListener('pointerleave',()=>{cancelAnimationFrame(id);a.style.width='';a.firstChild.textContent=original})
  })
  all('a.art,.cta,.contact,.mail').forEach(el=>{
    el.onpointermove=e=>{
      if(!canMove())return
      const r=el.getBoundingClientRect(), x=(e.clientX-r.left)/r.width-.5, y=(e.clientY-r.top)/r.height-.5
      el.style.transform=el.classList.contains('art')?
        'perspective(900px) rotateX('+(-8*y)+'deg) rotateY('+(8*x)+'deg)':
        'translate('+x*13+'px,'+y*10+'px)'
    }
    el.onpointerleave=()=>el.style.transform=''
  })

  all('[data-copy]').forEach(btn=>{
    btn.hidden=false
    btn.setAttribute('aria-live','polite')
    btn.onclick=async()=>{
      try {await navigator.clipboard.writeText(btn.dataset.copy);btn.textContent='Email copied'}
      catch {const range=document.createRange();range.selectNodeContents(one('.mail, .briefcontact a'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);btn.textContent='Select email to copy'}
      setTimeout(()=>btn.textContent='Copy email',2200)
    }
  })
  all('[data-preview]').forEach(a=>a.onclick=e=>{
    if(e.ctrlKey||e.metaKey||!window.HTMLDialogElement)return
    e.preventDefault()
    const dlg=document.createElement('dialog')
    dlg.setAttribute('aria-label','Résumé preview')
    dlg.innerHTML='<div class="toolbar"><a target="_blank" rel="noopener">Open PDF ↗</a><a download>Download ↓</a><button autofocus>Close ×</button></div><div class="paper"><object type="application/pdf" aria-label="Rohit Sunkari résumé"><p>Use Open PDF above to view the résumé in your browser.</p></object></div>'
    dlg.querySelector('object').data=a.href+'#view=FitH'
    dlg.querySelectorAll('a').forEach(link=>link.href=a.href)
    dlg.querySelector('button').onclick=()=>dlg.close()
    dlg.onclose=()=>dlg.remove()
    document.body.append(dlg)
    dlg.showModal()
  })
  const menu=one('.menubtn')
  if(menu){
    function close(){menu.setAttribute('aria-expanded','false')}
    menu.onclick=()=>menu.setAttribute('aria-expanded',String(menu.getAttribute('aria-expanded')!=='true'))
    document.addEventListener('click',e=>{if(!menu.contains(e.target))close()})
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){close();menu.focus()}})
  }
  const audio=one('.audio'), toggle=one('#light-switch')
  if(audio && window.AudioContext){
    let ctx, enabled=false
    const click=()=>{
      if(!enabled)return
      try{
        ctx ||= new AudioContext()
        ctx.resume().catch(()=>{})
        for(const [offset,hz] of [[0,820],[.021,390]]){
          const start=ctx.currentTime+offset
          const osc=ctx.createOscillator(), gain=ctx.createGain()
          osc.type='triangle';osc.frequency.setValueAtTime(hz,start)
          osc.frequency.exponentialRampToValueAtTime(hz*.35,start+.035)
          gain.gain.setValueAtTime(.1,start);gain.gain.exponentialRampToValueAtTime(.0001,start+.045)
          osc.connect(gain).connect(ctx.destination);osc.start(start);osc.stop(start+.05)
        }
      }catch{}
    }
    audio.hidden=false
    audio.onclick=()=>{enabled=!enabled;audio.textContent=enabled?'Sound on':'Sound off';audio.setAttribute('aria-pressed',String(enabled));click()}
    toggle.addEventListener('click',click)
  }
})()
