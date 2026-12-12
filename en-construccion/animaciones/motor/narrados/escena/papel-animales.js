// Animales de papel (12-dic-2026): gato, perro y pájaros de perfil para dar vida al fondo («todo el tiempo tiene que
// estar pasando algo»). Recortes con borde blanco como la gente de papel. Miran a la derecha; espejo = mira a la izquierda.
// pon(x, y, z, pose, mira, salto): y = altura del piso o de la superficie donde están parados (nada de patas metidas).
import { C, lienzo } from './papel-kit.js';
import { tinta, circulo, recorte } from './papel-mundo.js';

const LOOK = {
  gato: { col: '#e39a4c', osc: '#b8702c', claro: '#fbf3e4' },
  perro: { col: '#c98a52', osc: '#8a5a34', claro: '#f4e6cf' },
};
function pata(x, hx, hy, largo, ang, col) {
  x.save(); x.translate(hx, hy); x.rotate(ang); x.fillStyle = col; x.beginPath(); x.roundRect(-11, -6, 22, largo + 6, 10); x.fill(); x.stroke(); x.restore();
}
function cuadrupedo(tipo, pose) {
  const W = 360, H = 260, o = LOOK[tipo], gato = tipo === 'gato';
  return lienzo(W, H, x => {
    tinta(x, 7);
    const piso = H - 14, sentado = pose === 'sentado', eriz = pose === 'erizado', f = pose === 'camina1' ? -1 : 1;
    const alto = eriz ? 92 : gato ? 70 : 82;            // de la panza al piso
    const by = piso - alto - 34, cx = 165;
    // cola
    x.save(); x.lineCap = 'round';
    x.beginPath();
    if (sentado) { x.moveTo(110, piso - 18); x.quadraticCurveTo(60, piso - 10, 70, piso - 60); }
    else if (gato) { x.moveTo(82, by + 8); x.quadraticCurveTo(eriz ? 70 : 40, eriz ? by - 90 : by - 40, eriz ? 80 : 58, eriz ? by - 120 : by - 92); }
    else { x.moveTo(80, by + 6); x.quadraticCurveTo(50, by - 30, 62, by - 52); }
    x.strokeStyle = C.tinta; x.lineWidth = gato ? 26 : 24; x.stroke(); x.strokeStyle = o.col; x.lineWidth = gato ? 13 : 12; x.stroke(); x.restore();
    tinta(x, 7);
    if (sentado) {
      x.fillStyle = o.col; x.beginPath(); x.ellipse(150, piso - 62, 62, 66, -0.2, 0, Math.PI * 2); x.fill(); x.stroke();
      x.fillStyle = o.claro; x.beginPath(); x.ellipse(178, piso - 66, 26, 44, -0.2, 0, Math.PI * 2); x.fill();
      pata(x, 190, piso - 70, 64, 0, o.col); pata(x, 168, piso - 66, 60, 0, o.col);
      x.fillStyle = o.col; x.beginPath(); x.ellipse(118, piso - 26, 46, 26, 0, 0, Math.PI * 2); x.fill(); x.stroke();
    } else {
      const sw = pose === 'erizado' ? 0 : 0.35 * f;
      pata(x, 112, by + 30, alto + 6, sw, o.osc); pata(x, 222, by + 30, alto + 6, -sw, o.osc);         // patas de atrás (lejos)
      x.fillStyle = o.col; x.beginPath();
      if (eriz) { x.moveTo(80, by + 40); x.quadraticCurveTo(160, by - 70, 250, by + 30); x.quadraticCurveTo(170, by + 70, 80, by + 40); }
      else x.ellipse(cx, by + 20, 98, 40, 0, 0, Math.PI * 2);
      x.fill(); x.stroke();
      if (eriz) { x.beginPath(); for (let i = 0; i <= 8; i++) { const u = i / 8, px = 95 + u * 140, py = by + 32 - Math.sin(u * Math.PI) * 78; x.moveTo(px, py); x.lineTo(px - 6, py - 22); } x.stroke(); }
      x.fillStyle = o.claro; x.beginPath(); x.ellipse(cx + 10, by + 40, 60, 14, 0, 0, Math.PI * 2); x.fill();
      pata(x, 128, by + 34, alto + 2, -sw, o.col); pata(x, 238, by + 34, alto + 2, sw, o.col);        // patas de adelante (cerca)
    }
    // cabeza
    const hx = sentado ? 200 : eriz ? 262 : 268, hy = sentado ? piso - 142 : eriz ? by - 6 : by - 22;
    x.fillStyle = o.col;
    if (gato) {
      for (const s of [-1, 1]) { x.beginPath(); x.moveTo(hx + s * 34 - 14, hy - 26); x.lineTo(hx + s * 30, hy - 74); x.lineTo(hx + s * 30 + 22, hy - 30); x.closePath(); x.fill(); x.stroke(); }
      circulo(x, hx, hy, 46); x.fill(); x.stroke();
    } else {
      circulo(x, hx, hy, 48); x.fill(); x.stroke();
      x.beginPath(); x.ellipse(hx + 44, hy + 14, 34, 22, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.fillStyle = o.osc; x.beginPath(); x.ellipse(hx - 22, hy + 6, 18, 40, 0.35, 0, Math.PI * 2); x.fill(); x.stroke();
      x.fillStyle = C.tinta; circulo(x, hx + 76, hy + 8, 9); x.fill();
    }
    x.fillStyle = C.tinta;
    if (eriz) { circulo(x, hx + 16, hy - 6, 11); x.fill(); x.fillStyle = '#fff'; circulo(x, hx + 16, hy - 6, 5); x.fill(); }
    else { circulo(x, hx + 18, hy - 8, 7); x.fill(); }
    if (gato) {
      x.fillStyle = '#e2707a'; x.beginPath(); x.moveTo(hx + 40, hy + 6); x.lineTo(hx + 50, hy + 6); x.lineTo(hx + 45, hy + 13); x.closePath(); x.fill();
      x.lineWidth = 3; x.beginPath(); for (const d of [-4, 4]) { x.moveTo(hx + 38, hy + 14 + d); x.lineTo(hx + 76, hy + 10 + d * 2.4); } x.stroke();
      if (eriz) { x.fillStyle = '#6b1d1f'; x.beginPath(); x.ellipse(hx + 34, hy + 26, 10, 8, 0, 0, Math.PI * 2); x.fill(); }
    }
  });
}
function ave(pose, color) {
  return lienzo(170, 120, x => {
    tinta(x, 6); x.fillStyle = color;
    x.beginPath(); x.ellipse(80, 70, 44, 26, 0, 0, Math.PI * 2); x.fill(); x.stroke();
    circulo(x, 120, 50, 20); x.fill(); x.stroke();
    x.fillStyle = '#e8a33a'; x.beginPath(); x.moveTo(138, 46); x.lineTo(160, 54); x.lineTo(138, 60); x.closePath(); x.fill(); x.stroke();
    x.fillStyle = C.tinta; circulo(x, 124, 46, 4); x.fill();
    x.fillStyle = color; x.beginPath();
    if (pose === 'arriba') { x.moveTo(60, 62); x.lineTo(70, 4); x.lineTo(100, 60); }
    else if (pose === 'abajo') { x.moveTo(60, 72); x.lineTo(66, 116); x.lineTo(100, 74); }
    else { x.moveTo(50, 66); x.quadraticCurveTo(70, 50, 104, 70); x.lineTo(56, 84); }
    x.closePath(); x.fill(); x.stroke();
    if (pose === 'parado') { x.strokeStyle = '#e8a33a'; x.lineWidth = 5; x.beginPath(); x.moveTo(76, 94); x.lineTo(74, 116); x.moveTo(92, 94); x.lineTo(94, 116); x.stroke(); }
  });
}
function conjunto(g, lienzos, alto) {
  const m = Object.fromEntries(Object.entries(lienzos).map(([p, cv]) => { const r = recorte(g, cv, alto, [0, 0, 0], 0, 8); r.visible = false; return [p, r]; }));
  return {
    pon(x, y, z, pose, mira = 1, salto = 0, giro = 0) {
      for (const [p, r] of Object.entries(m)) r.visible = p === pose;
      const r = m[pose]; r.position.set(x, y + alto / 2 + salto, z); r.scale.x = mira; r.rotation.z = giro;
    },
    oculta() { for (const r of Object.values(m)) r.visible = false; },
  };
}
// tipo: 'gato' | 'perro'; poses: camina0, camina1, sentado, erizado
export const crearAnimal = (g, tipo, alto) => conjunto(g, Object.fromEntries(['camina0', 'camina1', 'sentado', 'erizado'].map(p => [p, cuadrupedo(tipo, p)])), alto);
// poses: arriba, abajo (vuela), parado
export const crearAve = (g, alto, color = '#9aa3ad') => conjunto(g, Object.fromEntries(['arriba', 'abajo', 'parado'].map(p => [p, ave(p, color)])), alto);
export const paso = (t, f = 6) => Math.floor(t * f) % 2 ? 'camina1' : 'camina0';
export const aleteo = (t, f = 8) => Math.floor(t * f) % 2 ? 'arriba' : 'abajo';
