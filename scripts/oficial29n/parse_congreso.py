"""Parsea el informe de resultados provisionales del Ministerio del Interior (29-N-2026): Congreso España, CCAA y provincias.
Uso: python3 parse_congreso.py oficial.txt salida.json"""
import sys, re, json

def num(s): return int(s.replace('.', '')) if s and s.strip() not in ('', '-') else 0
def pct(s): return float(s.replace('%', '').replace(',', '.').strip() or 0)
ROW = re.compile(r'^(\s*)(\S.*?)\s{2,}(\d+)\s+([\d.]+)\s+([\d,]+)\s*%')
CAB = re.compile(r'^\s*Candidaturas\s+Diputados/as')
PEND = []

def limpiar(paginas):
    out = []
    for t in paginas:
        L = t.split('\n')
        # cabecera de página: '2026', 'Resultados', 'provisionales' en las primeras líneas
        k = 0
        for j, l in enumerate(L[:8]):
            if l.strip() == 'provisionales': k = j + 1; break
        L = [l for l in L[k:] if not re.match(r'^\s*Resultados provisionales España\s+\d+\s*$', l)]
        out.append('\n'.join(L))
    return '\n'.join(out)

def tabla(txt):
    """Filas (2026, 2023) de la tabla de candidaturas de una sección; la tabla puede seguir en otra página con otra cabecera."""
    a, b, corte = [], [], None
    for l in txt.split('\n'):
        if CAB.match(l):
            corte = l.index('Candidaturas', l.index('Candidaturas') + 5); continue
        if corte is None or not l.strip() or l.strip() in ('2026', '2023') or re.match(r'^\s*2026\s+2023\s*$', l): continue
        if l.strip().startswith(('Participación', 'PARTICIPACIÓN')): break
        ini = len(l) - len(l.lstrip())
        if ini < corte - 6:
            m = ROW.match(l)
            if not m:
                izq = l[:corte - 2].strip(); der = l[corte - 2:]
                if izq and not re.search(r'\d', izq): PEND.append(izq)   # nombre partido en dos líneas
                elif izq: raise ValueError('fila no reconocida: ' + l)
            else:
                a.append([m.group(2).strip(), int(m.group(3)), num(m.group(4)), pct(m.group(5))]); der = l[m.end():]
        else: der = l
        if der.strip():
            m = ROW.match('  ' + der.strip())
            if m: b.append([m.group(2).strip(), int(m.group(3)), num(m.group(4)), pct(m.group(5))])
    return a, b

def participacion(txt):
    out = {}
    m = re.search(r'\n2026\s+([\d,]+) %.*?\s([\d.]+)\s+2026\s+([\d,]+) %.*?\s([\d.]+)\s*\n', txt)
    if m: out.update(part=pct(m.group(1)), votantes=num(m.group(2)), abstencion=num(m.group(4)))
    m = re.search(r'\n2023\s+([\d,]+) %\s+([\d.]+)\s+2023\s+([\d,]+) %\s+([\d.]+)', txt)
    if m: out.update(part23=pct(m.group(1)), votantes23=num(m.group(2)), abstencion23=num(m.group(4)))
    for k, lab in (('nulos', 'Votos nulos'), ('validos', 'Votos válidos'), ('candidaturas', 'Candidaturas'), ('blancos', 'En blanco')):
        m = re.search(r'\n\s*' + lab + r'\s+([\d,]+) %\s+([\d.]+)(?:\s+[-+]?[\d,]+ p\.p\.)?(?:\s+' + lab + r'\s+([\d,]+)\s*%?\s+([\d.]+))?', txt)
        if m:
            out[k] = num(m.group(2))
            if m.group(4): out[k + '23'] = num(m.group(4))
    return out

def seccion(tot, tit, txt):
    m = re.search(r'(\d+) DIPUTADO', txt); esc = int(m.group(1)) if m else None
    ult = re.search(r'Último/a diputado/a electo/a\s*\n\s*(.+?)\s*\nCandidatura más próxima\s*\n\s*(.+?)\s*\n\s*([\d.]+) votos restantes', txt)
    i = txt.find('\nParticipación')
    a, b = tabla(txt if i < 0 else txt[:i])
    return dict(titulo=tit, totalizado=pct(tot), escanos=esc, r=a, r23=b,
                ultimo=ult and dict(electo=ult.group(1).strip(), proxima=ult.group(2).strip(), restantes=num(ult.group(3))),
                participacion=participacion(txt[i:]) if i >= 0 else {})

def secciones(txt):
    pts = list(re.finditer(r'\n\s*([\d,]+) %\s*\n\s*(España(?: > [^\n]+?)?)\s+Totalizado', txt))
    return [seccion(m.group(1), m.group(2).strip(), txt[m.end(): pts[k + 1].start() if k + 1 < len(pts) else len(txt)]) for k, m in enumerate(pts)]

if __name__ == '__main__':
    T = open(sys.argv[1], encoding='utf-8').read().split('\f')
    S = secciones(limpiar(T[33:108]))
    out = {'espana': S[0], 'ccaa': [s for s in S[1:] if s['titulo'].count('>') == 1], 'provincias': [s for s in S[1:] if s['titulo'].count('>') == 2]}
    print('líneas de nombre sueltas (2026):', PEND)
    json.dump(out, open(sys.argv[2], 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    e = out['espana']
    print('España', e['titulo'], e['totalizado'], sum(r[1] for r in e['r']), sum(r[2] for r in e['r']), e['participacion'])
    print('CCAA', len(out['ccaa']), 'provincias', len(out['provincias']), 'escaños prov', sum(p['escanos'] for p in out['provincias']))
    for p in [e] + out['ccaa'] + out['provincias']:
        sv = sum(r[2] for r in p['r']); cand = p['participacion'].get('candidaturas'); se = sum(r[1] for r in p['r'])
        ok = cand == sv and (p['escanos'] is None or se == p['escanos'])
        if not ok: print('REVISAR', p['titulo'], p['escanos'], se, sv, cand, p['totalizado'])
