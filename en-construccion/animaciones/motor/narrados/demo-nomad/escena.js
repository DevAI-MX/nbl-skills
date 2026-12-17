// Demo de estilos para Nomad (12-dic-2026) · estilo PAPEL. Sin voz. La misma historia que pixel, 2D y 3D:
// 1 su cuarto de noche: ve el celular grabando y le da miedo · 2 una terraza: se anima y graba
// 3 su estudio de día: publica el video desde el sillón · 4 la calle: le llueven reacciones, la gente lo saluda y festeja.
// Mismo motor que los animados aprobados del 18 al 24 (escenografía 3D, gente y utilería de papel) y el monito aprobado.
import { C, clamp, lerp, tramo, suave, resorte, azar, lienzo, tarjetaReaccion } from '../escena/papel-kit.js';
import { cargarFuentes, fotografo } from '../escena/papel-narrado.js';
import { textoAjustado } from '../escena/papel-objetos.js';
import { crearAbrahanPersona } from '../escena/abrahan-persona.js';
import {
  THREE, out, gl, renderer, scene, cam, sol, hemi, tex, motas, matT, matC, caja, plano, recorte, recorteVivo, tinta, rr, circulo,
  crearPersona, TU, OBJ, burbuja, arbol, farol, maceta, cuarto, ventanaViva, madera, escritorio, calleFondo, palomita, pop,
  montarTomas, crearEncima,
} from '../escena/papel-mundo.js';
import { crearAnimal, crearAve, paso, aleteo } from '../escena/papel-animales.js';
// 12-dic (Abrahán): fondo vivo todo el tiempo (gato, gente que pasea al perro, pájaros, palomas, foquitos, reloj, vapor)
// y sin atravesones (cama, sillón y banqueta con contacto real; rutas por espacio libre).

await cargarFuentes();
const DUR = 13.0;
window.DUR = DUR; window.PROJECT = { audio: '' };

// momentos (los usa el sonido)
const M = {
  e1: 0, entra: 0.1, rec1: 1.0, susto: 1.1, retrocede: 1.3, cabeza: 2.4,
  e2: 3.3, puno: 3.55, rec2: 4.35, habla: 4.55,
  e3: 6.6, sienta: 6.6, celu: 6.95, toca: 7.6, sube: 7.7, listo: 8.85,
  e4: 9.8, reacc: [10.15, 10.4, 10.65, 10.9, 11.15, 11.4], saluda: 10.6, salto: 11.75, fin: DUR,
};
window.MOMENTOS = M;
const camina = (t, f = 3) => Math.floor(t * f) % 2 ? { der: 'frente', izq: 'abajo' } : { der: 'abajo', izq: 'frente' };
const respira = (t, f = 0) => Math.round(Math.sin(t * 3 + f));
const habla = t => Math.floor(t * 8) % 3 !== 0;

// ---------- utilería ----------
const tripie = () => lienzo(300, 1100, (x, w, h) => { tinta(x, 7); x.strokeStyle = '#2b2b30'; x.lineWidth = 10; x.beginPath(); x.moveTo(w / 2, 300); x.lineTo(w / 2 - 110, h - 10); x.moveTo(w / 2, 300); x.lineTo(w / 2 + 110, h - 10); x.moveTo(w / 2, 300); x.lineTo(w / 2, h - 10); x.stroke(); x.fillStyle = '#2b2b30'; x.fillRect(w / 2 - 8, 230, 16, 80); x.fillStyle = '#1d1d22'; rr(x, w / 2 - 70, 70, 140, 170, 18); x.fill(); x.stroke(); x.fillStyle = '#3d4b5c'; rr(x, w / 2 - 58, 84, 116, 142, 10); x.fill(); });
const aro = () => lienzo(420, 1300, (x, w, h) => { tinta(x, 8); x.strokeStyle = '#2b2b30'; x.lineWidth = 10; x.beginPath(); x.moveTo(w / 2, 400); x.lineTo(w / 2 - 140, h - 10); x.moveTo(w / 2, 400); x.lineTo(w / 2 + 140, h - 10); x.moveTo(w / 2, 400); x.lineTo(w / 2, h - 10); x.stroke(); x.lineWidth = 40; x.strokeStyle = C.tinta; x.beginPath(); x.arc(w / 2, 200, 170, 0, Math.PI * 2); x.stroke(); x.lineWidth = 28; x.strokeStyle = '#f3efe6'; x.beginPath(); x.arc(w / 2, 200, 170, 0, Math.PI * 2); x.stroke(); });
const halo = () => lienzo(460, 460, (x, w, h) => { const gr = x.createRadialGradient(w / 2, h / 2, 60, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,248,220,0)'); gr.addColorStop(0.55, 'rgba(255,248,220,0.9)'); gr.addColorStop(0.75, 'rgba(255,248,220,0.35)'); gr.addColorStop(1, 'rgba(255,248,220,0)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); });
const lampara = (c = '#2f8f8f') => lienzo(260, 900, (x, w, h) => { x.strokeStyle = '#2b2b30'; x.lineWidth = 6; x.beginPath(); x.moveTo(w / 2, 0); x.lineTo(w / 2, h - 160); x.stroke(); tinta(x, 7); x.fillStyle = c; x.beginPath(); x.moveTo(w / 2 - 30, h - 170); x.lineTo(w / 2 + 30, h - 170); x.lineTo(w / 2 + 110, h - 40); x.lineTo(w / 2 - 110, h - 40); x.closePath(); x.fill(); x.stroke(); x.fillStyle = '#ffe9a8'; x.beginPath(); x.ellipse(w / 2, h - 36, 100, 18, 0, 0, Math.PI * 2); x.fill(); x.stroke(); });
const recPinta = (x, w, h, t) => { x.fillStyle = 'rgba(0,0,0,0.65)'; rr(x, 0, 0, w, h, 20); x.fill(); x.fillStyle = Math.floor(t * 2.5) % 2 ? '#ff3b30' : '#7a1d18'; circulo(x, 40, h / 2, 18); x.fill(); textoAjustado(x, 'REC', 125, h / 2 + 2, 110, 50, 900, '#fff'); };
const gota = () => lienzo(120, 160, (x, w, h) => { tinta(x, 6); x.fillStyle = '#8fd0ff'; x.beginPath(); x.moveTo(w / 2, 12); x.quadraticCurveTo(w - 14, 100, w / 2, h - 12); x.quadraticCurveTo(14, 100, w / 2, 12); x.fill(); x.stroke(); x.fillStyle = '#fff'; circulo(x, w / 2 - 12, 96, 9); x.fill(); });
const alerta = () => burbuja((x, cx, cy) => textoAjustado(x, '!', cx, cy + 8, 120, 120, 900, C.rojo), { w: 170, h: 160, cola: 'izq' });
const libreroCv = (s) => lienzo(420, 200, (x, w, h) => { tinta(x, 6); let bx = 10; for (let i = 0; bx < w - 40; i++) { const bw = 30 + azar(i + s * 7) * 24, bh = 120 + azar(i * 5 + s) * 60; x.fillStyle = ['#3f7cc4', '#e8333a', '#e8b54a', '#5aa06a', '#7b5ea7', '#ece6d8'][(i + s) % 6]; rr(x, bx, h - bh - 8, bw, bh, 4); x.fill(); x.stroke(); bx += bw + 4; } });
const confetiCv = i => lienzo(60, 36, (x, w, h) => { x.fillStyle = [C.rojo, '#e8b54a', '#3f7cc4', '#5aa06a', '#fff'][i % 5]; tinta(x, 4); rr(x, 4, 4, w - 8, h - 8, 4); x.fill(); x.stroke(); });

// ====================================================================================================================
// 1 · su cuarto de noche
// ====================================================================================================================
function setCuarto(X) {
  const g = new THREE.Group(); g.position.x = X; scene.add(g);
  cuarto(g, { pared: '#d7d3e6', raya: '#cbc6de', zoc: '#4d3a5c' });
  const ven = ventanaViva(g, [-0.9, 1.62, -1.39], 1.1, 0.95);
  caja(g, 0.95, 2.0, 0.34, matC('#6b4a3a'), [-2.6, 1.0, -1.25]);
  for (let r = 0; r < 4; r++) recorte(g, libreroCv(r), 0.36, [-2.6, 0.18 + r * 0.47, -1.06]);
  // cama con cobija: el frente queda en z -0.58, detrás de su camino (él pasa en z -0.45 sin tocarla)
  caja(g, 1.6, 0.36, 0.8, matC('#e9e4d6'), [-1.35, 0.18, -0.98]);
  caja(g, 1.62, 0.12, 0.62, matT(tex(256, 256, (x, w, h) => { x.fillStyle = '#3f7cc4'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,0.35)'; x.lineWidth = 6; for (let i = 0; i < w; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } })), [-1.35, 0.42, -0.9]);
  caja(g, 0.5, 0.14, 0.3, matC('#fbf8f0'), [-1.9, 0.48, -1.2]);
  const foco = recorte(g, lampara('#7b5ea7'), 0.8, [-0.1, 1.85, -1.0]);
  // cortina que se mece y reloj de pared con segundero
  const cortina = recorte(g, lienzo(220, 700, (x, w, h) => { tinta(x, 7); x.fillStyle = '#c4564f'; x.beginPath(); x.moveTo(10, 10); x.lineTo(w - 10, 10); x.quadraticCurveTo(w - 60, h / 2, w - 30, h - 10); x.lineTo(20, h - 10); x.quadraticCurveTo(50, h / 2, 10, 10); x.fill(); x.stroke(); x.strokeStyle = 'rgba(0,0,0,0.18)'; x.lineWidth = 5; for (const px of [70, 120, 165]) { x.beginPath(); x.moveTo(px, 20); x.quadraticCurveTo(px - 15, h / 2, px - 5, h - 20); x.stroke(); } }), 1.15, [-0.25, 1.05, -1.33]);
  const reloj = recorteVivo(g, 200, 200, 0.26, [0.95, 1.62, -1.38], 8);
  const gato = crearAnimal(g, 'gato', 0.26);
  recorte(g, maceta('#478c53', 520, 9), 0.7, [2.3, 0.0, -1.0]);
  recorte(g, lienzo(300, 300, (x, w, h) => { tinta(x, 9); x.fillStyle = '#fbf8f0'; rr(x, 12, 12, w - 24, h - 24, 12); x.fill(); x.stroke(); x.fillStyle = '#8fc9ef'; x.fillRect(40, 40, w - 80, h - 80); x.fillStyle = '#5aa06a'; x.beginPath(); x.moveTo(40, h - 40); x.lineTo(120, 130); x.lineTo(180, 200); x.lineTo(230, 110); x.lineTo(w - 40, h - 40); x.closePath(); x.fill(); x.fillStyle = '#ffd34d'; circulo(x, 210, 80, 22); x.fill(); }), 0.4, [0.55, 1.75, -1.38]);
  recorte(g, tripie(), 1.05, [1.05, 0, -0.3]);
  const rec = recorteVivo(g, 200, 90, 0.07, [1.05, 0.89, -0.27], 4);
  const yo = crearAbrahanPersona(g, TU);
  const susto = recorte(g, alerta(), 0.26, [0.55, 1.25, -0.3]);
  const sudor = recorte(g, gota(), 0.12, [0.3, 1.0, -0.2]);
  return {
    g, luz: { sol: '#c9d2ff', fuerza: 0.9, cielo: 0.45, fondo: '#12142a' },
    cuadro(t) {
      ven.pinta(t, 0);
      foco.rotation.z = Math.sin(t * 1.6) * 0.025;
      cortina.rotation.z = Math.sin(t * 1.3) * 0.03; cortina.scale.x = 1 + Math.sin(t * 2.1) * 0.03;
      reloj.pinta((x, w, h) => { tinta(x, 8); x.fillStyle = '#fbf8f0'; circulo(x, w / 2, h / 2, 88); x.fill(); x.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillStyle = C.tinta; circulo(x, w / 2 + Math.cos(a) * 70, h / 2 + Math.sin(a) * 70, 5); x.fill(); } const man = (a, l, g) => { x.lineWidth = g; x.beginPath(); x.moveTo(w / 2, h / 2); x.lineTo(w / 2 + Math.sin(a) * l, h / 2 - Math.cos(a) * l); x.stroke(); }; man(5.5, 42, 10); man(0.4, 60, 7); x.strokeStyle = C.rojo; man(Math.floor(t * 2) / 2 * Math.PI / 6 * 2, 72, 4); }, Math.floor(t * 2));
      // el gato entra por la derecha (detrás del tripié, en z -1.05), se asusta con él y se va corriendo;
      // luego regresa y se sienta a verlo. Nunca pisa la cama ni pasa por el tripié.
      if (t >= 0.2 && t < M.susto) gato.pon(lerp(1.75, 0.7, suave(tramo(t, 0.2, 1.0))), 0, -1.05, t < 1.0 ? paso(t) : 'sentado', -1);
      else if (t >= M.susto && t < M.susto + 0.3) gato.pon(0.7, 0, -1.05, 'erizado', -1, Math.sin((t - M.susto) / 0.3 * Math.PI) * 0.12);
      else if (t >= M.susto + 0.3 && t < 2.0) gato.pon(lerp(0.7, 2.2, tramo(t, M.susto + 0.3, 2.0)), 0, -1.05, paso(t, 12), 1);
      else if (t >= 2.45) gato.pon(lerp(1.3, 0.55, suave(tramo(t, 2.45, 3.0))), 0, -1.05, t < 3.0 ? paso(t) : 'sentado', -1);
      else gato.oculta();
      rec.m.visible = t >= M.rec1;
      if (rec.m.visible) rec.pinta((x, w, h) => recPinta(x, w, h, t), Math.floor(t * 2.5) % 2);
      pop(susto, t, M.susto, M.cabeza);
      // la gota de sudor resbala
      sudor.visible = t >= M.retrocede + 0.3;
      if (sudor.visible) { const k = ((t - M.retrocede - 0.3) % 0.9) / 0.9; sudor.position.set(-0.1 + (t >= M.cabeza ? -0.35 : 0) + 0.18, 1.05 - k * 0.18, -0.15); sudor.scale.setScalar(1 - k * 0.3); }
      if (t < M.rec1) {
        const k = suave(tramo(t, M.entra, M.rec1)), andando = k > 0 && k < 1;
        yo.pon(lerp(-0.9, 0.25, k), 0, -0.45, { ...(andando ? camina(t) : { der: 'abajo', izq: 'abajo' }), boca: 'sonrisa', mira: 6, respira: respira(t) });
      } else if (t < M.retrocede) {
        yo.pon(0.25, 0, -0.45, { der: 'pecho', izq: 'pecho', boca: 'abierta', cejas: 'tristes', mira: 8 });
      } else if (t < M.cabeza) {
        // retrocede temblando, sin dejar de ver el celular
        const k = suave(tramo(t, M.retrocede, M.retrocede + 0.8)), tiembla = Math.sin(t * 70) * 0.012;
        yo.pon(lerp(0.25, -0.15, k) + tiembla, 0, -0.45, { der: 'pecho', izq: 'pecho', boca: 'triste', cejas: 'tristes', mira: 8, respira: respira(t) });
      } else {
        // se agarra la cabeza: «no puedo»
        const tiembla = Math.sin(t * 60) * 0.008;
        yo.pon(-0.15 + tiembla, 0, -0.45, { der: [30, 60], izq: [30, 60], boca: 'triste', cejas: 'tristes', ojos: 'cerrados', mira: 0, respira: respira(t) });
      }
    },
  };
}

// ====================================================================================================================
// 2 · una terraza al atardecer: se anima y graba
// ====================================================================================================================
function setTerraza(X) {
  const g = new THREE.Group(); g.position.x = X; scene.add(g);
  calleFondo(g, [[-4.6, 2.2, 4.0, '#cfe0d2', null], [-2.2, 2.4, 3.6, '#f2d6d0', 'PANADERÍA'], [0.3, 2.6, 4.2, '#e8dcc0', 'CAFÉ'], [2.8, 2.4, 3.8, '#d8d0e8', null], [5.0, 2.0, 3.4, '#f0e0b0', null]], { cielo: ['#f2a65e', '#fde3b8'] });
  plano(g, madera('#b98a5a'), 7, 2.6, [0, 0.13, 0.7], [-Math.PI / 2, 0, 0]);
  recorte(g, arbol(), 2.3, [-2.1, 0.12, -2.3]); recorte(g, farol(), 2.1, [2.2, 0.12, -1.3]);
  for (const mx of [-1.35, 1.35]) recorte(g, maceta('#4f9a5c', 360, 7, ['#e8333a', '#f2c230']), 0.5, [mx, 0.13, -0.85]);
  // foquitos que titilan
  const focos = recorteVivo(g, 1400, 200, 0.45, [0, 2.0, -1.2], 10);
  const pintaFocos = t => focos.pinta((x, w, h) => { x.strokeStyle = '#2b2b30'; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 30); x.quadraticCurveTo(w / 2, 170, w, 30); x.stroke(); for (let i = 1; i < 12; i++) { const u = i / 12, yy = 30 + 4 * 70 * u * (1 - u), on = (i + Math.floor(t * 4)) % 3 !== 0; tinta(x, 4); x.fillStyle = on ? '#ffe28a' : '#b89a5a'; circulo(x, u * w, yy + 22, on ? 17 : 14); x.fill(); x.stroke(); } }, Math.floor(t * 4));
  // pájaros que cruzan el cielo, lejos (z -3.5), sin tocar edificios ni árboles
  const aves = [0, 1, 2].map(() => crearAve(g, 0.12, '#4a4550'));
  const perrito = crearAnimal(g, 'perro', 0.3);
  recorte(g, tripie(), 1.05, [0.95, 0.13, -0.3]);
  const rec = recorteVivo(g, 200, 90, 0.07, [0.95, 1.02, -0.27], 4);
  recorte(g, aro(), 1.65, [1.45, 0.13, -0.75]);
  const brillo = recorte(g, halo(), 0.62, [1.45, 1.21, -0.7], 0, 0);
  const yo = crearAbrahanPersona(g, TU);
  const pasa = crearPersona(g, { piel: '#c98a5e', ropa: '#7b5ea7', pantalon: '#3f4f6e', pelo: '#1b1714', peinado: 'largo' });
  const perro = crearPersona(g, { piel: '#f1c7a1', ropa: '#5aa06a', pantalon: '#34343b', pelo: '#8a5a34', peinado: 'corto' });
  return {
    g, luz: { sol: '#ffd9a8', fuerza: 2.2, cielo: 0.9, fondo: '#f6c48a' },
    cuadro(t) {
      rec.m.visible = t >= M.rec2;
      if (rec.m.visible) rec.pinta((x, w, h) => recPinta(x, w, h, t), Math.floor(t * 2.5) % 2);
      pop(brillo, t, M.rec2); if (brillo.visible) brillo.material.opacity = 0.75 + Math.sin(t * 6) * 0.15;
      if (t < M.puno) yo.pon(-0.05, 0.13, -0.45, { der: 'pecho', izq: 'abajo', boca: 'plana', cejas: 'tristes', mira: 6, respira: respira(t) });
      else if (t < M.rec2) {
        // respira hondo y levanta el puño: «sí puedo»
        const arriba = t >= M.puno + 0.15;
        yo.pon(-0.05, 0.13 + (arriba ? Math.max(0, Math.sin((t - M.puno) * 7)) * 0.04 : 0), -0.45, { der: arriba ? 'arriba' : 'pecho', izq: 'cadera', manoDer: 'puno', boca: 'sonrisa', mira: 0, respira: respira(t) });
      } else {
        const g2 = Math.floor(t * 2.6) % 3;
        yo.pon(-0.05, 0.13, -0.45, { der: g2 === 0 ? 'ofrece' : g2 === 1 ? 'frente' : 'saluda', izq: g2 === 2 ? 'cadera' : 'abajo', boca: habla(t) ? 'abierta' : 'sonrisa', mira: 6, respira: respira(t) });
      }
      pintaFocos(t);
      aves.forEach((a, i) => { const u = (t - M.e2 - i * 0.35) / 3.0; if (u < 0 || u > 1) return a.oculta(); a.pon(lerp(-2.4, 3.2, u) - i * 0.25, 2.15 + i * 0.12 + Math.sin(t * 5 + i) * 0.03, -3.5, aleteo(t + i * 0.1), 1); });
      // carril de atrás (z -1.6): una señora pasa y, cuando él levanta el puño, lo voltea a ver y lo saluda
      const u = (t - M.e2) / 3.3, saluda = t > M.puno + 0.2 && t < M.puno + 1.0;
      if (u >= 0 && u <= 1) pasa.pon(lerp(-2.4, 2.6, u), 0.13, -1.6, { ...camina(t), ...(saluda ? { der: 'saluda' } : {}), boca: saluda ? 'abierta' : 'sonrisa', mira: saluda ? -6 : 4 }, null, '', true); else pasa.oculta();
      // carril del fondo (z -2.0): un chavo pasea a su perro en sentido contrario; el perro va adelante y ladra
      const v = (t - M.e2 - 0.7) / 2.6;
      if (v >= 0 && v <= 1) { const px = lerp(2.6, -2.6, v); perro.pon(px, 0.13, -2.0, { ...camina(t + 0.3), der: 'frente', boca: 'sonrisa', mira: -4 }); perrito.pon(px - 0.55, 0.13, -1.95, paso(t, 7), -1); }
      else { perro.oculta(); perrito.oculta(); }
    },
  };
}

// ====================================================================================================================
// 3 · su estudio de día: publica desde el sillón
// ====================================================================================================================
function setEstudio(X) {
  const g = new THREE.Group(); g.position.x = X; scene.add(g);
  cuarto(g, { pared: '#e6e0d3', raya: '#dcd4c4', zoc: '#6b4a30' });
  const ven = ventanaViva(g, [1.2, 1.62, -1.39], 1.1, 0.95);
  caja(g, 0.95, 2.0, 0.34, matC('#7a4f2e'), [-2.6, 1.0, -1.25]);
  for (let r = 0; r < 4; r++) recorte(g, libreroCv(r + 3), 0.36, [-2.6, 0.18 + r * 0.47, -1.06]);
  const tela = tex(256, 256, (x, w, h) => { x.fillStyle = '#c4564f'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(60,0,0,0.25)'; x.lineWidth = 2; for (let i = 0; i < w; i += 8) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, h); x.stroke(); } });
  caja(g, 1.2, 0.28, 0.7, matT(tela), [-0.3, 0.24, -0.95]); caja(g, 1.2, 0.6, 0.18, matT(tela), [-0.3, 0.66, -1.26]); caja(g, 0.14, 0.48, 0.7, matT(tela), [-0.96, 0.34, -0.95]); caja(g, 0.14, 0.48, 0.7, matT(tela), [0.36, 0.34, -0.95]);
  const foco = recorte(g, lampara('#e8a33a'), 0.85, [-0.3, 1.85, -1.0]);
  const planta = recorte(g, maceta('#478c53', 520, 9), 0.75, [0.75, 0.0, -1.0]);
  // taza con vapor sobre el brazo izquierdo del sillón (apoyada en la tapa, a 0.58 m)
  recorte(g, lienzo(200, 160, (x) => OBJ.taza(x, [70, 140])), 0.12, [-0.96, 0.58, -0.8]);
  const vapor = recorteVivo(g, 160, 260, 0.26, [-0.96, 0.7, -0.8], 4);
  // el gato de la casa: llega por el piso, salta el brazo derecho del sillón y se sienta junto a él
  const gato = crearAnimal(g, 'gato', 0.26);
  // un pájaro pasa por fuera de la ventana (solo se ve dentro del vidrio)
  const pajaro = crearAve(g, 0.1, '#4a4550');
  recorte(g, lienzo(420, 320, (x, w, h) => { tinta(x, 8); x.fillStyle = '#c9a06a'; x.fillRect(8, 8, w - 16, h - 16); x.strokeRect(8, 8, w - 16, h - 16); motas(x, w, h, 400, 0.3, 7); for (let i = 0; i < 5; i++) { x.fillStyle = ['#e8b54a', '#3f7cc4', '#5aa06a', '#c4564f', '#7b5ea7'][i]; rr(x, 40 + (i % 3) * 120, 40 + Math.floor(i / 3) * 130, 100, 100, 8); x.fill(); x.stroke(); } }), 0.42, [-1.45, 1.4, -1.38]);
  // el celular grande (inserto) con la app de publicar
  const tel = recorteVivo(g, 440, 800, 0.62, [0.55, 0.85, 0.25], 14);
  const ok = recorte(g, palomita(), 0.16, [0.82, 1.2, 0.3]);
  const yo = crearAbrahanPersona(g, TU);
  return {
    g, luz: { sol: '#fff0d8', fuerza: 2.1, cielo: 0.95, fondo: '#1a1411' },
    cuadro(t) {
      ven.pinta(t, 1);
      foco.rotation.z = Math.sin(t * 1.4) * 0.02;
      planta.rotation.z = Math.sin(t * 1.9) * 0.02;
      vapor.pinta((x, w, h) => { x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 9; x.lineCap = 'round'; for (const d of [-30, 10, 45]) { x.beginPath(); for (let i = 0; i <= 12; i++) { const yy = h - i * 20, xx = w / 2 + d * 0.6 + Math.sin(i * 0.8 + t * 5 + d) * 16; i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke(); } }, Math.floor(t * 8));
      const up = (t - 7.2) / 1.1; if (up >= 0 && up <= 1) { const px = lerp(0.68, 1.72, up); if (px > 0.7 && px < 1.7) pajaro.pon(px, 1.6 + Math.sin(up * 9) * 0.04, -1.385, aleteo(t), 1); else pajaro.oculta(); } else pajaro.oculta();
      // gato: piso (z -0.85) de x 1.7 a 0.62; salto en arco que libra el brazo (tapa a 0.58 m) y cae en el asiento (0.38 m)
      if (t < 7.05) gato.pon(lerp(1.7, 0.66, suave(tramo(t, M.e3, 7.0))), 0, -0.85, t < 7.0 ? paso(t) : 'sentado', -1);
      else if (t < 7.45) { const u = tramo(t, 7.05, 7.45); gato.pon(lerp(0.66, 0.1, u), 0.38 * u + 2.2 * u * (1 - u), -0.85, 'camina0', -1); }
      else gato.pon(0.1, 0.38, -0.85, t >= M.listo + 0.1 ? 'camina0' : 'sentado', -1, t >= M.listo + 0.1 ? Math.max(0, Math.sin((t - M.listo - 0.1) * 9)) * 0.05 : 0);
      tel.m.visible = t >= M.celu;
      if (tel.m.visible) {
        tel.m.scale.setScalar(Math.max(0.01, clamp(resorte(t - M.celu, 10, 0.5), 0, 1.1)));
        const k = clamp((t - M.sube) / (M.listo - M.sube), 0, 1), apretado = t >= M.toca && t < M.toca + 0.15, listo = t >= M.listo;
        tel.pinta((x, w, h) => {
          tinta(x, 12); x.fillStyle = '#1d1d22'; rr(x, 8, 8, w - 16, h - 16, 54); x.fill(); x.stroke();
          x.fillStyle = '#f7f5f0'; rr(x, 30, 60, w - 60, h - 100, 30); x.fill();
          // miniatura del video con él a cuadro
          x.fillStyle = '#e8b54a'; rr(x, 60, 100, w - 120, 380, 18); x.fill(); tinta(x, 6); x.stroke();
          x.fillStyle = '#2a1d17'; circulo(x, w / 2, 250, 70); x.fill(); x.fillStyle = '#e4b08a'; circulo(x, w / 2, 270, 56); x.fill();
          x.fillStyle = '#1f1f24'; rr(x, w / 2 - 90, 330, 180, 150, 40); x.fill();
          x.fillStyle = 'rgba(255,255,255,0.9)'; x.beginPath(); x.moveTo(w / 2 - 30, 190); x.lineTo(w / 2 + 40, 230); x.lineTo(w / 2 - 30, 270); x.closePath(); x.globalAlpha = listo ? 0 : 0.85; x.fill(); x.globalAlpha = 1;
          if (t < M.sube) {
            x.save(); const s = apretado ? 0.92 : 1; x.translate(w / 2, 600); x.scale(s, s);
            x.fillStyle = C.rojo; rr(x, -150, -55, 300, 110, 55); x.fill(); tinta(x, 6); x.stroke(); textoAjustado(x, 'PUBLICAR', 0, 4, 250, 52, 900, '#fff'); x.restore();
          } else if (!listo) {
            textoAjustado(x, 'SUBIENDO', w / 2, 560, 300, 44, 900, C.tinta);
            x.fillStyle = '#ddd6c8'; rr(x, 70, 610, w - 140, 36, 18); x.fill(); x.fillStyle = '#46c46a'; rr(x, 70, 610, Math.max(36, (w - 140) * k), 36, 18); x.fill();
          } else textoAjustado(x, '¡PUBLICADO!', w / 2, 600, 330, 56, 900, '#2f8f4f');
        }, `${Math.round(k * 20)}|${apretado}|${listo}|${t < M.sube}`);
      }
      pop(ok, t, M.listo + 0.05);
      const toca = t >= M.toca - 0.25 && t < M.toca + 0.2, festeja = t >= M.listo + 0.1;
      yo.pon(-0.3, 0.39, -0.55, { sentado: true, der: toca ? [100, 170] : festeja ? 'arriba' : 'celular', manoDer: festeja ? 'puno' : toca ? 'apunta' : undefined, objIzq: 'celular', izq: 'celular', boca: festeja ? 'abierta' : 'plana', ojosFelices: festeja, cejas: t < M.toca ? 'tristes' : undefined, mira: festeja ? 0 : 6, respira: respira(t) });
    },
  };
}

// ====================================================================================================================
// 4 · la calle: le va bien
// ====================================================================================================================
function setCalle(X) {
  const g = new THREE.Group(); g.position.x = X; scene.add(g);
  calleFondo(g, [[-4.4, 2.4, 4.0, '#f0e0b0', null], [-2.0, 2.6, 3.8, '#cfe0d2', 'LIBRERÍA'], [0.6, 2.4, 4.2, '#f2d6d0', 'FLORES'], [3.0, 2.8, 3.6, '#d8d0e8', null], [5.2, 2.2, 3.4, '#e8dcc0', null]]);
  recorte(g, arbol(), 2.4, [-2.4, 0.13, -3.4]); recorte(g, farol(), 2.1, [1.9, 0.13, -3.4]);
  recorte(g, maceta('#4f9a5c', 360, 7, ['#e8333a', '#f2c230']), 0.45, [-1.2, 0.13, -3.5]);
  const reacc = ['corazon', 'seguidor', 'mensaje', 'corazon', 'seguidor', 'corazon'].map(tp => recorte(g, tarjetaReaccion(tp), 0.22, [0, 0, 0]));
  const confeti = Array.from({ length: 22 }, (_, i) => recorte(g, confetiCv(i), 0.06, [0, 0, 0]));
  const yo = crearAbrahanPersona(g, TU);
  const senora = crearPersona(g, { piel: '#c98a5e', ropa: '#e8b54a', pantalon: '#3f4f6e', pelo: '#3a2a22', peinado: 'largo' });
  const chavo = crearPersona(g, { piel: '#f1c7a1', ropa: '#3f7cc4', pantalon: '#34343b', pelo: '#8a5a34', peinado: 'corto' });
  // palomas en la banqueta (z -1.25) que picotean y salen volando cuando él brinca
  const palomas = [0.85, 1.05, 1.3].map(() => crearAve(g, 0.11, '#9aa3ad'));
  // una señora pasea a su perro por el carril de atrás (z -1.55), de izquierda a derecha
  const paseo = crearPersona(g, { piel: '#e0a47c', ropa: '#5aa06a', pantalon: '#3f4f6e', pelo: '#b0a090', peinado: 'largo' });
  const firulais = crearAnimal(g, 'perro', 0.3);
  return {
    g, luz: { sol: '#fff0d8', fuerza: 2.4, cielo: 1.0, fondo: '#bfe0f0' },
    cuadro(t) {
      const k = suave(tramo(t, M.e4, M.salto - 0.15)), px = lerp(-1.0, 0.2, k);
      const salto = t >= M.salto, dz = salto ? Math.max(0, Math.sin(clamp((t - M.salto) / 0.5, 0, 1) * Math.PI)) * 0.22 : 0;
      if (!salto) yo.pon(px, 0.12, -0.7, { ...(k < 1 ? camina(t) : { izq: 'abajo' }), der: 'celular', objDer: 'celular', boca: 'sonrisa', ojosFelices: t > M.reacc[2], mira: 4, respira: respira(t) });
      else yo.pon(0.2, 0.12 + dz, -0.7, { der: 'arriba', izq: 'arriba', manoDer: 'puno', manoIzq: 'puno', boca: 'abierta', ojosFelices: true, mira: 0, respira: respira(t) });
      // reacciones que salen del celular
      reacc.forEach((m, i) => {
        const t0 = M.reacc[i]; m.visible = t >= t0; if (!m.visible) return;
        const u = clamp((t - t0) / 1.3, 0, 1), dir = (i % 2 ? 1 : -1) * (0.25 + (i % 3) * 0.22);
        m.position.set(px + 0.25 + dir * suave(u), 1.0 + suave(u) * (0.6 + (i % 3) * 0.18), -0.55 + i * 0.01);
        m.scale.setScalar(Math.max(0.01, clamp(resorte(t - t0, 11, 0.45), 0, 1.15)));
        m.rotation.z = Math.sin(t * 3 + i) * 0.12;
      });
      // confeti al festejar
      confeti.forEach((m, i) => {
        const t0 = M.salto + 0.05; m.visible = t >= t0; if (!m.visible) return;
        const d = t - t0, a = azar(i) * Math.PI * 2, v = 0.9 + azar(i + 5) * 0.8;
        m.position.set(0.2 + Math.cos(a) * v * d * 0.9, 1.3 + Math.sin(a) * 0.4 + 1.2 * d - 1.6 * d * d, -0.5 + azar(i + 9) * 0.1);
        m.rotation.z = d * (4 + azar(i + 2) * 6);
      });
      [0.85, 1.05, 1.3].forEach((x0, i) => {
        const d = t - M.salto - 0.1 - i * 0.06;
        if (d < 0) palomas[i].pon(x0 + Math.sin(t * 1.3 + i) * 0.03, 0.12, -1.25, 'parado', i % 2 ? -1 : 1, 0, Math.floor(t * 3 + i) % 3 === 0 ? 0.35 * (i % 2 ? 1 : -1) : 0);
        else palomas[i].pon(x0 + d * (1.1 + i * 0.3), 0.12 + d * 1.4 + d * d * 0.6, -1.25, aleteo(t + i * 0.07, 10), 1);
      });
      { const w = (t - M.e4) / 3.2; if (w >= 0 && w <= 1) { const qx = lerp(-2.6, 2.2, w); paseo.pon(qx, 0.13, -1.55, { ...camina(t + 0.15), izq: 'frente', boca: 'sonrisa', mira: 4 }, null, '', true); firulais.pon(qx + 0.55, 0.13, -1.5, paso(t, 7), 1); } else { paseo.oculta(); firulais.oculta(); } }
      // la gente lo reconoce y lo saluda
      const u = (t - M.e4) / 2.2; if (u >= 0 && u <= 1) senora.pon(lerp(2.4, 1.1, suave(u)), 0.13, -2.4, u < 1 ? camina(t) : { der: 'saluda', izq: 'abajo' }, null, '', false); else if (u > 1) senora.pon(1.1, 0.13, -2.4, { der: Math.floor(t * 4) % 2 ? 'saluda' : 'arriba', izq: 'abajo', boca: 'sonrisa', mira: -6 }); else senora.oculta();
      if (t >= M.saluda - 0.6) { const w = suave(tramo(t, M.saluda - 0.6, M.saluda + 0.4)); chavo.pon(lerp(-2.4, -1.3, w), 0.13, -2.5, w < 1 ? camina(t) : { der: Math.floor(t * 4 + 1) % 2 ? 'saluda' : 'arriba', izq: 'cadera', boca: 'abierta', mira: 6 }, null, '', true); } else chavo.oculta();
    },
  };
}

const SET = { cuarto: setCuarto(0), terraza: setTerraza(40), estudio: setEstudio(80), calle: setCalle(120) };
const CX = { cuarto: 0, terraza: 40, estudio: 80, calle: 120 };
const TOMAS = [
  [0, 'cuarto', [[0.6, 1.05, 4.6], [0.6, 0.62, -0.6], 40], [[0.4, 1.0, 4.0], [0.4, 0.62, -0.6], 40]],
  [M.cabeza - 0.05, 'cuarto', [[0.2, 1.0, 3.4], [0.2, 0.7, -0.6], 40], [[0.15, 1.0, 3.2], [0.15, 0.72, -0.6], 40]],
  [M.e2, 'terraza', [[0.4, 1.0, 4.4], [0.4, 0.66, -0.7], 40], [[0.45, 1.0, 4.0], [0.45, 0.68, -0.7], 40]],
  [M.rec2 - 0.05, 'terraza', [[0.2, 1.05, 3.6], [0.2, 0.7, -0.6], 40], [[0.3, 1.05, 3.3], [0.3, 0.72, -0.6], 40]],
  [M.e3, 'estudio', [[0.0, 1.05, 4.4], [0.0, 0.62, -0.6], 40], [[0.1, 1.05, 4.0], [0.1, 0.64, -0.6], 40]],
  [M.e4, 'calle', [[-0.2, 1.05, 4.8], [-0.2, 0.75, -1.2], 40], [[0.1, 1.05, 4.4], [0.1, 0.78, -1.2], 40]],
  [M.salto - 0.05, 'calle', [[0.2, 1.05, 4.2], [0.2, 0.85, -1.0], 40], [[0.2, 1.0, 3.9], [0.2, 0.88, -1.0], 40]],
];
const { cuadro3D, CORTES } = montarTomas({ SET, CX, TOMAS, DUR });
const TITULOS = [
  [0.3, M.e2 - 0.1, ['¿GRABARME?'], new Set(['GRABARME'])],
  [M.e2 + 0.15, M.e3 - 0.1, ['ME ANIMO'], new Set(['ANIMO'])],
  [M.e3 + 0.15, M.e4 - 0.1, ['LO PUBLICO'], new Set(['PUBLICO'])],
  [M.e4 + 0.15, 1e9, ['¡ME FUE BIEN!'], new Set(['BIEN'])],
];
const encima = crearEncima({ CORTES, TITULOS, subs: () => {} });
fotografo({ out, gl, renderer, scene, cam }, cuadro3D, encima);
