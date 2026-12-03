"""Limpieza y orden de los nombres de los alcaldes (Excel del Ministerio de Política Territorial).

Formatos de origen: «APELLIDOS, NOMBRE» (1979-1999, en mayúsculas y a menudo sin tildes), «NOMBRE APELLIDOS»
(2003 en adelante) y unos cientos de «APELLIDOS NOMBRE» sin coma (sobre todo 1995). Erratas de origen: «/» por «Ñ»,
«0» por «O», «Ã?» (tildes perdidas al convertir) y nombres de pila cortados al llegar al ancho del campo.
"""
import re, unicodedata, collections

PART = {'DE', 'DEL', 'LA', 'LAS', 'LOS', 'Y', 'I', 'E', 'DA', 'DAS', 'DO', 'DOS', 'VAN', 'VON', 'DI', 'DER', 'DELS', 'SA', 'ES'}
UNEN = {'DE', 'DEL', 'LA', 'LAS', 'LOS', 'DA', 'DAS', 'DO', 'DOS', 'VAN', 'VON', 'DI', 'DER', 'DELS', 'Y', 'I'}   # se unen al apellido siguiente
MAYUS = 'ÁÉÍÓÚÑ'
ARREGLOS = {'LUI9': 'LUIS', 'JOSÉP': 'JOSEP', 'SAGËS': 'SAGÜÉS', 'VADO BASURTO, BLANCA, ROSA': 'VADO BASURTO, BLANCA ROSA'}


def sin_tildes(s):
    s = unicodedata.normalize('NFD', s)
    return ''.join(c for c in s if unicodedata.category(c) != 'Mn')


def clave(nombre):
    """Clave para reconocer a la misma persona en varios mandatos: mayúsculas, sin tildes, sin apodos ni signos."""
    s = re.sub(r'\([^)]*\)', ' ', nombre)
    s = sin_tildes(s.upper()).replace('-', ' ')
    return ' '.join(re.sub(r'[^A-Z ]', ' ', s).split())


def corpus(nombres):
    c = collections.Counter()
    for n in nombres:
        for t in re.findall(r"[A-ZÁÉÍÓÚÜÑÀÈÌÒÙÇÏ]+", n.upper()): c[t] += 1
    return c


def limpiar(s, C):
    """Arregla erratas de origen. C: frecuencia de palabras de todo el fichero (para elegir la tilde perdida)."""
    s = ' '.join(str(s).split())
    s = re.sub(r'(?<=[A-ZÑÁÉÍÓÚ])/(?=[A-ZÁÉÍÓÚ])', 'Ñ', s)                 # BA/OS -> BAÑOS
    # caracteres leídos con otra tabla (cp850 vista como cp1252): š=Ü, €=Ç, ¦=ª
    s = re.sub(r'(?<=[A-Z])š|š(?=[A-Z])', 'Ü', s).replace('€', 'Ç').replace('¦', 'ª')
    s = re.sub(r'(?<=[A-ZÑ])´(?=[A-ZÑ])', '', s)                              # BOLA´ÑOS
    s = s.replace('*', ' ').replace('“', '"').replace('”', '"').replace('«', '"').replace('»', '"')
    s = re.sub(r'\(\s*([^()]*?)\s*\)', r'(\1)', s)                             # ( ALEX ) -> (ALEX)
    s = re.sub(r'\((?:[A-Za-z]{1,6}[-/])+[A-Za-z]{1,6}\)', ' ', s)              # siglas de partido: (ICV-EUiA), (EA-NV)
    s = re.sub(r'\b[A-Z](?: [A-Z]){3,}\b', lambda m: m.group(0).replace(' ', ''), s)   # J O S E P -> JOSEP
    s = ' '.join(s.split())
    s = re.sub(r'\bM\s*\.?\s*ª', 'Mª', s)                                          # M ª -> Mª
    s = re.sub(r'(?<=[A-Za-zÁÉÍÓÚÑáéíóúñ])0|0(?=[A-Za-zÁÉÍÓÚÑáéíóúñ])', 'O', s)   # D0MINGO, CASTILL0, J0SE
    for a, b in ARREGLOS.items(): s = re.sub(r'\b%s\b' % a, b, s)
    def tilde(m):
        t = m.group(0)
        opciones = [t.replace('Ã?', x) for x in MAYUS]
        return max(opciones, key=lambda o: C.get(o, 0))
    s = re.sub(r'[A-ZÁÉÍÓÚÑ]*Ã\?[A-ZÁÉÍÓÚÑÃ?]*', tilde, s)
    def dieresis(m):
        t = m.group(0); o = t.replace('Ä', 'Á')
        return o if C.get(o, 0) > C.get(t, 0) else t
    s = re.sub(r'[A-ZÁÉÍÓÚÑÄ]*Ä[A-ZÁÉÍÓÚÑÄ]*', dieresis, s)
    # apodos entre comillas -> entre paréntesis
    s = re.sub(r'\s*-?\s*"([^"]+)"', r' (\1)', s).replace('"', '')
    s = re.sub(r'\s+-\s+', '-', s)
    if ',' not in s: s = re.sub(r'(?<=[A-ZÁÉÍÓÚÑ]{2})\.\s+(?=[A-ZÁÉÍÓÚÑ]{2})', ', ', s, count=1)   # «RODRIGUEZ DE LA HERA. FELIX»
    s = re.sub(r'(?<=[A-ZÁÉÍÓÚÑa-záéíóúñ]{3})\.(?=\s*,|\s*$)', '', s)                              # punto tras palabra entera
    return ' '.join(s.split()).strip(' .,') if s.strip() not in ('*', '') else ''


def ordenar(s):
    """«APELLIDOS, NOMBRE» -> «NOMBRE APELLIDOS» (con la partícula «(DE LA)» de algunos registros en su sitio)."""
    m = re.match(r'^(.*?)\s*\((DE LA|DE LAS|DE LOS|DEL|DE)\)\s*$', s, re.I)
    part_final = None
    if m: s, part_final = m.group(1), m.group(2)
    if s.count(',') > 1:
        partes = [x.strip(' .') for x in s.split(',') if x.strip(' .')]
        solo_part = [x for x in partes[1:] if all(w.upper() in PART for w in x.split())]
        partes = [x for x in partes if x not in solo_part]
        if solo_part: partes[0] = ' '.join(solo_part) + ' ' + partes[0]
        while len(partes) > 2:
            medio = partes[1]
            if _G and es_nombre(medio.split()[0], _G, _S): partes = [partes[0], ' '.join(partes[1:])]
            else: partes = [partes[0] + ' ' + medio] + partes[2:]
        s = ', '.join(partes) if len(partes) == 2 else partes[0]
    if ',' in s:
        ap, nom = [x.strip(' .') for x in s.split(',', 1)]
        t = ap.split()
        mueve = []
        while t and t[-1].upper() in ('DE', 'DEL', 'LA', 'LAS', 'LOS', 'DA', 'DAS', 'DO', 'DOS'): mueve.insert(0, t.pop())   # «AZUELA CASTAÑO DE LA»
        ap = ' '.join(mueve + t)
        if part_final: ap = part_final + ' ' + ap                          # «PEÑA BUITRAGO, JOSÉ (DE LA)»
        _t = ap.split()
        ap = ' '.join(w.lower() if w.upper() in ('Y', 'I', 'E') and 0 < i < len(_t) - 1 else w for i, w in enumerate(_t))
        nom = ' '.join(w + '.' if re.fullmatch(r'[A-ZÁÉÍÓÚÑ]', w) else w for w in nom.split())   # «JOSU E» -> «JOSU E.»
        return (nom + ' ' + ap).strip()
    if part_final:                                                         # «SANTIAGO RUIZ RIVA (DE LA)»
        t = s.split(); return ' '.join(t[:-1] + [part_final] + t[-1:])
    return s


def unidades(tokens):
    u, pend = [], []
    for t in tokens:
        if t.upper() in UNEN and len(tokens) > 1: pend.append(t); continue
        u.append(pend + [t]); pend = []
    if pend: u.append(pend) if not u else u[-1].extend(pend)
    return u


def girar_sin_coma(s):
    """«APELLIDO APELLIDO NOMBRE» (sin coma) -> «NOMBRE APELLIDO APELLIDO»: dos apellidos (con sus partículas) y el resto es el nombre."""
    u = unidades(s.split())
    if len(u) < 2: return s
    n_ap = 2 if len(u) >= 3 else 1
    ap = [t for x in u[:n_ap] for t in x]; nom = [t for x in u[n_ap:] for t in x]
    return ' '.join(nom + ap)


def candidatos_giro(s):
    t = s.split()
    return [' '.join(t[k:] + t[:k]) for k in range(1, len(t))]


def propio(s):
    """Mayúsculas de nombre propio en las palabras escritas todo en mayúsculas; las que ya traen minúsculas se dejan."""
    out = []
    toks = s.split(' ')
    for i, w in enumerate(toks):
        if not w: continue
        if re.search(r'[a-záéíóúñàèìòùçïü]', w) and not w.isupper():
            out.append(w); continue
        def cap(p):
            if not p: return p
            if re.fullmatch(r"[DL]'[A-ZÁÉÍÓÚÑÀÈÌÒÙÇÏÜ].*", p): return p[0].lower() + "'" + p[2].upper() + p[3:].lower()
            return p[0].upper() + p[1:].lower()
        base = re.sub(r'^\((.*)\)$', r'\1', w)
        paren = base != w
        if base.upper() in PART and i > 0 and not paren and not (base.upper() in ('E', 'I', 'Y') and (i < 2 or i == len(toks) - 1)):
            out.append(base.lower()); continue
        x = '-'.join(cap(p) for p in base.split('-'))
        x = re.sub(r"(?<=[A-Za-zÀ-ÿ])'([a-zà-ÿ])", lambda m: "'" + m.group(1).upper(), x)   # O'neill -> O'Neill
        x = re.sub(r'(?<=\.)([a-zà-ÿ])', lambda m: m.group(1).upper(), x)                       # D.f -> D.F
        out.append('(' + x + ')' if paren else x)
    r = ' '.join(out)
    return r[0].upper() + r[1:] if r else r


def mejor_forma(formas):
    """Entre las grafías de una misma persona elige la más rica: con minúsculas de origen, con tildes, la más larga."""
    def nota(f):
        return (bool(re.search(r'[a-záéíóúñ]', f)), sum(1 for c in f if c in 'ÁÉÍÓÚÑÜáéíóúñüÀÈÒÌÙàèòìùÇç'), len(f))
    return max(formas, key=nota)


_SIN_ACENTO = str.maketrans('ÁÉÍÓÚÀÈÌÒÙÜÏáéíóúàèìòùüï', 'AEIOUAEIOUUIaeiouaeiouui')


def quitar_acentos(s):
    """Quita tildes y diéresis pero deja la Ñ y la Ç (no son tildes: Peña no es Pena)."""
    return s.translate(_SIN_ACENTO)


def diccionario_tildes(registros, minimo=12, cuota=0.9):
    """registros: [(comunidad, nombre)]. Para cada palabra sin tilde, su forma con tilde si en esa comunidad,
    entre los nombres escritos con alguna tilde (o sea, con cuidado), aparece así al menos el 90 % de las veces."""
    cuenta = collections.defaultdict(lambda: collections.defaultdict(collections.Counter))
    for ca, n in registros:
        if not re.search(r'[ÁÉÍÓÚáéíóú]', n): continue
        for t in re.findall(r"[A-Za-zÁÉÍÓÚÜÑáéíóúüñÀÈÌÒÙÇÏàèìòùçï]+", n):
            T = t.upper()
            cuenta[ca][quitar_acentos(T)][T] += 1
    D = collections.defaultdict(dict)
    for ca, palabras in cuenta.items():
        for base, formas in palabras.items():
            tot = sum(formas.values())
            forma, n = formas.most_common(1)[0]
            if forma != base and tot >= minimo and n / tot >= cuota: D[ca][base] = forma
    return D


def poner_tildes(nombre, dic):
    """Pone la tilde a las palabras que casi siempre la llevan en esa comunidad; no toca las que ya traen alguna."""
    def una(m):
        t = m.group(0)
        if re.search(r'[ÁÉÍÓÚÀÈÌÒÙáéíóúàèìòù]', t): return t
        f = dic.get(t.upper())
        if not f: return t
        return ''.join(c2.lower() if c1.islower() else c2 for c1, c2 in zip(t, f))
    return re.sub(r"[A-Za-zÁÉÍÓÚÜÑÇáéíóúüñç]+", una, nombre)


NOMBRE_PART = {'DEL', 'DE', 'LA', 'LAS', 'LOS', 'Y'}
_G, _S = {}, {}


def fijar_frecuencias(G, S):
    _G.clear(); _G.update(G); _S.clear(); _S.update(S)


def frecuencias_nombre(filas_limpias):
    """filas_limpias: [(mandato, nombre limpio sin girar)]. Cuenta cada palabra como nombre de pila (G) o como apellido (S)
    en los registros cuyo orden se conoce: «APELLIDOS, NOMBRE» y, desde 2003, «NOMBRE APELLIDOS» (primera y últimas palabras)."""
    G, S = collections.Counter(), collections.Counter()
    for m, n in filas_limpias:
        if ',' in n:
            ap, nom = n.split(',', 1)
            S.update(w.upper() for w in ap.split()); G.update(w.upper() for w in nom.split())
        elif m >= 2003:
            t = n.split()
            if len(t) >= 3: G[t[0].upper()] += 1; S.update(w.upper() for w in t[-2:])
    return G, S


def es_nombre(t, G, S):
    t = t.upper().rstrip('.')
    if len(t) == 1 or t in ('Mª', 'MA', 'M', 'Mª.'): return True
    g, s = G.get(t, 0), S.get(t, 0)
    return g >= 3 and g > 3 * s


def orden_sin_coma(n, G, S):
    """'NA' si empieza por el nombre de pila, 'AN' si acaba en él, None si no se sabe."""
    t = n.split()
    if len(t) < 2: return None
    f, l = es_nombre(t[0], G, S), es_nombre(t[-1], G, S)
    if f and not l: return 'NA'
    if l and not f: return 'AN'
    return None


def rotar(n, G, S):
    """«APELLIDO APELLIDO NOMBRE [NOMBRE]» -> «NOMBRE [NOMBRE] APELLIDO APELLIDO»."""
    t = n.split()
    i = len(t)
    while i > 1 and (es_nombre(t[i - 1], G, S) or (t[i - 1].upper() in NOMBRE_PART and i < len(t))): i -= 1
    while i < len(t) - 1 and t[i].upper() in NOMBRE_PART: i += 1
    if i >= len(t): i = len(t) - 1
    return ' '.join(t[i:] + t[:i])
