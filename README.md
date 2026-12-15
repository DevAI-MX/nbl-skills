# Skills de Nomad Business Lab

Skills para Claude y Codex, de la comunidad de Nomad Business Lab. Cada una se instala por separado.

## Cómo se instala

Cada skill trae dos frases para copiar: una para **Claude Code** y otra para **Codex**. Pégala en un chat: se instala sola y, al terminar, te explica qué hace, qué pedirle y qué programas te faltan. Son las mismas frases en Mac y en Windows.

**¿Prefieres la terminal?** También está la línea para copiar; es la misma en la Terminal de Mac y en PowerShell. La skill se presenta sola: en Claude Code al abrir un chat nuevo, y en Codex la primera vez que la usas. En Windows, si PowerShell no reconoce `claude`, instala Claude Code con `irm https://claude.ai/install.ps1 | iex`, cierra y abre PowerShell y vuelve a pegar la línea. Si usas la app de escritorio de Claude y la skill no se instala en tu computadora, revisa que en la pestaña Code esté elegido Local y no Cloud en el selector de entorno; si no aparece Local, actualiza la app o reinstálala desde Microsoft Store.

**En Codex usa una sola forma**, la frase o la terminal, para no tenerla dos veces. La terminal necesita el comando `codex`; si solo tienes la app de ChatGPT, usa la frase.

**La primera vez que la usas, cada skill te pregunta lo que necesita** (tu nicho, tu avatar y lo que pida su encargo), una pregunta a la vez, y lo guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`) para no volver a preguntarlo. Si le pides algo que no le toca, te dice qué skill sí lo hace.

**¿Por dónde empiezo?** Sigue este orden. Cada skill, al terminar, te dice cuál sigue y con qué frase pedirla, y anota lo que hizo en `~/.nbl-skills/avances.md` para que la siguiente lo aproveche sin que se lo expliques otra vez:

1. `narrativa-de-marca`: quién eres, a quién ayudas y cómo hablas. Pídele «Ayúdame a armar mi narrativa de marca».
2. `optimizador-bio-ig`: que tu perfil diga qué vendes. Pídele «Revisa mi perfil de Instagram» con una captura.
3. `investigador-contenido`: qué funciona en tu nicho, con datos. Pídele «Investígame el contenido más viral de mi nicho».
4. `constructor-carruseles` y `editor-dopaminico`: tu contenido de cada semana, con los temas y ganchos de tu investigación.
5. Extra: `ugc-ad-pipeline` (con `elevenlabs-expert` y `higgsfield-expert`) para anuncios con IA.

Si te pierdes, pregúntale a la skill `bienvenida` «¿qué sigue?».

**Para recibir las mejoras:** en Claude Code escribe `/plugin`, entra a *Marketplaces*, elige `nbl-skills` y prende la actualización automática. En Codex corre `codex plugin marketplace upgrade nbl-skills`; si la instalaste con la frase, pídele que la vuelva a instalar.

**En claude.ai (web o app):** baja el ZIP de la skill y súbelo en *Configuración → Capacidades → Skills*. Cuando salga una versión nueva, bájalo otra vez.

**¿Las quieres todas?** En Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install animador@nbl-skills; claude plugin install constructor-carruseles@nbl-skills; claude plugin install editor-dopaminico@nbl-skills; claude plugin install elevenlabs-expert@nbl-skills; claude plugin install higgsfield-expert@nbl-skills; claude plugin install investigador-contenido@nbl-skills; claude plugin install lector-whatsapp@nbl-skills; claude plugin install narrativa-de-marca@nbl-skills; claude plugin install optimizador-bio-ig@nbl-skills; claude plugin install ugc-ad-pipeline@nbl-skills; claude plugin install gsap-skills@nbl-skills; claude plugin install impeccable@nbl-skills; claude plugin install ui-ux-pro-max@nbl-skills; claude plugin install design-taste-frontend@nbl-skills; claude plugin install web-design-guidelines@nbl-skills; claude plugin install building-components@nbl-skills; claude plugin install shadcn-ui@nbl-skills; claude plugin install seo-audit@nbl-skills; claude plugin install deep-research@nbl-skills; claude plugin install n8n-mcp-skills@nbl-skills
```

En Codex, las nuestras (las de otros autores van con su frase):

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add animador@nbl-skills; codex plugin add constructor-carruseles@nbl-skills; codex plugin add editor-dopaminico@nbl-skills; codex plugin add elevenlabs-expert@nbl-skills; codex plugin add higgsfield-expert@nbl-skills; codex plugin add investigador-contenido@nbl-skills; codex plugin add lector-whatsapp@nbl-skills; codex plugin add narrativa-de-marca@nbl-skills; codex plugin add optimizador-bio-ig@nbl-skills; codex plugin add ugc-ad-pipeline@nbl-skills
```

## Automatización con n8n

### `n8n-mcp-skills`

15 skills para armar workflows de n8n con n8n-mcp: expresiones, nodos, código JS/Python, validación, errores, subworkflows y agentes.

Pégale esto a **Claude Code**:

```
Instala la skill `n8n-mcp-skills` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install n8n-mcp-skills@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/n8n-mcp-skills` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala todas las carpetas de skills que hay dentro de https://github.com/czlonkowski/n8n-skills/tree/main/skills. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/n8n-mcp-skills` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install n8n-mcp-skills@nbl-skills
```

Creada por [Romuald Członkowski (czlonkowski)](https://github.com/czlonkowski/n8n-skills) · licencia MIT · se instala desde el repo de su autor, así te llegan sus mejoras

## Diseño web y frontend

### `gsap-skills`

Las 8 skills oficiales de GSAP: tweens, timelines, ScrollTrigger, plugins, React/Vue/Svelte, utilidades y rendimiento de animaciones.

Pégale esto a **Claude Code**:

```
Instala la skill `gsap-skills` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install gsap-skills@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/gsap-skills` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala todas las carpetas de skills que hay dentro de https://github.com/greensock/gsap-skills/tree/main/skills. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/gsap-skills` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install gsap-skills@nbl-skills
```

Creada por [GreenSock (oficiales)](https://github.com/greensock/gsap-skills) · licencia MIT · se instala desde el repo de su autor, así te llegan sus mejoras

### `impeccable`

Diseña, critica, audita y pule interfaces (web, dashboards, móvil): jerarquía, tipografía, color, movimiento y accesibilidad.

Pégale esto a **Claude Code**:

```
Instala la skill `impeccable` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install impeccable@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/impeccable` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/pbakaus/impeccable/tree/main/.agents/skills/impeccable con el nombre `impeccable`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/impeccable` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install impeccable@nbl-skills
```

Creada por [Paul Bakaus](https://github.com/pbakaus/impeccable) · licencia Apache-2.0 · se instala desde el repo de su autor, así te llegan sus mejoras

### `ui-ux-pro-max`

Datos buscables de UI/UX: estilos, paletas, tipografías, patrones y reglas por stack para diseñar o revisar interfaces.

Pégale esto a **Claude Code**:

```
Instala la skill `ui-ux-pro-max` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install ui-ux-pro-max@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/ui-ux-pro-max` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/nextlevelbuilder/ui-ux-pro-max-skill/tree/main/.claude/skills/ui-ux-pro-max con el nombre `ui-ux-pro-max`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/ui-ux-pro-max` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install ui-ux-pro-max@nbl-skills
```

Creada por [Next Level Builder](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) · licencia MIT · se instala desde el repo de su autor, así te llegan sus mejoras

### `design-taste-frontend`

Dirección de arte para landings y sitios públicos que no se vean hechos por IA: direcciones de diseño, reglas estrictas y revisión en navegador.

Pégale esto a **Claude Code**:

```
Instala la skill `design-taste-frontend` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install design-taste-frontend@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/design-taste-frontend` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/Leonxlnx/taste-skill/tree/main/skills/taste-skill con el nombre `design-taste-frontend`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/design-taste-frontend` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install design-taste-frontend@nbl-skills
```

Creada por [Leonxlnx (tasteskill)](https://github.com/Leonxlnx/taste-skill) · licencia MIT · se instala desde el repo de su autor, así te llegan sus mejoras

### `web-design-guidelines`

Revisa el código de una interfaz contra las Web Interface Guidelines de Vercel: accesibilidad, UX y buenas prácticas.

Pégale esto a **Claude Code**:

```
Instala la skill `web-design-guidelines` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install web-design-guidelines@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/web-design-guidelines` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines con el nombre `web-design-guidelines`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/web-design-guidelines` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install web-design-guidelines@nbl-skills
```

Creada por [Vercel](https://github.com/vercel-labs/agent-skills) · licencia MIT · se instala desde el repo de su autor, así te llegan sus mejoras

### `building-components`

Guía para construir componentes de interfaz accesibles y componibles: APIs, design tokens, publicación y documentación.

Pégale esto a **Claude Code**:

```
Instala la skill `building-components` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install building-components@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/building-components` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/vercel/components.build/tree/main/skills/building-components con el nombre `building-components`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/building-components` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install building-components@nbl-skills
```

Creada por [Vercel (components.build)](https://github.com/vercel/components.build) · licencia Apache-2.0 · se instala desde el repo de su autor, así te llegan sus mejoras

### `shadcn-ui`

Referencia de shadcn/ui para React y Tailwind: componentes accesibles que se copian al proyecto.

Pégale esto a **Claude Code**:

```
Instala la skill `shadcn-ui` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install shadcn-ui@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/shadcn-ui` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/bobmatnyc/claude-mpm-skills/tree/main/toolchains/ui/components/shadcn con el nombre `shadcn-ui`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/shadcn-ui` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install shadcn-ui@nbl-skills
```

Creada por [bobmatnyc (Claude MPM)](https://github.com/bobmatnyc/claude-mpm-skills) · licencia MIT · se instala desde el repo de su autor, así te llegan sus mejoras

## Investigación

### `investigador-contenido`

Investiga con datos reales qué funciona en Instagram y en la Biblioteca de anuncios de Meta: virales, cuentas, competencia, comentarios y anuncios, sin inventar un solo número.

Pégale esto a **Claude Code**:

```
Instala la skill `investigador-contenido` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install investigador-contenido@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/investigador-contenido.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `investigador-contenido/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/investigador-contenido` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/investigador-contenido/skills/investigador-contenido con el nombre `investigador-contenido`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/investigador-contenido` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install investigador-contenido@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add investigador-contenido@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | El navegador aislado y los scripts sí, probados. Falta una investigación completa instalada desde cero. |
| Windows | La instalación, los scripts y el navegador aislado pasaron en una Windows real. Falta una investigación completa pedida en un chat. |
| Codex | En Mac se probaron la revisión de programas y el plan de búsqueda; falta una investigación completa. Te va a pedir permiso para usar internet y abrir el navegador. |
| claude.ai | No: necesita un navegador en tu computadora. |

</details>

Versión 0.3.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/investigador-contenido.zip)

### `deep-research`

Investiga en la web en varias pasadas y desde varios ángulos antes de escribir, en vez de quedarse con una sola búsqueda.

Pégale esto a **Claude Code**:

```
Instala la skill `deep-research` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install deep-research@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/deep-research` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/bytedance/deer-flow/tree/main/skills/public/deep-research con el nombre `deep-research`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/deep-research` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install deep-research@nbl-skills
```

Creada por [ByteDance (DeerFlow)](https://github.com/bytedance/deer-flow) · licencia MIT · se instala desde el repo de su autor, así te llegan sus mejoras

## Marketing

### `constructor-carruseles`

Arma carruseles de Instagram listos para subir en 6 formatos, rehace en tu marca un carrusel viral que te gustó y te da los prompts para generar las imágenes en ChatGPT.

Pégale esto a **Claude Code**:

```
Instala la skill `constructor-carruseles` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install constructor-carruseles@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/constructor-carruseles.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `constructor-carruseles/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/constructor-carruseles` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/constructor-carruseles/skills/constructor-carruseles con el nombre `constructor-carruseles`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/constructor-carruseles` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install constructor-carruseles@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add constructor-carruseles@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | La instalación, los scripts y sacar un PNG pasaron en una Windows real. Falta un carrusel completo pedido en un chat. |
| Codex | En Mac se probaron el texto y las láminas. Para sacar los PNG te pide permiso de abrir el navegador: acéptalo. Falta ver ese paso aceptado dentro de Codex. |
| claude.ai | Solo el texto y los prompts de imagen; para sacar los PNG usa Claude Code o Codex. |

</details>

Versión 0.3.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/constructor-carruseles.zip)

### `narrativa-de-marca`

Te entrevista con preguntas, una por una, hasta armar tu narrativa de marca: personaje, historia de origen, quiénes son, cómo piensan y a dónde van. Guarda un archivo que Claude Code y Codex cargan para hablar como tu marca.

Pégale esto a **Claude Code**:

```
Instala la skill `narrativa-de-marca` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install narrativa-de-marca@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/narrativa-de-marca.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `narrativa-de-marca/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/narrativa-de-marca` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/narrativa-de-marca/skills/narrativa-de-marca con el nombre `narrativa-de-marca`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/narrativa-de-marca` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install narrativa-de-marca@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add narrativa-de-marca@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí: probado el arranque y el protocolo de lo que no le toca. |
| Windows | Sin probar. |
| Codex | Sí, probado en Mac: se presenta y hace la primera pregunta. Para guardar tu narrativa te pide permiso: acéptalo. |
| claude.ai | Sí: es solo conversación; el archivo final te lo da para que lo guardes tú. |

</details>

Versión 0.1.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/narrativa-de-marca.zip)

### `optimizador-bio-ig`

Revisa tu perfil de Instagram como página de ventas, califica los 6 elementos que deciden si te escriben y te reescribe la bio lista para pegar, sin seguidores como prueba ni promesas infladas.

Pégale esto a **Claude Code**:

```
Instala la skill `optimizador-bio-ig` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install optimizador-bio-ig@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/optimizador-bio-ig.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `optimizador-bio-ig/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/optimizador-bio-ig` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/optimizador-bio-ig/skills/optimizador-bio-ig con el nombre `optimizador-bio-ig`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/optimizador-bio-ig` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install optimizador-bio-ig@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add optimizador-bio-ig@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | La instalación y el revisor de la bio pasaron en una Windows real. Falta usarla en un chat. |
| Codex | Sí, probado en Mac. |
| claude.ai | Sí; si no puede correr el revisor, lo hace a mano y te lo dice. |

</details>

Versión 0.3.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/optimizador-bio-ig.zip)

### `seo-audit`

Audita el SEO técnico y on-page de un sitio: indexación, meta tags, Core Web Vitals y caídas de tráfico.

Pégale esto a **Claude Code**:

```
Instala la skill `seo-audit` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install seo-audit@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/seo-audit` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/coreyhaines31/marketingskills/tree/main/skills/seo-audit con el nombre `seo-audit`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/seo-audit` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install seo-audit@nbl-skills
```

Creada por [Corey Haines](https://github.com/coreyhaines31/marketingskills) · licencia MIT · se instala desde el repo de su autor, así te llegan sus mejoras

## Productividad

### `lector-whatsapp`

Lee tus chats de WhatsApp Desktop en Mac o Windows, transcribe las notas de voz y te dice qué prometiste, qué te pidieron y qué falta. Solo lee: nunca manda mensajes. Necesitas la app de WhatsApp instalada en tu computadora, con tu sesión abierta.

Pégale esto a **Claude Code**:

```
Instala la skill `lector-whatsapp` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install lector-whatsapp@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/lector-whatsapp.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `lector-whatsapp/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/lector-whatsapp` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/lector-whatsapp/skills/lector-whatsapp con el nombre `lector-whatsapp`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/lector-whatsapp` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install lector-whatsapp@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add lector-whatsapp@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí: chats con historial, notas de voz, imágenes y documentos. |
| Windows | En prueba. En una Windows real abre WhatsApp, lista y busca chats y cierra, pero solo traía el último mensaje de cada chat. El arreglo ya está puesto y SIN PROBAR. |
| Codex | En Mac encuentra tus chats si le das permiso de guardar su copia fuera de la carpeta del chat. Un resumen completo: SIN PROBAR. |
| claude.ai | No: lee la app de tu computadora. |

</details>

Versión 0.1.0 · [Bajar ZIP](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/lector-whatsapp.zip)

## Video y anuncios con IA

### `animador`

Hace videos verticales animados dibujados 100 % por código, con tu propio personaje y tus colores: diez estilos para elegir viendo, con texto o tu voz, música hecha por código y revisión antes de entregar. No gasta créditos.

Pégale esto a **Claude Code**:

```
Instala la skill `animador` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install animador@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/animador.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `animador/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/animador` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/animador/skills/animador con el nombre `animador`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/animador` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install animador@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add animador@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí: videos completos en los diez estilos, personaje desde fotos y animación encima de un video grabado. |
| Windows | SIN PROBAR en una compu real. Está escrita para correr igual (usa Edge). |
| Codex | SIN PROBAR. Va a pedir permiso para abrir el navegador. |
| Voz de ElevenLabs | SIN PROBAR con una cuenta real. La voz grabada sí está probada. |
| claude.ai | No: necesita tu computadora para dibujar. |

</details>

Versión 0.1.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/animador.zip)

### `editor-dopaminico`

Edita reels y shorts para retener: cortes en el silencio real, subtítulos exactos, música y efectos medidos en dB y LUFS, y una lista de QA con comandos antes de publicar.

Pégale esto a **Claude Code**:

```
Instala la skill `editor-dopaminico` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install editor-dopaminico@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/editor-dopaminico.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `editor-dopaminico/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/editor-dopaminico` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/editor-dopaminico/skills/editor-dopaminico con el nombre `editor-dopaminico`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/editor-dopaminico` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install editor-dopaminico@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add editor-dopaminico@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Cortes y revisión sí, probados con un video real. Falta probar una edición completa con música y subtítulos. |
| Windows | La instalación, los scripts y cortar un video de muestra pasaron en una Windows real. Falta una edición completa pedida en un chat. Transcribir tarda más sin tarjeta de video. |
| Codex | Sí, probado en Mac con un corte de silencios y su revisión. |
| claude.ai | No: necesita tus videos y ffmpeg en tu computadora. |

</details>

Versión 0.3.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/editor-dopaminico.zip)

### `elevenlabs-expert`

Voz con IA en ElevenLabs que suena humana: qué modelo, voz y ajustes usar en español mexicano, cómo clonar tu voz y qué plan necesitas para anuncios.

Pégale esto a **Claude Code**:

```
Instala la skill `elevenlabs-expert` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install elevenlabs-expert@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/elevenlabs-expert.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `elevenlabs-expert/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/elevenlabs-expert` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/elevenlabs-expert/skills/elevenlabs-expert con el nombre `elevenlabs-expert`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/elevenlabs-expert` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install elevenlabs-expert@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add elevenlabs-expert@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | Debería funcionar: no usa programas de tu computadora. |
| Codex | Sí como guía, probado en Mac. Para generar, conecta ElevenLabs con `codex mcp add elevenlabs --url https://api.elevenlabs.io/v1/mcp`; esa conexión está sin probar. |
| claude.ai | Sí, como guía; para generar, conecta ElevenLabs o usa su página. |

</details>

Versión 1.3.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/elevenlabs-expert.zip)

### `higgsfield-expert`

Imagen y video con IA en Higgsfield: qué modelo elegir, cómo escribir el prompt, cómo hacer avatares que hablan con tu voz y cómo no quemar créditos.

Pégale esto a **Claude Code**:

```
Instala la skill `higgsfield-expert` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install higgsfield-expert@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/higgsfield-expert.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `higgsfield-expert/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/higgsfield-expert` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/higgsfield-expert/skills/higgsfield-expert con el nombre `higgsfield-expert`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/higgsfield-expert` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install higgsfield-expert@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add higgsfield-expert@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Sí. |
| Windows | Debería funcionar: no usa programas de tu computadora. |
| Codex | Sí como guía, probado en Mac. Para generar, conecta Higgsfield con `codex mcp add higgsfield --url https://mcp.higgsfield.ai/mcp`; esa conexión está sin probar. |
| claude.ai | Sí, como guía; para generar, conecta Higgsfield o usa su página. |

</details>

Versión 2.2.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/higgsfield-expert.zip)

### `ugc-ad-pipeline`

Un anuncio UGC vertical de principio a fin: brief, guion, voz, persona, lip-sync, edición y entrega, usando ElevenLabs y Higgsfield.

Pégale esto a **Claude Code**:

```
Instala la skill `ugc-ad-pipeline` de Nomad Business Lab en mi Claude Code. Hazlo tú con tu herramienta de comandos (Bash o PowerShell, los comandos son los mismos); no me pidas que abra una terminal. Corre `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install ugc-ad-pipeline@nbl-skills`, y compruébalo con `claude plugin list`. Si `claude` no se reconoce o abre la app de escritorio (pasa en Windows cuando solo está la app), ofréceme instalar Claude Code; con mi sí, en Windows corre `irm https://claude.ai/install.ps1 | iex` en PowerShell y repite los comandos (si aún no se reconoce, usa `$env:USERPROFILE\.local\bin\claude.exe`). Si no quiero instalarlo o no se puede, instala la skill desde su ZIP: bájalo de https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/ugc-ad-pipeline.zip y descomprímelo en `~/.claude/skills/` (en Windows, `$env:USERPROFILE\.claude\skills`, con `Invoke-WebRequest` y `Expand-Archive -Force`); comprueba que quedó `ugc-ad-pipeline/SKILL.md` y avísame que así no le llegan las mejoras solas. Si no puedes correr comandos, dime que baje ese ZIP y lo suba en Configuración → Capacidades → Skills. Si quedó como plugin, dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/ugc-ad-pipeline` para que no se presente otra vez.
```

O esto a **Codex**:

```
$skill-installer Instala la skill de https://github.com/DevAI-MX/nbl-skills/tree/main/plugins/ugc-ad-pipeline/skills/ugc-ad-pipeline con el nombre `ugc-ad-pipeline`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/ugc-ad-pipeline` para que no se presente otra vez.
```

Desde la terminal:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install ugc-ad-pipeline@nbl-skills
```

```bash
codex plugin marketplace add DevAI-MX/nbl-skills; codex plugin add ugc-ad-pipeline@nbl-skills
```

<details><summary>Dónde funciona</summary>

| Dónde | Estado |
|---|---|
| Claude Code en Mac | Se instala. Falta probar un anuncio completo. |
| Windows | Debería funcionar; todavía no se ha probado en una Windows real. |
| Codex | Debería funcionar; todavía no se ha probado. |
| claude.ai | El brief, el guion y el plan; la edición necesita ffmpeg en tu computadora. |

</details>

Versión 1.3.0 · [Bajar ZIP para claude.ai](https://github.com/DevAI-MX/nbl-skills/raw/main/descargas/ugc-ad-pipeline.zip)

---

Hay una página lista por skill en [`paginas/`](paginas/) (la usamos en Skool).

Este repo se genera solo desde el baúl privado de Devia; los cambios aquí se pierden en la siguiente publicación.
