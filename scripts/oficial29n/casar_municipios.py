"""Empareja los municipios del informe oficial con los códigos INE de data/municipios.json."""
import re, json, unicodedata, difflib
def base(s):
    s = unicodedata.normalize('NFD', s.upper()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^A-Z0-9/ ,()]', ' ', s)
ART = r"(EL|LA|LOS|LAS|L|ELS|LES|O|A|OS|AS|SA|ES|SES|LO|LU)"
def variantes(n, quitar=True):
    b = base(n); out = set()
    for parte in [b] + b.split('/'):
        p = re.sub(r'\s+', ' ', parte).strip()
        m = re.match(r'^(.*?),\s*' + ART + r'$', p) or re.match(r'^(.*?)\s*\(\s*' + ART + r'\s*\)$', p)
        if m: p2 = m.group(2) + ' ' + m.group(1)
        else: p2 = p
        for q in (p, p2):
            k = re.sub(r'[^A-Z0-9]', '', q)
            out.add(k)
            m2 = re.match(r'^' + ART + r' (.*)$', q)
            if m2 and quitar: out.add(re.sub(r'[^A-Z0-9]', '', m2.group(2)))
    return out

MANUAL = {'BIGUES I RIELLS DEL FAI': 'Bigues i Riells', "CASTELL D'ARO, PLATJA D'ARO I S'AGARÓ": "Castell-Platja d'Aro", 'MASARAC I VILARNADAL': 'Masarac',
          'PALAMÓS I SANT JOAN': 'Palamós', 'BISBAL DE MONTSANT (LA)': 'La Bisbal de Falset', 'VAL DE GOÑI/GOÑERRI': 'Goñi',
          'VALLE DE ELORZ/ELORTZIBAR': 'Noáin (Valle de Elorz)/Noain (Elortzibar)', 'ALCOSSER': 'Alcocer de Planes', 'FAGECA': 'Facheca',
          'ALFARB': 'Alfarp', 'CASTELLÓ': 'Villanueva de Castellón', 'HIGUERA DE ALBALAT': 'Higuera', 'RÚA (A)': 'A Rúa de Valdeorras',
          'CANGAS DE MORRAZO': 'Cangas', 'LUMBRERAS DE CAMEROS': 'Lumbreras'}
def casar(pdf, web):
    """pdf: lista de nombres; web: lista de (ine, nombre). Devuelve {nombre_pdf: ine} y no emparejados."""
    res, usados, sin = {}, set(), list(pdf)
    for quitar in (False, True):   # primero sin quitar artículos (Píñar ≠ El Pinar)
        idx = {}
        for ine, n in web:
            if ine in usados: continue
            for v in variantes(n, quitar): idx.setdefault(v, set()).add(ine)
        resto_pdf = []
        for n in sin:
            cands = set()
            for v in variantes(MANUAL.get(n, n), quitar): cands |= idx.get(v, set())
            cands -= usados
            if len(cands) == 1: ine = cands.pop(); res[n] = ine; usados.add(ine)
            else: resto_pdf.append(n)
        sin = resto_pdf
    # difuso para el resto
    resto = [(ine, n) for ine, n in web if ine not in usados]
    sin2 = []
    for n in sin:
        bn = re.sub(r'[^A-Z0-9]', '', base(n))
        mejor = max(resto, key=lambda x: max(difflib.SequenceMatcher(None, bn, v).ratio() for v in variantes(x[1])), default=None)
        if mejor:
            r = max(difflib.SequenceMatcher(None, bn, v).ratio() for v in variantes(mejor[1]))
            if r >= 0.86: res[n] = mejor[0]; resto.remove(mejor); continue
        sin2.append(n)
    return res, sin2, resto
