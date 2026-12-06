"""Corrige las listas con «CD» en las siglas que se clasificaron como PP sin ser Coalición Democrática (la de 1979):
Celanova Decide, Agrupació d'Independents (Altafulla), Plataforma per una Catalunya Solidària-CD, Plataforma Solidària-Ciutadans Demòcrates,
Centro Democrático (Alcubillas), Centro Democrático Andaluz y C. por el Desarrollo del Valle de la Mujer Muerta. Pasan a listas locales.
partidos.familia() ya no las manda al PP; este script arregla los datos ya generados sin regenerarlo todo:
mun/*.json, locales.json, mapa/ayto-*.json, mapa/alc-*.json, alc/*.json y los totales de resumen.json. Se puede ejecutar varias veces.
Uso: python3 scripts/corrige_cd.py"""
import json, glob, re, os, sys
sys.path.insert(0, '/home/claude/scripts')
from partidos import norm, color

D = '/home/claude/site/data'
tok = lambda s: re.search(r'(^|[^A-Z0-9])CD([^A-Z0-9]|$)', norm(s)) is not None
mal = lambda sig, nom, fam: fam == 'pp' and tok(sig) and nom.strip() and 'COALICION DEMOCRATICA' not in norm(nom)
lee = lambda f: json.load(open(f, encoding='utf-8'))
def guarda(f, X):
    json.dump(X, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

movidos = {}          # año -> [concejales, votos] que pasan del PP a locales
etiquetas = set()     # (año, siglas) de las listas corregidas, para los mapas
alc_2019 = set()      # municipios cuyo alcalde de 2019 es de una de estas listas
n = 0
for f in sorted(glob.glob(f'{D}/mun/*.json')):
    M = lee(f); cambia = False
    for i, c in enumerate(M['c']):
        if not mal(c[0], c[1], c[3]): continue
        c[3] = 'local'; c[2] = color('local', 'local:' + c[0]); cambia = True; n += 1
        for ine, m in M['m'].items():
            for y, e in m['e'].items():
                for ci, v, s in e[-1]:
                    if ci == i:
                        t = movidos.setdefault(y, [0, 0]); t[0] += s; t[1] += v
                        etiquetas.add((y, c[0]))
    if cambia: guarda(f, M)
L = lee(f'{D}/locales.json'); cambia = False
for obj in L.values():
    for x in obj.values():
        for e in x['e'].values():
            for r in e['r']:
                if mal(r[0], r[1], r[3]): r[3] = 'local'; r[2] = color('local', 'local:' + r[0]); cambia = True; n += 1
if cambia: guarda(f'{D}/locales.json', L)
# mapas de ayuntamientos: después de 1979 una etiqueta «CD…» del PP solo puede ser una de estas listas
for f in sorted(glob.glob(f'{D}/mapa/ayto-*.json')):
    A = lee(f); y = str(A.get('anio') or os.path.basename(f)[5:9]); cambia = False
    if y == '1979': continue   # en 1979 «CD» es Coalición Democrática (la de Alcubillas no ganó en ningún sitio)
    for l in A['c']:
        if l[1] == 'pp' and (y, l[0]) in etiquetas: l[1] = 'local'; cambia = True; n += 1
    if cambia: guarda(f, A)
# alcaldes: Celanova (2019, Antonio Puga, Celanova Decide). La etiqueta «CD» del PP la comparten los alcaldes de Coalición Democrática de 1979
CELANOVA = '32024'
for f in sorted(glob.glob(f'{D}/mapa/alc-*.json')):
    A = lee(f); y = os.path.basename(f)[4:8]
    if y == '1979': continue
    cambia = False
    for i, l in enumerate(A['l']):
        if l[1] == 'pp' and (y, l[0]) in etiquetas or (l == ['CD', 'pp'] and int(y) > 1979):
            A['l'][i] = [l[0], 'local']; cambia = True; n += 1
    if cambia: guarda(f, A)
f = f'{D}/alc/32.json'; X = lee(f)
if ['CD', 'local'] not in X['l']: X['l'].append(['CD', 'local'])
nuevo = X['l'].index(['CD', 'local'])
for r in X['m'].get(CELANOVA, []):
    if r[0] >= 2019 and X['l'][r[2]] == ['CD', 'pp']: r[2] = nuevo; n += 1
guarda(f, X)
# totales nacionales de concejales y votos por familia
R = lee(f'{D}/resumen.json')
hecho = R.setdefault('correcciones', [])
if 'cd' not in hecho:
    for y, (s, v) in movidos.items():
        fam = R['municipales'][y]['familias']
        fam['pp'][0] -= s; fam['pp'][1] -= v
        fam.setdefault('local', [0, 0]); fam['local'][0] += s; fam['local'][1] += v
    hecho.append('cd')
    guarda(f'{D}/resumen.json', R)
print('cambios:', n, '| concejales y votos que pasan del PP a listas locales:', movidos)
