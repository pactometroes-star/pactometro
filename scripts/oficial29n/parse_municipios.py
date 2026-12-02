"""Resultados del Congreso por municipio del informe oficial del 29-N (páginas 109-786).
Uso: python3 parse_municipios.py oficial.txt salida.json"""
import sys, re, json
PAIR = re.compile(r'([\d.]+|—)\s+(\d+(?:,\d+)?|—)\s?%')
def num(s): return None if s == '—' else int(s.replace('.', ''))

def columnas(row):
    """Posiciones (inicio, fin) de cada par valor-porcentaje de una fila de datos."""
    return [(m.start(), m.end()) for m in PAIR.finditer(row)]

def parse(T, p0=108, p1=786):
    out = {}   # (provincia, nombre) -> dict
    orden = []
    for i in range(p0, p1):
        L = T[i].split('\n')
        tit = next((l.strip() for l in L if 'Municipios de' in l), None)
        if not tit: continue
        prov = re.split(r'\s{2,}', tit.split('Municipios de', 1)[1].strip())[0].strip()
        ccaa = tit.split('>')[1].strip()
        j0 = next(k for k, l in enumerate(L) if 'Municipios de' in l) + 1
        bloque_cab, filas = [], []
        pend = ''
        def cerrar():
            if not filas: return
            cols = None
            for f, _ in filas:
                c = columnas(f)
                if cols is None or len(c) > len(cols): cols = c
            centros = [(a + b) / 2 for a, b in cols]
            nombres = [[] for _ in centros]
            for cl in bloque_cab:
                for m in re.finditer(r'\S+(?: \S+)*', cl):
                    frags = [(m.start(), m.group(0))]
                    dentro = [q for q in range(len(centros)) if m.start() <= centros[q] <= m.end()]
                    if len(dentro) >= 2:   # dos nombres separados por un solo espacio
                        frags = []; ini = m.start(); txt = m.group(0)
                        for q in range(len(dentro) - 1):
                            corte = (centros[dentro[q]] + centros[dentro[q + 1]]) / 2
                            esp = [ini + j for j, ch in enumerate(txt) if ch == ' ']
                            e = min(esp, key=lambda x: abs(x - corte))
                            frags.append((ini, txt[:e - ini])); txt = txt[e - ini + 1:]; ini = e + 1
                        frags.append((ini, txt))
                    for st, fr in frags:
                        cx = st + len(fr) / 2
                        k = min(range(len(centros)), key=lambda q: abs(centros[q] - cx))
                        nombres[k].append(fr)
            nombres = [' '.join(n) for n in nombres]
            for f, pre in filas:
                ms = list(PAIR.finditer(f))
                lab = ((pre + ' ') if pre else '') + f[:ms[0].start()].strip()
                for m in ms:
                    cx = (m.start() + m.end()) / 2
                    k = min(range(len(centros)), key=lambda q: abs(centros[q] - cx))
                    key = (prov, nombres[k])
                    if key not in out: out[key] = {'prov': prov, 'ccaa': ccaa, 'n': nombres[k], 'v': {}}; orden.append(key)
                    d = out[key]
                    val = num(m.group(1))
                    if val is None: continue
                    if lab in d['v'] and d['v'][lab] != val: raise ValueError(f'valor duplicado {key} {lab} {d["v"][lab]} vs {val} pag {i+1} cab {bloque_cab} nombres {nombres}')
                    d['v'][lab] = val
                    if lab == 'Participación' and m.group(2) != '—': d['part'] = float(m.group(2).replace(',', '.'))
        for l in L[j0:]:
            s = l.strip()
            if not s or s.startswith(('Totalizado', 'Resultados provisionales')): continue
            if PAIR.search(l):
                filas.append((l, pend)); pend = ''
            elif len(l) - len(l.lstrip()) < 3:
                pend = (pend + ' ' + s).strip()   # etiqueta de candidatura partida en dos líneas
            else:
                if filas: cerrar(); bloque_cab, filas = [], []
                bloque_cab.append(l)
        cerrar()
    return [out[k] for k in orden]

if __name__ == '__main__':
    T = open(sys.argv[1], encoding='utf-8').read().split('\f')
    M = parse(T)
    json.dump(M, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False)
    from collections import Counter
    c = Counter(m['prov'] for m in M)
    print(len(M), 'municipios en', len(c), 'provincias')
    raros = [m['n'] for m in M if 'Participación' not in m['v'] or len(m['n']) < 2]
    print('sin participación o nombre raro:', raros[:20], len(raros))
