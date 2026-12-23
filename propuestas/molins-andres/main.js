const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const head=$('header'),menu=$('.toggle'),form=$('form')
function openMenu(v){head.classList.toggle('open',v);menu.setAttribute('aria-expanded',v)}
menu.onclick=()=>openMenu(!head.classList.contains('open'))
head.addEventListener('click',e=>{if(e.target.closest('a'))openMenu(false)})
addEventListener('keydown',e=>{if(e.key==='Escape'&&head.classList.contains('open')){openMenu(false);menu.focus()}})
addEventListener('resize',()=>{if(innerWidth>940)openMenu(false)})

const ids=['blanca-molins','esther-andres']
const links=AREAS.map((a,i)=>`<a href="#${a.id}"><span>0${i+1}</span>${a.t}</a>`)
$('#list').innerHTML=links.join('')
all('#list a').forEach((el,i)=>{
 const preview=()=>{const im=$('#areas img');if(im.getAttribute('src')===AREAS[i].img)return;im.src=AREAS[i].img;if(!reduced.matches)im.animate([{opacity:.35,scale:1.04},{opacity:1,scale:1}],{duration:420})}
 el.onfocus=el.onpointerenter=preview
})
$('#people').innerHTML=SOC.map((p,i)=>`<article><a href="#${ids[i]}"><figure><img src="${p.img}" loading="lazy" alt="${p.n}"></figure><h3>${p.n}</h3><p>${p.e}</p><span class="line">Ver perfil</span></a></article>`).join('')
const qs=['¿Hay desacuerdo sobre una decisión de la sociedad?','¿Necesita revisar un contrato o reclamar un impago?','¿Tiene dificultades para afrontar sus deudas?','¿Ha recibido una resolución que quiere recurrir?']
const docs=['los estatutos, los acuerdos de la junta y las comunicaciones entre socios','el contrato, las facturas y las comunicaciones relacionadas','una relación de deudas, vencimientos y documentación contable','la resolución, la fecha de recepción y las comunicaciones previas']
const person=i=>`<a class="line" href="#${ids[i]}">${SOC[i].n}</a>`
function service(a,i){
 const faq=[['¿Cómo preparo la reunión?', 'Anote las fechas y sus preguntas. Si dispone de ellos, tenga a mano estos documentos para la reunión: '+docs[i]+'.'],['¿Debo enviar documentación ahora?', 'Para el primer contacto basta con el motivo general. Evite compartir documentos o datos sensibles.'],['¿Cuándo queda confirmada la cita?', 'La solicitud requiere confirmación del despacho. Consulte directamente la disponibilidad y los honorarios.']]
 return `<div class="split"><div><a class="line" href="#areas">Todas las especialidades</a><h1>${a.h}</h1><h3>${qs[i]}</h3><p>${a.d}</p><a class="btn" href="#consulta">Consultar sobre este asunto</a></div><figure><img src="${a.img}" alt=""></figure></div>
 <div class="split info"><div><h2>Asuntos habituales</h2>${a.l.map(([t,d])=>`<h3>${t}</h3><p>${d}</p>`).join('')}</div>
 <div><h2>Primera reunión</h2><p>Revisaremos los hechos, la documentación disponible y qué resultado espera obtener. El despacho confirmará quién llevará el asunto.</p>
 ${i===3?'<a class="line" href="#socias">Conocer al equipo</a>':person(0)+(i===1?'':'<br>'+person(1))}
 <h3>Preguntas frecuentes</h3>${faq.map(([q,r])=>`<details><summary>${q}</summary><p>${r}</p></details>`).join('')}<a class="btn" href="#consulta">Consultar sobre este asunto</a></div></div><h3>Otras especialidades</h3><div class="choices">${links.filter((_,k)=>k!==i).join('')}</div>`
}
function profile(i){
 const p=SOC[i]
 return `<div class="split"><div><a href="#socias" class="line">Equipo</a><h1>${p.n}</h1><div class="tag">Socia directora</div><p>${p.e}</p><p>Idiomas pendientes de confirmar.</p><a href="mailto:${p.m}" class="line">${p.m}</a><br><a href="#consulta" class="btn">Solicitar consulta</a></div>
 <figure><img src="${p.img}" alt="${p.n}"></figure></div><h2>Trayectoria</h2>${TL.map(([date,b,e,both])=>{const rows=both||!i?b:e;return rows.length?`<div class="event"><time>${date}</time><div>${rows.join('<br>')}</div></div>`:''}).join('')}<div class="more-profile"><p>Desde 2007, formación continua en derecho concursal y societario con Thomson Reuters Aranzadi.</p>${i?'':'<p>Miembro de AEMPI y AMEDNA.</p>'}<a class="line" href="#trayectoria">Historia del despacho</a></div><h3>Especialidades</h3><div class="choices">${links.filter((_,k)=>k<3&&(!i||k!==1)).join('')}</div>`
}
const detail=$('#detail'),home=$('#portada'),title=document.title,topic=$('#motivo')
let chosen=false
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(!a)return
 if(a.hasAttribute('data-topic')){topic.value=a.dataset.topic;chosen=true}
 if(a.href.startsWith('tel:'))count('llamadas')
})
function route(){
 const id=location.hash.slice(1)||'inicio',a=AREAS.findIndex(x=>x.id===id),i=ids.indexOf(id)
 if(a>=0||i>=0){
 if(a>=0&&!chosen)topic.value=AREAS[a].t
 if(i>=0&&!topic.value)topic.value=SOC[i].n
 document.title=(a>=0?AREAS[a].h:SOC[i].n)+' · Molins Andrés'
 detail.innerHTML=a>=0?service(AREAS[a],a):profile(i)
 home.hidden=true;detail.hidden=false
 scrollTo({top:0,behavior:'instant'})
 const h=$('#detail h1');h.tabIndex=-1;h.focus({preventScroll:true})
 }else{
 const back=home.hidden
 home.hidden=false;detail.hidden=true;detail.innerHTML='';document.title=title
 const dest=document.getElementById(id)||$('#inicio')
 if(back||location.hash){dest.scrollIntoView({behavior:back?'instant':'auto'});dest.tabIndex=-1;dest.focus({preventScroll:true})}
 }
 chosen=false;motion()
}
addEventListener('hashchange',route)
const counters={llamadas:0,inicios:0,simulaciones:0}
function count(k){counters[k]++}
form.addEventListener('input',()=>count('inicios'),{once:true})
const nameField=$('#nombre'),value=$('#dato'),channel=$('#canal'),out=$('output'),submit=$('button[type=submit]'),fail=$('#fail')
const values=['','']
let previous=0
channel.onchange=()=>{
 values[previous]=value.value;previous=channel.selectedIndex
 $('#tipo').textContent=channel.value
 value.type=previous?'tel':'email';value.value=values[previous];reset()
}
let busy=false
function reset(){out.textContent='';submit.disabled=false;submit.textContent='Simular solicitud';[nameField,value].forEach(el=>el.removeAttribute('aria-invalid'))}
form.addEventListener('input',reset)
function simulate(error){
 if(busy)return
 if(!document.getElementById('day').disabled&&!document.getElementById('day').reportValidity())return
 reset()
 for(const el of [nameField,value]){
 if(!el.value.trim()||!el.validity.valid||(el===value&&previous&&(!/^[+ ()0-9.-]+$/.test(value.value)||!/^\d{7,15}$/.test(value.value.replace(/\D/g,''))))){
 el.setAttribute('aria-invalid','true');out.textContent=el===nameField?'Indique su nombre.':'Revise el campo de contacto.';el.focus();return
 }}
 busy=true
 for(const el of form.elements)if(el!==out)el.disabled=true
 out.textContent='Simulando solicitud…'
 setTimeout(()=>{
 busy=false;for(const el of form.elements)el.disabled=false
 if(error){out.textContent='Fallo simulado. Puede intentarlo de nuevo o llamar al 948 226 787.';submit.textContent='Reintentar simulación'}
 else{count('simulaciones');out.textContent=document.getElementById('mode').lastElementChild.getAttribute('aria-pressed')==='true'?'Simulación completada. No se realizará ninguna llamada.':'Demostración completada. No se ha enviado ninguna solicitud ni reservado una cita.';submit.disabled=true}
 },700)
}
form.onsubmit=e=>{e.preventDefault();simulate(false)}
fail.onclick=()=>simulate(true)
const reduced=matchMedia('(prefers-reduced-motion: reduce)'),scene=$('.scene')
function motion(){
 head.classList.toggle('fixed',scrollY>35||home.hidden)
 const p=Math.min(1,Math.max(0,(scrollY-scene.offsetTop+100)/(scene.offsetHeight||1)))
 scene.style.setProperty('--open',reduced.matches?0:p)
 scene.classList.toggle('paused',home.hidden||p===1)
}
addEventListener('scroll',motion,{passive:true});addEventListener('resize',motion)
const io=new IntersectionObserver(items=>items.forEach(it=>it.target.classList.toggle('shown',it.isIntersecting)))
all('article,.end,#areas,#despacho figure').forEach(el=>io.observe(el))
route();motion()
