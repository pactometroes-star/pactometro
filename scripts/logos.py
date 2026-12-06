"""Logos de los partidos para la web.

Lee los originales que manda el titular (site/brand/partidos/original/), recorta el símbolo cuando el logo trae
además el nombre en letra pequeña (a 28 px no se leería), quita márgenes y los guarda en WebP dentro de una caja de
168 × 84 px (tres veces la caja de la web, 56 × 28) en site/logos/. Escribe site/logos/logos.json con el ancho, el
alto y si el logo es transparente (en modo oscuro se pone sobre un cuadrado blanco para que se vea).

No se dibuja ni se retoca ningún logo: solo se recorta el original y se escala.
Uso: python3 scripts/logos.py
"""
import json, os
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ORIG = os.path.join(RAIZ, 'site', 'brand', 'partidos', 'original')
SALIDA = os.path.join(RAIZ, 'site', 'logos')
CAJA = (168, 84)

# Recortes: 'alfa' = lo no transparente; una función = máscara de color del símbolo; una tupla = caja fija en píxeles.
verde = lambda r, g, b, a: a > 40 and g > r + 40 and g > b + 20
naranja = lambda r, g, b, a: a > 40 and r > 190 and 50 < g < 170 and b < 100
saturado = lambda r, g, b, a: a > 40 and max(r, g, b) - min(r, g, b) > 70
rojo = lambda r, g, b, a: a > 40 and r > 140 and g < 100 and b < 100
no_amarillo = lambda r, g, b, a: abs(r - 255) + abs(g - 191) + abs(b - 65) > 90
no_amarillo_do = lambda r, g, b, a: abs(r - 255) + abs(g - 206) + abs(b - 0) > 120
no_blanco = lambda r, g, b, a: a > 40 and r + g + b < 720

LOGOS = {
    'pp': {'src': 'pp.png'},
    'psoe': {'src': 'psoe.png'},
    'vox': {'src': 'vox.png'},
    'erc': {'src': 'erc.png', 'mascara': no_amarillo, 'margen': .16},          # el logo sobre su amarillo, sin tanto margen
    'frente-amplio': {'src': 'frente-amplio.png'},
    'eh-bildu': {'src': 'eh-bildu.png', 'ampliar': .07},                      # un poco más de fondo verde a los lados
    'junts': {'src': 'junts.png'},
    'adelante-andalucia': {'src': 'adelante-andalucia.png', 'mascara': verde},  # la estrella
    'compromis': {'src': 'compromis.jpg', 'mascara': naranja},                # el cuadrado naranja
    'bng': {'src': 'bng.png', 'borrar': (0, 1120, 700, 1373)},              # sin el nombre en letra pequeña de debajo
    'eaj-pnv': {'src': 'eaj-pnv.png', 'mascara': saturado},                   # el círculo rojo y verde
    'coalicion-canaria': {'src': 'coalicion-canaria.png'},
    'upn': {'src': 'upn.png', 'mascara': rojo},                               # el símbolo rojo
    'podemos': {'src': 'podemos.png', 'caja': (0, 0, 960, 960)},              # el cuadrado morado
    'psc': {'src': 'psc.png', 'fondo': True},                                # cuadrado rojo: no necesita fondo blanco en modo oscuro
    'mas-madrid': {'src': 'mas-madrid.png', 'caja': (0, 0, 420, 585)},        # la M
    'democracia-ourensana': {'src': 'democracia-ourensana.png', 'mascara': no_amarillo_do, 'margen': .08},  # sin tanto margen amarillo
    'comuns-sumar': {'src': 'comuns-sumar.png'},                                # el cuadrado entero
    'cup': {'src': 'cup.png'},
    'alianca-catalana': {'src': 'alianca-catalana.png'},
    'nueva-canarias': {'src': 'nueva-canarias.png'},
    'asg': {'src': 'asg.webp'},                                                # la G reducida (el completo está en asg-completo.png)
    'ahi': {'src': 'ahi.png', 'borrar': (250, 78, 500, 214)},                  # el símbolo, sin el nombre de la derecha
    'celanova-decide': {'src': 'celanova-decide.png'},
    'compostela-aberta': {'src': 'compostela-aberta.jpg', 'mascara': no_blanco, 'margen': .04},   # JPG con fondo blanco: se recorta al bocadillo
    # Andalucía (6-XII-2026)
    'por-andalucia': {'src': 'por-andalucia.png'},                                 # entero: los arcos y el nombre
    'ciudadanos': {'src': 'ciudadanos.png', 'caja': (0, 0, 998, 826)},             # el bocadillo, sin «Ciudadanos» debajo
    'iu-andalucia': {'src': 'iu-andalucia.png'},                                   # IU Andalucía: el bocadillo con el sol
    'partido-andalucista': {'src': 'partido-andalucista.png', 'caja': (0, 0, 330, 322)},   # la mano y «PA», sin «andalucistas»
    'andalucia-por-si': {'src': 'andalucia-por-si.jpg', 'caja': (139, 67, 353, 249), 'fondo': True},   # la «a» sobre su verde, sin el nombre
    'ucd': {'src': 'ucd.png', 'caja': (0, 0, 330, 204)},                           # el círculo, sin el nombre
    'alianza-popular': {'src': 'alianza-popular.png', 'caja': (0, 0, 1280, 553)},  # «ap», sin «Alianza Popular» debajo
}


def bbox_mascara(im, f):
    w, h = im.size; px = im.load()
    xs, ys = [], []
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            if f(*px[x, y]):
                xs.append(x); ys.append(y)
    return (max(0, min(xs) - 2), max(0, min(ys) - 2), min(w, max(xs) + 3), min(h, max(ys) + 3))


def procesa(id_, cfg):
    im = Image.open(os.path.join(ORIG, cfg['src'])).convert('RGBA')
    if 'caja' in cfg:
        im = im.crop(cfg['caja'])
    if 'borrar' in cfg:
        im.paste((0, 0, 0, 0), cfg['borrar'])
    if 'mascara' in cfg:
        x0, y0, x1, y1 = bbox_mascara(im, cfg['mascara'])
        m = cfg.get('margen', 0)
        if m:
            dx, dy = int((x1 - x0) * m / 2), int((y1 - y0) * m)
            x0, y0, x1, y1 = max(0, x0 - dx), max(0, y0 - dy), min(im.width, x1 + dx), min(im.height, y1 + dy)
        im = im.crop((x0, y0, x1, y1))
    bb = im.getchannel('A').getbbox()
    if bb:
        im = im.crop(bb)
    if cfg.get('ampliar'):
        px = im.getpixel((2, im.height // 2)); dx = int(im.width * cfg['ampliar'] / 2)
        lienzo = Image.new('RGBA', (im.width + 2 * dx, im.height), px); lienzo.paste(im, (dx, 0), im); im = lienzo
    # transparente si una parte apreciable del borde deja ver el fondo
    borde = [im.getpixel((x, y))[3] for x in range(0, im.width, max(1, im.width // 40)) for y in (0, im.height - 1)]
    borde += [im.getpixel((x, y))[3] for y in range(0, im.height, max(1, im.height // 40)) for x in (0, im.width - 1)]
    transparente = sum(1 for a in borde if a < 200) > len(borde) * .1 and not cfg.get('fondo')
    escala = min(CAJA[0] / im.width, CAJA[1] / im.height)
    im = im.resize((max(1, round(im.width * escala)), max(1, round(im.height * escala))), Image.LANCZOS)
    im.save(os.path.join(SALIDA, id_ + '.webp'), 'WEBP', quality=92, method=6)
    return [im.width, im.height, transparente]


def main():
    os.makedirs(SALIDA, exist_ok=True)
    datos = {id_: procesa(id_, cfg) for id_, cfg in LOGOS.items()}
    json.dump(datos, open(os.path.join(SALIDA, 'logos.json'), 'w'), sort_keys=True)
    for k, v in sorted(datos.items()):
        print(f'{k:20s} {v[0]:4d} × {v[1]:3d}  {"transparente" if v[2] else "con fondo"}  {os.path.getsize(os.path.join(SALIDA, k + ".webp"))} B')


if __name__ == '__main__':
    main()
