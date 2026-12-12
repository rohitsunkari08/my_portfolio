(() => {
  const layer = document.querySelector('#ambient')
  const canvas = layer.querySelector('canvas')
  const hero = document.querySelector('.hero')
  const root = document.documentElement
  const eligible = matchMedia('(pointer: fine) and (hover: hover) and (min-width: 681px) and (prefers-reduced-motion: no-preference)')
  if (!('IntersectionObserver' in window)) return

  // Precompute the inward distortion once. Only the canvas transform changes on motion.
  function paint() {
    const ctx = canvas.getContext('2d')
    if (!ctx) return false
    const r = canvas.width / 2
    ctx.translate(r,r)
    const tint = ctx.createRadialGradient(0,0,0,0,0,r)
    tint.addColorStop(0,'#6879c5')
    tint.addColorStop(.36,'#91a2e0c9')
    tint.addColorStop(.72,'#acbdf367')
    tint.addColorStop(1,'#b2c3f400')
    ctx.fillStyle = tint
    ctx.fillRect(-r,-r,2*r,2*r)
    ctx.fillStyle = '#344b95'
    for (let i=-16; i<=16; i++) {
      for (let j=-16; j<=16; j++) {
        const d = Math.hypot(i,j)/16
        if (d >= 1) continue
        const scale = (1 - .56 * (1-d*d)**3) * r/16
        ctx.globalAlpha = .88 * (1-d**3)**2
        ctx.beginPath()
        ctx.arc(i*scale,j*scale,2.25,0,Math.PI*2)
        ctx.fill()
      }
    }
    return true
  }

  const lag = Number(layer.dataset.lag)
  let passed = false, tracking = false, painted = false, visible = false
  let x, y, targetX, targetY, previous, frame = 0, radius
  function place() {
    canvas.style.transform = 'translate3d('+(x-radius)+'px,'+(y-radius)+'px,0)'
  }
  function step(now) {
    const elapsed = previous === undefined ? 1000/60 : Math.min(64,now-previous)
    previous = now
    const factor = 1 - (1-lag)**(elapsed*60/1000)
    x += (targetX-x)*factor
    y += (targetY-y)*factor
    if (Math.hypot(targetX-x,targetY-y) < .25) {
      x = targetX
      y = targetY
      frame = 0
      previous = undefined
    } else frame = requestAnimationFrame(step)
    place()
  }
  function hide() {
    cancelAnimationFrame(frame)
    frame = 0
    previous = undefined
    visible = false
    layer.classList.remove('visible')
  }
  function reveal() {
    if (!tracking || !passed || targetX === undefined || visible) return
    if (!painted && !(painted = paint())) return
    radius = canvas.offsetWidth / 2
    x = targetX
    y = targetY
    place()
    visible = true
    layer.classList.add('visible')
  }
  function follow(event) {
    if (event.pointerType === 'touch') return
    targetX = event.clientX
    targetY = event.clientY
    if (!visible) reveal()
    else if (!frame) frame = requestAnimationFrame(step)
  }
  function leave() {
    targetX = targetY = undefined
    hide()
  }
  function sync() {
    const enabled = eligible.matches && !root.classList.contains('dark') && !document.hidden
    if (enabled === tracking) return
    tracking = enabled
    if (enabled) {
      window.addEventListener('pointermove',follow,{passive:true})
      root.addEventListener('pointerleave',leave)
      reveal()
    } else {
      window.removeEventListener('pointermove',follow)
      root.removeEventListener('pointerleave',leave)
      leave()
    }
  }
  new IntersectionObserver(([entry])=>{
    passed = !entry.isIntersecting && entry.boundingClientRect.bottom <= 0
    if (passed) reveal()
    else hide()
  }).observe(hero)
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']})
  eligible.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  sync()
})()
