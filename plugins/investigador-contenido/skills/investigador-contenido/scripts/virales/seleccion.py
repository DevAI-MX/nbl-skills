"""Reglas puras de la investigación de virales: fechas, criterio de viralidad, niveles, equivalencia likes-vistas,
cascada de comentarios y cuotas por idioma.

Criterio (references/criterios-viralidad.md): cuenta < 50 mil seguidores -> vistas >= 10x seguidores;
cuenta >= 50 mil -> más de 1 millón de vistas. Los carruseles no muestran vistas: sus likes se pasan a
vistas con la mediana vistas/like de los reels de la misma investigación.
"""
import collections
import datetime
import statistics

EPOCA_INSTAGRAM_MS = 1314220021721
CUENTA_GRANDE = 50_000
MULTIPLO_CUENTA_CHICA = 10
VISTAS_CUENTA_GRANDE = 1_000_000
ESCALONES_COMENTARIOS = (1000, 700, 500, 300, 100)
PRIORIDAD_NIVEL = {'S': 0, 'A': 1, 'B': 2}  # el nivel B solo entra si S y A no llenan la cuota
IDIOMAS_DE_INVESTIGACION = ('en', 'pt', 'es')  # regla dura: solo inglés, portugués y español
IDIOMA_FUERA = 'otro'  # lo que la clasificación marca cuando el contenido no está en ninguno de los tres
MUESTRA_EN_ERROR = 5


class IdiomaInvalido(ValueError):
    """Una cuota o una pieza rompe la regla dura de idiomas. Nunca se ignora: la corrida se detiene."""


def fecha_de_pk(pk):
    """Fecha de SUBIDA codificada en el identificador; puede adelantarse días a la publicación."""
    milisegundos = (int(pk) >> 23) + EPOCA_INSTAGRAM_MS
    return datetime.datetime.fromtimestamp(milisegundos / 1000, tz=datetime.timezone.utc)


def fecha_de_publicacion(publicacion):
    if publicacion.get('taken_at'):
        return datetime.datetime.fromtimestamp(int(publicacion['taken_at']), tz=datetime.timezone.utc)
    return fecha_de_pk(publicacion['pk'])


def es_viral(vistas, seguidores):
    if seguidores >= CUENTA_GRANDE:
        return vistas > VISTAS_CUENTA_GRANDE
    return vistas >= MULTIPLO_CUENTA_CHICA * seguidores


def nivel(vistas, seguidores):
    """S: más de 1 M y >= 10x a la vez; A: más de 1 M sin importar el tamaño; B: >= 10x sin llegar al millón."""
    millon = vistas > VISTAS_CUENTA_GRANDE
    diez_veces = vistas >= MULTIPLO_CUENTA_CHICA * seguidores
    if millon and diez_veces:
        return 'S'
    if millon:
        return 'A'
    return 'B' if diez_veces else None


def es_viral_nivel_2(vistas, seguidores):
    """Rescate con el umbral a la mitad. Solo si no se llega a la cifra, y siempre etiquetado como Nivel 2."""
    if seguidores >= CUENTA_GRANDE:
        return vistas > VISTAS_CUENTA_GRANDE / 2
    return vistas >= MULTIPLO_CUENTA_CHICA / 2 * seguidores


def vistas_de(reel):
    """Las vistas del payload mandan; si no llegaron, el contador visible de /reels/ (redondeado)."""
    return reel.get('play_count') or reel.get('vistas_visibles')


def cascada_comentarios(piezas, cantidad=None, escalones=ESCALONES_COMENTARIOS):
    """Más de 1,000 comentarios, luego más de 700, 500, 300 y 100, hasta juntar `cantidad` (None = el máximo posible).
    Cada pieza sale con el escalón en que entró."""
    elegidas, usados = [], set()
    for escalon in escalones:
        nuevas = sorted((p for p in piezas if (p.get('comentarios') or 0) > escalon and p['code'] not in usados),
                        key=lambda p: -p['comentarios'])
        for pieza in nuevas:
            if cantidad is not None and len(elegidas) >= cantidad:
                return elegidas
            elegidas.append({**pieza, 'escalon': escalon})
            usados.add(pieza['code'])
    return elegidas


def carrusel_es_viral(likes, seguidores, vistas_por_like):
    return es_viral(likes * vistas_por_like, seguidores)


def mediana_vistas_por_like(escaneos, desde):
    proporciones = [
        reel['play_count'] / reel['like_count']
        for escaneo in escaneos for reel in escaneo['items']
        if reel.get('type') == 'clips' and reel.get('play_count') and reel.get('like_count') and reel.get('pk')
        and fecha_de_publicacion(reel) >= desde
    ]
    if not proporciones:
        raise ValueError('no hay reels recientes con vistas y likes para medir la equivalencia')
    return round(statistics.median(proporciones), 1), len(proporciones)


def reels_virales(escaneo, desde, captions):
    seguidores = escaneo.get('followers')
    if not seguidores:
        return []
    virales = []
    for reel in escaneo['items']:
        vistas = vistas_de(reel)
        if reel.get('type') != 'clips' or not vistas or not reel.get('pk'):
            continue
        fecha = fecha_de_publicacion(reel)
        if fecha < desde or not es_viral(vistas, seguidores):
            continue
        virales.append({
            'formato': 'reel', 'cuenta': escaneo['handle'], 'seguidores': seguidores, 'code': reel['code'],
            'pk': reel['pk'], 'enlace': f"https://www.instagram.com/reel/{reel['code']}/", 'vistas': vistas,
            'veces_seguidores': round(vistas / seguidores, 1), 'likes': reel.get('like_count'),
            'comentarios': reel.get('comment_count'), 'caption': captions.get(reel['code']),
            'miniatura': reel.get('thumb'), 'alcance': vistas, 'nivel': nivel(vistas, seguidores),
        })
    return virales


def carruseles_virales(escaneo, desde, vistas_por_like):
    seguidores = escaneo.get('followers')
    if not seguidores:
        return []
    virales = []
    for post in escaneo['items']:
        likes = post.get('like_count')
        if post.get('type') != 'carousel_container' or not likes or not post.get('pk'):
            continue
        fecha = fecha_de_publicacion(post)
        if fecha < desde or not carrusel_es_viral(likes, seguidores, vistas_por_like):
            continue
        virales.append({
            'formato': 'carrusel', 'cuenta': escaneo['handle'], 'seguidores': seguidores, 'code': post['code'],
            'pk': post['pk'], 'enlace': f"https://www.instagram.com/p/{post['code']}/", 'vistas': None,
            'likes': likes, 'likes_entre_seguidores': round(likes / seguidores, 2), 'laminas': post.get('slides'),
            'comentarios': post.get('comment_count'), 'caption': post.get('caption'),
            'miniatura': post.get('thumb'), 'alcance': round(likes * vistas_por_like),
            'nivel': nivel(likes * vistas_por_like, seguidores),
        })
    return virales


def prioridad(pieza):
    """S y A antes que B (sin importar el alcance); dentro del mismo nivel, de más a menos alcance."""
    return PRIORIDAD_NIVEL.get(pieza.get('nivel'), len(PRIORIDAD_NIVEL)), -pieza['alcance']


def tope_por_cuenta(piezas, maximo):
    piezas_por_cuenta, elegidas = collections.Counter(), []
    for pieza in sorted(piezas, key=prioridad):
        if piezas_por_cuenta[pieza['cuenta']] < maximo:
            piezas_por_cuenta[pieza['cuenta']] += 1
            elegidas.append(pieza)
    return elegidas


def validar_lista_de_idiomas(idiomas, que_es):
    fuera = [i for i in idiomas if i not in IDIOMAS_DE_INVESTIGACION]
    if not idiomas or fuera:
        raise IdiomaInvalido(f'{que_es} trae {list(idiomas) or "ningún idioma"}: solo se investiga en inglés (en), '
                             'portugués (pt) y español (es). Corrige config.json con los idiomas que confirmó la persona.')


def validar_cuotas(cuotas):
    validar_lista_de_idiomas(list(cuotas), 'La cuota por idioma')
    malos = {i: c for i, c in cuotas.items() if isinstance(c, bool) or not isinstance(c, int) or c < 0}
    if malos:
        raise IdiomaInvalido(f'La cuota por idioma tiene cupos que no son números enteros de 0 o más: {malos}.')


def validar_idiomas(piezas, permitidos, origen='pieza'):
    """Falla si alguna pieza no trae `idioma` o trae uno fuera de `permitidos`. Nunca se descarta en silencio."""
    malas = [(p.get('code') or p.get('cuenta') or p.get('id') or '?', p.get('idioma')) for p in piezas
             if p.get('idioma') not in permitidos]
    if malas:
        muestra = ', '.join(f'{nombre} (idioma: {idioma!r})' for nombre, idioma in malas[:MUESTRA_EN_ERROR])
        raise IdiomaInvalido(
            f'{len(malas)} {origen}(s) sin idioma válido: {muestra}. Cada una lleva idioma en, pt o es '
            f'(se aceptan aquí: {", ".join(permitidos)}), decidido por el idioma del contenido (caption, audio o texto '
            'en pantalla), no por el país de la cuenta. Corrige la clasificación y vuelve a correr el paso.')


def separar_por_cuota(piezas, cuotas):
    """(las que van en la cuota, {idioma: cuántas quedaron fuera}). Lo de fuera se reporta, no se esconde."""
    validar_cuotas(cuotas)
    validar_idiomas(piezas, IDIOMAS_DE_INVESTIGACION + (IDIOMA_FUERA,))
    dentro = [p for p in piezas if p['idioma'] in cuotas]
    fuera = collections.Counter(p['idioma'] for p in piezas if p['idioma'] not in cuotas)
    return dentro, dict(fuera)


def carruseles_por_idioma(piezas, orden, cupo, maximo_por_cuenta):
    """[(idioma, carruseles)] en el orden dado; en cada idioma, los de más likes hasta el cupo, con tope por cuenta."""
    validar_lista_de_idiomas(list(orden), 'El orden de los carruseles aparte')
    carruseles = [p for p in piezas if p['formato'] == 'carrusel']
    return [(idioma, sorted(tope_por_cuenta([c for c in carruseles if c.get('idioma') == idioma], maximo_por_cuenta),
                            key=lambda c: -c['likes'])[:cupo])
            for idioma in orden]


def elegir_por_cuota(piezas, cuotas, maximo_por_cuenta):
    """Llena cada idioma en el orden de `cuotas`; si uno no alcanza, lo que falta lo completa SOLO el primer idioma
    (no el segundo ni el tercero). Si el primero tampoco alcanza, la lista sale corta: no se rellena.
    Dentro de cada idioma, el nivel B solo entra si S y A no llenan su cupo, y sale marcado como relleno.
    Regla dura: toda pieza trae un `idioma` de la cuota; si no, falla (separar_por_cuota() aparta antes lo que no va).
    Las que completan lo que faltó salen con completa_faltante=True para reportarlas con números."""
    validar_cuotas(cuotas)
    validar_idiomas(piezas, tuple(cuotas))
    por_idioma = {idioma: tope_por_cuenta([p for p in piezas if p['idioma'] == idioma], maximo_por_cuenta)
                  for idioma in cuotas}
    elegidas = {idioma: por_idioma[idioma][:cupo] for idioma, cupo in cuotas.items()}
    faltan = sum(cuotas.values()) - sum(len(v) for v in elegidas.values())
    primero = next(iter(cuotas))
    elegidas = {idioma: [{**p, 'completa_faltante': False} for p in lista] for idioma, lista in elegidas.items()}
    if faltan > 0:
        elegidas[primero] += [{**p, 'completa_faltante': True}
                              for p in por_idioma[primero][cuotas[primero]:cuotas[primero] + faltan]]
    final = [p for idioma in cuotas for p in elegidas[idioma]]
    return [{**p, 'n': i, 'relleno_nivel_b': p.get('nivel') == 'B'} for i, p in enumerate(final, 1)]


def conteo_por_idioma(final, cuotas):
    """Por idioma de la cuota, en su orden: pedidas, entregadas, cuántas completan lo que faltó y cuántas faltaron."""
    conteo = []
    for idioma, cupo in cuotas.items():
        del_idioma = [p for p in final if p['idioma'] == idioma]
        completan = sum(1 for p in del_idioma if p.get('completa_faltante'))
        conteo.append({'idioma': idioma, 'pedidas': cupo, 'entregadas': len(del_idioma),
                       'completan_faltante': completan, 'faltaron': max(cupo - (len(del_idioma) - completan), 0)})
    return conteo
