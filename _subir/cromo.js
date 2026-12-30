// Cromo líquido: letras y números que se funden unos en otros (WebGL2, sin librerías)
window.Cromo = (() => {
  const W = 512, H = 256, UW = 4, UH = 2; // la textura cubre 4 x 2 unidades
  const VS = '#version 300 es\nin vec2 a;out vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}';
  const FS = `#version 300 es
precision highp float;in vec2 v;out vec4 o;
uniform sampler2D A,B,E;uniform float cal;uniform vec2 asp;uniform vec4 G[8];uniform float m,ver,fun,T;uniform mat3 R;uniform float pix;
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k*(1./6.);}
float mapa(vec3 p){
  vec2 q=clamp(p.xy,vec2(-1.97,-.97),vec2(1.97,.97));vec2 u=vec2(q.x/4.+.5,.5-q.y/2.);
  float t=mix(texture(A,u).r,texture(B,u).r,m)+length(p.xy-q)+(1.-ver)*1.3;
  t+=fun*.035*(sin(p.x*7.+T*3.)+sin(p.y*8.-T*2.6));
  float r=.118,d=length(vec2(max(t+r,0.),p.z))-r;
  for(int i=0;i<8;i++){if(G[i].w>0.001)d=smin(d,length(p-G[i].xyz)-G[i].w,.26+fun*.2);}
  return d;}
vec3 nor(vec3 p){vec2 e=vec2(.009,-.009);return normalize(e.xyy*mapa(p+e.xyy)+e.yyx*mapa(p+e.yyx)+e.yxy*mapa(p+e.yxy)+e.xxx*mapa(p+e.xxx));}
// Mismo estudio de luz que las piezas de la web (forja.js)
float estudio(vec3 d,float lod){return textureLod(E,vec2(atan(d.z,d.x)*.15915494+.5,.5-asin(clamp(d.y,-1.,1.))*.31830989),lod).r;}
// Mismo revelado: AgX (versión en gris) y sRGB
float agx(float c){float x=clamp((log2(max(c,1e-6))+12.47393)/16.5,0.,1.),q=x*x,w=q*q;x=15.5*w*q-40.14*w*x+31.96*w-6.868*q*x+.4298*q+.1191*x-.00232;x=pow(max(x,0.),2.2);return x<.0031308?x*12.92:1.055*pow(x,.41666)-.055;}
void main(){
  vec3 ro=R*vec3(0.,0.,7.),rd=R*normalize(vec3(v*asp,-7.));
  float t=5.2,md=1e3;vec3 p;bool ok=false;
  for(int i=0;i<84;i++){p=ro+rd*t;float d=mapa(p);md=min(md,d);if(d<.0011){ok=true;break;}t+=d*.85;if(t>8.9)break;}
  float al=ok?1.:clamp(1.-md/(pix*1.25),0.,1.);
  // sombra suave sobre el fondo
  vec2 f=v*asp*1.09;float so=mapa(vec3(f.x-.05,f.y+.26,0.)),bo=smoothstep(1.,.72,max(abs(v.x),abs(v.y)));so=.20*pow(smoothstep(.55,-.12,so),1.8)*bo;
  if(al<=0.){o=vec4(0.,0.,0.,so);return;}
  mat3 I=transpose(R);vec3 n=nor(p),r=reflect(rd,n),e=I*r;
  float lod=clamp(log2(length(fwidth(e))*163.+.001),0.,5.);if(!ok)lod=3.;
  float c=estudio(e,lod);
  if(cal>.5){float s=.05;bool h=false;vec3 q;for(int i=0;i<18;i++){q=p+n*.012+r*s;float d=mapa(q);if(d<.004){h=true;break;}s+=max(d,.012);if(s>2.2)break;}
    if(h){vec3 n2=nor(q);c=mix(c,estudio(I*reflect(r,n2),2.)*.9,smoothstep(.12,.42,dot(n,-rd)));}}
  else c*=mix(.4,1.,clamp(mapa(p+n*.16)/.16,0.,1.));
  float fr=pow(1.-clamp(dot(n,-rd),0.,1.),5.);c=c*mix(.93,1.,fr);
  c=clamp(agx(c),0.,1.);
  o=vec4(vec3(c*al),al+so*(1.-al));}`;

  // Estudio de luz: copia exacta del de forja.js, con niveles borrosos para que no parpadee
  let LUZ = null;
  function luces() {
    if (LUZ) return LUZ; let w = 1024, h = 512, d = new Float32Array(w * h); const rad = Math.PI / 180;
    const L = [[0, 52, 80, 26, 7, 8], [-72, 8, 13, 85, 12, 4], [74, 4, 6, 85, 8, 2.5], [180, 18, 110, 22, 2.6, 10], [-28, 30, 4.5, 4.5, 60, 1.2], [36, -8, 3, 3, 45, 1], [120, 35, 30, 10, 4, 6], [-140, 10, 18, 50, 3, 6], [-22, 0, 16, 110, 0, 3], [18, 5, 5, 110, 0, 1.5], [0, 26, 150, 4.5, 0, 1.5], [95, -20, 40, 8, 1.6, 6]];
    for (let j = 0; j < h; j++) { const el = (.5 - (j + .5) / h) * 180, ce = Math.cos(el * rad); let c0; if (el > 2) { const t = Math.min(1, (el - 2) / 70); c0 = .32 + .68 * t * t * (3 - 2 * t); } else if (el > -3) c0 = .015; else { const t = Math.min(1, (-el - 3) / 40); c0 = .07 * (1 - t) + .01; }
      const F = L.filter(l => Math.abs(el - l[1]) < l[3] / 2 + l[5]);
      for (let i = 0; i < w; i++) { const az = ((i + .5) / w) * 360 - 180; let mu = 1, ad = 0; for (const [la, le, lw, lh, li, ls] of F) { let da = ((az - la + 540) % 360) - 180; da *= ce; const out = Math.max(Math.abs(da) - lw / 2, Math.abs(el - le) - lh / 2), k = 1 - Math.min(1, Math.max(0, (out + ls) / (2 * ls))); if (k <= 0) continue; if (li === 0) mu *= 1 - k * .985; else ad += li * k * (.85 + .15 * Math.cos(Math.min(1, Math.max(0, -out / Math.max(lw, lh) * 2)) * 1.57)); } d[j * w + i] = (c0 + ad) * mu; } }
    LUZ = [[w, h, d]]; while (w > 1 || h > 1) { const W2 = Math.max(1, w >> 1), H2 = Math.max(1, h >> 1), n = new Float32Array(W2 * H2); for (let y = 0; y < H2; y++) for (let x = 0; x < W2; x++) { const a = Math.min(h - 1, y * 2), b = Math.min(h - 1, y * 2 + 1), p = Math.min(w - 1, x * 2), q = Math.min(w - 1, x * 2 + 1); n[y * W2 + x] = (d[a * w + p] + d[a * w + q] + d[b * w + p] + d[b * w + q]) / 4; } w = W2; h = H2; d = n; LUZ.push([w, h, d]); }
    return LUZ;
  }
  // Campo de distancias de un texto
  const INF = 1e20;
  function edt1(f, d, v, z, n) { v[0] = 0; z[0] = -INF; z[1] = INF; let k = 0; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + f[r]; } }
  function edt(g) { const n = Math.max(W, H), f = new Float64Array(n), d = new Float64Array(n), v = new Int16Array(n), z = new Float64Array(n + 1); for (let x = 0; x < W; x++) { for (let y = 0; y < H; y++) f[y] = g[y * W + x]; edt1(f, d, v, z, H); for (let y = 0; y < H; y++) g[y * W + x] = d[y]; } for (let y = 0; y < H; y++) { for (let x = 0; x < W; x++) f[x] = g[y * W + x]; edt1(f, d, v, z, W); for (let x = 0; x < W; x++) g[y * W + x] = Math.sqrt(d[x]); } return g; }
  const cache = new Map();
  function campo(txt) {
    if (cache.has(txt)) return cache.get(txt);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true });
    let s = 236; x.font = `700 ${s}px Outfit, system-ui, sans-serif`; if ('letterSpacing' in x) x.letterSpacing = '-6px'; const w = x.measureText(txt).width; if (w > 420) { s *= 420 / w; x.font = `700 ${s}px Outfit, system-ui, sans-serif`; }
    const M = x.measureText(txt); x.textBaseline = 'alphabetic'; const cy = H / 2 + (x.measureText('0').actualBoundingBoxAscent) / 2; x.fillText(txt, W / 2 - (M.actualBoundingBoxRight - M.actualBoundingBoxLeft) / 2, cy);
    const p = x.getImageData(0, 0, W, H).data, ou = new Float64Array(W * H), inn = new Float64Array(W * H);
    for (let i = 0; i < W * H; i++) { const a = p[i * 4 + 3] / 255; ou[i] = a >= 1 ? 0 : a <= 0 ? INF : Math.max(0, .5 - a) ** 2; inn[i] = a >= 1 ? INF : a <= 0 ? 0 : Math.max(0, a - .5) ** 2; }
    edt(ou); edt(inn); const o = new Float32Array(W * H), e = UW / W; for (let i = 0; i < W * H; i++) o[i] = (ou[i] - inn[i]) * e;
    // suaviza un poco para que el pulido no marque aristas
    const t = new Float32Array(W * H); for (let k = 0; k < 3; k++) { for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { let q = 0; for (let j = -2; j <= 2; j++) q += o[y * W + Math.min(W - 1, Math.max(0, X + j))]; t[y * W + X] = q / 5; } for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) { let q = 0; for (let j = -2; j <= 2; j++) q += t[Math.min(H - 1, Math.max(0, y + j)) * W + X]; o[y * W + X] = q / 5; } }
    if (cache.size > 40) cache.clear(); cache.set(txt, o); return o;
  }

  return function (cv) {
    const gl = cv.getContext('webgl2', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'high-performance' }); if (!gl) return null;
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    let P; try { P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(P)); } catch (e) { console.warn('Cromo', e); return null; }
    gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const la = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(P, n), u = { asp: U('asp'), G: U('G[0]'), m: U('m'), ver: U('ver'), fun: U('fun'), T: U('T'), R: U('R'), pix: U('pix'), cal: U('cal') };
    const tex = i => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
    tex(0); tex(1); gl.uniform1i(U('A'), 0); gl.uniform1i(U('B'), 1);
    { tex(2); gl.uniform1i(U('E'), 2); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); luces().forEach(([w, h, d], k) => gl.texImage2D(gl.TEXTURE_2D, k, gl.R16F, w, h, 0, gl.RED, gl.FLOAT, d)); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); }
    let cal = 1;
    const sube = (i, d) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R16F, W, H, 0, gl.RED, gl.FLOAT, d); };
    let actual = '', cola = null, m = 1, vm = 1.5, ver = 0, verO = 0, fun = 1, T = 0, modo = 'texto', px = 0, py = 0, rx = 0, ry = 0, gy = 0, vgy = 0, raf = 0, ult = 0, dpr = Math.max(1.5, Math.min(devicePixelRatio || 1, 2)), lento = 0;
    const QUIETO = matchMedia('(prefers-reduced-motion:reduce)').matches;
    sube(0, campo('0')); sube(1, campo('0'));
    const g = [...Array(8)].map((_, i) => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, a: i * 2.4, s: .06 + (i * 37 % 10) / 130 }));
    const gb = new Float32Array(32);
    const pon = (txt, v = 1.5) => { if (txt === actual && modo === 'texto') return; const antes = actual; actual = txt; modo = 'texto'; const nuevo = verO < .5; verO = 1; if (m < .6 && antes && !nuevo) { cola = [txt, v]; actual = antes; return; } sube(0, campo(antes || txt)); sube(1, campo(txt)); m = nuevo ? 1 : 0; vm = v; fun = Math.max(fun, .8); };
    const golpe = (dx = 1, dy = 0) => { g.forEach((q, i) => { if (i < 3) { q.x = 1.9 * dx + i * .12; q.y = dy * .8 + (i - 1) * .22; q.z = .2; q.vx = -5.5 * dx; q.vy = 0; q.r = .13 - i * .025; } else { const a = q.a + T; q.vx += Math.cos(a) * 2.2; q.vy += Math.sin(a) * 2.2; } }); fun = 1; vgy += .9 * dx; };
    const gotas = () => { modo = 'gotas'; verO = 0; actual = ''; cola = null; fun = 1; };
    function paso(t) {
      raf = requestAnimationFrame(paso); const dt = Math.min(.04, (t - ult) / 1000 || .016); ult = t;
      const b = cv.getBoundingClientRect(); if (b.bottom < -50 || b.top > innerHeight + 50 || !b.width) return;
      if (dt > .034) { if (++lento > 25) { lento = 0; if (cal) cal = 0; else if (dpr > .8) dpr *= .82; } } else lento = Math.max(0, lento - .5);
      const w = Math.round(b.width * dpr), h = Math.round(b.height * dpr); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      T += QUIETO ? 0 : dt; if (m < 1) { m = Math.min(1, m + dt * vm); fun = Math.max(fun, Math.sin(m * Math.PI) * .9); if (m > .6 && cola) { const c = cola; cola = null; m = 1; pon(...c); } }
      ver += (verO - ver) * (1 - Math.exp(-dt * (verO ? 5 : 7))); fun *= Math.exp(-dt * 2.6);
      const L = modo === 'gotas';
      g.forEach((q, i) => { let X, Y, Z, R0; if (L) { const a = q.a + T * (1.1 + i * .07), rr = .42 + .16 * Math.sin(T * .9 + i * 1.7); X = Math.cos(a) * rr * 1.25; Y = Math.sin(a * 1.13 + i) * rr; Z = Math.sin(a) * .4; R0 = i ? .13 + q.s : .3; }
        else { const a = q.a + T * (.22 + i * .025) * (i % 2 ? 1 : -1); X = Math.cos(a) * (1.02 + (i % 3) * .14); Y = Math.sin(a) * (.62 + (i % 2) * .1); Z = Math.sin(a * 1.7 + i) * .28; R0 = i < 6 ? q.s * .75 : 0; if (i === 0 && (px || py)) { X = Math.max(-1.6, Math.min(1.6, px * 1.3)); Y = Math.max(-.8, Math.min(.8, -py * .8)); Z = .34; R0 = .09; } }
        const k = L ? 26 : 15, am = L ? 5 : 5.4; q.vx += ((X - q.x) * k - q.vx * am) * dt; q.vy += ((Y - q.y) * k - q.vy * am) * dt; q.vz += ((Z - q.z) * k - q.vz * am) * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.r += (R0 - q.r) * (1 - Math.exp(-dt * 4)); gb.set([q.x, q.y, q.z, q.r], i * 4); });
      vgy += -gy * 22 * dt; vgy *= Math.exp(-dt * 4); gy += vgy * dt;
      rx += (py * .32 + (QUIETO ? 0 : Math.sin(T * .7) * .07) - rx) * (1 - Math.exp(-dt * 5)); ry += (px * .5 + (QUIETO ? 0 : Math.sin(T * .5) * .16) - ry) * (1 - Math.exp(-dt * 5));
      const a = -(ry + gy), e = -rx, ca = Math.cos(a), sa = Math.sin(a), ce = Math.cos(e), se = Math.sin(e);
      gl.uniformMatrix3fv(u.R, false, [ca, 0, -sa, sa * se, ce, ca * se, sa * ce, -se, ca * ce]);
      const ar = w / h, my = Math.max(1.02, 1.5 / ar); gl.uniform2f(u.asp, my * ar, my); gl.uniform1f(u.pix, 2 * my / h);
      gl.uniform4fv(u.G, gb); const s = m * m * (3 - 2 * m); gl.uniform1f(u.m, s); gl.uniform1f(u.ver, ver); gl.uniform1f(u.fun, fun); gl.uniform1f(u.T, T); gl.uniform1f(u.cal, window.__cal ?? cal); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); cv.dispatchEvent(new Event('cromo-roto')); });
    return { pon, golpe, gotas, gira: v => { vgy = Math.max(-16, Math.min(16, vgy + v)); }, mira: (x, y) => { px = x; py = y; }, anda: on => { cancelAnimationFrame(raf); if (on) { ult = performance.now(); raf = requestAnimationFrame(paso); } }, prepara: a => a.forEach(campo) };
  };
})();
