(() => {
  const $ = selector => document.querySelector(selector)
  const hero = $('.hero'), pic = $('.photo img'), config = document.body.dataset
  const controls = $('#controls'), replay = $('#replay'), running = $('#running')
  const pause = $('#pause'), skip = $('#skip'), meter = $('.meter i'), percent = $('#running output')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const labels = config.labels.split(','), colors = config.colors.split(',')
  const root = document.documentElement
  const clamp = x => Math.min(1, Math.max(0, x))
  const ease = x => x*x*(3-2*x)
  const mix = (a,b,k) => a+(b-a)*k
  let show, pending = !reduced.matches && !location.hash && !scrollY, raf
  controls.hidden = reduced.matches
  clearTimeout(window.buildFallback)

  function finish() {
    pending = false
    pause.disabled = false
    root.classList.remove('prebuild')
    cancelAnimationFrame(raf)
    if (show) {
      show.layer.remove()
      for (const {node} of show.tasks) {
        node.style.removeProperty('clip-path')
        node.style.removeProperty('opacity')
      }
      show = null
    }
    const restore = running.contains(document.activeElement)
    running.hidden = true
    replay.hidden = false
    if (restore && !controls.hidden) replay.focus({preventScroll:true})
  }

  function make(parent, cls) {
    const el = document.createElement('div')
    el.className = cls
    parent.append(el)
    return el
  }

  function start(extended) {
    finish()
    if (reduced.matches || document.hidden) return
    const mobile = innerWidth <= 680
    const {width:w,height:h,left,top} = hero.getBoundingClientRect()
    const layer = make(hero,'overlay')
    layer.setAttribute('aria-hidden','true')
    const grid = make(layer,'grid')
    show = {w,h,layer,grid,tasks:[],agents:[],elapsed:0,last:performance.now(),
            duration:Number(extended ? config.replay : config.intro), paused:false}
    const frame = $('.frame').getBoundingClientRect()
    // Times are fractions of one clock. Mobile combines typography and UI work.
    const cues = mobile ? [
      ['.frame',0,.16], ['.photo',.16,.43], ['.location',.60,.23],
      ['.status',.03,.15], ['h1 span:first-child',.18,.22],
      ['h1 span:last-child',.40,.21], ['.copy p',.61,.16], ['.actions',.77,.20]
    ] : [
      ['.status',.01,.22], ['.copy p',.42,.27], ['.actions',.69,.27],
      ['h1 span:first-child',.04,.33], ['h1 span:last-child',.37,.39],
      ['.frame',0,.20], ['.photo',.20,.46], ['.location',.66,.25]
    ]
    for (const [selector,start,len] of cues) {
      const node = $(selector), rect = node.getBoundingClientRect()
      const image = selector === '.photo'
      const bounds = image ? frame : rect
      const x = Math.max(6,bounds.left-left-3), y = Math.max(6,bounds.top-top-3)
      const width = Math.min(bounds.width+6,w-x-6), height = Math.min(bounds.height+6,h-y-6)
      const owner = mobile && node.dataset.build === '1' ? 0 : +node.dataset.build
      show.tasks.push({node,start,len,x,y,width,height,owner,image,
        vertical:image || selector === '.frame' || (mobile && selector === '.location')})
    }
    for (const i of mobile ? [0,2] : [0,1,2]) {
      const box = make(layer,'box'), pointer = make(layer,'pointer')
      box.style.setProperty('--c',colors[i])
      pointer.style.setProperty('--c',colors[i])
      box.innerHTML = '<i></i><i></i><i></i><i></i><em></em>'
      pointer.innerHTML = '<svg width="24" height="27" viewBox="0 0 24 27"><path d="M2 2L22 16L12 17L7 25Z" fill="var(--c)" stroke="white" stroke-width="1.5" stroke-linejoin="round"/></svg><span></span>'
      pointer.lastChild.textContent = mobile && i === 0 ? 'UI agent' : labels[i]
      show.agents.push({box,pointer,queue:show.tasks.filter(t=>t.owner===i),
        ox:w*[.36,.12,.86][i],oy:h*[.46,.84,.16][i]})
    }
    replay.hidden = true
    running.hidden = false
    pause.textContent = 'Pause'
    if (extended) pause.focus({preventScroll:true})
    draw(show.last)
  }

  function move(agent,k) {
    const {queue,box,pointer,ox,oy} = agent
    const {w,h} = show
    let px=ox, py=oy
    box.style.opacity = 0
    for (const t of queue) {
      const u=clamp((k-t.start)/t.len)
      if (!u) break
      const travel=ease(clamp(u/.28)), drag=ease(clamp((u-.28)/.62))
      const tx=t.x+t.width*(t.vertical ? .79:.03)
      const ty=t.y+t.height*(t.vertical ? .04:.56)
      px=mix(px,tx,travel)+(t.vertical ? .12:.94)*t.width*drag
      py=mix(py,ty,travel)+(t.vertical ? .91:.23)*t.height*drag-22*Math.sin(Math.PI*travel)
      if (u<1) {
        if (agent.current!==t) {
          agent.current=t
          box.style.width=t.width+'px'
          box.style.height=t.height+'px'
          box.style.transform='translate('+t.x+'px,'+t.y+'px)'
          box.classList.toggle('high',t.y+t.height>h-32)
          box.lastChild.textContent=Math.round(t.width)+' × '+Math.round(t.height)
          box.lastChild.hidden=t.width<105
        }
        box.style.opacity=clamp((u-.16)*10)*clamp((1-u)*9)
        break
      }
    }
    px=Math.min(w-25,Math.max(6,px))
    py=Math.min(h-28,Math.max(5,py))
    pointer.classList.toggle('flip',px>w-132)
    pointer.classList.toggle('up',py>h-62)
    pointer.style.transform='translate3d('+px+'px,'+py+'px,0)'
    const end=queue[queue.length-1]
    pointer.style.opacity=clamp((k-queue[0].start)*25)*clamp((end.start+end.len+.03-k)*14)
  }

  function draw(now) {
    if (!show || show.paused) return
    show.elapsed += now-show.last
    show.last=now
    const k=show.elapsed/show.duration
    if (k>=1) return finish()
    show.grid.style.opacity=clamp((1-k)*2.3)
    for (const t of show.tasks) {
      const u=clamp(((k-t.start)/t.len-.28)/.62)
      const progress=ease(u)
      const rest=(1-progress)*100+'%'
      t.node.style.opacity=clamp(progress*7)
      t.node.style.clipPath=u===1?'none':t.vertical?'inset(0 0 '+rest+' 0)':'inset(0 '+rest+' 0 0)'
    }
    for (const agent of show.agents) move(agent,k)
    meter.style.transform='scaleX('+k+')'
    percent.textContent=Math.floor(k*100)+'%'
    raf=requestAnimationFrame(draw)
  }

  skip.onclick=finish
  replay.onclick=()=>start(true)
  pause.onclick=()=>{
    if (!show) return
    show.paused=!show.paused
    pause.textContent=show.paused?'Resume':'Pause'
    cancelAnimationFrame(raf)
    if (!show.paused) {
      show.last=performance.now()
      draw(show.last)
    }
  }
  const cancel=()=>{ if (pending || show) finish() }
  for (const event of ['scroll','pagehide','hashchange']) addEventListener(event,cancel,{passive:true})
  addEventListener('resize',()=>{if (show && Math.abs(hero.clientWidth-show.w)>1) finish()})
  document.addEventListener('visibilitychange',()=>{if (document.hidden) cancel()})
  document.addEventListener('keydown',e=>{if (e.key==='Escape') cancel()})
  hero.addEventListener('focusin',cancel)
  hero.addEventListener('pointerdown',cancel)
  reduced.onchange=()=>{controls.hidden=reduced.matches;cancel()}
  const noPhoto=()=>{pic.hidden=true;cancel()}
  pic.addEventListener('error',noPhoto)
  if (pic.complete && !pic.naturalWidth) noPhoto()
  if (pending) {
    // Keep the page readable on slow connections. Never wait behind a loader.
    replay.hidden=true
    running.hidden=false
    pause.disabled=true
    const fallback=setTimeout(()=>{ if (pending) finish() }, 5000)
    Promise.allSettled([document.fonts.ready,pic.decode?.()]).then(()=>{
      clearTimeout(fallback)
      pause.disabled=false
      if (!pending) return
      if (scrollY || !pic.naturalWidth || document.hidden || location.hash) return finish()
      start(false)
    })
  }
})()
