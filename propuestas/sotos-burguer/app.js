const $=q=>document.querySelector(q), clamp=x=>Math.min(1,Math.max(0,x)), smooth=x=>clamp(x)**2*(3-2*clamp(x)), reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const mobile=$('#mobile'),booking=$('#booking'),toggle=$('#toggle');
toggle.onclick=()=>mobile.showModal();
for(const popup of [mobile,booking]){
 popup.querySelector('.close').onclick=()=>popup.close();
 popup.onclick=e=>{if(e.target===popup){const b=popup.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)popup.close()}}
}
mobile.querySelectorAll('a').forEach(a=>a.onclick=()=>mobile.close());
matchMedia('(max-width:700px), (max-width:960px) and (max-height:550px)').addEventListener('change',e=>{if(!e.matches)mobile.close()});
function initBooking(){
 const day=$('#day'),review=$('#review'),people=$('#people'),times=$('#times'),dates=$('#dates'),shifts=$('#shifts');
 const madrid=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Madrid',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const now=()=>madrid.format(new Date()).split(' ');
 const asDate=iso=>new Date(iso+'T12:00:00Z');
 const label=(iso,options)=>asDate(iso).toLocaleDateString('es-ES',{timeZone:'UTC',...options});
 const advance=(iso,n)=>new Date(asDate(iso).getTime()+n*86400000).toISOString().slice(0,10);
 let time='',number=2,shift='';
 function party(n){number=Math.max(1,n);people.value=number;$('#less').disabled=number===1}
 $('#less').onclick=()=>party(number-1);$('#more').onclick=()=>party(number+1);
 function button(parent,title,click){
  const btn=document.createElement('button');btn.type='button';btn.textContent=title;btn.onclick=click;parent.append(btn);return btn
 }
 function mark(parent,target){for(const btn of parent.children)btn.setAttribute('aria-pressed',btn===target)}
 function week(start,today){
  dates.replaceChildren();
  for(let n=0;n<7;n++){
   const iso=advance(start,n),name=iso!==today?label(iso,{weekday:'short'}).replace('.',''):'Hoy';
   const btn=button(dates,name,()=>{day.value=iso;slots()});
   const num=document.createElement('b');num.textContent=iso.slice(-2);btn.append(num);btn.dataset.date=iso;
   btn.setAttribute('aria-label',label(iso,{weekday:'long',day:'numeric',month:'long'}))
  }
 }
 function clearTime(){time='';review.disabled=true;review.firstChild.textContent='Revisar selección '}
 function slots(){
  const [today,current]=now();day.min=today;
  const valid=day.value&&day.validity.valid;
  $('#dayName').textContent=valid?label(day.value,{weekday:'short',day:'numeric',month:'short'}):'Día';
  const base=valid&&day.value>advance(today,6)?advance(today,Math.floor((asDate(day.value)-asDate(today))/604800000)*7):today;
  if(dates.firstChild?.dataset.date!==base)week(base,today);
  mark(dates,[...dates.children].find(btn=>btn.dataset.date===day.value));
  clearTime();times.replaceChildren();shifts.replaceChildren();
  if(!day.value||!day.validity.valid){times.textContent='Elige una fecha a partir de hoy.';return}
  const weekday=asDate(day.value).getUTCDay();
  if(weekday===1){times.textContent='Los lunes, consulta el horario por teléfono.';return}
  const periods=weekday===6||weekday===0?[[720,weekday===6?1350:1260]]:[[720,870],[1110,weekday===5?1380:weekday===4?1290:1260]];
  const groups=new Map();
  for(const [start,end] of periods)for(let i=start;i<=end;i+=30){
   const slot=Math.floor(i/60)+':'+(i%60?'30':'00');
   if(today===day.value&&slot<=current)continue;
   const meal=i<960?'Comida':i<1110?'Tarde':'Cena';
   if(!groups.has(meal))groups.set(meal,[]);
   groups.get(meal).push(slot)
  }
  if(!groups.size){times.textContent='Ya no quedan horas para hoy. Elige otro día.';return}
  function choose(meal,el){
   mark(shifts,el);clearTime();shift=meal;times.replaceChildren();
   for(const slot of groups.get(meal)){
    const btn=button(times,slot,()=>{
     time=slot;mark(times,btn);review.disabled=false;review.firstChild.textContent='Revisar · '+slot+' h '
    });
    btn.setAttribute('aria-pressed','false')
   }
  }
  if(!groups.has(shift))shift=groups.keys().next().value;
  for(const meal of groups.keys()){
   const el=button(shifts,meal,()=>choose(meal,el));
   el.setAttribute('aria-pressed','false')
  }
  choose(shift,[...shifts.children].find(btn=>btn.textContent===shift))
 }
 day.oninput=slots;
 function show(edit){
  $('#selection').hidden=!edit;$('#summary').hidden=edit;$('#booktitle').textContent=edit?'Reserva tu mesa':'Tu selección';booking.scrollTop=0
 }
 document.querySelectorAll('.book').forEach(btn=>btn.onclick=()=>{
  mobile.close();party(2);shift='';day.value=now()[0];slots();show(true);booking.showModal();booking.scrollTop=0
 });
 review.onclick=()=>{
  const [d,h]=now();if(!time||day.value<d||(day.value===d&&time<=h)){slots();return}
  const date=label(day.value,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  $('#details').replaceChildren();
  for(const [name,value] of [['Fecha',date],['Hora',time+' h'],['Comensales',number]]){
   const line=document.createElement('p'),strong=document.createElement('strong');strong.textContent=value;line.append(name,strong);$('#details').append(line)
  }
  show(false);$('#edit').focus()
 };
 $('#edit').onclick=()=>{show(true);day.focus({preventScroll:true})};
}
initBooking();
function buildMenu(){
 const paths=[
 '<path d="M5 22C5 2 43 2 43 22Z M7 36h34q0 7-7 7H14q-7 0-7-7ZM5 26q4-3 8 0t8 0t8 0t8 0q3-2 6 0M8 31h32M14 16l2-1m6-4 1 1m8 2 2 1m-9 2 1 1"/>',
 '<g transform="rotate(-27 24 24)"><path d="M4 23Q3 10 16 10h16q13 0 12 13H4ZM5 32h38q0 6-7 6H12q-7 0-7-6ZM4 27q4-3 8 0t8 0t8 0t8 0t8 0M14 11l3 5m5-6 3 5m5-5 3 5"/></g>',
 '<path d="M9 19q15 9 30 0l-4 23H13ZM12 20 7 9l5-2 6 14m-1-5L16 5l6-1 1 17m1-5 3-10 5 1-3 14m3-4 5-7 5 3-5 7"/><path d="m24 27 1.6 3 3.4.5-2.5 2.5.6 3.5L24 35l-3.1 1.5.6-3.5-2.5-2.5 3.4-.5Z"/>',
 '<circle cx="24" cy="24" r="20"/><path d="M12 20q-1-8 7-8 4 0 7 4 7 5 0 10-6 3-8-1-6 0-6-5Z"/><circle cx="20" cy="19" r="2.8"/><path d="m32 16 4 6m-2 4 3 1M16 31l5 4m3-4 5 3m0-5 3 1"/>',
 '<path d="M4 31h40l-6 8H10ZM9 30q-5-7 1-11l7-4q6-3 10 3t-3 10l-5 3M28 22q6-6 11 0 3 4 0 9M14 16 9 5m25 14 4-11M13 23l1-1m6-2 1 1m11 5h1"/>',
 '<path d="M7 16v22q0 4 4 4h19q4 0 4-4V15m0 4h6q4 0 4 5v4q0 6-10 6M14 23v12m7-12v12m6-12v12"/><path d="M7 16Q1 12 6 8q2-2 6-1 6-7 12 0 7-3 10 3 4 7-4 7h-5q-5-3-9 0-5 2-9-1Z"/>'
 ];
 const icon=d=>'<svg aria-hidden="true" viewBox="0 0 48 48">'+d+'</svg>';
 const heart=icon('<path d="M24 41 7 24C-4 10 14-1 24 13 34-1 52 10 41 24Z"/>');
 const cats=Object.keys(SOTOS_MENU),items=cats.flatMap((cat,k)=>SOTOS_MENU[cat].map(item=>({...item,k,cat,id:cat+'/'+item.name})));
 const filters=$('#filters'),list=$('#dishes'),ticket=$('#ticket'),input=$('#query'),storeKey='sotos.favs.v1';
 let selected=0,chosen=new Set();
 try{const prev=JSON.parse(localStorage.getItem(storeKey));if(Array.isArray(prev))chosen=new Set(prev.filter(id=>items.some(i=>i.id===id)))}catch{}
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const count=()=>$('#saved b').textContent=chosen.size;
 function change(id){
  if(chosen.has(id))chosen.delete(id);else chosen.add(id);
  try{localStorage.setItem(storeKey,JSON.stringify([...chosen]))}catch{}
  count()
 }
 const show=$('#showcase'),wheel=$('#wheel'),plates=$('#plates'),save=$('#quickSave');
 const burgers=[0,2,3,4].map(idx=>items[idx]);
 let current=0,startX=null;
 function syncSave(){
  const on=chosen.has(burgers[current].id);
  save.innerHTML=heart+(on?'En mi lista':'Guardar en mi lista');
  save.setAttribute('aria-pressed',String(on))
 }
 function drawDish(){
  const item=burgers[current];
  [...plates.children].forEach((el,i)=>{
   const step=(i-current+5)%4-1;
   el.dataset.step=step;el.disabled=step===2;el.setAttribute('aria-hidden',String(step===2))
  });
  $('#position').textContent='0'+(current+1)+'   /   04';
  $('#dishName').textContent=item.name.replace('Burger ','');
  $('#dishText').textContent=item.desc;
  if(!reduced)$('#dishName').animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420});
  syncSave()
 }
 function slide(n){current=(current+n+4)%4;drawDish()}
 burgers.forEach((item,i)=>{
  const el=document.createElement('button'),im=new Image();
  im.src='/propuestas/sotos-burguer/assets/'+('dish'+i)+'.webp';im.alt=item.name;im.draggable=false;
  el.append(im);el.tabIndex=-1;el.onclick=()=>{if(current!==i){current=i;drawDish()}else slide(1)};
  plates.append(el)
 });
 $('#prev').onclick=()=>slide(-1);$('#next').onclick=()=>slide(1);
 wheel.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();slide(e.key==='ArrowRight'?1:-1)}};
 let swiped=false;
 wheel.onpointerdown=e=>{startX=e.clientX;swiped=false};
 wheel.onpointermove=e=>{
  if(startX===null)return;
  const d=e.clientX-startX;
  if(Math.abs(d)>9){swiped=true;wheel.setPointerCapture(e.pointerId);plates.style.transform='translateX('+Math.max(-110,Math.min(110,d*.43))+'px)'}
 };
 wheel.onpointercancel=()=>{startX=null;plates.style.transform=''};
 wheel.onpointerup=e=>{
  if(startX!==null&&Math.abs(e.clientX-startX)>34)slide(e.clientX<startX?1:-1);
  startX=null;plates.style.transform=''
 };
 wheel.addEventListener('click',e=>{if(swiped&&e.detail){e.stopPropagation();swiped=false}},true);
 save.onclick=()=>{change(burgers[current].id);paint()};
 drawDish();
 function paint(){
  syncSave();show.hidden=!!input.value.trim()||selected!==0;
  const q=norm(input.value.trim()),shown=items.filter(i=>q?q.split(/\s+/).every(word=>norm([i.name,i.desc,i.cat].join(' ')).includes(word)):i.k===selected);
  [...filters.children].forEach((el,k)=>{el.classList.toggle('active',!q&&k===selected);el.setAttribute('aria-pressed',!q&&k===selected)});
  $('#reset').hidden=!q;
  $('#status').textContent=q?(shown.length===1?'1 resultado':shown.length+' resultados'):'';
  list.replaceChildren();
  if(!shown.length)list.innerHTML='<p class="empty">No hemos encontrado ese plato. Prueba con otro ingrediente.</p>';
  shown.forEach((item,j)=>{
   const card=document.createElement('article');
   card.style.animationDelay=Math.min(210,j*39)+'ms';
   card.innerHTML='<div>'+(q?'<small>'+item.cat+'</small>':'')+'<h3>'+item.name+(item.price?'<b>'+item.price+'</b>':'')+'</h3>'+(item.desc?'<p>'+item.desc+'</p>':'')+'</div><button class="love">'+heart+'</button>';
   const btn=card.querySelector('button');
   function state(){
    btn.setAttribute('aria-pressed',chosen.has(item.id));
    btn.title=(chosen.has(item.id)?'Quitar de mi lista · ':'Guardar en mi lista · ')+item.name;
    btn.setAttribute('aria-label',btn.title)
   }
   state();btn.onclick=()=>{change(item.id);state()};list.append(card)
  })
 }
 cats.forEach((cat,k)=>{
  const btn=document.createElement('button');btn.innerHTML=icon(paths[k])+cat;
  btn.onclick=()=>{selected=k;input.value='';paint()};filters.append(btn)
 });
 input.oninput=paint;$('#reset').onclick=()=>{input.value='';paint();input.focus()};
 function receipt(){
  const box=$('#chosen');box.replaceChildren();$('#hint').hidden=!chosen.size;
  if(!chosen.size)box.innerHTML='<p class="empty">Toca el corazón de un plato para guardarlo aquí.</p>';
  for(const id of chosen){
   const dish=items.find(i=>i.id===id),row=document.createElement('div');
   row.innerHTML='<div><small>'+dish.cat+'</small><h3>'+dish.name+'</h3></div><strong>'+(dish.price||'')+'</strong><button class="love" aria-pressed="true">'+heart+'</button>';
   const remove=row.querySelector('button');remove.setAttribute('aria-label','Quitar '+dish.name);
   remove.onclick=()=>{const index=[...box.children].indexOf(row);change(id);receipt();paint();(box.children[Math.min(index,box.children.length-1)]?.querySelector('button')||$('#backMenu')).focus()};box.append(row)
  }
 }
 $('#saved').onclick=()=>{receipt();ticket.showModal()};
 $('#dismiss').onclick=$('#backMenu').onclick=()=>ticket.close();
 ticket.onclick=e=>{if(e.target===ticket){const r=ticket.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)ticket.close()}};
 count();paint()
}
buildMenu();
const hero=$('#hero'),layers=$('#layers'),rows=[...document.querySelectorAll('h1 span')],soto=$('#soto'),beer=$('#beer');
let mx=0,my=0,tx=0,ty=0,turn=0,angle=0,grab,override=null,spread=0,lastScroll=0,clock=0,previous=performance.now();
window.addEventListener('pointermove',e=>{tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;if(grab!=null){turn=Math.max(-.72,Math.min(.72,turn+(e.clientX-grab)*.006));grab=e.clientX}});
layers.onpointerdown=e=>{grab=e.clientX;layers.setPointerCapture(e.pointerId)};layers.onlostpointercapture=()=>grab=null;
$('#rotate').onclick=()=>turn=turn>=0?-.56:.56;
$('#split').onclick=()=>{override=spread>.5?0:1;lastScroll=scrollY};
layers.onkeydown=e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn=e.key==='ArrowRight'?.56:-.56}if(e.key==='Enter')$('#split').click()};
let drawHero,drawBurger;
const foods=['bun-bottom','bacon','patty','cheese','greens','bun-top'];
function setup(host){
 const r=new THREE.WebGLRenderer({antialias:false,alpha:true,powerPreference:'high-performance'}),scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(27,1,.1,30);
 host.append(r.domElement);cam.position.z=5;
 function size(){let w=host.clientWidth,h=host.clientHeight;cam.aspect=w/h;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(1.7,devicePixelRatio,1750/w));r.setSize(w,h,false)}
 size();new ResizeObserver(size).observe(host);
 return [scene,()=>r.render(scene,cam)]
}
function mesh(url,w,h,n){
 const tex=new THREE.TextureLoader().load('/propuestas/sotos-burguer/assets/'+url+'.webp');tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h,n,n/2),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
 return m
}
try{
 const [scene,render]=setup(hero),piece=mesh('sotoHero',2.52,1.68,120),pos=piece.geometry.attributes.position,base=pos.array.slice();scene.add(piece);
 const chips=[];
 for(let i=0;i<19;i++){
 let chip=new THREE.Mesh(new THREE.DodecahedronGeometry(.012+(i%6)*.004,0),new THREE.MeshStandardMaterial({color:[0xb5470c,0x651e04,0xea8b1f][i%3],roughness:.7,flatShading:true}));
 chip.scale.set(1.25,.68,.78);scene.add(chip);chips.push(chip)}
 scene.add(new THREE.HemisphereLight(0xffefd7,0x783117,1.95));const sun=new THREE.DirectionalLight(0xffe6bc,2.4);sun.position.set(-2,3,3);scene.add(sun);
 drawHero=(p,t)=>{
  let reveal=reduced?1:smooth(t/.8),open=(reduced?0:Math.sin(t*1.65)*.068)+p*.32-.21*(1-reveal);
  for(let i=0;i<pos.count;i++){
   let x=base[3*i],y=base[3*i+1],side=Math.tanh((x+.05*y)*5.1),radius=((x-.69*side)/.63)**2+((y-.20*side)/.64)**2,depth=.31*Math.sqrt(Math.max(0,1-radius));
   let sag=(1-side*side)*(.08-.14*open);
   pos.setXYZ(i,x+open*side,y+side*open*.39-sag+.035*side*Math.sin(t*1.65),depth+.07*side*Math.sin(t*1.65))
  }
  pos.needsUpdate=true;piece.rotation.set(my*.25+.16*p,mx*.39+.06*Math.sin(t),-.19*(1-reveal)+p*.16+.027*Math.sin(t*1.4));piece.position.y=.044*Math.sin(t*1.95)-.42*(1-reveal);piece.scale.setScalar(.68+.32*reveal-.17*p);piece.material.opacity=reveal;
  chips.forEach((m,i)=>{let a=i*2.4+.12*Math.sin(t+i);m.position.set((.94+(i%4)*.12)*Math.cos(a)+mx*.18,.73*Math.sin(a)+.11*Math.sin(t*1.4+i)+p*(i%2?.42:-.42),.34+.48*Math.sin(i+2*t));m.rotation.set(t+i,t*.7,i+t*.42);m.scale.y=.74*reveal;m.visible=reveal>.2});render()
 };
 const [second,display]=setup(layers),group=new THREE.Group();second.add(group);
 const pieces=foods.map((s,i)=>{
  let m=mesh(s,1.39,[.414,.359,.418,.345,.388,.53][i],88),a=m.geometry.attributes.position;
  for(let j=0;j<a.count;j++){
   let x=a.getX(j),y=a.getY(j),u=x/.695;
   let z=.47*Math.sqrt(Math.max(0,1-u*u))*(1-(i===5?.33:.16)*(y/.27)**2);
   a.setXYZ(j,x,y,z)
  }
  m.renderOrder=i;group.add(m);return m
 });
 drawBurger=(f,t)=>{
  group.rotation.y=angle+.11*Math.sin(t*1.35);group.rotation.x=.055*Math.cos(t);group.position.set(-Math.sin(group.rotation.y)*.23,.025*Math.sin(t*2),0);
  group.scale.setScalar(1.18-f*.39);
  pieces.forEach((m,i)=>{let b=[-.56,-.39,-.18,.005,.14,.437][i];m.position.y=b+(i-2.5)*f*.238+.029*f*Math.sin(2*t+i);m.rotation.z=.057*f*Math.sin(t+i*3);m.rotation.y=.095*f*Math.cos(t+i);m.position.x=.061*f*Math.cos(t+i)});display()
 }
}catch(e){
 hero.replaceChildren();layers.replaceChildren();
 function photo(parent,s){let img=document.createElement('img');img.src='/propuestas/sotos-burguer/assets/'+s+'.webp';img.style='position:absolute;width:74%;left:13%;top:50%';parent.append(img);return img}
 let img=photo(hero,'sotoHero'),stack=foods.map(s=>photo(layers,s));
 drawHero=(p,t)=>img.style.transform='translateY(-50%) rotate('+(3*Math.sin(t)+p*16)+'deg) scale('+(1-.2*p)+')';
 drawBurger=(f,t)=>stack.forEach((m,i)=>m.style.transform='perspective(750px) translateY(-50%) translateY('+((2.5-i)*layers.clientWidth*(.094+f*.062))+'px) rotateY('+angle+'rad) scale('+(1-.28*f)+')')
}
function progress(el){const rect=el.getBoundingClientRect();return clamp(-rect.top/Math.max(1,rect.height-el.firstElementChild.offsetHeight))}
// Draw on demand so the pour never waits for a media decoder or a playback gesture.
function createPint(){
 const host=$('.pint'),full=host.querySelector('.still'),empty=host.querySelector('[hidden]'),c=host.querySelector('canvas');
 const g=c.getContext('2d');
 if(!g)return ()=>{};
 const bubbles=Array.from({length:360},()=>[Math.random(),Math.random(),Math.random()]);
 let last=-1,failed=false;
 function render(t){
  g.clearRect(0,0,720,960);
  g.save();g.translate(360,890);g.scale(1,.12);
  const shadow=g.createRadialGradient(0,0,0,0,0,285);
  shadow.addColorStop(0,'rgba(61,41,20,.25)');shadow.addColorStop(1,'rgba(61,41,20,0)');
  g.fillStyle=shadow;g.fillRect(-290,-290,580,580);g.restore();
g.save();g.translate(120,72);g.scale(1.6,1.6)
let f=Math.max(0,Math.min(1,(t-.09)/.79)),y=467-360*f,foam=f**.7*100,stream=Math.min(1,t*18,Math.max(0,(.88-t)*27))
g.drawImage(empty,0,0)
if(stream>0){
let l=g.createLinearGradient(134,0,166,0)
;['#c64c00','#ffe291','#df7201','#fcaa0b','#813508','#fff4ba'].forEach((col,i)=>l.addColorStop(i/5,col))
g.fillStyle=l;g.beginPath()
for(let d of [-1,1])for(let i=0;i<190;i++){let b=-50+(d<0?i:189-i)/189*Math.min(y+15+50,t*5750);g.lineTo(150+stream*d*(14+Math.sin(b*.22-t*165)+Math.sin(b*.33-t*255))+Math.sin(b*.17-t*104)*1.3,b)}
g.fill()}
if(f>0){
g.save();g.beginPath();g.rect(0,y,300,520-y);g.clip();g.globalAlpha=Math.min(1,f*30);g.drawImage(full,0,0)
for(let [x,h,r] of bubbles){let b=468-((h+t*(.4+r))%1)*470,a=150+(x-.5)*(252-(b-100)*.105);g.beginPath();g.fillStyle='rgba(255,244,154,'+(.24+.54*h)+')';g.arc(a,b,.4+r**3*1.65,0,Math.PI*2);g.fill()}
g.restore()
g.save();g.beginPath();let w=297-(y-107)*.16;g.rect(150-w/2,0,w,y+4);g.clip();g.drawImage(full,0,0,300,106,150-w/2,y-foam,w,foam+4);g.restore()
for(let [x,h,r] of bubbles.slice(0,170)){g.beginPath();g.fillStyle='rgba(255,241,207,.65)';g.arc(150+(x-.5)*(w-10),y+(h-.4)*12+3*Math.sin(t*90+15*x),2*r*stream,0,7);g.fill()}}
g.restore()

 }
 return amount=>{
  if(failed||!full.naturalWidth||!empty.naturalWidth||!full.complete||!empty.complete)return;
  const frame=Math.round(amount*160);
  if(last===frame)return;
  try{render(frame/160);last=frame;host.classList.add('ready')}
  catch{failed=true;host.classList.remove('ready');c.hidden=true;c.style.display='none'}
 }
}
const drawPint=createPint();
const glass=$('#pour'),house=$('#visita'),base=$('#localShots');
const bubbleBox=$('#fizz');
for(let i=0;i<34;i++){
 const bubble=document.createElement('i');
 bubble.style.cssText='left:'+((i*37)%100)+'%;--size:'+(5+i*19%29)+'px;animation-delay:-'+i*.73+'s;animation-duration:'+(5+i%6)+'s';
 bubbleBox.append(bubble)
}
let pourStart=null,pourY=0;
glass.onclick=()=>{pourStart=performance.now();pourY=scrollY;glass.textContent='Volver a servir ↻'};
base.querySelectorAll('figure').forEach((el,i)=>{const s=i?'sotos-real-right':'sotos-real-left';el.style.backgroundImage='url("'+('/propuestas/sotos-burguer/assets/'+s+'.webp')+'")'});
function motion(t,p,f,rect){
 if(rect.bottom>0&&rect.top<innerHeight*1.35){
  let entry=reduced?1:smooth((innerHeight-rect.top)/innerHeight);
  soto.style.setProperty('--reveal',entry*122+'%');
  soto.style.setProperty('--spin',(reduced?0:f*64+t*2)+'deg');
  soto.style.setProperty('--drift',(reduced?0:f*12)+'%');
  soto.style.setProperty('--open',smooth((spread-.52)*2.1));
 }
 const br=beer.getBoundingClientRect();
 if(br.top<innerHeight&&br.bottom>0){
  const u=reduced?1:progress(beer);
  if(Math.abs(scrollY-pourY)>42)pourStart=null;
  const amount=pourStart===null?(reduced?1:clamp(u*1.12+.015)):clamp((performance.now()-pourStart)/4000);
  drawPint(amount);
  beer.style.setProperty('--flow',amount);
  beer.style.setProperty('--rise',(reduced?0:Math.min(1,Math.max(0,br.top/innerHeight))*14)+'deg');
  $('#level').style.transform='scaleX('+amount+')'
 }
 const end=house.getBoundingClientRect();
 if(end.top<innerHeight&&end.bottom>0){
  let e=reduced?1:smooth((innerHeight-end.top)/Math.min(620,innerHeight*.72));
  base.style.setProperty('--fan',e);base.style.setProperty('--tilt',mx*16+'deg');
  base.style.setProperty('--lift',(1-e)*80+'px')
 }
}
const watch=new IntersectionObserver(events=>events.forEach(e=>{if(e.isIntersecting){e.target.classList.add('seen');watch.unobserve(e.target)}}),{rootMargin:'0px 0px -5%'});
document.querySelectorAll('.copy h2,.menuhead,#filters,#visita h2,.info>div,.signature').forEach(el=>{el.classList.add('arrive');watch.observe(el)});
function loop(now){
 let dt=Math.max(0,Math.min(.09,(now-previous)/1000));previous=now;clock+=dt;let t=reduced?0:clock;
 mx+=((reduced?0:tx)-mx)*dt*6;my+=((reduced?0:ty)-my)*dt*6;
 let p=reduced?0:clamp(scrollY/innerHeight);
 if(scrollY<=innerHeight+120){
  rows.forEach((el,i)=>{let dir=i===1?-1:1;el.style.transform='translateX(calc(-50% + '+(dir*(Math.sin(t*.49+i)*5-p*29)+[4,0,-6][i])+'vw))'});
  $('.seal').style.transform='rotate('+(-16+p*165)+'deg)';drawHero(p,t)
 }
 if(Math.abs(scrollY-lastScroll)>32)override=null;
 let rect=soto.getBoundingClientRect();
 if(rect.top<innerHeight*1.12&&rect.bottom>0){
  let f=reduced?0:progress(soto);spread+=((override??smooth((f-.07)/.72))-spread)*Math.min(1,10*dt);angle+=(turn+(reduced?0:.32*Math.sin(f*6.28))-angle)*dt*7;
  let label=spread>.5?'Montar burger':'Separar capas';if($('#split').textContent!==label)$('#split').textContent=label;
  drawBurger(spread,t)
 }
 motion(t,p,progress(soto),rect)
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
