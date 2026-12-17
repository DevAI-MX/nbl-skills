#!/usr/bin/env python3
"""lector-whatsapp: lee TUS chats de WhatsApp Desktop. SOLO LECTURA: nunca manda nada.

Funciona en Mac y en Windows, sin instalar librerías (solo Python 3.8 o más nuevo).

  Mac       Lee una COPIA de la base local de WhatsApp Desktop (nunca la base viva).
  Windows   La base de la app está cifrada, así que lee desde la app abierta: la arranca
            en modo lectura (puerto de depuración local, solo en esta computadora) y
            consulta los chats ya descifrados. Al terminar, `wa.py cerrar` la reinicia normal.

Uso:
  wa.py estado                          qué fuente usa y si está lista
  wa.py chats [patrón] [--n 40]         chats recientes
  wa.py buscar <nombre|teléfono>        a qué chat(s) corresponde
  wa.py leer <chat> [--n 60] [--desde AAAA-MM-DD] [--horas H] [--audios] [--medios]
  wa.py config [--nombre TuNombre]      cómo sales tú en la salida
  wa.py cerrar                          Windows: deja WhatsApp en modo normal

Opciones generales: --fuente auto|mac|windows   (auto: Mac→mac, Windows→windows)
                    --reiniciar   (Windows) permite cerrar y volver a abrir WhatsApp

<chat> = id del chat, teléfono (con o sin lada) o pedazo del nombre. Si casa con varios,
lista y sale: adivinar sería peor que preguntar.
"""
import argparse
import base64
import hashlib
import json
import os
import re
import shutil
import socket
import sqlite3
import subprocess
import sys
import time
import unicodedata
import urllib.request
from datetime import datetime, timedelta
from pathlib import Path

if hasattr(sys.stdout, "reconfigure"):  # consola de Windows: que no truene con acentos ni emojis
    for _s in (sys.stdout, sys.stderr):
        try:
            _s.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass

H = Path.home()
ES_WIN = sys.platform == "win32"
ES_MAC = sys.platform == "darwin"
CACHE = Path(os.environ.get("LOCALAPPDATA", H / ".cache")) / "lector-whatsapp" if ES_WIN else H / ".cache/lector-whatsapp"
CONFIG = Path(os.environ.get("APPDATA", H / ".config")) / "lector-whatsapp/config.json" if ES_WIN \
    else H / ".config/lector-whatsapp/config.json"
PUERTO = int(os.environ.get("LECTOR_WA_PUERTO", "9333"))
VARIABLE_WV2 = "WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS"

MAC_BASE = H / "Library/Group Containers/group.net.whatsapp.WhatsApp.shared"
MAC_DB = MAC_BASE / "ChatStorage.sqlite"
MAC_CONTACTOS = MAC_BASE / "ContactsV2.sqlite"
MAC_MEDIA = MAC_BASE / "Message/Media"
EPOCH_MAC = 978307200
TIPOS_MAC = {0: "chat", 1: "imagen", 2: "video", 3: "audio", 4: "contacto", 5: "ubicacion", 6: "evento",
             7: "link", 8: "documento", 11: "sticker", 14: "borrado", 15: "sticker", 46: "encuesta"}
ETIQUETAS = {"chat": "", "imagen": "[imagen] ", "image": "[imagen] ", "video": "[video] ", "audio": "[nota de voz] ",
             "ptt": "[nota de voz] ", "contacto": "[contacto] ", "vcard": "[contacto] ", "ubicacion": "[ubicación] ",
             "location": "[ubicación] ", "evento": "[evento de grupo] ", "link": "[link] ", "documento": "[documento] ",
             "document": "[documento] ", "sticker": "[sticker] ", "borrado": "[mensaje borrado] ",
             "revoked": "[mensaje borrado] ", "encuesta": "[encuesta] ", "poll_creation": "[encuesta] ",
             "ptv": "[video] ", "gp2": "[evento de grupo] ", "notification_template": "[aviso] ",
             "e2e_notification": "[aviso] ", "call_log": "[llamada] ", "ciphertext": "[mensaje sin descifrar] "}
ES_AUDIO = {"audio", "ptt"}
ES_ARCHIVO = {"imagen", "image", "video", "ptv", "documento", "document", "audio", "ptt", "sticker"}


def salir(msg, codigo=1):
    print(msg, file=sys.stderr)
    sys.exit(codigo)


def normal(s):
    s = unicodedata.normalize("NFD", (s or "").lower())
    return "".join(ch for ch in s if unicodedata.category(ch) != "Mn")


def leer_config():
    try:
        d = json.loads(CONFIG.read_text(encoding="utf-8"))
        return d if isinstance(d, dict) else {}
    except (OSError, ValueError):
        return {}


CFG = leer_config()
NOMBRE = (os.environ.get("LECTOR_WA_NOMBRE") or CFG.get("nombre") or "Yo").strip()


def cache_privado(sub=""):
    """El caché guarda copias SIN cifrar (base, audios, transcripciones): solo para su dueño."""
    d = CACHE / sub if sub else CACHE
    try:
        d.mkdir(parents=True, exist_ok=True)
        if not ES_WIN:
            for p in [CACHE, d]:
                os.chmod(p, 0o700)
    except PermissionError:
        sys.exit(f"No me dejan escribir en {CACHE}, donde guardo mi copia de lectura. Si estás en Codex u otro agente con "
                 "permisos limitados, pídele a la persona permiso para correr este mismo comando fuera de ese límite.")
    return d


def privado(p: Path):
    if not ES_WIN:
        os.chmod(p, 0o600)


# ======================================================================
# Fuente Mac: copia de la base local
# ======================================================================

class FuenteMac:
    nombre = "mac"

    def __init__(self):
        if not MAC_DB.exists():
            salir("No encuentro la base de WhatsApp Desktop en esta Mac. ¿Está instalada la app de WhatsApp "
                  "(la de la App Store) y con sesión iniciada? Si el script se queda colgado, macOS está "
                  "pidiendo permiso para leer datos de WhatsApp: acéptalo.")
        self.con = sqlite3.connect(f"file:{self._copia(MAC_DB)}?mode=ro", uri=True)
        self.con.row_factory = sqlite3.Row
        self._libreta = None

    @staticmethod
    def _copia(orig: Path) -> Path:
        cache_privado()
        dest = CACHE / orig.name
        vivo = max(Path(str(orig) + e).stat().st_mtime for e in ("", "-wal") if Path(str(orig) + e).exists())
        if not dest.exists() or dest.stat().st_mtime < vivo:
            for e in ("", "-wal", "-shm"):
                o, d = Path(str(orig) + e), Path(str(dest) + e)
                if o.exists():
                    shutil.copy2(o, d)
                    privado(d)
                elif d.exists():
                    d.unlink()
            os.utime(dest, (vivo, vivo))
        return dest

    def estado(self):
        n = self.con.execute("SELECT COUNT(*) FROM ZWACHATSESSION").fetchone()[0]
        return f"Lista: base local de WhatsApp Desktop (Mac), {n} chats."

    def libreta(self):
        if self._libreta is not None:
            return self._libreta
        out = {}
        if MAC_CONTACTOS.exists():
            try:
                con = sqlite3.connect(f"file:{self._copia(MAC_CONTACTOS)}?mode=ro", uri=True)
                cols = {r[1] for r in con.execute("PRAGMA table_info(ZWAADDRESSBOOKCONTACT)")}
                if "ZFULLNAME" in cols:
                    for c in ("ZWHATSAPPID", "ZLID"):
                        if c in cols:
                            for jid, n in con.execute(f"SELECT {c}, ZFULLNAME FROM ZWAADDRESSBOOKCONTACT "
                                                      f"WHERE {c} IS NOT NULL"):
                                if n:
                                    out[jid] = n
                    if "ZPHONENUMBER" in cols:
                        for tel, n in con.execute("SELECT ZPHONENUMBER, ZFULLNAME FROM ZWAADDRESSBOOKCONTACT "
                                                  "WHERE ZPHONENUMBER IS NOT NULL"):
                            d = re.sub(r"\D", "", tel or "")
                            if d and n:
                                out.setdefault("tel:" + d, n)
            except sqlite3.Error:
                pass
        self._libreta = out
        return out

    def chats(self):
        filas = self.con.execute("""
            SELECT Z_PK pk, ZCONTACTJID jid, ZPARTNERNAME nombre, ZLASTMESSAGEDATE ult
              FROM ZWACHATSESSION
             WHERE ZCONTACTJID IS NOT NULL AND ZLASTMESSAGEDATE IS NOT NULL
             ORDER BY ZLASTMESSAGEDATE DESC""").fetchall()
        try:
            perfiles = dict(self.con.execute("SELECT ZJID, ZPUSHNAME FROM ZWAPROFILEPUSHNAME"))
        except sqlite3.Error:
            perfiles = {}
        return [{"id": f["jid"], "pk": f["pk"], "nombre": f["nombre"] or f["jid"],
                 "perfil": perfiles.get(f["jid"]) or "", "tel": tel_de(f["jid"]),
                 "t": f["ult"] + EPOCH_MAC, "grupo": f["jid"].endswith("@g.us")} for f in filas]

    def mensajes(self, chat, n=None, desde=None):
        cols = {r[1] for r in self.con.execute("PRAGMA table_info(ZWAMESSAGE)")}
        push = "m.ZPUSHNAME" if "ZPUSHNAME" in cols else "NULL"
        hay_ppn = self.con.execute("SELECT 1 FROM sqlite_master WHERE name='ZWAPROFILEPUSHNAME'").fetchone()
        ppn_sel = "ppn.ZPUSHNAME" if hay_ppn else "NULL"
        ppn_join = "LEFT JOIN ZWAPROFILEPUSHNAME ppn ON ppn.ZJID = gm.ZMEMBERJID" if hay_ppn else ""
        filtro, params = "m.ZCHATSESSION = ?", [chat["pk"]]
        if desde is not None:
            filtro += " AND m.ZMESSAGEDATE > ?"
            params.append(desde.timestamp() - EPOCH_MAC)
        limite = n and desde is None
        if limite:
            params.append(n)
        filas = self.con.execute(f"""
            SELECT m.ZMESSAGEDATE f, m.ZISFROMME yo, m.ZMESSAGETYPE tipo, m.ZTEXT texto,
                   {push} push, gm.ZMEMBERJID miembro, {ppn_sel} perfil,
                   mi.ZMEDIALOCALPATH ruta, mi.ZTITLE titulo
              FROM ZWAMESSAGE m
              LEFT JOIN ZWAGROUPMEMBER gm ON gm.Z_PK = m.ZGROUPMEMBER
              {ppn_join}
              LEFT JOIN ZWAMEDIAITEM mi ON mi.ZMESSAGE = m.Z_PK
             WHERE {filtro}
             ORDER BY m.ZMESSAGEDATE {'DESC LIMIT ?' if limite else 'ASC'}""", params).fetchall()
        if limite:
            filas = list(reversed(filas))
        lib = self.libreta()
        out = []
        for m in filas:
            if m["yo"] == 1:
                autor = NOMBRE
            else:
                autor = lib.get(m["miembro"] or "") or m["perfil"] or ""
                p = m["push"]
                if not autor and p and len(p) <= 28 and not re.search(r"[+/=]", p):
                    autor = p
                autor = autor or chat["nombre"]
            ruta = MAC_MEDIA / m["ruta"].replace("Media/", "", 1) if m["ruta"] else None
            out.append({"t": m["f"] + EPOCH_MAC, "autor": autor, "tipo": TIPOS_MAC.get(m["tipo"], "adjunto"),
                        "texto": m["texto"] or m["titulo"] or "", "ruta": ruta})
        return out

    def archivo(self, msg):
        r = msg.get("ruta")
        return r if r and r.exists() else None


# ======================================================================
# Fuente web (Windows y navegador): la app abierta, por el protocolo de depuración local
# ======================================================================

class WebSocket:
    """Cliente WebSocket mínimo (RFC 6455) solo para 127.0.0.1, sin librerías."""

    def __init__(self, url, timeout=120):
        m = re.match(r"ws://([^:/]+):(\d+)(/.*)", url)
        if not m:
            raise ValueError(url)
        host, port, ruta = m.group(1), int(m.group(2)), m.group(3)
        self.s = socket.create_connection((host, port), timeout=timeout)
        llave = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET {ruta} HTTP/1.1\r\nHost: {host}:{port}\r\nUpgrade: websocket\r\n"
                        f"Connection: Upgrade\r\nSec-WebSocket-Key: {llave}\r\nSec-WebSocket-Version: 13\r\n\r\n")
                       .encode())
        resp = b""
        while b"\r\n\r\n" not in resp:
            trozo = self.s.recv(4096)
            if not trozo:
                raise ConnectionError("la app cerró la conexión")
            resp += trozo
        if b" 101 " not in resp.split(b"\r\n", 1)[0]:
            raise ConnectionError(resp.split(b"\r\n", 1)[0].decode(errors="replace"))
        self.buf = resp.split(b"\r\n\r\n", 1)[1]

    def _leer(self, n):
        while len(self.buf) < n:
            trozo = self.s.recv(max(65536, n - len(self.buf)))
            if not trozo:
                raise ConnectionError("la app cerró la conexión")
            self.buf += trozo
        d, self.buf = self.buf[:n], self.buf[n:]
        return d

    def enviar(self, texto, opcode=1):
        datos = texto.encode() if isinstance(texto, str) else texto
        cab = bytes([0x80 | opcode])
        n = len(datos)
        if n < 126:
            cab += bytes([0x80 | n])
        elif n < 65536:
            cab += bytes([0x80 | 126]) + n.to_bytes(2, "big")
        else:
            cab += bytes([0x80 | 127]) + n.to_bytes(8, "big")
        mascara = os.urandom(4)
        self.s.sendall(cab + mascara + bytes(b ^ mascara[i % 4] for i, b in enumerate(datos)))

    def recibir(self):
        partes = []
        while True:
            b1, b2 = self._leer(2)
            fin, opcode, n = b1 & 0x80, b1 & 0x0F, b2 & 0x7F
            if n == 126:
                n = int.from_bytes(self._leer(2), "big")
            elif n == 127:
                n = int.from_bytes(self._leer(8), "big")
            mascara = self._leer(4) if b2 & 0x80 else None
            datos = self._leer(n)
            if mascara:
                datos = bytes(b ^ mascara[i % 4] for i, b in enumerate(datos))
            if opcode == 8:
                raise ConnectionError("la app cerró la conexión")
            if opcode == 9:
                self.enviar(datos, opcode=10)
                continue
            if opcode in (0, 1, 2):
                partes.append(datos)
                if fin:
                    return b"".join(partes).decode("utf-8", errors="replace")

    def cerrar(self):
        try:
            self.s.close()
        except OSError:
            pass


# Código que corre dentro de la página de WhatsApp (solo lee). `window.require` es el
# cargador de módulos de WhatsApp Web; la app de Windows es esa misma página.
JS_BASE = r"""
const R = window.require;
const C = R("WAWebCollections");
const nombreChat = c => c.formattedTitle || c.name || (c.contact && (c.contact.name || c.contact.pushname)) || c.id.user;
const idChat = c => c.id._serialized;
const telDe = c => {
  if (c.id.server === "c.us") return c.id.user;
  const pn = c.contact && c.contact.phoneNumber;
  return pn && pn.user ? pn.user : "";
};
const chatDe = id => C.Chat.get(id);
const msgPlano = m => ({
  id: (m.id && m.id._serialized) || "", t: m.t || 0, yo: !!(m.id && m.id.fromMe), tipo: m.type || "",
  texto: m.type === "chat" ? (m.body || "") : (m.caption || m.filename || (m.type === "location" ? (m.loc || "") : "")),
  autor: (m.id && m.id.fromMe) ? "" : ((m.senderObj && (m.senderObj.name || m.senderObj.pushname || m.senderObj.verifiedName)) || m.notifyName || ""),
  archivo: !!(m.mediaData || m.directPath), nombreArchivo: m.filename || "", mime: m.mimetype || ""
});
"""

JS_LISTO = r"""(() => {
  try {
    if (typeof window.require !== "function") return {listo: false, motivo: "cargando"};
    const C = window.require("WAWebCollections");
    const n = C.Chat.getModelsArray().length;
    if (n > 0) return {listo: true, chats: n};
    if (document.querySelector("canvas") && !document.querySelector("#pane-side"))
      return {listo: false, motivo: "qr"};
    return {listo: false, motivo: "cargando"};
  } catch (e) { return {listo: false, motivo: "cargando", error: String(e)}; }
})()"""

JS_CHATS = "(() => {" + JS_BASE + r"""
  return C.Chat.getModelsArray().map(c => ({id: idChat(c), nombre: nombreChat(c), tel: telDe(c),
    perfil: (c.contact && c.contact.pushname) || "", t: c.t || 0, grupo: c.id.server === "g.us"}))
    .sort((a, b) => b.t - a.t);
})()"""

JS_MENSAJES = "(async () => {" + JS_BASE + r"""
  let chat = chatDe(__ID__);
  if (!chat) { try { chat = C.Chat.get(R("WAWebWidFactory").createWid(__ID__)); } catch (e) {} }
  if (!chat) return {error: "chat no encontrado"};
  const n = __N__, desde = __DESDE__;
  const cargar = R("WAWebChatLoadMessages");
  const visto = new Map();
  const juntar = lista => { for (const m of (lista || [])) { const k = (m.id && m.id._serialized) || ("t" + m.t + Math.random()); if (!visto.has(k)) visto.set(k, m); } };
  juntar(chat.msgs.getModelsArray());
  const viejo = () => { let v = Infinity; for (const m of visto.values()) if (m.t && m.t < v) v = m.t; return v; };
  let aviso = "";
  for (let i = 0; i < 300; i++) {
    if (desde ? viejo() <= desde : visto.size >= n) break;
    let nuevos = null;
    try { nuevos = await cargar.loadEarlierMsgs({chat}); }
    catch (e1) {
      try { nuevos = await cargar.loadEarlierMsgs(chat, chat.msgs); }
      catch (e2) { aviso = "no se pudieron cargar mensajes anteriores: " + (e1 && e1.message); break; }
    }
    const antes = visto.size;
    juntar(Array.isArray(nuevos) ? nuevos : []);
    juntar(chat.msgs.getModelsArray());
    if (visto.size === antes) break;
  }
  let ms = [...visto.values()].filter(m => !m.isNotification).sort((a, b) => (a.t || 0) - (b.t || 0)).map(msgPlano);
  if (desde) ms = ms.filter(m => m.t > desde); else ms = ms.slice(-n);
  return {mensajes: ms, aviso};
})()"""

JS_ARCHIVO = "(async () => {" + JS_BASE + r"""
  const m = C.Msg.get(__ID__) || ((await C.Msg.getMessagesById([__ID__])) || {messages: []}).messages[0];
  if (!m || !m.mediaData) return {error: "sin archivo"};
  try { await m.downloadMedia({downloadEvenIfExpensive: true, rmrReason: 1, isUserInitiated: true}); } catch (e) {}
  let blob = null;
  try { blob = R("WAWebMediaInMemoryBlobCache").InMemoryMediaBlobCache.get(m.mediaObject && m.mediaObject.filehash); } catch (e) {}
  if (!blob && m.mediaObject && m.mediaObject.mediaBlob) { try { blob = m.mediaObject.mediaBlob.forceToBlob(); } catch (e) {} }
  let buf = blob ? await blob.arrayBuffer() : null;
  if (!buf && m.directPath) {
    try {
      buf = await R("WAWebDownloadManager").downloadManager.downloadAndMaybeDecrypt({directPath: m.directPath,
        encFilehash: m.encFilehash, filehash: m.filehash, mediaKey: m.mediaKey, mediaKeyTimestamp: m.mediaKeyTimestamp,
        type: m.type, signal: (new AbortController()).signal});
    } catch (e) {}
  }
  if (!buf) return {error: "no se pudo bajar el archivo"};
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  return {b64: btoa(bin), mime: m.mimetype || "", nombre: m.filename || ""};
})()"""


def http_json(url, timeout=3):
    with urllib.request.urlopen(url, timeout=timeout) as r:
        return json.loads(r.read().decode())


def pagina_whatsapp():
    """El target de la página de WhatsApp en el puerto local, o None."""
    try:
        objetivos = http_json(f"http://127.0.0.1:{PUERTO}/json/list")
    except (OSError, ValueError):
        return None
    for o in objetivos:
        if o.get("type") == "page" and "whatsapp" in (o.get("url") or "").lower() and o.get("webSocketDebuggerUrl"):
            return o
    return None


class FuenteWeb:
    def __init__(self, nombre, reiniciar=False):
        self.nombre = nombre
        self.ws = None
        self.n = 0
        o = pagina_whatsapp()
        if not o:
            if nombre == "windows":
                abrir_windows(reiniciar)
            else:
                abrir_navegador()
            o = esperar(pagina_whatsapp, 45, "No se abrió WhatsApp en modo lectura (puerto local "
                                                f"{PUERTO}). {detalle_windows() if nombre == 'windows' else ''}")
        self.ws = WebSocket(o["webSocketDebuggerUrl"])
        self.esperar_listo()

    def evaluar(self, js, timeout=120):
        self.n += 1
        mi = self.n
        self.ws.s.settimeout(timeout)
        self.ws.enviar(json.dumps({"id": mi, "method": "Runtime.evaluate",
                                   "params": {"expression": js, "awaitPromise": True, "returnByValue": True}}))
        while True:
            r = json.loads(self.ws.recibir())
            if r.get("id") != mi:
                continue
            if "error" in r:
                raise RuntimeError(r["error"].get("message"))
            res = r["result"]
            if res.get("exceptionDetails"):
                d = res["exceptionDetails"]
                raise RuntimeError((d.get("exception") or {}).get("description") or d.get("text"))
            return res["result"].get("value")

    def esperar_listo(self):
        limite = time.time() + 180
        aviso_qr = False
        while time.time() < limite:
            r = self.evaluar(JS_LISTO, timeout=15) or {}
            if r.get("listo"):
                # Recién abierta, la app va sumando chats: espera a que el número no cambie en ~6 s.
                previo, quietos = r.get("chats", 0), 0
                while quietos < 3 and time.time() < limite:
                    time.sleep(2)
                    n = (self.evaluar(JS_LISTO, timeout=15) or {}).get("chats", 0)
                    quietos = quietos + 1 if n == previo else 0
                    previo = n
                return
            if r.get("motivo") == "qr" and not aviso_qr:
                aviso_qr = True
                print("WhatsApp pide vincular este dispositivo: en tu celular abre WhatsApp → Dispositivos "
                      "vinculados → Vincular dispositivo y escanea el QR de la ventana que se abrió. "
                      "Espero hasta 3 minutos…", file=sys.stderr)
                limite = time.time() + 180
            time.sleep(2)
        salir("WhatsApp no terminó de cargar los chats. Revisa que la app tenga sesión iniciada y "
              "vuelve a intentar.")

    def estado(self):
        r = self.evaluar(JS_LISTO, timeout=15) or {}
        donde = "app de WhatsApp Desktop (Windows)" if self.nombre == "windows" else "WhatsApp Web (ventana aparte)"
        return f"Lista: {donde}, {r.get('chats', 0)} chats cargados. Al terminar: `wa.py cerrar`."

    def chats(self):
        return self.evaluar(JS_CHATS) or []

    def mensajes(self, chat, n=None, desde=None):
        js = (JS_MENSAJES.replace("__ID__", json.dumps(chat["id"]))
              .replace("__N__", str(int(n or 60)))
              .replace("__DESDE__", str(int(desde.timestamp())) if desde else "0"))
        r = self.evaluar(js, timeout=600) or {}
        if r.get("error"):
            salir(r["error"])
        if r.get("aviso"):
            print(f"⚠ {r['aviso']}", file=sys.stderr)
        out = []
        for m in r.get("mensajes", []):
            # Algunos mensajes (avisos del sistema, por ejemplo) llegan sin id ni otros campos.
            autor = NOMBRE if m.get("yo") else (m.get("autor") or (chat["nombre"] if not chat.get("grupo") else "¿?"))
            out.append({"t": m.get("t") or 0, "autor": autor, "tipo": m.get("tipo") or "", "texto": m.get("texto") or "",
                        "id": m.get("id") or "", "archivo": bool(m.get("archivo") and m.get("id")),
                        "nombreArchivo": m.get("nombreArchivo") or "", "mime": m.get("mime") or ""})
        return out

    def archivo(self, msg):
        if not msg.get("archivo"):
            return None
        d = cache_privado("archivos")
        ext = extension(msg.get("mime", ""), msg.get("nombreArchivo", ""))
        dest = d / (hashlib.sha1(msg["id"].encode()).hexdigest()[:16] + ext)
        if dest.exists():
            return dest
        try:
            r = self.evaluar(JS_ARCHIVO.replace("__ID__", json.dumps(msg["id"])), timeout=180) or {}
        except RuntimeError:
            return None
        if not r.get("b64"):
            return None
        dest.write_bytes(base64.b64decode(r["b64"]))
        privado(dest)
        return dest


def extension(mime, nombre):
    if nombre and "." in nombre:
        return "." + nombre.rsplit(".", 1)[1][:8]
    tabla = {"audio/ogg": ".ogg", "audio/mpeg": ".mp3", "audio/mp4": ".m4a", "image/jpeg": ".jpg",
             "image/png": ".png", "image/webp": ".webp", "video/mp4": ".mp4", "application/pdf": ".pdf"}
    return tabla.get((mime or "").split(";")[0].strip(), ".bin")


def esperar(fn, segundos, error):
    limite = time.time() + segundos
    while time.time() < limite:
        r = fn()
        if r:
            return r
        time.sleep(1)
    salir(error)


# ---------- Windows: abrir la app en modo lectura ----------

def powershell(cmd, timeout=60):
    r = subprocess.run(["powershell", "-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", cmd],
                       capture_output=True, text=True, timeout=timeout)
    return r.stdout.strip()


def exe_whatsapp():
    ruta = powershell("$p = Get-AppxPackage -Name '*WhatsAppDesktop*' | Select-Object -First 1; "
                      "if ($p) { $p.InstallLocation }")
    if ruta:
        for nombre in ("WhatsApp.Root.exe", "WhatsApp.exe"):
            p = Path(ruta) / nombre
            if p.exists():
                return p, powershell("(Get-AppxPackage -Name '*WhatsAppDesktop*' | Select-Object -First 1)"
                                     ".PackageFamilyName")
    return None, None


def detalle_windows():
    """Versión instalada, para que quien reporte la falla la pueda copiar."""
    exe, _ = exe_whatsapp()
    return (f"Versión instalada: {exe.parent.name if exe else 'no encontrada'}. Si WhatsApp sí abrió, ciérralo y "
            "repite una vez con --reiniciar; si vuelve a fallar, reporta este mensaje completo.")


def whatsapp_abierto():
    r = subprocess.run(["tasklist", "/FO", "CSV", "/NH"], capture_output=True, text=True, errors="replace")
    return any(n.lower() in r.stdout.lower() for n in ("WhatsApp.Root.exe", "WhatsApp.exe"))


def matar_whatsapp():
    for n in ("WhatsApp.Root.exe", "WhatsApp.exe"):
        subprocess.run(["taskkill", "/IM", n, "/F"], capture_output=True)
    time.sleep(2)


def abrir_windows(reiniciar):
    if not ES_WIN:
        salir("La fuente «windows» solo funciona en Windows. En otro sistema usa --fuente navegador.")
    exe, familia = exe_whatsapp()
    if not exe:
        salir("No encuentro WhatsApp Desktop. Instálalo desde Microsoft Store (o `winget install 9NKSQGP7F2NH "
              "--source msstore`), inicia sesión con el QR y vuelve a intentar.")
    if whatsapp_abierto():
        if not reiniciar:
            salir("WhatsApp está abierto en modo normal. Para leerlo hay que cerrarlo y volver a abrirlo en modo "
                  "lectura (tarda unos segundos, no se pierde nada). Pide permiso y repite con --reiniciar.", 3)
        matar_whatsapp()
    valor = f"--remote-debugging-port={PUERTO}"
    # 1) Abrir el ejecutable directo, con la variable solo para ese proceso.
    entorno = dict(os.environ, **{VARIABLE_WV2: valor})
    try:
        subprocess.Popen([str(exe)], env=entorno, close_fds=True,
                         creationflags=getattr(subprocess, "DETACHED_PROCESS", 0)
                         | getattr(subprocess, "CREATE_NEW_PROCESS_GROUP", 0))
    except OSError:
        pass
    if esperar_sin_salir(pagina_whatsapp, 25):
        return
    # 2) Si Windows no deja abrirlo directo: variable de usuario temporal + abrir por el menú de apps.
    matar_whatsapp()
    powershell(f"[Environment]::SetEnvironmentVariable('{VARIABLE_WV2}', '{valor}', 'User')")
    try:
        subprocess.run(["explorer.exe", f"shell:AppsFolder\\{familia}!App"], capture_output=True)
        esperar_sin_salir(pagina_whatsapp, 30)
    finally:
        # La variable de usuario afectaría a otras apps: se quita en cuanto WhatsApp arrancó.
        powershell(f"[Environment]::SetEnvironmentVariable('{VARIABLE_WV2}', $null, 'User')")


def esperar_sin_salir(fn, segundos):
    limite = time.time() + segundos
    while time.time() < limite:
        if fn():
            return True
        time.sleep(1)
    return False


# ---------- navegador: WhatsApp Web en una ventana aparte ----------

def ruta_navegador():
    cands = []
    if ES_MAC:
        cands = ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                 "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
                 "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
                 "/Applications/Chromium.app/Contents/MacOS/Chromium"]
    elif ES_WIN:
        for base in (os.environ.get("PROGRAMFILES", ""), os.environ.get("PROGRAMFILES(X86)", ""),
                     os.environ.get("LOCALAPPDATA", "")):
            cands += [os.path.join(base, "Google/Chrome/Application/chrome.exe"),
                      os.path.join(base, "Microsoft/Edge/Application/msedge.exe")]
    else:
        cands = [shutil.which(n) or "" for n in ("google-chrome", "chromium", "chromium-browser", "microsoft-edge")]
    return next((c for c in cands if c and os.path.exists(c)), None)


def abrir_navegador():
    nav = ruta_navegador()
    if not nav:
        salir("No encuentro Chrome ni Edge para abrir WhatsApp Web.")
    perfil = cache_privado("navegador")
    subprocess.Popen([nav, f"--remote-debugging-port={PUERTO}", f"--user-data-dir={perfil}",
                      "--no-first-run", "--no-default-browser-check", "--new-window", "https://web.whatsapp.com"],
                     stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, close_fds=True)


def cmd_cerrar(a):
    if a.fuente == "windows" or (a.fuente == "auto" and ES_WIN):
        if not ES_WIN:
            salir("Solo en Windows.")
        if not pagina_whatsapp():
            print("WhatsApp no está en modo lectura. Nada que cerrar.")
            return
        exe, _ = exe_whatsapp()
        matar_whatsapp()
        entorno = {k: v for k, v in os.environ.items() if k != VARIABLE_WV2}
        if exe:
            subprocess.Popen([str(exe)], env=entorno, close_fds=True,
                             creationflags=getattr(subprocess, "DETACHED_PROCESS", 0))
        print("Listo: WhatsApp se reinició en modo normal (sin el puerto de lectura).")
    else:
        o = pagina_whatsapp()
        if not o:
            print("No hay ventana de WhatsApp Web en modo lectura.")
            return
        try:
            http_json(f"http://127.0.0.1:{PUERTO}/json/close/{o['id']}")
        except (OSError, ValueError):
            pass
        print("Listo: cerré la pestaña de WhatsApp Web. La sesión queda vinculada para la próxima vez; "
              "para quitarla: celular → Dispositivos vinculados.")


# ======================================================================
# Comandos (iguales para todas las fuentes)
# ======================================================================

def tel_de(jid):
    u = (jid or "").split("@")[0]
    return u if (jid or "").endswith(("@s.whatsapp.net", "@c.us")) and u.isdigit() else ""


def fuente(a):
    f = a.fuente
    if f == "auto":
        f = "mac" if ES_MAC else ("windows" if ES_WIN else "navegador")
    if f == "mac":
        return FuenteMac()
    return FuenteWeb(f, reiniciar=getattr(a, "reiniciar", False))


def resolver(chats, q):
    q = q.strip()
    exactos = [c for c in chats if c["id"] == q]
    if exactos:
        return exactos
    dig = re.sub(r"\D", "", q)
    if len(dig) >= 7 and len(dig) >= len(q.replace(" ", "")) - 3:
        cola = dig[-10:]
        return [c for c in chats if cola in (c.get("tel") or "") or cola in re.sub(r"\D", "", c["id"].split("@")[0])
                or cola in re.sub(r"\D", "", c["nombre"] or "")]
    p = normal(q)
    por_nombre = [c for c in chats if p in normal(c["nombre"])]
    return por_nombre or [c for c in chats if p and p in normal(c.get("perfil"))]


def uno(chats, q):
    r = resolver(chats, q)
    if not r:
        salir(f"Ningún chat casa con «{q}».")
    if len(r) > 1:
        exacto = [c for c in r if normal(c["nombre"]) == normal(q)]
        if len(exacto) == 1:
            return exacto[0]
        lista = "\n".join(f"  · {c['nombre']}  ({c['id']})" for c in r[:15])
        salir(f"«{q}» casa con {len(r)} chats. Usa el id o sé más específico:\n{lista}")
    return r[0]


def fecha(t):
    return datetime.fromtimestamp(t).strftime("%Y-%m-%d %H:%M") if t else "—"


def transcribir(ruta: Path):
    """whisper-cli (whisper.cpp) o el módulo faster_whisper; si no hay ninguno, lo dice."""
    clave = hashlib.sha1(f"{ruta.name}{ruta.stat().st_size}".encode()).hexdigest()[:16]
    cache = cache_privado("transcripciones") / f"{clave}.txt"
    if cache.exists():
        return cache.read_text(encoding="utf-8")
    texto = None
    modelo = next((m for m in [Path(p).expanduser() for p in (os.environ.get("LECTOR_WA_MODELO"),
                                                             CFG.get("modelo_whisper")) if p]
                   + [H / ".cache/whisper/ggml-large-v3-turbo.bin", H / ".cache/whisper/ggml-medium.bin",
                      H / ".cache/whisper/ggml-small.bin"] if m.exists()), None)
    if modelo and shutil.which("whisper-cli") and shutil.which("ffmpeg"):
        wav = CACHE / f"{clave}.wav"
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", str(ruta), "-ar", "16000", "-ac", "1", str(wav)],
                       capture_output=True)
        r = subprocess.run(["whisper-cli", "-m", str(modelo), "-l", "es", "-nt", "-f", str(wav)],
                           capture_output=True, text=True, encoding="utf-8", errors="replace")
        wav.unlink(missing_ok=True)
        texto = " ".join(r.stdout.split()).strip()
    else:
        try:
            from faster_whisper import WhisperModel  # type: ignore
            m = WhisperModel(CFG.get("modelo_faster_whisper", "small"), device="cpu", compute_type="int8")
            segs, _ = m.transcribe(str(ruta), language="es")
            texto = " ".join(s.text.strip() for s in segs).strip()
        except ImportError:
            return "(para transcribir audios falta whisper: ver «Audios» en la skill)"
        except Exception as e:  # noqa: BLE001
            return f"(no se pudo transcribir: {e})"
    texto = texto or "(audio sin texto)"
    cache.write_text(texto, encoding="utf-8")
    privado(cache)
    return texto


def cmd_estado(a):
    print(fuente(a).estado())


def cmd_chats(a):
    f = fuente(a)
    n = 0
    for c in f.chats():
        if a.patron and normal(a.patron) not in normal(c["nombre"]) and a.patron not in c["id"]:
            continue
        print(f"{fecha(c['t'])}  {c['nombre']}  ({c['id']}{', grupo' if c.get('grupo') else ''})")
        n += 1
        if n >= a.n:
            break


def cmd_buscar(a):
    f = fuente(a)
    r = resolver(chats_con_espera(f, a.consulta), a.consulta)
    if not r:
        salir(f"Ningún chat casa con «{a.consulta}».")
    for c in r[:20]:
        print(f"{c['nombre']}  ({c['id']})  último: {fecha(c['t'])}")


def chats_con_espera(f, q):
    """En la fuente web los chats pueden seguir cargando: reintenta hasta ~20 s antes de decir que no existe."""
    chats = f.chats()
    if isinstance(f, FuenteWeb):
        limite = time.time() + 20
        while not resolver(chats, q) and time.time() < limite:
            time.sleep(2)
            chats = f.chats()
    return chats


def cmd_leer(a):
    f = fuente(a)
    chat = uno(chats_con_espera(f, a.chat), a.chat)
    desde = None
    if a.desde:
        try:
            desde = datetime.strptime(a.desde, "%Y-%m-%d")
        except ValueError:
            salir("--desde va como AAAA-MM-DD")
    elif a.horas:
        desde = datetime.now() - timedelta(hours=a.horas)
    ms = f.mensajes(chat, n=a.n, desde=desde)
    tipo = "grupo" if chat.get("grupo") else "persona"
    print(f"### {chat['nombre']}  ({chat['id']}, {tipo}) — {len(ms)} mensajes  [fuente: {f.nombre}]")
    for m in ms:
        texto = (m["texto"] or "").replace("\n", " / ")
        linea = f"{fecha(m['t'])} | {m['autor']} | {ETIQUETAS.get(m['tipo'], '[adjunto] ')}{texto}"
        if m["tipo"] in ES_AUDIO and a.audios:
            r = f.archivo(m)
            linea += f"\n      🎙 {transcribir(r) if r else '(el audio no está disponible)'}"
        elif m["tipo"] in ES_ARCHIVO and m["tipo"] not in ES_AUDIO and a.medios:
            r = f.archivo(m)
            linea += f"\n      📎 {r if r else '(no disponible)'}"
        print(linea)


def cmd_config(a):
    if a.nombre:
        CONFIG.parent.mkdir(parents=True, exist_ok=True)
        datos = dict(CFG, nombre=a.nombre)
        CONFIG.write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"Guardado: tus mensajes salen como «{a.nombre}». ({CONFIG})")
    else:
        print(json.dumps({"nombre": NOMBRE, "config": str(CONFIG), "cache": str(CACHE), "puerto": PUERTO,
                          "sistema": sys.platform}, ensure_ascii=False, indent=1))


def main():
    p = argparse.ArgumentParser(description="Lee tus chats de WhatsApp Desktop. Solo lectura.")
    p.add_argument("--fuente", default="auto", choices=["auto", "mac", "windows", "navegador"])
    p.add_argument("--reiniciar", action="store_true", help="(Windows) permite cerrar y reabrir WhatsApp")
    sub = p.add_subparsers(dest="cmd", required=True)
    sub.add_parser("estado")
    s = sub.add_parser("chats")
    s.add_argument("patron", nargs="?")
    s.add_argument("--n", type=int, default=40)
    s = sub.add_parser("buscar")
    s.add_argument("consulta")
    s = sub.add_parser("leer")
    s.add_argument("chat")
    s.add_argument("--n", type=int, default=60)
    s.add_argument("--desde")
    s.add_argument("--horas", type=float)
    s.add_argument("--audios", action="store_true")
    s.add_argument("--medios", action="store_true")
    s = sub.add_parser("config")
    s.add_argument("--nombre")
    sub.add_parser("cerrar")
    # Las opciones generales también valen después del comando.
    for sp in sub.choices.values():
        sp.add_argument("--fuente", default=argparse.SUPPRESS, choices=["auto", "mac", "windows", "navegador"])
        sp.add_argument("--reiniciar", action="store_true", default=argparse.SUPPRESS)
    a = p.parse_args()
    {"estado": cmd_estado, "chats": cmd_chats, "buscar": cmd_buscar, "leer": cmd_leer,
     "config": cmd_config, "cerrar": cmd_cerrar}[a.cmd](a)


if __name__ == "__main__":
    main()
