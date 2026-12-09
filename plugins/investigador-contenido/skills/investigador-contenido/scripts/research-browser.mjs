#!/usr/bin/env node
// Navegador de investigación aislado: perfil propio y puerto propio, separado del navegador personal.
// La persona sigue trabajando sin que la investigación abra ventanas ni robe foco. Funciona igual en Mac, Windows y Linux.
//
//   node research-browser.mjs login    ventana visible UNA sola vez, para iniciar sesión en Instagram (pide permiso antes)
//   node research-browser.mjs start    headless: sin ventana, sin ícono, sin pestañas visibles
//   node research-browser.mjs stop     apaga solo este navegador (por su perfil), nunca el personal
//   node research-browser.mjs status   dice si responde el puerto
//
// Configuración (variables de entorno; se guardan en ~/.nbl-skills/investigador-contenido.md):
//   CDP_PUERTO            puerto de depuración de ESTE navegador (obligatorio; distinto al de tu navegador personal)
//   NAVEGADOR             ruta del ejecutable de Chrome, Chromium o Brave (si falta, se busca en los lugares de siempre)
//   PERFIL_INVESTIGACION  carpeta del perfil aislado (por omisión ~/.perfil-investigacion)
//   UA_INVESTIGACION      user agent para headless (Chromium headless se anuncia como "HeadlessChrome" y Instagram lo bloquea)
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { esPrincipal } from './ig/arranque.mjs';
import { ErrorDeConfiguracion, leerProcesosConPid, mismoPerfil, perfilDeLinea, perfilEsperado, urlCdp } from './ig/config.mjs';

const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/154.0.0.0 Safari/537.36';

/** Dónde suele estar Chrome, Brave o Chromium en cada sistema. */
export function candidatos(plataforma = process.platform, env = process.env) {
  if (plataforma === 'darwin') {
    return ['Google Chrome', 'Brave Browser', 'Chromium'].map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`);
  }
  if (plataforma === 'win32') {
    const bases = [env.ProgramFiles, env['ProgramFiles(x86)'], env.LOCALAPPDATA].filter(Boolean);
    return bases.flatMap((b) => [
      path.win32.join(b, 'Google', 'Chrome', 'Application', 'chrome.exe'),
      path.win32.join(b, 'BraveSoftware', 'Brave-Browser', 'Application', 'brave.exe'),
    ]);
  }
  return ['/usr/bin/google-chrome', '/usr/bin/brave-browser', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
}

export function rutaNavegador(env = process.env, existe = fs.existsSync, plataforma = process.platform) {
  const ruta = env.NAVEGADOR || candidatos(plataforma, env).find((r) => existe(r));
  if (!ruta || !existe(ruta)) {
    throw new ErrorDeConfiguracion('Falta NAVEGADOR: pon la ruta del ejecutable de Chrome, Chromium o Brave.');
  }
  return ruta;
}

export function argumentos(accion, env = process.env) {
  const comunes = [`--user-data-dir=${perfilEsperado(env)}`, `--remote-debugging-port=${env.CDP_PUERTO}`,
    '--no-first-run', '--no-default-browser-check'];
  return accion === 'login'
    ? [...comunes, 'https://www.instagram.com/accounts/login/']
    : ['--headless=new', ...comunes, '--window-size=1280,2400', `--user-agent=${env.UA_INVESTIGACION || UA}`, 'about:blank'];
}

/** Los procesos lanzados con el perfil de investigación, y ninguno más. */
export function pidsDelPerfil(procesos, env = process.env) {
  return procesos.filter((p) => mismoPerfil(perfilDeLinea(p.comando), perfilEsperado(env))).map((p) => p.pid);
}

async function main(accion) {
  if (accion === 'login' || accion === 'start') {
    urlCdp(); // valida el puerto y que no sea el personal
    spawn(rutaNavegador(), argumentos(accion), { detached: true, stdio: 'ignore' }).unref();
    if (accion === 'login') {
      console.log('Ventana de inicio de sesión abierta. La persona escribe su contraseña ella misma; luego: stop y start.');
    }
  } else if (accion === 'stop') {
    for (const pid of pidsDelPerfil(leerProcesosConPid())) {
      try { process.kill(pid); } catch { /* ya se había cerrado con su proceso principal */ }
    }
  } else if (accion === 'status') {
    try {
      const r = await fetch(`${urlCdp()}/json/version`, { signal: AbortSignal.timeout(3000) });
      console.log((await r.text()).split('\n').slice(0, 2).join('\n'));
    } catch (e) {
      if (e instanceof ErrorDeConfiguracion) throw e;
      console.log('apagado');
    }
  } else {
    console.error('uso: node research-browser.mjs login|start|stop|status');
    process.exitCode = 1;
  }
}

if (esPrincipal(import.meta.url)) {
  main(process.argv[2]).catch((e) => { console.error(e.message); process.exitCode = 2; });
}
