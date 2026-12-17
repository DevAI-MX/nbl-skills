// pixel.js: motor de pixel art a resolución nativa. Todo se dibuja en un búfer de NW×NH y se presenta
// escalado ×ESC con vecino más cercano (múltiplo entero exacto: 135×240 ×8 = 1080×1920).
export const NW = 135, NH = 240, ESC = 8;

export const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mezcla = (a, b, k) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * k));

// Bayer 4×4: el tramado ordenado reemplaza los degradados suaves
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
export const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

// PRNG con semilla: nada de Math.random (cada cuadro sale igual cada vez)
export function azar(semilla) { let s = semilla >>> 0 || 1; return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; }; }
export const ruido = (x, y, s = 0) => { const n = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return n - Math.floor(n); };

export function crearBufer() {
  const img = new ImageData(NW, NH), d = img.data;
  const b = {
    img,
    px(x, y, c, a = 1) {
      x |= 0; y |= 0; if (x < 0 || y < 0 || x >= NW || y >= NH || !c) return;
      const i = (y * NW + x) * 4;
      if (a >= 1) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; return; }
      d[i] += (c[0] - d[i]) * a; d[i + 1] += (c[1] - d[i + 1]) * a; d[i + 2] += (c[2] - d[i + 2]) * a;
    },
    leer(x, y) { const i = ((y | 0) * NW + (x | 0)) * 4; return [d[i], d[i + 1], d[i + 2]]; },
    rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) b.px(x + i, y + j, c); },
    // dos colores tramados: k = cuánto del segundo (0..1)
    trama(x, y, c1, c2, k) { b.px(x, y, bayer(x, y) < k ? c2 : c1); },
    limpiar(c) { for (let i = 0; i < d.length; i += 4) { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } },
  };
  return b;
}

// sprite desde texto: cada caracter es un índice de paleta; '.' es transparente
export function sprite(filas, paleta) {
  const p = Object.fromEntries(Object.entries(paleta).map(([k, v]) => [k, typeof v === 'string' ? hex(v) : v]));
  return { w: Math.max(...filas.map(f => f.length)), h: filas.length, dibuja(b, x0, y0, espejo = false) {
    filas.forEach((f, j) => { for (let i = 0; i < f.length; i++) { const c = p[f[i]]; if (c) b.px(espejo ? x0 + f.length - 1 - i : x0 + i, y0 + j, c); } });
  } };
}

// ---------- fuente pixel original 5×7 (mayúsculas, números y signos que usamos) ----------
const G = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'], F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.####'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'], J: ['..###', '...#.', '...#.', '...#.', '#..#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], V: ['#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'], X: ['#...#', '.#.#.', '..#..', '..#..', '..#..', '.#.#.', '#...#'],
  Y: ['#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..', '..#..'], Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#..##', '#.#.#', '#.#.#', '##..#', '#...#', '.###.'], '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'], '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['#...#', '#...#', '#...#', '#####', '....#', '....#', '....#'], '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'], '7': ['#####', '....#', '...#.', '..#..', '..#..', '..#..', '..#..'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.'],
  '@': ['.###.', '#...#', '#.###', '#.#.#', '#.###', '#....', '.###.'], '.': ['.', '.', '.', '.', '.', '.', '#'], ':': ['.', '#', '.', '.', '.', '#', '.'],
  '-': ['...', '...', '...', '###', '...', '...', '...'], '!': ['#', '#', '#', '#', '#', '.', '#'], '¡': ['#', '.', '#', '#', '#', '#', '#'], '?': ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'],
  ' ': ['...', '...', '...', '...', '...', '...', '...'],
};
// acentos y Ñ: la letra base con su marca arriba (2 filas extra)
const MARCAS = { 'Á': ['A', ['....#', '...#.']], 'É': ['E', ['....#', '...#.']], 'Í': ['I', ['....#', '...#.']], 'Ó': ['O', ['....#', '...#.']], 'Ú': ['U', ['....#', '...#.']], 'Ñ': ['N', ['.....', '.####']] };
function glifo(ch) { if (G[ch]) return { filas: G[ch], marca: null }; const m = MARCAS[ch]; return m ? { filas: G[m[0]], marca: m[1] } : { filas: G['?'], marca: null }; }
export const anchoTexto = (s, esc = 1) => [...s].reduce((a, ch) => a + (glifo(ch).filas[0].length + 1) * esc, -esc);

// texto con contorno de 8 vecinos (tinta) y sombra de 1 px, como los subtítulos de juego
export function texto(b, s, x0, y0, color, { esc = 1, tinta = [18, 12, 22], sombra = true } = {}) {
  const puntos = []; let x = x0;
  for (const ch of s) {
    const { filas, marca } = glifo(ch);
    filas.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === '#') puntos.push([x + i * esc, y0 + j * esc]); });
    if (marca) marca.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === '#') puntos.push([x + i * esc, y0 - (3 - j) * esc]); });
    x += (filas[0].length + 1) * esc;
  }
  const lleno = (px, py) => { for (let a = 0; a < esc; a++) for (let c = 0; c < esc; c++) b.px(px + a, py + c, color); };
  if (tinta) {
    for (const [px, py] of puntos) for (let dy = -1; dy <= esc + (sombra ? 1 : 0); dy++) for (let dx = -1; dx <= esc; dx++) b.px(px + dx, py + dy, tinta);
  }
  for (const [px, py] of puntos) lleno(px, py);
  return x - x0;
}
