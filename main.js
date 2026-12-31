const EN = document.documentElement.lang === 'en';
const t = (es, en) => (EN ? en : es);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAIZ = document.currentScript.src.replace(/main\.js.*$/, '');
const USD = (n) => 'US$ ' + n;

/* Entradas: una vez, al llegar a cada parte */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
  e.target.classList.add('ya'); io.unobserve(e.target);
}), { rootMargin: '0px 0px -7% 0px' });
$$('[data-sube]').forEach((el) => io.observe(el));
window.listo = true;

/* ---------- La polvera ----------
   Polvo de sombra prensado con el nombre en relieve (WebGL). El dedo barre el pigmento y debajo aparece un maquillaje
   real de Paloma. Solo dibuja cuando algo cambia, así no gasta batería. Sin tarjeta gráfica queda la misma imagen en foto. */
// f: dónde se centra la foto (0 a 1) y a: qué parte del ancho de la foto se ve en el celular / en el computador
const TONOS = {
  lila: { rgb: [0.62, 0.50, 0.77], foto: 'trabajo-smokey-lila', f: [0.52, 0.55], a: [0.46, 0.62] },
  oro: { rgb: [0.80, 0.56, 0.17], foto: 'trabajo-glitter-dorado', f: [0.70, 0.37], a: [0.60, 0.78] },
  rojo: { rgb: [0.62, 0.07, 0.16], foto: 'trabajo-rojo-clasico', f: [0.545, 0.375], a: [0.50, 0.66] },
  bronce: { rgb: [0.62, 0.33, 0.17], foto: 'trabajo-bronce', f: [0.505, 0.455], a: [0.52, 0.70] },
};
const caja = $('.polvera'), pista = $('.pista'), quieta = $('.polvera img');
let tono = 'lila', polvo = null;
const orden = () => (caja.clientWidth > caja.clientHeight * 0.95 && innerWidth > 900 ? 'd' : 'm');
function ponerTono(k) {
  if (k === tono) { if (polvo) polvo.barrer(); return; }
  tono = k;
  document.documentElement.dataset.tono = k;
  $$('.tonos button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === k)));
  $('#tono-dice').textContent = $(`.tonos [data-t="${k}"]`).getAttribute('aria-label');
  if (polvo) polvo.cambiar(k);
  else { const s = $('.polvera source'); s.srcset = `${RAIZ}img/polvo-${k}-m.webp`; quieta.src = `${RAIZ}img/polvo-${k}-d.webp`; }
}
$$('.tonos button').forEach((b) => b.addEventListener('click', () => ponerTono(b.dataset.t)));

const VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS = `precision highp float;varying vec2 v;uniform sampler2D N,K,F;uniform vec3 C;uniform vec2 R,L;uniform vec4 Q;uniform float D,B;
float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float mota(vec2 p,float s,float d){vec2 c=floor(p/s),f=fract(p/s)-.5;vec2 o=(vec2(h(c+3.),h(c+9.))-.5)*.5;float r=.16+.22*h(c+17.);return step(d,h(c+31.))*smoothstep(r,r*.45,length(f-o));}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float g(vec2 p){return n(p*1.05)*.5+n(p*.47+7.)*.42+n(p*.11+3.)*.16+n(vec2(p.x*.012,p.y*.5))*.12;}
float letra(vec2 u){return texture2D(N,u).r;}
float barrido(vec2 u){vec2 p=u*R/D;return smoothstep(.36,.62,texture2D(K,u).r+(n(p*.42)-.5)*.34+(n(p*.09)-.5)*.3);}
float alto(vec2 u){vec2 p=u*R/D;return letra(u)*11.+g(p)*.62-barrido(u)*2.6;}
void main(){vec2 e=D/R,p=v*R/D;float c=alto(v);vec3 no=normalize(vec3(c-alto(v+vec2(e.x,0)),c-alto(v+vec2(0,e.y)),1.15));
vec3 l=normalize(vec3(L-v*vec2(R.x/R.y,1.),.42));l.z=max(l.z,.3);float di=max(dot(no,normalize(l)),0.);
float b=barrido(v),k=texture2D(K,v).r;
vec3 po=mix(C,vec3(dot(C,vec3(.33))),.1)*(.36+.98*di);po*=1.+.2*letra(v);
vec2 ce=floor(p/2.6);vec3 sn=normalize(vec3(h(ce+2.)-.5,h(ce+5.)-.5,.45));po+=mota(p,2.6,.9)*pow(max(dot(sn,normalize(l)),0.),7.)*mix(vec3(1.),C*1.6+.35,.4)*B;
vec3 fo=texture2D(F,Q.xy+v*Q.zw).rgb;
float so=barrido(v-normalize(l.xy+1e-4)*-e*7.);fo*=mix(.62,1.,so);
float pe=(1.-smoothstep(.62,1.02,k));fo=mix(fo,fo*(C*.9+.35),pe*.55);
float mi=max(mota(p,3.4,1.-.3*pe),mota(p+50.,2.1,1.-.2*pe))*step(.2,pe);fo=mix(fo,C*(.7+.5*h(floor(p/3.4))),mi*.9);
gl_FragColor=vec4(mix(po,fo,b),1.);}`;

function crearPolvo() {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  const prueba = /[?&]polvo\b/.test(location.search);
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: prueba });
  if (!gl) return null;
  const inf = gl.getExtension('WEBGL_debug_renderer_info');
  if (!prueba && inf && /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(inf.UNMASKED_RENDERER_WEBGL))) return null;
  const sh = (y, s) => { const o = gl.createShader(y); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const la = gl.getAttribLocation(pr, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['N', 'K', 'F', 'C', 'R', 'L', 'Q', 'D', 'B'].forEach((x) => { U[x] = gl.getUniformLocation(pr, x); });
  const tex = ['N', 'K', 'F'].map((x, i) => {
    const o = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, o);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach((w) => gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE));
    [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER].forEach((w) => gl.texParameteri(gl.TEXTURE_2D, w, gl.LINEAR));
    gl.uniform1i(U[x], i); return o;
  });
  const subir = (i, src) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src); };
  const nombre = document.createElement('canvas'), nc = nombre.getContext('2d');
  const mano = document.createElement('canvas'), mc = mano.getContext('2d', { willReadFrequently: false });
  // Pincel: cerdas sueltas, más densas al centro
  const cerdas = Array.from({ length: 150 }, () => { const a = Math.random() * 6.283, r = Math.sqrt(Math.random()); return [Math.cos(a) * r, Math.sin(a) * r, 0.035 + Math.random() * 0.075, 0.1 + Math.random() * 0.3 * (1.15 - r)]; });
  let W = 0, H = 0, dpr = 1, foto = null, pide = 0, luz = [0.2, 0.1], cual = tono;
  const pincel = () => Math.min(W, H) * 0.17;
  function trazo(x0, y0, x1, y1, r) {
    const d = Math.hypot(x1 - x0, y1 - y0), pasos = Math.max(1, Math.ceil(d / (r * 0.09)));
    mc.fillStyle = '#fff';
    for (let i = 1; i <= pasos; i++) {
      const x = x0 + (x1 - x0) * i / pasos, y = y0 + (y1 - y0) * i / pasos;
      for (let j = i % 2; j < cerdas.length; j += 2) { const c = cerdas[j]; mc.globalAlpha = c[3]; mc.beginPath(); mc.arc((x + c[0] * r) * 0.5, (y + c[1] * r) * 0.5, c[2] * r * 0.5, 0, 6.283); mc.fill(); }
    }
    mc.globalAlpha = 1;
  }
  // Barrida del comienzo: dos pasadas sobre el maquillaje, sin tapar el nombre
  const RUTA = [[-0.12, 0.42], [0.3, 0.3], [0.72, 0.2], [1.08, 0.13], [1.06, 0.31], [0.7, 0.37], [0.34, 0.44], [0.02, 0.45], [0.28, 0.15], [0.62, 0.08]];
  const punto = (q) => { const i = Math.min(RUTA.length - 2, Math.floor(q)), f = q - i, a = RUTA[Math.max(0, i - 1)], b = RUTA[i], c = RUTA[i + 1], d = RUTA[Math.min(RUTA.length - 1, i + 2)];
    const k = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f); return [k(0) * W, k(1) * H * 0.94]; };
  let anim = 0;
  function barrer(ya) {
    cancelAnimationFrame(anim);
    mc.globalCompositeOperation = 'source-over'; mc.fillStyle = '#000'; mc.fillRect(0, 0, mano.width, mano.height);
    const n = RUTA.length - 1, r = pincel() * 1.12; let q = 0, ini = 0;
    const paso = (hasta) => { while (q < hasta) { const s = Math.min(hasta, q + 0.05), a = punto(q), b = punto(s); trazo(a[0], a[1], b[0], b[1], r); q = s; } };
    if (ya || quieto) { paso(n); dibujar(true); return; }
    dibujar(true);
    const f = (ahora) => { ini = ini || ahora; const e = Math.min(1, (ahora - ini) / 1500), s = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; paso(s * n); luz = [0.2 + s * (W / H) * 0.55, 0.05 + s * 0.12]; dibujar(true); if (e < 1) anim = requestAnimationFrame(f); };
    anim = requestAnimationFrame(f);
  }
  function encuadre() {
    const c = TONOS[cual], iw = foto.naturalWidth, ih = foto.naturalHeight; let w = c.a[W / H > 0.95 ? 1 : 0] * iw, al = w * H / W;
    const k = Math.min(1, iw / w, ih / al); w *= k; al *= k;
    const x = Math.min(iw - w, Math.max(0, c.f[0] * iw - w / 2)), y = Math.min(ih - al, Math.max(0, c.f[1] * ih - al * 0.36));
    gl.uniform4f(U.Q, x / iw, y / ih, w / iw, al / ih);
  }
  let manoNueva = true;
  function dibujar(m) {
    if (m) manoNueva = true;
    if (pide) return;
    pide = requestAnimationFrame(() => { pide = 0; if (!foto) return; if (manoNueva) { subir(1, mano); manoNueva = false; } gl.uniform2f(U.L, luz[0], luz[1]); gl.drawArrays(gl.TRIANGLES, 0, 3); });
  }
  function medir() {
    const w = caja.clientWidth, a = caja.clientHeight; if (!w || (w === W && a === H)) return false;
    W = w; H = a; dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = nombre.width = Math.round(W * dpr); cv.height = nombre.height = Math.round(H * dpr); mano.width = Math.round(W / 2); mano.height = Math.round(H / 2);
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.D, dpr);
    nc.fillStyle = '#000'; nc.fillRect(0, 0, nombre.width, nombre.height); nc.fillStyle = '#fff'; nc.textAlign = 'center'; nc.textBaseline = 'alphabetic';
    nc.font = '700 100px Rufina'; const s = Math.min(nombre.width * 0.86 / nc.measureText('Paloma').width, nombre.height * 0.36 / 100);
    nc.font = `700 ${100 * s}px Rufina`; const x = nombre.width / 2, y = nombre.height - (innerWidth > 900 ? 126 : 104) * dpr;
    // Relieve redondeado: la suma de tres sombras difusas de la palabra (ctx.filter no existe en Safari)
    nc.globalCompositeOperation = 'lighter'; nc.shadowOffsetX = nombre.width * 2;
    [[2.2, 0.4], [5, 0.33], [10, 0.27]].forEach(([b, a]) => { nc.shadowBlur = b * dpr; nc.shadowColor = `rgba(255,255,255,${a})`; nc.fillText('Paloma', x - nombre.width * 2, y); });
    nc.globalCompositeOperation = 'source-over'; nc.shadowColor = 'transparent'; nc.shadowOffsetX = nc.shadowBlur = 0;
    subir(0, nombre); return true;
  }
  const cargar = (k) => new Promise((si) => { const i = new Image(); i.onload = () => si(i); i.src = `${RAIZ}img/${TONOS[k].foto}.webp`; });
  async function cambiar(k, ya) {
    const i = await cargar(k); if (k !== tono) return;
    cual = k; foto = i; subir(2, i); gl.uniform3fv(U.C, TONOS[k].rgb); gl.uniform1f(U.B, k === 'rojo' ? 0.5 : 0.85); encuadre(); barrer(ya);
  }
  // Dedo o ratón
  let antes = null;
  const donde = (e) => { const r = caja.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  caja.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; antes = donde(e); cancelAnimationFrame(anim); trazo(antes[0], antes[1], antes[0] + 1, antes[1], pincel()); dibujar(true); if (e.pointerType === 'mouse') caja.setPointerCapture(e.pointerId); });
  caja.addEventListener('pointermove', (e) => {
    const p = donde(e); luz = [p[0] / H, p[1] / H - 0.12];
    if (antes) { trazo(antes[0], antes[1], p[0], p[1], pincel()); antes = p; pista.classList.add('ya'); dibujar(true); } else dibujar();
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((x) => caja.addEventListener(x, () => { antes = null; }));
  new ResizeObserver(() => { if (foto && medir()) { encuadre(); barrer(true); } }).observe(caja);
  cv.addEventListener('webglcontextlost', () => { cv.remove(); polvo = null; });
  return { cambiar, barrer, async partir() { medir(); await cambiar(tono, prueba && /quieto/.test(location.search)); caja.insertBefore(cv, $('.tonos')); requestAnimationFrame(() => requestAnimationFrame(() => cv.classList.add('on'))); } };
}
addEventListener('load', () => (window.requestIdleCallback || ((f) => setTimeout(f, 300)))(async () => {
  try { await document.fonts.load('700 100px Rufina'); polvo = crearPolvo(); if (polvo) { await polvo.partir(); pista.hidden = false; setTimeout(() => pista.classList.add('ya'), 9000); } } catch (e) { polvo = null; }
}));

/* ---------- Antes y después ---------- */
const PARES = [
  ['natural-antes-800', 'natural-despues-800', t('Antes: rostro sin maquillaje', 'Before: bare face'), t('Después: piel pareja, ojos delineados y labios nude', 'After: even skin, lined eyes and nude lips'), t('Maquillaje de día: piel pareja, ojos delineados y labios nude.', 'Day makeup: even skin, lined eyes and nude lips.')],
  ['foto-2020-08c-antes', 'foto-2020-08c-despues', t('Antes: cabello negro largo con frizz', 'Before: long black hair with frizz'), t('Después: cabello negro largo, liso y brillante', 'After: long black hair, sleek and shiny'), t('Alisado en cabello negro largo: sin frizz y con brillo.', 'Straightening on long black hair: no frizz, all shine.')],
  ['foto-2020-08b-antes', 'foto-2020-08b-despues', t('Antes: cabello castaño ondulado y esponjoso', 'Before: frizzy wavy brown hair'), t('Después: cabello castaño oscuro liso hasta media espalda', 'After: sleek dark brown hair to mid-back'), t('De ondas esponjosas a liso, en cabello castaño.', 'From frizzy waves to sleek, on brown hair.')],
];
const cortina = $('.cortina'), tira = $('input', cortina);
tira.addEventListener('input', () => cortina.style.setProperty('--pos', tira.value + '%'));
$$('.elige button').forEach((b, i) => b.addEventListener('click', () => {
  const p = PARES[i], a = $('.antes', cortina), d = $('.despues', cortina);
  $$('.elige button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  a.src = `${RAIZ}img/${p[0]}.webp`; a.alt = p[2]; d.src = `${RAIZ}img/${p[1]}.webp`; d.alt = p[3]; $('.cambio .dice-par').textContent = p[4];
  tira.value = 50; cortina.style.setProperty('--pos', '50%');
}));

/* ---------- Reserva: lo elegido se convierte en un mensaje de WhatsApp ---------- */
const casillas = $$('.lista input'), sigue = $('.sigue'), hoja = $('.hoja');
const elegidos = () => casillas.filter((c) => c.checked);
const total = () => elegidos().reduce((s, c) => s + Number(c.value), 0);
function mensaje() {
  const e = elegidos(), v = (n) => hoja.elements[n].value.trim(), L = [t('Hola Paloma, quiero reservar:', "Hi Paloma, I'd like to book:")];
  e.forEach((c) => L.push(`• ${c.dataset.n} (${USD(c.value)})`));
  if (e.length > 1) L.push(`Total: ${USD(total())}`);
  const f = v('fecha') ? new Date(v('fecha') + 'T12:00').toLocaleDateString(EN ? 'en-US' : 'es-CL', { weekday: 'long', day: 'numeric', month: 'long' }) : '';
  L.push('', `${t('Nombre', 'Name')}: ${v('nombre')}`, `${t('Fecha', 'Date')}: ${f}`, `${t('Hora', 'Time')}: ${v('hora')}`, `${t('Lugar', 'Place')}: ${v('lugar')}`);
  return 'https://wa.me/15162425810?text=' + encodeURIComponent(L.join('\n'));
}
function pintar() {
  const e = elegidos(), n = e.length;
  $('ul', hoja).innerHTML = e.map((c) => `<li><span>${c.dataset.n}</span><b>${USD(c.value)}</b><button type="button" data-q="${c.id}">${t('Quitar', 'Remove')}<span class="sr"> ${c.dataset.n}</span></button></li>`).join('');
  $('.total', hoja).hidden = !n; $('.total b', hoja).textContent = USD(total()); $('.vacia', hoja).hidden = n > 0;
  $('span', sigue).textContent = n ? `${n} ${n === 1 ? t('servicio', 'service') : t('servicios', 'services')} · ${USD(total())}` : t('Elige tu servicio', 'Pick your service');
  $('.btn', sigue).setAttribute('href', n ? '#reservar' : '#servicios'); $('.btn', sigue).textContent = n ? t('Reservar', 'Book') : t('Ver precios', 'See prices');
  $('a.btn', hoja).href = mensaje();
}
casillas.forEach((c) => c.addEventListener('change', () => { pintar(); verBarra(); }));
hoja.addEventListener('input', () => { $('a.btn', hoja).href = mensaje(); });
hoja.addEventListener('submit', (e) => e.preventDefault());
hoja.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (!b) return; document.getElementById(b.dataset.q).checked = false; pintar(); ($('[data-q]', hoja) || hoja.elements.nombre).focus(); });
$$('[data-suma]').forEach((a) => a.addEventListener('click', () => { document.getElementById(a.dataset.suma).checked = true; pintar(); }));
{ const h = new Date(); h.setMinutes(h.getMinutes() - h.getTimezoneOffset()); hoja.elements.fecha.min = h.toISOString().slice(0, 10); }
pintar();

/* Barra de arriba y barra de reserva */
let cerca = false, bajo = false;
// Sin nada elegido solo sale en el celular y fuera de la lista de precios; con algo elegido, siempre
let enLista = false;
const verBarra = () => sigue.classList.toggle('on', bajo && !cerca && (elegidos().length > 0 || (innerWidth <= 900 && !enLista)));
new IntersectionObserver((x) => { enLista = x[x.length - 1].isIntersecting; verBarra(); }, { rootMargin: '-20% 0px -20% 0px' }).observe($('#servicios'));
new IntersectionObserver((x) => { cerca = x[x.length - 1].isIntersecting; verBarra(); }, { rootMargin: '0px 0px -15% 0px' }).observe($('#reservar'));
new IntersectionObserver((x) => { bajo = !x[x.length - 1].isIntersecting; $('.barra').classList.toggle('fija', bajo); verBarra(); }, { rootMargin: '-70px 0px 0px 0px' }).observe($('.portada'));
