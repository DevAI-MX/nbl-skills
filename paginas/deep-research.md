# deep-research

**Tema:** Investigación

## Qué hace

Investiga en la web en varias pasadas y desde varios ángulos antes de escribir, en vez de quedarse con una sola búsqueda.

## Instálala en Claude Code: copia esto y pégalo en un chat

```
Instala la skill `deep-research` de Nomad Business Lab en mi Claude Code. Corre en la terminal `claude plugin marketplace add DevAI-MX/nbl-skills` (si ya está dado de alta, sigue) y luego `claude plugin install deep-research@nbl-skills`. Dime cómo prender la actualización automática de `nbl-skills` (en /plugin → Marketplaces). Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/deep-research` para que no se presente otra vez.
```

## Instálala en Codex: copia esto y pégalo en un chat

```
$skill-installer Instala la skill de https://github.com/bytedance/deer-flow/tree/main/skills/public/deep-research con el nombre `deep-research`. Cuando quede, lee su `ONBOARDING.md` (si no trae, su `SKILL.md`) en la carpeta donde se instaló y preséntamela: qué hace, tres cosas que te puedo pedir y qué programas necesita. Revisa cuáles me faltan y no instales nada más sin mi sí. Al final crea el archivo vacío `~/.skills-bienvenida/deep-research` para que no se presente otra vez.
```

Son las mismas frases en Mac y en Windows. Al terminar, la skill se presenta sola.

## O desde la terminal (Mac o PowerShell)

Claude Code:

```bash
claude plugin marketplace add DevAI-MX/nbl-skills; claude plugin install deep-research@nbl-skills
```

## Crédito

Creada por **ByteDance (DeerFlow)** (licencia MIT): https://github.com/bytedance/deer-flow. Se instala desde el repo de su autor, así te llegan sus mejoras.
