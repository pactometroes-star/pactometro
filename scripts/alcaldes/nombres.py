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
    s = re.sub(r'Mª\.', 'Mª', s)
    s = re.sub(r'(^|,\s*)(?:D\.?\s?ª|DÑA\.?|DOÑA|DON|D\.|Dña\.?|Doña|Don)\s+', r'\1', s, flags=re.I)   # Don, Doña, D., Dña.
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


# ---------------------------------------------------------------- una misma persona con grafías distintas en el mismo municipio
# («María del Carmen Leyte Coello», «Mª Carmen Leyte Coello», «Carmen Leite Coello»): se agrupan y se igualan
PART_CMP = {'DE', 'DEL', 'LA', 'LAS', 'LOS', 'Y', 'I', 'E', 'DA', 'DO', 'DAS', 'DOS'}
ABREV = {'MA': 'MARIA', 'Mª': 'MARIA', 'FCO': 'FRANCISCO', 'FCA': 'FRANCISCA', 'FDO': 'FERNANDO', 'JUANJO': 'JUAN JOSE'}
VARIANTES = {   # formas gallegas, catalanas y vascas del mismo nombre de pila
    'XOSE': 'JOSE', 'XOAN': 'JUAN', 'XAN': 'JUAN', 'XERARDO': 'GERARDO', 'XESUS': 'JESUS', 'XAVIER': 'JAVIER', 'XABIER': 'JAVIER',
    'XABI': 'JAVIER', 'XAQUIN': 'JOAQUIN', 'XURXO': 'JORGE', 'XOSEFA': 'JOSEFA', 'XULIO': 'JULIO', 'XAIME': 'JAIME',
    'PASQUAL': 'PASCUAL', 'JOSEP': 'JOSE', 'JOAN': 'JUAN', 'JORDI': 'JORGE', 'LLUIS': 'LUIS', 'PERE': 'PEDRO', 'MIQUEL': 'MIGUEL',
    'ANTONI': 'ANTONIO', 'VICENT': 'VICENTE', 'FRANCESC': 'FRANCISCO', 'ENRIC': 'ENRIQUE', 'JOAQUIM': 'JOAQUIN', 'MANEL': 'MANUEL',
    'CARME': 'CARMEN', 'MERCE': 'MERCEDES', 'ESTEVE': 'ESTEBAN', 'ANDREU': 'ANDRES', 'BARTOMEU': 'BARTOLOME', 'GUILLEM': 'GUILLERMO',
    'IÑAKI': 'IGNACIO', 'INAKI': 'IGNACIO', 'JOSU': 'JESUS', 'MIKEL': 'MIGUEL', 'JON': 'JUAN', 'PATXI': 'FRANCISCO', 'ANDONI': 'ANTONIO',
    'JOSEBA': 'JOSE', 'KOLDO': 'LUIS', 'GORKA': 'JORGE', 'XABIER': 'JAVIER', 'IMANOL': 'MANUEL', 'ENEKO': 'IÑIGO',
}


def tokens_cmp(nombre):
    s = re.sub(r'\([^)]*\)', ' ', nombre)
    s = sin_tildes(s.upper().replace('Mª', 'MA ').replace('ª', ''))
    t = [w for w in re.split(r'[\s\-.]+', s) if w]
    out = []
    for w in t:
        w = re.sub(r'[^A-ZÑ]', '', w)
        if not w or w in PART_CMP: continue
        w = ABREV.get(w, w)
        out.extend(VARIANTES.get(x, x) for x in w.split())
    return out


def lev(a, b):
    if a == b: return 0
    if abs(len(a) - len(b)) > 1: return 2
    prev = list(range(len(b) + 1))
    for i, ca in enumerate(a, 1):
        cur = [i]
        for j, cb in enumerate(b, 1):
            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (ca != cb)))
        prev = cur
    return prev[-1]


def _apellido_igual(a, b):
    return a == b or (min(len(a), len(b)) >= 4 and lev(a, b) <= 1)


def _nombres_compatibles(ga, gb):
    """Nombres de pila compatibles: uno contenido en el otro (con iniciales y variantes), o casi iguales."""
    if not ga or not gb: return False
    def cubre(corto, largo):
        resto = list(largo)
        for w in corto:
            hit = next((x for x in resto if x == w or (len(w) == 1 and x.startswith(w)) or (len(x) == 1 and w.startswith(x))
                        or (min(len(w), len(x)) >= 5 and lev(w, x) <= 1)), None)
            if hit is None: return False
            resto.remove(hit)
        return True
    return cubre(ga, gb) or cubre(gb, ga)


def tokens_pegados(nombre):
    """Como tokens_cmp, pero con las partículas pegadas al apellido que sigue («las Heras» = «Lasheras»)."""
    s = re.sub(r'\([^)]*\)', ' ', nombre)
    s = sin_tildes(s.upper().replace('Mª', 'MA ').replace('ª', ''))
    t = [re.sub(r'[^A-ZÑ]', '', w) for w in re.split(r'[\s.]+', s)]
    t = [w for w in t if w]
    out, pend = [], ''
    for w in t:
        if w in ('DE', 'DEL', 'LA', 'LAS', 'LOS'): pend += w; continue
        out.append(VARIANTES.get(ABREV.get(w, w), ABREV.get(w, w)) if not pend else pend + w); pend = ''
    return [x for w in out for x in w.split()]


def misma_persona(a, b):
    if _misma(tokens_cmp(a), tokens_cmp(b)): return True
    return _misma(tokens_pegados(a), tokens_pegados(b))


def _misma(ta, tb):
    if len(ta) < 2 or len(tb) < 2: return False
    if ta == tb: return True
    corto, largo = (ta, tb) if len(ta) <= len(tb) else (tb, ta)
    if len(corto) >= 3 and largo[:len(corto)] == corto: return True          # falta el segundo apellido
    if len(ta) >= 3 and len(tb) >= 3:
        if _apellido_igual(ta[-1], tb[-1]) and _apellido_igual(ta[-2], tb[-2]):
            return _nombres_compatibles(ta[:-2], tb[:-2])
    return False


MARIA = re.compile(r'^(María|Maria|Mª\.?|M\.|Ma\.?)[\s-]+(?:(?:del|de la|de las|de los|de)\s+)?', re.I)


def con_maria(f):
    return bool(MARIA.match(f))


def forma_maria(f):
    """«María del Carmen Leyte Coello» -> «Mª Carmen Leyte Coello» (si tras María viene otro nombre de pila)."""
    m = MARIA.match(f)
    resto = f[m.end():] if m else f
    if len(unidades(resto.split())) < 3: return f        # solo «María» de nombre: se deja
    return 'Mª ' + resto


def _palabras(f):
    return re.findall(r"[A-Za-zÁÉÍÓÚÜÑÀÈÌÒÙÇÏáéíóúüñàèìòùçï'·]+", f)


def enriquecer(R, otras):
    """Pone a las palabras de R las tildes con que aparecen en las otras grafías de la misma persona."""
    con = {}
    for f in otras:
        for w in _palabras(f):
            if re.search(r'[ÁÉÍÓÚÀÈÌÒÙáéíóúàèìòù]', w): con.setdefault(quitar_acentos(w).upper(), w)
    def una(m):
        w = m.group(0)
        if re.search(r'[ÁÉÍÓÚÀÈÌÒÙáéíóúàèìòù]', w): return w
        x = con.get(w.upper())
        return ''.join(c2.lower() if c1.islower() else c2.upper() for c1, c2 in zip(w, x)) if x and len(x) == len(w) else w
    return re.sub(r"[A-Za-zÁÉÍÓÚÜÑÀÈÌÒÙÇÏáéíóúüñàèìòùçï]+", una, R)


def corregir_apellidos(R, otras, frec_ap):
    """Si un apellido de R difiere en una letra del de otra grafía y aquel es raro y este corriente (Delgrado/Delgado), se corrige."""
    tr = tokens_cmp(R)
    for f in otras:
        tf = tokens_cmp(f)
        if len(tr) < 3 or len(tf) < 3: continue
        for i in (-1, -2):
            a, b = tr[i], tf[i]
            if a != b and lev(a, b) == 1 and frec_ap.get(a, 0) < 5 and frec_ap.get(b, 0) >= 20 * max(frec_ap.get(a, 0), 1):
                fw = next((w for w in _palabras(f) if quitar_acentos(sin_tildes(w)).upper() == b), None)
                if fw:
                    R = _cambiar_palabra(R, a, fw)
                    tr = tokens_cmp(R)
    return R


def _cambiar_palabra(R, normal, nueva):
    out, hecho = [], False
    for w in re.split(r"(\s+|-)", R):
        if not hecho and w and sin_tildes(w).upper() == normal:
            out.append(nueva if not nueva.isupper() else nueva.capitalize()); hecho = True
        else:
            out.append(w)
    return ''.join(out)


def unificar(formas, frec_ap=None):
    """formas: {grafía: (veces, último mandato, mandatos)}. Devuelve {grafía: grafía elegida} para las que cambian.
    No junta dos grafías que aparecen en el mismo mandato (serían dos personas que se sucedieron)."""
    frec_ap = frec_ap or {}
    fs = list(formas)
    grupos = []
    for f in sorted(fs, key=lambda f: (-formas[f][0], -len(f))):
        for g in grupos:
            if all(misma_persona(f, h) and not (formas[f][2] & formas[h][2]) for h in g): g.append(f); break
        else:
            grupos.append([f])
    cambio = {}
    for g in grupos:
        if len(g) < 2: continue
        R = max(g, key=lambda f: (formas[f][0], len(f), formas[f][1]))
        if any(con_maria(f) for f in g):
            R = forma_maria(R) if con_maria(R) else (R if re.search(r'\bMar[ií]a\b|Mª', R) else forma_maria('María ' + R))
        otras = [f for f in g if f != R]
        R = corregir_apellidos(enriquecer(R, otras), otras, frec_ap)
        for f in g:
            if f != R: cambio[f] = R
    return cambio
