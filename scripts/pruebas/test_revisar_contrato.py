"""Pruebas del revisor del contrato. Sin red: arman un catálogo mínimo en una carpeta temporal."""
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import revisar_contrato as rc  # noqa: E402

MAPA = "\n".join(f"| algo | `{s}` |" for s in rc.SKILLS_PROPIAS)
RUTA = "\n".join(f"| paso | `{s}` |" for s in rc.RUTA)


def skill_valida(nombre: str) -> str:
    return f"""---
name: {nombre}
description: >
  Úsala cuando alguien pida algo de {nombre}.
---

# {nombre}

## Primer uso (obligatorio la primera vez)
Marca en ~/.skills-bienvenida.

## Alcance
**Te ayudo con:** cosas.
**No hago (y a dónde te mando):** otras.
**Si me piden algo fuera de esto:** protocolo, también cuando te llaman por nombre.

## Arranque (antes de trabajar)
Lee ~/.nbl-skills/perfil.md.
### Revisión del entorno
Sistema y agente.
### Datos que necesito
- nicho

## Lo que aprovecho de las otras skills
Lee ~/.nbl-skills/avances.md.

## Cómo trabajo (algoritmo)
1. Arranque. Sale cuando: hay datos.
2. Trabajo. Sale cuando: hay entrega.
3. Revisión. Sale cuando: pasa la lista.
Tope: 3 vueltas por paso.
### Lista de control antes de entregar
- [ ] todo
- [ ] cierra con «Lo que sigue:»

## Al entregar: lo que sigue
Agrega una entrada a avances.md:
```
## AAAA-MM-DD · skill · qué
```
{RUTA}
Cierra con «Lo que sigue: …».
Después de esta skill: algo.

## Mapa del catálogo
{MAPA}
"""


def armar_catalogo(raiz: Path, textos: dict) -> None:
    for nombre in rc.SKILLS_PROPIAS:
        carpeta = raiz / "plugins" / nombre / "skills" / nombre
        carpeta.mkdir(parents=True)
        (carpeta / "SKILL.md").write_text(textos.get(nombre, skill_valida(nombre)), encoding="utf-8")
        (carpeta / "ONBOARDING.md").write_text("ficha", encoding="utf-8")
    plugins = [{"name": n} for n in rc.SKILLS_PROPIAS]
    (raiz / ".claude-plugin").mkdir()
    (raiz / ".claude-plugin" / "marketplace.json").write_text(json.dumps({"plugins": plugins}), encoding="utf-8")
    (raiz / ".agents" / "plugins").mkdir(parents=True)
    (raiz / ".agents" / "plugins" / "marketplace.json").write_text(json.dumps({"plugins": plugins}), encoding="utf-8")


class RevisarContrato(unittest.TestCase):
    def revisar(self, textos=None):
        with tempfile.TemporaryDirectory() as tmp:
            raiz = Path(tmp)
            armar_catalogo(raiz, textos or {})
            return [str(f) for f in rc.revisar_todo(raiz)]

    def test_catalogo_que_cumple_no_tiene_fallas(self):
        self.assertEqual(self.revisar(), [])

    def test_falta_el_alcance(self):
        texto = skill_valida("editor-dopaminico").replace("## Alcance", "## Otra cosa")
        fallas = self.revisar({"editor-dopaminico": texto})
        self.assertIn("editor-dopaminico: falta la sección «## Alcance»", fallas)

    def test_alcance_sin_protocolo_fuera_de_alcance(self):
        texto = skill_valida("editor-dopaminico").replace("**Si me piden algo fuera de esto:** protocolo, también cuando te llaman por nombre.", "")
        self.assertIn("editor-dopaminico: el Alcance no dice «Si me piden algo fuera»", self.revisar({"editor-dopaminico": texto}))

    def test_arranque_sin_datos_que_necesito(self):
        texto = skill_valida("narrativa-de-marca").replace("### Datos que necesito", "### Otra")
        self.assertIn("narrativa-de-marca: el Arranque no trae la lista «Datos que necesito»", self.revisar({"narrativa-de-marca": texto}))

    def test_algoritmo_con_pocos_pasos_verificables(self):
        texto = skill_valida("constructor-carruseles").replace("3. Revisión. Sale cuando: pasa la lista.", "3. Revisión.")
        self.assertIn("constructor-carruseles: el algoritmo tiene 2 pasos con «Sale cuando:» (mínimo 3)", self.revisar({"constructor-carruseles": texto}))

    def test_algoritmo_sin_tope_ni_lista(self):
        texto = skill_valida("constructor-carruseles").replace("Tope: 3 vueltas por paso.", "").replace("### Lista de control antes de entregar", "")
        fallas = self.revisar({"constructor-carruseles": texto})
        self.assertIn("constructor-carruseles: el algoritmo no dice el tope de vueltas", fallas)
        self.assertIn("constructor-carruseles: el algoritmo no trae «### Lista de control antes de entregar»", fallas)

    def test_arranque_sin_revision_del_entorno(self):
        texto = skill_valida("bienvenida").replace("### Revisión del entorno", "### Otra")
        self.assertIn("bienvenida: el Arranque no trae «### Revisión del entorno»", self.revisar({"bienvenida": texto}))

    def test_mapa_incompleto(self):
        texto = skill_valida("bienvenida").replace("`narrativa-de-marca`", "otra")
        self.assertIn("bienvenida: el mapa del catálogo no nombra a `narrativa-de-marca`", self.revisar({"bienvenida": texto}))

    def test_name_distinto_a_la_carpeta(self):
        texto = skill_valida("bienvenida").replace("name: bienvenida", "name: Bienvenida")
        fallas = self.revisar({"bienvenida": texto})
        self.assertTrue(any("el name del frontmatter" in f for f in fallas))

    def test_description_demasiado_larga(self):
        texto = skill_valida("bienvenida").replace("Úsala cuando", "x" * 1100)
        self.assertTrue(any("description de" in f for f in self.revisar({"bienvenida": texto})))

    def test_skill_demasiado_larga(self):
        texto = skill_valida("bienvenida") + "\nrelleno" * 600
        self.assertTrue(any("líneas (máximo 500)" in f for f in self.revisar({"bienvenida": texto})))

    def test_falta_lo_que_aprovecho(self):
        texto = skill_valida("constructor-carruseles").replace("## Lo que aprovecho de las otras skills", "## Otra")
        fallas = self.revisar({"constructor-carruseles": texto})
        self.assertIn("constructor-carruseles: falta la sección «## Lo que aprovecho de las otras skills»", fallas)
        self.assertIn("constructor-carruseles: «Lo que aprovecho de las otras skills» no lee avances.md", fallas)

    def test_entrega_sin_lo_que_sigue(self):
        texto = skill_valida("editor-dopaminico").replace("Cierra con «Lo que sigue: …».", "Cierra.")
        texto = texto.replace("- [ ] cierra con «Lo que sigue:»", "- [ ] cierra")
        fallas = self.revisar({"editor-dopaminico": texto})
        self.assertIn("editor-dopaminico: «Al entregar» no cierra con «Lo que sigue:» y «Después de esta skill:»", fallas)
        self.assertIn("editor-dopaminico: la lista de control no revisa el cierre con «Lo que sigue:»", fallas)

    def test_ruta_incompleta(self):
        texto = skill_valida("constructor-carruseles").replace("| paso | `investigador-contenido` |", "")
        self.assertIn("constructor-carruseles: la ruta del catálogo no nombra a `investigador-contenido`", self.revisar({"constructor-carruseles": texto}))

    def test_titulo_dentro_de_bloque_de_codigo_no_corta_la_seccion(self):
        texto = "## A\nuno\n```\n## no es titulo\n```\ndos\n## B\ntres"
        self.assertIn("dos", rc.seccion(texto, "## A"))
        self.assertNotIn("tres", rc.seccion(texto, "## A"))

    def test_frontmatter_con_saltos_de_linea_de_windows(self):
        campos = rc.leer_frontmatter("---\r\nname: x\r\ndescription: y\r\n---\r\n")
        self.assertEqual(campos, {"name": "x", "description": "y"})

    def test_seccion_corta_en_el_siguiente_titulo(self):
        self.assertEqual(rc.seccion("## A\nuno\n## B\ndos", "## A").strip(), "uno")
        self.assertEqual(rc.seccion("nada", "## A"), "")


if __name__ == "__main__":
    unittest.main()
