// Informe del examen en PDF: una hoja A4 con texto de verdad. Se carga solo al pulsar el botón.
window.InformeAvylon = async ({ r, suya, areas, num, cromo }) => {
  const base = (document.querySelector('script[src*="js/informe.js"]')?.src || location.href).replace(/informe\.js.*$/, '');
  if (!window.jspdf) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = base + 'jspdf.min.js?v=1'; s.onload = ok; s.onerror = () => { s.remove(); no(Error('jspdf')); }; document.head.append(s); });
  const letra = async w => { const x = await fetch(base + `outfit-${w}.ttf`); if (!x.ok) throw Error('letra'); const b = new Uint8Array(await x.arrayBuffer()); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };
  const [a, b] = await Promise.all([letra(400), letra(500)]);
  const d = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
  d.addFileToVFS('o4.ttf', a); d.addFont('o4.ttf', 'O', 'normal'); d.addFileToVFS('o5.ttf', b); d.addFont('o5.ttf', 'O', 'bold');
  d.setProperties({ title: `Examen web de ${r.web}`, author: 'Avylon', subject: `Nota: ${num(r.nota)} sobre 10`, creator: 'avylon.es/examen' }); d.setLanguage && d.setLanguage('es');
  const T = [29, 29, 31], G = [104, 104, 110], C = [214, 214, 219], M = 16, W = 210, D = W - M, X2 = 68, PT = .3528;
  const limpia = s => String(s ?? '').replace(/[\u2010\u2011\u2212]/g, '-').replace(/[\u00a0\u2009\u202f]/g, ' ').replace(/[^\u0020-\u017f\u2013\u2014\u2018\u2019\u201c\u201d\u2026\u20ac\u2022]/g, '').replace(/\s+/g, ' ').trim();
  const f = (t, n, col) => { d.setFont('O', n ? 'bold' : 'normal'); d.setFontSize(t); col && d.setTextColor(...col); };
  // Escribe (o solo mide) un párrafo desde su borde de arriba y devuelve dónde acaba
  let mide = false;
  const P = (s, x, y, w, t, n, col, il = 1.36) => { f(t, n, col); const esp = t > 15 ? -.03 * t * PT : 0; d.setCharSpace(esp); const L = d.splitTextToSize(limpia(s), w), h = t * PT * il; if (!mide) L.forEach((l, i) => d.text(l, x, y + t * PT * .78 + i * h)); d.setCharSpace(0); return y + L.length * h; };
  const raya = (y, col = T, x = M, g = .2) => { if (mide) return; d.setDrawColor(...col); d.setLineWidth(g); d.line(x, y, D, y); };
  const recta = (x0, y0, e, pts) => { const q = pts.map(([x, y]) => [x0 + x * e, y0 + y * e]); q.slice(1).forEach((p, i) => d.line(q[i][0], q[i][1], p[0], p[1])); };
  const logo = (x, y, w) => { const e = w / 394; d.setDrawColor(...T); d.setLineWidth(4.4 * e); d.setLineJoin('miter'); [[[0, 40], [24, 0], [48, 40]], [[68, 0], [92, 40], [116, 0]], [[136, 0], [160, 21], [184, 0]], [[160, 21], [160, 40]], [[206, 0], [206, 40], [246, 40]], [[346, 40], [346, 0], [394, 40], [394, 0]]].forEach(p => recta(x, y, e, p)); d.roundedRect(x + 266 * e, y, 58 * e, 40 * e, 9 * e, 9 * e); };
  const foto = async u => { const i = new Image(); i.src = u; await i.decode(); return i; };

  let cap = null; if (r.captura) try { cap = await foto(r.captura); } catch { /* sin captura */ }
  const F = r.faltan || [], bien = [...r.bien], K = Object.keys(areas).filter(k => r.areas[k] != null || F.includes(k));
  const hoja = e => { // e: escala del texto, para que siempre quepa en una hoja
    const t = n => n * e; let y = 16;
    if (!mide) { logo(M, y, 37); f(9, 0, G); d.text('Examen web', D, y + 1.6, { align: 'right' }); d.text(new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(r.fecha || Date.now())), D, y + 6, { align: 'right' }); }
    // Nota y veredicto
    const xr = 106; let z = P(r.web, xr, 38, D - xr, t(10), 0, G); z = P(r.titular, xr, z + 1.5, D - xr, t(21), 1, T, 1.08); z = P(r.resumen, xr, z + 3, D - xr, t(9.5), 0, T, 1.45);
    if (suya) z = P(`Tú le ponías un ${suya}.`, xr, z + 2, D - xr, t(9), 0, G);
    if (F.length) z = P('Nota provisional: alguna parte no se ha podido medir.', xr, z + 2, D - xr, t(9), 1, T);
    if (!mide) { if (cromo) { const w = 96, h = w * cromo.height / cromo.width; d.addImage(cromo.url, 'JPEG', M - 9, 36, w, h, undefined, 'FAST'); } else { f(120, 1, T); d.setCharSpace(-2); d.text(num(r.nota), M - 1, 76); d.setCharSpace(0); } f(9, 0, G); d.text('sobre 10', M, 97); }
    y = Math.max(z, 97) + 8;
    const bloque = s => { raya(y); P(s, M, y + 5, X2 - M - 8, t(14), 1, T, 1.1); y += 5; };
    bloque('Nota por partes');
    const alto = 5.6 * e; K.forEach(k => { const v = r.areas[k]; if (!mide) { f(t(9.5), 0, T); d.text(areas[k], X2, y + 2.7); if (v == null) { f(t(9), 0, G); d.text('No se ha podido medir', D, y + 2.7, { align: 'right' }); } else { const x0 = X2 + 32, w = D - 12 - x0; d.setFillColor(...C); d.rect(x0, y + 1.5, w, .25, 'F'); d.setFillColor(...T); d.rect(x0, y + 1.15, w * Math.max(0, Math.min(10, v)) / 10, .95, 'F'); f(t(9.5), 1, T); d.text(num(v), D, y + 2.7, { align: 'right' }); } } y += alto; });
    y += 4;
    if (r.cambios.length) { const y0 = y; bloque('Lo que más se notaría cambiar');
      r.cambios.forEach((c, i) => { if (i) { raya(y, C, X2); y += 4; } if (!mide) { f(t(9), 0, G); d.text(String(i + 1), X2, y + t(12) * PT * .78); } let q = P(c.titulo, X2 + 7, y, D - X2 - 7, t(12), 1, T, 1.15); q = P(c.porque, X2 + 7, q + 1.2, D - X2 - 7, t(9), 0, G, 1.4); if (c.como) q = P(c.como, X2 + 7, q + .8, D - X2 - 7, t(9), 0, T, 1.4); y = q + 4; });
      if (cap) { const w = 31, h = Math.min(w * cap.naturalHeight / cap.naturalWidth, 62), yc = y0 + 23; y = Math.max(y, yc + h + 5);
        if (!mide) { const k = document.createElement('canvas'); k.width = 560; k.height = Math.round(560 * h / w); const g = k.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, k.width, k.height); g.beginPath(); g.roundRect ? g.roundRect(0, 0, k.width, k.height, 44) : g.rect(0, 0, k.width, k.height); g.clip(); g.drawImage(cap, 0, 0, cap.naturalWidth, cap.naturalWidth * h / w, 0, 0, k.width, k.height); d.addImage(k.toDataURL('image/jpeg', .88), 'JPEG', M + .8, yc, w, h, undefined, 'FAST'); d.setDrawColor(...T); d.setLineWidth(1); d.roundedRect(M + .5, yc - .3, w + .6, h + .6, 2.9, 2.9); } } }
    if (bien.length) { bloque('Lo que ya funciona'); bien.forEach(s => { if (!mide) { d.setDrawColor(...T); d.setLineWidth(.35); recta(X2, y + .4, .12, [[3, 12], [10, 20], [24, 2]]); } y = P(s, X2 + 7, y, D - X2 - 7, t(9.5), 0, T, 1.35) + 2; }); }
    return y;
  };
  let e = 1; mide = true; while (hoja(e) > 269 && e > .84) e -= .02; while (hoja(e) > 269 && bien.length) bien.pop(); while (hoja(e) > 269 && e > .6) e -= .02; mide = false; hoja(e);
  raya(274); f(11, 1, T); d.text('¿La subimos de nota?', M, 280.4); f(9, 0, T); d.text('avylon.es', D, 280.4, { align: 'right' }); d.link(D - 16, 276, 16, 6, { url: 'https://www.avylon.es/' });
  f(9, 0, T); d.text('avylon.solutions@gmail.com', D, 285, { align: 'right' }); d.link(D - 46, 281.5, 46, 5, { url: 'mailto:avylon.solutions@gmail.com' });
  f(7.5, 0, G); d.text(`Revisión automática de la portada${r.ia ? ', con ayuda de inteligencia artificial' : ''}. Puede equivocarse:`, M, 285); d.text('es una orientación, no una auditoría completa.', M, 288.4);
  return new File([d.output('blob')], `examen-web-${limpia(r.web).toLowerCase().replace(/[^a-z0-9.-]+/g, '-')}.pdf`, { type: 'application/pdf' });
};
