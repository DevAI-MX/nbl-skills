#!/usr/bin/env python3
"""Prueba las skills en esta computadora (Mac o Windows) y deja un reporte que se puede mandar.

  python3 scripts/probar.py          en Windows: py -3 scripts/probar.py

Corre, sin tocar tus cuentas ni tus chats: que los scripts compilen, las pruebas que trae cada skill, la bienvenida, el
navegador aislado de investigación (arranca, se verifica y se apaga), el corte de un video de muestra y un PNG de
carrusel. Solo este último usa internet: baja Playwright y su Chromium. Lo que necesita un programa que
no tienes sale como «falta», no como falla. El reporte queda en prueba-<sistema>.md, en la carpeta donde lo corres.
"""
import importlib.util, json, os, platform, shutil, subprocess, sys, tempfile, time
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
PLUGINS = RAIZ / "plugins"
PY = [sys.executable, "-B"]
filas = []


def carpeta(n, *mas):
    return PLUGINS.joinpath(n, "skills", n, *mas)


def anotar(que, estado, detalle=""):
    filas.append((que, estado, detalle))
    print(f"{estado:6} {que}  {detalle}"[:180], flush=True)


def correr(cmd, cwd=None, env=None, timeout=300):
    r = subprocess.run(cmd, cwd=cwd, env={**os.environ, **(env or {})}, capture_output=True, text=True,
                       encoding="utf-8", errors="replace", timeout=timeout)
    return r.returncode, (r.stdout + r.stderr).strip()


def prueba(que, cmd, cwd=None, modulos=(), programas=(), env=None):
    faltan = [m for m in modulos if not importlib.util.find_spec(m)] + [p for p in programas if not shutil.which(p)]
    if faltan:
        return anotar(que, "FALTA", "instala " + ", ".join(faltan))
    try:
        codigo, salida = correr(cmd, cwd, env)
    except (OSError, subprocess.TimeoutExpired) as e:
        return anotar(que, "FALLA", str(e)[:150])
    if codigo:
        errores = [l for l in salida.splitlines() if "Error" in l or "FAIL" in l or "not ok" in l]
        return anotar(que, "FALLA", (errores or salida.splitlines() or ["sin salida"])[-1].strip()[:150])
    anotar(que, "OK")


def compilan():
    malos = []
    for n in publicadas():
        for f in sorted(carpeta(n).rglob("*.py")):
            try:
                compile(f.read_text(encoding="utf-8"), str(f), "exec")
            except SyntaxError as e:
                malos.append(f"{f.name}: {e}")
    anotar("scripts de Python compilan", "FALLA" if malos else "OK", "; ".join(malos))


def publicadas():
    return ["constructor-carruseles", "editor-dopaminico", "investigador-contenido", "optimizador-bio-ig"]


def git_bash():
    """En Windows, el bash de Git (el que usa Claude Code), no el de WSL."""
    if os.name != "nt":
        return shutil.which("bash")
    g = shutil.which("git")
    for base in (Path(g).resolve().parents if g else ()):
        if (base / "bin" / "bash.exe").exists():
            return str(base / "bin" / "bash.exe")
    return None


def bienvenida(tmp):
    bash = git_bash()
    if not bash:
        return anotar("bienvenida de Claude Code", "FALTA", "instala Git (en Windows trae Git Bash)")
    reg = tmp / "cfg" / "plugins" / "installed_plugins.json"
    reg.parent.mkdir(parents=True)
    reg.write_text(json.dumps({"version": 2, "plugins": {"optimizador-bio-ig@nbl-skills": [{"scope": "user", "installPath": str(PLUGINS / "optimizador-bio-ig")}]}}, indent=1), encoding="utf-8")
    env = {"CLAUDE_CONFIG_DIR": str(tmp / "cfg"), "SKILLS_BIENVENIDA_DIR": str(tmp / "vistas"), "CLAUDE_CODE_ENTRYPOINT": "cli",
           "CLAUDE_PLUGIN_ROOT": "", "PLUGIN_ROOT": ""}
    hook = str(PLUGINS / "bienvenida" / "hooks" / "bienvenida.sh")
    (c1, uno), (c2, dos) = correr([bash, hook], env=env), correr([bash, hook], env=env)
    bien = c1 == c2 == 0 and "ONBOARDING.md" in uno and "- optimizador-bio-ig: lee " in uno and not dos
    anotar("bienvenida de Claude Code (una vez y no se repite)", "OK" if bien else "FALLA", "" if bien else (uno or "no dijo nada")[:150])


def navegador(tmp):
    que, aqui = "navegador aislado de investigación", carpeta("investigador-contenido", "scripts")
    if not shutil.which("node"):
        return anotar(que, "FALTA", "instala Node")
    env = {"CDP_PUERTO": "9477", "PERFIL_INVESTIGACION": str(tmp / "perfil")}
    nb = ["node", str(aqui / "research-browser.mjs")]
    c, s = correr(nb + ["start"], env=env)
    if c:
        return anotar(que, "FALTA" if "NAVEGADOR" in s else "FALLA", s[:150])
    try:
        for _ in range(20):
            if correr(nb + ["status"], env=env)[1] != "apagado":
                break
            time.sleep(1)
        c, s = correr(["node", "--input-type=module", "-e", "const m = await import('./ig/config.mjs'); console.log(m.urlCdpVerificada())"], cwd=aqui, env=env)
    finally:
        correr(nb + ["stop"], env=env)
    time.sleep(3)
    apagado = correr(nb + ["status"], env=env)[1] == "apagado"
    anotar(que, "OK" if not c and apagado else "FALLA", "" if not c and apagado else (s if c else "no se apagó")[:150])


def video(tmp):
    """editor-dopaminico de punta a punta: corta los silencios de un video sintético en una ruta con espacios y acentos."""
    que = "editor-dopaminico (cortar un video, ruta con espacios y acentos)"
    if not (shutil.which("ffmpeg") and shutil.which("ffprobe")):
        return anotar(que, "FALTA", "instala ffmpeg")
    d, cortes = tmp / "Vídeos de José Ñ", str(carpeta("editor-dopaminico", "scripts", "cortes.py"))
    d.mkdir()
    voz = "sin(2*PI*220*t)*0.4*(lt(t,3)+between(t,5,8)+gt(t,10))*(0.6+0.4*sin(2*PI*4*t))"
    ff = ["ffmpeg", "-nostdin", "-v", "error", "-y"]
    pasos = [ff + ["-f", "lavfi", "-i", "testsrc2=s=360x640:r=30:d=13", "-f", "lavfi", "-i", f"aevalsrc='{voz}':d=13:s=48000",
                   "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "mi crudo.mp4"],
             ff + ["-i", "mi crudo.mp4", "-ac", "1", "-ar", "16000", "voz.wav"],
             PY + [cortes, "compactar", "voz.wav", "--salida", "cortes.json"],
             PY + [cortes, "filtro", "cortes.json", "--salida", "filtro.txt"]]
    for c in pasos:
        codigo, s = correr(c, d)
        if codigo:
            return anotar(que, "FALLA", s[-150:])
    final = ["-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-c:a", "aac", "corte final.mp4"]
    for opcion in ("-filter_complex_script", "-/filter_complex"):  # la segunda es la de ffmpeg nuevo
        codigo, s = correr(ff + ["-i", "mi crudo.mp4", opcion, "filtro.txt"] + final, d)
        if not codigo:
            break
    if codigo:
        return anotar(que, "FALLA", s[-150:])
    dura = float(correr(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", "corte final.mp4"], d)[1])
    anotar(que, "OK" if 8 < dura < 12 else "FALLA", f"de 13.0 a {dura:.1f} s")


def carrusel(tmp):
    """constructor-carruseles: un slide HTML a PNG con el navegador real."""
    que = "constructor-carruseles (sacar un PNG, ruta con espacios y acentos)"
    npm = shutil.which("npm")
    if not npm:
        return anotar(que, "FALTA", "instala Node")
    d = tmp / "Diseño de José"
    (d / "slides").mkdir(parents=True)
    (d / "package.json").write_text("{}", encoding="utf-8")
    (d / "slides" / "slide-01.html").write_text('<!doctype html><meta charset="utf-8"><body style="margin:0;width:1080px;height:1350px;background:#1F4E79;'
                                                'color:#fff;font:90px sans-serif">¿Cuánto tardas en contestar?</body>', encoding="utf-8")
    for c in ([npm, "i", "playwright", "--no-fund", "--no-audit"], ["node", "node_modules/playwright/cli.js", "install", "chromium"],
              ["node", str(carpeta("constructor-carruseles", "scripts", "render.mjs")), "--slides", "slides", "--out", "png"]):
        codigo, s = correr(c, d, timeout=600)
        if codigo:
            return anotar(que, "FALLA", s[-150:])
    png = d / "png" / "slide-01.png"
    b = png.read_bytes() if png.exists() else b""
    medida = (int.from_bytes(b[16:20], "big"), int.from_bytes(b[20:24], "big"))
    anotar(que, "OK" if medida == (2160, 2700) else "FALLA", f"{medida[0]}x{medida[1]}")


def main():
    for s in (sys.stdout, sys.stderr):
        if hasattr(s, "reconfigure"):
            s.reconfigure(encoding="utf-8", errors="replace")
    if sys.argv[1:2] in (["-h"], ["--help"]):
        return print(__doc__)
    compilan()
    unit = PY + ["-m", "unittest", "discover"]
    prueba("constructor-carruseles (Python)", unit + ["-s", "scripts/tests"], carpeta("constructor-carruseles"), modulos=["PIL"])
    prueba("constructor-carruseles (Node)", ["node", "--test", "scripts/tests/*.test.mjs"], carpeta("constructor-carruseles"), programas=["node"])
    prueba("editor-dopaminico", PY + ["-m", "pytest", "-q", "-p", "no:cacheprovider", "scripts/pruebas"], carpeta("editor-dopaminico"),
           modulos=["pytest", "numpy"], programas=["ffmpeg"])
    prueba("optimizador-bio-ig", unit + ["-p", "test_*.py"], carpeta("optimizador-bio-ig", "scripts"))
    inv = carpeta("investigador-contenido", "scripts")
    for d in ("virales", "anuncios", "guiones", "negocios", "web", "adn"):
        prueba(f"investigador-contenido ({d})", unit + ["-p", "test_*.py"], inv / d, modulos=["PIL"] if d in ("web", "adn") else ())
    pruebas_node = [str(p.relative_to(inv)) for c in ("ig", "web") for p in sorted((inv / c / "test").glob("*.test.mjs"))]
    prueba("investigador-contenido (Node)", ["node", "--test", *pruebas_node], inv, programas=["node"])
    tmp = Path(tempfile.mkdtemp(prefix="prueba-skills-"))
    try:
        bienvenida(tmp)
        navegador(tmp)
        video(tmp)
        carrusel(tmp)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    malas = sum(e == "FALLA" for _, e, _ in filas)
    sistema = {"Darwin": "mac", "Windows": "windows"}.get(platform.system(), platform.system().lower())
    reporte = Path(f"prueba-{sistema}.md")
    reporte.write_text("\n".join([f"# Prueba de las skills en {platform.system()} {platform.release()}", "",
                                  f"{time.strftime('%Y-%m-%d %H:%M')} · Python {platform.python_version()} · {sum(e == 'OK' for _, e, _ in filas)} bien, {malas} fallan, "
                                  f"{sum(e == 'FALTA' for _, e, _ in filas)} sin probar por falta de programas", "",
                                  "| Prueba | Resultado | Detalle |", "|---|---|---|"] +
                                 [f"| {q} | {e} | {d.replace('|', '/')} |" for q, e, d in filas]) + "\n", encoding="utf-8")
    print(f"\nReporte: {reporte.resolve()}")
    return 1 if malas else 0


if __name__ == "__main__":
    sys.exit(main())
