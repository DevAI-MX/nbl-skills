// Núcleo: tiempo, azar, color, lienzos y cámara. Todo depende del segundo t: el mismo t siempre da el mismo cuadro.
export const W = 1080, H = 1920;
export const limita = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const mezcla = (a, b, k) => a + (b - a) * k;
export const tramo = (t, a, b) => limita((t - a) / (b - a));
export const suave = k => { k = limita(k); return k * k * (3 - 2 * k); };
export const sale = k => 1 - (1 - limita(k)) ** 3;
export const azar = i => { const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };
export const resorte = (dt, w = 11, z = 0.6) => dt <= 0 ? 0 : 1 - Math.exp(-z * w * dt) * Math.cos(w * Math.sqrt(1 - z * z) * dt);
export const pop = dt => limita(resorte(dt, 13, 0.5), 0, 1.2);
export const TAU = Math.PI * 2;

// ---------- color ----------
export function rgb(c) {
  if (Array.isArray(c)) return c;
  let h = String(c).replace('#', ''); if (h.length === 3) h = [...h].map(x => x + x).join('');
  return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16));
}
export const hex = v => '#' + v.map(n => Math.round(limita(n, 0, 255)).toString(16).padStart(2, '0')).join('');
export const tinte = (a, b, k) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => mezcla(v, B[i], k))); };
export const claro = (c, k) => tinte(c, '#ffffff', k);
export const oscuro = (c, k) => tinte(c, '#0b0a14', k);
export const alfa = (c, a) => { const [r, g, b] = rgb(c); return `rgba(${r},${g},${b},${a})`; };
export const brillo = c => { const [r, g, b] = rgb(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
export const contraste = c => brillo(c) > 0.58 ? '#17151c' : '#ffffff';

// ---------- lienzos ----------
export function lienzo(w, h, dibuja) {
  const cv = document.createElement('canvas'); cv.width = Math.ceil(w); cv.height = Math.ceil(h);
  if (dibuja) dibuja(cv.getContext('2d'), w, h);
  return cv;
}
let granoCv = null;
export const grano = () => granoCv ||= lienzo(512, 512, (x, w, h) => {
  const im = x.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const v = 200 + (azar(i * 0.37) - 0.5) * 70 + (azar(Math.floor(i / 3) * 1.7) - 0.5) * 30;
    im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255;
  }
  x.putImageData(im, 0, 0);
});

// ---------- cámara en metros, la misma en 2D y en 3D ----------
// x a la derecha, y hacia arriba, z hacia quien mira. El protagonista mide cerca de 1 m y pisa y = 0.
export const FOV = 40, FOCAL = H / (2 * Math.tan(FOV * Math.PI / 360));
export const escalaEn = (cam, z) => FOCAL / Math.max(0.15, cam.z - z);
export const proyecta = (cam, x, y, z) => { const s = escalaEn(cam, z); return [W / 2 + (x - cam.x) * s, H / 2 - (y - cam.y) * s, s]; };

export const LETRAS = {
  base: "'Inter', sans-serif", mano: "'Patrick Hand', cursive", pixel: "'Silkscreen', monospace",
  gorda: "'Lilita One', sans-serif", mono: "'IBM Plex Mono', monospace", fina: "'Instrument Serif', serif",
};
// Acomoda palabras en renglones que caben en `ancho`; baja el tamaño hasta que quepan en `renglones`.
export function acomoda(x, palabras, fuente, peso, tam, ancho, renglones = 2, aire = 1) {
  for (let s = tam; s > 18; s -= 2) {
    x.font = `${peso} ${s}px ${fuente}`;
    const esp = x.measureText(' ').width * aire, lin = [[]]; let w = 0, cabe = true;
    for (const p of palabras) {
      const a = x.measureText(p).width; if (a > ancho) { cabe = false; break; }
      if (w && w + esp + a > ancho) { lin.push([]); w = 0; }
      lin.at(-1).push({ p, w: a, x: w ? w + esp : 0 }); w = w ? w + esp + a : a;
    }
    if (cabe && lin.length <= renglones) return { s, lin: lin.map(l => ({ pal: l, w: l.at(-1).x + l.at(-1).w })) };
  }
  return { s: 18, lin: [{ pal: palabras.map(p => ({ p, w: 0, x: 0 })), w: 0 }] };
}
export const limpia = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ%$]/g, '');
