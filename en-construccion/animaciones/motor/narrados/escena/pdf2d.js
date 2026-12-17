// Portada del PDF del CTA dibujada en lienzo 2D (para las escenas planas: domingo y lunes, finales con palabra clave).
// Misma portada que portadaPDF() de las escenas de papel: negra, franja roja, arroba con palomita, título blanco con la
// última línea en rojo y la línea chica de abajo (solo lo que dice el audio: nada de páginas que no se dijeron).
const ROJO = '#e5352b';

function caja(x, a, b, w, h, r) {
  x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r);
  x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
}

export function portadaPDF2d(x, cx, cy, k, lineas, sub, { w = 560, h = 720 } = {}) {
  if (k <= 0) return;
  x.save(); x.translate(cx, cy); x.scale(k, k); x.rotate((1 - Math.min(1, k)) * -0.08);
  x.shadowColor = 'rgba(0,0,0,0.55)'; x.shadowBlur = 40; x.shadowOffsetY = 18;
  x.fillStyle = '#141416'; caja(x, -w / 2, -h / 2, w, h, 26); x.fill();
  x.shadowColor = 'transparent';
  x.fillStyle = ROJO; x.fillRect(-w / 2 + 40, -h / 2 + 120, w - 80, 10);
  x.textAlign = 'left'; x.textBaseline = 'middle';
  x.fillStyle = '#fff'; x.font = '800 30px Inter'; x.fillText('@narcioabrahan', -w / 2 + 40, -h / 2 + 70);
  const ax = -w / 2 + 40 + x.measureText('@narcioabrahan').width + 26;
  x.fillStyle = '#3897f0'; x.beginPath(); x.arc(ax, -h / 2 + 70, 15, 0, Math.PI * 2); x.fill();
  x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(ax - 7, -h / 2 + 70); x.lineTo(ax - 2, -h / 2 + 76); x.lineTo(ax + 8, -h / 2 + 63); x.stroke();
  x.fillStyle = ROJO; x.beginPath(); x.arc(w / 2 - 56, -h / 2 + 70, 12, 0, Math.PI * 2); x.fill();
  x.textAlign = 'center';
  const tam = 76, y0 = -40 - (lineas.length - 1) * tam * 0.55;
  lineas.forEach((l, i) => {
    x.font = `900 ${tam}px Inter`;
    const esc = Math.min(1, (w - 70) / x.measureText(l).width);
    x.save(); x.translate(0, y0 + i * tam * 1.1); x.scale(esc, esc);
    x.fillStyle = i === lineas.length - 1 ? ROJO : '#fff'; x.fillText(l, 0, 0); x.restore();
  });
  x.fillStyle = 'rgba(255,255,255,0.75)'; x.font = '600 30px Inter'; x.fillText(sub, 0, h / 2 - 70);
  x.restore();
}
