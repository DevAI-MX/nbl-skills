#!/usr/bin/env python3
"""Corre todas las pruebas unitarias de los scripts, igual en Mac y en Windows. Sin red, sin navegador y sin Instagram.

Uso: python3 scripts/probar.py   (Windows: py -3 scripts/probar.py)
Sale con 0 si todo pasa y con 1 si algo falla. Usa el mismo Python con que lo corres y el `node` del sistema.
"""
import os
import shutil
import subprocess
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent
CARPETAS_NODE = ('ig/test', 'web/test')
CARPETAS_PYTHON = ('virales', 'anuncios', 'guiones', 'negocios', 'web', 'adn')


def pruebas_de_node():
    return [str(p) for carpeta in CARPETAS_NODE for p in sorted((AQUI / carpeta).glob('*.test.mjs'))]


def correr(comando, carpeta):
    entorno = {**os.environ, 'PYTHONUTF8': '1'}  # en Windows la consola no es UTF-8: los acentos se rompían
    return subprocess.run(comando, cwd=carpeta, env=entorno).returncode == 0


def main():
    resultados = []
    node = shutil.which('node')
    if node is None:
        print('Falta Node 22 o más reciente: sin él no corren las pruebas de ig/ y web/.')
        resultados.append(('node', False))
    else:
        resultados.append(('node', correr([node, '--test', *pruebas_de_node()], AQUI)))
    for carpeta in CARPETAS_PYTHON:
        comando = [sys.executable, '-m', 'unittest', 'discover', '-p', 'test_*.py']
        resultados.append((carpeta, correr(comando, AQUI / carpeta)))
    fallaron = [nombre for nombre, paso in resultados if not paso]
    print('Todas las pruebas pasaron.' if not fallaron else f'Fallaron las pruebas de: {", ".join(fallaron)}.')
    return 1 if fallaron else 0


if __name__ == '__main__':
    for _s in (sys.stdout, sys.stderr):
        if hasattr(_s, 'reconfigure'):
            _s.reconfigure(encoding='utf-8', errors='replace')
    sys.exit(main())
