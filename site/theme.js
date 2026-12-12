(() => {
  const root = document.documentElement
  const button = document.getElementById('light-switch')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const key = 'rohit-theme'
  let active, revision = 0
  const reflect = dark => button.setAttribute('aria-checked', String(dark))
  reflect(root.classList.contains('dark'))
  button.hidden = false

  function change(dark, animate) {
    const id = ++revision
    active?.skipTransition()
    active = null
    reflect(dark)
    const apply = () => {
      if (id === revision) root.classList.toggle('dark',dark)
    }
    if (!animate || motion.matches || !document.startViewTransition || !root.animate) {
      apply()
      return
    }
    const rect = button.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const endRadius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))
    try {
      const transition = document.startViewTransition(apply)
      active = transition
      transition.ready.then(() => {
        if (revision !== id || motion.matches) return transition.skipTransition()
        root.animate({
          clipPath: ['circle(0px at '+x+'px '+y+'px)',
                     'circle('+endRadius+'px at '+x+'px '+y+'px)']
        }, {
          pseudoElement:'::view-transition-new(root)',
          duration:Number(root.dataset.wipe),
          easing:'cubic-bezier(0.22, 1, 0.36, 1)',
          fill:'both'
        })
      }).catch(apply)
      transition.finished.then(() => { if (active === transition) active = null }, apply)
    } catch { apply() }
  }
  button.addEventListener('click', () => {
    const dark = button.getAttribute('aria-checked') !== 'true'
    try { localStorage.setItem(key,dark ? 'dark' : 'light') } catch {}
    change(dark,true)
  })
  addEventListener('storage',event => {
    if (event.key === key) change(event.newValue !== 'light',false)
  })
  motion.addEventListener('change',()=>{ if (motion.matches) active?.skipTransition() })
})()
