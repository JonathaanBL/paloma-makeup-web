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

/* ---------- El estuche ----------
   La escena vive en tresd.js y solo se carga con tarjeta gráfica (clase "vivo", puesta en el <head>).
   Sin ella queda la misma imagen en foto. f y lado: qué parte de cada foto se ve en el espejo; fin: hacia dónde se corre al entrar en él. */
const TONOS = {
  lila: { rgb: [0.62, 0.48, 0.79], noche: '#22102e', foto: 'trabajo-smokey-lila', f: [0.52, 0.56], lado: 0.46, n: t('Smokey lila', 'Lilac Smokey') },
  oro: { rgb: [0.79, 0.6, 0.25], noche: '#261708', foto: 'trabajo-glitter-dorado', f: [0.72, 0.36], lado: 0.56, fin: [0, 0.1], n: t('Glitter dorado', 'Gold Glitter') },
  rojo: { rgb: [0.68, 0.08, 0.17], noche: '#2a0710', foto: 'trabajo-rojo-clasico', f: [0.545, 0.4], lado: 0.5, fin: [-0.12, -0.27], n: t('Rojo clásico', 'Classic Red') },
  bronce: { rgb: [0.68, 0.37, 0.2], noche: '#28130a', foto: 'trabajo-bronce', f: [0.505, 0.455], lado: 0.52, n: t('Bronce cálido', 'Warm Bronze') },
};
const vivo = document.documentElement.classList.contains('vivo'), portada = $('.portada'), pista = $('.pista'), cierre = $('.cierre'), dice = $('.portada .dice'), mando = $('.mando');
let tono = 'lila', caso = null, barra3d = null;
cierre.firstElementChild.textContent = TONOS.lila.n;
function ponerTono(k) {
  if (k === tono) { if (caso) caso.barrer(); return; }
  tono = k;
  document.documentElement.dataset.tono = k;
  $('meta[name=theme-color]').content = TONOS[k].noche;
  $$('.tonos button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === k)));
  $('#tono-dice').textContent = $(`.tonos [data-t="${k}"]`).getAttribute('aria-label');
  cierre.firstElementChild.textContent = TONOS[k].n;
  $('.hueco img').src = `${RAIZ}img/estuche-${k}.webp`; if (caso) caso.tono(k);
  if (barra3d) barra3d.tono(TONOS[k].rgb, TONOS[k].noche);
}
$$('.tonos button').forEach((b) => b.addEventListener('click', () => ponerTono(b.dataset.t)));
const cargar = (n) => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = `${RAIZ}img/${n}.webp`; });
const rampa = (x, a, b) => Math.min(1, Math.max(0, (x - a) / (b - a || 1)));
if (vivo) {
  const src = document.currentScript.dataset.tresd, foto = /[?&]quieto\b/.test(location.search);
  const plano = () => { document.documentElement.classList.remove('vivo'); [dice, mando, cierre].forEach((e) => e.removeAttribute('style')); caso = null; };
  const alBajar = () => {
    const p = rampa(scrollY, 0, portada.offsetHeight - innerHeight); if (caso) caso.bajar(p);
    const a = 1 - rampa(p, 0.06, 0.32), c = rampa(p, 0.74, 0.9);
    [dice, mando].forEach((e) => { e.style.opacity = a; e.style.visibility = a ? 'visible' : 'hidden'; }); dice.style.transform = `translateY(${-(1 - a) * 60}px)`; cierre.style.opacity = c; portada.style.setProperty('--velo', rampa(p, 0.3, 0.8));
  };
  addEventListener('scroll', alBajar, { passive: true }); addEventListener('resize', alBajar); alBajar();
  (async () => {
    try {
      await new Promise((si) => requestAnimationFrame(() => setTimeout(si, 0)));
      const [m] = await Promise.all([import(new URL(src, location.href)), document.fonts.load('700 100px Rufina')]);
      const cv = document.createElement('canvas'); cv.className = 'escena'; cv.setAttribute('aria-hidden', 'true'); $('.vista').prepend(cv);
      cv.addEventListener('webglcontextlost', () => { cv.remove(); plano(); });
      caso = await m.estuche(cv, { hueco: $('.hueco'), cargar, tono, tonos: TONOS, quieto: foto, toca: () => pista.classList.add('ya') });
      cv.classList.add('on'); alBajar(); pista.hidden = false; setTimeout(() => pista.classList.add('ya'), 12000);
      // El labial: en el computador va en la boleta; en el celular asoma en la barra de abajo
      let tubo = null; const donde = () => { const casa = innerWidth > 900 ? $('.tubo') : $('.tubito'); if (tubo && tubo.parentNode !== casa) { casa.append(tubo); if (barra3d) barra3d.andar(); } return casa; };
      const nace = new IntersectionObserver((x) => { if (!x.some((e) => e.isIntersecting)) return; nace.disconnect(); tubo = $('.labial'); donde(); barra3d = m.labial(tubo, { rgb: TONOS[tono].rgb, noche: TONOS[tono].noche }); pintar(); addEventListener('resize', donde); }, { rootMargin: '900px 0px' });
      nace.observe($('#servicios'));
    } catch (e) { $('.escena')?.remove(); plano(); }
  })();
}

/* ---------- Galería: se desliza como cualquier lista y las fotos giran según su lugar ---------- */
{
  const riel = $('.riel'), obras = $$('.obra', riel); let raf = 0;
  const girar = () => { raf = 0; const m = riel.scrollLeft + riel.clientWidth / 2; obras.forEach((o) => { const d = (o.offsetLeft + o.offsetWidth / 2 - m) / o.offsetWidth, c = Math.max(-1.6, Math.min(1.6, d)); if (!quieto) o.style.transform = `perspective(1100px) translateX(${-c * 9}%) translateZ(${-Math.abs(c) * 130}px) rotateY(${-c * 32}deg)`; o.style.zIndex = 10 - Math.round(Math.abs(d) * 2); o.classList.toggle('centro', Math.abs(d) < 0.5); }); };
  const pide = () => { if (!raf) raf = requestAnimationFrame(girar); };
  riel.addEventListener('scroll', pide, { passive: true }); addEventListener('resize', pide);
  const actual = () => obras.findIndex((o) => o.classList.contains('centro'));
  const ir = (i) => { const o = obras[(i + obras.length) % obras.length]; riel.scrollTo({ left: o.offsetLeft + o.offsetWidth / 2 - riel.clientWidth / 2, behavior: quieto ? 'auto' : 'smooth' }); };
  $$('.flechas button').forEach((b) => b.addEventListener('click', () => ir(actual() + Number(b.dataset.v))));
  riel.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); ir(actual() + (e.key === 'ArrowRight' ? 1 : -1)); } });
  // Con ratón también se arrastra
  let x0 = null, s0 = 0; riel.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; x0 = e.clientX; s0 = riel.scrollLeft; riel.setPointerCapture(e.pointerId); riel.classList.add('lleva'); });
  riel.addEventListener('pointermove', (e) => { if (x0 !== null) riel.scrollLeft = s0 - (e.clientX - x0) * 1.3; });
  ['pointerup', 'pointercancel'].forEach((n) => riel.addEventListener(n, () => { if (x0 === null) return; x0 = null; ir(actual()); setTimeout(() => riel.classList.remove('lleva'), 450); }));
  obras.forEach((o, i) => o.addEventListener('click', () => { if (!o.classList.contains('centro')) ir(i); }));
  const m = obras[1]; riel.scrollLeft = innerWidth > 900 ? m.offsetLeft + m.offsetWidth / 2 - riel.clientWidth / 2 : 0; girar();
}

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
  const bol = $('.boleta'); $('ul', bol).innerHTML = n ? e.map((c) => `<li><span>${c.dataset.n}</span><b>${USD(c.value)}</b></li>`).join('') : `<li>${barra3d ? t('Marca un servicio y el labial sube.', 'Tick a service and the lipstick rises.') : t('Marca un servicio y se suma aquí.', 'Tick a service and it adds up here.')}</li>`; $('.total b', bol).textContent = USD(total()); if (barra3d) barra3d.cuantos(n); sigue.classList.toggle('con', n > 0);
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
const verBarra = () => sigue.classList.toggle('on', bajo && !cerca && (innerWidth <= 900 ? elegidos().length > 0 || !enLista : elegidos().length > 0 && !enLista));
new IntersectionObserver((x) => { enLista = x[x.length - 1].isIntersecting; verBarra(); }, { rootMargin: '-20% 0px -20% 0px' }).observe($('#servicios'));
new IntersectionObserver((x) => { cerca = x[x.length - 1].isIntersecting; verBarra(); }, { rootMargin: '0px 0px -15% 0px' }).observe($('#reservar'));
new IntersectionObserver((x) => { bajo = !x[x.length - 1].isIntersecting; $('.barra').classList.toggle('fija', bajo); verBarra(); }, { rootMargin: '-70px 0px 0px 0px' }).observe($('.portada'));
