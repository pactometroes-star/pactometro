"""Presidencia actual de cada comunidad y ciudad autónoma: quién preside, su partido, desde cuándo, cómo es el gobierno y qué elecciones tocan.
Datos facilitados por el titular de la web (5-XII-2026). Los usa build_site_data.py al generar autonomicas.json (campo «gobierno»);
para cambiar solo esto sin regenerar todo: python3 scripts/presidencias.py && python3 scripts/gobiernos_autonomicos.py
Campos: presidente (nombre completo), partido (siglas del partido del presidente), fam (familia, para el color y el logo), desde (año),
nota (cómo es el gobierno), elecciones: ('ultimas' | 'proximas', fecha ISO o None si no hay fecha)."""
import json

PROXIMAS_27 = ('proximas', '2027-05-23')
PRESIDENCIAS = {
    'andalucia': ('Juan Manuel Moreno Bonilla', 'PP', 'pp', 2019, 'Coalición de PP y Vox tras las elecciones de mayo de 2026.', ('ultimas', '2026-05-17')),
    'aragon': ('Jorge Azcón Navarro', 'PP', 'pp', 2023, 'Coalición de PP y Vox tras las elecciones de febrero de 2026.', ('ultimas', '2026-02-08')),
    'asturias': ('Adrián Barbón Rodríguez', 'PSOE', 'psoe', 2019, 'Coalición del PSOE con IU-Convocatoria por Asturies.', PROXIMAS_27),
    'baleares': ('Marga Prohens Rigo', 'PP', 'pp', 2023, 'PP en minoría; Vox apoyó la investidura y los presupuestos de 2024 y 2025, pero tumbó el techo de gasto de 2026.', PROXIMAS_27),
    'canarias': ('Fernando Clavijo Batlle', 'CC', 'cc', 2023, 'Coalición de Coalición Canaria y PP.', PROXIMAS_27),
    'cantabria': ('María José Sáenz de Buruaga Gómez', 'PP', 'pp', 2023, 'PP en minoría.', PROXIMAS_27),
    'castilla-la-mancha': ('Emiliano García-Page Sánchez', 'PSOE', 'psoe', 2015, 'PSOE con mayoría absoluta.', PROXIMAS_27),
    'castilla-leon': ('Alfonso Fernández Mañueco', 'PP', 'pp', 2019, 'Coalición de PP y Vox tras las elecciones de marzo de 2026.', ('ultimas', '2026-03-15')),
    'cataluna': ('Salvador Illa Roca', 'PSC', 'psoe', 2024, 'PSC en minoría, investido con los votos de ERC y Comuns.', ('proximas', None)),
    'valencia': ('Juan Francisco Pérez Llorca', 'PP', 'pp', 2025, 'PP en minoría, con apoyo parlamentario externo de Vox.', PROXIMAS_27),
    'extremadura': ('María Guardiola Martín', 'PP', 'pp', 2023, 'Coalición de PP y Vox tras las elecciones de diciembre de 2025.', ('ultimas', '2025-12-21')),
    'galicia': ('Alfonso Rueda Valenzuela', 'PP', 'pp', 2022, 'PP con mayoría absoluta.', ('proximas', None)),
    'la-rioja': ('Gonzalo Capellán de Miguel', 'PP', 'pp', 2023, 'PP con mayoría absoluta.', PROXIMAS_27),
    'madrid': ('Isabel Díaz Ayuso', 'PP', 'pp', 2019, 'PP con mayoría absoluta.', PROXIMAS_27),
    'murcia': ('Fernando López Miras', 'PP', 'pp', 2017, 'PP en minoría desde la salida de Vox del Gobierno en 2024.', PROXIMAS_27),
    'navarra': ('María Chivite Navascués', 'PSN-PSOE', 'psoe', 2019, 'Coalición del PSN con Geroa Bai y Contigo Navarra.', PROXIMAS_27),
    'pais-vasco': ('Imanol Pradales Gil', 'EAJ-PNV', 'pnv', 2024, 'Coalición de PNV y PSE-EE.', ('proximas', None)),
    'ceuta': ('Juan Jesús Vivas Lara', 'PP', 'pp', 2001, 'PP en minoría.', PROXIMAS_27),
    'melilla': ('Juan José Imbroda Ortiz', 'PP', 'pp', 2023, 'PP con mayoría absoluta.', PROXIMAS_27),
}

def gobierno_de(cid):
    """Campo «gobierno» de autonomicas.json para una comunidad (None si no hay datos)."""
    g = PRESIDENCIAS.get(cid)
    if not g: return None
    nombre, partido, fam, desde, nota, (tipo, fecha) = g
    return {'presidente': nombre, 'partido': partido, 'fam': fam, 'desde': desde, 'nota': nota, 'elecciones': {'tipo': tipo, 'fecha': fecha}}

if __name__ == '__main__':
    F = '/home/claude/site/data/autonomicas.json'
    A = json.load(open(F, encoding='utf-8'))
    assert set(A) == set(PRESIDENCIAS), set(A) ^ set(PRESIDENCIAS)
    for cid, a in A.items():
        a['gobierno'] = gobierno_de(cid)
        tipo, fecha = PRESIDENCIAS[cid][5]
        if tipo == 'ultimas': assert a['elecciones'][-1]['fecha'] == fecha, (cid, fecha, a['elecciones'][-1]['fecha'])
    json.dump(A, open(F, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('presidencias:', len(A))
