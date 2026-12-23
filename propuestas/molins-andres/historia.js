;(()=>{
 const story=document.querySelector('#trayectoria')
 const stage=story.querySelector('.story-stage')
 const panels=[...story.querySelectorAll('.story-page')]
 const pictures=[...story.querySelectorAll('img')]
 const controls=[...story.querySelectorAll('button')]
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 let selected=0,frame=0,distance=0,offset=0
 function display(n,progress){
  story.style.setProperty('--progress',progress)
  if(selected===n)return
  selected=n
  panels.forEach((panel,i)=>{
   panel.classList.toggle('current',i===n)
   panel.setAttribute('aria-hidden',i!==n)
   controls[i].setAttribute('aria-pressed',i===n)
   pictures[i].classList.toggle('current',i===n)
  })
 }
 function paint(){
  frame=0
  if(!distance||!story.offsetHeight)return
  const p=Math.max(0,Math.min(1,(offset-story.getBoundingClientRect().top)/distance))
  display(Math.round(p*2),p)
 }
 function update(){if(!frame)frame=requestAnimationFrame(paint)}
 function layout(){
  offset=parseFloat(getComputedStyle(story).getPropertyValue('--offset'))
  const canPin=!motion.matches&&stage.offsetHeight>0&&stage.offsetHeight+offset<=innerHeight+2
  story.classList.toggle('scrolling',canPin)
  distance=canPin?story.offsetHeight-stage.offsetHeight:0
  if(distance)paint()
  else display(selected,selected/2)
 }
 controls.forEach((button,i)=>{
  button.onclick=()=>{
   if(distance)window.scrollTo({top:window.scrollY+story.getBoundingClientRect().top-offset+distance*i/2,behavior:'instant'})
   display(i,i/2)
  }
  button.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const target=controls[(i+(e.key==='ArrowRight'?1:2))%3]
   target.focus({preventScroll:true});target.click()
  }
 })
 addEventListener('scroll',update,{passive:true})
 addEventListener('resize',layout)
 addEventListener('hashchange',layout)
 motion.addEventListener('change',layout)
 new ResizeObserver(layout).observe(stage)
 document.fonts.ready.then(layout)
 layout()
})()
