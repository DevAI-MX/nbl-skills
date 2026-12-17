#!/usr/bin/env python3
"""Revisa que cada skill propia del catálogo cumpla docs/contrato-de-skills.md.

Uso: python3 scripts/revisar_contrato.py   (Windows: py -3 scripts/revisar_contrato.py)
Sale con 0 si todo cumple y con 1 si algo falla. No usa red ni dependencias externas.
"""
from __future__ import annotations

import json
import re
import sys
from dataclasses import dataclass
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SKILLS_PROPIAS = (
    "animador", "bienvenida", "constructor-carruseles", "editor-dopaminico", "elevenlabs-expert", "higgsfield-expert",
    "investigador-contenido", "lector-whatsapp", "narrativa-de-marca", "optimizador-bio-ig", "ugc-ad-pipeline",
)
SECCIONES_OBLIGATORIAS = (
    "## Primer uso", "## Alcance", "## Arranque (antes de trabajar)", "## Lo que aprovecho de las otras skills",
    "## Cómo trabajo (algoritmo)", "## Al entregar: lo que sigue", "## Mapa del catálogo",
)
RUTA = ("narrativa-de-marca", "optimizador-bio-ig", "investigador-contenido", "constructor-carruseles",
        "editor-dopaminico", "ugc-ad-pipeline")
MIN_PASOS_CON_SALIDA = 3
PARTES_DEL_ALCANCE = ("Te ayudo con", "No hago", "Si me piden algo fuera", "te llaman por nombre")
MAX_LINEAS_SKILL = 500
MAX_DESCRIPCION = 1024
NOMBRE_VALIDO = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


@dataclass(frozen=True)
class Falla:
    skill: str
    motivo: str

    def __str__(self) -> str:
        return f"{self.skill}: {self.motivo}"


def leer_frontmatter(texto: str) -> dict[str, str]:
    """Devuelve name y description del bloque YAML inicial (sin depender de PyYAML)."""
    m = re.match(r"^---\r?\n(.*?)\r?\n---", texto, re.S)
    if not m:
        return {}
    campos: dict[str, str] = {}
    clave = None
    for linea in m.group(1).splitlines():
        par = re.match(r"^([a-z_-]+):\s*(.*)$", linea)
        if par:
            clave, valor = par.group(1), par.group(2).strip()
            campos[clave] = "" if valor in (">", "|", ">-", "|-") else valor
        elif clave and linea.startswith((" ", "\t")):
            campos[clave] = (campos[clave] + " " + linea.strip()).strip()
    return campos


def revisar_frontmatter(skill: str, texto: str) -> list[Falla]:
    campos = leer_frontmatter(texto)
    fallas = []
    if campos.get("name") != skill:
        fallas.append(Falla(skill, f"el name del frontmatter es {campos.get('name')!r}, debe ser {skill!r}"))
    if not NOMBRE_VALIDO.match(campos.get("name", "")) or len(campos.get("name", "")) > 64:
        fallas.append(Falla(skill, "name inválido: minúsculas, números y guiones, máximo 64"))
    descripcion = campos.get("description", "")
    if not descripcion:
        fallas.append(Falla(skill, "falta description"))
    elif len(descripcion) > MAX_DESCRIPCION:
        fallas.append(Falla(skill, f"description de {len(descripcion)} caracteres (máximo {MAX_DESCRIPCION})"))
    return fallas


def revisar_secciones(skill: str, texto: str) -> list[Falla]:
    fallas = [Falla(skill, f"falta la sección «{s}»") for s in SECCIONES_OBLIGATORIAS if s not in texto]
    alcance = seccion(texto, "## Alcance")
    fallas += [Falla(skill, f"el Alcance no dice «{p}»") for p in PARTES_DEL_ALCANCE if p not in alcance]
    if "Datos que necesito" not in seccion(texto, "## Arranque (antes de trabajar)"):
        fallas.append(Falla(skill, "el Arranque no trae la lista «Datos que necesito»"))
    if "### Revisión del entorno" not in seccion(texto, "## Arranque (antes de trabajar)"):
        fallas.append(Falla(skill, "el Arranque no trae «### Revisión del entorno»"))
    fallas += revisar_algoritmo(skill, seccion(texto, "## Cómo trabajo (algoritmo)"))
    fallas += revisar_ruta(skill, texto)
    if ".nbl-skills" not in texto:
        fallas.append(Falla(skill, "no dice dónde se guardan las respuestas (~/.nbl-skills/)"))
    return fallas


def revisar_algoritmo(skill: str, algoritmo: str) -> list[Falla]:
    if not algoritmo:
        return []
    fallas = []
    salidas = algoritmo.count("Sale cuando:")
    if salidas < MIN_PASOS_CON_SALIDA:
        fallas.append(Falla(skill, f"el algoritmo tiene {salidas} pasos con «Sale cuando:» (mínimo {MIN_PASOS_CON_SALIDA})"))
    if "Tope" not in algoritmo:
        fallas.append(Falla(skill, "el algoritmo no dice el tope de vueltas"))
    if "### Lista de control antes de entregar" not in algoritmo:
        fallas.append(Falla(skill, "el algoritmo no trae «### Lista de control antes de entregar»"))
    return fallas


def revisar_ruta(skill: str, texto: str) -> list[Falla]:
    """Sección 10 del contrato: lee la bitácora, anota la entrega y cierra con lo que sigue."""
    fallas = []
    if "avances.md" not in seccion(texto, "## Lo que aprovecho de las otras skills"):
        fallas.append(Falla(skill, "«Lo que aprovecho de las otras skills» no lee avances.md"))
    entregar = seccion(texto, "## Al entregar: lo que sigue")
    if entregar:
        if "avances.md" not in entregar:
            fallas.append(Falla(skill, "«Al entregar» no dice cómo se anota en avances.md"))
        if "Lo que sigue:" not in entregar or "Después de esta skill:" not in entregar:
            fallas.append(Falla(skill, "«Al entregar» no cierra con «Lo que sigue:» y «Después de esta skill:»"))
        fallas += [Falla(skill, f"la ruta del catálogo no nombra a `{s}`") for s in RUTA if f"`{s}`" not in entregar]
    lista = seccion(texto, "## Cómo trabajo (algoritmo)")
    if "### Lista de control antes de entregar" in lista and "Lo que sigue:" not in lista:
        fallas.append(Falla(skill, "la lista de control no revisa el cierre con «Lo que sigue:»"))
    return fallas


def revisar_mapa(skill: str, texto: str) -> list[Falla]:
    mapa = seccion(texto, "## Mapa del catálogo")
    return [Falla(skill, f"el mapa del catálogo no nombra a `{otra}`") for otra in SKILLS_PROPIAS if f"`{otra}`" not in mapa]


def revisar_largo(skill: str, texto: str) -> list[Falla]:
    lineas = texto.count("\n") + 1
    return [Falla(skill, f"SKILL.md tiene {lineas} líneas (máximo {MAX_LINEAS_SKILL})")] if lineas > MAX_LINEAS_SKILL else []


def seccion(texto: str, titulo: str) -> str:
    """Texto desde el título dado hasta el siguiente título del mismo nivel (##), sin contar los de bloques de código."""
    inicio = texto.find(titulo)
    if inicio < 0:
        return ""
    lineas = texto[inicio + len(titulo):].split("\n")
    en_codigo = False
    for i, linea in enumerate(lineas):
        if linea.startswith("```"):
            en_codigo = not en_codigo
        elif not en_codigo and linea.startswith("## "):
            return "\n".join(lineas[:i])
    return "\n".join(lineas)


def revisar_skill(raiz: Path, skill: str) -> list[Falla]:
    archivo = raiz / "plugins" / skill / "skills" / skill / "SKILL.md"
    if not archivo.is_file():
        return [Falla(skill, f"no existe {archivo.relative_to(raiz)}")]
    texto = archivo.read_text(encoding="utf-8")
    fallas = revisar_frontmatter(skill, texto) + revisar_secciones(skill, texto)
    fallas += revisar_mapa(skill, texto) + revisar_largo(skill, texto)
    if skill != "bienvenida" and not (archivo.parent / "ONBOARDING.md").is_file():
        fallas.append(Falla(skill, "falta ONBOARDING.md junto al SKILL.md"))
    return fallas


def revisar_catalogos(raiz: Path) -> list[Falla]:
    claude = json.loads((raiz / ".claude-plugin" / "marketplace.json").read_text(encoding="utf-8"))
    codex = json.loads((raiz / ".agents" / "plugins" / "marketplace.json").read_text(encoding="utf-8"))
    en_claude = {p["name"] for p in claude["plugins"]}
    en_codex = {p["name"] for p in codex["plugins"]}
    fallas = [Falla(s, "no está en .claude-plugin/marketplace.json") for s in SKILLS_PROPIAS if s not in en_claude]
    fallas += [Falla(s, "no está en .agents/plugins/marketplace.json (Codex)") for s in SKILLS_PROPIAS
               if s != "bienvenida" and s not in en_codex]
    return fallas


def revisar_todo(raiz: Path = RAIZ) -> list[Falla]:
    fallas: list[Falla] = []
    for skill in SKILLS_PROPIAS:
        fallas += revisar_skill(raiz, skill)
    return fallas + revisar_catalogos(raiz)


def main() -> int:
    fallas = revisar_todo()
    for f in fallas:
        print(f"FALLA  {f}")
    print(f"{len(SKILLS_PROPIAS)} skills revisadas, {len(fallas)} fallas.")
    return 1 if fallas else 0


if __name__ == "__main__":
    sys.exit(main())
