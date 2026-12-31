// Estuche, brocha y labial en 3D. Se empaqueta en ../tresd.js (ver README).
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, InstancedMesh, Points, Color, Vector2, Vector3, Quaternion, Matrix4, Raycaster, Object3D,
  LatheGeometry, CircleGeometry, TorusGeometry, CylinderGeometry, PlaneGeometry, IcosahedronGeometry, SphereGeometry, BufferGeometry, BufferAttribute,
  MeshStandardMaterial, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, ShadowMaterial, CanvasTexture, Texture, DirectionalLight,
  PMREMGenerator, NeutralToneMapping, SRGBColorSpace, PCFShadowMap, LinearMipmapLinearFilter, BackSide, DoubleSide,
} from 'three';

const ORO = 0xe0a88c;
const sua = (x) => x * x * (3 - 2 * x), lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t;
const tornear = (p, n = 96) => new LatheGeometry(p.map(([x, y]) => new Vector2(x, y)), n);

function motor(cv, dprMax) {
  const r = new WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: /[?&]3d\b/.test(location.search) });
  r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 1.08; r.outputColorSpace = SRGBColorSpace;
  r.setPixelRatio(Math.min(devicePixelRatio || 1, dprMax));
  return r;
}
// Estudio de luz: paneles suaves que se reflejan en el metal y la laca
function estudio(r) {
  const e = new Scene(); e.background = new Color(0x120d14);
  const panel = (w, h, x, y, z, c, f) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(f), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); };
  panel(5, 3, -4, 5, 3, 0xfff4ec, 9); panel(1.2, 7, 6, 2, 1, 0xffd9c8, 7); panel(1, 6, -6.5, 1, -1, 0xe9dcff, 5); panel(9, 1.2, 0, 3, -7, 0xffffff, 3.2); panel(8, 8, 0, -6, 0, 0x4a2c38, 1); panel(7, 2.2, 1.5, 1.4, 8, 0xffe3d6, 2.6); panel(2.4, 2.4, -5, 2, 6, 0xffffff, 6);
  const g = new PMREMGenerator(r), t = g.fromScene(e, 0.035).texture; g.dispose(); return t;
}
const letrero = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; f(x); return c; };
// Relieve redondeado: la palabra más tres sombras difusas (ctx.filter no existe en Safari)
const relieve = (x, txt, cx, cy, W, k) => {
  x.save(); x.globalCompositeOperation = 'lighter'; x.shadowOffsetX = W * 2;
  [[2.2, 0.4], [5, 0.33], [10, 0.27]].forEach(([b, a]) => { x.shadowBlur = b * k; x.shadowColor = `rgba(255,255,255,${a})`; x.fillText(txt, cx - W * 2, cy); }); x.restore();
};

/* ================= Estuche ================= */
export async function estuche(cv, { hueco, cargar, tono: primero, tonos, toca = () => {}, quieto = false }) {
  const movil = innerWidth <= 900, r = motor(cv, movil ? 2 : 1.75), es = new Scene(), cam = new PerspectiveCamera(28, 1, 0.05, 40);
  r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
  es.environment = estudio(r); es.environmentIntensity = 0.85;
  const sol = new DirectionalLight(0xfff1e6, 2.5); sol.position.set(-2.6, 4.6, 2.4); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); sol.shadow.radius = 5; sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02;
  Object.assign(sol.shadow.camera, { left: -2.6, right: 2.6, top: 2.8, bottom: -2.2, near: 1, far: 11 }); es.add(sol);
  const suelo = new Mesh(new CircleGeometry(6, 48), new ShadowMaterial({ opacity: 0.5 })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; es.add(suelo);

  const todo = new Group(); todo.rotation.y = 0.2; es.add(todo);
  const oro = new MeshStandardMaterial({ color: ORO, metalness: 1, roughness: 0.2 });
  const laca = new MeshPhysicalMaterial({ color: 0x1a0d20, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.06 });
  const pon = (g, m, padre, sombra = true) => { const x = new Mesh(g, m); x.castShadow = x.receiveShadow = sombra; padre.add(x); return x; };

  // Base
  pon(tornear([[0, 0], [0.9, 0], [0.97, 0.015], [1.01, 0.05], [1.02, 0.1], [1.012, 0.145]]), laca, todo);
  pon(tornear([[1.012, 0.143], [1.018, 0.16], [1.0, 0.182], [0.97, 0.188], [0.9, 0.186], [0.878, 0.176], [0.868, 0.15], [0.866, 0.12]]), oro, todo);
  // Tapa con espejo
  const tapa = new Group(); tapa.position.set(0, 0.19, -0.985); todo.add(tapa);
  const hoja = new Group(); hoja.position.z = 0.985; tapa.add(hoja);
  pon(tornear([[0.866, 0.035], [0.872, 0.012], [0.9, 0.0], [0.975, 0.0], [1.005, 0.008], [1.018, 0.03], [1.012, 0.05]]), oro, hoja);
  const lacaTapa = laca.clone(); lacaTapa.bumpScale = 5;
  const gT = tornear([[1.012, 0.048], [1.012, 0.09], [0.99, 0.125], [0.93, 0.15], [0.7, 0.172], [0.35, 0.183], [0, 0.186]]);
  { const p = gT.attributes.position, uv = gT.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.04 + 0.5, 0.5 - p.getZ(i) / 2.04); }
  const marca = letrero(1024, 1024, (x) => { x.font = '700 250px Rufina'; relieve(x, 'Paloma', 512, 520, 1024, 1.1); }); lacaTapa.bumpMap = new CanvasTexture(marca);
  const dorado = new CanvasTexture(marca); lacaTapa.onBeforeCompile = (s) => { s.uniforms.G = { value: dorado }; s.uniforms.O = { value: new Color(ORO) };
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D G;uniform vec3 O;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nfloat gg=smoothstep(.35,.6,texture2D(G,vBumpMapUv).r);diffuseColor.rgb=mix(diffuseColor.rgb,O,gg);metalnessFactor=gg;roughnessFactor=mix(roughnessFactor,.25,gg);'); };
  pon(gT, lacaTapa, hoja);
  const bis = pon(new CylinderGeometry(0.045, 0.045, 0.5, 24), oro, todo); bis.rotation.z = Math.PI / 2; bis.position.set(0, 0.19, -1.02);

  // Polvo prensado
  const N = 512, mano = document.createElement('canvas'); mano.width = mano.height = N; const mc = mano.getContext('2d'); mc.fillStyle = '#000'; mc.fillRect(0, 0, N, N);
  const tMano = new CanvasTexture(mano); tMano.generateMipmaps = false; tMano.minFilter = 1006;
  const tNombre = new CanvasTexture(letrero(1024, 1024, (x) => { x.font = '700 250px Rufina'; relieve(x, 'Paloma', 512, 735, 1024, 1.6); }));
  tNombre.anisotropy = r.capabilities.getMaxAnisotropy();
  const U = { K: { value: tMano }, E: { value: tNombre }, C: { value: new Color() }, C2: { value: new Color() } };
  const RUIDO = `float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float n1(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float barr(vec2 u){return smoothstep(.34,.64,texture2D(K,u).r+(n1(u*230.)-.5)*.34+(n1(u*52.)-.5)*.3);}`;
  const polvoM = new MeshStandardMaterial({ roughness: 0.92 });
  polvoM.onBeforeCompile = (s) => { Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;varying vec3 vTx,vTy;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=uv;vTx=normalize(normalMatrix*vec3(1,0,0));vTy=normalize(normalMatrix*vec3(0,1,0));');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec2 vP;varying vec3 vTx,vTy;uniform sampler2D K,E;uniform vec3 C,C2;${RUIDO}
float alt(vec2 u){float b=barr(u);return texture2D(E,u).r*.03*(1.-b*.85)+(n1(u*420.)*.5+n1(u*190.)*.5)*.0022+n1(u*vec2(26.,240.))*.0014*b-b*.0075;}`)
      .replace('#include <map_fragment>', 'float bb=barr(vP);diffuseColor.rgb=mix(C,C2,bb*.55)*(.93+.14*n1(vP*300.));diffuseColor.rgb*=1.+.5*texture2D(E,vP).r*(1.-bb);')
      .replace('#include <normal_fragment_maps>', 'float e=.0022,a0=alt(vP);normal=normalize(normal-vTx*(alt(vP+vec2(e,0.))-a0)/e*.5-vTy*(alt(vP+vec2(0.,e))-a0)/e*.5);')
      .replace('#include <emissivemap_fragment>', 'vec2 ce=floor(vP*300.);vec2 fe=fract(vP*300.)-.5;float ch=step(.93,h1(ce+7.))*smoothstep(.36,.1,length(fe));vec3 ns=normalize(vec3(h1(ce+2.)-.5,h1(ce+5.)-.5,.42));totalEmissiveRadiance+=ch*pow(max(dot(ns,normalize(vec3(sin(vViewPosition.x*3.),.35,.8))),0.),14.)*(C*1.2+.5);'); };
  const polvo = pon(new CircleGeometry(0.867, 96), polvoM, todo); polvo.rotation.x = -Math.PI / 2; polvo.position.y = 0.158; polvo.castShadow = false;

  // Espejo: el maquillaje aparece donde pasó la brocha
  const espM = new ShaderMaterial({ uniforms: { ...U, F: { value: null }, Q: { value: [0, 0, 1, 1] }, V: { value: new Vector2() }, L: { value: 0 }, Z: { value: new Vector2() }, D: { value: new Color() } },
    vertexShader: 'varying vec2 vP;void main(){vP=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 vP;uniform sampler2D K,F;uniform vec4 Q;uniform vec2 V,Z;uniform float L;uniform vec3 C,D;${RUIDO}
void main(){vec2 u=vP;vec2 m=vec2(u.x,.42+u.y*.58);float b=max(max(barr(m),max(barr(m+vec2(.012,.045)),barr(m-vec2(.012,.045)))),L);vec2 w=u+Z*L;vec2 q=vec2(Q.x+w.x*Q.z,Q.y+(1.-w.y)*Q.w);vec3 f=texture2D(F,vec2(q.x,1.-q.y)).rgb;
vec3 n=texture2D(F,vec2(q.x,1.-q.y),6.).rgb;float g=dot(n,vec3(.33));vec3 os=mix(D*.55,D*1.5,g)+.05*smoothstep(1.,.2,u.y);
float bo=4.*b*(1.-b)*(1.-L);f=mix(f,f*(C*1.1+.4),bo*.5);
vec3 c=mix(os,f,b);float d=(u.x*.8+u.y)-V.x;c+=.09*(1.-L)*(smoothstep(.0,.03,d-.92)*smoothstep(.0,.03,1.12-d)+.6*smoothstep(.0,.02,d-1.17)*smoothstep(.0,.02,1.22-d));
float o=smoothstep(.5,.455,length(u-.5));c*=mix(1.,.45+.55*o,1.-L);gl_FragColor=vec4(c,1.);}` });
  const espejo = new Mesh(new CircleGeometry(0.87, 96), espM); espejo.rotation.x = Math.PI / 2; espejo.position.y = 0.03; hoja.add(espejo);

  // Brocha
  const brocha = new Group(), inc = new Group(); brocha.add(inc); todo.add(brocha);
  const NC = 760, cerda = new CylinderGeometry(0.0022, 0.0075, 1, 4, 4, true); cerda.translate(0, 0.5, 0);
  const cc = new BufferAttribute(new Float32Array(cerda.attributes.position.count * 3), 3); cerda.setAttribute('color', cc);
  const pelos = new InstancedMesh(cerda, new MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), NC); pelos.castShadow = true; inc.add(pelos);
  { const m = new Matrix4(), q = new Quaternion(), up = new Vector3(0, 1, 0); for (let i = 0; i < NC; i++) { const a = i * 2.39996, k = Math.sqrt((i + 0.5) / NC), j = () => (Math.random() - 0.5) * 0.02, A = new Vector3(Math.cos(a) * k * 0.13, 0.5, Math.sin(a) * k * 0.085), B = new Vector3(Math.cos(a) * k * 0.235 + j(), 0.015 + 0.2 * k ** 3 + Math.random() * 0.03, Math.sin(a) * k * 0.13 + j()), d = B.clone().sub(A), l = d.length(); q.setFromUnitVectors(up, d.normalize()); m.compose(A, q, new Vector3(1, l, 1)); pelos.setMatrixAt(i, m); } }
  const alma = pon(new SphereGeometry(1, 24, 16), new MeshStandardMaterial({ color: 0x3a2418, roughness: 1 }), inc); alma.scale.set(0.15, 0.25, 0.085); alma.position.y = 0.36;
  const fer = pon(tornear([[0.142, 0.47], [0.15, 0.48], [0.15, 0.52], [0.143, 0.54], [0.135, 0.72], [0.14, 0.73], [0.14, 0.76], [0.128, 0.78], [0.112, 0.98], [0.118, 0.99], [0.118, 1.03], [0.1, 1.04]], 48), oro, inc); fer.scale.z = 0.72;
  const man = pon(tornear([[0.1, 1.03], [0.112, 1.12], [0.115, 1.3], [0.098, 1.75], [0.066, 2.3], [0.045, 2.62], [0.036, 2.7], [0.018, 2.735], [0, 2.74]], 48), laca, inc); man.scale.z = 0.8;

  // Migas y polvo en el aire
  const NM = 170, miga = new InstancedMesh(new IcosahedronGeometry(1, 0), new MeshStandardMaterial({ roughness: 1, flatShading: true }), NM); miga.castShadow = true; todo.add(miga);
  { const o = new Object3D(); for (let i = 0; i < NM; i++) { const a = (movil ? -0.7 : -0.6) + Math.random() * (movil ? 1.5 : 2.1), d = 1.08 + Math.random() ** 2.2 * 0.85, s = 0.004 + Math.random() ** 4 * 0.03; o.position.set(Math.cos(a) * d, s * 0.6, Math.sin(a) * d); o.rotation.set(Math.random() * 6, Math.random() * 6, 0); o.scale.setScalar(s); o.updateMatrix(); miga.setMatrixAt(i, o.matrix); } }
  const NP = 340, pg = new BufferGeometry(), pp = new Float32Array(NP * 3).fill(-9), pv = new Float32Array(NP * 3), pl = new Float32Array(NP); pg.setAttribute('position', new BufferAttribute(pp, 3)); pg.setAttribute('vida', new BufferAttribute(pl, 1));
  const aire = new Points(pg, new ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { C2: U.C2, S: { value: 1 } }, vertexShader: 'attribute float vida;varying float o;uniform float S;void main(){o=vida;vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;gl_PointSize=S*(.6+1.5*(1.-vida))/-p.z;}', fragmentShader: 'varying float o;uniform vec3 C2;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(pow(C2,vec3(.4545)),smoothstep(.5,.0,d)*o*o*.5);}' })); aire.frustumCulled = false; todo.add(aire);
  let sig = 0;
  const soplar = (x, z, vx, n) => { for (let i = 0; i < n; i++) { const k = sig++ % NP; pp[k * 3] = x + (Math.random() - 0.5) * 0.3; pp[k * 3 + 1] = 0.2 + Math.random() * 0.05; pp[k * 3 + 2] = z + (Math.random() - 0.5) * 0.18; pv[k * 3] = vx * 0.25 + (Math.random() - 0.5) * 0.25; pv[k * 3 + 1] = 0.18 + Math.random() * 0.4; pv[k * 3 + 2] = (Math.random() - 0.5) * 0.25; pl[k] = 0.65 + Math.random() * 0.35; } };

  // Marcas de la brocha sobre el polvo, en coordenadas 0..1 del polvo
  const hebra = Array.from({ length: 150 }, () => { const a = Math.random() * 6.283, k = Math.sqrt(Math.random()); return [Math.cos(a) * k, Math.sin(a) * k * 0.8, 0.035 + Math.random() * 0.075, 0.12 + Math.random() * 0.32 * (1.15 - k)]; });
  const trazo = (u0, v0, u1, v1) => { const R = N * 0.135, d = Math.hypot(u1 - u0, v1 - v0) * N, pasos = Math.max(1, Math.ceil(d / (R * 0.09))); mc.fillStyle = '#fff';
    for (let i = 1; i <= pasos; i++) { const x = mez(u0, u1, i / pasos) * N, y = (1 - mez(v0, v1, i / pasos)) * N; for (let j = i % 2; j < hebra.length; j += 2) { const c = hebra[j]; mc.globalAlpha = c[3]; mc.beginPath(); mc.arc(x + c[0] * R, y + c[1] * R, c[2] * R, 0, 6.283); mc.fill(); } } mc.globalAlpha = 1; tMano.needsUpdate = true; };
  const borrar = () => { mc.globalAlpha = 1; mc.fillStyle = '#000'; mc.fillRect(0, 0, N, N); tMano.needsUpdate = true; };
  const RUTA = [[-0.02, 0.8], [0.3, 0.9], [0.7, 0.93], [1.0, 0.86], [0.92, 0.74], [0.6, 0.73], [0.3, 0.71], [0.02, 0.66], [0.1, 0.56], [0.4, 0.53], [0.72, 0.52], [1.04, 0.56]];
  const enRuta = (q) => { const i = Math.min(RUTA.length - 2, Math.floor(q)), f = q - i, P = [RUTA[Math.max(0, i - 1)], RUTA[i], RUTA[i + 1], RUTA[Math.min(RUTA.length - 1, i + 2)]]; return [0, 1].map((j) => { const [a, b, c, d] = P.map((p) => p[j]); return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }); };

  /* Estado */
  let W = 0, H = 0, caja = { x: 0, y: 0, w: 1, h: 1 }, avance = 0, avSuave = 0, abre = 0, ruta = -1, rutaDesde = 0, dedo = null, ultimo = null, visible = true, raf = 0, t0 = 0, antes = 0, px = 0, py = 0, sx = 0, sy = 0, cual = primero, turno = 0;
  const fotos = {}, enPolvo = (u, v) => new Vector3((u - 0.5) * 1.734, 0.165, (0.5 - v) * 1.734), pos = new Vector3(1.75, 0.5, 0.75), meta = new Vector3(), giro = new Vector3(), metaG = new Vector3(), ABIERTA = 1.8;
  const pintar = (k) => { const [a, b, c] = tonos[k].rgb; U.C.value.setRGB(a, b, c, SRGBColorSpace); U.C2.value.copy(U.C.value).lerp(new Color(1, 1, 1), 0.16); miga.material.color.copy(U.C.value); const o = tonos[k].noche; laca.color.set(o); lacaTapa.color.set(o); espM.uniforms.D.value.set(o).convertLinearToSRGB();
    const p = cerda.attributes.position, raiz = new Color(0x4a2d1e), medio = new Color(0xe9d3bd), z = new Color(); for (let i = 0; i < p.count; i++) { const y = p.getY(i); z.copy(raiz).lerp(medio, sua(lim(y / 0.45))).lerp(U.C.value, sua(lim((y - 0.55) / 0.3))); cc.setXYZ(i, z.r, z.g, z.b); } cc.needsUpdate = true; };
  const foto = async (k) => { if (fotos[k]) return fotos[k]; const i = await cargar(tonos[k].foto), t = new Texture(i); t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8; t.needsUpdate = true; r.initTexture(t);
    const iw = i.naturalWidth, ih = i.naturalHeight, l = Math.min(tonos[k].lado * iw, iw, ih), x = lim(tonos[k].f[0] * iw - l / 2, 0, iw - l), y = lim(tonos[k].f[1] * ih - l / 2, 0, ih - l); return (fotos[k] = { t, q: [x / iw, y / ih, l / iw, l / ih] }); };
  const vestir = (k, f) => { cual = k; espM.uniforms.F.value = f.t; espM.uniforms.Q.value = f.q; pintar(k); borrar(); };
  const barrer = (espera = 0) => { if (quieto) { for (let q = 0; q < RUTA.length - 1; q += 0.05) { const a = enRuta(q), b = enRuta(q + 0.05); trazo(a[0], a[1], b[0], b[1]); } ruta = -1; } else { ruta = 0; rutaDesde = espera; } };

  /* Cámara: encuadra el estuche en su hueco; al bajar entra por el espejo */
  const ejeA = new Vector3(), miraA = new Vector3(), ejeB = new Vector3(), miraB = new Vector3(), tmp = new Vector3(), ALTO = 2.98, ANCHO = 2.8;
  function encuadrar() {
    const tg = Math.tan(cam.fov * Math.PI / 360), alto = Math.max(ALTO * H / caja.h, ANCHO * H / caja.w), d = alto / (2 * tg), el = 0.44 + sy * 0.05, az = -0.02 + sx * 0.1, e = sua(lim(avSuave / 0.86));
    miraA.set(movil ? 0.12 : 0.18, 0.86, -0.28); ejeA.set(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).multiplyScalar(d).add(miraA);
    espejo.updateWorldMatrix(true, false); miraB.setFromMatrixPosition(espejo.matrixWorld); tmp.set(0, 0, 1).transformDirection(espejo.matrixWorld);
    const as = W / H, dB = 0.84 / (tg * Math.hypot(1, as)); ejeB.copy(tmp).multiplyScalar(dB).add(miraB);
    const l = Math.pow(d, 1 - e) * Math.pow(dB, e), dir = ejeA.sub(miraA).normalize().lerp(tmp, e).normalize(); miraA.lerp(miraB, sua(lim(e * 1.25))); cam.position.copy(dir).multiplyScalar(l).add(miraA); cam.lookAt(miraA);
    const o = 1 - sua(lim(e * 1.25)); cam.aspect = as; cam.setViewOffset(W, H, (W / 2 - (caja.x + caja.w / 2)) * o, (H / 2 - (caja.y + caja.h / 2)) * o, W, H); cam.updateProjectionMatrix();
    espM.uniforms.L.value = sua(lim((e - 0.45) / 0.45)); const [zx, zy] = tonos[cual].fin || [0, 0]; espM.uniforms.Z.value.set(zx, zy).multiplyScalar(as > 1 ? 1 : 0.55); espM.uniforms.V.value.set(sx * 0.12 + e * 0.6, 0);
  }
  function medir() { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (w !== W || Math.abs(h - H) > (movil ? 90 : 0)) { W = w; H = h; r.setSize(w, h, false); aire.material.uniforms.S.value = h * 0.075 * r.getPixelRatio(); } const a = hueco.getBoundingClientRect(), b = cv.getBoundingClientRect(); caja = { x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height }; }

  function paso(dt, t) {
    abre = quieto ? 1 : Math.min(1, abre + dt / 1.5); const ab = 1 - Math.pow(1 - sua(lim((abre - 0.22) / 0.78)), 2); tapa.rotation.x = -ABIERTA * ab;
    sx += (px - sx) * Math.min(1, dt * 3); sy += (py - sy) * Math.min(1, dt * 3); avSuave = quieto ? avance : avSuave + (avance - avSuave) * Math.min(1, dt * 9); if (Math.abs(avance - avSuave) < 0.0005) avSuave = avance;
    let toco = null;
    if (ruta >= 0 && abre > 0.75) { rutaDesde -= dt; if (rutaDesde <= 0) { const n = RUTA.length - 1, q0 = ruta, q1 = Math.min(n, ruta + dt * n / 2.1); for (let q = q0; q < q1; q += 0.05) { const a = enRuta(q), b = enRuta(Math.min(q1, q + 0.05)); trazo(a[0], a[1], b[0], b[1]); } ruta = q1; toco = enRuta(q1); if (q1 >= n) ruta = -1; } }
    if (dedo) toco = dedo;
    if (toco) { meta.copy(enPolvo(lim(toco[0], 0.02, 0.98), lim(toco[1], 0.05, 0.97))); const vx = (meta.x - pos.x) / Math.max(dt, 0.008); metaG.set(0.42, 0, lim(-0.5 - vx * 0.03, -0.95, 0.1)); if (Math.abs(vx) > 0.4) soplar(meta.x, meta.z, lim(vx, -2, 2), 3); }
    else { meta.set(movil ? 1.1 : 1.2, 0.3 + Math.sin(t * 1.1) * 0.035, 0.2); metaG.set(0.16 + Math.sin(t * 0.7) * 0.03, 0, (movil ? 0.03 : -0.1) + Math.sin(t * 0.9) * 0.025); }
    const s = quieto ? 1 : Math.min(1, dt * (toco ? 16 : 3.2)); pos.lerp(meta, s); giro.lerp(metaG, Math.min(1, s * 0.7)); if (quieto) giro.copy(metaG);
    brocha.position.copy(pos); brocha.position.y += avSuave * 5; brocha.rotation.set(giro.x, 0, giro.z); inc.rotation.y = 0.35; brocha.visible = abre > 0.3 && avSuave < 0.6; brocha.scale.setScalar(quieto ? 1 : sua(lim((abre - 0.3) / 0.4)));
    for (let k = 0; k < NP; k++) if (pl[k] > 0) { pl[k] = Math.max(0, pl[k] - dt * 0.75); pv[k * 3 + 1] -= dt * 0.55; for (let j = 0; j < 3; j++) { pv[k * 3 + j] *= 1 - dt * 1.2; pp[k * 3 + j] += pv[k * 3 + j] * dt; } if (pp[k * 3 + 1] < 0.02) pl[k] = 0; } pg.attributes.position.needsUpdate = pg.attributes.vida.needsUpdate = true;
    encuadrar();
  }
  let lentos = [];
  const cuadro = (ms) => { raf = 0; if (!visible || document.hidden) { antes = 0; return; } t0 = t0 || ms; const dt = antes ? Math.min(0.05, (ms - antes) / 1000) : 0.016; if (antes && ms - antes < 250) lentos.push(ms - antes); antes = ms;
    if (lentos.length === 60) { const m = lentos.sort((a, b) => a - b)[30], p = r.getPixelRatio(); lentos = []; if (m > 24 && p > 0.9) { r.setPixelRatio(Math.max(0.9, p * 0.78)); r.setSize(W, H, false); aire.material.uniforms.S.value = H * 0.075 * r.getPixelRatio(); } }
    paso(dt, (ms - t0) / 1000); r.render(es, cam); if (!quieto) raf = requestAnimationFrame(cuadro); };
  const andar = () => { if (!raf) raf = requestAnimationFrame(cuadro); };

  /* Dedo o ratón: sirve sobre el polvo y sobre el espejo */
  const rayo = new Raycaster(), pt = new Vector2();
  const donde = (e) => { const b = cv.getBoundingClientRect(); pt.set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2); rayo.setFromCamera(pt, cam); const h = rayo.intersectObjects([polvo, espejo], false)[0]; return h ? (h.object === polvo ? [h.uv.x, h.uv.y] : [h.uv.x, 0.42 + h.uv.y * 0.58]) : null; };
  const bajar = (e) => { if (avSuave > 0.2 || abre < 0.8) return; ultimo = donde(e); if (!ultimo) return; ruta = -1; dedo = ultimo; trazo(ultimo[0], ultimo[1], ultimo[0] + 0.004, ultimo[1]); if (e.pointerType === 'mouse') cv.setPointerCapture(e.pointerId); andar(); };
  cv.addEventListener('pointerdown', bajar);
  cv.addEventListener('pointermove', (e) => { if (!ultimo) { cv.style.cursor = e.pointerType === 'mouse' && avSuave < 0.2 && donde(e) ? 'grab' : ''; return; } const p = donde(e); if (p) { trazo(ultimo[0], ultimo[1], p[0], p[1]); ultimo = dedo = p; toca(); } });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((x) => cv.addEventListener(x, () => { ultimo = dedo = null; }));
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  new ResizeObserver(() => { medir(); andar(); }).observe(cv); new IntersectionObserver((x) => { visible = x[x.length - 1].isIntersecting; if (visible) andar(); }).observe(cv); document.addEventListener('visibilitychange', andar);

  vestir(primero, await foto(primero)); medir(); if (quieto) { abre = 1; pos.set(9, 9, 9); } barrer(0.15); await r.compileAsync(es, cam); andar();
  return { bajar(p) { avance = p; andar(); }, barrer() { borrar(); barrer(0); andar(); }, async tono(k) { const n = ++turno, f = await foto(k); if (n !== turno) return; vestir(k, f); if (abre < 1) barrer(0.15); else barrer(0.05); andar(); } };
}

/* ================= Labial: sube una vuelta por cada servicio elegido ================= */
export function labial(cv, { rgb, noche, tope = 5 }) {
  const r = motor(cv, 2), es = new Scene(), cam = new PerspectiveCamera(24, 1, 0.1, 30); es.environment = estudio(r); es.environmentIntensity = 1; const sol = new DirectionalLight(0xfff1e6, 1.7); sol.position.set(-2, 3, 3); es.add(sol);
  const g = new Group(); es.add(g); const oro = new MeshStandardMaterial({ color: ORO, metalness: 1, roughness: 0.18 }), laca = new MeshPhysicalMaterial({ color: noche, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 });
  const abajo = new Group(); g.add(abajo); abajo.add(new Mesh(tornear([[0, -1.25], [0.46, -1.25], [0.5, -1.22], [0.5, -0.12], [0.485, -0.09]]), laca)); abajo.add(new Mesh(tornear([[0.485, -0.1], [0.505, -0.09], [0.505, -0.02], [0.485, 0], [0.4, 0]]), oro));
  const tx = new CanvasTexture(letrero(1024, 256, (x) => { x.font = '700 170px Rufina'; x.fillText('Paloma', 512, 132); })); tx.anisotropy = 8;
  const et = new Mesh(new CylinderGeometry(0.503, 0.503, 0.42, 48, 1, true, -0.85, 1.7), new MeshStandardMaterial({ color: ORO, metalness: 1, roughness: 0.22, alphaMap: tx, transparent: true })); et.position.y = -0.68; abajo.add(et);
  g.add(new Mesh(tornear([[0.41, -0.05], [0.41, 0.52], [0.4, 0.54], [0.375, 0.54], [0.37, 0.5], [0.37, 0]]), oro));
  const bala = new Group(); g.add(bala); bala.add(new Mesh(tornear([[0.365, -0.6], [0.365, 0.28], [0.35, 0.3], [0.325, 0.3]]), oro));
  const cera = new MeshPhysicalMaterial({ roughness: 0.38, clearcoat: 0.35, clearcoatRoughness: 0.3 }), perfil = [[0.318, 0.2]]; for (let i = 0; i <= 22; i++) perfil.push([0.318, 0.3 + i * 0.03]); for (let i = 1; i <= 14; i++) { const a = i / 14 * Math.PI / 2; perfil.push([0.318 * Math.cos(a), 0.96 + 0.3 * Math.sin(a)]); }
  const gc = tornear(perfil, 72); { const p = gc.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), c = 0.98 + x * 0.85, d = y - c; if (d > -0.06) p.setY(i, c - 0.03 + 0.03 * Math.tanh(d / 0.12)); } gc.computeVertexNormals(); } const punta = new Mesh(gc, cera); punta.rotation.y = -0.6; bala.add(punta);
  let sube = 0, meta = 0, vuelta = 0, raf = 0, antes = 0, W = 0, H = 0; g.rotation.z = -0.1;
  const color = (c, n) => { cera.color.setRGB(...c, SRGBColorSpace); laca.color.set(n); };
  const ver = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; if (w !== W || h !== H) { W = w; H = h; r.setSize(w, h, false); cam.aspect = w / h; } cam.position.set(0, 0.5, Math.max(7.6, 3.4 / (w / h))); cam.lookAt(0, 0.12, 0); cam.updateProjectionMatrix(); bala.position.y = -0.62 + sube * 0.95; abajo.rotation.y = vuelta; bala.rotation.y = -vuelta * 0.12; r.render(es, cam); };
  const cuadro = (ms) => { raf = 0; const dt = antes ? Math.min(0.05, (ms - antes) / 1000) : 0.016; antes = ms; const d = meta - sube; sube += d * Math.min(1, dt * 5); vuelta += d * dt * 24; const v = Math.round(vuelta / 6.2832) * 6.2832; if (Math.abs(d) < 0.12) vuelta += (v - vuelta) * Math.min(1, dt * 5); ver(); if (Math.abs(d) > 0.002 || Math.abs(v - vuelta) > 0.004) raf = requestAnimationFrame(cuadro); else antes = 0; };
  const andar = () => { if (!raf) raf = requestAnimationFrame(cuadro); }; new ResizeObserver(andar).observe(cv); color(rgb, noche);
  return { cuantos(n) { meta = n ? 0.25 + 0.75 * Math.min(n, tope) / tope : 0; andar(); }, tono(c, n) { color(c, n); andar(); }, andar };
}
