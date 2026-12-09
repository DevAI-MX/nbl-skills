"""Instala cada skill como lo hace $skill-installer de Codex, con su propio script."""
import json, os, subprocess, sys, tempfile, urllib.request
from pathlib import Path
script, lista = sys.argv[1], Path(sys.argv[2]).read_text(encoding="utf-8").split("\n")
mal = 0
for l in filter(None, lista):
    url, *n = l.split()
    dest = tempfile.mkdtemp()
    _, _, _, dueno, repo, _, ref, ruta = url.split("/", 7)
    cmd = [sys.executable, script, "--repo", f"{dueno}/{repo}", "--ref", ref, "--dest", dest, "--path"]
    if n:
        cmd += [ruta, "--name", n[0]]
    else:
        q = urllib.request.Request(f"https://api.github.com/repos/{dueno}/{repo}/contents/{ruta}?ref={ref}", headers={"Authorization": "Bearer " + os.environ["GH_TOKEN"]})
        cmd += [f"{ruta}/{x['name']}" for x in json.load(urllib.request.urlopen(q)) if x["type"] == "dir"]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    hay = len(list(Path(dest).glob("*/SKILL.md")))
    ok = r.returncode == 0 and hay
    mal += not ok
    print("OK   " if ok else "FALLA", "codex", n[0] if n else repo, hay, "" if ok else (r.stdout + r.stderr)[-300:], flush=True)
sys.exit(mal)
