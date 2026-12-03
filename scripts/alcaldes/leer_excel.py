"""Lee los Excel de alcaldes por mandato (Ministerio de Política Territorial) y los deja en un JSON normalizado.
Uso: python3 leer_excel.py <carpeta_con_xlsx> <salida.json>"""
import sys, glob, json, re, datetime, openpyxl
RARAS = []

def fecha(v):
    if v is None or str(v).strip() in ('', 'SIN FECHA', '-', '—'): return None
    if isinstance(v, datetime.datetime): return v.date().isoformat()
    if isinstance(v, datetime.date): return v.isoformat()
    s = str(v).strip()
    m = re.match(r'^(\d{1,2})/(\d{1,2})/(\d{4})$', s)
    if m: return f'{m[3]}-{int(m[2]):02d}-{int(m[1]):02d}'
    m = re.match(r'^(\d{4})-(\d{2})-(\d{2})', s)
    if m: return m[0]
    ds = re.findall(r'(\d{1,2})/(\d{1,2})/(\d{4})', s)
    if ds:                     # celdas con más de una fecha: se toma la primera y se avisa
        RARAS.append(s)
        d, mth, y = ds[0]; return f'{y}-{int(mth):02d}-{int(d):02d}'
    raise ValueError('fecha rara: %r' % v)

def leer(f):
    wb = openpyxl.load_workbook(f, read_only=True)
    ws = wb.worksheets[0]
    filas = list(ws.iter_rows(values_only=True))
    titulo = next(str(c) for r in filas[:6] for c in r if c and 'mandato' in str(c).lower())
    a, b = [int(x.replace('.', '')) for x in re.findall(r'\d\.?\d{3}', titulo)[:2]]
    h = next(i for i, r in enumerate(filas) if r and 'CÓDIGO INE' in [str(c).strip() if c else '' for c in r])
    cab = [str(c).strip() if c else '' for c in filas[h]]
    col = {k: cab.index(k) for k in ('COMUNIDAD AUTÓNOMA', 'PROVINCIA', 'MUNICIPIO', 'CÓDIGO INE', 'NOMBRE', 'LISTA', 'FECHA POSESIÓN', 'FECHA BAJA')}
    out = []
    for r in filas[h + 1:]:
        if not r or all(c is None or str(c).strip() == '' for c in r): continue
        g = lambda k: r[col[k]] if col[k] < len(r) else None
        ine = g('CÓDIGO INE')
        if ine is None or str(ine).strip() == '': raise ValueError(f'{f}: fila sin código {r}')
        ine = str(int(ine)).zfill(6) if isinstance(ine, (int, float)) else str(ine).strip().zfill(6)
        out.append({'m': a, 'ine6': ine, 'ca': (g('COMUNIDAD AUTÓNOMA') or '').strip(), 'prov': (g('PROVINCIA') or '').strip(),
                    'mun': str(g('MUNICIPIO') or '').strip(), 'nombre': ' '.join(str(g('NOMBRE') or '').split()),
                    'lista': ' '.join(str(g('LISTA') or '').split()), 'pos': fecha(g('FECHA POSESIÓN')), 'baja': fecha(g('FECHA BAJA'))})
    return (a, b), out

if __name__ == '__main__':
    todo = []
    for f in sorted(glob.glob(sys.argv[1].rstrip('/') + '/*Alcaldes_Mandato_*.xlsx')):
        (a, b), filas = leer(f)
        print(f'{a}-{b}: {len(filas)} filas, {len({x["ine6"] for x in filas})} municipios', file=sys.stderr)
        todo += filas
    json.dump(todo, open(sys.argv[2], 'w'), ensure_ascii=False)
    if RARAS: print('fechas con más de un valor:', RARAS, file=sys.stderr)
