"""La instalación desde un chat tiene que funcionar en Windows sin pedirle a la persona que abra una terminal.

En Windows, con solo la app de escritorio, no existe el comando `claude`. Antes, Claude contestaba «hazlo tú desde
PowerShell» y la persona se quedaba sin skills (10-dic-2026). Estas pruebas revisan el README y las páginas de Skool.
"""
from __future__ import annotations

import re
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
INSTALADOR_WINDOWS = "irm https://claude.ai/install.ps1 | iex"
FRASE = re.compile(r"^Instala la skill `(?P<nombre>[a-z0-9-]+)` de .* en mi Claude Code\..*$", re.M)
ZIP = "https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/{}.zip"


def documentos() -> list[Path]:
    return [RAIZ / "README.md", *sorted((RAIZ / "paginas").glob("*.md"))]


def frases(doc: Path) -> list[re.Match]:
    return list(FRASE.finditer(doc.read_text(encoding="utf-8")))


def tiene_zip(nombre: str) -> bool:
    return (RAIZ / "descargas" / f"{nombre}.zip").is_file()


class FraseDeClaudeCode(unittest.TestCase):
    def test_hay_frases_que_revisar(self):
        self.assertGreater(sum(len(frases(d)) for d in documentos()), 0)

    def test_no_manda_a_la_persona_a_la_terminal(self):
        for doc in documentos():
            for f in frases(doc):
                with self.subTest(doc=doc.name, skill=f["nombre"]):
                    self.assertIn("no me pidas que abra una terminal", f.group(0))

    def test_ofrece_instalar_claude_code_en_windows(self):
        for doc in documentos():
            for f in frases(doc):
                with self.subTest(doc=doc.name, skill=f["nombre"]):
                    self.assertIn(INSTALADOR_WINDOWS, f.group(0))

    def test_las_propias_traen_su_zip_como_plan_b(self):
        for doc in documentos():
            for f in frases(doc):
                if not tiene_zip(f["nombre"]):
                    continue
                with self.subTest(doc=doc.name, skill=f["nombre"]):
                    self.assertIn(ZIP.format(f["nombre"]), f.group(0))
                    self.assertIn(r"$env:USERPROFILE\.claude\skills", f.group(0))

    def test_las_de_terceros_no_apuntan_a_un_zip_que_no_existe(self):
        for doc in documentos():
            for f in frases(doc):
                if tiene_zip(f["nombre"]):
                    continue
                with self.subTest(doc=doc.name, skill=f["nombre"]):
                    self.assertNotIn("/descargas/", f.group(0))


class InstalacionManualEnPowerShell(unittest.TestCase):
    """La CI de Windows corre el comando manual de los ZIP; su lista tiene que traer todos los ZIP publicados."""

    def test_la_lista_del_comando_trae_todos_los_zip(self):
        flujo = (RAIZ / ".github" / "workflows" / "pruebas.yml").read_text(encoding="utf-8")
        linea = re.search(r"^\s*\$skills = (.+)$", flujo, re.M)
        self.assertIsNotNone(linea, "falta el paso de PowerShell en la CI")
        en_comando = set(re.findall(r'"([a-z0-9-]+)"', linea.group(1)))
        publicados = {p.stem for p in (RAIZ / "descargas").glob("*.zip")}
        self.assertEqual(en_comando, publicados)


class LineaDeTerminal(unittest.TestCase):
    def test_dice_que_hacer_si_powershell_no_reconoce_claude(self):
        for doc in documentos():
            with self.subTest(doc=doc.name):
                self.assertIn(f"instala Claude Code con `{INSTALADOR_WINDOWS}`", doc.read_text(encoding="utf-8"))

    def test_dice_que_elijan_local_en_la_app_de_escritorio(self):
        for doc in documentos():
            with self.subTest(doc=doc.name):
                texto = doc.read_text(encoding="utf-8")
                self.assertIn("esté elegido Local y no Cloud", texto)
                self.assertIn("Microsoft Store", texto)


if __name__ == "__main__":
    unittest.main()
