# Cómo se guarda la marca

Lo que la persona contesta en el arranque se guarda en `~/.nbl-skills/` (Windows: `%USERPROFILE%\.nbl-skills\`),
una línea `- clave: valor (confirmado AAAA-MM-DD)` por dato. Solo se guarda lo que la persona confirmó.

## `~/.nbl-skills/perfil.md` (lo comparten todas las skills de Nomad)

```
- nombre: [nombre en el perfil] (confirmado AAAA-MM-DD)
- instagram: [@usuario] (confirmado AAAA-MM-DD)
- nicho: [qué contenido hace y de qué tema, a quién ayuda, con qué problema y qué resultado] (confirmado AAAA-MM-DD)
- avatar: [situación, qué le preocupa, qué quiere lograr] (confirmado AAAA-MM-DD)
- oferta: [a quién le vende y qué producto o servicio] (confirmado AAAA-MM-DD)
```

Si otra skill ya escribió este archivo, se agrega solo lo que falte (también puede traer `pais` y `cta`).

## `~/.nbl-skills/constructor-carruseles.md` (solo esta skill)

```
- verificado: [sí / no] (confirmado AAAA-MM-DD)
- tiktok: [@usuario_tiktok, si es otro] (confirmado AAAA-MM-DD)
- foto: [ruta de la foto de perfil, o "no hay"] (confirmado AAAA-MM-DD)
- regalo: [guía, plantilla... o "nada por ahora"] (confirmado AAAA-MM-DD)
- palabra: [PALABRA para pedir el regalo] (confirmado AAAA-MM-DD)
- colores: acento [#hex], fondo oscuro [#hex], fondo claro [#hex] (confirmado AAAA-MM-DD)
- fuentes: títulos [nombre], resaltar [nombre], texto [nombre], Google Fonts [url] (confirmado AAAA-MM-DD)
- como_hablo: [palabras que usa, cosas que nunca diría, tú o usted] (confirmado AAAA-MM-DD)
```

## En la carpeta de trabajo (los leen los scripts)

- `marca/marca.css`: las variables de `assets/plantillas/base.css.txt` con sus colores y fuentes, y arriba,
  en un comentario, la URL de Google Fonts. Se arma con lo guardado en `constructor-carruseles.md`.
- `marca/palabras-activas.txt`: las palabras ya activas en otros carruseles, una por renglón.
- `marca/foto.jpg`: la foto de perfil, si el formato la usa.

Versiones anteriores guardaban todo esto en `marca/perfil.md` de la carpeta de trabajo. Si existe, se lee y se
ofrece pasar sus datos a `~/.nbl-skills/`.
