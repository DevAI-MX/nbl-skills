// Revisa qué programas hay y dice, en español llano, qué falta y cómo se arregla. No instala nada.
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buscarNavegador } from './navegador.mjs';

const prueba = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: 'utf8', shell: false }); return !r.error && r.status === 0 ? (r.stdout || r.stderr || 'sí').trim().split('\n')[0] : null; };
export const instala = (que, so = process.platform) => ({
  node: { darwin: 'En Mac: brew install node', win32: 'En Windows: winget install OpenJS.NodeJS.LTS' }, ffmpeg: { darwin: 'En Mac: brew install ffmpeg', win32: 'En Windows: winget install Gyan.FFmpeg (y abre una terminal nueva)' },
  navegador: { darwin: 'En Mac: brew install --cask google-chrome', win32: 'En Windows viene Edge; si no está: winget install Google.Chrome' },
  whisper: { darwin: 'En Mac con chip de Apple: python3 -m pip install --user mlx-whisper. En Mac con Intel: python3 -m pip install --user openai-whisper', win32: 'En Windows: py -3 -m pip install -U openai-whisper' },
}[que][so] || `Instala ${que} con el programa de paquetes de tu sistema.`);

// Dónde puede estar instalada otra skill del catálogo: junto a esta, o en la carpeta de Claude Code o de Codex.
export function editora(casa = homedir(), aqui = dirname(fileURLToPath(import.meta.url))) {
  const marca = join('scripts', 'qa_master.py'), n = 'editor-dopaminico', vale = p => existsSync(join(p, 'SKILL.md')) && existsSync(join(p, marca));
  const l = [process.env.EDITOR_DOPAMINICO, resolve(aqui, '..', '..', '..', '..', n, 'skills', n), resolve(aqui, '..', '..', n), join(casa, '.claude', 'skills', n), join(casa, '.agents', 'skills', n), join(casa, '.codex', 'skills', n)].filter(Boolean); for (const p of l) if (vale(p)) return p;
  const raices = [join(casa, '.claude', 'plugins'), join(casa, '.codex', 'plugins')]; let hallada = null, nueva = -1;
  const baja = (d, k) => { if (k < 0 || !existsSync(d)) return; let h; try { h = readdirSync(d, { withFileTypes: true }); } catch { return; } for (const e of h) { if (!e.isDirectory() || ['node_modules', '.git'].includes(e.name)) continue; const p = join(d, e.name); if (e.name === n && vale(p)) { const m = statSync(join(p, 'SKILL.md')).mtimeMs; if (m > nueva) { nueva = m; hallada = p; } } else baja(p, k - 1); } };
  raices.forEach(r => baja(r, 8)); return hallada;
}
export function transcriptor(casa = homedir()) {
  if (process.env.SIN_WHISPER) return null;
  if (prueba('mlx_whisper', ['--help'])) return { tipo: 'mlx', cmd: 'mlx_whisper' }; if (prueba('whisper', ['--help'])) return { tipo: 'whisper', cmd: 'whisper', antes: [] };
  if (process.platform === 'win32' && prueba('py', ['-3', '-m', 'whisper', '--help'])) return { tipo: 'whisper', cmd: 'py', antes: ['-3', '-m', 'whisper'] };
  const d = join(casa, '.cache', 'whisper'), m = process.env.WHISPER_MODELO || (existsSync(d) ? ['large-v3', 'large', 'medium', 'small', 'base'].map(q => readdirSync(d).find(f => f.startsWith('ggml-' + q) && f.endsWith('.bin'))).filter(Boolean).map(f => join(d, f))[0] : null);
  return m && prueba('whisper-cli', ['--help']) ? { tipo: 'cpp', cmd: 'whisper-cli', modelo: m } : null;
}
export async function entorno({ voz } = {}) {
  const nodo = +process.versions.node.split('.')[0], ff = prueba('ffmpeg', ['-version']), nav = buscarNavegador(), w = transcriptor(), ed = editora(), x264 = ff && (spawnSync('ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8' }).stdout || '').includes('libx264');
  return [
    { nombre: 'Node 22 o más', ok: nodo >= 22, detalle: process.versions.node, para: 'mueve todo el programa.', arreglo: instala('node') },
    { nombre: 'ffmpeg', ok: !!ff && x264, detalle: ff?.split(' ').slice(0, 3).join(' '), para: ff ? 'el que tienes no puede guardar H.264; instala el completo.' : 'junta la imagen con el sonido.', arreglo: instala('ffmpeg') },
    { nombre: 'Navegador (Chrome, Edge o Brave)', ok: !!nav, detalle: nav && basename(nav), para: 'ahí se dibuja cada cuadro, sin abrir ventanas.', arreglo: instala('navegador') },
    { nombre: 'Whisper', ok: !!w, opcional: !voz, detalle: w && (w.modelo ? basename(w.modelo) : w.cmd), para: 'solo si el video lleva voz: escribe qué dices y en qué segundo.', arreglo: instala('whisper') },
    { nombre: 'Llave de ElevenLabs', ok: !!process.env.ELEVENLABS_API_KEY, opcional: voz !== 'elevenlabs', detalle: 'está en su variable (no se muestra)', para: 'solo si quieres tu voz clonada.', arreglo: 'Sin ella puedes grabarte, ir sin voz o usar el conector oficial.' },
    { nombre: 'Skill editor-dopaminico', ok: !!ed, opcional: true, detalle: 'instalada', para: 'sirve para juntar la animación con un video grabado.', arreglo: 'Se instala desde el catálogo de Nomad.' },
  ];
}
