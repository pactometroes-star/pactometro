"""Integra el informe oficial del 29-N en los datos de pactómetro.es.
Entradas: congreso.json, senado.json, municipios.json (salidas de los parse_*.py). Escribe:
  site/data/generales.json  -> congreso['2026'] y senado['2026']
  site/data/29n.json        -> análisis para la página de resultados (CCAA, provincias, último escaño, Senado, participación)
  site/data/mun29n/XX.json  -> resultados del Congreso por municipio (y distritos de las grandes ciudades)
Uso: python3 integrar.py <carpeta con los json parseados>"""
import sys, os, json, re, collections
sys.path.insert(0, '/home/claude/scripts/oficial29n')
from partidos import fila, clave, norm, INFO
from casar_municipios import casar

D0 = sys.argv[1]
DATA = '/home/claude/site/data'
CG = json.load(open(f'{D0}/congreso.json', encoding='utf-8'))
SE = json.load(open(f'{D0}/senado.json', encoding='utf-8'))
MU = json.load(open(f'{D0}/municipios.json', encoding='utf-8'))
G = json.load(open(f'{DATA}/generales.json', encoding='utf-8'))
CAND = json.load(open(f'{DATA}/candidaturas.json', encoding='utf-8'))['provincias']
MW = json.load(open(f'{DATA}/municipios.json', encoding='utf-8'))
E23 = G['congreso']['2023']

def filas_prov(code, r):
    listas = CAND.get(code, {}).get('listas', [])
    out = []; usadas = set()
    for sig, esc, votos, pct in r:
        f, k = fila(sig, votos, esc, listas)
        out.append(f); usadas.add(k)
    return out

# ---------------------------------------------------------------- Congreso 2026
E = CG['espana']; P = E['participacion']
nac = []
for sig, esc, votos, pct in E['r']:
    if esc == 0 and pct < 0.1: continue
    f, k = fila(sig, votos, esc); nac.append(f)
prov = {}
for p in CG['provincias']:
    c = p['code']; pp = p['participacion']
    rows = filas_prov(c, p['r'])
    sig_de = {r[0]: f[0] for r, f in zip(p['r'], rows)}
    u = p['ultimo']
    prov[c] = {'n': E23['provincias'][c]['n'], 'escanos': p['escanos'], 'r': rows,
               'censo': pp['votantes'] + pp['abstencion'], 'votantes': pp['votantes'], 'nulos': pp.get('nulos'), 'blancos': pp.get('blancos'),
               'ultimo': [sig_de.get(u['electo'], u['electo']), sig_de.get(u['proxima'], u['proxima']), u['restantes']] if u else None}
G['congreso']['2026'] = {'ym': '202611', 'fecha': '2026-11-29', 'leg': 'XVI', 'fuente': 'provisional',
                         'nota': 'Resultados provisionales del Ministerio del Interior (99,99 % escrutado), sin el voto de los residentes en el extranjero (CERA), que se suma en el escrutinio general.',
                         'censo': P['votantes'] + P['abstencion'], 'votantes': P['votantes'], 'blancos': P['blancos'], 'nulos': P['nulos'], 'escanos': 350,
                         'r': nac, 'provincias': prov}

# ---------------------------------------------------------------- Senado 2026
SEN = {'PP': ('PP', 'Partido Popular', '#1d84ce', 'pp'),
       'SDP': ('SDP', 'Senado de Progreso: PSOE, IU, Movimiento Sumar, Más Madrid, Compromís, CHA y Batzarre', '#e1001a', 'psoe'),
       'PSOE': ('PSOE', 'Partido Socialista Obrero Español', '#c4001a', 'psoe'),
       'ERC-EH BILDU': ('ERC-EH Bildu', 'Esquerra Republicana y EH Bildu', '#ffb000', 'erc'),
       'UPN-PP': ('UPN-PP', 'Unión del Pueblo Navarro en coalición con el Partido Popular', '#11246b', 'upn'),
       'PSIB': ('PSIB-PSOE-Més-Sumar-EUIB', 'PSIB-PSOE, Més per Mallorca, Sumar y EUIB', '#d63a4a', 'psoe'),
       'A.H.I.': ('AHI', 'Agrupación Herreña Independiente', '#8e7cc3', 'ahi'),
       'PSOE-GXF': ('PSOE-GxF-Sumar', 'PSOE, Gent per Formentera y Movimiento Sumar', '#d63a4a', 'psoe'),
       'ASG': ('ASG', 'Agrupación Socialista Gomera', '#e94e1b', 'asg')}
def sen_key(s):
    u = s.upper()
    if u.startswith('SDP'): return 'SDP'
    if u.startswith('PSIB'): return 'PSIB'
    if u.startswith('PSOE-GXF'): return 'PSOE-GXF'
    return s if s in SEN else None
sr = []
for s, n in SE['espana']['partidos']:
    k = sen_key(s); i = SEN.get(k, (s, '', '#7a7f9a', 'local'))
    sr.append([i[0], i[1], i[2], i[3], None, n])
G['senado']['2026'] = {'fecha': '2026-11-29', 'leg': 'XVI', 'electos': SE['espana']['escanos'], 'fuente': 'provisional', 'r': sr}

json.dump(G, open(f'{DATA}/generales.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

# ---------------------------------------------------------------- 29n.json (análisis)
MENORES = {'de', 'del', 'la', 'las', 'los', 'y', 'i', 'da', 'das', 'do', 'dos', 'e', 'el'}
def nombre_propio(s):
    out = []
    for j, w in enumerate(s.lower().split()):
        if j and w in MENORES: out.append(w); continue
        out.append('-'.join("'".join(x[:1].upper() + x[1:] for x in parte.split("'")) for parte in w.split('-')))
    return ' '.join(out)
def pct2(v, t): return round(100 * v / t, 2) if t else 0
f23 = {}
for r in E23['r']: f23.setdefault(r[3], [0, 0]); f23[r[3]][0] += r[4] or 0; f23[r[3]][1] += r[5]
ccaa = []
for c in CG['ccaa']:
    cp = c['participacion']
    rows = []
    for sig, esc, votos, pct in c['r']:
        f, k = fila(sig, votos, esc)
        if esc or pct >= 1: rows.append([f[0], f[2], votos, esc, pct])
    ccaa.append({'n': c['titulo'].split('>')[-1].strip(), 'escanos': c['escanos'], 'part': cp.get('part'), 'part23': cp.get('part23'), 'r': rows})
provs = {}
for p in CG['provincias']:
    c = p['code']; pp = p['participacion']; pv = prov[c]
    provs[c] = {'n': pv['n'], 'escanos': p['escanos'], 'part': pp.get('part'), 'part23': pp.get('part23'), 'ultimo': pv['ultimo'],
                'esc23': E23['provincias'][c]['escanos'], 'gana': pv['r'][0][0]}
# Senado por circunscripción: electos
circ = []
for c in SE['circ']:
    n = c['escanos']; top = sorted(c['candidatos'], key=lambda x: -x[2])
    el = set(id(x) for x in top[:n])
    circ.append({'n': c['titulo'].split('>')[-1].strip(), 'ccaa': c['titulo'].split('>')[1].strip(), 'escanos': n,
                 'candidatos': [[nombre_propio(x[0]), x[1], x[2], x[3], id(x) in el] for x in c['candidatos']]})
A = {'fuente': 'Ministerio del Interior. Informe de resultados provisionales del Congreso y del Senado (30-11-2026, 04:23).',
     'totalizado': E['totalizado'],
     'espana': {'censo': P['votantes'] + P['abstencion'], 'votantes': P['votantes'], 'abstencion': P['abstencion'], 'part': P['part'], 'part23': P['part23'],
                'votantes23': P['votantes23'], 'nulos': P['nulos'], 'nulos23': P['nulos23'], 'blancos': P['blancos'], 'blancos23': P['blancos23'],
                'validos': P['validos'], 'validos23': P['validos23'], 'candidaturas': P['candidaturas'],
                'r': [[fila(s, v, e)[0][0], fila(s, v, e)[0][2], fila(s, v, e)[0][3], v, e, pc] for s, e, v, pc in E['r'] if e or pc >= 0.1],
                'r23': [[r[0], r[4], r[5]] for r in E23['r']]},
     'ccaa': ccaa, 'provincias': provs,
     'senado': {'electos': SE['espana']['escanos'], 'totalizado': SE['espana']['totalizado'], 'r': sr, 'circ': circ}}
# diputados electos: los primeros de cada lista (electos_congreso.json, sacado del BOE); solo provincias completas
FE = '/home/claude/scripts/oficial29n/electos_congreso.json'
# erratas evidentes de la proclamación (BOE-A-2026-23103): se usa la grafía de las candidaturas presentadas (BOE-A-2026-22607)
ERRATAS = {'Juán Cruz Cigudosa García': 'Juan Cruz Cigudosa García',
           'María Isabel Urrutía de los Mozos': 'María Isabel Urrutia de los Mozos'}
if os.path.exists(FE):
    EL = json.load(open(FE, encoding='utf-8'))
    el, faltan, tipos = {}, [], set()
    for c, v in (EL.get('provincias') or {}).items():
        filas, ok = [], True
        for l in v.get('listas', []):
            ns = l.get('electos')
            if not ns or len(ns) != l.get('escanos') or any(not (n or '').strip() for n in ns): ok = False; faltan.append(f"{c} {l.get('sigla_informe')}"); continue
            f, k = fila(l['sigla_informe'], 0, l['escanos'], CAND.get(c, {}).get('listas', []))
            ns = [ERRATAS.get(' '.join(n.split()), n) for n in ns]
            filas.append([f[0], f[2], [nombre_propio(n) if n.strip().upper() == n.strip() else ' '.join(n.split()) for n in ns]])
        if ok and filas and sum(len(x[2]) for x in filas) == prov[c]['escanos']:
            el[c] = sorted(filas, key=lambda x: -len(x[2])); tipos.add(v.get('tipo'))
        elif ok: faltan.append(f'{c} (no suman sus {prov[c]["escanos"]} escaños)')
    if el:
        A['electos'] = el
        A['electos_nota'] = ('Según la proclamación oficial de electos.' if tipos == {'electos'} else
                             'Nombres según las candidaturas proclamadas publicadas en el BOE el 3 de noviembre de 2026 (con su corrección del 7 de noviembre); la proclamación oficial de los electos la hacen las juntas electorales tras el escrutinio general.'
                             if tipos <= {'proclamadas', 'electos'} else
                             'Según las candidaturas publicadas en el BOE; la proclamación oficial de los electos la hacen las juntas electorales tras el escrutinio general.')
    print('diputados electos:', sum(len(x[2]) for v in el.values() for x in v), 'en', len(el), 'provincias; pendientes:', faltan[:20])
json.dump(A, open(f'{DATA}/29n.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

# ---------------------------------------------------------------- municipios
code_de = {p['titulo'].split('>')[-1].strip(): p['code'] for p in CG['provincias']}
web = collections.defaultdict(list)
for r in MW['municipios']: web[r[2]].append((r[0], r[1]))
porp = collections.defaultdict(list)
for m in MU: porp[m['prov']].append(m)
os.makedirs(f'{DATA}/mun29n', exist_ok=True)
FIJOS = ('Participación', 'Abstención', 'Votos nulos', 'En blanco')
total = 0; dif = []
ciudad_ine = {}
for pv, ms in porp.items():
    c = code_de[pv]
    pprov = next(p for p in CG['provincias'] if p['code'] == c)
    canon = {norm(r[0]): r[0] for r in pprov['r']}
    rows = filas_prov(c, pprov['r']); cat = [[f[0], f[1], f[2], f[3]] for f in rows]
    pos = {r[0]: i for i, r in enumerate(pprov['r'])}
    normales = [m for m in ms if not m['n'].startswith('Distritos de')]
    res, sin, _ = casar([m['n'] for m in normales], web[c])
    out = {'p': c, 'n': pv, 'c': cat, 'm': {}, 'd': {}}
    agg = collections.Counter()
    def vec(m):
        v = [0] * len(cat)
        for lab, val in m['v'].items():
            if lab in FIJOS: continue
            s = canon.get(norm(lab))
            if s is None: raise ValueError(f'etiqueta desconocida {pv} {lab}')
            v[pos[s]] = val
        g = m['v']
        return [g.get('Participación', 0), g.get('Abstención', 0), g.get('Votos nulos', 0), g.get('En blanco', 0), v]
    for m in normales:
        if 'Participación' not in m['v']: continue
        x = vec(m)
        for i, val in enumerate(x[4]): agg[i] += val
        ine = res.get(m['n'])
        out['m'][ine or ('?' + m['n'])] = x
        total += 1
    for i, r in enumerate(pprov['r']):
        if agg[i] != r[2]: dif.append((pv, r[0], r[2], agg[i]))
    for m in ms:
        if not m['n'].startswith('Distritos de'): continue
        resto = m['n'][len('Distritos de '):]
        toks = resto.split(' '); k = 0
        while k < len(toks) and toks[k] == toks[k].upper() and any(ch.isalpha() for ch in toks[k]): k += 1
        ciudad, dist = ' '.join(toks[:k]), ' '.join(toks[k:])
        ine = res.get(ciudad) or next((v for n2, v in res.items() if norm(n2) == norm(ciudad)), None)
        out['d'].setdefault(ine or ciudad, {})[dist] = vec(m)
    json.dump(out, open(f'{DATA}/mun29n/{c}.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('municipios', total, 'diferencias con los totales provinciales:', dif[:10])
print('Congreso 2026:', sum(r[5] for r in nac), 'escaños;', len(prov), 'provincias. Senado:', sum(r[5] for r in sr))
