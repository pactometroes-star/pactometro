"""Alcaldes de cada municipio por mandato (1979-2023), a partir de los Excel del Ministerio de Política Territorial.

Uso: python3 alcaldes.py <casados.json> <salida_dir>
  casados.json: salida de leer_excel.py + casar.py (una fila por alcalde con su código INE de la web).
Escribe <salida_dir>/PP.json por provincia: {"p", "l": [[etiqueta, familia]], "m": {ine: [[mandato, nombre, lista, posesión, baja, más_votada]]}}
  más_votada: 1 si la lista del alcalde fue la más votada en las elecciones de ese mandato, 0 si no, null si no se puede saber.
"""
import json, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from nombres import limpiar, ordenar, candidatos_giro, propio, clave, corpus, mejor_forma, diccionario_tildes, poner_tildes, frecuencias_nombre, orden_sin_coma, rotar, fijar_frecuencias, unificar, tokens_cmp

DATA = '/home/claude/site/data'
LOCAL = 'local'
# etiqueta del Ministerio -> (como se muestra, familia de la web)
LISTAS = {
    'PSOE': ('PSOE', 'psoe'), 'PP': ('PP', 'pp'), 'AP': ('AP', 'pp'), 'AP/PDP/UL': ('AP-PDP-UL', 'pp'), 'CD': ('CD', 'pp'), 'PDP': ('PDP', 'pp'),
    'UCD': ('UCD', 'ucd'), 'UC-CDS': ('UC-CDS', 'cds'), 'CDS': ('CDS', 'cds'), 'IU': ('IU', 'iu'), 'PCE': ('PCE', 'iu'), 'PSUC': ('PSUC', 'iu'),
    'EUPV-VERDS': ('EUPV', 'iu'), 'CIU': ('CiU', 'ciu'), 'Ciu': ('CiU', 'ciu'), 'JUNTS': ('Junts', 'junts'), 'ERC': ('ERC', 'erc'),
    'PNV': ('EAJ-PNV', 'pnv'), 'EAJ-PNV': ('EAJ-PNV', 'pnv'), 'EAJ-PNV/EA': ('PNV-EA', 'pnv'), 'EA': ('EA', 'ea'), 'EE': ('EE', 'ee'),
    'HB': ('HB', 'bildu'), 'EH': ('EH', 'bildu'), 'ANV': ('ANV', 'bildu'), 'BILDU': ('EH Bildu', 'bildu'), 'BILDU-EA': ('Bildu', 'bildu'),
    'PAR': ('PAR', 'par'), 'CHA': ('CHA', 'cha'), 'UPN': ('UPN', 'upn'), 'NABAI': ('Nafarroa Bai', 'gbai'), 'PA': ('PA', 'pa'), 'PA.': ('PA', 'pa'),
    'PRC': ('PRC', 'prc'), 'BNG': ('BNG', 'bng'), 'CC': ('CC', 'cc'), 'CC/ATI': ('CC', 'cc'), 'CCa-PNC': ('CCa-PNC', 'cc'), 'ATI': ('ATI', 'cc'),
    'UPL': ('UPL', 'upl'), 'BLOC': ('Bloc', 'compromis'), 'COMPROMÍS': ('Compromís', 'compromis'), 'PSM': ('PSM', 'mes'),
    'FAC': ('FAC', 'foro'), 'FORO': ('Foro', 'foro'), 'C´s': ('Cs', 'cs'), "C's": ('Cs', 'cs'), 'CS': ('Cs', 'cs'), 'UPyD': ('UPyD', 'upyd'),
    'VOX': ('Vox', 'vox'), 'PODEMOS': ('Podemos', 'podemos'),
    'IND': ('Independiente', LOCAL), 'IND.': ('Independiente', LOCAL), 'OTROS': ('Otros', LOCAL), 'N.ADS.': ('No adscrito', LOCAL),
    'C. ELECTORAL': ('Coalición electoral', LOCAL), 'C.ELECTORAL': ('Coalición electoral', LOCAL),
    'C.GEST.': ('Comisión gestora', LOCAL), 'C.GEST': ('Comisión gestora', LOCAL), 'C. Gest': ('Comisión gestora', LOCAL), 'C. GEST': ('Comisión gestora', LOCAL),
    'NO CONSTA': ('No consta', LOCAL), 'P.RIOJANO': ('Partido Riojano', LOCAL), 'P.P.SO.': ('PPSO', LOCAL), 'PREX/CE': ('PREX-CE', LOCAL),
    'AxSI': ('AxSí', LOCAL), 'AHORA': ('Ahora', LOCAL), 'AHORA DECIDE': ('Ahora Decide', LOCAL), 'GANEMOS': ('Ganemos', LOCAL),
    'GUANYEM': ('Guanyem', LOCAL), 'CONTIGO': ('Contigo', LOCAL), 'COMPROMISO CON ARAGÓN': ('Compromiso con Aragón', LOCAL), 'EL PI': ('El Pi', LOCAL),
}
# Municipios que ya no existen y que no tienen resultados en la web: se muestran en la página del municipio del que hoy forman parte,
# con su fecha de extinción. Fuentes: «Variaciones de los municipios de España desde 1842» (Ministerio de Administraciones Públicas, 2008)
# y los reales decretos citados (BOE).
EXTINGUIDOS = {
    '09081': ('Castil de Lences', '09272', '1979-07-27', 'se incorporó a Poza de la Sal (BOE del 27-7-1979)'),
    '09187': ('Junta de Río de Losa', '09908', '1981-03-09', 'se fusionó con otros municipios en el nuevo de Valle de Losa (9-3-1981)'),
    '09188': ('Junta de San Martín de Losa', '09908', '1981-03-09', 'se fusionó con otros municipios en el nuevo de Valle de Losa (9-3-1981)'),
    '40137': ('El Muyo', '40170', '1979-07-27', 'se incorporó a Riaza (Real Decreto 1822/1979, de 8 de junio; BOE del 27-7-1979)'),
    '40147': ('El Negredo', '40170', '1979-07-27', 'se incorporó a Riaza (Real Decreto 1822/1979, de 8 de junio; BOE del 27-7-1979)'),
    '42138': ('Peñalcázar', '42148', '1980-02-07', 'se incorporó a Quiñonería (Real Decreto 3090/1979, de 17 de diciembre; BOE del 7-2-1980)'),
    '19315': ('Villacadima', '19065', '1980-11-27', 'se incorporó a Cantalojas (Real Decreto 2562/1980, de 31 de julio; BOE del 27-11-1980)'),
}
SIN_PARTIDO = {'Otros', 'No adscrito', 'Coalición electoral', 'Comisión gestora', 'No consta'}   # no dicen qué lista era


def etiqueta(l):
    l = ' '.join(l.split())
    return LISTAS.get(l, (l, LOCAL))


def mas_votada(lab, fam, rec, cands, sigla=None):
    """rec: registro de la elección municipal de ese año en mun/PP.json; cands: lista 'c' de la provincia;
    sigla: la candidatura exacta del alcalde, si se conoce (listas resueltas por nombre)."""
    if not rec or (lab in SIN_PARTIDO and not sigla) or rec[0] != 'G' or not rec[6]: return None
    filas = [r for r in rec[6] if r[2] or r[1]]
    if not filas: return None
    top = max(filas, key=lambda r: ((r[1] or 0), r[2]))
    if sum(1 for r in filas if (r[1] or 0, r[2]) == ((top[1] or 0), top[2])) > 1: return None   # empate
    if sigla: return 1 if cands[top[0]][0] == sigla else 0
    ftop = cands[top[0]][3]
    if fam != LOCAL: return 1 if ftop == fam else 0
    if lab == 'Independiente' and ftop != LOCAL: return 0
    return None


def main(casados, salida):
    fr = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'listas_resueltas.json')
    global RES
    RES = json.load(open(fr)) if os.path.exists(fr) else {}
    A = json.load(open(casados))
    for x in A:
        if not x['ine'] and x['ine6'][:5] in EXTINGUIDOS: x['ine'] = x['ine6'][:5]
    C = corpus(x['nombre'] for x in A)
    # 1) limpiar y ordenar nombres
    for x in A:
        x['_l'] = limpiar(x['nombre'], C)
        x['_coma'] = ',' in x['_l']
    G, S = frecuencias_nombre([(x['m'], x['_l']) for x in A if x['_l'] and x['_l'].count(',') <= 1])
    fijar_frecuencias(G, S)
    for x in A:
        x['_n'] = ordenar(x['_l']) if x['_l'] else ''
    # 2) sin coma: «NOMBRE APELLIDOS» o «APELLIDOS NOMBRE». Primero, la misma persona en otro mandato del municipio;
    #    si no, por las palabras que son nombres de pila; si no se sabe, el orden que domina en esa provincia y mandato
    conocidas = collections.defaultdict(set)
    for x in A:
        if x['_n'] and (x['_coma'] or x['m'] >= 2003): conocidas[x['ine']].add(clave(x['_n']))
    pref = collections.defaultdict(collections.Counter)
    for x in A:
        if x['_n'] and not x['_coma']:
            o = orden_sin_coma(x['_n'], G, S)
            if o: pref[((x['ine'] or '')[:2] or None, x['m'])][o] += 1
    girados = 0
    for x in A:
        if not x['_n'] or x['_coma']: continue
        hit = next((c for c in [x['_n']] + candidatos_giro(x['_n']) if clave(c) in conocidas[x['ine']]), None)
        if hit: nuevo = hit
        else:
            o = orden_sin_coma(x['_n'], G, S)
            if not o:
                c = pref[((x['ine'] or '')[:2] or None, x['m'])]
                o = c.most_common(1)[0][0] if c else ('NA' if x['m'] >= 2003 else 'AN')
            nuevo = rotar(x['_n'], G, S) if o == 'AN' else x['_n']
        if nuevo != x['_n']: x['_orig'] = x['_n']; x['_n'] = nuevo; girados += 1
    # nombres de pila cortados por el ancho del campo: si la clave es el principio de otra de la misma persona, se completa
    formas = collections.defaultdict(lambda: collections.defaultdict(list))
    for x in A:
        if x['_n']: formas[x['ine']][clave(x['_n'])].append(x['_n'])
    completados = 0
    for ine, ks in formas.items():
        for k in list(ks):
            if len(k) < 22: continue
            largos = [k2 for k2 in ks if k2 != k and k2.startswith(k) and len(k2) - len(k) <= 12]
            if len(largos) == 1:
                ks[largos[0]].extend(ks.pop(k)); completados += 1
                for x in A:
                    if x['ine'] == ine and x['_n'] and clave(x['_n']) == k: x['_k'] = largos[0]
    # 3) una sola grafía por persona y municipio (la más rica: con minúsculas de origen o con tildes); a las que siguen
    #    sin ninguna tilde se les ponen las de las palabras que en esa comunidad casi siempre la llevan (José, García, Simó…)
    CA = json.load(open(f'{DATA}/municipios.json'))['prov_ccaa']
    TIL = diccionario_tildes([(CA.get((x['ine'] or '')[:2]), x['nombre']) for x in A], minimo=5)
    # en las comunidades sin lengua propia, además, las palabras que en todas ellas juntas casi siempre llevan tilde
    SOLO_ES = {'01', '02', '03', '05', '06', '07', '08', '10', '12', '15', '16', '18', '19'}
    ES = diccionario_tildes([('es', x['nombre']) for x in A if CA.get((x['ine'] or '')[:2]) in SOLO_ES], minimo=5, cuota=0.95)['es']
    for ca in SOLO_ES: TIL[ca] = {**ES, **TIL.get(ca, {})}
    for x in A:
        if x['_n'] and x['ine']:
            k = x.get('_k') or clave(x['_n'])
            x['_f'] = propio(poner_tildes(mejor_forma(formas[x['ine']][k]), TIL.get(CA.get(x['ine'][:2]), {})))
    # 3b) una misma persona escrita de varias formas en el mismo municipio («María del Carmen», «Mª Carmen», «Carmen»; «Xosé»/«José»;
    #     sin el segundo apellido; erratas de una letra): se iguala a la grafía más repetida, con «Mª» si alguna lleva María
    porm = collections.defaultdict(lambda: collections.defaultdict(lambda: [0, 0, set()]))
    frec_ap = collections.Counter()
    for x in A:
        if x.get('_f'):
            c = porm[x['ine']][x['_f']]; c[0] += 1; c[1] = max(c[1], x['m']); c[2].add(x['m'])
            t = tokens_cmp(x['_f'])
            if len(t) >= 3: frec_ap.update(t[-2:])
    igualados = 0
    for ine, fs in porm.items():
        cambio = unificar({f: tuple(v) for f, v in fs.items()}, frec_ap)
        for x in A:
            if x['ine'] == ine and x.get('_f') in cambio: x['_f'] = cambio[x['_f']]; igualados += 1
    for x in A:
        if x['ine'] and not x.get('_f'): x['_f'] = ''          # sin nombre en el fichero
    json.dump([[x['m'], x['ine'], x['_orig'], x.get('_f')] for x in A if x.get('_orig')], open(os.path.join(salida, '..', 'girados.json'), 'w'), ensure_ascii=False)
    # 4) por provincia
    P = collections.defaultdict(lambda: collections.defaultdict(list))
    for x in A:
        if x['ine'] and '_f' in x: P[x['ine'][:2]][x['ine']].append(x)
    os.makedirs(salida, exist_ok=True)
    resumen = collections.Counter()
    for prov, muns in sorted(P.items()):
        MUN = json.load(open(f'{DATA}/mun/{prov}.json'))
        labs, idx = [], {}
        out = {}
        for ine, xs in sorted(muns.items()):
            xs.sort(key=lambda x: (x['m'], x['pos'] or '9999', x['baja'] or '9999'))
            filas = []
            for x in xs:
                lab, fam = etiqueta(x['lista'])
                sigla = None
                if lab in ('Coalición electoral', 'Otros'):      # su lista según las candidaturas oficiales (resolver_listas.py)
                    v = RES.get(f"{ine}|{x['m']}|{x['_f']}")
                    if v and v[1]: lab, fam, sigla = v[0], v[1], v[0]; resumen['listas resueltas'] += 1
                if (lab, fam) not in idx: idx[(lab, fam)] = len(labs); labs.append([lab, fam])
                m = MUN['m'].get(ine)
                rec = m and m['e'].get(str(x['m']))
                mv = mas_votada(lab, fam, rec, MUN['c'], sigla)
                resumen['mv=' + str(mv)] += 1
                filas.append([x['m'], x['_f'], idx[(lab, fam)], x['pos'], x['baja'], mv])
            out[ine] = filas
        ext = collections.defaultdict(list)
        for viejo, (nom, nuevo, hasta, como) in EXTINGUIDOS.items():
            if viejo[:2] == prov and viejo in out: ext[nuevo].append([viejo, nom, hasta, como])
        datos = {'p': prov, 'l': labs, 'm': out}
        if ext: datos['x'] = dict(ext)
        json.dump(datos, open(f'{salida}/{prov}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
        resumen['municipios'] += len(out); resumen['filas'] += sum(len(v) for v in out.values())
    print(dict(resumen), '| girados sin coma', girados, '| nombres completados', completados, '| filas igualadas', igualados, file=sys.stderr)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
