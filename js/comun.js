// La Forja · comportamiento común de las páginas interiores
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const RAIZ = window.RAIZ || '';
window.FORJA = window.FORJA || { i: 0, q: 0, pq: 0 };
const local = !/avylon\.es$/.test(location.hostname);

// Enlaces internos: en la web real usan URL limpias; en la vista previa apuntan a los archivos .html
const destino = href => {
  if (!local || !href.startsWith('/')) return href;
  const [ruta, hash] = href.split('#'); const limpio = ruta.replace(/^\/+|\/+$/g, '');
  return RAIZ + (limpio ? limpio + '.html' : 'index.html') + (hash ? '#' + hash : '');
};
$$('a[href^="/"]').forEach(a => a.setAttribute('href', destino(a.getAttribute('href'))));

// Cortina entre páginas
const cortina = $('.cortina');
requestAnimationFrame(() => requestAnimationFrame(() => { cortina && cortina.classList.add('abierta'); document.body.classList.add('listo'); window.__entrada = performance.now(); }));
addEventListener('pageshow', e => { if (e.persisted && cortina) { cortina.classList.remove('cierra'); cortina.classList.add('abierta'); } });
// Enlaces internos: navegamos por script (el visor de vista previa bloquea los clics normales a otras páginas)
addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a'); if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
  const u = new URL(a.href, location.href); if (u.origin !== location.origin || !/^https?:$/.test(u.protocol)) return;
  if (u.pathname === location.pathname && u.hash) return;
  e.preventDefault(); e.stopImmediatePropagation(); cortina && cortina.classList.add('cierra'); setTimeout(() => location.assign(u.href), 520);
}, true);

// Scroll suave
let lenis = null;
if (window.Lenis && !matchMedia('(prefers-reduced-motion:reduce)').matches) { lenis = new Lenis({ lerp: .08 }); const r = t => { lenis.raf(t); requestAnimationFrame(r); }; requestAnimationFrame(r); }

// Revelados
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' });
setTimeout(() => $$('.fade,.ln,.rule,.c-img,.bloque,.caso,.ph,.leg,.art').forEach(e => io.observe(e)), 250);

// Reloj
const reloj = () => { const r = $('#reloj'); if (r) r.textContent = 'Pamplona · ' + new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Madrid' }); }; reloj(); setInterval(reloj, 15000);

// Cursor
{ const c = $('#cur'); if (c && matchMedia('(hover:hover) and (pointer:fine)').matches) { const em = c.querySelector('em'); let x = -99, y = -99, cx = x, cy = y, ob = null;
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; ob = e.target; }, { passive: true });
  (function f() { cx += (x - cx) * .22; cy += (y - cy) * .22; c.style.transform = `translate(${cx}px,${cy}px)`;
    const so = document.documentElement.dataset.sobre, arr = document.documentElement.classList.contains('arrastrando'); let t = '';
    if (arr) t = 'Lánzala'; else if (so === 'pieza') t = 'Arrastra'; else if (so === 'gira') t = 'Gírala'; else if (ob && ob.closest) { const z = ob.closest('[data-cur]'); if (z) t = z.dataset.cur; }
    const l = !t && ob && ob.closest && ob.closest('a,button,summary'); c.classList.toggle('eti', !!t); c.classList.toggle('ver', /^Ver/.test(t)); c.classList.toggle('link', !!l); if (t) em.textContent = t; requestAnimationFrame(f); })(); } }

// AVYLON del pie, letra a letra
{ const g = $('#gran'); if (g) { const ls = [...g.querySelectorAll('path,rect')]; ls.forEach(e => e.style.setProperty('--l', e.getTotalLength ? e.getTotalLength() : 200));
  let t0 = 0, raf = 0; const pinta = t => { const s = (t - t0) / 1000; let fin = true; ls.forEach((e, i) => { const k = Math.min(1, Math.max(0, (s - i * .16) / .95)); if (k < 1) fin = false; e.style.setProperty('--k', 1 - Math.pow(1 - k, 3)); e.style.setProperty('--g', Math.min(1, Math.max(0, (s - ls.length * .16 - .6) / .5))); }); if (!fin || s < 2.6) raf = requestAnimationFrame(pinta); };
  const reset = () => { cancelAnimationFrame(raf); ls.forEach(e => { e.style.setProperty('--k', 0); e.style.setProperty('--g', 0); }); }; reset();
  new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { t0 = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(pinta); } else reset(); }), { threshold: .35 }).observe(g); } }

// Anclas con scroll suave
$$('a[href*="#"]').forEach(a => a.addEventListener('click', e => { const u = new URL(a.href, location.href); if (u.pathname !== location.pathname || !u.hash) return; const d = document.querySelector(u.hash); if (d && lenis) { e.preventDefault(); lenis.scrollTo(d, { duration: 1.6 }); } }));
}
// Cinta "¿Empezamos?": velocidad y sentido según el scroll
{ const c = document.querySelector('#cinta'); if (c) { let x = 0, ly = scrollY, v = 0, dir = -1; (function f() { const d = scrollY - ly; ly = scrollY; v += (d - v) * .1; if (Math.abs(d) > .5) dir = d > 0 ? -1 : 1; x += dir * (1.1 + Math.min(22, Math.abs(v) * .6)); const w = c.scrollWidth / 2; if (w) { x = ((x % w) - w) % w; } c.style.transform = `translateX(${x}px)`; requestAnimationFrame(f); })(); } }
