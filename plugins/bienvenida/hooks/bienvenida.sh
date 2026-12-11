#!/usr/bin/env bash
# Bienvenida de las skills. Corre al abrir Claude Code (Mac y Linux: sh; Windows: Git Bash, o bienvenida.ps1 sin él).
# Busca las skills de este catálogo que ya están instaladas y no se le han presentado a la persona, y le pide a
# Claude que se las presente antes de atender su primer mensaje. Cada skill se presenta una sola vez.
# Solo lee el registro de plugins y deja un archivo vacío por skill presentada. No usa red.
set -u
[ -n "${PLUGIN_ROOT:-}" ] && exit 0                                   # Codex: ahí se presenta cada skill en su primer uso
case "${CLAUDE_CODE_ENTRYPOINT:-}" in sdk-*) exit 0 ;; esac            # corrida automática: no hay persona que lea
CFG="${CLAUDE_CONFIG_DIR:-$HOME/.claude}"
REG="$CFG/plugins/installed_plugins.json"
VISTAS="${SKILLS_BIENVENIDA_DIR:-$HOME/.skills-bienvenida}"            # la misma marca que revisa cada SKILL.md
[ -f "$REG" ] || exit 0
mkdir -p "$VISTAS" 2>/dev/null || exit 0

# Cada catálogo presenta lo suyo: .../plugins/cache/<catálogo>/bienvenida/<versión>
raiz=$(printf '%s' "${CLAUDE_PLUGIN_ROOT:-}" | tr '\\' '/')
mercado=$(printf '%s' "$raiz" | sed -n 's#.*/plugins/cache/\([^/]*\)/bienvenida/.*#\1#p')
case "$mercado" in ""|*[!a-z0-9-]*) mercado="(skill-vault|nbl-skills)" ;; esac

# Claves "nombre@catálogo" del registro (JSON indentado, una clave por línea).
claves=$(grep -oE "\"[a-z0-9-]+@$mercado\"" "$REG" | tr -d '"' | sort -u)
nuevas=""
for c in $claves; do
  n="${c%@*}"
  [ "$n" = "bienvenida" ] && continue
  [ -e "$VISTAS/$n" ] && continue
  nuevas="$nuevas $c"
done
[ -z "$nuevas" ] && exit 0

# Ruta donde quedó instalada una clave: el primer "installPath" después de la clave.
ruta_de() {
  awk -v k="\"$1\"" '
    index($0, k) { dentro = 1; next }
    dentro && /"installPath"/ {
      sub(/.*"installPath"[ \t]*:[ \t]*"/, ""); sub(/".*/, ""); print; exit
    }' "$REG" | sed 's/\\\\/\//g'
}

# Qué leer de una skill: su ficha, su SKILL.md (propia o de terceros) o, si el plugin trae varias, la carpeta.
que_leer() {
  for f in "$1/skills/$2/ONBOARDING.md" "$1/skills/$2/SKILL.md" "$1/SKILL.md"; do
    [ -f "$f" ] && { echo "lee $f"; return; }
  done
  echo "trae varias skills: lee la description de cada SKILL.md en las carpetas de $1 y preséntalas como un solo paquete"
}

echo "BIENVENIDA DE LAS SKILLS (viene del plugin bienvenida, que se instala con ellas)."
if [ ! -e "$VISTAS/bienvenida" ]; then
  cat <<'TXT'
Es la primera vez que esta persona abre Claude Code con estas skills. Antes de atender su primer mensaje, salúdala en
una línea y dile que para ver o instalar más escriba /plugin y entre a Discover, y que para que le lleguen las mejoras
solas entre a /plugin → Marketplaces, elija el catálogo y prenda la actualización automática.
TXT
fi
echo
echo "Skills recién instaladas que todavía no conoce:"
for c in $nuevas; do
  n="${c%@*}"
  r=$(ruta_de "$c")
  echo "- $n: $(que_leer "$r" "$n")"
done
cat <<'TXT'

Antes de atender su primer mensaje, aunque pida otra cosa, preséntale cada una, en español, corto y sin tecnicismos:
1. Qué hace y para qué le sirve, en 2 o 3 líneas.
2. Tres frases de ejemplo que puede decirte para usarla.
3. Qué programas necesita. Revisa con un comando si ya los tiene, en su sistema (Mac o Windows). Si falta alguno, dile
   cuál y ofrece instalarlo. No instales nada sin su sí. Si no necesita nada, dilo.
4. Dile que la primera vez que la use le va a preguntar lo que necesita (su nicho, qué quiere producir y los datos de
   su trabajo), una pregunta a la vez, y que lo guarda en ~/.nbl-skills/ para no volver a preguntarlo.
5. Ofrécele una prueba de 2 minutos con algo suyo.
Si son varias, una tabla corta con las tres primeras y al final la oferta de prueba. Después atiende lo que pidió, en el
mismo turno. Ya quedaron marcadas como presentadas: no repitas el «Primer uso» de su SKILL.md.
TXT
: > "$VISTAS/bienvenida"
for c in $nuevas; do : > "$VISTAS/${c%@*}"; done
exit 0
