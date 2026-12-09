#!/usr/bin/env python3
"""Corre el revisor del contrato y todas las pruebas de las skills propias, igual en Mac, Windows y Linux.

Uso: python3 scripts/probar_todo.py   (Windows: py -3 scripts/probar_todo.py)
Busca carpetas con test_*.py (Python) o *.test.mjs (Node) dentro de plugins/ y las corre con el mismo
intérprete que ejecuta este archivo. Las de Python se corren con pytest (que también entiende unittest) y
algunas necesitan numpy: `python3 -m pip install pytest numpy`. Sale con 1 si algo falla. No usa red.
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent


def carpetas_con(patron: str) -> list[Path]:
    return sorted({p.parent for p in (RAIZ / "plugins").rglob(patron) if "node_modules" not in p.parts})


def correr(nombre: str, comando: list[str], carpeta: Path) -> bool:
    print(f"\n== {nombre}", flush=True)
    resultado = subprocess.run(comando, cwd=carpeta)
    return resultado.returncode == 0


def pasos() -> list[tuple[str, list[str], Path]]:
    lista = [("contrato de las skills", [sys.executable, str(RAIZ / "scripts" / "revisar_contrato.py")], RAIZ),
             ("pruebas del revisor", [sys.executable, "-m", "unittest", "discover", "-s", "scripts/pruebas"], RAIZ)]
    for carpeta in carpetas_con("test_*.py"):
        lista.append((str(carpeta.relative_to(RAIZ)), [sys.executable, "-m", "pytest", "-q", "-p", "no:cacheprovider", "."], carpeta))
    node = shutil.which("node")
    for carpeta in carpetas_con("*.test.mjs"):
        if node is None:
            print(f"(sin Node: se saltan las pruebas de {carpeta.relative_to(RAIZ)})")
            continue
        archivos = sorted(str(p.name) for p in carpeta.glob("*.test.mjs"))
        lista.append((str(carpeta.relative_to(RAIZ)), [node, "--test", *archivos], carpeta))
    return lista


def hay_pytest() -> bool:
    return subprocess.run([sys.executable, "-c", "import pytest"], capture_output=True).returncode == 0


def main() -> int:
    if not hay_pytest():
        print("Falta pytest. Instálalo con: python3 -m pip install pytest numpy  (Windows: py -3 -m pip install pytest numpy)")
        return 1
    fallidos = [nombre for nombre, comando, carpeta in pasos() if not correr(nombre, comando, carpeta)]
    print("\n" + ("Todo pasó." if not fallidos else "Fallaron: " + ", ".join(fallidos)))
    return 1 if fallidos else 0


if __name__ == "__main__":
    sys.exit(main())
