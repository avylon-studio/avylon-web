;(()=>{
 const pictures=all('.scene img'),buttons=all('#slides button[aria-pressed]')
 const captions=['Blanca Molins y Esther Andrés','Atención en el despacho','Biblioteca del despacho']
 const caption=$('#caption'),pause=$('#togglePhotos')
 let active=0, timer, inView=false, playing=!reduced.matches, fade, pending=null
 const schedule=()=>{
  clearTimeout(timer)
  if(playing && inView && !document.hidden)
   timer=setTimeout(()=>show((active+1)%pictures.length),7500)
 }
 function show(index){
  if(fade){pending=index;return}
  schedule()
  if(index===active)return
  const incoming=pictures[index],old=pictures[active]
  if(!incoming.complete||!incoming.naturalWidth)return
  old.style.zIndex='1'
  incoming.style.zIndex='2'
  incoming.classList.add('visible')
  active=index
  buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===index)))
  pictures.forEach((p,k)=>p.setAttribute('aria-hidden',String(index!==k)))
  function finish(){
   old.classList.remove('visible')
   old.style.zIndex=''
   incoming.style.zIndex=''
   fade=null
   if(pending!==null){const next=pending;pending=null;show(next)}
  }
  if(reduced.matches||!incoming.animate){caption.textContent=captions[index];finish();return}
  // Keep the outgoing image opaque to prevent a flash of background.
  fade=incoming.animate([{opacity:0},{opacity:1}],{duration:2400,easing:'ease-in-out'})
  fade.onfinish=finish
  caption.animate([{opacity:1},{opacity:0},{opacity:1}],{duration:900})
  setTimeout(()=>caption.textContent=captions[index],450)
 }
 function sync(){
  pause.setAttribute('aria-label',playing?'Pausar fotografías':'Reanudar fotografías')
  pause.classList.toggle('stopped',!playing)
  caption.setAttribute('aria-live',playing?'off':'polite')
  schedule()
 }
 pause.onclick=()=>{playing=!playing;sync()}
 buttons.forEach((b,i)=>b.onclick=()=>show(i))
 reduced.addEventListener('change',()=>{playing=!reduced.matches;sync()})
 document.addEventListener('visibilitychange',schedule)
 new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()}).observe(scene)
 sync()
})()
const icons=['M5 38V12L22 4V38M22 14L37 10V38M1 38H42M10 15V33M16 12V33M28 19V34M33 17V34','M5 36V15Q5 4 16 4T27 15V36ZM17 36V24Q17 14 28 14T39 24V36Z','M22 3L41 14L22 25L3 14ZM3 21L22 32L41 21M3 28L22 39L41 28','M3 14L22 4L41 14ZM4 36H40M1 40H43M9 17V33M17 17V33M27 17V33M35 17V33']
all('#list a').forEach((a,i)=>a.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 44 44"><path d="'+icons[i]+'"/></svg>'))
const groups=[
 ['Represento a una empresa',[['Desacuerdo entre socios',0],['Contrato con un proveedor',0],['Dificultades para pagar deudas',2]]],
 ['Soy particular',[['Revisar un contrato de alquiler',1],['Reclamar un impago',1],['Reclamar daños',1]]],
 ['Tengo un asunto con la Administración',[['He recibido una sanción',3],['Necesito una licencia',3]]]
]
const wizard=$('#wizard')
function guide(group=-1,item=-1,focus=true){
 const choices=group<0?groups:groups[group][1]
 const a=item>=0?AREAS[choices[item][1]]:null
 wizard.innerHTML='<div>'+(a?'<h3>'+a.t+'</h3><p>'+a.c+'</p><div class="choices"><a href="#'+a.id+'" data-topic="'+choices[item][0]+'">Explorar esta especialidad</a></div><a class="btn" href="#consulta" data-topic="'+choices[item][0]+'">Solicitar consulta</a>':choices.map(([name])=>'<button>'+name+'</button>').join(''))+(group>=0?'<button class="back">Volver a elegir</button>':'')+'</div>'
 all('#wizard button').forEach((b,i)=>b.onclick=()=>b.className==='back'?guide(item<0?-1:group):group<0?guide(i):guide(group,i))
 if(focus)wizard.querySelector('button,a').focus({preventScroll:true})
}
guide(-1,-1,false)
const day=$('#day')
function minimum(){day.min=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid'}).format(new Date())}
minimum();day.onfocus=minimum
all('#mode button').forEach((b,i)=>b.onclick=()=>{
 all('#mode button').forEach((x,k)=>x.setAttribute('aria-pressed',k===i))
 day.parentElement.hidden=!!i;day.disabled=!!i
 if(i){day.value='';channel.selectedIndex=1;channel.onchange()}
 channel.parentElement.hidden=!!i;reset()
})
const phases=[$('#areas'),$('#people')]
let frame
function paint(){
 frame=0
 if(reduced.matches||home.hidden)return
 phases.forEach(el=>{
 const r=el.getBoundingClientRect()
 if(r.top>innerHeight||r.bottom<0)return
 el.style.setProperty('--phase',(innerHeight-r.top)/(innerHeight+r.height))
 })
}
function update(){if(!frame)frame=requestAnimationFrame(paint)}
;['scroll','resize','hashchange'].forEach(e=>addEventListener(e,update,{passive:true}))
paint()
if(!reduced.matches){
 const loader=new IntersectionObserver(entries=>{
 if(!entries.some(e=>e.isIntersecting))return
 loader.disconnect()
 const s=document.createElement('script');s.src='/propuestas/molins-andres/three.min.js';s.onload=()=>{const t=document.createElement('script');t.src='/propuestas/molins-andres/firma.js';document.head.append(t)};document.head.append(s)
 },{rootMargin:'650px'})
 all('.art').forEach(a=>loader.observe(a))
}
const sculptures=all('.art')
function spread(){
 if(reduced.matches)return
 sculptures.forEach((s,i)=>{
 const r=s.getBoundingClientRect()
 if(!r.height||r.bottom<0||r.top>innerHeight)return
 const p=(innerHeight-r.top)/(innerHeight+r.height)
 s.style.setProperty('--spread',i?Math.max(0,1-p*2):p)
 })
}
addEventListener('scroll',spread,{passive:true});addEventListener('resize',spread);spread()
document.getElementById('test').onclick=()=>{
 fail.hidden=false
 form.scrollIntoView()
 nameField.focus({preventScroll:true})
}