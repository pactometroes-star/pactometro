"""Pone en data/directo.json el resultado oficial (provisional) del Ministerio del Interior. Uso: python3 directo_oficial.py congreso.json"""
import sys, json
sys.path.insert(0, '/home/claude/scripts/oficial29n')
from partidos import fila
D = json.load(open(sys.argv[1], encoding='utf-8')); E = D['espana']; P = E['participacion']
ruta = '/home/claude/site/data/directo.json'; old = json.load(open(ruta, encoding='utf-8'))
partidos = []
for sig, esc, votos, pct in E['r']:
    if esc == 0 and pct < 0.1: continue
    f, k = fila(sig, votos, esc)
    partidos.append({'sig': f[0], 'nom': f[1], 'esc': esc, 'votos': votos, 'color': f[2]})
nuevo = {'actualizado': '2026-11-30T03:23:00Z', 'escrutado': E['totalizado'], 'participacion': P['part'],
         'fuente': 'Ministerio del Interior: resultados provisionales (informe del 30-11-2026, 99,99 % escrutado)', 'oficial': True,
         'votantes': P['votantes'], 'blancos': P['blancos'], 'nulos': P['nulos'], 'validos': P['validos'],
         'partidos': partidos, 'historial': old.get('historial', [])}
json.dump(nuevo, open(ruta, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(sum(p['esc'] for p in partidos), [(p['sig'], p['esc']) for p in partidos if p['esc']])
