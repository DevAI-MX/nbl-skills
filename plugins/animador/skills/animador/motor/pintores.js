// Pintores: la misma figura, dibujada con el oficio de cada estilo. Los dibujos (personaje, objetos, lugares)
// solo dicen formas y colores; el pintor pone contorno, volumen, luz o plumón.
import { TAU, azar, claro, oscuro, alfa, tinte, LETRAS, brillo } from './nucleo.js';

export class Pintor {
  constructor(x, marca, o = {}) { this.x = x; this.marca = marca; this.t = 0; this.letra = LETRAS.base; this.peso = 800; Object.assign(this, o); }
  con(x) { const p = Object.create(this); p.x = x; return p; }
  // --- figuras cómodas; todas pasan por fig() ---
  cam(f) { const q = new Path2D(); f(q); return q; }
  fig(f, c, o = {}) { const q = f instanceof Path2D ? f : this.cam(f); this.pinta(q, c, o); return q; }
  rr(x, y, w, h, r, c, o = {}) { return this.fig(q => q.roundRect(x, y, w, h, r), c, { caja: [x, y, w, h], ...o }); }
  cir(x, y, r, c, o = {}) { return this.fig(q => q.arc(x, y, r, 0, TAU), c, { caja: [x - r, y - r, r * 2, r * 2], redondo: true, ...o }); }
  eli(x, y, a, b, c, o = {}) { return this.fig(q => q.ellipse(x, y, a, b, o.g || 0, 0, TAU), c, { caja: [x - a, y - b, a * 2, b * 2], redondo: true, ...o }); }
  pol(pts, c, o = {}) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), a = Math.min(...xs), b = Math.min(...ys);
    return this.fig(q => { pts.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p)); q.closePath(); }, c, { caja: [a, b, Math.max(...xs) - a, Math.max(...ys) - b], ...o });
  }
  lin(pts, c, w = 6, o = {}) { this.trazo(pts instanceof Path2D ? pts : this.cam(q => typeof pts === 'function' ? pts(q) : pts.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p))), c, w, o); }
  txt(s, x, y, tam, c, o = {}) {
    const k = this.x; k.save(); k.textAlign = o.a || 'center'; k.textBaseline = 'middle';
    k.font = `${o.peso || this.peso} ${tam}px ${o.letra || this.letra}`;
    if (o.max) { const w = k.measureText(s).width; if (w > o.max) k.font = `${o.peso || this.peso} ${tam * o.max / w}px ${o.letra || this.letra}`; }
    k.fillStyle = this.colorTexto ? this.colorTexto(c) : c; k.fillText(s, x, y); k.restore();
  }
  mide(s, tam) { const k = this.x; k.save(); k.font = `700 ${tam}px ${this.letra}`; const w = k.measureText(s).width; k.restore(); return w; }
  // --- lo que cambia cada estilo ---
  pinta(q, c) { this.x.fillStyle = c; this.x.fill(q); }
  trazo(q, c, w) { const x = this.x; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = c; x.lineWidth = w; x.stroke(q); }
  // miembro (brazo, pierna, cola): línea gruesa con contorno
  miembro(pts, c, w, o = {}) { this.trazo(this.cam(q => pts.forEach((p, i) => i ? q.lineTo(...p) : q.moveTo(...p))), c, w, o); }
  sombra(x, y, a, b, k = 0.28) { const c = this.x; c.save(); c.fillStyle = `rgba(10,8,20,${k})`; c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); c.fill(); c.restore(); }
}

// Contorno de tinta y sombra plana: caricatura y papel.
export class Tinta extends Pintor {
  constructor(x, marca, o) { super(x, marca, { tinta: '#1b1720', grosor: 12, sombreado: 0.14, ...o }); }
  pinta(q, c, o = {}) {
    const x = this.x, g = (o.grosor ?? this.grosor) * (o.fino ? 0.55 : 1);
    if (!o.sin) { x.lineJoin = x.lineCap = 'round'; x.strokeStyle = this.tinta; x.lineWidth = g * 2; x.stroke(q); }
    x.fillStyle = c; x.fill(q);
    if (o.caja && !o.liso && this.sombreado) {
      const [a, b, w, h] = o.caja; x.save(); x.clip(q); x.fillStyle = alfa('#140f26', this.sombreado); x.beginPath();
      if (o.redondo) { x.rect(a - 5, b - 5, w + 10, h + 10); x.ellipse(a + w * 0.40, b + h * 0.42, w * 0.56, h * 0.56, 0, 0, TAU, true); x.fill('evenodd'); }
      else { x.rect(a + w * 0.80, b, w * 0.2 + 2, h + 2); x.fill(); }
      if (this.reflejo && !o.mate) { x.fillStyle = `rgba(255,255,255,${this.reflejo})`; x.beginPath(); o.redondo ? x.ellipse(a + w * 0.3, b + h * 0.25, w * 0.14, h * 0.09, -0.5, 0, TAU) : x.rect(a + w * 0.07, b, w * 0.07, h); x.fill(); }
      x.restore();
    }
  }
  miembro(pts, c, w) {
    const x = this.x, q = this.cam(k => pts.forEach((p, i) => i ? k.lineTo(...p) : k.moveTo(...p)));
    x.lineCap = x.lineJoin = 'round'; x.strokeStyle = this.tinta; x.lineWidth = w + this.grosor * 2; x.stroke(q); x.strokeStyle = c; x.lineWidth = w; x.stroke(q);
  }
}

// 2D detallado: sin contorno, volumen con degradados, filo de luz y sombra de contacto.
export class Volumen extends Pintor {
  constructor(x, marca, o) { super(x, marca, { luz: '#fff3df', frio: '#1c1746', ...o }); }
  relleno(c, [a, b, w, h], redondo) {
    const x = this.x, g = redondo ? x.createRadialGradient(a + w * 0.34, b + h * 0.26, Math.min(w, h) * 0.04, a + w * 0.46, b + h * 0.46, Math.max(w, h) * 0.74)
      : x.createLinearGradient(a, b, a + w * 0.55, b + h);
    const k = 0.14 + 0.1 * brillo(c);
    const f = brillo(c) > 0.93 ? 0.07 : brillo(c) > 0.85 ? 0.16 : 0.34;   // el blanco no se ensucia
    g.addColorStop(0, tinte(c, this.luz, k + 0.10)); g.addColorStop(0.45, c); g.addColorStop(1, tinte(c, this.frio, f)); return g;
  }
  pinta(q, c, o = {}) {
    const x = this.x;
    if (!o.caja || o.liso) { x.fillStyle = c; x.fill(q); return; }
    const [a, b, w, h] = o.caja; x.fillStyle = this.relleno(c, o.caja, o.redondo); x.fill(q);
    if (Math.min(w, h) > 26 && !o.sinFilo) {
      x.save(); x.clip(q); x.lineJoin = 'round';
      const d = Math.min(14, Math.min(w, h) * 0.07);
      x.strokeStyle = alfa(tinte(c, '#ffffff', 0.65), 0.42); x.lineWidth = d; x.translate(d * 0.35, d * 0.35); x.stroke(q); x.translate(-d * 1.1, -d * 1.1);
      x.strokeStyle = alfa(oscuro(c, 0.55), 0.30); x.lineWidth = d * 1.2; x.stroke(q); x.restore();
    }
  }
  miembro(pts, c, w) {
    const x = this.x, q = this.cam(k => pts.forEach((p, i) => i ? k.lineTo(...p) : k.moveTo(...p))); x.lineCap = x.lineJoin = 'round';
    x.strokeStyle = oscuro(c, 0.32); x.lineWidth = w; x.stroke(q);
    x.save(); x.translate(-w * 0.07, -w * 0.05); x.strokeStyle = c; x.lineWidth = w * 0.84; x.stroke(q);
    x.translate(-w * 0.13, -w * 0.06); x.strokeStyle = alfa(claro(c, 0.5), 0.5); x.lineWidth = w * 0.26; x.stroke(q); x.restore();
  }
  sombra(x, y, a, b, k = 0.42) { const c = this.x, g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(8,6,24,${k})`); g.addColorStop(1, 'rgba(8,6,24,0)'); c.save(); c.translate(x, y); c.scale(a * 1.25, b * 1.35); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, TAU); c.fill(); c.restore(); }
}

// Pixel: color plano y contorno oscuro del mismo tono; el escalón lo pone después la rejilla.
export class Pixel extends Pintor {
  // la letra de pixel solo se ve limpia en múltiplos de 8 y pegada a la rejilla
  ajusta(s, tam, max) { const k = this.x, e = k.getTransform().a; let T = Math.max(8, Math.round(tam * e / 8) * 8); for (; T > 8; T -= 8) { k.font = `400 ${T}px ${LETRAS.pixel}`; if (!max || k.measureText(s).width <= max * e) break; } k.font = `400 ${T}px ${LETRAS.pixel}`; return T; }
  mide(s, tam) { const k = this.x; k.save(); this.ajusta(s, tam); const w = k.measureText(s).width / k.getTransform().a; k.restore(); return w; }
  txt(s, x, y, tam, c, o = {}) { const k = this.x, m = k.getTransform(); k.save(); const T = this.ajusta(s, tam, o.max), w = k.measureText(s).width, X = m.a * x + m.c * y + m.e, Y = m.b * x + m.d * y + m.f; k.setTransform(1, 0, 0, 1, 0, 0); k.textAlign = 'left'; k.textBaseline = 'alphabetic'; k.fillStyle = c; k.fillText(s, Math.round(X - (o.a === 'left' ? 0 : o.a === 'right' ? w : w / 2)), Math.round(Y + T * 0.32)); k.restore(); }
  constructor(x, marca, o) { super(x, marca, { letra: LETRAS.pixel, peso: 400, grosor: 5.2, ...o }); }
  pinta(q, c, o = {}) {
    const x = this.x;
    if (!o.sin) { x.lineJoin = 'miter'; x.strokeStyle = oscuro(c, 0.66); x.lineWidth = this.grosor * 2 * (o.fino ? 0.6 : 1); x.stroke(q); }
    x.fillStyle = c; x.fill(q);
    if (o.caja && !o.liso) {
      const [a, b, w, h] = o.caja; x.save(); x.clip(q); x.fillStyle = oscuro(c, 0.26);
      if (o.redondo) { x.beginPath(); x.rect(a - 5, b - 5, w + 10, h + 10); x.ellipse(a + w * 0.42, b + h * 0.40, w * 0.54, h * 0.54, 0, 0, TAU, true); x.fill('evenodd'); } else { x.fillRect(a + w * 0.78, b, w, h); }
      x.fillStyle = claro(c, 0.24); if (o.redondo) { x.beginPath(); x.ellipse(a + w * 0.30, b + h * 0.2, w * 0.15, h * 0.08, 0, 0, TAU); x.fill(); } else x.fillRect(a, b, w, Math.min(10, h * 0.12)); x.restore();
    }
  }
  miembro(pts, c, w) { const x = this.x, q = this.cam(k => pts.forEach((p, i) => i ? k.lineTo(...p) : k.moveTo(...p))); x.lineCap = 'butt'; x.lineJoin = 'round'; x.lineCap = 'round'; x.strokeStyle = oscuro(c, 0.66); x.lineWidth = w + this.grosor * 2; x.stroke(q); x.strokeStyle = c; x.lineWidth = w; x.stroke(q); }
}

// Monigotes de luz: solo línea que brilla sobre fondo oscuro. El relleno tapa lo de atrás.
export class Luz extends Pintor {
  constructor(x, marca, o) { super(x, marca, { fondo: '#07080d', claro: '#fffdf6', grosor: 9, peso: 700, ...o }); }
  tono(c, o) { return o.acento ? this.marca.acento : this.claro; }
  brilla(q, c, w) {
    const x = this.x; x.lineCap = x.lineJoin = 'round'; x.save();
    x.strokeStyle = alfa(c, 0.10); x.lineWidth = w * 5.5; x.stroke(q); x.strokeStyle = alfa(c, 0.20); x.lineWidth = w * 2.8; x.stroke(q);
    x.strokeStyle = c; x.lineWidth = w; x.stroke(q); x.restore();
  }
  pinta(q, c, o = {}) {
    const x = this.x; if (o.lleno) { x.save(); x.shadowColor = this.tono(c, o); x.shadowBlur = 34; x.fillStyle = this.tono(c, o); x.fill(q); x.restore(); return; }
    x.fillStyle = this.fondo; x.fill(q); if (!o.sin) this.brilla(q, this.tono(c, o), this.grosor * (o.fino ? 0.6 : 1));
  }
  trazo(q, c, w, o = {}) { this.brilla(q, this.tono(c, o), Math.min(w, this.grosor)); }
  miembro(pts) { this.brilla(this.cam(k => pts.forEach((p, i) => i ? k.lineTo(...p) : k.moveTo(...p))), this.claro, this.grosor * 1.25); }
  colorTexto(c) { return c === this.marca.acento ? c : this.claro; }
  sombra() {}
}

// Plumón de pizarrón: línea que tiembla un poco (a 6 cuadros por segundo) y color rayado dentro.
export class Plumon extends Pintor {
  constructor(x, marca, o) { super(x, marca, { tinta: '#23252b', grosor: 8, raya: true, letra: LETRAS.mano, peso: 400, ...o }); }
  tiembla(f, n = 2) {
    const x = this.x, paso = Math.floor(this.t * 6);
    for (let i = 0; i < n; i++) { const k = paso * 7.3 + i * 3.1; x.save(); x.translate((azar(k) - 0.5) * 5, (azar(k + 1) - 0.5) * 5); x.rotate((azar(k + 2) - 0.5) * 0.004); f(i); x.restore(); }
  }
  pinta(q, c, o = {}) {
    const x = this.x; x.fillStyle = o.fondo || '#fdfdfb'; x.fill(q);
    if (o.caja && !o.liso && !o.sinRaya) {
      const [a, b, w, h] = o.caja, col = c; x.save(); x.clip(q); x.strokeStyle = alfa(col, o.acento ? 0.95 : 0.55); x.lineWidth = 9; x.beginPath();
      for (let d = -h; d < w + h; d += 17) { x.moveTo(a + d, b + h + 4); x.lineTo(a + d + h, b - 4); } x.stroke(); x.restore();
    } else if (o.liso || o.lleno) { x.fillStyle = c; x.fill(q); }
    if (!o.sin) { x.lineCap = x.lineJoin = 'round'; this.tiembla(i => { x.strokeStyle = this.tinta; x.globalAlpha = i ? 0.55 : 1; x.lineWidth = this.grosor * (o.fino ? 0.65 : 1) * (i ? 0.6 : 1); x.stroke(q); }); x.globalAlpha = 1; }
  }
  trazo(q, c, w) { const x = this.x; x.lineCap = x.lineJoin = 'round'; this.tiembla(i => { x.strokeStyle = c; x.globalAlpha = i ? 0.5 : 1; x.lineWidth = Math.min(w, 16) * (i ? 0.6 : 1); x.stroke(q); }); x.globalAlpha = 1; }
  miembro(pts, c, w) {
    const x = this.x, q = this.cam(k => pts.forEach((p, i) => i ? k.lineTo(...p) : k.moveTo(...p))); x.lineCap = x.lineJoin = 'round';
    this.tiembla(i => { if (i) return; x.strokeStyle = this.tinta; x.lineWidth = w * 0.8 + this.grosor * 1.6; x.stroke(q); x.strokeStyle = tinte(c, '#ffffff', 0.35); x.lineWidth = w * 0.8; x.stroke(q); });
  }
  sombra() {}
}
