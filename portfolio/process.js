(() => {
  const section = document.querySelector('#process')
  const board = section.querySelector('.storyboard')
  const steps = [...section.querySelectorAll('.chapters article')]
  const buttons = [...section.querySelectorAll('.steps-track button')]
  const element = selector => section.querySelector(selector)
  const frame = element('.studio-window'), halo = element('.halo')
  const photo = element('.mock-photo img'), mock = element('.mock')
  const cursor = element('.pointer'), line = element('.support path')
  const pieces = ['.brief','.swatches','.snippet','.handset','.ok','.support'].map(element)
  const mobile = matchMedia('(max-width:760px)')
  const clamp = x => Math.max(0, Math.min(1,x))
  const smooth = x => clamp(x)**2*(3-2*clamp(x))
  const mix = (a,b,f) => a+(b-a)*f
  let selected=-1, pin=0,travel=0,active=false,previous=-1,queued=false,trigger,engine
  const camera = [
    [6,-4,12,-23,-7,.89],
    [-4,0,3,14,4,1.04],
    [6,-5,9,-14,-4,1],
    [-15,-4,3,12,-3,.88],
    [-5,-4,7,-13,3,.99]
  ]
  function display(progress) {
    if(!active)return
    const t=clamp(progress*1.1-.05)*4
    if(t===previous)return
    previous=t
    const current=Math.round(t)
    const index=Math.min(3,Math.floor(t))
    const f=smooth((t-index-.14)/.72)
    const [x,y,rx,ry,rz,scale]=camera[index].map((v,i)=>mix(v,camera[index+1][i],f))
    frame.style.transform='translate('+x+'%,'+y+'%) rotateX('+rx+'deg) rotateY('+ry+'deg) rotateZ('+rz+'deg) scale('+scale+')'
    halo.style.transform='rotate('+(-32+49*t)+'deg) scale('+(1+.12*Math.sin(t*Math.PI))+')'
    mock.style.clipPath='inset(0 '+(100*(1-smooth((t-.48)/.86)))+'% 0 0)'
    photo.style.filter='grayscale('+(1-smooth((t-1.08)/.65))+')'
    photo.style.transform='scale('+(1+.32*(1-smooth((t-.9)/1.2)))+')'
    const pointerPhase=smooth((t-.02)/1.45)
    cursor.style.opacity=1-smooth((t-1.25)/.45)
    cursor.style.transform='translate('+ (350+535*pointerPhase)+'%,'+(360-160*Math.sin(pointerPhase*Math.PI))+'%) rotate('+(-12+pointerPhase*24)+'deg)'
    line.style.strokeDasharray=1
    line.style.strokeDashoffset=1-smooth((t-3.42)/.55)
    pieces.forEach((item,i)=>{
      const d=t-[0,1,2,3,3.14,4][i]
      const strength=1-smooth((Math.abs(d)-.16)/.49)
      item.style.opacity=strength
      item.style.transform='translateY('+(-36*d)+'%) rotate('+([-7,7,-4,6,-3,4][i]-d*15)+'deg) scale('+(.68+.32*strength)+')'
    })
    board.style.setProperty('--progress',t/4)
    steps.forEach((step,i)=>{
      step.style.visibility=i===current?'visible':'hidden'
      if (i===current && selected!==current && selected>=0 && step.animate) {
        const offset=current>selected?22:-22
        step.animate([{opacity:.25,transform:'translateY('+offset+'px)'},{opacity:1,transform:'none'}],
          {duration:330,easing:'cubic-bezier(.18,.75,.22,1)'})
      }
      if(i===current)buttons[i].setAttribute('aria-current','step')
      else buttons[i].removeAttribute('aria-current')
    })
    selected=current
  }
  function update(){
    queued=false
    if(active)display((pin-section.getBoundingClientRect().top)/travel)
  }
  function queue(){
    if(!queued){queued=true;requestAnimationFrame(update)}
  }
  function layout(){
    trigger?.kill()
    trigger=null
    active=false
    previous=-1
    section.classList.toggle('active',!reducedMotion.matches)
    pin=parseFloat(getComputedStyle(section).getPropertyValue('--pin'))
    const height=board.offsetHeight
    const room=innerHeight-pin-12
    active=!reducedMotion.matches && height<=room
    section.classList.toggle('active',active)
    if(!active){
      selected=-1
      for(const node of [...steps,...pieces,frame,halo,photo,mock,cursor,line])node.removeAttribute('style')
      return
    }
    pin+=Math.min(90,Math.max(0,(room-height)*.42))
    board.style.top=pin+'px'
    travel=4*Math.round(Math.min(510,innerHeight*(mobile.matches ? .45 : .54)))
    section.style.setProperty('--travel',travel+'px')
    update()
    if(engine){
      trigger=engine.create({
        trigger:section,start:()=> 'top '+pin+'px',end:()=>'+='+travel,
        onUpdate:self=>display(self.progress),onRefresh:update
      })
    }
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{
    if(!active)return
    const top=scrollY+section.getBoundingClientRect().top-pin+travel*(.05+i/4)/1.1
    window.scrollTo({top,behavior:'smooth'})
  }))
  window.addEventListener('scroll',()=>{if(!trigger&&active)queue()},{passive:true})
  let lastWidth=innerWidth,lastHeight=innerHeight
  window.addEventListener('resize',()=>{
    if(innerWidth===lastWidth&&Math.abs(innerHeight-lastHeight)<110&&mobile.matches)return
    lastWidth=innerWidth;lastHeight=innerHeight
    layout()
  })
  reducedMotion.addEventListener('change',layout)
  layout()
  document.fonts?.ready.then(layout)
  // Native scroll remains available if either pinned dependency is unavailable.
  function load(name,done){
    const script=document.createElement('script')
    script.src='https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/'+name+'.min.js'
    script.referrerPolicy='no-referrer'
    script.onload=done
    document.head.append(script)
  }
  if(!reducedMotion.matches)load('gsap',()=>load('ScrollTrigger',()=>{
    if(!window.gsap||!window.ScrollTrigger)return
    gsap.registerPlugin(ScrollTrigger)
    engine=ScrollTrigger
    layout()
  }))
})()
