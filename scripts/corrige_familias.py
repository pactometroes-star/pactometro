"""Corrige las listas locales que partidos.familia() mandaba a un partido solo por sus siglas: «AP» (Agrupación La Plana,
Avanza Pantón, Agrupación Popular Villanueva de la Vera…) al PP, «CS» (Candidatura por Saucelle, Cambiar Sabiñánigo,
Convergència Sant Joanina…) a Ciudadanos y «PA» (Por Alanís, Por Adrados, Persones en Acció…) al Partido Andalucista; y
«AP-EP-And» (Partido Andalucista-Espacio Plural Andaluz), que iba al PP. familia() ya pide el nombre del partido cuando la
candidatura lo trae; este script arregla los datos ya generados sin regenerarlo todo (como corrige_cd.py): mun/*.json,
locales.json, mapa/ayto-*.json, mapa/alc-*.json, alc/*.json y los totales de resumen.json. Se puede ejecutar varias veces.
Uso: python3 scripts/corrige_familias.py"""
import json, glob, re, os, sys, collections
sys.path.insert(0, '/home/claude/scripts')
from partidos import norm, color, familia

D = '/home/claude/site/data'
lee = lambda f: json.load(open(f, encoding='utf-8'))
def guarda(f, X):
    json.dump(X, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
def sigla(s):
    return re.sub(r'(?<=\b[A-Z])\.', '', norm(s).replace('–', '-')).strip()
AP = re.compile(r'(^|[^A-Z0-9])AP([^A-Z0-9]|$)')
def candidata(sig, nom, fam):
    """Solo las que tocan estas reglas: siglas AP, CS o PA con nombre propio."""
    s = sigla(sig)
    if not str(nom or '').strip(): return False
    return (fam == 'pp' and AP.search(s)) or (fam == 'cs' and (s in ('CS', "C'S", 'CS-', "C'S-") or s.startswith("C'S") or s.startswith('CS '))) \
        or (fam == 'pa' and s in ('PA', 'PSA-PA', 'PA-PAP'))
def nueva(sig, nom, fam, prov):
    if not candidata(sig, nom, fam): return None
    f = familia(sig, nom, prov)
    return f if f != fam else None
def pinta(fam, sig):
    return color(fam, 'local:' + sig) if fam == 'local' else color(fam)

cambiadas = []                                  # (prov, índice, siglas, nombre, antes, después)
movidos = collections.defaultdict(lambda: [0, 0])   # (año, antes, después) -> [concejales, votos]
en_mun = collections.defaultdict(set)           # (año, ine) -> {(siglas, antes, después)} de las listas corregidas con concejales o votos
n = 0
for f in sorted(glob.glob(f'{D}/mun/*.json')):
    M = lee(f); prov = os.path.basename(f)[:2]; cambia = False
    for i, c in enumerate(M['c']):
        fn = nueva(c[0], c[1], c[3], prov)
        if not fn: continue
        cambiadas.append((prov, i, c[0], c[1], c[3], fn))
        for ine, m in M['m'].items():
            for y, e in m['e'].items():
                if not isinstance(e[-1], list): continue
                for ci, v, s in e[-1]:
                    if ci == i:
                        t = movidos[(y, c[3], fn)]; t[0] += s; t[1] += v
                        en_mun[(y, ine)].add((c[0], c[3], fn))
        c[3] = fn; c[2] = pinta(fn, c[0]); cambia = True; n += 1
    if cambia: guarda(f, M)
# locales.json (diputaciones, cabildos, consells…): filas [siglas, nombre, color, familia, …]
L = lee(f'{D}/locales.json'); cambiaL = False
def visita(x):
    global cambiaL, n
    if isinstance(x, list):
        if len(x) >= 4 and all(isinstance(v, str) for v in x[:4]):
            fn = nueva(x[0], x[1], x[3], None)
            if fn: x[3] = fn; x[2] = pinta(fn, x[0]); cambiaL = True; n += 1
        for y in x: visita(y)
    elif isinstance(x, dict):
        for y in x.values(): visita(y)
visita(L)
if cambiaL: guarda(f'{D}/locales.json', L)
# mapas y alcaldes: una etiqueta «AP», «CS» o «PA» del PP, Cs o PA en un municipio y año donde las candidaturas con esas siglas
# son todas de otra familia (ya corregida en mun/*.json) pasa a esa familia. Se compara con mun/*.json, así que vale también
# después de regenerar los alcaldes (alcaldes.py hace lo mismo).
MUNS = {}
def familias_de(y, ine, sig):
    M = MUNS.get(ine[:2]) or MUNS.setdefault(ine[:2], lee(f'{D}/mun/{ine[:2]}.json'))
    e = M['m'].get(ine, {}).get('e', {}).get(str(y))
    if not e or not isinstance(e[-1], list): return set()
    return {M['c'][ci][3] for ci, v, s_ in e[-1] if sigla(M['c'][ci][0]) == sigla(sig)}
def corregida(y, ine, lab, fam):
    if fam not in ('pp', 'cs', 'pa') or not candidata(lab, 'x', fam): return None
    fs = familias_de(y, ine, lab)
    return fs.pop() if len(fs) == 1 and fam not in fs else None
def reapunta(lista, i, fam_n):
    lab = [lista[i][0], fam_n]
    if lab not in lista: lista.append(lab)
    return lista.index(lab)
for f in sorted(glob.glob(f'{D}/mapa/ayto-*.json')):
    A = lee(f); y = os.path.basename(f)[5:9]; cambia = False
    for ine, w in A['m'].items():
        fn = corregida(y, ine, *A['c'][w[0]][:2])
        if fn: w[0] = reapunta(A['c'], w[0], fn); cambia = True; n += 1
    if cambia: guarda(f, A)
for f in sorted(glob.glob(f'{D}/alc/*.json')):
    X = lee(f); cambia = False
    for ine, filas in X['m'].items():
        for r in filas:
            fn = corregida(r[0], ine, *X['l'][r[2]])
            if fn: r[2] = reapunta(X['l'], r[2], fn); cambia = True; n += 1
    if cambia: guarda(f, X)
for f in sorted(glob.glob(f'{D}/mapa/alc-*.json')):
    A = lee(f); y = os.path.basename(f)[4:8]; cambia = False
    for ine, filas in A['m'].items():
        for r in filas:
            fn = corregida(y, ine, *A['l'][r[0]][:2])
            if fn: r[0] = reapunta(A['l'], r[0], fn); cambia = True; n += 1
    if cambia: guarda(f, A)
# totales nacionales de concejales y votos por familia
R = lee(f'{D}/resumen.json')
hecho = R.setdefault('correcciones', [])
if 'familias-ap-cs-pa' not in hecho:
    for (y, antes, despues), (s, v) in movidos.items():
        fam = R['municipales'][y]['familias']
        fam[antes][0] -= s; fam[antes][1] -= v
        fam.setdefault(despues, [0, 0]); fam[despues][0] += s; fam[despues][1] += v
    hecho.append('familias-ap-cs-pa')
    guarda(f'{D}/resumen.json', R)
for c in cambiadas: print('  ', c)
print('cambios:', n, '| concejales y votos que cambian de familia:', {f'{y} {a}→{b}': v for (y, a, b), v in sorted(movidos.items())})
