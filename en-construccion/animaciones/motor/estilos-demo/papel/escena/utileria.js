// Utilería del estilo «Papel»: decorados recortados listos para montar en cualquier escena.
// Cada función regresa un lienzo 2D (ya con borde de papel) para usar con recorte(scene, lienzo, alto, pos).
import { C, azar, lienzo, conBorde } from './papel-kit.js';

export function cielo(w = 600, h = 520) {
  return lienzo(w, h, x => {
    const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#121217'); g.addColorStop(1, '#2a2a33');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = C.hueso; x.beginPath(); x.arc(w * 0.72, h * 0.26, h * 0.1, 0, Math.PI * 2); x.fill();
    for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(243,239,230,0.8)'; x.beginPath(); x.arc(azar(i) * w, azar(i + 50) * h * 0.5, 1.5 + azar(i + 9) * 2, 0, Math.PI * 2); x.fill(); }
    let xx = 0, i = 0;
    while (xx < w) {
      const bw = w * (0.08 + azar(i + 3) * 0.1), bh = h * (0.22 + azar(i + 7) * 0.32);
      x.fillStyle = i % 2 ? '#0d0d11' : '#1d1d24'; x.fillRect(xx, h - bh, bw, bh);
      for (let r = 0; r < 12; r++) for (let c = 0; c < 4; c++) {
        if (azar(i * 91 + r * 7 + c) < 0.42) continue;
        const wx = xx + bw * (0.15 + c * 0.2), wy = h - bh + 10 + r * 16;
        if (wy > h - 8) continue;
        x.fillStyle = azar(i + r * 3 + c) < 0.12 ? C.rojo : 'rgba(243,232,205,0.9)'; x.fillRect(wx, wy, bw * 0.1, 7);
      }
      xx += bw + 2; i++;
    }
  });
}

// Pared de cuarto con ventana de noche, repisa con libros y cuadro
export function paredCuarto() {
  return conBorde(lienzo(1100, 1100, x => {
    x.fillStyle = '#efe7d8'; x.strokeStyle = C.tinta; x.lineWidth = 10;
    x.beginPath(); x.roundRect(20, 20, 1060, 1060, 26); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(120,100,80,0.18)'; x.lineWidth = 4;
    for (let i = 1; i < 14; i++) { x.beginPath(); x.moveTo(20 + i * 76, 30); x.lineTo(20 + i * 76, 1070); x.stroke(); }
    x.drawImage(cielo(), 360, 150, 520, 450);
    x.strokeStyle = C.tinta; x.lineWidth = 12; x.strokeRect(360, 150, 520, 450);
    x.fillStyle = C.bordePapel; x.fillRect(612, 150, 16, 450); x.fillRect(360, 366, 520, 16); x.strokeRect(612, 150, 16, 450);
    x.fillStyle = '#8a6a4f'; x.fillRect(80, 470, 220, 22); x.strokeRect(80, 470, 220, 22);
    for (const [c, lx, lh] of [[C.rojo, 90, 120], [C.grafito, 132, 96], ['#e4d6bf', 166, 110], [C.rojo, 206, 84]]) { x.fillStyle = c; x.fillRect(lx, 470 - lh, 34, lh); x.strokeRect(lx, 470 - lh, 34, lh); }
    x.fillStyle = C.bordePapel; x.fillRect(110, 200, 150, 170); x.strokeRect(110, 200, 150, 170);
    x.fillStyle = C.rojo; x.beginPath(); x.arc(185, 285, 40, 0, Math.PI * 2); x.fill(); x.stroke();
  }), 18);
}

export function planta() {
  // 500 de ancho y corrido 40 px: la hoja de la izquierda ya no se corta en la orilla del lienzo
  return conBorde(lienzo(500, 700, x => {
    x.translate(40, 0);
    const HOJAS = [[210, 420, -0.5], [170, 330, -0.9], [250, 300, 0.6], [200, 230, -0.15], [270, 410, 0.9], [140, 430, -1.2]];
    // tallos: salen del centro de la maceta y llegan a la base de cada hoja (contorno de tinta y relleno verde)
    const tallos = HOJAS.map(([hx, hy, a], i) => {
      const bx = hx - 10 * Math.sin(a), by = hy + 10 * Math.cos(a), sx = 196 + i * 6;
      const p = new Path2D(); p.moveTo(sx, 486); p.quadraticCurveTo(sx + (bx - sx) * 0.15, by + (486 - by) * 0.55, bx, by); return p;
    });
    x.lineCap = 'round'; x.strokeStyle = C.tinta; x.lineWidth = 20; for (const p of tallos) x.stroke(p);
    x.strokeStyle = '#3b7d55'; x.lineWidth = 9; for (const p of tallos) x.stroke(p);
    x.lineWidth = 9; x.strokeStyle = C.tinta; x.fillStyle = '#2f6b4a';
    for (const [hx, hy, a] of HOJAS) {
      x.save(); x.translate(hx, hy); x.rotate(a); x.beginPath(); x.ellipse(0, -80, 46, 105, 0, 0, Math.PI * 2); x.fill(); x.stroke();
      x.beginPath(); x.moveTo(0, 10); x.lineTo(0, -150); x.stroke(); x.restore();
    }
    x.fillStyle = C.rojo; x.beginPath(); x.moveTo(110, 480); x.lineTo(310, 480); x.lineTo(285, 670); x.lineTo(135, 670); x.closePath(); x.fill(); x.stroke();
  }), 14);
}

export function tapete() {
  return conBorde(lienzo(600, 420, x => {
    x.fillStyle = C.rojo; x.strokeStyle = C.tinta; x.lineWidth = 9; x.beginPath(); x.ellipse(300, 210, 270, 180, 0, 0, Math.PI * 2); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,240,230,0.55)'; x.lineWidth = 6; x.beginPath(); x.ellipse(300, 210, 200, 128, 0, 0, Math.PI * 2); x.stroke();
  }), 12);
}

// Tripié con celular y aro de luz. dibujar(prendido, grabando) repinta el mismo lienzo con borde.
// centroAro: altura del centro del aro como fracción del alto del lienzo con borde (para la luz).
export function tripieConAro() {
  const base = lienzo(420, 1060), conB = conBorde(base, 14);
  const dibujar = (on, rec) => {
    const x = base.getContext('2d'); x.clearRect(0, 0, 420, 1060);
    x.strokeStyle = C.tinta; x.lineWidth = 9; x.lineJoin = 'round'; x.fillStyle = C.grafito;
    for (const [pie, punta] of [[70, 96], [350, 324]]) { x.beginPath(); x.moveTo(210, 440); x.lineTo(pie, 1030); x.lineTo(punta, 1030); x.closePath(); x.fill(); x.stroke(); }
    x.beginPath(); x.roundRect(196, 300, 28, 740, 10); x.fill(); x.stroke();
    x.lineWidth = 34; x.strokeStyle = on ? '#fffaf0' : '#cfc8bb'; x.beginPath(); x.arc(210, 210, 150, 0, Math.PI * 2); x.stroke();
    x.lineWidth = 9; x.strokeStyle = C.tinta; x.beginPath(); x.arc(210, 210, 169, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.arc(210, 210, 131, 0, Math.PI * 2); x.stroke();
    x.fillStyle = C.tinta; x.beginPath(); x.roundRect(160, 110, 100, 200, 18); x.fill();
    x.fillStyle = on ? '#2b2b33' : '#3a3a42'; x.beginPath(); x.roundRect(170, 122, 80, 176, 10); x.fill();
    if (rec) { x.fillStyle = C.rojo; x.beginPath(); x.arc(210, 150, 13, 0, Math.PI * 2); x.fill(); }
    conBorde(base, 14, conB);
  };
  dibujar(false, false);
  return { lienzo: conB, dibujar, centroAro: 1 - (14 + 10 + 210) / conB.height };
}
