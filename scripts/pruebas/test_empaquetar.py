import sys
import tempfile
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import empaquetar as em  # noqa: E402


class Empaquetar(unittest.TestCase):
    def test_zip_con_la_skill_sin_basura_y_siempre_igual(self):
        with tempfile.TemporaryDirectory() as tmp:
            raiz = Path(tmp)
            carpeta = raiz / "plugins" / "demo" / "skills" / "demo"
            (carpeta / "scripts" / "__pycache__").mkdir(parents=True)
            (carpeta / "SKILL.md").write_text("hola", encoding="utf-8")
            (carpeta / "scripts" / "a.py").write_text("print(1)", encoding="utf-8")
            (carpeta / "scripts" / "__pycache__" / "a.cpython.pyc").write_bytes(b"x")
            primero = em.empaquetar("demo", raiz).read_bytes()
            segundo = em.empaquetar("demo", raiz).read_bytes()
            self.assertEqual(primero, segundo)
            with zipfile.ZipFile(raiz / "descargas" / "demo.zip") as z:
                self.assertEqual(z.namelist(), ["demo/SKILL.md", "demo/scripts/a.py"])

    def test_bienvenida_no_lleva_zip(self):
        with tempfile.TemporaryDirectory() as tmp:
            raiz = Path(tmp)
            for nombre in ("bienvenida", "demo"):
                carpeta = raiz / "plugins" / nombre / "skills" / nombre
                carpeta.mkdir(parents=True)
                (carpeta / "SKILL.md").write_text("x", encoding="utf-8")
            self.assertEqual(em.skills_propias(raiz), ["demo"])


if __name__ == "__main__":
    unittest.main()
