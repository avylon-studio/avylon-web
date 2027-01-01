// Examen web de Avylon
{
const raiz = document.documentElement, REAL = /(^|\.)avylon\.es$/.test(location.hostname);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const V = '<svg viewBox="0 0 26 22" aria-hidden="true"><path class="tz" pathLength="1" d="M3 12C6 14 8 17 10 20C13 12 18 6 24 2"/></svg>';

const Q = {
  tiene: { t: '¿Tu negocio tiene web?', o: ['Sí', 'Sí, pero está abandonada', 'No'] },
  negocio: { t: '¿A qué se dedica tu negocio y dónde está?', corta: 'Peluquería en Burlada', max: 200, oblig: true },
  objetivo: { t: '¿Qué quieres que haga quien entra en tu web?', o: ['Llamar o escribir', 'Reservar', 'Comprar', 'Pedir presupuesto', 'Venir al local'] },
  antiguedad: { t: '¿Cuándo se hizo o se renovó por última vez?', o: ['Este año', 'Hace 2 o 3 años', 'Hace más de 4', 'Ni me acuerdo'] },
  clientes: { t: '¿Cuántos clientes te llegan por la web al mes?', o: ['Ninguno', 'Alguno', 'Bastantes', 'No lo sé'] },
  google: { t: 'Busca en Google lo que haces y tu ciudad. ¿Sales?', ay: 'Sin poner tu nombre. Por ejemplo, «peluquería en Burlada».', o: ['Entre los primeros', 'Más abajo', 'No aparezco', 'No lo he mirado'] },
  cambios: { t: 'Si tienes que cambiar un horario o un precio, ¿cuánto tardas?', o: ['Minutos', 'Días', 'Semanas', 'No sé ni cómo se hace'] },
  disgusto: { t: '¿Qué es lo que menos te gusta de tu web?', corta: 'Que en el móvil se ve mal', max: 200 },
  nota: { t: '¿Qué nota le pones tú?', ay: 'Al final la comparamos con la nuestra.', nota: true },
  url: { t: 'Pega aquí la dirección de tu web.', ay: 'La abrimos, la medimos en el móvil y te damos la nota.', url: true },
  donde: { t: '¿Dónde te encuentran ahora tus clientes?', o: ['Instagram', 'Google Maps', 'Boca a boca', 'En ningún sitio'] },
  freno: { t: '¿Qué te ha frenado hasta ahora?', o: ['El precio', 'El tiempo', 'No sabía por dónde empezar', 'No creía que hiciera falta'] }
};
const CON = ['tiene', 'negocio', 'objetivo', 'antiguedad', 'clientes', 'google', 'cambios', 'disgusto', 'nota', 'url'], SIN = ['tiene', 'negocio', 'objetivo', 'donde', 'freno'];
Q.objetivoSin = '¿Qué te gustaría que hiciera quien entre en tu web?';

const ex = document.createElement('div'); ex.id = 'ex'; ex.setAttribute('role', 'dialog'); ex.setAttribute('aria-modal', 'true'); ex.setAttribute('aria-label', 'Examen web'); ex.setAttribute('data-lenis-prevent', ''); ex.inert = true;
ex.innerHTML = `${REAL ? '' : '<p class="ej">Vista previa: el resultado final es un ejemplo inventado.</p>'}<div class="ex-top"><svg aria-label="Avylon" role="img"><use href="#wm"/></svg><span class="lb cta" id="ex-n"></span><button type="button" class="x lb" id="ex-x">Salir</button><span class="ex-reg"><i id="ex-r"></i></span></div><div class="ex-w"><canvas id="ex-cr" aria-hidden="true"></canvas><div class="ex-c" id="ex-c"></div></div>`;
document.body.append(ex);
/* ---------- Cromo líquido: un solo lienzo que viaja de pantalla en pantalla ---------- */
const lz = ex.querySelector('#ex-cr'); let cr = null, crTxt = '', crEsp = null;
const hueco = (t, c = '') => `<div class="hcr ${c}" aria-hidden="true"><span>${t}</span></div>`;
function situa(ya) { const h = ex.querySelector('#ex-c .hcr'); if (!h || !cr) { lz.style.opacity = 0; return; } const a = h.getBoundingClientRect(), b = lz.parentNode.getBoundingClientRect(); if (ya) lz.style.transition = 'none'; Object.assign(lz.style, { left: a.left - b.left + 'px', top: a.top - b.top + 'px', width: a.width + 'px', height: a.height + 'px', opacity: 1 }); if (ya) { lz.offsetWidth; lz.style.transition = ''; } }
const pon = (t, v) => { crTxt = t; if (!cr) return; cr.pon(t, v); };
async function forja() { if (cr !== null || !window.Cromo) return; cr = false; try { await document.fonts.load('700 200px Outfit'); cr = window.Cromo(lz) || false; } catch { cr = false; } if (!cr) return; ex.classList.add('con-cromo'); lz.addEventListener('cromo-roto', () => { cr = false; ex.classList.remove('con-cromo'); lz.remove(); }); situa(true); if (raiz.classList.contains('en-examen')) cr.anda(true); if (crEsp) cr.gotas(); else if (crTxt) cr.pon(crTxt); let k = 2; (function pre() { if (k > 10 || !cr) return; cr.prepara([String(k).padStart(2, '0'), String(k - 1)]); k++; setTimeout(pre, 120); })(); }
new ResizeObserver(() => situa(true)).observe(ex);
ex.addEventListener('pointermove', e => { if (!cr) return; const b = lz.getBoundingClientRect(), c = v => Math.max(-1, Math.min(1, v)); cr.mira(c((e.clientX - b.left - b.width / 2) / (b.width * .6)), c((e.clientY - b.top - b.height / 2) / (b.height * .8))); if (e.buttons && e.target.closest('.hcr')) cr.gira(e.movementX * .06); }, { passive: true });
const pal = t => t.split(' ').map((w, j) => `<span class="pw"><span style="--j:${j}">${esc(w)}</span></span>`).join(' ');
const C = ex.querySelector('#ex-c'), N = ex.querySelector('#ex-n'), G = ex.querySelector('#ex-r');
let R = {}, i = 0, abre = null, listo = null, ocupado = false, turno = 0;
const lista = () => R.tiene === 'No' ? SIN : CON;
const foco = s => { const e = C.querySelector(s); e && e.focus({ preventScroll: true }); };
const cambia = (html, f) => { ocupado = true; const v = C.firstElementChild; v && v.classList.add('sale'); setTimeout(() => { C.innerHTML = html; ex.scrollTop = 0; ocupado = false; situa(!v); f && f(); C.querySelectorAll('.rv').forEach(e => ojo.observe(e)); }, v ? 280 : 0); };
const ojo = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); ojo.unobserve(e.target); } }), { root: ex, rootMargin: '0px 0px -8% 0px' });

function pinta() {
  const L = lista(), k = L[i], q = Q[k], n = String(i + 1).padStart(2, '0');
  N.textContent = `${n} / ${String(L.length).padStart(2, '0')}`; G.style.setProperty('--p', i / L.length);
  const t = k === 'objetivo' && L === SIN ? Q.objetivoSin : q.t;
  let d = '';
  if (q.o) d = `<ul class="ops" aria-labelledby="ex-h">${q.o.map((o, j) => `<li style="--i:${j + 2}"><button type="button" data-v="${esc(o)}" aria-pressed="${R[k] === o}" class="${R[k] === o ? 'on' : ''}"><span class="l" aria-hidden="true">${'ABCDE'[j]}</span><span>${esc(o)}</span><span class="c">${V}</span></button></li>`).join('')}</ul>`;
  else if (q.nota) d = `<div class="nota" role="group" aria-labelledby="ex-h">${[...Array(10)].map((_, j) => `<button type="button" data-v="${j + 1}" aria-pressed="${R[k] === j + 1}" class="${R[k] === j + 1 ? 'on' : ''}" style="--b:${(j + 1) / 10}"><i></i><span>${j + 1}</span></button>`).join('')}</div>`;
  else if (q.url) d = `<form class="esc" novalidate><input name="v" type="text" inputmode="url" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="url" maxlength="300" placeholder="tunegocio.com" aria-labelledby="ex-h" aria-describedby="ex-a" value="${esc(R.url)}"><p class="avisa" id="ex-a" role="status"></p><div class="fila"><button class="pill llena" type="submit">Corregir mi web</button></div><p class="sinweb">¿No tienes web? <button type="button" data-sin>Contáctanos y lo vemos</button></p></form>`;
  else d = `<form class="esc" novalidate><textarea name="v" rows="2" maxlength="${q.max}" placeholder="${esc(q.corta)}" aria-labelledby="ex-h" aria-describedby="ex-a">${esc(R[k])}</textarea><p class="avisa" id="ex-a" role="status"></p><div class="fila"><button class="pill llena" type="submit">Siguiente</button>${q.oblig ? '' : '<button type="button" class="salta" data-salta>Saltar</button>'}</div></form>`;
  cambia(`<div class="ex-p"><div class="izq"><div class="cabp">${hueco(n)}<h2 id="ex-h" tabindex="-1">${pal(t)}</h2>${q.ay ? `<p class="ay">${esc(q.ay)}</p>` : ''}${i ? '' : '<p class="ay">Al terminar, nos llegan tus respuestas y tu nota. <a href="/politica-privacidad" target="_blank" rel="noopener" style="text-decoration:underline;text-underline-offset:3px">Privacidad</a></p>'}</div>${i ? '<button type="button" class="atras" data-atras>← Anterior</button>' : ''}</div><div class="der2">${d}</div></div>`, () => {
    crEsp = null; pon(n); if (q.nota) regla(n);
    foco(q.o || q.nota || matchMedia('(pointer:coarse)').matches ? '#ex-h' : '[name=v]');
  });
}
const sigue = () => { const L = lista(); if (i < L.length - 1) { i++; pinta(); } else if (L === SIN) sinWeb(); };

C.addEventListener('click', e => {
  if (ocupado) return; const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.v !== undefined) { const k = lista()[i]; ocupado = true; C.querySelectorAll('[data-v]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); R[k] = k === 'nota' ? +b.dataset.v : b.dataset.v; b.parentNode.closest('.ops,.nota').classList.add('eleg'); const y = lz.getBoundingClientRect(), z = b.getBoundingClientRect(); cr && cr.golpe(1, Math.max(-1, Math.min(1, (y.top + y.height / 2 - z.top - z.height / 2) / y.height))); setTimeout(sigue, k === 'nota' ? 900 : 620); }
  else if ('atras' in b.dataset) { i = Math.max(0, i - 1); pinta(); }
  else if ('salta' in b.dataset) { R[lista()[i]] = ''; sigue(); }
  else if ('sin' in b.dataset) { R.tiene = 'No'; sinWeb(); }
  else if ('otra' in b.dataset) { R = {}; i = 0; pinta(); }
  else if ('rep' in b.dataset) { i = CON.length - 1; pinta(); }
  else if ('mide' in b.dataset) corrige();
  else if ('com' in b.dataset) comparte(b);
  else if ('pdf' in b.dataset) informe(b);
});
C.addEventListener('submit', e => {
  e.preventDefault(); if (ocupado) return; const f = e.target; if (f.matches('.fd')) return envia(f);
  const k = lista()[i], v = f.v.value.trim(), a = f.querySelector('.avisa');
  if (k === 'url') { if (!/^(https?:\/\/)?([^\s/.]+\.)+[a-záéíóúñ]{2,}(\/\S*)?$/i.test(v)) { a.textContent = 'Escribe la dirección completa, por ejemplo tunegocio.com.'; return f.v.focus(); } R.url = v; return corrige(); }
  if (Q[k].oblig && v.length < 3) { a.textContent = 'Cuéntanoslo en una frase para poder corregir bien.'; return f.v.focus(); }
  R[k] = v; sigue();
});
ex.addEventListener('keydown', e => {
  if (e.key === 'Escape') return cierra(); 
  if (e.key === 'Tab') { const F = [...ex.querySelectorAll('button:not(:disabled),input:not([tabindex="-1"]),textarea,a[href]')].filter(x => x.offsetParent); const p = F[0], u = F[F.length - 1]; if (e.shiftKey && document.activeElement === p) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); p.focus(); } return; }
  if (e.target.matches('textarea[name=v]') && e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); e.target.form.requestSubmit(); return; }
  if (e.target.matches('input,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
  const j = 'abcde'.indexOf(e.key.toLowerCase()); if (j >= 0) C.querySelectorAll('.ops [data-v]')[j]?.click();
});

// La nota se elige pasando por encima o arrastrando: las barras se levantan y el cromo cambia de número
function regla(n) {
  const c = C.querySelector('.nota'), B = [...c.children]; let u = null, dedo = false;
  const ola = (x, v) => { B.forEach((b, j) => { const d = x === null ? 9 : Math.abs(j + .5 - x); b.style.setProperty('--k', Math.exp(-d * d / 3.2)); b.classList.toggle('hasta', v !== null && j < v); }); if (v !== u) { u = v; pon(v === null ? n : String(v), 4.5); } };
  const de = e => { const r = c.getBoundingClientRect(), x = Math.max(.01, Math.min(9.99, (e.clientX - r.left) / r.width * 10)); ola(x, Math.floor(x) + 1); };
  c.addEventListener('pointermove', e => { if (!c.classList.contains('eleg') && (e.pointerType === 'mouse' || dedo)) de(e); });
  c.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { dedo = true; de(e); try { c.setPointerCapture(e.pointerId); } catch { /* nada */ } } });
  c.addEventListener('pointerup', e => { if (dedo) { dedo = false; e.preventDefault(); B[u - 1].click(); } });
  c.addEventListener('pointercancel', () => { dedo = false; ola(null, null); });
  c.addEventListener('pointerleave', () => { if (!dedo && !c.classList.contains('eleg')) ola(null, null); });
  c.addEventListener('focusin', e => { const j = B.indexOf(e.target); if (j >= 0 && e.target.matches(':focus-visible')) ola(j + .5, j + 1); });
  if (R.nota) ola(R.nota - .5, R.nota);
}
/* ---------- Corrección ---------- */
const PASOS = ['Abrir tu portada', 'Medirla en un móvil', 'Leer lo que cuenta', 'Buscar el teléfono, el candado y lo que ve Google', 'Poner la nota'];
async function corrige() {
  const m = ++turno, web = R.url.replace(/^(https?:\/\/)?(www\.)?/i, '').replace(/\/.*$/, ''); N.textContent = 'Corrigiendo'; G.style.setProperty('--p', 1);
  cambia(`<div class="corr" role="status"><p class="web">${esc(web)}</p><div class="dos"><ul>${PASOS.map(p => `<li>${p}<span>${V}</span></li>`).join('')}</ul>${hueco('', 'gde')}</div><p class="t">Suele tardar menos de un minuto. Si la web pesa mucho, algo más.</p></div>`, () => { crEsp = 1; cr && cr.gotas(); });
  let k = 0; const li = () => [...C.querySelectorAll('.corr li')], av = n => li().forEach((e, j) => { e.className = j < n ? 'ya' : j === n ? 'va' : ''; }); setTimeout(() => av(0), 320);
  const reloj = setInterval(() => { if (k < PASOS.length - 1) av(++k); }, REAL || window.EXAMEN_DEMO ? 7000 : 900);
  let r; const mínimo = new Promise(f => setTimeout(f, REAL || window.EXAMEN_DEMO ? 2500 : 4600));
  try {
    if (!REAL) r = window.EXAMEN_DEMO ? await window.EXAMEN_DEMO({ ...R }, web) : EJEMPLO(web);
    else { const x = await fetch('/api/examen', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(110000), body: JSON.stringify({ ...R }) }); r = await x.json(); }
  } catch { r = { ok: false, mensaje: 'No hemos podido corregir tu web ahora mismo. Prueba otra vez en un momento.' }; }
  await mínimo; clearInterval(reloj); if (m !== turno) return;
  if (!r || !r.ok) return fallo(r || {});
  av(PASOS.length); setTimeout(() => { if (m === turno) { resultado(r); avisa(); } }, 700);
}
function fallo(r) {
  N.textContent = 'Examen'; 
  cambia(`<div class="res"><div class="ex-p" style="padding-bottom:60px"><div>${hueco('?')}<h2 id="ex-h" tabindex="-1">${pal(r.mensaje || 'Algo ha fallado.')}</h2><div class="ex-fin" style="margin-top:20px"><button type="button" class="pill llena" data-rep>Probar otra dirección</button></div></div></div>${dejado('La miramos nosotros.', 'Déjanos tus datos y la revisamos a mano, sin compromiso.')}</div>`, () => { crEsp = null; pon('?'); foco('#ex-h'); });
}
const num = n => String(n).replace('.', ','), AREAS = { velocidad: 'Velocidad', movil: 'En el móvil', claridad: 'Se entiende', diseno: 'Diseño', contacto: 'Contactar', google: 'Google', confianza: 'Confianza' };
function resultado(r) {
  listo = r; r.fecha = r.fecha || Date.now(); N.textContent = 'Tu nota'; const d = R.nota ? r.nota - R.nota : null;
  const tu = d === null ? '' : Math.abs(d) < .75 ? `Tú le ponías un ${R.nota}. Casi clavado.` : d < 0 ? `Tú le ponías un ${R.nota}. Somos algo más duros.` : `Tú le ponías un ${R.nota}. Vale más de lo que creías.`;
  const F = r.faltan || [], fal = F.map(k => AREAS[k].toLowerCase()), juntas = fal.length > 1 ? fal.slice(0, -1).join(', ') + ' y ' + fal[fal.length - 1] : fal[0];
  const prov = F.length ? `<div class="prov"><p><b>Nota provisional.</b> No hemos podido medir: ${juntas}. La nota sale solo de lo demás y puede cambiar.</p>${r.repetir ? '<button type="button" class="pill" data-mide>Medir otra vez</button>' : ''}</div>` : '';
  cambia(`<div class="res">
  <div class="cab"><div role="img" aria-label="${num(r.nota)} sobre 10">${hueco(num(r.nota), 'gr')}</div>
  <div><p class="lb">${esc(r.web)}</p><h2 id="ex-h" tabindex="-1">${pal(r.titular)}</h2><p class="sum">${esc(r.resumen)}</p>${tu ? `<p class="tu">${tu}</p>` : ''}${prov}<div class="inf"><button type="button" class="pill llena" data-pdf>Descargar informe en PDF</button></div></div></div>
  <div class="b2 rv"><h3>Nota por partes</h3><div class="ar">${Object.keys(AREAS).filter(k => r.areas[k] != null || F.includes(k)).map(k => r.areas[k] == null ? `<div class="sin"><span>${AREAS[k]}</span><em>No se ha podido medir</em></div>` : `<div><span>${AREAS[k]}</span><i style="--v:${r.areas[k]}"></i><b>${num(r.areas[k])}</b></div>`).join('')}</div></div>
  ${r.contraste && r.contraste.length ? `<div class="b2 rv"><h3>Lo que dices y lo que vemos</h3><dl class="con">${r.contraste.map(c => `<div><dt>${esc(c.dices)}</dt><dd>${esc(c.vemos)}</dd></div>`).join('')}</dl></div>` : ''}
  ${r.cambios.length ? `<div class="b2 rv"><h3>Lo que más se notaría cambiar</h3><ol class="ca">${r.cambios.map(c => `<li><h4>${esc(c.titulo)}</h4><div><p>${esc(c.porque)}</p>${c.como ? `<p>${esc(c.como)}</p>` : ''}</div></li>`).join('')}</ol></div>` : ''}
  ${r.bien.length ? `<div class="b2 rv"><h3>Lo que ya funciona</h3><ul class="bi">${r.bien.map(b => `<li>${V}<span>${esc(b)}</span></li>`).join('')}</ul></div>` : ''}
  ${r.captura ? `<div class="b2 rv"><h3>Así se ve en un móvil</h3><div class="cap"><img src="${esc(r.captura)}" alt="Captura de ${esc(r.web)} en un móvil"></div></div>` : ''}
  ${dejado('¿La subimos de nota?', 'Déjanos tus datos y te decimos cómo lo haríamos y cuánto costaría. Sin compromiso.')}
  <div class="ex-fin"><button type="button" class="pill llena" data-pdf>Descargar informe en PDF</button><button type="button" class="pill" data-com>Compartir mi nota</button><button type="button" class="pill" data-otra>Examinar otra web</button></div>
  <p class="pie-r">${r.pie || 'Hemos mirado la portada y poco más, de forma automática'}${r.ia ? ' y con ayuda de inteligencia artificial' : ''}. Puede equivocarse: es una orientación, no una auditoría completa.</p></div>`, () => { crEsp = null; pon(num(r.nota)); setTimeout(() => cr && cr.golpe(1, 0), 700); foco('#ex-h'); });
}
/* ---------- Recomendaciones para quien no tiene web ---------- */
const TIPO = {
  'Llamar o escribir': ['Una web de presentación, corta y directa', 'Qué haces, dónde, algunos trabajos y un contacto que no haya que buscar.', '/diseno-web-pamplona', 'Cómo hacemos las webs'],
  'Reservar': ['Una web con reservas', 'Tus servicios, tus horarios y un sitio donde coger hueco sin llamarte.', '/diseno-web-pamplona', 'Cómo hacemos las webs'],
  'Comprar': ['Una tienda online', 'Empieza con pocos productos y crece cuando veas qué se vende.', '/tiendas-online-pamplona', 'Cómo hacemos las tiendas'],
  'Pedir presupuesto': ['Una web de servicios', 'Una página por cada cosa que haces, y una forma rápida de pedirte precio.', '/diseno-web-pamplona', 'Cómo hacemos las webs'],
  'Venir al local': ['Una web sencilla, con lo esencial', 'Fotos del sitio, horario, cómo llegar y qué se van a encontrar.', '/diseno-web-pamplona', 'Cómo hacemos las webs']
};
const POR_OBJ = {
  'Llamar o escribir': ['Un botón de llamar y otro de WhatsApp', 'Quien te busca desde el móvil quiere resolverlo rápido.', 'Siempre a la vista, abajo en la pantalla, para hablar contigo con un toque.'],
  'Reservar': ['Reservas a cualquier hora', 'Hay quien se acuerda de reservar cuando ya has cerrado.', 'Un calendario con tus huecos libres y un aviso para ti con cada reserva.'],
  'Comprar': ['Pocos productos, bien enseñados', 'No hace falta subir todo el catálogo el primer día.', 'Tus productos estrella, con buenas fotos, y un pago fácil desde el móvil.'],
  'Pedir presupuesto': ['Un formulario corto para pedir precio', 'Si es largo, se deja a medias.', 'Tres o cuatro preguntas, las justas para que puedas contestar con una cifra.'],
  'Venir al local': ['Cómo llegar y a qué hora abres', 'Es lo que hace falta saber antes de salir de casa.', 'Mapa, horario al día, teléfono y fotos del local en la primera pantalla.']
};
const POR_DONDE = {
  'Instagram': ['Que tu Instagram lleve a tu web', 'Ahí ya tienes fotos y gente que te sigue.', 'El enlace de la biografía, a una página con tus servicios y tu contacto.'],
  'Google Maps': ['Enlazar tu ficha de Google', 'Ya te ven en el mapa, y la ficha tiene un hueco para tu web.', 'Añadir el enlace y repasar fotos, horario y reseñas.'],
  'Boca a boca': ['Una página para cuando te recomiendan', 'Si alguien da tu nombre, lo normal es que te busquen antes de llamar.', 'Tu nombre bien puesto en Google, trabajos tuyos y opiniones reales de clientes.'],
  'En ningún sitio': ['Que te encuentren en tu zona', 'Ahora mismo, quien busca lo que haces cerca de ti no da contigo.', 'Tu barrio y tu ciudad escritos en la web, y la web enlazada a tu ficha de Google.']
};
const POR_SECTOR = [
  [/\b(bar|restaurant|cafe|asador|hamburgues|burger|pizz|panader|pasteler|sidrer|gastro|taberna|cocina|catering)/, ['La carta, que se lea bien en el móvil', 'Un PDF obliga a ampliar y a moverse por la hoja.', 'La carta escrita en la propia página, con los alérgenos y el menú del día.']],
  [/\b(peluquer|barber|estetic|unas|manicur|spa|masaj|tatu|bellez|maquill)/, ['Servicios con precio y duración', 'Ahorra la pregunta de siempre y ayuda a decidirse.', 'Una lista clara y fotos de trabajos tuyos, no de catálogo.']],
  [/\b(clinic|dentist|dental|fisio|psicolog|podolog|optic|veterinari|medic|nutricion|logoped)/, ['Quién atiende y cómo es la primera visita', 'Antes de pedir cita, la gente quiere saber en manos de quién se pone.', 'El equipo con su foto, los tratamientos explicados fácil y cómo pedir cita.']],
  [/\b(fontaner|electricis|reform|carpint|pintor|pintura|cerrajer|albanil|jardin|constru|taller|mecanic|limpiez|instalador|cristaler)/, ['Fotos de trabajos terminados', 'Es lo que mejor explica cómo trabajas.', 'Antes y después, la zona en la que te mueves y un teléfono bien visible.']],
  [/\b(abogad|asesor|gestor|notari|arquitect|inmobili|segur|consult|academ|autoescuel|formacion|clases|profesor)/, ['Explicar en qué ayudas, sin jerga', 'Quien te busca tiene un problema, y no siempre sabe cómo se llama.', 'Una página por servicio, con las dudas de siempre resueltas y cómo pedir la primera cita.']],
  [/\b(tienda|moda|ropa|zapat|florist|juguet|joyer|librer|muebl|boutique|comercio|bazar|ferreter)/, ['Enseñar qué tienes', 'Ver algo que gusta es un buen motivo para acercarse o escribirte.', 'Una selección con fotos propias, renovada cada temporada.']]
];
function consejos() {
  const n = (R.negocio || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''), sec = (POR_SECTOR.find(x => x[0].test(n)) || [])[1] || ['Decir qué haces y dónde en una frase', 'Es lo primero que busca quien entra, y lo primero que lee Google.', 'Arriba del todo: tu servicio, tu zona y un botón.'];
  const c = [POR_OBJ[R.objetivo], sec, POR_DONDE[R.donde]].filter(Boolean); if (c.length < 3) c.push(POR_DONDE['En ningún sitio']);
  const hoy = [R.donde === 'Google Maps' ? 'Pide una reseña a tus próximos tres clientes contentos.' : 'Crea o repasa tu ficha de Google: horario, teléfono y fotos. Es gratis.', 'Haz diez fotos de tu negocio con luz de día. Las vas a usar en todas partes.', 'Apunta las cinco preguntas que más te hacen. Contestarlas ya es media web.'];
  return { tipo: TIPO[R.objetivo] || TIPO['Llamar o escribir'], tres: c.slice(0, 3), hoy };
}
function sinWeb() {
  listo = null; N.textContent = 'Resultado'; G.style.setProperty('--p', 1);
  const F = { 'El precio': 'Te damos un precio cerrado y por escrito antes de empezar, para que decidas sabiendo lo que cuesta.', 'El tiempo': 'De ti necesitamos una charla y tus fotos. Del resto nos encargamos nosotros.', 'No sabía por dónde empezar': 'Se empieza por una charla: qué vendes, a quién y qué te preguntan siempre. Con eso ya podemos proponerte algo.', 'No creía que hiciera falta': 'Si quien te busca no encuentra tu horario, tu carta o tus precios, es fácil que mire el siguiente.' };
  const D = { 'Instagram': 'En Instagram te ve sobre todo quien ya te sigue. Una web también la encuentra quien te busca en Google.', 'Google Maps': 'Ya te encuentran en el mapa. Falta un sitio al que llegar para convencerse.', 'Boca a boca': 'Cuando te recomiendan, lo primero que hace mucha gente es buscarte. Ahora no encuentran nada tuyo.', 'En ningún sitio': 'Hoy solo te encuentra quien pasa por delante o ya te conoce.' };
  const K = consejos(); listo = null; R.consejos = [K.tipo[0], ...K.tres.map(c => c[0])].join(' · ');
  cambia(`<div class="res"><div class="ex-p" style="padding-bottom:clamp(40px,8vh,90px)"><div>${hueco('NP')}<h2 id="ex-h" tabindex="-1">${pal('No presentado. Pero tiene arreglo.')}</h2></div><div style="font-size:clamp(17px,1.4vw,21px);line-height:1.5"><p>${D[R.donde] || 'Todavía no hay nada que corregir. Tiene una ventaja: puedes empezar bien desde el principio.'}</p>${F[R.freno] ? `<p style="margin-top:16px">${F[R.freno]}</p>` : ''}</div></div>
  <div class="b2 rv"><h3>La web que te encaja</h3><div class="enc"><p class="g">${K.tipo[0]}</p><p>${K.tipo[1]}</p><p class="ls"><a href="${K.tipo[2]}" target="_blank" rel="noopener">${K.tipo[3]}</a><a href="/blog/cuanto-cuesta-una-pagina-web-pamplona" target="_blank" rel="noopener">Cuánto cuesta una web</a></p></div></div>
  <div class="b2 rv"><h3>Tres cosas que no pueden faltar</h3><ol class="ca">${K.tres.map(c => `<li><h4>${c[0]}</h4><div><p>${c[1]}</p><p>${c[2]}</p></div></li>`).join('')}</ol></div>
  <div class="b2 rv"><h3>Lo que puedes hacer hoy, sin web</h3><ul class="bi">${K.hoy.map(b => `<li>${V}<span>${b}</span></li>`).join('')}</ul></div>
  ${dejado('Hablemos.', 'Déjanos tus datos y te respondemos en menos de 24 horas con una idea para tu negocio.')}<div class="ex-fin"><button type="button" class="pill" data-otra>Empezar de nuevo</button></div></div>`, () => { crEsp = null; pon('NP'); foco('#ex-h'); }); avisa();
}
/* ---------- Contacto: mismos canales que el formulario de la portada ---------- */
const dejado = (h, p) => `<div class="dej rv"><div><h3>${h}</h3><p class="d">${p}</p></div><form class="fd" novalidate><label>Tu nombre<input name="nombre" autocomplete="name" maxlength="80" required></label><label>Tu correo<input name="email" type="email" autocomplete="email" maxlength="120" required></label><label>Teléfono, si prefieres que te llamemos<input name="tel" type="tel" autocomplete="tel" maxlength="30"></label><input class="hp" name="_honey" tabindex="-1" autocomplete="off" aria-hidden="true"><label class="ok"><input type="checkbox" name="acepto" required><span>He leído la <a href="/politica-privacidad" target="_blank" rel="noopener">política de privacidad</a> y quiero que me contestéis.</span></label><button class="pill llena" type="submit">Enviar</button><p class="est" role="status"></p></form></div>`;
// Todo lo contestado, con su pregunta, y el resultado
const quien = () => R.url ? R.url.replace(/^(https?:\/\/)?(www\.)?/i, '').replace(/\/.*$/, '') : R.negocio || 'sin web';
const resumenEx = () => [R.negocio && 'Negocio: ' + R.negocio, R.url && 'Web: ' + R.url, listo && `Nota del examen: ${num(listo.nota)}${R.nota ? ` (él le ponía un ${R.nota})` : ''}${listo.ia ? '' : ' · sin IA, solo lo básico'}`, listo && listo.faltan?.length && 'NOTA PROVISIONAL, sin medir: ' + listo.faltan.map(k => AREAS[k]).join(', '), listo && 'Resumen: ' + listo.titular + '. ' + listo.resumen, listo && 'Cambios: ' + listo.cambios.map(c => c.titulo).join(' · '), !listo && R.consejos && 'Le hemos recomendado: ' + R.consejos, '', 'Lo que ha contestado:', ...(R.tiene === 'No' ? SIN : CON).filter(k => R[k] && !['negocio', 'url', 'nota'].includes(k)).map(k => `- ${Q[k].t} ${R[k]}`)].filter(x => x || x === '').join('\n');
// Panel de Avylon y correo (script de Google, que además responde al cliente si ha dejado su correo)
function manda(b, inf) {
  const J = (u, o, h) => fetch(u, { method: 'POST', headers: h, keepalive: true, signal: AbortSignal.timeout(60000), body: JSON.stringify(o) }).then(r => r.ok, () => false);
  return [J('https://panel-avylon.webapp-project.com/api/solicitudes', { ...b, name: b.nombre, message: b.mensaje, origen: 'avylon.es/examen', ...(inf && { informe: inf }) }, { 'Content-Type': 'application/json' }), J('https://script.google.com/macros/s/AKfycbxOy1J5ssW-N7mKr7qV9tbFfwoOZ6H-GXorvWRYplr8Hb3pRTpIyuqEgBxNt9i_1Mc/exec', inf ? { ...b, mensaje: b.mensaje + '\n\nInforme en PDF: ' + inf } : b)];
}
let avisado = '';
async function avisa() {
  const k = JSON.stringify(R) + (listo ? listo.nota : ''); if (!REAL || k === avisado) return; avisado = k; const q = quien(), l = listo, neg = R.negocio || '', txt = resumenEx(), inf = await enlace(); const t = `Examen web: ${q}${l ? ' · ' + num(l.nota) + (l.faltan?.length ? ' (provisional)' : '') : ' · sin web'}`;
  manda({ tipo: 'examen', nombre: t, email: '', negocio: neg, servicio: 'Examen web', asunto: t, mensaje: txt + '\n\nNo ha dejado datos de contacto (si los deja, llegará otro aviso).' }, inf);
}
async function envia(f) {
  const est = f.querySelector('.est'), d = Object.fromEntries(new FormData(f)); if (f.dataset.va) return;
  if (!d.nombre.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email)) { est.textContent = 'Falta tu nombre o un correo válido.'; return; }
  if (!d.acepto) { est.textContent = 'Marca la casilla para que podamos contestarte.'; return; }
  if (!REAL) { est.textContent = 'Vista previa: los envíos se activan en avylon.es.'; return; }
  if (d._honey) { est.textContent = 'Recibido.'; return; }
  f.dataset.va = 1; est.textContent = 'Enviando…';
  const txt = [d.tel && 'Teléfono: ' + d.tel, resumenEx()].filter(Boolean).join('\n');
  const inf = await enlace(), L = manda({ nombre: d.nombre, email: d.email, negocio: R.negocio || '', servicio: 'Páginas web', mensaje: txt, asunto: `Contacto desde el examen: ${d.nombre} · ${quien()}${listo ? ' · ' + num(listo.nota) : ''}` }, inf);
  const ok = await new Promise(res => { let n = 0; L.forEach(p => p.then(v => v ? res(true) : ++n === 2 && res(false))); });
  if (ok) { f.innerHTML = '<p style="font-size:clamp(22px,2vw,30px);letter-spacing:-.03em;line-height:1.15" role="status" tabindex="-1">Recibido. Te respondemos en menos de 24 horas.</p>'; f.firstChild.focus(); } else { delete f.dataset.va; est.textContent = 'No se ha podido enviar. Escríbenos a avylon.solutions@gmail.com.'; }
}
/* ---------- Compartir la nota: imagen de 1080 x 1350 con el número en cromo ---------- */
const espera = ms => new Promise(r => setTimeout(r, ms));
async function numeroCromo(txt) {
  if (!cr || !window.Cromo) return null;
  const l = document.createElement('canvas'); l.setAttribute('aria-hidden', 'true'); l.style.cssText = 'position:fixed;left:0;top:0;width:720px;height:420px;opacity:.001;pointer-events:none;z-index:-1'; document.body.append(l);
  let c = null; try { cr.anda(false); c = window.Cromo(l); if (!c) return null; c.pon(txt); c.anda(true);
    // El cromo avanza por fotogramas: en un móvil lento hay que esperar más, no solo un tiempo fijo
    const t0 = performance.now(); let q = 0; while ((q < 75 || performance.now() - t0 < 1800) && performance.now() - t0 < 14000) { await new Promise(r => requestAnimationFrame(r)); q++; } if (q < 45) return null;
    return await new Promise(res => { setTimeout(() => res(null), 4000); const foto = () => { const k = document.createElement('canvas'); k.width = l.width; k.height = l.height; k.getContext('2d').drawImage(l, 0, 0); res(k); }; requestAnimationFrame(() => requestAnimationFrame(foto)); });
  } catch { return null; } finally { c && c.anda(false); l.getContext('webgl2')?.getExtension('WEBGL_lose_context')?.loseContext(); l.remove(); cr && raiz.classList.contains('en-examen') && cr.anda(true); }
}
async function imagenNota() {
  const W = 1080, H = 1350, n = listo.nota, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  await Promise.all(['400 40px Outfit', '500 128px Outfit', '700 300px Outfit'].map(f => document.fonts.load(f))).catch(() => {});
  const num3d = await numeroCromo(num(n)), tx = (t, X, y, f, col, ls = '0px') => { x.font = f + ' Outfit, system-ui, sans-serif'; x.fillStyle = col; if ('letterSpacing' in x) x.letterSpacing = ls; x.fillText(t, X, y); };
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  const g = document.querySelector('#wm g'); if (g) { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="796" height="88" viewBox="-2 -2 398 44">${g.outerHTML.replace('currentColor', '#1D1D1F')}</svg>`); await im.decode().then(() => x.drawImage(im, 84, 82, 199, 22)).catch(() => {}); }
  const [a, b] = n >= 7 ? ['Mi web', 'saca un'] : n >= 5 ? ['Mi web', 'aprueba con un'] : ['Mi web', 'suspende. Por ahora.'];
  let s = 128; x.font = `500 ${s}px Outfit, system-ui, sans-serif`; if ('letterSpacing' in x) x.letterSpacing = '-5px'; const w = x.measureText(b).width; if (w > 912) s *= 912 / w; const ls = -.04 * s + 'px';
  tx(a, 78, 300, `500 ${s}px`, '#1D1D1F', ls); tx(b, 78, 300 + s, `500 ${s}px`, '#1D1D1F', ls);
  if (num3d) { const an = 1080, al = an * num3d.height / num3d.width; x.drawImage(num3d, (W - an) / 2, 800 - al / 2 + 10, an, al); }
  else { x.textAlign = 'center'; tx(num(n), W / 2, 930, '700 400px', '#1D1D1F', '-16px'); x.textAlign = 'left'; }
  let d = quien(); x.font = '400 36px Outfit, system-ui, sans-serif'; if ('letterSpacing' in x) x.letterSpacing = '0px'; while (x.measureText(d).width > 440 && d.length > 4) d = d.replace(/….*$/, '').slice(0, -1) + '…';
  tx('¿Y la tuya?', 84, 1206, '400 36px', '#6E6E73'); tx('avylon.es/examen', 84, 1262, '500 44px', '#1D1D1F', '-1px'); x.textAlign = 'right'; tx(d, W - 84, 1262, '400 36px', '#6E6E73'); x.textAlign = 'left';
  return new Promise((res, rej) => c.toBlob(q => q ? res(new File([q], `nota-${num(n).replace(',', '-')}-avylon.jpg`, { type: 'image/jpeg' })) : rej(Error('imagen')), 'image/jpeg', .94));
}
async function comparte(b) {
  const caja = b.closest('.ex-fin'); let z = caja.nextElementSibling; if (z && z.classList.contains('cmp')) { z.scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  const m = turno, t = `Mi web ha sacado un ${num(listo.nota)} en el examen de Avylon. ¿Y la tuya?`, u = 'https://www.avylon.es/examen';
  z = document.createElement('div'); z.className = 'cmp'; z.innerHTML = '<div class="cmp-i" role="status"><p>Forjando tu imagen…</p></div><div class="cmp-t"><h3 tabindex="-1">Tu nota, lista para compartir.</h3><p>Para historias, publicaciones o un mensaje. No lleva tus respuestas.</p><div class="cmp-b"></div></div>'; caja.after(z);
  z.scrollIntoView({ block: 'center', behavior: 'smooth' }); b.disabled = true;
  const bs = z.querySelector('.cmp-b'), pone = (txt, fn, llena) => { const k = document.createElement('button'); k.type = 'button'; k.className = 'pill' + (llena ? ' llena' : ''); k.textContent = txt; k.addEventListener('click', () => fn(k)); bs.append(k); };
  let f = null; try { f = await imagenNota(); } catch {} b.disabled = false; if (m !== turno || !z.isConnected) return;
  const i = z.querySelector('.cmp-i');
  if (f) { const url = URL.createObjectURL(f), im = new Image(); im.width = 1080; im.height = 1350; im.alt = `Imagen con la nota ${num(listo.nota)} de ${quien()}`; im.src = url; i.replaceChildren(im); i.classList.add('ya');
    if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) pone('Compartir', async () => { try { await navigator.share({ files: [f], text: `${t} ${u}` }); } catch {} }, true);
    pone('Descargar', () => { const a = document.createElement('a'); a.href = url; a.download = f.name; a.click(); }, !bs.children.length);
  } else { i.remove(); z.querySelector('h3').textContent = 'Comparte tu nota.'; z.querySelector('.cmp-t p').textContent = 'La imagen no se ha podido crear en este navegador, pero puedes copiar el texto.'; }
  pone('Copiar texto y enlace', async k => { try { await navigator.clipboard.writeText(`${t} ${u}`); k.textContent = 'Copiado'; } catch { k.textContent = 'No se ha podido copiar'; } });
}
/* ---------- Informe en PDF: se fabrica en el navegador, no se guarda en ningún sitio ---------- */
let hojaPdf = null;
async function informe(b) {
  if (b.dataset.va) return; const t = b.textContent, r = listo, m = turno; b.dataset.va = 1; b.setAttribute('aria-busy', 'true'); b.textContent = 'Preparando el informe…';
  try {
    if (!hojaPdf || hojaPdf.r !== r) {
      if (!window.InformeAvylon) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = (window.RAIZ || '') + 'js/informe.js?v=1'; s.onload = ok; s.onerror = () => { s.remove(); no(Error('informe')); }; document.head.append(s); });
      const n = await numeroCromo(num(r.nota)); let cromo = null; if (n) { const k = document.createElement('canvas'); k.width = n.width; k.height = n.height; const g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, k.width, k.height); g.drawImage(n, 0, 0); cromo = { url: k.toDataURL('image/jpeg', .93), width: n.width, height: n.height }; }
      hojaPdf = { r, f: await window.InformeAvylon({ r, suya: R.nota, areas: AREAS, num, cromo }) };
    }
    if (m !== turno) return;
    const u = URL.createObjectURL(hojaPdf.f), a = document.createElement('a'); a.href = u; a.download = hojaPdf.f.name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); b.textContent = 'Informe descargado';
  } catch { b.textContent = 'No se ha podido crear. Prueba otra vez'; }
  finally { delete b.dataset.va; b.removeAttribute('aria-busy'); setTimeout(() => { if (b.isConnected) b.textContent = t; }, 3200); }
}
/* ---------- Enlace al informe: el resultado entero va dentro de la dirección, sin guardarlo en ningún servidor ---------- */
const ORD = Object.keys(AREAS), pasa = async (b, t) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
async function enlace() {
  if (!listo) return ''; const l = listo;
  try {
    const o = { d: l.fecha || Date.now(), w: l.web, n: l.nota, s: R.nota || 0, g: (R.negocio || '').slice(0, 200), i: l.ia ? 1 : 0, a: ORD.map(k => l.areas[k] ?? null), f: l.faltan || [], t: l.titular, r: l.resumen, b: l.bien, c: l.cambios.map(c => [c.titulo, c.porque, c.como || '']) };
    const b = await pasa(new TextEncoder().encode(JSON.stringify(o)), new CompressionStream('deflate-raw')); let s = ''; b.forEach(x => { s += String.fromCharCode(x); });
    return 'https://www.avylon.es/examen#informe=' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  } catch { return ''; }
}
async function abreInforme(h) {
  let o; const S = (x, n) => String(x ?? '').slice(0, n), N10 = x => x === null || !Number.isFinite(+x) ? null : Math.max(0, Math.min(10, Math.round(+x * 10) / 10));
  try { const b = Uint8Array.from(atob(h.slice(9).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)); o = JSON.parse(new TextDecoder().decode(await pasa(b, new DecompressionStream('deflate-raw')))); if (N10(o.n) === null || !Array.isArray(o.c) || !Array.isArray(o.b) || !Array.isArray(o.a)) throw 0; } catch { return empieza(); }
  const areas = {}; ORD.forEach((k, j) => { areas[k] = N10(o.a[j] ?? null); });
  R = { tiene: 'Sí', url: S(o.w, 120), negocio: S(o.g, 200), nota: N10(o.s) || undefined }; i = 0; C.innerHTML = '<i hidden></i>'; empieza();
  resultado({ ok: true, fecha: +o.d > 1.7e12 && +o.d <= Date.now() + 864e5 ? +o.d : undefined, web: S(o.w, 120), nota: N10(o.n), ia: !!o.i, areas, faltan: (Array.isArray(o.f) ? o.f : []).filter(k => ORD.includes(k)), titular: S(o.t, 120), resumen: S(o.r, 520), bien: o.b.slice(0, 3).map(x => S(x, 260)), cambios: o.c.slice(0, 3).map(c => ({ titulo: S(c[0], 100), porque: S(c[1], 280), como: S(c[2], 280) })), contraste: [], captura: null });
}
/* ---------- Abrir y cerrar ---------- */
const resto = () => [...document.body.children].filter(e => e !== ex && !/^(SCRIPT|STYLE)$/.test(e.tagName));
function empieza(e) { e && e.preventDefault(); abre = document.activeElement; raiz.classList.add('en-examen'); ex.inert = false; forja(); cr && cr.anda(true); resto().forEach(x => { x.dataset.exI = x.inert ? 1 : ''; if (x.id !== 'cur') x.inert = true; }); if (!C.firstElementChild) pinta(); else foco('#ex-h'); if (location.hash !== '#empezar') try { history.pushState({ ex: 1 }, '', '#empezar'); } catch { /* visor */ } }
function oculta() { raiz.classList.remove('en-examen'); ex.inert = true; cr && setTimeout(() => raiz.classList.contains('en-examen') || cr && cr.anda(false), 950); resto().forEach(x => { x.inert = !!x.dataset.exI; delete x.dataset.exI; }); if (C.querySelector('.corr')) { turno++; i = CON.length - 1; C.innerHTML = ''; } abre && abre.focus && abre.focus({ preventScroll: true }); }
function cierra() { if (!raiz.classList.contains('en-examen')) return; if (history.state && history.state.ex) history.back(); else { history.replaceState(null, '', location.pathname); oculta(); } }
addEventListener('popstate', () => { if (location.hash === '#empezar') empieza(); else if (raiz.classList.contains('en-examen')) oculta(); });
ex.querySelector('#ex-x').addEventListener('click', cierra);
document.querySelectorAll('[data-examen]').forEach(b => b.addEventListener('click', e => { e.stopImmediatePropagation(); empieza(e); }));
if (location.hash === '#empezar') setTimeout(empieza, 300); else if (location.hash.startsWith('#informe=')) { const h = location.hash; setTimeout(() => abreInforme(h), 300); }

function EJEMPLO(web) { return { ok: true, web, nota: 5.8, ia: true, areas: { velocidad: 4.1, movil: 7.2, claridad: 5, diseno: 5.5, contacto: 5, google: 6.3, confianza: 8 }, titular: 'Se ve bien, pero cuesta saber qué hacer', resumen: 'La portada carga con una foto grande y un «Bienvenidos», y hay que bajar bastante para encontrar los servicios. Quien entra con prisa desde el móvil no ve cómo pedir cita.', bien: ['La conexión es segura: aparece el candado.', 'Se adapta al móvil sin cortes.', 'El título para Google dice qué eres y dónde estás.'], cambios: [{ titulo: 'Un botón para pedir cita', porque: 'Quieres que la gente reserve, pero el teléfono solo está al pie y no se puede tocar para llamar.', como: 'Un botón fijo abajo en el móvil: «Pedir cita», directo a WhatsApp o a la reserva.' }, { titulo: 'Decir qué haces en la primera pantalla', porque: 'El titular es «Bienvenidos». No cuenta qué ofreces ni en qué barrio estás.', como: 'Cambiarlo por tu servicio y tu zona, con una frase que os distinga.' }, { titulo: 'Que abra más rápido', porque: 'Lo principal tarda unos 5,2 segundos en verse en un móvil normal.', como: 'Aligerar la foto de portada, que es lo que más pesa.' }], contraste: [{ dices: 'Quieres que la gente reserve.', vemos: 'El botón más visible lleva a la galería de fotos. Para pedir cita hay que bajar hasta el pie.' }, { dices: 'Lo que menos te gusta es cómo se ve en el móvil.', vemos: 'Se adapta bien. Lo que molesta es que la foto de portada ocupa toda la pantalla.' }], captura: null }; }
}
