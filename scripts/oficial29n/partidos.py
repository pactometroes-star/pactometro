"""Correspondencia entre las siglas del informe oficial del 29-N y las claves de pactómetro.es (candidaturas.json / familias)."""
import re, json, unicodedata

def norm(s):
    s = unicodedata.normalize('NFD', s.upper()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^A-Z0-9]', '', s)

# clave -> (sigla para mostrar, familia, color, nombre largo)
INFO = {
    'pp': ('PP', 'pp', '#1d84ce', 'Partido Popular'), 'psoe': ('PSOE', 'psoe', '#e1001a', 'Partido Socialista Obrero Español'),
    'vox': ('Vox', 'vox', '#6cc24a', 'Vox'), 'fa': ('Frente Amplio', 'sumar', '#e5007e', 'Frente Amplio'),
    'erc': ('ERC', 'erc', '#ffb000', 'Esquerra Republicana de Catalunya'), 'junts': ('Junts', 'junts', '#3fc1b0', 'Junts per Catalunya'),
    'bildu': ('EH Bildu', 'bildu', '#00897b', 'Euskal Herria Bildu'), 'pnv': ('EAJ-PNV', 'pnv', '#1d6b39', 'Eusko Alderdi Jeltzalea-Partido Nacionalista Vasco'),
    'bng': ('BNG', 'bng', '#7fc6e8', 'Bloque Nacionalista Galego'), 'cc': ('CC', 'cc', '#ffd200', 'Coalición Canaria-Primero Canarias'),
    'upnpp': ('UPN-PP', 'upn', '#11246b', 'Unión del Pueblo Navarro en coalición con el Partido Popular'),
    'aa': ('Adelante Andalucía', 'aa', '#3e8e41', 'Adelante Andalucía'), 'compromis': ('Compromís', 'compromis', '#f08a00', 'Compromís, EUPV, Podem y ERPV'),
    'upc': ('NC-BC, Podemos, IU, Sumar', 'nc', '#5bb5a2', 'Nueva Canarias-BC, Podemos, IU y Sumar'),
    'salf': ('SALF', 'local', '#5b4b8a', 'Se Acabó La Fiesta'), 'podemos': ('Podemos', 'podemos', '#6a2c70', 'Podemos'),
    'fo': ('Frente Obrero', 'local', '#b5121b', 'Frente Obrero'), 'pacma': ('PACMA', 'local', '#9e7a4a', 'Partido Animalista con el Medio Ambiente'),
    'gbai': ('Geroa Bai', 'gbai', '#e3591f', 'Geroa Bai'), 'texiste': ('Teruel Existe', 'texiste', '#2f6f4e', 'Teruel Existe'),
    'sy': ('Soria ¡Ya!', 'local', '#3d8b37', 'Soria ¡Ya!'), 'alhora': ('Alhora', 'local', '#7a7f9a', 'Alhora'),
    'd21': ('D21', 'local', '#7a7f9a', 'Democracia para el Siglo 21'), 'eb': ('Escaños en Blanco', 'local', '#bfc5cc', 'Escaños en Blanco'),
}
REGLAS = [  # (expresión sobre la sigla normalizada, clave)
    (r'^PP$', 'pp'), (r'^UPNPP$', 'upnpp'), (r'PSOE|^PSC', 'psoe'), (r'^VOX$', 'vox'),
    (r'^FA$|FRENTEAMPLI|FRONTAMPLI|FRONTEAMPLA|FRONTEZABALA|^COMUNS|CHUNTA|^ARAMES', 'fa'), (r'COMPROMIS', 'compromis'),
    (r'^ERC', 'erc'), (r'JXCAT|^JUNTS', 'junts'), (r'BILDU', 'bildu'), (r'PNV', 'pnv'), (r'^BNG$', 'bng'),
    (r'^CCA|CCA$', 'cc'), (r'^NCBC', 'upc'), (r'^ADELANTEANDALUCIA$', 'aa'), (r'^SALF$', 'salf'), (r'^PODEMOS$', 'podemos'),
    (r'^FO$|^FRENTEOBRERO$', 'fo'), (r'^PACMA$', 'pacma'), (r'^GBAI$|GEROA', 'gbai'), (r'TEXISTE|TERUELEXISTE', 'texiste'), (r'^SORIAYA$|^SY$', 'sy'),
    (r'^ALHORA$', 'alhora'), (r'^D21$', 'd21'), (r'^ESCANOSENBLANCO$', 'eb'), (r'^PCT|PCTE$', 'pcte'), (r'^PAZCASAYTRABAJO$', 'podemos'), (r'^MUNDOJUSTO$|MUNDO', 'mundo'),
    (r'^FIA$', 'fia'), (r'^FEDELASJONS$', 'fe'), (r'^PALANTRE$', 'alantre'), (r'^PANCAL', 'pancal'), (r'^PREPAL$', 'prepal'),
    (r'^AGENDAVALENCIANA$', 'agenda'), (r'^PARTIDOAUTONOMOS$', 'autonomos'), (r'^NEX$', 'nex'), (r'^IE$', 'ie'), (r'^LIB$', 'lib'),
    (r'^PH$', 'ph'), (r'^PFAC$', 'pfac'), (r'^CNV$', 'cnv'), (r'^RRB$', 'rrb'), (r'^EGUZKILORE$', 'eguzki'), (r'^3E$', '3e'),
    (r'^PDSJE$', 'pdsje'), (r'^PCPC$', 'pcpc'), (r'^PUEDE$', 'puede'), (r'^VLC$', 'vlc'), (r'^DRG$|^DRAGO', 'drago'),
]

def clave(sigla):
    n = norm(sigla)
    for pat, k in REGLAS:
        if re.search(pat, n): return k
    return None

def fila(sigla, votos, esc, listas=None):
    """Fila de generales.json: [sigla, nombre, color, familia, votos, escaños]."""
    k = clave(sigla); l = None
    if listas:
        l = next((x for x in listas if x['k'] == k), None) if k else None
        if not l: l = next((x for x in listas if norm(x['s']) == norm(sigla) or norm(x.get('n', '')) == norm(sigla)), None)
        if l and not k: k = l['k']
    sig, fam, color, nom = INFO.get(k, (sigla, 'local', '#7a7f9a', ''))
    if l:
        nom = l.get('n') or l.get('s') or nom
        if l.get('f'): fam = l['f']
    if l and k in ('psoe', 'fa', 'cc', 'pcte', 'mundo', 'podemos') and norm(sigla) not in ('PSOE', 'FA'):
        sig = l['s']                      # nombre de la candidatura en esa provincia (PSdeG-PSOE, AraMés-Front Ampli…)
    elif k not in INFO: sig = l['s'] if l else sigla
    return [sig, nom, color, fam, votos, esc], k
