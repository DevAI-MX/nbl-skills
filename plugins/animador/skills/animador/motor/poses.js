// Acciones: qué hace el cuerpo en el segundo t de la escena. Sirven igual para el dibujo 2D y para el muñeco 3D.
// Manos: [hacia afuera, hacia abajo] en milímetros desde el hombro (1 m de alto = 1000). Negativo = hacia adentro / arriba.
import { azar, limita, mezcla, suave, tramo, TAU, resorte } from './nucleo.js';

export const MANOS = {
  abajo: [34, 236], cadera: [58, 168], panza: [-34, 170], pecho: [-52, 96], mejilla: [-8, -74], cabeza: [6, -168], arriba: [52, -226],
  saluda: [128, -150], senala: [214, -36], ofrece: [150, 74], celular: [-34, 92], teclea: [-18, 138], barbilla: [-58, 2], nuca: [26, -120], carga: [-30, 120],
};
const par = (a, b) => [MANOS[a], MANOS[b]];
const entre = (a, b, k) => a.map((v, i) => mezcla(v, b[i], k));
const parpadeo = (t, s) => { const c = 2.6 + azar(s) * 1.3, f = (t + azar(s + 4) * c) % c; return f < 0.13; };
// boca al hablar: 4 formas, cambia unas 9 veces por segundo
const bocaHabla = (t, s) => ['abierta', 'media', 'o', 'media', 'sonrisa'][Math.floor(azar(Math.floor(t * 9) + s * 17) * 5)];

// paso: fase de 0 a 1 de un ciclo completo (dos pasos)
export const piernasAndando = f => [0, 0.5].map(d => { const a = ((f + d) % 1) * TAU; return { x: Math.cos(a) * 62, y: Math.max(0, Math.sin(a)) * 54 }; });

// Devuelve { der, izq, piernas, dy, gira, inclina, ojos, boca, cejas, mira, sudor, sentado, sostiene }
export function pose(accion, t, o = {}) {
  const s = o.semilla || 0, r = Math.sin(t * 2.6 + s) * 5, b = { der: MANOS.abajo, izq: MANOS.abajo, piernas: null, dy: 0, gira: 0, inclina: Math.sin(t * 1.3 + s) * 0.012, ojos: 'normal', boca: 'plana', cejas: 'normal', mira: Math.sin(t * 0.7 + s * 3) * 0.25, respira: r };
  if (parpadeo(t, s)) b.ojos = 'cerrados';
  const va = (f, d = 0) => Math.sin(t * f + d);
  switch (accion) {
    case 'camina': case 'entra': case 'corre': {
      const v = accion === 'corre' ? 2.3 : 1.45, f = (t * v) % 1, a = Math.sin(f * TAU);
      b.piernas = piernasAndando(f); b.dy = Math.abs(Math.sin(f * TAU)) * 12; b.boca = 'sonrisa'; b.mira = 0.8 * (o.dir || 1); b.inclina = 0.03 * (o.dir || 1);
      b.der = [24 + a * 42, 214 - Math.abs(a) * 24]; b.izq = [24 - a * 42, 214 - Math.abs(a) * 24]; break;
    }
    case 'habla': {
      const g = Math.floor(t * 0.9 + s) % 3, k = suave(((t * 0.9 + s) % 1) * 4), A = [['ofrece', 'abajo'], ['saluda', 'cadera'], ['ofrece', 'ofrece']], [d, i] = A[g], [pd, pi] = A[(g + 2) % 3];
      b.der = entre(MANOS[pd], MANOS[d], k); b.izq = entre(MANOS[pi], MANOS[i], k); b.der = [b.der[0] + va(5) * 12, b.der[1] + va(6.3) * 12]; b.boca = bocaHabla(t, s); b.cejas = g === 1 ? 'arriba' : 'normal'; b.dy = Math.abs(va(4)) * 5; break;
    }
    case 'duda': b.der = [MANOS.barbilla[0], MANOS.barbilla[1] + va(3) * 6]; b.izq = MANOS.panza; b.boca = 'chueca'; b.cejas = 'duda'; b.mira = va(1.4) > 0 ? 0.8 : -0.5; b.inclina = 0.05; break;
    case 'preocupado': case 'miedo': { const j = Math.sin(t * 58) * 3; b.der = [MANOS.cabeza[0] + j, MANOS.cabeza[1]]; b.izq = [MANOS.cabeza[0] - j, MANOS.cabeza[1]]; b.boca = 'triste'; b.cejas = 'tristes'; b.sudor = true; b.gira = j * 0.0006; break; }
    case 'cansado': b.der = [40, 246]; b.izq = [40, 246]; b.boca = 'triste'; b.cejas = 'tristes'; b.ojos = t % 3 < 2.2 ? 'medios' : 'cerrados'; b.inclina = 0.05 + va(1) * 0.02; b.dy = -6; break;
    case 'idea': { const k = suave(tramo(t, 0.15, 0.4)); b.der = entre(MANOS.barbilla, [86, -206], k); b.izq = MANOS.cadera; b.boca = k > 0.5 ? 'sonrisa' : 'plana'; b.cejas = 'arriba'; b.dy = Math.max(0, Math.sin(tramo(t, 0.15, 0.55) * Math.PI)) * 60; b.dedo = true; break; }
    case 'senala': b.der = [MANOS.senala[0] + va(4) * 8, MANOS.senala[1] + va(3) * 8]; b.izq = MANOS.cadera; b.boca = bocaHabla(t, s); b.mira = 0.7; b.cejas = 'arriba'; b.dedo = true; break;
    case 'celular': { const k = t % 1.1 < 0.18 ? 8 : 0; b.der = [MANOS.celular[0], MANOS.celular[1] + k]; b.izq = [MANOS.celular[0] + 16, MANOS.celular[1] + 26]; b.sostiene = 'celular'; b.boca = t % 4 < 2.4 ? 'sonrisa' : 'abierta'; b.ojos = b.ojos === 'cerrados' ? 'cerrados' : 'abajo'; b.mira = 0.1; break; }
    case 'escribe': b.der = [MANOS.teclea[0] + va(19) * 7, MANOS.teclea[1] + Math.abs(va(23)) * -12]; b.izq = [MANOS.teclea[0] + va(21, 1) * 7, MANOS.teclea[1] + Math.abs(va(17, 2)) * -12]; b.boca = 'sonrisa'; b.ojos = b.ojos === 'cerrados' ? 'cerrados' : 'abajo'; b.sostiene = 'laptop'; break;
    case 'carga': b.der = MANOS.carga; b.izq = MANOS.carga; b.sostiene = 'caja'; b.boca = 'sonrisa'; b.dy = Math.abs(va(3)) * 6; break;
    case 'saluda': b.der = [MANOS.saluda[0] + va(11) * 34, MANOS.saluda[1]]; b.izq = MANOS.cadera; b.boca = t % 1.4 < 0.8 ? 'abierta' : 'sonrisa'; b.cejas = 'arriba'; break;
    case 'celebra': { const f = (t % 0.72) / 0.72, h = Math.max(0, Math.sin(f * Math.PI)); b.der = [MANOS.arriba[0] + va(13) * 14, MANOS.arriba[1]]; b.izq = [MANOS.arriba[0] + va(12, 1) * 14, MANOS.arriba[1]]; b.dy = h * 66; b.boca = 'risa'; b.ojos = 'felices'; b.cejas = 'arriba'; b.piernas = [{ x: -8 - h * 14, y: h * 22 }, { x: 8 + h * 14, y: h * 22 }]; b.sueltas = true; break; }
    case 'orgullo': b.der = MANOS.cadera; b.izq = MANOS.cadera; b.boca = 'risa'; b.cejas = 'arriba'; b.ojos = t % 2 < 1 ? 'felices' : b.ojos; b.dy = Math.abs(va(2.6)) * 8; break;
    case 'piensa': b.der = MANOS.barbilla; b.izq = MANOS.panza; b.mira = 0.6; b.cejas = 'arriba'; b.ojos = b.ojos === 'cerrados' ? 'cerrados' : 'arriba'; break;
    default: b.boca = 'sonrisa'; b.der = [MANOS.abajo[0], MANOS.abajo[1] + r * 0.6]; b.izq = [MANOS.abajo[0], MANOS.abajo[1] - r * 0.6];
  }
  return b;
}
export const ACCIONES = ['quieto', 'entra', 'camina', 'corre', 'habla', 'duda', 'piensa', 'preocupado', 'cansado', 'idea', 'senala', 'celular', 'escribe', 'carga', 'saluda', 'celebra', 'orgullo'];
