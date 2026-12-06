"""Lee el Excel del mandato en curso de la aplicación de concejales del Ministerio de Política Territorial
(«Ficha de Concejales de la Legislatura AAAA»: una fila por concejal, con su cargo, fecha de posesión y partido) y saca
los alcaldes en el mismo formato que leer_excel.py. Solo trae a quien es alcalde el día de la descarga.
- Cargo «Alcalde» o «Alcalde en Funciones» (este se marca con func=True); «Presidente Gestor» = comisión gestora.
- «lista» es la candidatura exacta (siglas de las municipales), no la etiqueta de los listados de mandatos cerrados:
  se marca con cand=True para que alcaldes.py la busque entre las candidaturas de esas elecciones.
Uso: python3 leer_actual.py <fichero.xlsx> <salida.json>"""
import sys, re, json, openpyxl

def fecha(v):
    s = str(v or '').strip()
    m = re.match(r'^(\d{1,2})/(\d{1,2})/(\d{4})$', s)
    if not m: raise ValueError('fecha rara: %r' % v)
    return f'{m[3]}-{int(m[2]):02d}-{int(m[1]):02d}'

def leer(f):
    ws = openpyxl.load_workbook(f, read_only=True, data_only=True).worksheets[0]
    filas = list(ws.iter_rows(values_only=True))
    titulo = next(str(c) for r in filas[:6] for c in r if c and 'legislatura' in str(c).lower())
    mandato = int(re.search(r'(19|20)\d\d', titulo)[0])
    h = next(i for i, r in enumerate(filas) if r and 'Código INE' in [str(c).strip() if c else '' for c in r])
    cab = [str(c).strip() if c else '' for c in filas[h]]
    col = {k: cab.index(k) for k in ('Código INE', 'Municipio', 'Provincia', 'Comunidad Autónoma', 'Nombre', '1er Apellido', '2º Apellido', 'Cargo', 'Fecha de Posesión', 'Partido')}
    out = []
    for r in filas[h + 1:]:
        if not r or not r[col['Código INE']]: continue
        g = lambda k: r[col[k]]
        cargo = str(g('Cargo') or '').strip().lower()
        if cargo not in ('alcalde', 'alcalde en funciones', 'presidente gestor'): continue
        ine = g('Código INE'); ine = str(int(ine)).zfill(6) if isinstance(ine, (int, float)) else str(ine).strip().zfill(6)
        ap = ' '.join(str(x).strip() for x in (g('1er Apellido'), g('2º Apellido')) if x and str(x).strip())
        nom = ' '.join(str(g('Nombre') or '').split())
        out.append({'m': mandato, 'ine6': ine, 'ca': str(g('Comunidad Autónoma') or '').strip(), 'prov': str(g('Provincia') or '').strip(),
                    'mun': str(g('Municipio') or '').strip(), 'nombre': f'{ap}, {nom}' if ap and nom else (ap or nom),
                    'lista': 'C.GEST.' if cargo == 'presidente gestor' else ' '.join(str(g('Partido') or '').split()),
                    'pos': fecha(g('Fecha de Posesión')), 'baja': None, 'cand': cargo != 'presidente gestor', 'func': cargo == 'alcalde en funciones'})
    return mandato, out

if __name__ == '__main__':
    m, filas = leer(sys.argv[1])
    print(f'mandato {m}: {len(filas)} alcaldes, {len({x["ine6"] for x in filas})} municipios', file=sys.stderr)
    json.dump(filas, open(sys.argv[2], 'w'), ensure_ascii=False)
