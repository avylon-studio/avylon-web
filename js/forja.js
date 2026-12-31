// LA FORJA — piezas de cromo en tiempo real que viajan por la web
import * as THREE from 'three';
import { RoundedBoxGeometry } from './RoundedBoxGeometry.js';

const $ = s => document.querySelector(s);
const cv = $('#gl');
// En pantallas táctiles el lienzo viaja con la página (ver colocaLienzo) para que las piezas no se despeguen del contenido
const TACTIL = matchMedia('(hover:none) and (pointer:coarse)').matches;
const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
const DPRMAX = Math.min(devicePixelRatio || 1, TACTIL ? 1.75 : 2), DPRMIN = TACTIL ? Math.min(1.25, DPRMAX) : 1; let DPR = DPRMAX; R.setPixelRatio(DPR);
R.toneMapping = THREE.AgXToneMapping; R.toneMappingExposure = 1.0; R.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(26, 1, .1, 100); cam.position.z = 14;

// ---------- Estudio de luz HDR (calculado píxel a píxel, 2048×1024 → reflejos nítidos) ----------
function estudio() {
  const W2 = TACTIL ? 1024 : 2048, H2 = W2 / 2, d = new Uint16Array(W2 * H2 * 4), F16 = THREE.DataUtils.toHalfFloat, UNO = F16(1);
  // luces: [azimut°, elevación°, ancho°, alto°, intensidad, suavidad°]  (intensidad 0 = bandera negra)
  const L = [
    [0, 52, 80, 26, 7, 8], [-72, 8, 13, 85, 12, 4], [74, 4, 6, 85, 8, 2.5], [180, 18, 110, 22, 2.6, 10],
    [-28, 30, 4.5, 4.5, 60, 1.2], [36, -8, 3, 3, 45, 1], [120, 35, 30, 10, 4, 6], [-140, 10, 18, 50, 3, 6],
    [-22, 0, 16, 110, 0, 3], [18, 5, 5, 110, 0, 1.5], [0, 26, 150, 4.5, 0, 1.5], [95, -20, 40, 8, 1.6, 6]
  ];
  const rad = Math.PI / 180;
  for (let j = 0; j < H2; j++) {
    const el = (.5 - (j + .5) / H2) * 180, ce = Math.cos(el * rad), LF = L.filter(l => Math.abs(el - l[1]) - l[3] / 2 < l[5]); // solo las luces que tocan esta fila
    for (let i = 0; i < W2; i++) {
      const az = ((i + .5) / W2) * 360 - 180;
      // cúpula
      let c;
      if (el > 2) { const t = Math.min(1, (el - 2) / 70); c = .32 + .68 * t * t * (3 - 2 * t); }
      else if (el > -3) c = .015;
      else { const t = Math.min(1, (-el - 3) / 40); c = .07 * (1 - t) + .01; }
      let mult = 1, add = 0;
      for (const [la, le, lw, lh, li, ls] of LF) {
        let da = az - la; da = ((da + 540) % 360) - 180; da *= ce;
        const de = el - le;
        const ex = Math.abs(da) - lw / 2, ey = Math.abs(de) - lh / 2;
        const out = Math.max(ex, ey);
        const k = 1 - Math.min(1, Math.max(0, (out + ls) / (2 * ls)));
        if (k <= 0) continue;
        if (li === 0) mult *= 1 - k * .985; else add += li * k * (.85 + .15 * Math.cos(Math.min(1, Math.max(0, -out / Math.max(lw, lh) * 2)) * 1.57));
      }
      const v = F16(Math.min(60000, (c + add) * mult)), p = (j * W2 + i) * 4; d[p] = d[p + 1] = d[p + 2] = v; d[p + 3] = UNO;
    }
  }
  // HalfFloat: el iPhone no filtra texturas Float32 (salía todo negro); Half sí
  const t = new THREE.DataTexture(d, W2, H2, THREE.RGBAFormat, THREE.HalfFloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.flipY = true;
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  const pm = new THREE.PMREMGenerator(R); const env = pm.fromEquirectangular(t).texture; pm.dispose(); t.dispose(); return env;
}
scene.environment = estudio();
const progreso = k => window.dispatchEvent(new CustomEvent('forja-progreso', { detail: k }));
progreso(.2);
const CROMO = new THREE.MeshPhysicalMaterial({ color: 0xf2f2f4, metalness: 1, roughness: .028, clearcoat: .6, clearcoatRoughness: .03, specularIntensity: 1 });
// pulido: micro-rayas y polvo casi invisibles
const PULIDO = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d'); x.fillStyle = 'rgb(7,7,7)'; x.fillRect(0, 0, 1024, 1024);
  for (let k = 0; k < 2600; k++) { x.strokeStyle = `rgba(255,255,255,${Math.random() * .05})`; x.lineWidth = Math.random() * 1.2; x.beginPath(); const a = Math.random() * 6.28, l = 20 + Math.random() * 160, px = Math.random() * 1024, py = Math.random() * 1024; x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
  for (let k = 0; k < 9000; k++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .12})`; x.fillRect(Math.random() * 1024, Math.random() * 1024, 1.2, 1.2); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
const GOTA = new THREE.MeshPhysicalMaterial({ color: 0xf6f6f8, metalness: 1, roughness: .03 });

// Grabado: texto como relieve hundido y zona algo más mate
function grabado(lineas, w = 1024, h = 512, rep = [1, 1]) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#000'; x.textBaseline = 'top';
  lineas.forEach(([t, sz, px, py, peso = 500, esp = 0]) => { x.font = `${peso} ${sz}px Outfit, system-ui, sans-serif`; if ('letterSpacing' in x) x.letterSpacing = esp + 'px'; x.fillText(t, px, py); });
  const bump = new THREE.CanvasTexture(c); bump.wrapS = bump.wrapT = THREE.RepeatWrapping; bump.repeat.set(...rep); bump.anisotropy = 8;
  const c2 = document.createElement('canvas'); c2.width = w; c2.height = h; const y = c2.getContext('2d');
  y.fillStyle = 'rgb(10,10,10)'; y.fillRect(0, 0, w, h); y.filter = 'invert(1)'; y.drawImage(c, 0, 0); y.filter = 'none';
  y.globalCompositeOperation = 'multiply'; y.fillStyle = 'rgb(90,90,90)'; y.fillRect(0, 0, w, h); y.globalCompositeOperation = 'lighter'; y.drawImage(PULIDO.image, 0, 0, w, h);
  const rough = new THREE.CanvasTexture(c2); rough.wrapS = rough.wrapT = THREE.RepeatWrapping; rough.repeat.set(...rep);
  const m = CROMO.clone(); m.bumpMap = bump; m.bumpScale = 1.6; m.roughnessMap = rough; m.roughness = 1; m.clearcoatRoughnessMap = rough; return m;
}

// ---------- Piezas ----------
// Lector propio de glTF en JSON (sin peticiones a data: URIs, que el visor bloquea)
async function cargar(n) {
  try {
    const j = await (await fetch(`${window.RAIZ || ''}glb/${n}.json`)).json();
    if (j.f === 'avy1') { // formato comprimido: posiciones en 16 bits, normales en 8 bits
      const b = x => Uint8Array.from(atob(x), c => c.charCodeAt(0)).buffer;
      const q = new Uint16Array(b(j.p)), nq = new Int8Array(b(j.n)), P = new Float32Array(q.length), N = new Float32Array(nq.length);
      for (let k = 0; k < q.length; k++) P[k] = j.o[k % 3] + q[k] * j.s[k % 3];
      for (let k = 0; k < nq.length; k += 3) { const x = nq[k], y = nq[k + 1], z = nq[k + 2], l = Math.hypot(x, y, z) || 1; N[k] = x / l; N[k + 1] = y / l; N[k + 2] = z / l; }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3));
      geo.setIndex(new THREE.BufferAttribute(j.it === 16 ? new Uint16Array(b(j.i)) : new Uint32Array(b(j.i)), 1)); return geo;
    }
    const bin = Uint8Array.from(atob(j.buffers[0].uri.split(',')[1]), c => c.charCodeAt(0)).buffer;
    const pr = j.meshes[0].primitives[0];
    const acc = i => { const a = j.accessors[i], bv = j.bufferViews[a.bufferView]; const C = { 5126: Float32Array, 5123: Uint16Array, 5125: Uint32Array }[a.componentType]; const k = { VEC3: 3, VEC2: 2, SCALAR: 1 }[a.type]; return new C(bin.slice((bv.byteOffset || 0) + (a.byteOffset || 0), (bv.byteOffset || 0) + (a.byteOffset || 0) + a.count * k * C.BYTES_PER_ELEMENT)); };
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(acc(pr.attributes.POSITION), 3));
    if (pr.attributes.NORMAL !== undefined) geo.setAttribute('normal', new THREE.BufferAttribute(acc(pr.attributes.NORMAL), 3));
    if (pr.indices !== undefined) geo.setIndex(new THREE.BufferAttribute(acc(pr.indices), 1));
    const nd = j.nodes.find(x => x.mesh === 0) || {};
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...(nd.translation || [0, 0, 0])), new THREE.Quaternion(...(nd.rotation || [0, 0, 0, 1])), new THREE.Vector3(...(nd.scale || [1, 1, 1])));
    geo.applyMatrix4(m); if (!geo.attributes.normal) geo.computeVertexNormals();
    return geo;
  } catch (e) { console.warn('Avylon: no se pudo cargar', n, e); return null; }
}
const norm = geo => { geo.computeBoundingBox(); geo.center(); geo.computeBoundingSphere(); const r = geo.boundingSphere.radius; geo.scale(1 / r, 1 / r, 1 / r); geo.computeBoundingSphere(); return geo; };

const PIEZAS = [];
const rnd = (a => () => (a = (a * 16807) % 2147483647) / 2147483647)(11);
const ESF = new THREE.SphereGeometry(1, 40, 20);
const SOMBRA_T = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); const g = x.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.35, 'rgba(0,0,0,.55)'); g.addColorStop(.7, 'rgba(0,0,0,.14)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
const SOMBRA_G = new THREE.PlaneGeometry(1, 1);
function sombra() { const m = new THREE.Mesh(SOMBRA_G, new THREE.MeshBasicMaterial({ map: SOMBRA_T, transparent: true, opacity: .2, depthWrite: false, toneMapped: false })); m.renderOrder = -1; scene.add(m); return m; }
function ponSombra(sm, grp, s, vis) { sm.visible = vis && s > .0005; if (!sm.visible) return; sm.position.set(grp.position.x + s * .12, grp.position.y - s * .55, -2.2); sm.scale.set(s * 2.3, s * 1.2, 1); }
function gotas(n) { const ins = new THREE.InstancedMesh(ESF, GOTA, n); ins.userData.p = [...Array(n)].map(() => ({ a: rnd() * 6.283, r: 1.3 + rnd() * .8, y: (rnd() - .5) * 1.5, z: (rnd() - .5) * 1.2, s: .012 + Math.pow(rnd(), 2.2) * .07, v: (.2 + rnd() * .4) * (rnd() < .5 ? -1 : 1), ph: rnd() * 6.283 })); return ins; }
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S3 = new THREE.Vector3();
function moverGotas(ins, T, v) { ins.userData.p.forEach((p, k) => { const a = p.a + T * p.v * .6; V.set(Math.cos(a) * p.r, p.y + Math.sin(T * .7 + p.ph) * .06 - v * p.s * 6, Math.sin(a) * p.r * .55 + p.z * .3); S3.setScalar(p.s); M4.compose(V, Q, S3); ins.setMatrixAt(k, M4); }); ins.instanceMatrix.needsUpdate = true; }

async function crear() {
  let hechos = 0; const conLambda = !!document.querySelector('[data-3d="lambda"]'), [gA, gS] = await Promise.all(['anillo', 'asterisco'].map(n => cargar(n).then(g => { hechos++; progreso(.2 + hechos * .35); return g; })));
  // la lambda sale más abajo en la página: se pide después y no retrasa la entrada
  const pLambda = conLambda && cargar('lambda');
  const placa = norm(new RoundedBoxGeometry(2.3, 1.5, .3, 8, .13));
  const cubo = norm(new RoundedBoxGeometry(1.35, 1.35, 1.35, 8, .26));
  const caps = norm(new THREE.CapsuleGeometry(.46, 1.35, 24, 72)); caps.rotateZ(Math.PI / 2);
  const MP = grabado([['AVYLON®', 64, 70, 70, 600, -2], ['01', 220, 66, 150, 300, -10], ['PÁGINAS WEB', 46, 70, 400, 500, 2], ['REF. AVY-0001', 26, 760, 80, 400, 4], ['FORJADO EN PAMPLONA', 22, 700, 430, 400, 4]]);
  const MC = grabado([['02', 300, 60, 40, 300, -14], ['SOFTWARE', 54, 70, 380, 500, 2], ['AVY-0002', 26, 720, 70, 400, 4]], 1024, 512, [1, 1]);
  const MK = grabado([['AVYLON® · 05 MANTENIMIENTO · AVY-0005 · ', 40, 10, 236, 500, 6]], 2048, 512, [1, 1]);
  const toro = () => norm(new THREE.TorusGeometry(1, .42, 64, 200)), estrella = () => { const g = new THREE.CapsuleGeometry(.25, 2, 16, 48); return norm(g); };
  const defs = [[placa, MP, 'placa'], [cubo, MC, 'cubo'], [gA ? norm(gA) : toro(), CROMO, 'anillo'], [gS ? norm(gS) : estrella(), CROMO, 'asterisco'], [caps, MK, 'capsula']];
  defs.forEach(([g, m, n], i) => {
    const grp = new THREE.Group(), mesh = new THREE.Mesh(g, m); mesh.userData.i = i; grp.add(mesh);
    const gt = gotas(i === 2 ? 10 : 6); grp.add(gt); scene.add(grp);
    PIEZAS.push({ i, n, grp, mesh, gt, sm: sombra(), rot: new THREE.Euler(rnd() * 3, rnd() * 3, rnd()), ang: new THREE.Vector3((rnd() - .5) * .6, (rnd() - .5) * .8, 0), giro: 0, giroV: 0,
      // física (en px dentro de la portada)
      x: 0, y: 0, vx: 0, vy: 0, r: 1, ini: false, k: [.17, .14, .16, .15, .13][i] * (innerWidth < 800 ? .62 : 1) });
  });
  // piezas de escenario fijas en huecos [data-3d]
  const G = { anillo: gA ? norm(gA.clone()) : toro(), asterisco: gS ? norm(gS.clone()) : estrella(), lambda: estrella(), placa, cubo, capsula: caps };
  const MAT = { placa: MP, cubo: MC, capsula: MK };
  document.querySelectorAll('[data-3d]').forEach((el, i) => {
    const tipo = el.dataset['3d']; let m = MAT[tipo] || CROMO;
    if (el.dataset.grabado) { const [nu, ti, re] = el.dataset.grabado.split('|');
      m = tipo === 'cubo' ? grabado([[nu, 300, 60, 40, 300, -14], [ti, ti.length > 12 ? 40 : 54, 70, 380, 500, 2], [re || 'AVYLON', 26, 720, 70, 400, 4]])
        : tipo === 'capsula' ? grabado([[`AVYLON® · ${nu} ${ti} · ${re || ''} · `, 40, 10, 236, 500, 6]], 2048, 512)
        : grabado([['AVYLON®', 64, 70, 70, 600, -2], [nu, 220, 66, 150, 300, -10], [ti, ti.length > 16 ? 34 : 46, 70, 400, 500, 2], [re || 'REF. AVY', 26, 760, 80, 400, 4], ['FORJADO EN PAMPLONA', 22, 700, 430, 400, 4]]); }
    const grp = new THREE.Group(), mesh = new THREE.Mesh(G[tipo] || G.asterisco, m); mesh.userData.hueco = HUECOS.length; grp.add(mesh); const gt = gotas(+el.dataset.gotas || 14); grp.add(gt); scene.add(grp);
    HUECOS.push({ el, grp, mesh, gt, sm: sombra(), modo: el.dataset.modo || 'gira', i, rx: 0, ry: 0, model: tipo, base: { placa: -.2, cubo: -.4, anillo: 1.1, asterisco: .1, capsula: -.2, lambda: .05 }[tipo] || 0 });
  });
  if (pLambda) { const hs = HUECOS.filter(h => h.model === 'lambda'); hs.forEach(h => h.mesh.visible = false); pLambda.then(g => { if (g) norm(g); hs.forEach(h => { if (g) h.mesh.geometry = g; h.mesh.visible = true; }); pide(2); }); }
  crearForja();
  document.documentElement.classList.add('gl-ok'); window.dispatchEvent(new Event('forja-lista'));
}
const HUECOS = [];

// ---------- Entrada (ratón / dedo) ----------
// H es el alto de la ventana. En táctil se mide una vez con lvh: así la barra del navegador, al salir y entrar, no cambia nada.
// PAD: margen extra de lienzo por arriba y por abajo; OY: dónde cae el borde superior del lienzo respecto a la ventana.
let W = 1, H = 1, wpp = 1, PAD = 0, CH = 1, OY = 0, anchoPrev = 0, medir = true;
const TAN = Math.tan(THREE.MathUtils.degToRad(13));
function altoGrande() { const d = document.createElement('div'); d.style.cssText = 'position:fixed;top:0;height:100vh;height:100lvh;width:0;visibility:hidden'; document.body.append(d); const h = d.offsetHeight; d.remove(); return h || innerHeight; }
function tam() {
  medir = false; W = document.documentElement.clientWidth || innerWidth;
  if (!TACTIL) H = innerHeight; else if (W !== anchoPrev) { anchoPrev = W; H = altoGrande(); }
  PAD = TACTIL ? Math.round(H * .16) : 0; CH = H + PAD * 2; OY = -PAD;
  R.setSize(W, CH, false); if (TACTIL) { cv.style.width = W + 'px'; cv.style.height = CH + 'px'; }
  cam.aspect = W / CH; cam.fov = THREE.MathUtils.radToDeg(2 * Math.atan(TAN * CH / H)); cam.updateProjectionMatrix(); wpp = 2 * cam.position.z * TAN / H;
}
// El tamaño se aplica dentro del fotograma, justo antes de pintar, para que no parpadee
addEventListener('resize', () => { if (!TACTIL || document.documentElement.clientWidth !== anchoPrev) medir = true; }); tam();
const FIJAS = TACTIL ? [['#servicios', '.sv-pin'], ['#dt', '.pin'], ['#proceso', '.ps-pin']].map(([a, b]) => [document.querySelector(a), document.querySelector(a + ' ' + b)]).filter(x => x[0] && x[1]) : [];
let modoL = '';
function colocaLienzo(y) {
  if (!TACTIL) return;
  // Sección anclada: su contenido no se mueve, el lienzo tampoco. Resto: el lienzo va pegado a la página.
  const fija = FIJAS.some(([sec, pin]) => { const q = sec.getBoundingClientRect(); return q.top <= 0 && q.bottom >= pin.offsetHeight; });
  const m = fija ? 'fixed' : 'absolute', top = fija ? -PAD : Math.min(y - PAD, document.body.offsetHeight - CH);
  if (m !== modoL) { modoL = m; cv.style.position = m; cv.style.inset = '0 auto auto 0'; }
  cv.style.transform = `translate3d(0,${top}px,0)`; OY = fija ? -PAD : top - y;
}
const ptr = { x: -9999, y: -9999, px: 0, py: 0, vx: 0, vy: 0, down: false, sx: .5, sy: .5 };
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
let arrastre = null; // {p, modo:'fisica'|'giro'}
function tocadaHueco(x, y) {
  ndc.set(x / W * 2 - 1, -((y - OY) / CH) * 2 + 1); ray.setFromCamera(ndc, cam);
  const ms = HUECOS.filter(h => h.modo === 'vitrina' && h.grp.visible).map(h => h.mesh);
  const hit = ms.length ? ray.intersectObjects(ms, false)[0] : null; return hit ? HUECOS[hit.object.userData.hueco] : null;
}
function tocada(x, y) {
  ndc.set(x / W * 2 - 1, -((y - OY) / CH) * 2 + 1); ray.setFromCamera(ndc, cam);
  const ms = PIEZAS.filter(p => p.grp.visible && p.grp.scale.x > .05).map(p => p.mesh);
  const hit = ray.intersectObjects(ms, false)[0]; return hit ? PIEZAS[hit.object.userData.i] : null;
}
let dedo = null; // en táctil, una pieza solo se coge si el gesto es horizontal: el vertical es para bajar por la página
function cogeTactil(e) {
  const d = dedo; if (!d || arrastre) return; const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y);
  if (dy > 10 && dy > dx) { dedo = null; return; } if (dx < 8 || dx < dy * 1.3) return; dedo = null;
  if (d.h) arrastre = { h: d.h }; else if (d.p.w.vitrina > .5) { if (d.p.i !== act()) return; arrastre = { p: d.p, modo: 'giro' }; } else arrastre = { p: d.p, modo: d.p.w.monton > .5 ? 'monton' : 'fisica' };
  document.documentElement.classList.add('arrastrando');
}
addEventListener('pointermove', e => {
  if (TACTIL && !arrastre) { ptr.x = e.clientX; ptr.y = e.clientY; cogeTactil(e); return; }
  ptr.vx = e.clientX - ptr.x; ptr.vy = e.clientY - ptr.y; ptr.x = e.clientX; ptr.y = e.clientY; if (!TACTIL) { ptr.sx = e.clientX / W; ptr.sy = e.clientY / H; }
  if (arrastre && arrastre.h) { arrastre.h.dv = ptr.vx * .012; arrastre.h.dx = ptr.vy * .008; }
  if (!arrastre) { const hh = tocadaHueco(e.clientX, e.clientY); if (hh) { document.documentElement.dataset.sobre = 'gira'; return; } const p = tocada(e.clientX, e.clientY); document.documentElement.dataset.sobre = p ? (p.w.vitrina > .5 && p.i !== act() ? 'elige' : p.w.vitrina > .5 ? 'gira' : 'pieza') : ''; }
}, { passive: true });
addEventListener('pointerdown', e => {
  if (TACTIL) { ptr.x = e.clientX; ptr.y = e.clientY; ptr.vx = ptr.vy = 0; const h = tocadaHueco(e.clientX, e.clientY), p = h ? null : tocada(e.clientX, e.clientY); dedo = h || p ? { x: e.clientX, y: e.clientY, h, p } : null; return; }
  const hh = tocadaHueco(e.clientX, e.clientY); if (hh) { arrastre = { h: hh }; document.documentElement.classList.add('arrastrando'); e.preventDefault(); return; }
  const p = tocada(e.clientX, e.clientY); if (!p) return;
  if (p.w.vitrina > .5 && p.i !== act()) { document.querySelector(`#sv-est a[data-i="${p.i}"]`)?.click(); return; }
  arrastre = { p, modo: p.w.monton > .5 ? 'monton' : p.w.vitrina > .5 ? 'giro' : 'fisica', x0: e.clientX };
  document.documentElement.classList.add('arrastrando'); e.preventDefault();
});
const suelta = () => { dedo = null; if (TACTIL && !arrastre) { ptr.x = ptr.y = -9999; return; } if (TACTIL) requestAnimationFrame(() => { ptr.x = ptr.y = -9999; }); if (!arrastre) return; if (arrastre.h) { arrastre = null; document.documentElement.classList.remove('arrastrando'); return; } const p = arrastre.p; if (arrastre.modo === 'fisica') { p.vx = ptr.vx * 55; p.vy = ptr.vy * 55; p.ang.y += ptr.vx * .02; p.ang.x += ptr.vy * .02; } else if (arrastre.modo === 'monton') { p.mvx = ptr.vx * 60; p.mvy = ptr.vy * 60; p.ang.y += ptr.vx * .02; } else p.giroV = ptr.vx * .012; arrastre = null; document.documentElement.classList.remove('arrastrando'); };
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);
const act = () => (window.FORJA || { i: 0 }).i;

// ---------- Formaciones ----------
const presencia = el => { if (!el) return 0; const r = el.getBoundingClientRect(); const d = Math.min(H * .5 - r.top, r.bottom - H * .5); return THREE.MathUtils.clamp(d / (H * .3) + .5, 0, 1); };
const rectDe = s => { const e = document.querySelector(s); return e ? e.getBoundingClientRect() : null; };
const ease = t => t * t * (3 - 2 * t);
function fisica(dt, hr) {
  // en móvil las piezas se quedan en el hueco de encima del título, sin tapar texto ni botones
  const tx1 = TACTIL && document.querySelector('.hero .fila'), suelo = tx1 ? Math.max(120, tx1.getBoundingClientRect().top - hr.top - 26) : hr.height, techo = TACTIL ? 66 : 0;
  const ti = window.__entrada ? (performance.now() - window.__entrada) / 1000 : -1;
  const w = hr.width, h = hr.height, base = Math.min(w, h);
  const casas = TACTIL ? [[.24, .3], [.76, .24], [.5, .62], [.17, .8], [.84, .78]].map(([a, b]) => [a, (techo + (suelo - techo) * b) / h]) : innerWidth < 800 ? [[.22, .14], [.76, .13], [.5, .21], [.17, .26], [.82, .27]] : [[.24, .3], [.76, .26], [.62, .66], [.18, .72], [.86, .74]];
  PIEZAS.forEach((p, i) => {
    p.r = TACTIL ? Math.min(base * p.k, (suelo - techo) * p.k * 1.75) : base * p.k;
    if (ti < 0) { p.ini = false; return; }
    if (!p.ini) { p.x = casas[i][0] * w; p.y = -p.r * 2 - i * h * .18; p.vx = (rnd() - .5) * 60; p.vy = 0; p.ini = true; if (quieto) { p.y = casas[i][1] * h; p.vx = 0; } }
    if (arrastre && arrastre.p === p && arrastre.modo === 'fisica') { const tx = ptr.x - hr.left, ty = ptr.y - hr.top; p.vx = (tx - p.x) / Math.max(dt, .001) * .6; p.vy = (ty - p.y) / Math.max(dt, .001) * .6; p.x += (tx - p.x) * .35; p.y += (ty - p.y) * .35; return; }
    // vuelta suave a casa + deriva
    p.vx += ((casas[i][0] * w - p.x) * .35 + Math.sin(T * .5 + i * 2) * 14) * dt; p.vy += ((casas[i][1] * h - p.y) * .35 + Math.cos(T * .4 + i) * 14) * dt;
    // el cursor las aparta
    const dx = p.x - (ptr.x - hr.left), dy = p.y - (ptr.y - hr.top), d = Math.hypot(dx, dy), lim = p.r + 110;
    if (!TACTIL && d < lim && d > 1) { const f = (1 - d / lim) * 2600 * dt; p.vx += dx / d * f; p.vy += dy / d * f; p.ang.y += dx / d * f * .0008; }
    if (ti < 3.2) p.vy += 2600 * dt * (1 - ti / 3.2);
    p.vx *= Math.pow(.25, dt); p.vy *= Math.pow(ti < 3.2 ? .6 : .25, dt);
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.x < p.r) { p.x = p.r; p.vx = Math.abs(p.vx) * .7; } if (p.x > w - p.r) { p.x = w - p.r; p.vx = -Math.abs(p.vx) * .7; }
    if (ti > 3.2 && p.y < techo + p.r) { p.y = techo + p.r; p.vy = Math.abs(p.vy) * .7; } if (p.y > suelo - p.r) { p.y = suelo - p.r; p.vy = -Math.abs(p.vy) * (ti < 3.2 ? .45 : .7); }
  });
  for (let a = 0; a < PIEZAS.length; a++) for (let b = a + 1; b < PIEZAS.length; b++) {
    const A = PIEZAS[a], B = PIEZAS[b], dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy), m = (A.r + B.r) * .86;
    if (d < m && d > .01) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; A.x -= nx * o; A.y -= ny * o; B.x += nx * o; B.y += ny * o;
      const rv = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny; if (rv < 0) { const j = -rv * .9; A.vx -= j * nx; A.vy -= j * ny; B.vx += j * nx; B.vy += j * ny; A.ang.z += j * .004; B.ang.z -= j * .004; } }
  }
}

function monton(dt, mr) {
  const w = mr.width, h = mr.height, base = Math.min(W, H);
  PIEZAS.forEach((p, i) => {
    p.mr = base * [.105, .09, .1, .095, .085][i];
    if (!p.mini) { p.mx = w * (.2 + .15 * i); p.my = -p.mr * 2 - i * H * .22 - H * .2; p.mvx = (rnd() - .5) * 120; p.mvy = 0; p.mini = true; }
    if (arrastre && arrastre.p === p && arrastre.modo === 'monton') { const tx = ptr.x - mr.left, ty = ptr.y - mr.top; p.mvx = (tx - p.mx) / Math.max(dt, .001) * .6; p.mvy = (ty - p.my) / Math.max(dt, .001) * .6; p.mx += (tx - p.mx) * .35; p.my += (ty - p.my) * .35; return; }
    // el cursor las empuja y las hace girar en 3D, como en la portada
    { const dx = p.mx - (ptr.x - mr.left), dy = p.my - (ptr.y - mr.top), d = Math.hypot(dx, dy), lim = p.mr + 95;
      if (!TACTIL && d < lim && d > 1) { const f = (1 - d / lim) * 2400 * dt; p.mvx += dx / d * f; p.mvy += dy / d * f * .6 - f * .35; p.ang.y += dx / d * f * .0016 + ptr.vx * .0005; p.ang.x += ptr.vy * .0005 - dy / d * f * .0008; } }
    p.mvy += 3000 * dt; p.mvx *= Math.pow(.6, dt);
    p.mx += p.mvx * dt; p.my += p.mvy * dt;
    if (p.my > h - p.mr) { p.my = h - p.mr; p.mvy = -Math.abs(p.mvy) * .38; p.mvx *= .9; p.ang.z -= p.mvx * .0004; }
    if (p.mx < p.mr) { p.mx = p.mr; p.mvx = Math.abs(p.mvx) * .5; } if (p.mx > w - p.mr) { p.mx = w - p.mr; p.mvx = -Math.abs(p.mvx) * .5; }
  });
  for (let a = 0; a < PIEZAS.length; a++) for (let b = a + 1; b < PIEZAS.length; b++) {
    const A = PIEZAS[a], B = PIEZAS[b], dx = B.mx - A.mx, dy = B.my - A.my, d = Math.hypot(dx, dy), m = (A.mr + B.mr) * .9;
    if (d < m && d > .01) { const nx = dx / d, ny = dy / d, o = (m - d) / 2; A.mx -= nx * o; A.my -= ny * o; B.mx += nx * o; B.my += ny * o;
      const rv = (B.mvx - A.mvx) * nx + (B.mvy - A.mvy) * ny; if (rv < 0) { const j = -rv * .7; A.mvx -= j * nx; A.mvy -= j * ny; B.mvx += j * nx; B.mvy += j * ny; } }
  }
}

// ---------- La forja del proceso: materia prima → diseño → forja → pulido ----------
let FORJA = null;
function crearForja() {
  const g = new THREE.SphereGeometry(1, 160, 96), pos = g.attributes.position, n = pos.count;
  const roca = new Float32Array(n * 3), cubo = new Float32Array(n * 3), v = new THREE.Vector3();
  const ruido = (x, y, z) => Math.sin(x * 3.1 + 1.7) * Math.sin(y * 2.7 + .4) * Math.sin(z * 3.3 + 2.1) + .5 * Math.sin(x * 7.3) * Math.sin(y * 6.1 + 1) * Math.sin(z * 5.7 + .3) + .25 * Math.sin(x * 13 + 2) * Math.sin(y * 11) * Math.sin(z * 14 + 1);
  for (let k = 0; k < n; k++) {
    v.fromBufferAttribute(pos, k);
    const r = .82 + ruido(v.x, v.y, v.z) * .16; roca.set([v.x * r - v.x, v.y * r - v.y, v.z * r - v.z], k * 3);
    const e = 7, sc = 1 / Math.pow(Math.pow(Math.abs(v.x), e) + Math.pow(Math.abs(v.y), e) + Math.pow(Math.abs(v.z), e), 1 / e) * .82;
    cubo.set([v.x * sc - v.x, v.y * sc - v.y, v.z * sc - v.z], k * 3);
  }
  const normalDe = d => { const t = g.clone(); const p = t.attributes.position; for (let k = 0; k < n; k++) p.setXYZ(k, pos.getX(k) + d[k * 3], pos.getY(k) + d[k * 3 + 1], pos.getZ(k) + d[k * 3 + 2]); t.computeVertexNormals(); const nn = t.attributes.normal.array, b = g.attributes.normal.array, o = new Float32Array(nn.length); for (let k = 0; k < nn.length; k++) o[k] = nn[k] - b[k]; return o; };
  g.morphAttributes.position = [new THREE.Float32BufferAttribute(roca, 3), new THREE.Float32BufferAttribute(cubo, 3)];
  g.morphAttributes.normal = [new THREE.Float32BufferAttribute(normalDe(roca), 3), new THREE.Float32BufferAttribute(normalDe(cubo), 3)];
  g.morphTargetsRelative = true;
  const mat = new THREE.MeshPhysicalMaterial({ color: 0x3a3a3c, metalness: .5, roughness: .75, clearcoat: 0, clearcoatRoughness: .03 });
  const mesh = new THREE.Mesh(g, mat); mesh.morphTargetInfluences = [1, 0];
  const wire = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xe8e8ec, wireframe: true, transparent: true, opacity: 0, toneMapped: false })); wire.morphTargetInfluences = mesh.morphTargetInfluences; wire.scale.setScalar(1.002);
  const grp = new THREE.Group(); grp.add(mesh, wire);
  // virutas de metal que saltan al forjar
  const NV = 46, vir = new THREE.InstancedMesh(new RoundedBoxGeometry(1, .35, .2, 2, .08), CROMO, NV);
  const dirs = [...Array(NV)].map(() => ({ d: new THREE.Vector3(rnd() - .5, rnd() - .3, rnd() - .5).normalize(), v: 1.4 + rnd() * 2.2, s: .03 + rnd() * .06, r: new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6) }));
  grp.add(vir); const gt = gotas(12); grp.add(gt); scene.add(grp);
  FORJA = { grp, mesh, wire, mat, vir, dirs, gt, sm: sombra(), ry: 0 };
}
const C0 = new THREE.Color(0x3a3a3c), C1 = new THREE.Color(0xf2f2f4), Ctmp = new THREE.Color();
const tramo = (q, a, b) => THREE.MathUtils.clamp((q - a) / (b - a), 0, 1);
function pintaForja(dt, v) {
  const F = window.FORJA || {}, el = document.querySelector('[data-ancla="forja"]'); if (!FORJA) return; if (!el) { FORJA.grp.visible = false; FORJA.sm.visible = false; FORJA.gt.visible = false; return; }
  const r = el.getBoundingClientRect(), vis = r.bottom > -PAD && r.top < H + PAD && document.querySelector('#proceso').getBoundingClientRect().top < H + PAD;
  FORJA.grp.visible = vis; FORJA.sm.visible = false; if (!vis) return;
  const q = F.pq || 0;
  const roca = 1 - ease(tramo(q, .3, .62)), forma = ease(tramo(q, .45, .72)), malla = Math.sin(Math.PI * tramo(q, .2, .62)) * .7, pul = ease(tramo(q, .62, .9));
  FORJA.mesh.morphTargetInfluences[0] = roca; FORJA.mesh.morphTargetInfluences[1] = forma; FORJA.wire.material.opacity = malla;
  FORJA.mat.color.copy(Ctmp.copy(C0).lerp(C1, pul)); FORJA.mat.roughness = .75 - .72 * pul; FORJA.mat.metalness = .5 + .5 * pul; FORJA.mat.clearcoat = .6 * pul;
  const s = Math.min(r.width, r.height) * .36 * wpp * (1 + Math.sin(Math.PI * tramo(q, .45, .7)) * .06);
  FORJA.grp.position.copy(aMundo(r.left + r.width / 2, r.top + r.height / 2)); FORJA.grp.scale.setScalar(s);
  FORJA.ry += (q * Math.PI * 5 + T * .25 - FORJA.ry) * .1; FORJA.mesh.rotation.set(.42 + Math.sin(T * .4) * .06, FORJA.ry, .12); FORJA.wire.rotation.copy(FORJA.mesh.rotation);
  // virutas
  const k = tramo(q, .48, .78);
  FORJA.dirs.forEach((d, j) => { const life = Math.max(0, k * 1.6 - (j / FORJA.dirs.length) * .6); const vis2 = life > 0 && life < 1; const dist = 1.05 + life * d.v; V.copy(d.d).multiplyScalar(dist); V.y -= life * life * 1.2;
    S3.setScalar(vis2 ? d.s * (1 - life * .6) : 0); Q.setFromEuler(new THREE.Euler(d.r.x + life * 6, d.r.y + life * 4, d.r.z)); M4.compose(V, Q, S3); FORJA.vir.setMatrixAt(j, M4); });
  FORJA.vir.instanceMatrix.needsUpdate = true;
  FORJA.gt.visible = pul > .6; moverGotas(FORJA.gt, T, v); FORJA.gt.scale.setScalar(.85 + pul * .3);
  ponSombra(FORJA.sm, FORJA.grp, s, true);
}

// ---------- Bucle ----------
let T = 0, last = performance.now(), ly = scrollY, vel = 0, lento = 0, rapido = 0;
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
const tmpV = new THREE.Vector3(); let grupo = '', anclaY = 0, habia = true;
// Modo tranquilo: si el equipo no puede con el 3D (varios fotogramas seguidos de más de 120 ms), el cromo se queda quieto y solo se repinta al bajar o tocar
let quieto = false, pesado = 0, restan = 0, pedido = false, asentado = false;
const pide = n => { if (!quieto) return; restan = Math.max(restan, n); if (!pedido) { pedido = true; requestAnimationFrame(frame); } };
function calma() { quieto = true; DPR = Math.min(1, DPRMAX); R.setPixelRatio(DPR); tam(); restan = 2;
  let t = 0; const mueve = () => { pide(1); clearTimeout(t); t = setTimeout(() => pide(2), 250); };
  ['scroll', 'resize', 'pointermove', 'pointerdown', 'pointerup'].forEach(e => addEventListener(e, mueve, { passive: true })); addEventListener('carga-fuera', () => pide(2)); }
function aMundo(x, y) { return tmpV.set((x - W / 2) * wpp, -(y - OY - CH / 2) * wpp, 0); }
function frame(now) {
  const raw = (now - last) / 1000, dt = Math.min(.05, raw); last = now; T += reduce ? 0 : dt;
  if (!quieto) { pesado = raw > .12 ? pesado + 1 : 0; if (pesado >= 5) calma(); }
  if (raw > .024) { lento++; rapido = 0; } else if (raw < .0175) { rapido++; lento = 0; }
  if (medir) tam();
  if (quieto) lento = rapido = 0;
  if (lento > 20 && DPR > DPRMIN) { DPR = Math.max(DPRMIN, DPR - .25); R.setPixelRatio(DPR); tam(); lento = 0; } else if (!TACTIL && rapido > 300 && DPR < DPRMAX) { DPR += .25; R.setPixelRatio(DPR); tam(); rapido = 0; }
  const y = scrollY; colocaLienzo(y); vel += ((y - ly) / Math.max(dt, .001) - vel) * .12; ly = y; const v = THREE.MathUtils.clamp(vel * .00012, -.3, .3);
  const hr = rectDe('.hero'), mr = rectDe('.mf'), F = window.FORJA || { i: 0, q: 0 };
  let wH = presencia($('.hero')), wO = presencia($('.mf')), wV = presencia($('#servicios'));
  const mo = rectDe('[data-ancla="monton"]'), wM0 = mo ? THREE.MathUtils.clamp((H * .95 - mo.top) / (H * .35), 0, 1) : 0; let wM = wM0;
  // En móvil cada grupo de piezas pertenece a su sección y entra y sale con ella: nada cruza por encima de los textos
  let salto = false, anclaDy = 0;
  if (TACTIL) { const sr = rectDe('.sv-pin'), g = hr && hr.bottom > -40 ? 'h' : sr && sr.top < H + PAD && sr.bottom > -PAD ? 'v' : wM0 > 0 ? 'm' : ''; wH = +(g === 'h'); wO = 0; wV = +(g === 'v'); wM = +(g === 'm'); salto = g !== grupo; grupo = g; if (sr) { anclaDy = sr.top - anclaY; anclaY = sr.top; } }
  if (PIEZAS.length && hr) { fisica(dt, hr); if (quieto && !asentado && window.__entrada) { asentado = true; PIEZAS.forEach(p => p.ini = false); fisica(0, hr); } }
  if (PIEZAS.length && mo) { if (wM > 0) monton(dt, mo); else PIEZAS.forEach(p => p.mini = false); }
  const cRect = rectDe('[data-ancla="centro"]');
  PIEZAS.forEach((p, i) => {
    const tot = wH + wO + wV + wM; p.w = { vitrina: wV / Math.max(tot, 1e-4), monton: wM / Math.max(tot, 1e-4) };
    if (tot < .001) { p.grp.visible = false; p.sm.visible = false; return; }
    p.grp.visible = true;
    // portada
    let x = 0, yy = 0, s = 0;
    if (wH > 0 && !p.ini && wO + wV + wM < .01) { p.grp.visible = false; p.sm.visible = false; return; }
    if (wH > 0) { x += (hr.left + p.x) * wH; yy += (hr.top + p.y) * wH; s += p.r * wH; }
    // órbita alrededor del manifiesto
    if (wO > 0 && mr) { const a = i / 5 * Math.PI * 2 + T * .18 + y * .0012; const cx = mr.left + mr.width * .5, cy = Math.min(Math.max(mr.top + mr.height * .55, H * .2), H * .8);
      x += (cx + Math.cos(a) * Math.min(W * .42, 620)) * wO; yy += (cy + Math.sin(a) * Math.min(H * .3, 260)) * wO; s += Math.min(W, H) * .055 * (1 + Math.sin(a) * .25) * wO; }
    // vitrina
    if (wV > 0 && cRect) { let r;
      if (i === F.i) r = cRect; else r = rectDe(`[data-ancla="estante${i}"]`) || cRect;
      const big = i === F.i; x += (r.left + r.width / 2) * wV; yy += (r.top + r.height / 2) * wV; s += Math.min(r.width, r.height) * (big ? .5 : .46) * wV; }
    if (wM > 0) { x += (mo.left + p.mx) * wM; yy += (mo.top + p.my) * wM; s += p.mr * wM; }
    x /= tot; yy /= tot; s /= tot; const k = Math.min(1, tot);
    // suavizado propio de cada pieza (para que los cambios de sitio se sientan físicos)
    if (TACTIL) { if (salto || wV < 1) { p.sx = x; p.sy = yy; p.ss = s; } else p.sy += anclaDy; }
    const rig = quieto ? 1e3 : (wH > .9 || p.w.monton > .9) ? 30 : 7; p.sx = p.sx === undefined ? x : p.sx + (x - p.sx) * Math.min(1, dt * rig); p.sy = p.sy === undefined ? yy : p.sy + (yy - p.sy) * Math.min(1, dt * rig);
    p.ss = p.ss === undefined ? s : p.ss + (s * k - p.ss) * Math.min(1, quieto ? 1 : dt * 6);
    p.grp.position.copy(aMundo(p.sx, p.sy)); p.grp.scale.setScalar(Math.max(.0001, p.ss * wpp));
    // rotación
    if (arrastre && arrastre.p === p && arrastre.modo === 'giro') { p.giro += ptr.vx * .012; ptr.vx *= .5; }
    p.giro += p.giroV * dt * 60; p.giroV *= Math.pow(.05, dt);
    p.rot.x += (p.ang.x + .05) * dt + v * .02; p.rot.y += (p.ang.y + .12) * dt; p.rot.z += p.ang.z * dt; p.ang.multiplyScalar(Math.pow(.4, dt));
    const vit = wV / Math.max(tot, 1e-4);
    const ex = THREE.MathUtils.lerp(p.rot.x, [-.2, -.42, 1.15, .12, -.25][i] + (ptr.sy - .5) * .4, vit), ey = THREE.MathUtils.lerp(p.rot.y, p.giro + T * (i === F.i ? .35 : .2) + (ptr.sx - .5) * .5, vit), ez = THREE.MathUtils.lerp(p.rot.z, 0, vit);
    p.mesh.rotation.set(ex, ey, ez);
    p.gt.visible = vit < .5 || i === F.i; moverGotas(p.gt, T + i, v);
    ponSombra(p.sm, p.grp, p.grp.scale.x, vit < .5 || i === F.i);
  });
  pintaForja(dt, v);
  // huecos fijos
  HUECOS.forEach(s => {
    const r = s.el.getBoundingClientRect(); const vis = r.bottom > -r.height * .3 - PAD && r.top < H + r.height * .3 + PAD && r.width > 0; s.grp.visible = vis; s.sm.visible = false; if (!vis) return;
    s.grp.position.copy(aMundo(r.left + r.width / 2, r.top + r.height / 2)); s.grp.scale.setScalar(Math.min(r.width, r.height) * .46 * wpp);
    const rel = (r.top + r.height / 2 - H / 2) / H; let tx, ty;
    if (s.modo === 'vitrina') { s.gy = (s.gy || 0) + (s.dv || 0); s.gx = THREE.MathUtils.clamp((s.gx || 0) + (s.dx || 0), -.9, .9); s.dv = (s.dv || 0) * Math.pow(.06, dt); s.dx = (s.dx || 0) * Math.pow(.06, dt); s.gx *= Math.pow(.5, dt);
      const ty = s.gy + T * .3 + (ptr.sx - .5) * .4 + y * .0012, tx = (s.base || 0) + s.gx + Math.sin(T * .5) * .08 + (ptr.sy - .5) * .3 + v * .5;
      s.rx += (tx - s.rx) * .1; s.ry += (ty - s.ry) * .1; s.mesh.rotation.set(s.rx, s.ry, Math.sin(T * .3) * .05); s.mesh.position.y = Math.sin(T * .8) * .03;
      moverGotas(s.gt, T + s.i, v); ponSombra(s.sm, s.grp, s.grp.scale.x, true); return; }
    if (s.modo === 'rueda') { s.rr = (s.rr || 0) + dt * (1.2 + Math.min(6, Math.abs(vel) * .004)) * (vel < -20 ? -1 : 1); s.mesh.rotation.set(.35 + Math.sin(T * .7 + s.i) * .25, .5 + Math.sin(T * .5) * .4, s.rr); moverGotas(s.gt, T + s.i, v); ponSombra(s.sm, s.grp, s.grp.scale.x, false); return; }
    if (s.modo === 'gira') { tx = 1.05 + Math.sin(T * .4) * .12 + (ptr.sy - .5) * .35 + v; ty = T * .22 + y * .0026 + (ptr.sx - .5) * .5; }
    else { const k = s.model === 'lambda' ? .55 : 1; tx = .12 + Math.sin(T * .5) * .14 + (ptr.sy - .5) * .3 + v * .6 + rel * .3; ty = (.35 + Math.sin(T * .35 + s.i) * .4 - rel * 1.1) * k + (ptr.sx - .5) * .5; }
    s.rx += (tx - s.rx) * .08; s.ry += (ty - s.ry) * .08; s.mesh.rotation.set(s.rx, s.ry, Math.sin(T * .27) * .06);
    moverGotas(s.gt, T + s.i, v); ponSombra(s.sm, s.grp, s.grp.scale.x, true);
  });
  // si no hay ninguna pieza a la vista no se pinta (ahorra batería)
  const hay = scene.children.some(o => o.visible && (o.isGroup || o.isMesh)); if (hay || habia) R.render(scene, cam); habia = hay;
  if (!quieto) return requestAnimationFrame(frame);
  pedido = false; if (--restan > 0) pide(restan);
}
crear().catch(e => console.error('Avylon forja', e)).finally(() => requestAnimationFrame(frame));
