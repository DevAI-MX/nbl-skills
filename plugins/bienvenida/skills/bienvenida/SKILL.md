---
name: bienvenida
description: Úsala cuando alguien pregunte qué skills tiene instaladas, para qué sirve cada una, cómo se usa una skill que acaba de instalar, «qué puedo hacer con esto», «enséñame mis skills», «preséntame la skill X otra vez» o «vuelve a darme la bienvenida». Se instala sola con cualquier skill de este catálogo y presenta cada skill nueva la primera vez.
---

# Bienvenida de las skills

Viene sola con cualquier skill de este catálogo. En Claude Code, al abrir un chat, revisa qué skills nuevas hay y te
pide presentarlas. En Codex y en claude.ai no corre nada solo: cada skill se presenta la primera vez que se usa (la
sección «Primer uso» de su `SKILL.md`).

## Cuando la persona pide que le enseñes sus skills

1. Busca cuáles tiene, según dónde estés:
   - **Claude Code:** `~/.claude/plugins/installed_plugins.json` (Windows: `%USERPROFILE%\.claude\plugins\installed_plugins.json`).
     Las de este catálogo terminan en `@skill-vault` o `@nbl-skills`; su carpeta es `installPath`.
   - **Codex:** `~/.codex/plugins/cache/skill-vault/`, `~/.codex/plugins/cache/nbl-skills/`, `~/.codex/skills/` y `~/.agents/skills/`.
2. Para cada una, lee su `ONBOARDING.md` si existe; si no, su `SKILL.md`. No inventes skills que no estén ahí.
3. Preséntalas así, corto y sin tecnicismos:
   - qué hace, en 2 o 3 líneas;
   - tres frases de ejemplo para usarla;
   - qué programas necesita; revisa con un comando si ya los tiene y ofrece instalar lo que falte, solo con su sí;
   - una prueba de 2 minutos con algo suyo.

## Volver a ver la bienvenida

Cada skill ya presentada deja un archivo vacío con su nombre en `~/.skills-bienvenida/` (Windows:
`%USERPROFILE%\.skills-bienvenida\`). Si la persona quiere que una se le presente otra vez, quita solo ese archivo y
que abra un chat nuevo. No borres la carpeta entera sin su sí: volvería a presentarle todas.

## Más skills y actualizaciones

- **Claude Code:** `/plugin` → Discover para ver más; `/plugin` → Marketplaces → el catálogo → actualización automática.
- **Codex:** `codex plugin list` para ver más; `codex plugin marketplace upgrade` para traer las mejoras.
