"""El hook de bienvenida corre con el comando real de hooks.json en los dos shells que usa Claude Code.

Claude Code corre un hook en `sh` (Mac y Linux), en Git Bash (Windows) o en PowerShell (Windows sin Git Bash).
Cada prueba arma un registro de plugins de mentiras, corre el comando tal cual y revisa lo que le dice a Claude y
las marcas que deja. La parte de PowerShell solo corre donde hay PowerShell (en la CI, el runner de Windows).
"""
import json
import os
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
PLUGIN = RAIZ / "plugins" / "bienvenida"
GIT_BASH = Path(r"C:\Program Files\Git\bin\bash.exe")
CATALOGO = "nbl-skills"


def hook_de_inicio():
    datos = json.loads((PLUGIN / "hooks" / "hooks.json").read_text(encoding="utf-8"))
    (grupo,) = datos["hooks"]["SessionStart"]
    (hook,) = grupo["hooks"]
    return hook


def shell_posix():
    if sys.platform != "win32":
        return ["sh", "-c"]
    return [str(GIT_BASH), "-c"] if GIT_BASH.exists() else None


def shell_powershell():
    programa = shutil.which("powershell") or shutil.which("pwsh")
    return [programa, "-NoProfile", "-NonInteractive", "-Command"] if programa else None


class Escenario:
    """Una carpeta temporal con un registro de plugins, una caché de catálogo y la carpeta de marcas."""

    def __init__(self, carpeta: Path):
        self.carpeta = carpeta
        cache = carpeta / "config" / "plugins" / "cache" / CATALOGO
        self.raiz_plugin = cache / "bienvenida" / "1.0.0"
        shutil.copytree(PLUGIN / "hooks", self.raiz_plugin / "hooks")
        self.skill = cache / "optimizador-bio-ig" / "0.3.0"
        (self.skill / "skills" / "optimizador-bio-ig").mkdir(parents=True)
        (self.skill / "skills" / "optimizador-bio-ig" / "SKILL.md").write_text("---\n---\n", encoding="utf-8")
        self.paquete = cache / "paquete" / "1.0.0"
        self.paquete.mkdir(parents=True)
        self.vistas = carpeta / "vistas"
        self.vistas.mkdir()
        (self.vistas / "ya-vista").write_text("", encoding="utf-8")
        self._escribir_registro(cache)

    def _escribir_registro(self, cache: Path):
        def entrada(ruta):
            return [{"scope": "user", "installPath": str(ruta), "version": "1.0.0"}]

        registro = {"version": 2, "plugins": {
            f"bienvenida@{CATALOGO}": entrada(self.raiz_plugin),
            f"optimizador-bio-ig@{CATALOGO}": entrada(self.skill),
            f"paquete@{CATALOGO}": entrada(self.paquete),
            f"ya-vista@{CATALOGO}": entrada(cache / "ya-vista" / "1.0.0"),
            "ajena@otro-catalogo": entrada(self.carpeta / "ajena"),
        }}
        destino = self.carpeta / "config" / "plugins" / "installed_plugins.json"
        destino.write_text(json.dumps(registro, indent=2), encoding="utf-8")

    def entorno(self, **extra):
        env = {k: v for k, v in os.environ.items() if k not in ("PLUGIN_ROOT", "CLAUDE_CODE_ENTRYPOINT")}
        env.update(CLAUDE_CONFIG_DIR=str(self.carpeta / "config"), SKILLS_BIENVENIDA_DIR=str(self.vistas),
                   CLAUDE_PLUGIN_ROOT=str(self.raiz_plugin), **extra)
        return env

    def correr(self, shell, **extra):
        resultado = subprocess.run([*shell, hook_de_inicio()["command"]], capture_output=True, timeout=60,
                                   env=self.entorno(**extra), cwd=self.carpeta)
        return resultado.returncode, resultado.stdout.decode("utf-8"), resultado.stderr.decode("utf-8", "replace")

    def marcas(self):
        return sorted(p.name for p in self.vistas.iterdir())


def normalizada(salida: str):
    """La salida sin diferencias de plataforma: diagonales iguales, saltos de línea iguales, skills en orden."""
    lineas = salida.replace("\r\n", "\n").replace("\\", "/").split("\n")
    skills = sorted(l for l in lineas if l.startswith("- "))
    resto = [l for l in lineas if not l.startswith("- ")]
    return resto, skills


class HookDeBienvenida:
    """Pruebas que corren igual en cada shell; las subclases dicen cuál."""

    shell = None

    def setUp(self):
        if self.shell is None:
            self.skipTest("este shell no está en esta máquina")
        self._tmp = tempfile.TemporaryDirectory()
        self.escenario = Escenario(Path(self._tmp.name))

    def tearDown(self):
        self._tmp.cleanup()

    def test_presenta_solo_las_skills_nuevas_del_catalogo(self):
        codigo, salida, errores = self.escenario.correr(self.shell)
        self.assertEqual(codigo, 0, errores)
        _, skills = normalizada(salida)
        ruta = str(self.escenario.skill).replace("\\", "/")
        self.assertEqual(skills, [
            f"- optimizador-bio-ig: lee {ruta}/skills/optimizador-bio-ig/SKILL.md",
            "- paquete: trae varias skills: lee la description de cada SKILL.md en las carpetas de "
            f"{str(self.escenario.paquete).replace(chr(92), '/')} y preséntalas como un solo paquete",
        ])

    def test_saluda_la_primera_vez_con_acentos_intactos(self):
        _, salida, _ = self.escenario.correr(self.shell)
        self.assertIn("BIENVENIDA DE LAS SKILLS", salida)
        self.assertIn("Es la primera vez que esta persona abre Claude Code", salida)
        self.assertIn("Qué hace y para qué le sirve", salida)

    def test_marca_lo_presentado_y_no_repite(self):
        self.escenario.correr(self.shell)
        self.assertEqual(self.escenario.marcas(), ["bienvenida", "optimizador-bio-ig", "paquete", "ya-vista"])
        codigo, salida, errores = self.escenario.correr(self.shell)
        self.assertEqual((codigo, salida.strip()), (0, ""), errores)

    def test_calla_en_codex_y_en_corridas_automaticas(self):
        for extra in ({"PLUGIN_ROOT": "x"}, {"CLAUDE_CODE_ENTRYPOINT": "sdk-py"}):
            with self.subTest(extra=extra):
                codigo, salida, errores = self.escenario.correr(self.shell, **extra)
                self.assertEqual((codigo, salida.strip()), (0, ""), errores)
        self.assertEqual(self.escenario.marcas(), ["ya-vista"])


class EnShPosixOGitBash(HookDeBienvenida, unittest.TestCase):
    shell = shell_posix()


class EnPowerShell(HookDeBienvenida, unittest.TestCase):
    shell = shell_powershell()


class MismaSalidaEnLosDosShells(unittest.TestCase):
    def test_powershell_dice_lo_mismo_que_bash(self):
        if shell_posix() is None or shell_powershell() is None:
            self.skipTest("hacen falta los dos shells (en la CI, el runner de Windows)")
        salidas = []
        for shell in (shell_posix(), shell_powershell()):
            with tempfile.TemporaryDirectory() as tmp:
                escenario = Escenario(Path(tmp))
                _, salida, _ = escenario.correr(shell)
                salidas.append(normalizada(salida.replace(str(escenario.carpeta), "<tmp>")
                                           .replace(str(escenario.carpeta).replace("\\", "/"), "<tmp>")))
        self.assertEqual(salidas[0], salidas[1])


class ComandoDelHook(unittest.TestCase):
    def test_no_depende_de_que_exista_bash(self):
        hook = hook_de_inicio()
        self.assertNotIn("shell", hook, "sin shell fijo, Windows sin Git Bash usa PowerShell")
        self.assertNotIn("args", hook)
        self.assertIn("bienvenida.ps1", hook["command"])
        self.assertTrue((PLUGIN / "hooks" / "bienvenida.ps1").is_file())


if __name__ == "__main__":
    unittest.main()
