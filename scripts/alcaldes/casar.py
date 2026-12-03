"""Casa cada fila de alcaldes con el código INE (5 cifras) de los municipios de la web.
Los Excel usan dos formatos de código: PPMMMC (INE + dígito de control) y, en algunas provincias y mandatos, PPPMMM."""
import json, re, unicodedata, difflib, sys

ART = r'(EL|LA|LOS|LAS|L\'|LO|A|O|AS|OS|ELS|ES|SA|SES|SO|EN|NA|LES|LE)'
def norm(s):
    s = unicodedata.normalize('NFD', str(s).upper())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    s = re.sub(r'^(.*?),?\s*\(' + ART + r'\)\s*$', r'\2 \1', s.strip())       # "NEGREDO (EL)" -> "EL NEGREDO"
    s = re.sub(r'^(.*?),\s*' + ART + r'$', r'\2 \1', s)                      # "NEGREDO, EL"
    s = s.replace("L' ", "L'")
    return re.sub(r'[^A-Z0-9]+', ' ', s).strip()

def variantes(n):
    v = {norm(n)}
    for parte in re.split(r'\s*/\s*|\s+-\s+', str(n)): v.add(norm(parte))
    return {x for x in v if x}

def parecido(a, b):
    A, B = variantes(a), variantes(b)
    if A & B: return 1.0
    return max(difflib.SequenceMatcher(None, x, y).ratio() for x in A for y in B)

def provincia_de(filas, web):
    """Código de provincia de cada nombre de provincia del Excel (Vizcaya, Gerona, Palmas, Las…), por mayoría
    entre las filas cuyo código y nombre de municipio coinciden claramente con la web."""
    import collections
    votos = collections.defaultdict(collections.Counter)
    for x in filas:
        s = x['ine6']
        for c in ([s[:5]] if re.fullmatch(r'\d{5}', s[:5]) else []) + ([s[1:6]] if s[0] == '0' and re.fullmatch(r'\d{5}', s[1:6]) else []):
            if c in web and parecido(x['mun'], web[c][0]) >= 0.9: votos[x['prov']][c[:2]] += 1
    return {p: v.most_common(1)[0][0] for p, v in votos.items()}

def casar(filas, web):
    """web: {ine5: (nombre, prov2)}. Devuelve las filas con 'ine' (o None) y las no casadas."""
    PV = provincia_de(filas, web)
    sin = []
    for x in filas:
        s, pv = x['ine6'], PV.get(x['prov'])
        cands = []
        if re.fullmatch(r'\d{5}', s[:5]): cands.append(s[:5])
        if s[0] == '0' and re.fullmatch(r'\d{5}', s[1:6]): cands.append(s[1:6])
        ok = [(parecido(x['mun'], web[c][0]), c) for c in cands if c in web and c[:2] == pv]
        pm, mejor = max(ok) if ok else (0, None)
        if not ok:   # código que no existe en la provincia: se busca el nombre (el código, si existe, manda: hay muchos cambios de nombre)
            alt = [(parecido(x['mun'], n), c) for c, (n, p2) in web.items() if p2 == pv]
            pa, ca = max(alt) if alt else (0, None)
            if pa >= 0.95 and pa > pm: pm, mejor = pa, ca
        if mejor is None:
            sin.append(x); x['ine'] = None
        else:
            x['ine'] = mejor; x['_p'] = round(pm, 2)
    return filas, sin

if __name__ == '__main__':
    SP = sys.argv[1]
    A = json.load(open(SP + '/alc/alcaldes_raw.json'))
    M = json.load(open('/home/claude/site/data/municipios.json'))
    web = {r[0]: (r[1], r[2]) for r in M['municipios']}
    A, sin = casar(A, web)
    dudosas = [x for x in A if x['ine'] and x['_p'] < 0.9]
    print('filas', len(A), '| sin casar', len(sin), '| casadas con nombre dudoso', len(dudosas))
    import collections
    print('sin casar por mandato', collections.Counter(x['m'] for x in sin))
    for x in sin[:25]: print('  SIN', x['m'], x['ine6'], x['prov'], x['mun'])
    vistos = set()
    for x in sorted(dudosas, key=lambda x: x['_p']):
        k = (x['ine'], x['mun'])
        if k in vistos: continue
        vistos.add(k); print('  DUDA', x['_p'], x['m'], x['ine6'], '->', x['ine'], x['mun'], '|', web[x['ine']][0])
        if len(vistos) > 60: break
    json.dump(A, open(SP + '/alc/alcaldes_casados.json', 'w'), ensure_ascii=False)
