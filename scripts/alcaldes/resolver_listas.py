"""Para los alcaldes que el registro del Ministerio anota solo como «Coalición electoral» u «Otros», busca su nombre en las
candidaturas oficiales de esas municipales (Ministerio del Interior, decodificadas por PucelaBits/listas-electorales) y
devuelve la lista con la que se presentó.
Uso: python3 resolver_listas.py <electoral_data.csv.gz> <salida.json>
Salida: {"ine|mandato|nombre": [sigla, familia, cómo (nombre | única | mayoría), orden en la lista]}"""
import csv, gzip, json, os, sys, glob, collections, unicodedata, re
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nombres import tokens_cmp, misma_persona

D = '/home/claude/site/data'
GENERICAS = {'Coalición electoral', 'Otros'}


def n(s):
    s = unicodedata.normalize('NFD', str(s).lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', ' ', s).strip()


def variantes(nombre):
    """«Alqueria de la Comtessa, l'» / «València/Valencia» / «Rúa, A»: todas las formas del nombre."""
    out = set()
    for parte in re.split(r'\s*/\s*', nombre):
        p = n(parte)
        out.add(p)
        m = re.match(r'^(.*?)\s+(el|la|los|las|l|lo|a|o|as|os|els|es|sa|ses)$', p)     # «rua a» -> «a rua»
        if m: out.add(m.group(2) + ' ' + m.group(1))
    return out


def main(csvgz, salida):
    M = json.load(open(f'{D}/municipios.json'))
    provs = {}
    for k, v in M['provincias'].items():
        for x in variantes(v): provs[x] = k
    provs.update({n('Alicante'): '03', n('Castellón'): '12', n('Valencia'): '46', n('Baleares'): '07', n('Balears (Illes)'): '07', n('Illes Balears'): '07',
                  n('Coruña (A)'): '15', n('A Coruña'): '15', n('La Coruña'): '15', n('Gerona'): '17', n('Lérida'): '25', n('Orense'): '32',
                  n('Vizcaya'): '48', n('Guipúzcoa'): '20', n('Álava'): '01', n('Rioja (La)'): '26', n('La Rioja'): '26', n('Palmas (Las)'): '35',
                  n('Las Palmas'): '35', n('Santa Cruz de Tenerife'): '38'})
    # nombres de municipio -> ine, con los de cada elección municipal de la web
    mun_ine = collections.defaultdict(dict)
    for f in glob.glob(f'{D}/mun/*.json'):
        X = json.load(open(f))
        for ine, m in X['m'].items():
            for x in variantes(m['n']): mun_ine[X['p']][x] = ine
    for r in M['municipios']:
        for x in variantes(r[1]): mun_ine[r[2]].setdefault(x, r[0])
    # candidatos de las municipales por (ine, año)
    cands = collections.defaultdict(list)
    sin = collections.Counter()
    with gzip.open(csvgz, 'rt', encoding='utf-8') as fh:
        for row in csv.DictReader(fh):
            if row['election_type'] != 'municipales': continue
            p = provs.get(n(row['province']))
            if not p: sin['provincia ' + row['province']] += 1; continue
            ine = next((mun_ine[p][x] for x in variantes(row['municipality']) if x in mun_ine[p]), None)
            if not ine: sin['municipio'] += 1; continue
            cands[(ine, row['year'])].append((row['full_name'], int(row['order'] or 0), row['acronym'], row['substitute'] == '1', row['name']))
    print('candidatos sin casar:', sin.most_common(8), file=sys.stderr)
    # alcaldes con etiqueta genérica
    out, stats = {}, collections.Counter()
    for f in sorted(glob.glob(f'{D}/alc/*.json')):
        X = json.load(open(f)); MUN = json.load(open(f"{D}/mun/{X['p']}.json"))
        for ine, fs in X['m'].items():
            for r in fs:
                lab = X['l'][r[2]][0]
                if lab not in GENERICAS or not r[1]: continue
                stats['genéricos'] += 1
                m = MUN['m'].get(ine); rec = m and m['e'].get(str(r[0]))
                filas = [(MUN['c'][ci][0], MUN['c'][ci][3], s, MUN['c'][ci][1]) for ci, v, s in rec[6]] if rec else []
                def casa(sigla, nombre):
                    """La candidatura de los resultados de la web que es esa lista (sigla igual o cortada, o nombre igual o cortado)."""
                    a, b = n(sigla), n(nombre)
                    for sg, f2, s2, nom in filas:
                        x, y = n(sg), n(nom)
                        if x == a or (min(len(x), len(a)) >= 4 and (x.startswith(a) or a.startswith(x))) or (b and (y == b or (min(len(y), len(b)) >= 8 and (y.startswith(b) or b.startswith(y))))):
                            return sg, f2
                    return None, None
                # 1) su nombre en las candidaturas oficiales (el «suplente» de esos ficheros no es fiable en 2007 y 2011)
                lista = cands.get((ine, str(r[0]))) or []
                t = tokens_cmp(r[1])
                hits = [c for c in lista if tokens_cmp(c[0]) == t] or [c for c in lista if misma_persona(c[0], r[1])]
                siglas = {c[2] for c in hits}
                if len(siglas) == 1:
                    h = min(hits, key=lambda c: c[1])
                    sg, fam = casa(h[2], h[4])
                    out[f'{ine}|{r[0]}|{r[1]}'] = [sg or h[2], fam, 'nombre', h[1]]
                    stats['por nombre'] += 1; continue
                # 2) una sola candidatura con concejales (en concejo abierto, la del alcalde electo), o 3) una con mayoría
                #    absoluta: de ella sale el alcalde (listas cerradas y abiertas)
                con = [x for x in filas if x[2] > 0]
                if rec and rec[0] in ('G', 'A', 'C') and con:
                    top = max(con, key=lambda x: x[2])
                    if len(con) == 1 or (top[2] > rec[1] / 2 and sum(1 for x in con if x[2] == top[2]) == 1):
                        out[f'{ine}|{r[0]}|{r[1]}'] = [top[0], top[1], 'única' if len(con) == 1 else 'mayoría', 0]
                        stats['única lista' if len(con) == 1 else 'mayoría absoluta'] += 1; continue
                stats['sin resolver' + (' (ambiguo)' if len(siglas) > 1 else '')] += 1
    json.dump(out, open(salida, 'w'), ensure_ascii=False)
    print(dict(stats), file=sys.stderr)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
