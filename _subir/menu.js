// Menú de móvil: se añade a la cabecera en todas las páginas
{
const der = document.querySelector('.nav .der'), raiz = document.documentElement;
if (der) {
  const G = [['Servicios', '/#servicios'], ['Proyectos', '/proyectos'], ['Proceso', '/#proceso'], ['Examen', '/examen'], ['Blog', '/blog'], ['Nosotros', '/sobre-avylon'], ['Contacto', '/#contacto']];
  const S = [['Diseño web', '/diseno-web-pamplona'], ['Tiendas online', '/tiendas-online-pamplona'], ['Software a medida', '/software-a-medida-pamplona'], ['Automatizaciones', '/automatizaciones-pamplona'], ['Redes sociales', '/gestion-redes-sociales-pamplona'], ['Mantenimiento', '/mantenimiento-web-pamplona']];
  const b = document.createElement('button'); b.id = 'menu-b'; b.type = 'button'; b.setAttribute('aria-controls', 'menu');
  b.innerHTML = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M1 13H25"/><path d="M1 13H25"/></svg>'; der.append(b);
  const m = document.createElement('div'); m.id = 'menu'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Menú');
  m.innerHTML = `<nav aria-label="Menú principal"><ul class="g">${G.map(([t, h], i) => `<li style="--i:${i}"><a href="${h}"><span>${t}</span><small aria-hidden="true">0${i + 1}</small></a></li>`).join('')}</ul><ul class="s">${S.map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join('')}</ul></nav><div class="p"><a href="mailto:avylon.solutions@gmail.com">avylon.solutions@gmail.com</a><a href="https://www.instagram.com/avylonsolutions/" target="_blank" rel="noopener">Instagram</a></div>`;
  document.querySelector('.nav').after(m);
  const resto = [...document.body.children].filter(e => e !== m && !e.contains(b) && !/^(SCRIPT|STYLE)$/.test(e.tagName));
  const pon = on => { raiz.classList.toggle('menu-on', on); b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Cerrar menú' : 'Abrir menú'); m.inert = !on; resto.forEach(e => { e.inert = on; }); };
  pon(false);
  const cierra = () => { if (raiz.classList.contains('menu-on')) { pon(false); b.focus({ preventScroll: true }); } };
  b.addEventListener('click', () => pon(!raiz.classList.contains('menu-on')));
  addEventListener('keydown', e => { if (e.key === 'Escape') cierra(); });
  matchMedia('(min-width:901px)').addEventListener('change', e => e.matches && cierra());
  document.querySelector('.nav .marca')?.addEventListener('click', cierra);
  // Destino en esta misma página: se salta con el menú aún cerrado encima, y al abrirse ya estás allí
  m.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || a.target === '_blank') return; const u = new URL(a.href, location.href);
    if (u.protocol === 'mailto:') return cierra(); if (u.pathname !== location.pathname) return;
    e.preventDefault(); const d = u.hash && document.querySelector(u.hash); raiz.classList.remove('menu-on'); 
    scrollTo({ top: d ? d.getBoundingClientRect().top + scrollY : 0, behavior: 'instant' }); cierra(); pon(false);
  });
  addEventListener('pageshow', e => e.persisted && pon(false));
}
}
