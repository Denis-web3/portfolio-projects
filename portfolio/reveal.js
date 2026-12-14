// The entrance belongs to the deck only. Leave its controls and the page stationary.
(() => {
  const deck = document.querySelector('.cards')
  if (!deck?.animate || !('IntersectionObserver' in window) || reducedMotion.matches) return
  const gallery = deck.closest('.showcase')
  const active = []
  function stop() {
    observer.disconnect()
    active.forEach(animation => animation.cancel())
    active.length = 0
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    observer.disconnect()
    if (reducedMotion.matches || gallery.matches(':focus-within')) return
    const timing = {duration: mobileMenu.matches ? 650 : 900, easing:'cubic-bezier(.16,.88,.25,1)', fill:'backwards'}
    active.push(deck.animate([
      {opacity:.25,transform:'perspective(1000px) translateY(10%) rotateX(12deg) rotateZ(-4deg) scale(.88)'},
      {opacity:1,transform:'none'}
    ], timing))
    for (const card of deck.querySelectorAll('[data-pos="1"],[data-pos="2"]')) {
      active.push(card.animate([{transform:'scale(.94)'},{transform:'translateX(var(--offset)) rotate(var(--angle)) scale(var(--scale))'}],{...timing,delay:110}))
    }
  },{threshold:.08})
  gallery.addEventListener('pointerdown',stop,{once:true,passive:true})
  gallery.addEventListener('focusin',stop,{once:true})
  reducedMotion.addEventListener('change',stop,{once:true})
  observer.observe(deck)
})()
