import { test } from 'node:test';
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { leerProcesosConPid, mismoPerfil, perfilDelPuerto, perfilEsperado, urlCdpVerificada, ErrorDeConfiguracion } from '../config.mjs';
import { argumentos, pidsDelPerfil, rutaNavegador } from '../../research-browser.mjs';

const PROCESOS = [
  '/Applications/Navegador.app/Contents/MacOS/Navegador --user-data-dir=/home/x/.perfil investigacion --remote-debugging-port=9400 --headless=new about:blank',
  '/Applications/Navegador.app/Contents/MacOS/Navegador --type=renderer --user-data-dir=/home/x/.perfil investigacion',
  '/Applications/Personal.app/Contents/MacOS/Personal --remote-debugging-port=9500',
  'ps -axo command',
].join('\n');

test('lee el perfil del proceso que escucha en el puerto, aunque tenga espacios', () => {
  assert.equal(perfilDelPuerto(PROCESOS, '9400'), '/home/x/.perfil investigacion');
  assert.equal(perfilDelPuerto(PROCESOS, '9500'), null);
  assert.equal(perfilDelPuerto(PROCESOS, '9600'), null);
  assert.equal(perfilDelPuerto('x --remote-debugging-port=94000 --user-data-dir=/otro', '9400'), null);
});

test('el perfil esperado es PERFIL_INVESTIGACION o el que usa research-browser.mjs por omisión', () => {
  assert.equal(perfilEsperado({ PERFIL_INVESTIGACION: '~/mi perfil' }), path.join(os.homedir(), 'mi perfil'));
  assert.equal(perfilEsperado({}), path.join(os.homedir(), '.perfil-investigacion'));
});

test('conecta solo al navegador lanzado con el perfil de investigación', () => {
  const env = { CDP_PUERTO: '9400', PERFIL_INVESTIGACION: '/home/x/.perfil investigacion' };
  assert.equal(urlCdpVerificada(env, () => PROCESOS), 'http://127.0.0.1:9400');
});

test('se niega sin puerto personal definido si el puerto es de otro navegador o de ninguno', () => {
  const env = { PERFIL_INVESTIGACION: '/home/x/.perfil investigacion' };
  assert.throws(() => urlCdpVerificada({ ...env, CDP_PUERTO: '9500' }, () => PROCESOS), /no es el navegador de investigación/);
  assert.throws(() => urlCdpVerificada({ ...env, CDP_PUERTO: '9600' }, () => PROCESOS), /no es el navegador de investigación/);
  assert.throws(() => urlCdpVerificada({ CDP_PUERTO: '9400', PERFIL_INVESTIGACION: '/otro' }, () => PROCESOS), ErrorDeConfiguracion);
});

test('si no puede leer los procesos, no conecta', () => {
  const env = { CDP_PUERTO: '9400', PERFIL_INVESTIGACION: '/home/x/.perfil investigacion' };
  assert.throws(() => urlCdpVerificada(env, () => { throw new Error('sin ps'); }), /No pude verificar/);
});

test('Windows: lee el perfil entre comillas y compara sin mayúsculas', () => {
  const win = '412 "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --headless=new "--user-data-dir=C:\\Users\\Ana Lopez\\.perfil-investigacion" --remote-debugging-port=9400 about:blank\r\n'
    + '500 "C:\\otro.exe" --user-data-dir="C:\\Users\\Ana Lopez\\personal" --remote-debugging-port=9500\r\n';
  assert.equal(perfilDelPuerto(win, '9400'), 'C:\\Users\\Ana Lopez\\.perfil-investigacion');
  assert.equal(perfilDelPuerto(win, '9500'), 'C:\\Users\\Ana Lopez\\personal');
  assert.ok(mismoPerfil('/X/Perfil', '/x/perfil', 'win32'));
  assert.ok(!mismoPerfil('/X/Perfil', '/x/perfil', 'darwin'));
  assert.deepEqual(leerProcesosConPid(() => win).map((p) => p.pid), [412, 500]);
});

test('stop solo toca los procesos del perfil de investigación', () => {
  const env = { PERFIL_INVESTIGACION: '/home/x/.perfil' };
  const procesos = [{ pid: 1, comando: 'nav --user-data-dir=/home/x/.perfil --remote-debugging-port=9400' },
    { pid: 2, comando: 'nav --user-data-dir=/home/x/.perfil-personal --remote-debugging-port=9500' }, { pid: 3, comando: 'nav' }];
  assert.deepEqual(pidsDelPerfil(procesos, env), [1]);
});

test('busca el navegador en los lugares de siempre y respeta NAVEGADOR', () => {
  const env = { ProgramFiles: 'C:\\Program Files' };
  const chrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
  assert.equal(rutaNavegador(env, (r) => r === chrome, 'win32'), chrome);
  assert.equal(rutaNavegador({ NAVEGADOR: '/mi/nav' }, () => true, 'darwin'), '/mi/nav');
  assert.throws(() => rutaNavegador({}, () => false, 'linux'), /Falta NAVEGADOR/);
  assert.ok(argumentos('start', { CDP_PUERTO: '9400' }).includes('--headless=new'));
  assert.ok(!argumentos('login', { CDP_PUERTO: '9400' }).includes('--headless=new'));
});
