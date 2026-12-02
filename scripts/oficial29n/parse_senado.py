"""Senado del informe oficial del 29-N: España, CCAA y circunscripciones con candidatos y electos.
Uso: python3 parse_senado.py oficial.txt salida.json"""
import sys, re, json
sys.path.insert(0, '/home/claude/scripts/oficial29n')
from parse_congreso import limpiar, num, pct

def seccion(tot, tit, txt):
    m = re.search(r'(\d+) SENADOR', txt); esc = int(m.group(1)) if m else None
    partes = []
    i = txt.find('Senadores/as'); j = txt.find('Candidatos/as')
    if i >= 0:
        bloque = txt[i + len('Senadores/as'): j if j > i else txt.find('Participación', i) if txt.find('Participación', i) > 0 else len(txt)]
        for l in bloque.split('\n'):
            m = re.match(r'^\s*(\S.*?)\s{2,}(\d+)\s*$', l)
            if m: partes.append([m.group(1).strip(), int(m.group(2))])
    cands = []
    if j >= 0:
        L = [l for l in txt[j:].split('\n')]
        k = 0; nombre = None; voto = None
        while k < len(L):
            l = L[k].strip(); k += 1
            if not l or l.startswith(('Candidatos/as', 'Participación', 'PARTICIPACIÓN')) or l in ('2026', '2023'):
                if l.startswith(('Participación', 'PARTICIPACIÓN')): break
                continue
            m = re.match(r'^([\d.]+)\s+([\d,]+)\s*%$', l)
            if m: voto = (num(m.group(1)), pct(m.group(2))); continue
            if nombre is None: nombre = l
            elif voto is not None:
                cands.append([nombre, l, voto[0], voto[1]]); nombre = None; voto = None
            else: nombre = nombre + ' ' + l   # nombre largo en dos líneas
    ip = txt.find('Participación')
    part = {}
    if ip >= 0:
        t = txt[ip:]
        m = re.search(r'\n2026\s+([\d,]+) %.*?\s([\d.]+)\s+2026\s+([\d,]+) %.*?\s([\d.]+)\s*\n', t)
        if m: part = dict(part=pct(m.group(1)), votantes=num(m.group(2)), abstencion=num(m.group(4)))
    return dict(titulo=tit, totalizado=pct(tot), escanos=esc, partidos=partes, candidatos=cands, participacion=part)

if __name__ == '__main__':
    T = open(sys.argv[1], encoding='utf-8').read().split('\f')
    txt = limpiar(T[787:893])
    pts = list(re.finditer(r'\n\s*([\d,]+) %\s*\n\s*(España(?: > [^\n]+?)?)\s+Totalizado', '\n' + txt))
    txt = '\n' + txt
    S = [seccion(m.group(1), m.group(2).strip(), txt[m.end(): pts[k + 1].start() if k + 1 < len(pts) else len(txt)]) for k, m in enumerate(pts)]
    out = {'espana': S[0], 'ccaa': [s for s in S[1:] if s['titulo'].count('>') == 1], 'circ': [s for s in S[1:] if s['titulo'].count('>') >= 2]}
    json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    e = out['espana']; print('España', e['escanos'], sum(p[1] for p in e['partidos']), e['partidos'])
    print('CCAA', len(out['ccaa']), 'circunscripciones', len(out['circ']), 'escaños', sum(c['escanos'] or 0 for c in out['circ']))
    for c in out['circ']:
        n = c['escanos']; top = sorted(c['candidatos'], key=lambda x: -x[2])[:n]
        from collections import Counter
        cnt = Counter(x[1] for x in top); dec = Counter({p: s for p, s in c['partidos']})
        if cnt != dec or not c['candidatos']: print('REVISAR', c['titulo'], n, dict(cnt), dict(dec), len(c['candidatos']))
