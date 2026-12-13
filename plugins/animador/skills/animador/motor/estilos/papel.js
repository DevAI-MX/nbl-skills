// Papel: libro pop-up. El cuarto o la calle son 3D de papel y cartón; todo lo demás son recortes con borde blanco que se
// paran con bisagra. Parte del kit de papel de Abrahán Narcio (recorte con borde, bisagra, enfoque de maqueta).
import * as THREE from 'three';
import { W, H, TAU, FOV, lienzo, grano, proyecta, limita, mezcla, suave, resorte, pop, azar, claro, oscuro, tinte, alfa, escalaEn } from '../nucleo.js';
import { Tinta } from '../pintores.js';
import { lugar, CIELOS, FONDO } from '../lugares.js';
import { dibujaPersonaje, gente, completa, medidas } from '../personaje.js';
import { pose } from '../poses.js';
import { muestra, TAM, icono } from '../objetos.js';
import { escenaEn, encuadre, lugaresActores, actorX, accionEn, letrero, subtitulo, INSERTO, ACTOR_Z, anota } from '../guion.js';
import { confeti } from './mundo.js';

const R = 10, PAD = R + 8;
const sil = new Map();
function silueta(src, color, k) { let c = sil.get(k); if (!c || c.width !== src.width || c.height !== src.height) { c = lienzo(src.width, src.height); sil.set(k, c); } const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); x.drawImage(src, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, c.width, c.height); return c; }
// borde blanco ancho, canto gris abajo y grano encima
export function recorta(src, destino) {
  const w = src.width + PAD * 2, h = src.height + PAD * 2, cv = destino || lienzo(w, h), x = cv.getContext('2d'); x.clearRect(0, 0, w, h); const k = src.width + 'x' + src.height, b = silueta(src, '#fbf8f0', 'b' + k), c = silueta(src, '#a39b8e', 'c' + k);
  for (const [s, dy] of [[c, 5], [b, 0]]) for (const r of [R * 0.5, R]) for (let a = 0; a < 16; a++) x.drawImage(s, PAD + Math.cos(a / 16 * TAU) * r, PAD + dy + Math.sin(a / 16 * TAU) * r);
  x.drawImage(src, PAD, PAD); x.globalCompositeOperation = 'source-atop'; x.globalAlpha = 0.12; x.drawImage(grano(), 0, 0, w, h); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; return cv;
}
const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

export function crear(D) {
  const { marca, L, personaje } = D, A = marca.acento, gl = document.createElement('canvas'), ren = new THREE.WebGLRenderer({ canvas: gl, antialias: true, preserveDrawingBuffer: true, alpha: true }); ren.setSize(W, H, false); ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap; ren.toneMapping = THREE.NoToneMapping;
  const cam3 = new THREE.PerspectiveCamera(FOV, W / H, 0.05, 60), hechos = new Map();

  // una pieza de papel: lienzo con el dibujo, recorte con borde y plano con sombra
  function papel(w, h, pxm, techo) {
    const cv = lienzo(w * pxm / 1000, h * pxm / 1000 + 10), cvB = lienzo(cv.width + PAD * 2, cv.height + PAD * 2), t = tex(cvB), an = cvB.width / pxm, al = cvB.height / pxm;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(an, al), new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.95 })); m.castShadow = m.receiveShadow = true; m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.35 }); m.position.y = techo ? -al / 2 + PAD / pxm : al / 2 - (PAD + 5) / pxm;
    const g = new THREE.Group(); g.add(m);
    return { g, pinta(f) { const x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(pxm / 1000, 0, 0, pxm / 1000, cv.width / 2, techo ? 4 : cv.height - 5); const p = new Tinta(x, marca, { grosor: 8, sombreado: 0.12 }); f(p); recorta(cv, cvB); t.needsUpdate = true; } };
  }
  const textura = (w, h, f, rx = 1, ry = 1) => { const t = tex(lienzo(w, h, (x, a, b) => { f(x, a, b); x.globalAlpha = 0.13; x.drawImage(grano(), 0, 0, a, b); x.globalAlpha = 1; })); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const caja = (s, w, h, d, mat, p) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(...p); m.castShadow = m.receiveShadow = true; s.add(m); return m; }, mate = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, ...o });

  function monta(e) {
    const S = { ...lugar(e.lugar, e.hora, A), nombre: e.lugar }, s = new THREE.Scene(), noche = S.hora === 'noche', tarde = S.hora === 'tarde';
    const sol = new THREE.DirectionalLight(noche ? '#c9cfff' : tarde ? '#ffc99a' : '#fff1dc', noche ? 1.9 : 2.9); sol.position.set(-2.0, 3.6, 3.4); sol.target.position.set(0, 0.3, -0.8); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -3.2, right: 3.2, top: 3.4, bottom: -2, near: 0.5, far: 12 }); sol.shadow.radius = 5; sol.shadow.bias = -0.0008; s.add(sol, sol.target, new THREE.HemisphereLight(noche ? '#b3b4ec' : '#eaf0ff', noche ? '#6a5a7c' : '#b79a80', noche ? 2.3 : 1.6));
    if (noche || S.interior) { const l = new THREE.PointLight('#ffcf8a', noche ? 2.2 : 0.8, 7, 1.2); l.position.set(0.2, 1.5, 1.2); s.add(l); }
    const c = S.piso, tp = S.ajedrez ? textura(512, 512, (x, a, b) => { x.fillStyle = c; x.fillRect(0, 0, a, b); x.fillStyle = oscuro(c, 0.55); x.fillRect(0, 0, a / 2, b / 2); x.fillRect(a / 2, b / 2, a / 2, b / 2); }, 9, 9) : textura(1024, 1024, (x, a, b) => { x.fillStyle = c; x.fillRect(0, 0, a, b); for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? alfa(oscuro(c, 0.4), 0.16) : alfa(claro(c, 0.3), 0.18); x.fillRect(i * a / 6, 0, a / 6, b); x.fillStyle = alfa(oscuro(c, 0.6), 0.6); x.fillRect(i * a / 6, 0, 5, b); x.fillRect(i * a / 6, azar(i + 4) * b, a / 6, 5); if (S.banqueta) x.fillRect(0, i * b / 6, a, 5); } }, 5, 5);
    const suelo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), mate({ map: tp })); suelo.rotation.x = -Math.PI / 2; suelo.position.z = S.interior ? FONDO + 4.5 : -3.2 + 4.5; suelo.receiveShadow = true; s.add(suelo);
    if (S.banqueta) { caja(s, 9, 0.004, 0.86, mate({ color: '#5d5c6b' }), [0, 0.004, -2.36]); for (let i = -5; i < 6; i++) caja(s, 0.42, 0.004, 0.05, mate({ color: '#efe6c8' }), [i * 0.9, 0.008, -2.36]); }
    if (S.interior) {
      const pw = S.pared, tw = textura(1024, 1024, (x, a, b) => { x.fillStyle = pw; x.fillRect(0, 0, a, b); if (S.ladrillo) { for (let f = 0; f < 12; f++) for (let k = -1; k < 5; k++) if (azar(f * 13 + k) > 0.35) { x.fillStyle = tinte(pw, ['#c98a62', '#d9a27a', '#b8775a'][(f + k + 3) % 3], 0.42); x.beginPath(); x.roundRect((k + (f % 2) * 0.5) * a / 4 + 6, f * b / 12 + 6, a / 4 - 12, b / 12 - 12, 8); x.fill(); } } else { x.fillStyle = alfa(oscuro(pw, 0.32), 0.20); for (let i = 0; i < 8; i++) x.fillRect(i * a / 8, 0, a / 18, b); } }, 5, 3);
      caja(s, 7, 4.4, 0.06, mate({ map: tw }), [0, 2.2, FONDO - 0.04]); caja(s, 7, 0.22, 0.07, mate({ color: S.zoclo }), [0, 0.11, FONDO + 0.02]); caja(s, 7, 0.035, 0.09, mate({ color: claro(S.zoclo, 0.25) }), [0, 0.235, FONDO + 0.02]);
    } else {
      const ci = CIELOS[S.hora], t2 = textura(512, 1024, (x, a, b) => { const g = x.createLinearGradient(0, 0, 0, b); ci.forEach((v, i) => g.addColorStop(i / (ci.length - 1), v)); x.fillStyle = g; x.fillRect(0, 0, a, b); if (noche) for (let i = 0; i < 70; i++) { x.fillStyle = '#fff6d8'; x.beginPath(); x.arc(azar(i) * a, azar(i + 9) * b * 0.7, 1.6 + azar(i + 4) * 2, 0, TAU); x.fill(); } }); const m = new THREE.Mesh(new THREE.PlaneGeometry(34, 22), new THREE.MeshBasicMaterial({ map: t2 })); m.position.set(0, 6, -12.5); s.add(m);
    }
    if (S.tapete) { const t = papel(1560, 1560, 420); t.pinta(p => { p.eli(0, -780, 700, 700, oscuro(S.tapete, 0.1)); p.eli(0, -780, 560, 560, claro(S.tapete, 0.2), { liso: true }); p.eli(0, -780, 410, 410, S.tapete, { liso: true }); }); t.g.rotation.x = -Math.PI / 2; t.g.position.set(0, 0.006, 0.30); s.add(t.g); }
    const nub = S.interior ? [] : [0, 1, 2].map(i => { const n = papel(900, 420, 300); n.pinta(p => { for (const q of [0, 1]) p.fig(k => { for (const [a, b, r] of [[-230, -130, 120], [0, -210, 170], [220, -130, 130], [60, -110, 120], [-100, -100, 110]]) { k.moveTo(a + r, b); k.arc(a, b, r, 0, TAU); } }, S.hora === 'tarde' ? '#ffd2b4' : noche ? '#5b60a0' : '#ffffff', { sin: !!q, liso: true }); }); n.g.scale.setScalar(1.7); s.add(n.g); return n; });
    const piezas = S.piezas.map(z => { const ap = Math.max(1.6, 3.2 - z.z), q = papel(z.w, z.h, z.ligera ? 130 : Math.min(760, 2637 / ap * 1.1), z.techo); s.add(q.g); return { z, q, f: -1 }; });
    const yo = papel(1150, 1420, 880), otro = e.con ? papel(1150, 1420, 800) : null; s.add(yo.g); if (otro) s.add(otro.g);
    const reac = e.reacciones ? ['corazon', 'mensaje', 'seguidor', 'corazon', 'estrella', 'corazon'].map((n, i) => { const q = papel(250, 230, 800); q.pinta(p => { p.rr(-100, -200, 200, 180, 44, '#ffffff'); icono(p, n, 0, -110, 128, A); }); s.add(q.g); return q; }) : [];
    let ins = null; if (e.muestra) { const [w, h] = TAM[e.muestra.tipo] || TAM.icono, k = Math.min(INSERTO.w / w, INSERTO.h / h) * (e.muestra.escala || 1); ins = { q: papel(w + 60, h + 60, 1000), w, h, k, f: -1 }; s.add(ins.q.g); }
    return { s, S, piezas, yo, otro, reac, ins, nub };
  }
  const bisagra = (g, d) => { g.rotation.x = -Math.PI / 2 * (1 - limita(resorte(d, 9, 0.52), -0.12, 1.12)); };

  function escena(sal, e, t, op) {
    if (!hechos.has(e.i)) { if (hechos.size > 2) { const k = hechos.keys().next().value, v = hechos.get(k); v.s.traverse(o => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } }); hechos.delete(k); } hechos.set(e.i, monta(e)); }
    const M = hechos.get(e.i), cam = encuadre(e, t, L.conVoz), d = t - e.ini; cam3.position.set(cam.x, cam.y, cam.z); cam3.rotation.set(0, 0, 0); cam3.updateMatrixWorld();
    M.piezas.forEach((P, i) => { const z = P.z, f = z.vivo ? Math.floor(t * Math.min(z.vivo, 8)) : 0; if (P.f !== f) { P.q.pinta(p => { p.t = z.vivo ? f / Math.min(z.vivo, 8) : t; z.pinta(p, p.t, M.S); }); P.f = f; } const m = z.mueve ? z.mueve(t) : {}; P.q.g.position.set(m.x ?? z.x, m.y ?? z.y, z.z + i * 0.0012); P.q.g.rotation.set(0, 0, -(m.giro || 0)); P.q.g.scale.x = m.voltea < 0 ? -1 : 1; const ab = 0.04 + (i % 6) * 0.06; if (!z.ligera && !z.techo && !z.actor && d < 1.3 && z.z > -2.5 && z.y === 0) bisagra(P.q.g, d - ab); else if (z.techo && d < 1) P.q.g.position.y += 0.9 * (1 - limita(resorte(d - 0.05, 9, 0.6), 0, 1.1)); });
    M.nub.forEach((n, i) => n.g.position.set(-5 + ((t * (0.16 + i * 0.05) + i * 3.4) % 10), 3.2 + i * 0.95, -10 + i * 0.3));
    const pinta = (q, quien, acc, x, z, sem, dir) => { const T = Math.floor(t * 15) / 15, ps = pose(acc, T, { semilla: sem, dir }); if (dir) ps.mira = ps.mira * 0.5 + dir * 0.5; const dy = ps.dy; ps.dy = 0; q.pinta(p => { p.t = T; dibujaPersonaje(p, quien, ps, { sinSombra: true }); }); q.g.position.set(x, dy / 1000, z); const md = medidas(quien), [X, Y, s] = proyecta(cam, x, dy / 1000, z), k = s / 1000; anota('cara', X - md.rx * k, Y + (md.cy - md.ry) * k, md.rx * 2 * k, md.ry * 2 * k, 'cara ' + sem); anota('cuerpo', X - 190 * k, Y - md.alto * k, 380 * k, md.alto * k, 'cuerpo ' + sem); return [X, Y, s, md]; };
    const xs = lugaresActores(e), acc = accionEn(e, t), X0 = actorX(e, t, xs[0]); if (M.otro) pinta(M.otro, e.con === 'amigo' ? (D.amigo || gente(40)) : completa(e.con), e.con_accion || 'habla', xs[1], ACTOR_Z - 0.03, 2, -1); pinta(M.yo, personaje, acc, X0, ACTOR_Z, 1, e.con ? 1 : 0); if (d < 0.9 && e.accion !== 'entra') bisagra(M.yo.g, d - 0.1);
    if (M.ins) { const I = M.ins, f = Math.floor(t * 15); if (I.f !== f) { I.q.pinta(p => { p.t = f / 15; p.x.translate(0, -I.h / 2 - 24); muestra(p, e.muestra, Math.max(0, d - 0.25), marca); }); I.f = f; } const z = -0.1, s = escalaEn(cam, z), k = I.k * 1000 / s * limita(resorte(d - 0.2, 10, 0.55), 0.001, 1.1); I.q.g.scale.setScalar(k); const hm = I.h / 1000 * k, Y = cam.y - (INSERTO.y - H / 2) / s; I.q.g.position.set(cam.x + (INSERTO.x - W / 2) / s, Y - hm / 2 - 0.024 * k, z); I.q.g.rotation.z = Math.sin(t * 1.2) * 0.014; anota('inserto', INSERTO.x - I.w * I.k / 2, INSERTO.y - I.h * I.k / 2, I.w * I.k, I.h * I.k, e.muestra.tipo); }
    M.reac.forEach((q, i) => { const v = d - 0.45 - i * 0.24; q.g.visible = v > 0; if (v <= 0) return; const u = suave(v / 1.7), lado = i % 2 ? 1 : -1; q.g.position.set(X0 + lado * (0.30 + (i % 3) * 0.075 + 0.05 * u), 0.42 + u * (0.18 + (i % 3) * 0.17) + Math.sin(v * 3 + i) * 0.015, ACTOR_Z + 0.1 + i * 0.004); q.g.scale.setScalar(limita(resorte(v, 11, 0.5), 0.001, 1.15)); q.g.rotation.z = Math.sin(v * 3 + i) * 0.1; });
    if (op.sinFondo) M.s.children.forEach(o => { if (![M.yo.g, M.otro?.g, M.ins?.q.g, ...M.reac.map(q => q.g)].includes(o) && !o.isLight) o.visible = false; });
    ren.setClearColor('#000000', op.sinFondo ? 0 : 1); ren.render(M.s, cam3); const x = sal; x.drawImage(gl, 0, 0);
    if (!op.sinFondo) maqueta(x);
    if (acc === 'celebra') confeti(x, (t - e.ini - (e.accion === 'celebra' ? 0.1 : (e.cambia ?? (e.fin - e.ini) * 0.55))) % 2.8, A);
  }
  // enfoque de maqueta: nítido en la banda del personaje, suave arriba y abajo
  const bor = lienzo(W / 2, H / 2), bx = bor.getContext('2d');
  function maqueta(x) { bx.globalCompositeOperation = 'source-over'; bx.clearRect(0, 0, W / 2, H / 2); bx.filter = 'blur(5px)'; bx.drawImage(gl, 0, 0, W / 2, H / 2); bx.filter = 'none'; const g = bx.createLinearGradient(0, 0, 0, H / 2); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.24, 'rgba(0,0,0,0)'); g.addColorStop(0.76, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); bx.globalCompositeOperation = 'destination-in'; bx.fillStyle = g; bx.fillRect(0, 0, W / 2, H / 2); x.drawImage(bor, 0, 0, W, H); const v = x.createRadialGradient(W / 2, 920, 560, W / 2, 960, 1380); v.addColorStop(0, 'rgba(20,10,24,0)'); v.addColorStop(1, 'rgba(20,10,24,0.44)'); x.fillStyle = v; x.fillRect(0, 0, W, H); }
  // cambio de escena: una hoja del color de la marca pasa la página
  function pagina(x, d) { if (d > 0.42) return; const k = suave(d / 0.42), X = -W * 1.25 + (1 - k) * W * 1.25; x.save(); x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 40; x.shadowOffsetX = 14; x.fillStyle = '#fbf8f0'; x.beginPath(); x.moveTo(X - 60, -20); x.lineTo(X + W + 70, -20); x.lineTo(X + W + 10, H + 20); x.lineTo(X - 60, H + 20); x.fill(); x.restore(); x.fillStyle = A; x.beginPath(); x.moveTo(X - 60, -20); x.lineTo(X + W + 40, -20); x.lineTo(X + W - 20, H + 20); x.lineTo(X - 60, H + 20); x.fill(); x.globalAlpha = 0.16; x.drawImage(grano(), X, 0, W + 10, H); x.globalAlpha = 1; }
  return { pinta(x, t, op = {}) { const e = escenaEn(L, t); escena(x, e, t, op); if (e.i && !op.sinFondo) pagina(x, t - e.ini); if (!op.sinTexto) { letrero(x, e, t, 'papel', marca); subtitulo(x, L, t, 'papel', marca); } } };
}
