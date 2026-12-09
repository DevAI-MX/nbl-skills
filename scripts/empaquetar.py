#!/usr/bin/env python3
"""Regenera descargas/<skill>.zip de cada skill propia, con fechas fijas para que el zip no cambie sin motivo.

Uso: python3 scripts/empaquetar.py   (Windows: py -3 scripts/empaquetar.py)
"""
from __future__ import annotations

import sys
import zipfile
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
FECHA_FIJA = (2026, 1, 1, 0, 0, 0)
IGNORAR = {"__pycache__", "node_modules", ".pytest_cache", ".DS_Store"}
SIN_ZIP = {"bienvenida"}  # viene sola con las demás: no se descarga aparte


def archivos_de(carpeta: Path) -> list[Path]:
    archivos = (p for p in carpeta.rglob("*")
                if p.is_file() and not IGNORAR.intersection(p.relative_to(carpeta).parts) and p.suffix != ".pyc")
    # Orden por texto POSIX: Windows compara rutas sin distinguir mayúsculas y el ZIP cambiaría según el sistema.
    return sorted(archivos, key=lambda p: p.relative_to(carpeta).as_posix())


def empaquetar(skill: str, raiz: Path = RAIZ) -> Path:
    carpeta = raiz / "plugins" / skill / "skills" / skill
    destino = raiz / "descargas" / f"{skill}.zip"
    destino.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(destino, "w", zipfile.ZIP_DEFLATED) as z:
        for archivo in archivos_de(carpeta):
            info = zipfile.ZipInfo(f"{skill}/{archivo.relative_to(carpeta).as_posix()}", FECHA_FIJA)
            info.compress_type = zipfile.ZIP_DEFLATED
            info.external_attr = (0o755 if archivo.suffix in {".py", ".sh", ".mjs"} else 0o644) << 16
            z.writestr(info, archivo.read_bytes())
    return destino


def skills_propias(raiz: Path = RAIZ) -> list[str]:
    return sorted(p.name for p in (raiz / "plugins").iterdir()
                  if (p / "skills" / p.name / "SKILL.md").is_file() and p.name not in SIN_ZIP)


def main() -> int:
    for skill in skills_propias():
        print(empaquetar(skill).relative_to(RAIZ))
    return 0


if __name__ == "__main__":
    sys.exit(main())
