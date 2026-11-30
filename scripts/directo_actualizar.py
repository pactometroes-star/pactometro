"""Escribe site/data/directo.json. Uso: python3 directo_actualizar.py <pct escrutado> <HH:MM hora Madrid> "PP:121,PSOE:114,..." [participacion]"""
import sys, json, datetime
COL = {'PP': '#1d84ce', 'PSOE': '#e1001a', 'Vox': '#6cc24a', 'ERC': '#ffb000', 'Frente Amplio': '#e5007e', 'EH Bildu': '#00897b', 'Junts': '#3fc1b0',
       'Adelante Andalucía': '#3e8e41', 'EAJ-PNV': '#1d6b39', 'Compromís': '#e8742a', 'BNG': '#7fc6e8', 'UPN': '#11246b', 'CC': '#ffd200', 'Podemos': '#7b2d8e'}
ALIAS = {'VOX': 'Vox', 'Bildu': 'EH Bildu', 'Coalición Canaria': 'CC', 'PNV': 'EAJ-PNV', 'Sumar': 'Frente Amplio'}
pct = float(sys.argv[1].replace(',', '.')); h, m = map(int, sys.argv[2].split(':'))
t = datetime.datetime(2026, 11, 30 if h < 6 else 29, h, m) - datetime.timedelta(hours=1)
partidos = []
for kv in sys.argv[3].split(','):
    n, e = kv.rsplit(':', 1); n = ALIAS.get(n.strip(), n.strip()); partidos.append({'sig': n, 'esc': int(e), 'color': COL.get(n, '#8a8f98')})
D = {'actualizado': t.strftime('%Y-%m-%dT%H:%M:00Z'), 'escrutado': pct, 'fuente': 'Escrutinio provisional prácticamente completo (datos facilitados al titular de pactómetro.es)', 'partidos': partidos}
if len(sys.argv) > 4: D['participacion'] = float(sys.argv[4].replace(',', '.'))
import os
HP = '/home/claude/site/data/directo_historial.json'
hist = json.load(open(HP)) if os.path.exists(HP) else []
hist = [x for x in hist if x['h'] != sys.argv[2]] + [{'h': sys.argv[2], 'e': pct, 'esc': {p['sig']: p['esc'] for p in partidos}}]
json.dump(hist, open(HP, 'w', encoding='utf-8'), ensure_ascii=False)
D['historial'] = hist
json.dump(D, open('/home/claude/site/data/directo.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(sum(p['esc'] for p in partidos), 'escaños asignados')
