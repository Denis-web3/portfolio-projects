(() => {
  const scene=document.querySelector('.sculpture')
  const stage=scene.querySelector('.stage')
  const model=stage.querySelector('.model')
  const toggle=scene.querySelector('.assemble')
  const caption=toggle.querySelector('span')
  const devices=[...scene.querySelectorAll('.device button')]
  let timer,assembled=false,manual=false

  function setLayout(joined){
    assembled=joined
    scene.classList.toggle('assembled',joined)
    caption.textContent=joined?'Разобрать сайт':'Собрать сайт'
    orient(0,0)
  }
  function stop(){
    manual=true
    clearTimeout(timer)
  }
  function flip(){
    stop()
    setLayout(!assembled)
  }
  function orient(x,y){
    model.style.rotate='y '+(assembled?0:x*12)+'deg'
    model.style.setProperty('--tilt',(assembled?0:y*-10)+'deg')
  }
  stage.addEventListener('pointermove',event=>{
    if(event.pointerType!=='mouse'||reducedMotion.matches)return
    const box=stage.getBoundingClientRect()
    orient((event.clientX-box.left)/box.width-.5,(event.clientY-box.top)/box.height-.5)
  })
  stage.addEventListener('pointerleave',()=>orient(0,0))
  stage.addEventListener('click',flip)
  toggle.addEventListener('click',flip)
  devices.forEach((button,index)=>button.addEventListener('click',()=>{
    stop()
    scene.classList.toggle('phone',index===1)
    devices.forEach((item,i)=>item.setAttribute('aria-pressed',String(i===index)))
  }))
  reducedMotion.addEventListener('change',()=>{
    stop()
    if(reducedMotion.matches)setLayout(true)
  })
  function demo(){
    if(manual)return
    timer=setTimeout(()=>{
      setLayout(true)
      timer=setTimeout(()=>setLayout(false),3100)
    },1600)
  }
  if(reducedMotion.matches)setLayout(true)
  else if('IntersectionObserver' in window){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(entry=>entry.isIntersecting)){
        observer.disconnect()
        demo()
      }
    },{threshold:.25})
    observer.observe(stage)
  }else demo()
})()
