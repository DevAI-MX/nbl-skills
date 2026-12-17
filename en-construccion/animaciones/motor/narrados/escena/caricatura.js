// Kit 2D de caricatura plana (estilo de la referencia de la pluma, @bythegenmedia): oficina de noche con ventanales y
// ciudad morada, escritorio de madera, lámpara verde y personajes de cabeza grande sentados en sillas de oficina.
// Todo se dibuja con Canvas 2D en coordenadas de mundo 1080x1920; la cámara es una transformación (centro y zoom).
// Personajes propios: ninguno se parece a actores reales.

export const W = 1080, H = 1920;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const tramo = (t, a, b) => clamp((t - a) / (b - a));
export const suave = k => k * k * (3 - 2 * k);
export const resorte = (t, w = 14, z = 0.42) => t <= 0 ? 0 : 1 - Math.exp(-z * w * t) * Math.cos(w * Math.sqrt(1 - z * z) * t);
export function azar(semilla) { let s = semilla >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
export const lienzo = (w, h, pinta) => { const c = document.createElement('canvas'); c.width = w; c.height = h; if (pinta) pinta(c.getContext('2d'), w, h); return c; };
const mezcla = (a, b, k) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)); const A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
export const oscuro = (c, k = 0.25) => mezcla(c, '#000000', k);
export const claro = (c, k = 0.25) => mezcla(c, '#ffffff', k);

export function rrect(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }

// ---------- fondo: ventanal, ciudad, lambrín y piso (se dibuja una vez) ----------
export function fondoOficina(ancho = 1600) {
  const off = (ancho - W) / 2;
  return { off, img: lienzo(ancho, H, (x, w, h) => {
    const cielo = x.createLinearGradient(0, 60, 0, 1110);
    cielo.addColorStop(0, '#2b1648'); cielo.addColorStop(0.42, '#7a2c78'); cielo.addColorStop(0.78, '#c8447a'); cielo.addColorStop(1, '#f2875a');
    x.fillStyle = cielo; x.fillRect(0, 0, w, 1110);
    const r = azar(7);
    for (const [capa, color, ventana, base, alto] of [[0, '#5a2f7e', '#f7c46b', 1110, 560], [1, '#3a1f5e', '#ffd987', 1110, 420]]) {
      let px = -40;
      while (px < w) {
        const bw = 90 + r() * 120, bh = alto * (0.45 + r() * 0.75), top = base - bh;
        x.fillStyle = color; x.fillRect(px, top, bw, bh);
        if (r() < 0.35) { x.fillRect(px + bw * 0.35, top - 60, bw * 0.3, 60); x.fillRect(px + bw * 0.48, top - 110, 5, 50); }
        x.fillStyle = ventana;
        for (let wy = top + 16; wy < base - 20; wy += 26) for (let wx = px + 10; wx < px + bw - 12; wx += 20) if (r() < (capa ? 0.42 : 0.3)) x.fillRect(wx, wy, 9, 12);
        px += bw + (capa ? 4 : 18);
      }
    }
    // marco del ventanal: travesaño de arriba, parteluces y antepecho (verde azulado)
    const marco = '#2f6d72', marcoC = '#3f8a8e';
    x.fillStyle = '#1d1430'; x.fillRect(0, 0, w, 60);
    x.fillStyle = marco; x.fillRect(0, 170, w, 46); x.fillStyle = marcoC; x.fillRect(0, 170, w, 10);
    for (let mx = 40; mx < w; mx += 340) { x.fillStyle = marco; x.fillRect(mx, 0, 34, 1110); x.fillStyle = marcoC; x.fillRect(mx, 0, 8, 1110); }
    for (let mx = 210; mx < w; mx += 340) { x.fillStyle = 'rgba(47,109,114,0.85)'; x.fillRect(mx, 216, 10, 894); }
    const vidrio = x.createLinearGradient(0, 0, w, 1110); vidrio.addColorStop(0, 'rgba(255,255,255,0.05)'); vidrio.addColorStop(0.5, 'rgba(255,255,255,0)'); vidrio.addColorStop(1, 'rgba(255,255,255,0.04)');
    x.fillStyle = vidrio; x.fillRect(0, 0, w, 1110);
    // antepecho
    x.fillStyle = marco; x.fillRect(0, 1060, w, 56); x.fillStyle = marcoC; x.fillRect(0, 1060, w, 12);
    // lambrín de madera
    const mad = x.createLinearGradient(0, 1116, 0, 1500); mad.addColorStop(0, '#8a3f1c'); mad.addColorStop(1, '#5d2a14');
    x.fillStyle = mad; x.fillRect(0, 1116, w, 400);
    for (let mx = 20; mx < w; mx += 260) { x.strokeStyle = 'rgba(255,190,140,0.18)'; x.lineWidth = 6; x.strokeRect(mx, 1150, 220, 300); x.strokeStyle = 'rgba(0,0,0,0.22)'; x.lineWidth = 4; x.strokeRect(mx + 6, 1156, 220, 300); }
    x.fillStyle = '#4a200e'; x.fillRect(0, 1490, w, 26);
    // piso de duela
    const ra = azar(11);
    for (let py = 1516; py < h; py += 34) {
      let px = -ra() * 200;
      while (px < w) { const pw = 160 + ra() * 220; x.fillStyle = ['#b9592a', '#c4652f', '#a94e24', '#cf7236'][Math.floor(ra() * 4)]; x.fillRect(px, py, pw - 3, 31); px += pw; }
    }
    const sombra = x.createLinearGradient(0, 1516, 0, 1640); sombra.addColorStop(0, 'rgba(40,10,0,0.45)'); sombra.addColorStop(1, 'rgba(40,10,0,0)');
    x.fillStyle = sombra; x.fillRect(0, 1516, w, 124);
  }) };
}

// ---------- escritorio y lámpara ----------
export function escritorio(x, cx, top, ancho = 470) {
  const l = cx - ancho / 2;
  const frente = x.createLinearGradient(0, top, 0, top + 330); frente.addColorStop(0, '#8b3e1a'); frente.addColorStop(1, '#5e2810');
  x.fillStyle = frente; rrect(x, l + 18, top + 24, ancho - 36, 300, 10); x.fill();
  x.strokeStyle = '#4a1f0c'; x.lineWidth = 5; x.stroke();
  // cajones
  for (const [a, b] of [[top + 60, 150], [top + 224, 80]]) { rrect(x, l + 52, a, ancho - 104, b, 8); x.fillStyle = '#7a3516'; x.fill(); x.strokeStyle = '#a2552a'; x.lineWidth = 4; x.stroke(); x.fillStyle = '#e8b54a'; rrect(x, cx - 34, a + b / 2 - 6, 68, 12, 6); x.fill(); }
  // cubierta
  const cub = x.createLinearGradient(0, top - 6, 0, top + 30); cub.addColorStop(0, '#b0582a'); cub.addColorStop(1, '#7c3615');
  x.fillStyle = cub; rrect(x, l, top - 6, ancho, 34, 8); x.fill(); x.strokeStyle = '#4a1f0c'; x.lineWidth = 4; x.stroke();
  x.fillStyle = 'rgba(255,220,170,0.25)'; x.fillRect(l + 10, top - 3, ancho - 20, 5);
}
export function lampara(x, cx, top, prendida = 1) {
  if (prendida > 0) {
    const g = x.createRadialGradient(cx, top - 70, 10, cx, top + 10, 260);
    g.addColorStop(0, `rgba(255,240,170,${0.42 * prendida})`); g.addColorStop(1, 'rgba(255,240,170,0)');
    x.fillStyle = g; x.beginPath(); x.moveTo(cx - 70, top - 80); x.lineTo(cx + 70, top - 80); x.lineTo(cx + 230, top); x.lineTo(cx - 230, top); x.closePath(); x.fill();
  }
  x.fillStyle = '#d8a63c'; x.fillRect(cx - 5, top - 92, 10, 86); rrect(x, cx - 40, top - 14, 80, 14, 6); x.fill();
  const pant = x.createLinearGradient(0, top - 150, 0, top - 78); pant.addColorStop(0, '#38b26a'); pant.addColorStop(1, '#16683b');
  x.fillStyle = pant; x.beginPath(); x.moveTo(cx - 92, top - 78); x.quadraticCurveTo(cx - 80, top - 150, cx, top - 152); x.quadraticCurveTo(cx + 80, top - 150, cx + 92, top - 78); x.closePath(); x.fill();
  x.strokeStyle = '#0f4a2a'; x.lineWidth = 4; x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(cx - 34, top - 126, 26, 9, -0.4, 0, Math.PI * 2); x.fill();
  x.fillStyle = `rgba(255,246,190,${0.6 + 0.4 * prendida})`; x.beginPath(); x.ellipse(cx, top - 78, 88, 8, 0, 0, Math.PI * 2); x.fill();
}

// ---------- pluma fuente ----------
export function pluma(x, px, py, ang, largo = 170, brillo = 0) {
  x.save(); x.translate(px, py); x.rotate(ang);
  if (brillo > 0) {
    x.save(); x.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2 + brillo * 0.6;
      x.fillStyle = `rgba(255,236,150,${0.22 * brillo})`; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - 0.09) * 900, Math.sin(a - 0.09) * 900); x.lineTo(Math.cos(a + 0.09) * 900, Math.sin(a + 0.09) * 900); x.closePath(); x.fill();
    }
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 200); g.addColorStop(0, `rgba(255,250,210,${0.9 * brillo})`); g.addColorStop(1, 'rgba(255,240,170,0)');
    x.fillStyle = g; x.beginPath(); x.arc(0, 0, 200, 0, Math.PI * 2); x.fill(); x.restore();
  }
  const L = largo, R = largo * 0.075;
  x.fillStyle = '#d9a640'; x.beginPath(); x.moveTo(L * 0.5, -R * 0.7); x.lineTo(L * 0.66, 0); x.lineTo(L * 0.5, R * 0.7); x.closePath(); x.fill();
  x.strokeStyle = '#7a5410'; x.lineWidth = 2; x.beginPath(); x.moveTo(L * 0.5, 0); x.lineTo(L * 0.62, 0); x.stroke();
  const cuerpo = x.createLinearGradient(0, -R, 0, R); cuerpo.addColorStop(0, '#4a4a52'); cuerpo.addColorStop(0.35, '#16161a'); cuerpo.addColorStop(1, '#050507');
  x.fillStyle = cuerpo; rrect(x, -L * 0.5, -R, L, R * 2, R); x.fill();
  x.fillStyle = '#e2b24a'; x.fillRect(-L * 0.1, -R, L * 0.06, R * 2); x.fillRect(L * 0.44, -R, L * 0.05, R * 2);
  x.fillStyle = 'rgba(255,255,255,0.3)'; rrect(x, -L * 0.45, -R * 0.7, L * 0.85, R * 0.35, R * 0.2); x.fill();
  x.restore();
}

// ---------- personajes ----------
// lado: 1 mira a la derecha, -1 a la izquierda. Origen en la cadera (asiento). Cabeza en y = -330.
export const PERSONAS = {
  vendedor: { piel: '#f1c39c', traje: '#e3a51c', corbata: '#1e9a8a', pelo: 'corto', colorPelo: '#3a2314' },
  sabe: { piel: '#c98d62', traje: '#1fa3b3', corbata: '#f2c14e', pelo: 'corto', colorPelo: '#16110e' },
  jefe: { piel: '#e9b58c', traje: '#23346e', corbata: '#d62828', pelo: 'canoso', colorPelo: '#c7cad1', cejas: '#8e9199' },
  clienta: { piel: '#f0c6a3', traje: '#e65a9b', corbata: null, pelo: 'bob', colorPelo: '#7a3aa2' },
};

function silla(x, lado) {
  const sx = -lado * 26;
  x.fillStyle = '#2b2b30'; x.fillRect(-10, 40, 20, 290);
  x.strokeStyle = '#2b2b30'; x.lineWidth = 14; x.lineCap = 'round';
  for (const d of [-1, -0.4, 0.4, 1]) { x.beginPath(); x.moveTo(0, 320); x.lineTo(d * 120, 345); x.stroke(); }
  x.fillStyle = '#111'; for (const d of [-1, -0.4, 0.4, 1]) { x.beginPath(); x.arc(d * 120, 352, 15, 0, Math.PI * 2); x.fill(); }
  const resp = x.createLinearGradient(sx - 120, 0, sx + 120, 0); resp.addColorStop(0, '#5a220c'); resp.addColorStop(0.5, '#8a3a14'); resp.addColorStop(1, '#5a220c');
  x.fillStyle = resp; rrect(x, sx - 125, -400, 250, 450, 42); x.fill(); x.strokeStyle = '#3c1606'; x.lineWidth = 6; x.stroke();
  x.strokeStyle = 'rgba(255,200,150,0.18)'; x.lineWidth = 4; rrect(x, sx - 95, -370, 190, 380, 30); x.stroke();
  x.fillStyle = '#6e2b0f'; rrect(x, -150, 10, 300, 48, 20); x.fill(); x.strokeStyle = '#3c1606'; x.lineWidth = 5; x.stroke();
}

function piernas(x, p, lado) {
  const pant = oscuro(p.traje, 0.35);
  x.strokeStyle = pant; x.lineCap = 'round'; x.lineWidth = 62;
  x.beginPath(); x.moveTo(-lado * 20, 10); x.lineTo(lado * 150, 30); x.lineTo(lado * 160, 300); x.stroke();
  x.fillStyle = '#1b1b1f'; x.beginPath(); x.ellipse(lado * 185, 318, 52, 22, 0, 0, Math.PI * 2); x.fill();
}

// sentado de 3/4 con las DOS piernas (11-dic: «la de la derecha no tiene piernas, la de la izquierda está deforme»).
// La de atrás va un poco más oscura y corrida; muslo hacia adelante, rodilla, espinilla al piso y zapato.
function piernas2(x, p, lado) {
  const pant = oscuro(p.traje, 0.35), atras = oscuro(p.traje, 0.5);
  x.lineCap = 'round'; x.lineJoin = 'round';
  for (const [c, dx, dy, rod] of [[atras, -lado * 34, -6, 118], [pant, lado * 6, 0, 138]]) {
    x.strokeStyle = oscuro(c, 0.3); x.lineWidth = 52; x.beginPath(); x.moveTo(dx, 12 + dy); x.lineTo(lado * rod + dx * 0.3, 34 + dy); x.lineTo(lado * (rod + 8) + dx * 0.3, 296 + dy); x.stroke();
    x.strokeStyle = c; x.lineWidth = 44; x.stroke();
    x.fillStyle = '#1b1b1f'; x.beginPath(); x.ellipse(lado * (rod + 30) + dx * 0.3, 312 + dy, 44, 19, 0, 0, Math.PI * 2); x.fill();
  }
}

function torso(x, p, lado, inclina) {
  x.save(); x.rotate(inclina);
  const g = x.createLinearGradient(-130, 0, 130, 0); g.addColorStop(0, claro(p.traje, 0.12)); g.addColorStop(1, oscuro(p.traje, 0.18));
  x.fillStyle = g; x.beginPath();
  x.moveTo(-120, -205); x.quadraticCurveTo(0, -238, 120, -205); x.quadraticCurveTo(150, -190, 138, -120); x.lineTo(118, 30); x.quadraticCurveTo(0, 50, -118, 30); x.lineTo(-138, -120); x.quadraticCurveTo(-150, -190, -120, -205); x.closePath(); x.fill();
  x.strokeStyle = oscuro(p.traje, 0.4); x.lineWidth = 5; x.stroke();
  // camisa y corbata (vista de 3/4: el escote se corre hacia donde mira)
  const c = lado * 18;
  x.fillStyle = '#f4f4f0'; x.beginPath(); x.moveTo(c - 46, -214); x.lineTo(c + 46, -214); x.lineTo(c, -96); x.closePath(); x.fill();
  if (p.corbata) { x.fillStyle = p.corbata; x.beginPath(); x.moveTo(c - 12, -208); x.lineTo(c + 12, -208); x.lineTo(c + 18, -120); x.lineTo(c, -96); x.lineTo(c - 18, -120); x.closePath(); x.fill(); }
  x.strokeStyle = oscuro(p.traje, 0.45); x.lineWidth = 5; x.beginPath(); x.moveTo(c - 52, -210); x.lineTo(c - 4, -86); x.moveTo(c + 52, -210); x.lineTo(c + 4, -86); x.stroke();
  x.restore();
}

function pelo(x, p, lado, frente) {
  const col = p.colorPelo, osc = oscuro(col, 0.3);
  x.fillStyle = col; x.strokeStyle = osc; x.lineWidth = 5;
  if (p.pelo === 'corto' && !frente) {
    x.beginPath(); x.moveTo(-lado * 112, -320); x.quadraticCurveTo(-lado * 120, -470, lado * 10, -462); x.quadraticCurveTo(lado * 120, -452, lado * 104, -372);
    x.quadraticCurveTo(lado * 60, -410, lado * 10, -402); x.quadraticCurveTo(-lado * 60, -398, -lado * 82, -330); x.closePath(); x.fill(); x.stroke();
  } else if (p.pelo === 'canoso' && !frente) {
    x.beginPath(); x.moveTo(-lado * 116, -300); x.quadraticCurveTo(-lado * 132, -460, -lado * 10, -468); x.quadraticCurveTo(lado * 118, -470, lado * 112, -380);
    x.quadraticCurveTo(lado * 40, -428, -lado * 30, -408); x.quadraticCurveTo(-lado * 80, -380, -lado * 86, -300); x.closePath(); x.fill(); x.stroke();
    x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 4; x.beginPath(); x.moveTo(-lado * 70, -432); x.quadraticCurveTo(0, -458, lado * 70, -428); x.stroke();
  } else if (p.pelo === 'bob') {
    if (!frente) {
      x.beginPath(); x.moveTo(-lado * 128, -230); x.quadraticCurveTo(-lado * 150, -480, lado * 10, -470); x.quadraticCurveTo(lado * 150, -470, lado * 126, -230);
      x.lineTo(lado * 96, -240); x.quadraticCurveTo(lado * 100, -380, lado * 20, -400); x.quadraticCurveTo(-lado * 90, -390, -lado * 96, -240); x.closePath(); x.fill(); x.stroke();
    } else {
      x.beginPath(); x.moveTo(-lado * 100, -380); x.quadraticCurveTo(-lado * 40, -470, lado * 80, -440); x.quadraticCurveTo(lado * 30, -400, -lado * 100, -360); x.closePath(); x.fill();
    }
  }
}

function cabeza(x, p, lado, cara) {
  const piel = p.piel, ps = oscuro(piel, 0.2);
  // oreja (del lado contrario a donde mira)
  x.fillStyle = piel; x.strokeStyle = ps; x.lineWidth = 5;
  x.beginPath(); x.ellipse(-lado * 104, -330, 22, 32, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  // cuello
  x.fillStyle = oscuro(piel, 0.12); x.fillRect(-34, -250, 68, 50);
  pelo(x, p, lado, false);
  const g = x.createRadialGradient(lado * 30, -360, 20, 0, -330, 140); g.addColorStop(0, claro(piel, 0.12)); g.addColorStop(1, oscuro(piel, 0.08));
  x.fillStyle = g; x.beginPath(); x.ellipse(0, -332, 104, 120, 0, 0, Math.PI * 2); x.fill(); x.stroke();
  // chapas
  x.fillStyle = 'rgba(230,90,90,0.22)'; x.beginPath(); x.ellipse(-lado * 50, -292, 24, 14, 0, 0, Math.PI * 2); x.ellipse(lado * 82, -294, 16, 12, 0, 0, Math.PI * 2); x.fill();
  // ojos
  const ox = lado * 18, abiertos = 1 - (cara.parpadeo || 0), mira = cara.mira ?? lado;
  for (const [ex, r] of [[ox - 42, 27], [ox + 30, 25]]) {
    x.fillStyle = '#fff'; x.strokeStyle = '#2a1a12'; x.lineWidth = 4;
    x.beginPath(); x.ellipse(ex, -350, r, r * 1.2 * Math.max(0.08, abiertos), 0, 0, Math.PI * 2); x.fill(); x.stroke();
    if (abiertos > 0.3) { x.fillStyle = '#16100c'; x.beginPath(); x.ellipse(ex + mira * 8, -346 + (cara.miraY || 0), 14, 18 * abiertos, 0, 0, Math.PI * 2); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(ex + mira * 8 + 5, -353, 5, 0, Math.PI * 2); x.fill(); }
  }
  // cejas
  const ce = cara.cejas || 'neutral', ccol = p.cejas || oscuro(p.colorPelo, 0.15);
  x.strokeStyle = ccol; x.lineWidth = 11; x.lineCap = 'round';
  const inc = ce === 'enojado' ? 1 : ce === 'preocupado' ? -1 : ce === 'arriba' ? -0.4 : 0;
  const ay = ce === 'arriba' ? -14 : 0;
  x.beginPath(); x.moveTo(ox - 66, -392 + ay - inc * 6); x.lineTo(ox - 22, -392 + ay + inc * 9); x.moveTo(ox + 8, -392 + ay + inc * 9); x.lineTo(ox + 52, -392 + ay - inc * 6); x.stroke();
  // nariz
  x.fillStyle = piel; x.strokeStyle = ps; x.lineWidth = 4;
  x.beginPath(); x.moveTo(lado * 84, -342); x.quadraticCurveTo(lado * 128, -318, lado * 118, -296); x.quadraticCurveTo(lado * 104, -282, lado * 82, -292); x.stroke(); x.fill();
  x.fillStyle = 'rgba(0,0,0,0.12)'; x.beginPath(); x.ellipse(lado * 100, -294, 9, 5, 0, 0, Math.PI * 2); x.fill();
  // boca
  const bx = lado * 38, by = -268, ab = cara.boca ?? 0;
  x.strokeStyle = '#5a1f1a'; x.lineWidth = 6; x.lineCap = 'round';
  if (cara.gesto === 'triste') { x.beginPath(); x.arc(bx, by + 18, 22, Math.PI * 1.15, Math.PI * 1.85); x.stroke(); }
  else if (ab > 0.08) {
    x.fillStyle = '#6b1d1d'; x.beginPath(); x.ellipse(bx, by + 4, 24 + ab * 6, 6 + ab * 18, 0, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = '#e56d6d'; x.beginPath(); x.ellipse(bx, by + 10 + ab * 8, 12, 4 + ab * 5, 0, 0, Math.PI); x.fill();
  } else if (cara.gesto === 'sonrisa') { x.beginPath(); x.arc(bx, by - 14, 30, Math.PI * 0.18, Math.PI * 0.82); x.stroke(); }
  else { x.beginPath(); x.moveTo(bx - 18, by + 2); x.lineTo(bx + 18, by + 2); x.stroke(); }
  if (cara.sudor) { x.fillStyle = '#8fd3ff'; x.beginPath(); x.moveTo(-lado * 70, -420); x.quadraticCurveTo(-lado * 50, -380, -lado * 70, -370); x.quadraticCurveTo(-lado * 90, -380, -lado * 70, -420); x.fill(); }
  pelo(x, p, lado, true);
}

// brazo de dos huesos: hombro -> codo -> mano (mano en coordenadas locales)
function brazo(x, p, hx, hy, mx, my, lado, objeto, gr = 1) {
  const L1 = 135, L2 = 130, dx = mx - hx, dy = my - hy, d = Math.min(L1 + L2 - 1, Math.hypot(dx, dy));
  const a = Math.atan2(dy, dx), c = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  const ea = a + c * (dx * lado >= 0 ? 1 : -1) * lado;
  const ex = hx + Math.cos(ea) * L1, ey = hy + Math.sin(ea) * L1;
  const fx = hx + Math.cos(a) * d, fy = hy + Math.sin(a) * d;
  x.lineCap = 'round'; x.lineJoin = 'round';
  x.strokeStyle = oscuro(p.traje, 0.45); x.lineWidth = 66 * gr; x.beginPath(); x.moveTo(hx, hy); x.lineTo(ex, ey); x.lineTo(fx, fy); x.stroke();
  x.strokeStyle = p.traje; x.lineWidth = 56 * gr; x.stroke();
  x.strokeStyle = '#f4f4f0'; x.lineWidth = 50 * gr; x.beginPath(); x.moveTo(fx - (fx - ex) * 0.12, fy - (fy - ey) * 0.12); x.lineTo(fx - (fx - ex) * 0.02, fy - (fy - ey) * 0.02); x.stroke();
  if (objeto) objeto(fx, fy);
  x.fillStyle = p.piel; x.strokeStyle = oscuro(p.piel, 0.25); x.lineWidth = 4;
  x.beginPath(); x.ellipse(fx, fy, 30, 26, 0, 0, Math.PI * 2); x.fill(); x.stroke();
}

// p: config del personaje; e: { x, y, s, lado, cara, manoCerca:[x,y] local, manoLejos:[x,y], objCerca(fx,fy), inclina, sinSilla, sinPiernas }
export function persona(x, p, e) {
  const lado = e.lado;
  x.save(); x.translate(e.x, e.y); x.scale(e.s, e.s);
  if (!e.sinSilla) silla(x, lado);
  if (!e.sinPiernas) (e.dosPiernas ? piernas2 : piernas)(x, p, lado);
  const ml = e.manoLejos || [lado * 150, -60], mc = e.manoCerca || [lado * 170, -40];
  brazo(x, p, -lado * 92, -186, ml[0], ml[1], lado, e.objLejos, e.grosor || 1);
  x.save(); x.translate(0, e.rebote || 0);
  torso(x, p, lado, e.inclina || 0);
  x.save(); x.rotate((e.inclina || 0) * 1.2); x.translate(e.cabezaX || 0, 0); cabeza(x, p, lado, e.cara || {}); x.restore();
  x.restore();
  if (!e.sinBrazoCerca) brazo(x, p, lado * 92, -186, mc[0], mc[1], lado, e.objCerca, e.grosor || 1);
  x.restore();
}
// solo el brazo de enfrente (para dibujarlo encima del escritorio)
export function brazoEncima(x, p, e) {
  const lado = e.lado, mc = e.manoCerca || [lado * 170, -40];
  x.save(); x.translate(e.x, e.y); x.scale(e.s, e.s); brazo(x, p, lado * 92, -186, mc[0], mc[1], lado, e.objCerca, e.grosor || 1); x.restore();
}

export const parpadeo = (t, fase = 0) => { const c = ((t + fase) % 3.7); return c < 0.12 ? Math.sin(c / 0.12 * Math.PI) : 0; };

// ---------- etiquetas (como las calcomanías de la referencia) ----------
export function etiqueta(x, texto, cx, cy, color, k = 1, rot = 0, tam = 54) {
  if (k <= 0) return;
  x.save(); x.translate(cx, cy); x.rotate(rot); x.scale(k, k);
  x.font = `900 ${tam}px Inter`; const w = x.measureText(texto).width + tam * 0.9, h = tam * 1.45;
  x.fillStyle = oscuro(color, 0.35); rrect(x, -w / 2, -h / 2 + 8, w, h, 12); x.fill();
  x.fillStyle = color; rrect(x, -w / 2, -h / 2, w, h, 12); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.22)'; rrect(x, -w / 2 + 6, -h / 2 + 5, w - 12, h * 0.28, 8); x.fill();
  x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(texto, 0, 3);
  x.restore();
}
