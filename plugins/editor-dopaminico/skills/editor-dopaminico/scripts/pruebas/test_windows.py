"""Lo que truena en Windows: codificacion de los archivos, rutas con espacios y acentos, y la consola."""
import ast
import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

CARPETA_SCRIPTS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(CARPETA_SCRIPTS))
import audio_io  # noqa: E402
import cortes  # noqa: E402
import revisar_subtitulos  # noqa: E402
import tv_vieja  # noqa: E402

SCRIPTS = sorted(CARPETA_SCRIPTS.glob("*.py"))


def _llamadas(ruta):
    return [n for n in ast.walk(ast.parse(ruta.read_text(encoding="utf-8"))) if isinstance(n, ast.Call)]


def _nombre(llamada):
    f = llamada.func
    return f.attr if isinstance(f, ast.Attribute) else getattr(f, "id", "")


def _kwargs(llamada):
    return {k.arg: k.value for k in llamada.keywords}


def _modo_binario(llamada):
    modo = llamada.args[1] if len(llamada.args) > 1 else _kwargs(llamada).get("mode")
    return isinstance(modo, ast.Constant) and "b" in str(modo.value)


@pytest.mark.parametrize("codificacion", ["utf-8", "utf-8-sig", "utf-16"])
def test_lee_lo_que_guarda_powershell(tmp_path, codificacion):
    ruta = tmp_path / "carpeta con acentos é" / "cortes.json"
    ruta.parent.mkdir()
    ruta.write_bytes('{"tramos": [[0, 1.5]], "nota": "año"}'.encode(codificacion))
    assert json.loads(audio_io.leer_texto(ruta))["nota"] == "año"
    assert cortes._leer_tramos(ruta) == [(0.0, 1.5)]


def test_salida_en_utf8_sin_bom(tmp_path):
    entrada, salida = tmp_path / "cortes.json", tmp_path / "mi filtro.txt"
    entrada.write_text("[[0, 1], [2, 3]]", encoding="utf-8")
    assert cortes.main(["filtro", str(entrada), "--salida", str(salida)]) == 0
    assert salida.read_bytes().startswith(b"[0:v]trim=") and b"\r" not in salida.read_bytes()


def test_subtitulos_srt_guardado_en_utf16(tmp_path):
    ruta = tmp_path / "subtítulos del reel.srt"
    ruta.write_bytes("1\r\n00:00:00,000 --> 00:00:01,200\r\nAñadí la canción\r\n".encode("utf-16"))
    cues = revisar_subtitulos.leer_cues(ruta)
    assert cues == [{"text": "Añadí la canción", "start": 0.0, "end": 1.2}]


def test_wav_en_ruta_con_espacios_y_acentos(tmp_path):
    ruta = tmp_path / "Mis vídeos" / "voz grabada.wav"
    ruta.parent.mkdir()
    audio_io.escribir_wav(ruta, [0.0, 0.5, -0.5] * 1000)
    assert len(audio_io.leer_audio(ruta)) == 3000


@pytest.mark.skipif(shutil.which("ffmpeg") is None, reason="hace falta ffmpeg")
def test_ffmpeg_recibe_ruta_con_espacios_y_acentos(tmp_path):
    ruta = tmp_path / "Carpeta de Ana é" / "crudo del reel.wav"
    ruta.parent.mkdir()
    audio_io.escribir_wav(ruta, [0.0] * 44100, sr=44100)   # 44.1 kHz obliga a pasar por ffmpeg
    assert abs(len(audio_io.leer_audio(ruta, sr=16000)) - 16000) <= 2


def test_tv_vieja_no_parte_las_rutas():
    entrada, salida = Path("C:/Users/Ana María/mi historia.mp4"), Path("C:/Users/Ana María/mi historia tv.mp4")
    cmd = tv_vieja.comando("ffmpeg", entrada, Path("lineas.pgm"), salida)
    assert str(entrada) in cmd and str(salida) in cmd


@pytest.mark.parametrize("script", SCRIPTS, ids=lambda p: p.name)
def test_archivos_de_texto_en_utf8(script):
    sin_codificacion = []
    for c in _llamadas(script):
        nombre, kw = _nombre(c), _kwargs(c)
        if nombre == "open" and not _modo_binario(c) and "encoding" not in kw and isinstance(c.func, ast.Name):
            sin_codificacion.append(f"open() en la linea {c.lineno}")
        if nombre in ("read_text", "write_text") and "encoding" not in kw:
            sin_codificacion.append(f"{nombre}() en la linea {c.lineno}")
        texto = kw.get("text") or kw.get("universal_newlines")
        if nombre == "run" and isinstance(texto, ast.Constant) and texto.value and "encoding" not in kw:
            sin_codificacion.append(f"subprocess.run(text=True) en la linea {c.lineno}")
    assert not sin_codificacion, f"{script.name}: {sin_codificacion}"


@pytest.mark.parametrize("script", SCRIPTS, ids=lambda p: p.name)
def test_sin_shell(script):
    for c in _llamadas(script):
        shell = _kwargs(c).get("shell")
        assert not (isinstance(shell, ast.Constant) and shell.value), f"{script.name}: shell=True en {c.lineno}"
        assert _nombre(c) != "system", f"{script.name}: os.system en la linea {c.lineno}"


@pytest.mark.parametrize("script", [s for s in SCRIPTS if "__main__" in s.read_text(encoding="utf-8")],
                         ids=lambda p: p.name)
def test_consola_en_utf8(script):
    assert "reconfigure(encoding=\"utf-8\"" in script.read_text(encoding="utf-8")


@pytest.mark.parametrize("script", [s for s in SCRIPTS if "__main__" in s.read_text(encoding="utf-8")],
                         ids=lambda p: p.name)
def test_ayuda_con_acentos_en_consola_no_utf8(script, tmp_path):
    entorno = {"PYTHONIOENCODING": "cp1252", "PATH": "", "SYSTEMROOT": ""}
    proc = subprocess.run([sys.executable, str(script), "--help"], capture_output=True, env=entorno, cwd=tmp_path)
    if b"No module named 'numpy'" in proc.stderr:
        pytest.skip("este python no trae numpy")
    assert proc.returncode == 0, proc.stderr.decode("utf-8", "replace")[-300:]
