(()=>{
const $=s=>document.querySelector(s)
const gallery=$('.gallery'),deck=$('.cards'),cards=[...deck.children]
const titles=cards.map(a=>a.querySelector('h3').textContent)
let active=0,drag=null,blockClick=false
const choices=titles.map((title,i)=>{
 const b=document.createElement('button')
 b.textContent=title
 b.onclick=()=>show(i)
 $('.picker').append(b)
 return b
})
function show(index){
 active=(index+cards.length)%cards.length
 cards.forEach((card,i)=>{
  const pos=(i-active+cards.length)%cards.length
  card.style.zIndex=cards.length-pos
  card.style.setProperty('--angle',[0,6,-6,-10,10][pos]+'deg')
  card.style.setProperty('--offset',[0,4,-4,-10,10][pos]+'%')
  card.style.setProperty('--scale',1-pos*.038)
  card.dataset.pos=pos
  card.inert=pos!==0
  card.tabIndex=pos===0?0:-1
  card.setAttribute('aria-label','Открыть проект '+titles[i])
  choices[i].setAttribute('aria-pressed',String(!pos))
 })
 $('.controls span').textContent=titles[active]+' · '+(active+1)+' / '+cards.length
}
show(0)
$('.controls button').onclick=()=>show(active-1)
$('.controls button:last-child').onclick=()=>show(active+1)
gallery.onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return
 e.preventDefault()
 gallery.focus({preventScroll:true})
 show(active+(e.key==='ArrowLeft'?-1:1))
}
deck.ondragstart=e=>e.preventDefault()
deck.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||drag)return
 blockClick=false
 drag={x:e.clientX,y:e.clientY,id:e.pointerId}
}
deck.onpointermove=e=>{
 const b=deck.getBoundingClientRect()
 if(drag && drag.id===e.pointerId){
  const dx=e.clientX-drag.x
  if(!blockClick && Math.abs(dx)>8 && Math.abs(dx)>Math.abs(e.clientY-drag.y)){
   deck.setPointerCapture(e.pointerId)
   blockClick=true
   deck.classList.add('drag')
  }
  if(blockClick){
   deck.style.setProperty('--dx',Math.max(-80,Math.min(80,dx*.45))+'px')
   deck.style.setProperty('--roll',Math.sign(dx)*Math.min(14,Math.abs(dx)/10)+'deg')
  }
 }else if(!reducedMotion.matches&&e.pointerType==='mouse'){
  deck.style.setProperty('--ry',8*((e.clientX-b.left)/b.width-.5)+'deg')
  deck.style.setProperty('--rx',-8*((e.clientY-b.top)/b.height-.5)+'deg')
 }
}
deck.onpointerleave=()=>['--ry','--rx'].forEach(k=>deck.style.removeProperty(k))
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x
 drag=null
 deck.classList.remove('drag')
 ;['--dx','--roll'].forEach(k=>deck.style.removeProperty(k))
 if(blockClick && e.type==='pointerup' && Math.abs(dx)>34){
  const outgoing=cards[active]
  if(!reducedMotion.matches)outgoing.animate([{transform:'translateX('+Math.sign(dx)*12+'%) rotate('+Math.sign(dx)*7+'deg)',opacity:1},{transform:'translateX('+Math.sign(dx)*32+'%) rotate('+Math.sign(dx)*18+'deg)',opacity:0}],{duration:270,easing:'ease-out'})
  show(active+(dx>0?-1:1))
 }
}
window.addEventListener('pointerup',release)
window.addEventListener('pointercancel',release)
deck.onclick=e=>{if(blockClick&&e.detail)e.preventDefault()}

const options=$('#options'),ssl=$('#extra input'),out=$('output')
let quote=''
function update(){
 const item=$('input[name=service]:checked'),base=Number(item.value)
 const solo=base===2500
 $('#extra').hidden=solo||!base
 if($('#extra').hidden)ssl.checked=false
 const name=item.nextElementSibling.querySelector('b').textContent+(ssl.checked?' + SSL':'')
 const total=base+(ssl.checked?Number(ssl.value):0)
 $('#selection').textContent=name
 out.classList.toggle('custom',!base)
 out.textContent=base?(solo?'':'от ')+total.toLocaleString('ru-RU')+' ₽':'По договорённости'
 $('#note').textContent=solo?'Стоимость установки сертификата.':base?'Предварительная стоимость. Точную сумму назову после обсуждения задачи.':'Опишите задачу, и я оценю объём работы.'
 quote=name+' — '+out.textContent+'.'
}
options.onchange=update
window.addEventListener('pageshow',update)
update()
let previous=''
$('#discuss').onclick=()=>{
 const message=$('textarea'),draft=message.value
 const intro='Меня интересует услуга: '+quote
 const rest=previous&&draft.startsWith(previous)?draft.slice(previous.length).trimStart():draft
 if(intro.length+rest.length+2<=message.maxLength){
  message.value=intro+'\n\n'+rest
  previous=intro
 }else{
  alert('В поле уже много текста. Сократите его, чтобы добавить расчёт.')
 }
 location.hash='contact'
 $('#contact-form input[name=name]').focus({preventScroll:true})
}
const ambient=$('.ambient'),bar=$('.reading')
function progress(){
 const max=document.documentElement.scrollHeight-innerHeight
 bar.style.transform='scaleX('+Math.max(0,Math.min(1,scrollY/(max||1)))+')'
}
progress()
addEventListener('scroll',progress,{passive:true})
addEventListener('resize',progress)
addEventListener('pointermove',e=>{
 if(reducedMotion.matches||e.pointerType!=='mouse')return
 ambient.style.setProperty('--x',e.clientX+'px')
 ambient.style.setProperty('--y',e.clientY+'px')
},{passive:true})
document.querySelectorAll('.button,.outline').forEach(button=>{
 button.onpointermove=e=>{
  if(reducedMotion.matches||e.pointerType!=='mouse')return
  const b=button.getBoundingClientRect()
  button.style.translate=(e.clientX-b.left-b.width/2)*.07+'px '+(e.clientY-b.top-b.height/2)*.16+'px'
 }
 button.onpointerleave=()=>button.style.translate=''
})
})()
