"""Quién gobernó cada comunidad tras cada elección autonómica: presidente investido al empezar la legislatura y su partido.

Escribe site/data/gobiernos.json: {id_comunidad: {"e": {fecha_elección: [presidente, partido, familia, nota]}, "actual": [...]}}
- "e": el primer presidente de cada legislatura (el que salió de esa elección).
- "actual": el gobierno de hoy, de autonomicas.json (campo gobierno, que sale de scripts/presidencias.py).
- Ceuta y Melilla: hasta 1991 eran ayuntamientos y desde 1995 su presidente es el alcalde-presidente; se toman de los alcaldes
  por mandato del Ministerio de Política Territorial (data/alc/51.json y 52.json), el primero de cada mandato.
Uso: python3 scripts/gobiernos_autonomicos.py
"""
import json, os, re

D = '/home/claude/site/data'
P = {'PSOE': 'psoe', 'PSC': 'psoe', 'PSN': 'psoe', 'PSE-EE': 'psoe', 'PP': 'pp', 'AP': 'pp', 'PAR': 'par', 'CDS': 'cds', 'CC': 'cc',
     'PRC': 'prc', 'UPCA': 'local', 'UPN': 'upn', 'EAJ-PNV': 'pnv', 'CiU': 'ciu', 'JxSí': 'junts', 'JxCat': 'junts', 'ERC': 'erc',
     'Foro': 'foro', 'Geroa Bai': 'gbai', 'PSN-PSOE': 'psoe'}

# Ceuta y Melilla: el registro de alcaldes anota al que estaba al empezar el mandato, que a veces era el presidente en funciones
CORRECCIONES = {
    'ceuta': {'1999-06-13': ['Antonio Sampietro Casarramona', 'GIL', 'local', 'Elegido el 26-8-1999; hasta entonces siguió en funciones Jesús Fortes (PP).']},
    'melilla': {'1999-06-13': ['Mustafa Aberchán', 'CpM', 'local', '']},
}

# [presidente investido tras esa elección, partido] (los cambios a mitad de legislatura no cuentan aquí)
G = {
    'andalucia': {'1982-05-23': ['Rafael Escuredo', 'PSOE'], '1986-06-22': ['José Rodríguez de la Borbolla', 'PSOE'], '1990-06-23': ['Manuel Chaves', 'PSOE'],
                  '1994-06-12': ['Manuel Chaves', 'PSOE'], '1996-03-03': ['Manuel Chaves', 'PSOE'], '2000-03-12': ['Manuel Chaves', 'PSOE'],
                  '2004-03-14': ['Manuel Chaves', 'PSOE'], '2008-03-09': ['Manuel Chaves', 'PSOE'], '2012-03-25': ['José Antonio Griñán', 'PSOE'],
                  '2015-03-22': ['Susana Díaz', 'PSOE'], '2018-12-02': ['Juan Manuel Moreno', 'PP'], '2022-06-19': ['Juan Manuel Moreno', 'PP'],
                  '2026-05-17': ['Juan Manuel Moreno', 'PP']},
    'aragon': {'1983-05-08': ['Santiago Marraco', 'PSOE'], '1987-06-10': ['Hipólito Gómez de las Roces', 'PAR'], '1991-05-26': ['Emilio Eiroa', 'PAR'],
               '1995-05-28': ['Santiago Lanzuela', 'PP'], '1999-06-13': ['Marcelino Iglesias', 'PSOE'], '2003-05-25': ['Marcelino Iglesias', 'PSOE'],
               '2007-05-27': ['Marcelino Iglesias', 'PSOE'], '2011-05-22': ['Luisa Fernanda Rudi', 'PP'], '2015-05-24': ['Javier Lambán', 'PSOE'],
               '2019-05-26': ['Javier Lambán', 'PSOE'], '2023-05-28': ['Jorge Azcón', 'PP'], '2026-02-08': ['Jorge Azcón', 'PP']},
    'asturias': {'1983-05-08': ['Pedro de Silva', 'PSOE'], '1987-06-10': ['Pedro de Silva', 'PSOE'], '1991-05-26': ['Juan Luis Rodríguez-Vigil', 'PSOE'],
                 '1995-05-28': ['Sergio Marqués', 'PP'], '1999-06-13': ['Vicente Álvarez Areces', 'PSOE'], '2003-05-25': ['Vicente Álvarez Areces', 'PSOE'],
                 '2007-05-27': ['Vicente Álvarez Areces', 'PSOE'], '2011-05-22': ['Francisco Álvarez-Cascos', 'Foro'], '2012-03-25': ['Javier Fernández', 'PSOE'],
                 '2015-05-24': ['Javier Fernández', 'PSOE'], '2019-05-26': ['Adrián Barbón', 'PSOE'], '2023-05-28': ['Adrián Barbón', 'PSOE']},
    'baleares': {'1983-05-08': ['Gabriel Cañellas', 'AP'], '1987-06-10': ['Gabriel Cañellas', 'AP'], '1991-05-26': ['Gabriel Cañellas', 'PP'],
                 '1995-05-28': ['Gabriel Cañellas', 'PP'], '1999-06-13': ['Francesc Antich', 'PSOE'], '2003-05-25': ['Jaume Matas', 'PP'],
                 '2007-05-27': ['Francesc Antich', 'PSOE'], '2011-05-22': ['José Ramón Bauzá', 'PP'], '2015-05-24': ['Francina Armengol', 'PSOE'],
                 '2019-05-26': ['Francina Armengol', 'PSOE'], '2023-05-28': ['Marga Prohens', 'PP']},
    'canarias': {'1983-05-08': ['Jerónimo Saavedra', 'PSOE'], '1987-06-10': ['Fernando Fernández Martín', 'CDS'], '1991-05-26': ['Jerónimo Saavedra', 'PSOE'],
                 '1995-05-28': ['Manuel Hermoso', 'CC'], '1999-06-13': ['Román Rodríguez', 'CC'], '2003-05-25': ['Adán Martín', 'CC'],
                 '2007-05-27': ['Paulino Rivero', 'CC'], '2011-05-22': ['Paulino Rivero', 'CC'], '2015-05-24': ['Fernando Clavijo', 'CC'],
                 '2019-05-26': ['Ángel Víctor Torres', 'PSOE'], '2023-05-28': ['Fernando Clavijo', 'CC']},
    'cantabria': {'1983-05-08': ['José Antonio Rodríguez Martínez', 'AP'], '1987-06-10': ['Juan Hormaechea', 'AP'], '1991-05-26': ['Juan Hormaechea', 'UPCA'],
                  '1995-05-28': ['José Joaquín Martínez Sieso', 'PP'], '1999-06-13': ['José Joaquín Martínez Sieso', 'PP'], '2003-05-25': ['Miguel Ángel Revilla', 'PRC'],
                  '2007-05-27': ['Miguel Ángel Revilla', 'PRC'], '2011-05-22': ['Ignacio Diego', 'PP'], '2015-05-24': ['Miguel Ángel Revilla', 'PRC'],
                  '2019-05-26': ['Miguel Ángel Revilla', 'PRC'], '2023-05-28': ['María José Sáenz de Buruaga', 'PP']},
    'castilla-la-mancha': {'1983-05-08': ['José Bono', 'PSOE'], '1987-06-10': ['José Bono', 'PSOE'], '1991-05-26': ['José Bono', 'PSOE'], '1995-05-28': ['José Bono', 'PSOE'],
                           '1999-06-13': ['José Bono', 'PSOE'], '2003-05-25': ['José Bono', 'PSOE'], '2007-05-27': ['José María Barreda', 'PSOE'],
                           '2011-05-22': ['María Dolores de Cospedal', 'PP'], '2015-05-24': ['Emiliano García-Page', 'PSOE'], '2019-05-26': ['Emiliano García-Page', 'PSOE'],
                           '2023-05-28': ['Emiliano García-Page', 'PSOE']},
    'castilla-leon': {'1983-05-08': ['Demetrio Madrid', 'PSOE'], '1987-06-10': ['José María Aznar', 'AP'], '1991-05-26': ['Juan José Lucas', 'PP'],
                      '1995-05-28': ['Juan José Lucas', 'PP'], '1999-06-13': ['Juan José Lucas', 'PP'], '2003-05-25': ['Juan Vicente Herrera', 'PP'],
                      '2007-05-27': ['Juan Vicente Herrera', 'PP'], '2011-05-22': ['Juan Vicente Herrera', 'PP'], '2015-05-24': ['Juan Vicente Herrera', 'PP'],
                      '2019-05-26': ['Alfonso Fernández Mañueco', 'PP'], '2022-02-13': ['Alfonso Fernández Mañueco', 'PP'], '2026-03-15': ['Alfonso Fernández Mañueco', 'PP']},
    'cataluna': {'1980-03-20': ['Jordi Pujol', 'CiU'], '1984-04-29': ['Jordi Pujol', 'CiU'], '1988-05-29': ['Jordi Pujol', 'CiU'], '1992-03-15': ['Jordi Pujol', 'CiU'],
                 '1995-11-19': ['Jordi Pujol', 'CiU'], '1999-10-17': ['Jordi Pujol', 'CiU'], '2003-11-16': ['Pasqual Maragall', 'PSC'], '2006-11-01': ['José Montilla', 'PSC'],
                 '2010-11-28': ['Artur Mas', 'CiU'], '2012-11-25': ['Artur Mas', 'CiU'], '2015-09-27': ['Carles Puigdemont', 'JxSí'], '2017-12-21': ['Quim Torra', 'JxCat'],
                 '2021-02-14': ['Pere Aragonès', 'ERC'], '2024-05-12': ['Salvador Illa', 'PSC']},
    'extremadura': {'1983-05-08': ['Juan Carlos Rodríguez Ibarra', 'PSOE'], '1987-06-10': ['Juan Carlos Rodríguez Ibarra', 'PSOE'], '1991-05-26': ['Juan Carlos Rodríguez Ibarra', 'PSOE'],
                    '1995-05-28': ['Juan Carlos Rodríguez Ibarra', 'PSOE'], '1999-06-13': ['Juan Carlos Rodríguez Ibarra', 'PSOE'], '2003-05-25': ['Juan Carlos Rodríguez Ibarra', 'PSOE'],
                    '2007-05-27': ['Guillermo Fernández Vara', 'PSOE'], '2011-05-22': ['José Antonio Monago', 'PP'], '2015-05-24': ['Guillermo Fernández Vara', 'PSOE'],
                    '2019-05-26': ['Guillermo Fernández Vara', 'PSOE'], '2023-05-28': ['María Guardiola', 'PP'], '2025-12-21': ['María Guardiola', 'PP']},
    'galicia': {'1981-10-20': ['Gerardo Fernández Albor', 'AP'], '1985-11-24': ['Gerardo Fernández Albor', 'AP'], '1989-12-17': ['Manuel Fraga', 'PP'],
                '1993-10-17': ['Manuel Fraga', 'PP'], '1997-10-19': ['Manuel Fraga', 'PP'], '2001-10-21': ['Manuel Fraga', 'PP'], '2005-06-19': ['Emilio Pérez Touriño', 'PSOE'],
                '2009-03-01': ['Alberto Núñez Feijóo', 'PP'], '2012-10-21': ['Alberto Núñez Feijóo', 'PP'], '2016-09-25': ['Alberto Núñez Feijóo', 'PP'],
                '2020-07-12': ['Alberto Núñez Feijóo', 'PP'], '2024-02-18': ['Alfonso Rueda', 'PP']},
    'madrid': {'1983-05-08': ['Joaquín Leguina', 'PSOE'], '1987-06-10': ['Joaquín Leguina', 'PSOE'], '1991-05-26': ['Joaquín Leguina', 'PSOE'],
               '1995-05-28': ['Alberto Ruiz-Gallardón', 'PP'], '1999-06-13': ['Alberto Ruiz-Gallardón', 'PP'],
               '2003-05-25': ['', 'PP', 'Sin investidura: siguió en funciones el gobierno del PP y las elecciones se repitieron en octubre.'],
               '2003-10-26': ['Esperanza Aguirre', 'PP'], '2007-05-27': ['Esperanza Aguirre', 'PP'], '2011-05-22': ['Esperanza Aguirre', 'PP'],
               '2015-05-24': ['Cristina Cifuentes', 'PP'], '2019-05-26': ['Isabel Díaz Ayuso', 'PP'], '2021-05-04': ['Isabel Díaz Ayuso', 'PP'],
               '2023-05-28': ['Isabel Díaz Ayuso', 'PP']},
    'navarra': {'1983-05-08': ['Gabriel Urralburu', 'PSN'], '1987-06-10': ['Gabriel Urralburu', 'PSN'], '1991-05-26': ['Juan Cruz Alli', 'UPN'],
                '1995-05-28': ['Javier Otano', 'PSN'], '1999-06-13': ['Miguel Sanz', 'UPN'], '2003-05-25': ['Miguel Sanz', 'UPN'], '2007-05-27': ['Miguel Sanz', 'UPN'],
                '2011-05-22': ['Yolanda Barcina', 'UPN'], '2015-05-24': ['Uxue Barkos', 'Geroa Bai'], '2019-05-26': ['María Chivite', 'PSN'],
                '2023-05-28': ['María Chivite', 'PSN']},
    'pais-vasco': {'1980-03-09': ['Carlos Garaikoetxea', 'EAJ-PNV'], '1984-02-26': ['Carlos Garaikoetxea', 'EAJ-PNV'], '1986-11-30': ['José Antonio Ardanza', 'EAJ-PNV'],
                   '1990-10-28': ['José Antonio Ardanza', 'EAJ-PNV'], '1994-10-23': ['José Antonio Ardanza', 'EAJ-PNV'], '1998-10-25': ['Juan José Ibarretxe', 'EAJ-PNV'],
                   '2001-05-13': ['Juan José Ibarretxe', 'EAJ-PNV'], '2005-04-17': ['Juan José Ibarretxe', 'EAJ-PNV'], '2009-03-01': ['Patxi López', 'PSE-EE'],
                   '2012-10-21': ['Iñigo Urkullu', 'EAJ-PNV'], '2016-09-25': ['Iñigo Urkullu', 'EAJ-PNV'], '2020-07-12': ['Iñigo Urkullu', 'EAJ-PNV'],
                   '2024-04-21': ['Imanol Pradales', 'EAJ-PNV']},
    'murcia': {'1983-05-08': ['Andrés Hernández Ros', 'PSOE'], '1987-06-10': ['Carlos Collado', 'PSOE'], '1991-05-26': ['Carlos Collado', 'PSOE'],
               '1995-05-28': ['Ramón Luis Valcárcel', 'PP'], '1999-06-13': ['Ramón Luis Valcárcel', 'PP'], '2003-05-25': ['Ramón Luis Valcárcel', 'PP'],
               '2007-05-27': ['Ramón Luis Valcárcel', 'PP'], '2011-05-22': ['Ramón Luis Valcárcel', 'PP'], '2015-05-24': ['Pedro Antonio Sánchez', 'PP'],
               '2019-05-26': ['Fernando López Miras', 'PP'], '2023-05-28': ['Fernando López Miras', 'PP']},
    'la-rioja': {'1983-05-08': ['José María de Miguel', 'PSOE'], '1987-06-10': ['Joaquín Espert', 'CDS'], '1991-05-26': ['José Ignacio Pérez Sáenz', 'PSOE'],
                 '1995-05-28': ['Pedro Sanz', 'PP'], '1999-06-13': ['Pedro Sanz', 'PP'], '2003-05-25': ['Pedro Sanz', 'PP'], '2007-05-27': ['Pedro Sanz', 'PP'],
                 '2011-05-22': ['Pedro Sanz', 'PP'], '2015-05-24': ['José Ignacio Ceniceros', 'PP'], '2019-05-26': ['Concha Andreu', 'PSOE'],
                 '2023-05-28': ['Gonzalo Capellán', 'PP']},
    'valencia': {'1983-05-08': ['Joan Lerma', 'PSOE'], '1987-06-10': ['Joan Lerma', 'PSOE'], '1991-05-26': ['Joan Lerma', 'PSOE'], '1995-05-28': ['Eduardo Zaplana', 'PP'],
                 '1999-06-13': ['Eduardo Zaplana', 'PP'], '2003-05-25': ['Francisco Camps', 'PP'], '2007-05-27': ['Francisco Camps', 'PP'], '2011-05-22': ['Francisco Camps', 'PP'],
                 '2015-05-24': ['Ximo Puig', 'PSOE'], '2019-04-28': ['Ximo Puig', 'PSOE'], '2023-05-28': ['Carlos Mazón', 'PP']},
}


def main():
    A = json.load(open(f'{D}/autonomicas.json', encoding='utf-8'))
    out = {}
    for cid, a in A.items():
        fechas = [e['fecha'] for e in a['elecciones']]
        e = {}
        if cid in G:
            falta = set(fechas) - set(G[cid]); sobra = set(G[cid]) - set(fechas)
            assert not falta and not sobra, (cid, falta, sobra)
            for f, v in G[cid].items():
                nom, par = v[0], v[1]
                e[f] = [nom, par, P[par], v[2] if len(v) > 2 else '']
        else:   # Ceuta y Melilla: el primer alcalde-presidente de cada mandato
            ine = {'ceuta': '51001', 'melilla': '52001'}[cid]
            X = json.load(open(f'{D}/alc/{ine[:2]}.json', encoding='utf-8'))
            for r in X['m'][ine]:
                f = next((x for x in fechas if x[:4] == str(r[0])), None)
                if f and f not in e:
                    lab, fam = X['l'][r[2]]
                    e[f] = [r[1], lab, fam, '']
        g = a.get('gobierno') or {}
        act = [g['presidente'], g['partido'], g['fam'], g.get('nota', '')] if g.get('presidente') else None
        for f, v in CORRECCIONES.get(cid, {}).items():
            assert f in e, (cid, f)
            e[f] = v
        out[cid] = {'e': e, 'actual': act}
    json.dump(out, open(f'{D}/gobiernos.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for cid, v in out.items():
        print(cid, len(v['e']), 'elecciones;', 'actual:', v['actual'][:3] if v['actual'] else None)


if __name__ == '__main__':
    main()
