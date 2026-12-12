// Abrahán de papel dentro de las escenas 3D (mismo uso que crearPersona de papel-mundo.js):
//   const yo = crearAbrahan(grupo);  yo.pon(x, y, z, { vista, cara, t, ... }, espejo)
// y = piso donde pisa; con { sentado: true } y = altura del asiento (sale de perfil, cadera sobre el asiento y pies al piso).
// Mide lo mismo que la gente de gente.js (1.29 m de la coronilla a la suela).
import { planoConAlfa, textura } from '../escena/papel-kit.js';
import { AX, BAJA, recorteAbrahan } from './abrahan.js';

export const ALTO_ABRAHAN = 1.29;
const PX = ALTO_ABRAHAN / 520, BORDE = 14, SUELA = 562, MUSLO = 18;   // px del dibujo a escala 1

const LARGO_SENTADO = 1.15;
function sentado(y, piso, oy = 40) {
  const cad = 336 + oy, quiere = cad + MUSLO + (y - piso) / PX - 21, max = cad + 8 + 84 * LARGO_SENTADO - 4;
  return { oy, cad, pieY: Math.min(quiere, max), cuelga: Math.max(0, quiere - max) * PX };
}
// altura sobre el piso a la que quedan sus suelas sentado en un asiento de altura y (0 si llega al piso): ahí va el travesaño
export const travesanoAbrahan = (y, piso = 0) => sentado(y, piso).cuelga;

export function crearAbrahan(padre) {
  const cache = new Map();
  let m = null, alto = 0;
  const texturaDe = o => { const k = JSON.stringify(o); let t = cache.get(k); if (!t) { t = textura(recorteAbrahan(o)); cache.set(k, t); } return t; };
  return {
    get m() { return m; },
    pon(x, y, z, o = {}, espejo = false, piso = 0) {
      let oo = o, ref = SUELA + BORDE;
      if (o.sentado) {
        // muslo horizontal y espinilla vertical; si el piso queda más lejos que la rodilla, los pies cuelgan (van en el travesaño)
        const { oy, cad, pieY } = sentado(y, piso, o.oy);
        oo = { vista: 'perfil', ...o, oy, largoPierna: LARGO_SENTADO, pies: [[AX + 92, pieY], [AX + 70, pieY - 6]] };
        ref = cad + MUSLO + BAJA + BORDE;
      }
      const t = texturaDe(oo);
      if (!m) { alto = t.image.height / 2 * PX; m = planoConAlfa(t, t.image.width / 2 * PX, alto); padre.add(m); }
      if (m.material.map !== t) { m.material.map = t; m.customDepthMaterial.map = t; m.material.needsUpdate = true; m.customDepthMaterial.needsUpdate = true; }
      m.position.set(x, y + ref * PX - alto / 2, z); m.scale.x = espejo ? -1 : 1; m.visible = true;
    },
    oculta() { if (m) m.visible = false; },
  };
}
