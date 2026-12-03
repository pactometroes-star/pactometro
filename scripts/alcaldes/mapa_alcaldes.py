"""Datos del mapa de ayuntamientos coloreado por el partido del alcalde: site/data/mapa/alc-AAAA.json por mandato.
{l: [[lista, familia]], m: {ine: [[lista, nombre, toma de posesión(, [sigla, familia])], …]}} con los alcaldes del mandato en orden;
el primero es el que salió elegido tras las elecciones. Si el registro solo dice «Coalición electoral» u «Otros» y en esas
elecciones una candidatura tuvo mayoría absoluta de concejales, se añade [sigla, familia] de esa candidatura (de su lista sale
el alcalde). Uso: python3 scripts/alcaldes/mapa_alcaldes.py"""
import json, glob, os, collections
D = '/home/claude/site/data'
web = {r[0] for r in json.load(open(f'{D}/municipios.json'))['municipios']}
GENERICAS = {'Coalición electoral', 'Otros'}
por = collections.defaultdict(lambda: {'l': [], 'i': {}, 'm': {}})
inferidos = collections.Counter()
for f in sorted(glob.glob(f'{D}/alc/*.json')):
    X = json.load(open(f))
    MUN = json.load(open(f"{D}/mun/{X['p']}.json"))
    for ine, fs in X['m'].items():
        if ine not in web: continue
        for r in fs:
            Y = por[r[0]]
            lab = tuple(X['l'][r[2]])
            if lab not in Y['i']: Y['i'][lab] = len(Y['l']); Y['l'].append(list(lab))
            fila = [Y['i'][lab], r[1], r[3]]
            if ine not in Y['m'] and lab[0] in GENERICAS:     # primer alcalde del mandato con etiqueta genérica
                m = MUN['m'].get(ine); rec = m and m['e'].get(str(r[0]))
                if rec and rec[0] == 'G' and rec[6]:
                    top = max(rec[6], key=lambda x: x[2])
                    if top[2] > rec[1] / 2 and sum(1 for x in rec[6] if x[2] == top[2]) == 1:
                        c = MUN['c'][top[0]]; fila.append([c[0], c[3]]); inferidos[r[0]] += 1
            Y['m'].setdefault(ine, []).append(fila)
for y, Y in sorted(por.items()):
    json.dump({'l': Y['l'], 'm': Y['m']}, open(f'{D}/mapa/alc-{y}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(y, len(Y['m']), 'municipios', os.path.getsize(f'{D}/mapa/alc-{y}.json') // 1024, 'KB', '| genéricas con lista de mayoría absoluta:', inferidos[y])
