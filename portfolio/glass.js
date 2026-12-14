(() => {
  const nav = document.querySelector('#site-nav')
  function show(link) {
    if (mobileMenu.matches || !link.matches('a')) {
      nav.classList.remove('lit')
      return
    }
    const pad = Math.min(13,parseFloat(getComputedStyle(nav).columnGap)/2)
    nav.style.setProperty('--bubble-x',link.offsetLeft-pad+'px')
    nav.style.setProperty('--bubble-w',link.offsetWidth+2*pad+'px')
    nav.classList.add('lit')
  }
  nav.addEventListener('pointerover',e=>show(e.target))
  nav.addEventListener('focusin',e=>show(e.target))
  for(const event of ['pointerleave','focusout'])nav.addEventListener(event,()=>nav.classList.remove('lit'))
  window.addEventListener('resize',()=>nav.classList.remove('lit'),{passive:true})

  for (const control of document.querySelectorAll('.button,.outline,.messenger-link,.theme-toggle,.menu-toggle,.assemble,.controls button')) {
    let frame=0
    function light(event){
      if(reducedMotion.matches)return
      cancelAnimationFrame(frame)
      frame=requestAnimationFrame(()=>{
        const rect=control.getBoundingClientRect()
        control.style.setProperty('--light-x',event.clientX-rect.left+'px')
        control.style.setProperty('--light-y',event.clientY-rect.top+'px')
      })
    }
    control.addEventListener('pointermove',light,{passive:true})
    control.addEventListener('pointerdown',light,{passive:true})
  }
})()
