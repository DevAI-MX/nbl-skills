// Abre el navegador que la persona ya tiene (Chrome, Edge, Brave o Chromium) sin ventana, sirve el motor en 127.0.0.1
// y le pide cuadros. No instala nada: usa Node 22 o más y el protocolo del propio navegador.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { homedir, tmpdir, userInfo } from 'node:os';
import { dirname, extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MOTOR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'motor');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf', '.webp': 'image/webp' };

export function candidatos(plataforma = process.platform, env = process.env, casa = homedir()) {
  const l = [env.NAVEGADOR, env.CHROME_PATH];
  if (plataforma === 'darwin') for (const base of ['/Applications', join(casa, 'Applications')]) for (const n of ['Google Chrome', 'Microsoft Edge', 'Brave Browser', 'Chromium']) l.push(`${base}/${n}.app/Contents/MacOS/${n}`);
  else if (plataforma === 'win32') for (const base of [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA]) { if (base) for (const n of ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe', 'BraveSoftware/Brave-Browser/Application/brave.exe']) l.push(`${base}/${n}`); }
  else l.push('/usr/bin/google-chrome', '/usr/bin/microsoft-edge', '/usr/bin/brave-browser', '/usr/bin/chromium', '/usr/bin/chromium-browser');
  return l.filter(Boolean);
}
export const buscarNavegador = () => candidatos().find(p => existsSync(p));

// /motor/... sale de la skill, /proyecto/... de la carpeta del video y /marca/... es el logo o la letra de la persona; nada más.
export function rutaServida(url, proyecto, archivos = {}) {
  const limpio = decodeURIComponent(url.split('?')[0]), suyo = limpio.match(/^\/marca\/(logo|letra)\b/); if (suyo) return archivos[suyo[1]] || null;
  const m = limpio.match(/^\/(motor|proyecto)\/(.+)$/);
  if (!m) return null;
  const base = m[1] === 'motor' ? MOTOR : resolve(proyecto), f = resolve(base, normalize(m[2]));
  return f.startsWith(base + sep) ? f : null;
}
function servidor(proyecto, archivos) {
  const s = createServer((q, r) => {
    const f = rutaServida(q.url, proyecto, archivos);
    if (!f || !existsSync(f) || !statSync(f).isFile()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'content-type': TIPOS[extname(f).toLowerCase()] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(readFileSync(f));
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}
const espera = ms => new Promise(r => setTimeout(r, ms));

// Sin llavero: con --use-mock-keychain y --password-store=basic el navegador nunca pide ni toca las contraseñas de la persona.
export function argumentos(perfil) {
  const gpu = process.platform === 'win32' ? ['--use-angle=d3d11'] : process.platform === 'darwin' ? ['--use-angle=metal'] : ['--no-sandbox', '--enable-unsafe-swiftshader'];
  return ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${perfil}`, '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--use-mock-keychain', '--password-store=basic', '--disable-sync', '--disable-background-networking', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--ignore-gpu-blocklist', '--hide-scrollbars', '--mute-audio', ...gpu, 'about:blank'];
}
// Aunque el programa corra con otra carpeta personal (las pruebas lo hacen), el navegador recibe la verdadera.
export function entornoDelNavegador(env = process.env, real = userInfo().homedir) { return { ...env, HOME: real, ...(process.platform === 'win32' ? { USERPROFILE: real } : {}) }; }

export async function abrir(datos, { proyecto = '.', archivos = {}, avisa = console.log } = {}) {
  const exe = buscarNavegador(); if (!exe) throw new Error('No encontré Chrome, Edge ni Brave. Instala uno, o pon su ruta en la variable NAVEGADOR.');
  if (typeof WebSocket === 'undefined') throw new Error('Tu Node es muy viejo: hace falta la versión 22 o más.');
  const web = await servidor(proyecto, archivos), puerto = web.address().port, perfil = mkdtempSync(join(tmpdir(), 'animador-'));
  const proc = spawn(exe, argumentos(perfil), { stdio: 'ignore', env: entornoDelNavegador() });
  const cerrar = async () => { try { proc.kill(); } catch {} web.close(); await espera(300); try { rmSync(perfil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch {} };
  try {
    const marca = join(perfil, 'DevToolsActivePort'); let vueltas = 0;
    while (!existsSync(marca) || !readFileSync(marca, 'utf8').includes('\n')) { if (++vueltas > 200) throw new Error('El navegador no arrancó en 20 segundos.'); await espera(100); }
    const dp = readFileSync(marca, 'utf8').split('\n')[0].trim();
    let pag; for (let i = 0; i < 50 && !pag; i++) { pag = (await (await fetch(`http://127.0.0.1:${dp}/json`)).json()).find(x => x.type === 'page'); if (!pag) await espera(100); }
    const ws = new WebSocket(pag.webSocketDebuggerUrl); await new Promise((ok, mal) => { ws.onopen = ok; ws.onerror = () => mal(new Error('No pude hablar con el navegador.')); });
    let n = 0; const pend = new Map();
    const manda = (method, params = {}) => new Promise((ok, mal) => { const id = ++n; const reloj = setTimeout(() => { pend.delete(id); mal(new Error('El navegador dejó de contestar. Cierra programas pesados y vuelve a intentar.')); }, 60000); pend.set(id, { ok: v => { clearTimeout(reloj); ok(v); }, mal: e => { clearTimeout(reloj); mal(e); } }); ws.send(JSON.stringify({ id, method, params })); });
    const errores = [];
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id) { const p = pend.get(m.id); pend.delete(m.id); m.error ? p.mal(new Error(m.error.message)) : p.ok(m.result); }
      else if (m.method === 'Runtime.exceptionThrown') { const e = m.params.exceptionDetails, s = (e.exception?.description || e.text) + (e.url ? ` (${e.url.split("/").pop()}:${e.lineNumber + 1})` : ""); errores.push(s); avisa('[error en la escena] ' + s); }
      else if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) avisa('[aviso] ' + m.params.args.map(a => a.value ?? a.description).join(' '));
    };
    const evalua = async expr => { const r = await manda('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text); return r.result.value; };
    await manda('Runtime.enable'); await manda('Page.enable');
    await manda('Page.addScriptToEvaluateOnNewDocument', { source: `window.DATOS = ${JSON.stringify(datos)}; window.SIN_VENTANA = true;` });
    await manda('Page.navigate', { url: `http://127.0.0.1:${puerto}/motor/index.html` });
    for (let i = 0; ; i++) { if (await evalua('window.LISTO === true').catch(() => false)) break; if (errores.length) throw new Error('La escena no cargó: ' + errores[0]); if (i > 300) throw new Error('La escena no cargó en 30 segundos.'); await espera(100); }
    return { evalua, cerrar, errores, dur: await evalua('window.DUR') };
  } catch (e) { await cerrar(); throw e; }
}
export const aBuffer = url => Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
