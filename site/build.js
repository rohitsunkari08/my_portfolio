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
  let show, pending = root.classList.contains('prebuild') && !reduced.matches && !location.hash && !scrollY, raf
  controls.hidden = reduced.matches
  clearTimeout(window.buildFallback)

  const sectionEffects = new Set()
  let sections
  function stopSections() {
    sections?.disconnect()
    for(const effect of sectionEffects) effect.cancel()
    sectionEffects.clear()
    document.querySelectorAll('.section-agent').forEach(node=>node.remove())
  }
  function extendReplay(){
    stopSections()
    sections=new IntersectionObserver(entries=>{
      for(const entry of entries){
        if(!entry.isIntersecting || reduced.matches || show?.paused)continue
        const el=entry.target
        sections.unobserve(el)
        const tag=make(el,'section-agent')
        tag.setAttribute('aria-hidden','true')
        tag.innerHTML='<span>➤ &nbsp; Layout agent</span>'
        const ani=tag.animate([{clipPath:'inset(0 99% 0 0)',opacity:0},{clipPath:'inset(0 0 0 0)',opacity:1,offset:.68},{clipPath:'inset(0)',opacity:0}],{duration:1000,easing:'ease-out'})
        const slide=tag.firstChild.animate([{left:'0%'},{left:'100%'}],{duration:760,easing:'ease-out',fill:'forwards'})
        for(const effect of [ani,slide]){
          sectionEffects.add(effect)
          effect.onfinish=()=>sectionEffects.delete(effect)
        }
        ani.onfinish=()=>{sectionEffects.delete(ani);tag.remove()}
      }
    },{rootMargin:'0px 0px -8% 0px'})
    document.querySelectorAll('.block h2,.story h3,.entry .entryname').forEach(el=>sections.observe(el))
  }
  function finish() {
    pending = false
    pause.disabled = false
    root.classList.remove('prebuild')
    cancelAnimationFrame(raf)
    if (show) {
      show.layer.remove()
      for(const effect of sectionEffects) if(effect.playState==='paused') effect.play()
      for (const {node} of show.tasks) {
        node.style.removeProperty('clip-path')
        node.style.removeProperty('opacity')
        node.style.removeProperty('transform')
        node.style.removeProperty('transform-origin')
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
    try {sessionStorage.setItem('rohit-built','yes')}catch{}
    if(extended) extendReplay()
    const mobile = innerWidth <= 680
    const {width:w,height:h,left,top} = hero.getBoundingClientRect()
    const layer = make(hero,'overlay')
    layer.setAttribute('aria-hidden','true')
    const grid = make(layer,'grid')
    const done = make(layer,'complete')
    done.textContent = '✓  Layout ready'
    show = {w,h,layer,grid,done,tasks:[],agents:[],elapsed:0,last:performance.now(),
            duration:Number(extended ? config.replay : config.intro), paused:false}
    const frame = $('.frame').getBoundingClientRect()
    // Times are fractions of one clock. Mobile combines typography and UI work.
    const cues = mobile ? [
      ['.frame',0,.16], ['.photo',.16,.43], ['.location',.60,.23],
      ['.status',.03,.15], ['h1 span:first-child',.18,.22],
      ['h1 span:last-child',.40,.21], ['.pitch',.61,.16], ['.actions',.77,.20]
    ] : [
      ['.status',.01,.22], ['.pitch',.42,.27], ['.actions',.69,.27],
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
      const word=node.matches('h1 span')
      const stops=[0]
      if(word){
        const range=document.createRange()
        const text=node.firstChild
        range.setStart(text,0)
        for(let j=1;j<=text.length;j++){
          range.setEnd(text,j)
          stops.push((range.getBoundingClientRect().right-rect.left+2)/rect.width)
        }
        stops.push(1)
      }
      show.tasks.push({word,stops,node,start,len,x,y,width,height,owner,image,
        vertical:image || selector === '.frame' || (mobile && selector === '.location')})
    }
    for (const i of mobile ? [0,2] : [0,1,2]) {
      const box = make(layer,'box'), pointer = make(layer,'pointer')
      const guide = make(layer,'build-guide')
      guide.style.setProperty('--c',colors[i])
      box.style.setProperty('--c',colors[i])
      pointer.style.setProperty('--c',colors[i])
      box.innerHTML = '<i></i><i></i><i></i><i></i><em></em>'
      pointer.innerHTML = '<svg width="24" height="27" viewBox="0 0 24 27"><path d="M2 2L22 16L12 17L7 25Z" fill="var(--c)" stroke="white" stroke-width="1.5" stroke-linejoin="round"/></svg><span></span>'
      pointer.lastChild.textContent = mobile && i === 0 ? 'UI agent' : labels[i]
      show.agents.push({box,pointer,guide,queue:show.tasks.filter(t=>t.owner===i),
        ox:w*[.36,.12,.86][i],oy:h*[.46,.84,.16][i]})
    }
    replay.hidden = true
    running.hidden = false
    pause.textContent = 'Pause'
    if (extended) pause.focus({preventScroll:true})
    draw(show.last)
  }

  function move(agent,k) {
    const {queue,box,pointer,guide,ox,oy} = agent
    const {w,h} = show
    let px=ox, py=oy
    box.style.opacity = guide.style.opacity = 0
    for (const t of queue) {
      const u=clamp((k-t.start)/t.len)
      if (!u) break
      const travel=ease(clamp(u/.28)), drag=ease(clamp((u-.28)/.62))
      const tx=t.x+t.width*(t.vertical ? .79:.03)
      const ty=t.y+t.height*(t.vertical ? .04:.56)
      px=mix(px,tx,travel)+(t.vertical ? .12:.94)*t.width*drag
      py=mix(py,ty,travel)+(t.vertical ? .91:.23)*t.height*drag-22*Math.sin(Math.PI*travel)
      if(t.image){
        px=mix(px,t.x+t.width*(.57+.43*drag),travel)
        py=mix(py,t.y+t.height*(.57+.43*drag),travel)
      }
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
        if(t.image){
          const scale=.57+.43*drag
          box.style.width=t.width*scale+'px'
          box.style.height=t.height*scale+'px'
          box.lastChild.textContent=Math.round(t.width*scale)+' × '+Math.round(t.height*scale)
        }
        guide.style.left=t.x+'px'
        guide.style.width=t.width+'px'
        guide.style.opacity=clamp((u-.52)*6)*clamp((1-u)*7)*.5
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
    const elapsed=show.elapsed/show.duration
    if (elapsed>=1) return finish()
    const k=clamp(elapsed/.90)
    show.done.style.opacity=clamp((elapsed-.87)*26)*clamp((1-elapsed)*28)
    show.done.style.transform='translateY('+((1-clamp((elapsed-.87)*24))*10)+'px)'
    show.grid.style.opacity=clamp((1-k)*2.3)
    for (const t of show.tasks) {
      const u=clamp(((k-t.start)/t.len-.28)/.62)
      const progress=t.word ? clamp(t.stops[Math.floor(u*(t.stops.length-1))]) : ease(u)
      if(t.image){
        t.node.style.transformOrigin='top left'
        t.node.style.transform='scale('+(.57+.43*progress)+')'
      } else if(!t.word) {
        t.node.style.transform='translate3d('+((1-progress)*-26)+'px,'+((1-progress)*10)+'px,0)'
      }
      const rest=(1-progress)*100+'%'
      t.node.style.opacity=clamp(progress*7)
      t.node.style.clipPath=u===1?'none':t.image?'inset(0)':t.vertical?'inset(0 0 '+rest+' 0)':'inset(0 '+rest+' 0 0)'
    }
    for (const agent of show.agents) move(agent,k)
    meter.style.transform='scaleX('+elapsed+')'
    percent.textContent=Math.floor(elapsed*100)+'%'
    raf=requestAnimationFrame(draw)
  }

  skip.onclick=()=>{stopSections();finish()}
  replay.onclick=()=>start(true)
  pause.onclick=()=>{
    if (!show) return
    show.paused=!show.paused
    for(const effect of sectionEffects) show.paused?effect.pause():effect.play()
    pause.textContent=show.paused?'Resume':'Pause'
    cancelAnimationFrame(raf)
    if (!show.paused) {
      show.last=performance.now()
      draw(show.last)
    }
  }
  const cancel=()=>{ stopSections();if (pending || show) finish() }
  // Pointer, focus and in-page navigation never own the animation clock.
  addEventListener('pagehide',cancel)
  addEventListener('resize',()=>{if (show && Math.abs(hero.clientWidth-show.w)>1) finish()})
  document.addEventListener('keydown',e=>{if (e.key==='Escape') cancel()})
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
      if (!pic.naturalWidth || document.hidden) return finish()
      start(false)
    })
  }
})()
