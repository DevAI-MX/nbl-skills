# Bienvenida de las skills en Windows sin Git Bash (PowerShell 5.1 o 7). Hace lo mismo que bienvenida.sh.
# Busca las skills de este catálogo que ya están instaladas y no se le han presentado a la persona, y le pide a
# Claude que se las presente antes de atender su primer mensaje. Cada skill se presenta una sola vez.
# Solo lee el registro de plugins y deja un archivo vacío por skill presentada. No usa red.
# hooks.json la carga en el mismo proceso con Get-Content -Encoding UTF8: así no la frena la política de ejecución
# de scripts y los acentos llegan bien.

if ($env:PLUGIN_ROOT) { exit 0 }                                    # Codex: ahí se presenta cada skill en su primer uso
if ("$env:CLAUDE_CODE_ENTRYPOINT" -like 'sdk-*') { exit 0 }         # corrida automática: no hay persona que lea

$cfg = $env:CLAUDE_CONFIG_DIR
if (-not $cfg) { $cfg = Join-Path $HOME '.claude' }
$reg = Join-Path $cfg 'plugins\installed_plugins.json'
$vistas = $env:SKILLS_BIENVENIDA_DIR                                 # la misma marca que revisa cada SKILL.md
if (-not $vistas) { $vistas = Join-Path $HOME '.skills-bienvenida' }
if (-not (Test-Path -LiteralPath $reg -PathType Leaf)) { exit 0 }
try { New-Item -ItemType Directory -Force -Path $vistas -ErrorAction Stop | Out-Null } catch { exit 0 }

# Cada catálogo presenta lo suyo: ...\plugins\cache\<catálogo>\bienvenida\<versión>
$raiz = "$env:CLAUDE_PLUGIN_ROOT" -replace '\\', '/'
$mercado = ''
if ($raiz -cmatch '/plugins/cache/([^/]*)/bienvenida/') { $mercado = $Matches[1] }
if ($mercado -cnotmatch '^[a-z0-9-]+$') { $mercado = '(skill-vault|nbl-skills)' }

# Claves "nombre@catálogo" del registro.
$registro = [IO.File]::ReadAllText($reg)
$claves = [regex]::Matches($registro, "`"([a-z0-9-]+@$mercado)`"") | ForEach-Object { $_.Groups[1].Value } |
    Sort-Object -Unique
$nuevas = @($claves | Where-Object {
        $nombre = ($_ -split '@')[0]
        $nombre -cne 'bienvenida' -and -not (Test-Path -LiteralPath (Join-Path $vistas $nombre))
    })
if ($nuevas.Count -eq 0) { exit 0 }

# Ruta donde quedó instalada una clave: el primer "installPath" después de la clave.
function RutaDe([string]$clave) {
    $inicio = $registro.IndexOf("`"$clave`"", [StringComparison]::Ordinal) + $clave.Length + 2
    $hallazgo = [regex]::new('"installPath"[ \t]*:[ \t]*"([^"]*)"').Match($registro, $inicio)
    if ($hallazgo.Success) { return $hallazgo.Groups[1].Value.Replace('\\', '/') }
    return ''
}

# Qué leer de una skill: su ficha, su SKILL.md (propia o de terceros) o, si el plugin trae varias, la carpeta.
function QueLeer([string]$ruta, [string]$nombre) {
    foreach ($f in "$ruta/skills/$nombre/ONBOARDING.md", "$ruta/skills/$nombre/SKILL.md", "$ruta/SKILL.md") {
        if (Test-Path -LiteralPath $f -PathType Leaf) { return "lee $f" }
    }
    return "trae varias skills: lee la description de cada SKILL.md en las carpetas de $ruta y preséntalas como un solo paquete"
}

$lineas = New-Object System.Collections.Generic.List[string]
$lineas.Add('BIENVENIDA DE LAS SKILLS (viene del plugin bienvenida, que se instala con ellas).')
if (-not (Test-Path -LiteralPath (Join-Path $vistas 'bienvenida'))) {
    $lineas.Add(@'
Es la primera vez que esta persona abre Claude Code con estas skills. Antes de atender su primer mensaje, salúdala en
una línea y dile que para ver o instalar más escriba /plugin y entre a Discover, y que para que le lleguen las mejoras
solas entre a /plugin → Marketplaces, elija el catálogo y prenda la actualización automática.
'@)
}
$lineas.Add('')
$lineas.Add('Skills recién instaladas que todavía no conoce:')
foreach ($clave in $nuevas) {
    $nombre = ($clave -split '@')[0]
    $lineas.Add("- ${nombre}: $(QueLeer (RutaDe $clave) $nombre)")
}
$lineas.Add(@'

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
'@)

# Bytes UTF-8 directo a la salida: la consola de Windows usaría su página de códigos y rompería los acentos.
$bytes = (New-Object System.Text.UTF8Encoding $false).GetBytes((($lineas -join "`n") -replace "`r`n", "`n") + "`n")
$salida = [Console]::OpenStandardOutput()
$salida.Write($bytes, 0, $bytes.Length)
$salida.Flush()

[IO.File]::WriteAllText((Join-Path $vistas 'bienvenida'), '')
foreach ($clave in $nuevas) { [IO.File]::WriteAllText((Join-Path $vistas ($clave -split '@')[0]), '') }
exit 0
