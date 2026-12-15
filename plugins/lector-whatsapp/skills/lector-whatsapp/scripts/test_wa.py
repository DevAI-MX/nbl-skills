"""Pruebas de wa.py sin WhatsApp ni red: usan una base de mentira en una carpeta temporal."""
import os
import sqlite3
import subprocess
import sys
import tempfile
import time
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import wa  # noqa: E402

WA = Path(__file__).resolve().parent / "wa.py"
CHATS = [{"id": "1@s.whatsapp.net", "nombre": "José Pérez", "tel": "5215512345678"},
         {"id": "2@s.whatsapp.net", "nombre": "Jose Luis", "tel": ""},
         {"id": "3@g.us", "nombre": "Proyecto", "tel": ""}]


def correr(casa, *args):
    entorno = dict(os.environ, HOME=str(casa), LECTOR_WA_NOMBRE="Nora")
    return subprocess.run([sys.executable, str(WA), *args], env=entorno, capture_output=True, text=True,
                          encoding="utf-8", timeout=60)


def base_de_mentira(casa):
    d = Path(casa) / "Library/Group Containers/group.net.whatsapp.WhatsApp.shared"
    d.mkdir(parents=True)
    con = sqlite3.connect(d / "ChatStorage.sqlite")
    ahora = time.time() - wa.EPOCH_MAC
    con.executescript("""
        CREATE TABLE ZWACHATSESSION (Z_PK INTEGER, ZCONTACTJID TEXT, ZPARTNERNAME TEXT, ZLASTMESSAGEDATE REAL);
        CREATE TABLE ZWAMESSAGE (Z_PK INTEGER, ZCHATSESSION INTEGER, ZMESSAGEDATE REAL, ZISFROMME INTEGER,
                                 ZMESSAGETYPE INTEGER, ZTEXT TEXT, ZPUSHNAME TEXT, ZGROUPMEMBER INTEGER);
        CREATE TABLE ZWAGROUPMEMBER (Z_PK INTEGER, ZMEMBERJID TEXT);
        CREATE TABLE ZWAMEDIAITEM (ZMESSAGE INTEGER, ZMEDIALOCALPATH TEXT, ZTITLE TEXT);""")
    con.execute("INSERT INTO ZWACHATSESSION VALUES (1, '1@s.whatsapp.net', 'José Pérez', ?)", (ahora,))
    con.executemany("INSERT INTO ZWAMESSAGE VALUES (?, 1, ?, ?, 0, ?, NULL, NULL)",
                    [(1, ahora - 90 * 3600, 0, "mensaje viejo"), (2, ahora - 60, 0, "me mandas la propuesta?"),
                     (3, ahora - 30, 1, "hoy en la tarde")])
    con.commit()
    con.close()


class Buscar(unittest.TestCase):
    def test_nombre_sin_acentos_telefono_e_id(self):
        self.assertEqual([c["id"] for c in wa.resolver(CHATS, "jose")], ["1@s.whatsapp.net", "2@s.whatsapp.net"])
        self.assertEqual([c["id"] for c in wa.resolver(CHATS, "55 1234 5678")], ["1@s.whatsapp.net"])
        self.assertEqual([c["id"] for c in wa.resolver(CHATS, "3@g.us")], ["3@g.us"])

    def test_si_casa_con_varios_no_adivina(self):
        with self.assertRaises(SystemExit):
            wa.uno(CHATS, "jose")


class SoloLectura(unittest.TestCase):
    def test_el_script_no_trae_como_mandar_ni_marcar_leido(self):
        texto = WA.read_text(encoding="utf-8")
        for prohibido in ("sendMessage", "sendTextMsg", "SendMsg", "sendSeen", "sendReaction", "WAWebSend"):
            self.assertNotIn(prohibido, texto)


@unittest.skipUnless(sys.platform == "darwin", "la base local solo existe en Mac")
class Mac(unittest.TestCase):
    def test_lee_las_horas_pedidas_con_tu_nombre(self):
        with tempfile.TemporaryDirectory() as casa:
            base_de_mentira(casa)
            r = correr(casa, "leer", "perez", "--horas", "48")
            self.assertEqual(r.returncode, 0, r.stderr)
            self.assertIn("José Pérez | me mandas la propuesta?", r.stdout)
            self.assertIn("Nora | hoy en la tarde", r.stdout)
            self.assertNotIn("mensaje viejo", r.stdout)

    def test_sin_whatsapp_desktop_lo_dice_y_no_abre_el_navegador(self):
        with tempfile.TemporaryDirectory() as casa:
            for comando in (["estado"], ["chats"]):
                r = correr(casa, *comando)
                self.assertEqual(r.returncode, 1)
                self.assertIn("WhatsApp Desktop", r.stderr)


if __name__ == "__main__":
    unittest.main()
