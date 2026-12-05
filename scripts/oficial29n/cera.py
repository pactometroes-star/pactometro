"""Escaños del Congreso que cambian con el voto de los residentes en el extranjero (CERA) antes de que llegue el escrutinio general oficial completo.
Aplica cada cambio de CAMBIOS a site/data/generales.json (congreso 2026), 29n.json y directo.json: pasa el escaño de una candidatura a otra en la
provincia, en el total de España y en su comunidad; cambia el diputado electo y escribe las notas que explican que los escaños ya incluyen ese voto
pero los votos todavía no. Se puede ejecutar varias veces: lo ya aplicado no se repite.
Orden: integrar.py (informe provisional) y después este script. Cuando llegue el escrutinio general oficial, integrarlo con integrar.py y vaciar CAMBIOS.
Uso: python3 scripts/oficial29n/cera.py"""
import json

DATA = '/home/claude/site/data'
FUENTE_DIRECTO = 'Ministerio del Interior: resultados provisionales (informe del 30-11-2026, 99,99 % escrutado)'
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

# prov: código INE; gana/pierde: siglas en la provincia; nac_*: siglas en el total de España y en la comunidad; entra/sale: diputados (BOE)
CAMBIOS = [
    {'prov': '15', 'ccaa': 'Galicia', 'fecha': '2026-12-04', 'gana': 'PSdeG-PSOE', 'pierde': 'BNG', 'nac_gana': 'PSOE', 'nac_pierde': 'BNG',
     'entra': 'Ana Alvite García', 'sale': 'Rosana Pérez Fernández'},
]

def dia(f):
    y, m, d = map(int, f.split('-'))
    return f'{d} de {MESES[m - 1]}'

def lista_y(xs): return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' y ' + xs[-1]

def mover(filas, i_sig, i_esc, gana, pierde):
    a = next(r for r in filas if r[i_sig] == gana); b = next(r for r in filas if r[i_sig] == pierde)
    if b[i_esc] < 1: raise ValueError(f'{pierde} no tiene escaños que perder')
    a[i_esc] += 1; b[i_esc] -= 1

G = json.load(open(f'{DATA}/generales.json', encoding='utf-8'))
A = json.load(open(f'{DATA}/29n.json', encoding='utf-8'))
D = json.load(open(f'{DATA}/directo.json', encoding='utf-8'))
C = G['congreso']['2026']
hechos = []
for c in CAMBIOS:
    p = c['prov']; pv = C['provincias'][p]; nombre = pv['n']
    if (pv.get('cera') or {}).get('fecha') == c['fecha']:
        hechos.append(c); continue
    u = pv.get('ultimo')
    margen = u[2] if u and u[0] == c['pierde'] and u[1] == c['gana'] else None
    info = {'fecha': c['fecha'], 'antes': c['pierde'], 'ahora': c['gana'], 'margen': margen, 'entra': c['entra'], 'sale': c['sale']}
    # generales.json: provincia y total de España
    mover(pv['r'], 0, 5, c['gana'], c['pierde'])
    pv['r'].sort(key=lambda r: (-r[5], -(r[4] or 0)))
    pv['ultimo'] = [c['gana'], c['pierde'], margen]; pv['cera'] = info
    mover(C['r'], 0, 5, c['nac_gana'], c['nac_pierde'])
    # 29n.json: España, comunidad, provincia y diputados electos
    mover(A['espana']['r'], 0, 4, c['nac_gana'], c['nac_pierde'])
    cc = next(x for x in A['ccaa'] if x['n'] == c['ccaa'])
    mover(cc['r'], 0, 3, c['nac_gana'], c['nac_pierde'])
    ap = A['provincias'][p]; ap['ultimo'] = [c['gana'], c['pierde'], margen]; ap['cera'] = info
    el = A.get('electos', {}).get(p)
    if el:
        a = next(r for r in el if r[0] == c['gana']); b = next(r for r in el if r[0] == c['pierde'])
        if c['sale'] not in b[2]: raise ValueError(f"{c['sale']} no está entre los electos de {c['pierde']} en {nombre}")
        a[2].append(c['entra']); b[2].remove(c['sale'])
        A['electos'][p] = sorted([r for r in el if r[2]], key=lambda r: -len(r[2]))
        frase = f" En {nombre}, con el voto CERA, el último escaño es para {c['entra']} ({c['gana']}) y no para {c['sale']} ({c['pierde']})."
        if frase not in A.get('electos_nota', ''): A['electos_nota'] = A.get('electos_nota', '') + frase
    # directo.json: el resultado del simulador, del widget y de la página de resultados
    mover(D['partidos'], 'sig', 'esc', c['nac_gana'], c['nac_pierde'])
    hechos.append(c)
    print(f"{nombre}: un escaño de {c['pierde']} pasa a {c['gana']} ({c['sale']} sale, {c['entra']} entra)")

if hechos:
    C['r'].sort(key=lambda r: (-r[5], -(r[4] or 0)))
    A['espana']['r'].sort(key=lambda r: (-r[4], -r[3]))
    D['partidos'].sort(key=lambda x: (-x['esc'], -(x['votos'] or 0)))
    nom = lambda c: C['provincias'][c['prov']]['n']
    paso = lambda c: f"el último escaño pasó del {c['pierde']} al {c['gana']}"   # siglas con artículo masculino (el BNG, el PSOE…)
    if len(hechos) == 1:
        c = hechos[0]
        nota = (f"En {nom(c)} ya se ha contado el voto de los residentes en el extranjero (CERA): el {dia(c['fecha'])}, {paso(c)}, "
                'a falta de la proclamación oficial de los electos. Los escaños de esta página ya lo reflejan; los votos, todavía no.')
        resumen = f"En {nom(c)} ese voto ya se ha contado y {paso(c).replace('pasó', 'pasa')}"
    else:
        nota = ('Ya se ha contado el voto de los residentes en el extranjero (CERA) en ' + lista_y([nom(c) for c in hechos]) + ': '
                + '; '.join(f"en {nom(c)}, {paso(c)} (el {dia(c['fecha'])})" for c in hechos)
                + '. Falta la proclamación oficial de los electos. Los escaños de esta página ya lo reflejan; los votos, todavía no.')
        resumen = 'Ese voto ya se ha contado en ' + lista_y([f"{nom(c)} ({paso(c).replace('pasó', 'pasa')})" for c in hechos])
    A['nota_cera'] = nota; D['nota_cera'] = nota
    D['fuente'] = FUENTE_DIRECTO + '; escaños de ' + lista_y([nom(c) for c in hechos]) + ' con el voto CERA ya contado'   # pie de la página de resultados y del widget
    A['cera'] = {c['prov']: C['provincias'][c['prov']]['cera'] for c in hechos}
    C['nota'] = ('Resultados provisionales del Ministerio del Interior (99,99 % escrutado), sin el voto de los residentes en el extranjero (CERA), que se suma en el escrutinio general. '
                 + resumen + ': los escaños ya lo reflejan; los votos, todavía no.')
    for x in (C['r'], A['espana']['r']):
        assert sum(r[5] if x is C['r'] else r[4] for r in x) == 350
    assert sum(x['esc'] for x in D['partidos']) == 350
    assert sum(r[3] for r in next(x for x in A['ccaa'] if x['n'] == hechos[0]['ccaa'])['r']) == next(x for x in A['ccaa'] if x['n'] == hechos[0]['ccaa'])['escanos']

json.dump(G, open(f'{DATA}/generales.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(A, open(f'{DATA}/29n.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
fin = '\n' if open(f'{DATA}/directo.json', encoding='utf-8').read().endswith('\n') else ''
open(f'{DATA}/directo.json', 'w', encoding='utf-8').write(json.dumps(D, ensure_ascii=False, indent=1) + fin)
print('cambios aplicados:', len(hechos))
