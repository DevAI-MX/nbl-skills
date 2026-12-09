"""Lo que truena en Windows: codificacion de los archivos y rutas con espacios y acentos."""
import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import audio_io  # noqa: E402
import cortes  # noqa: E402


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
