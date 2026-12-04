"""Social preview images (og:image, 1200 × 630) for pages that are shared on their own: the 29-N results (file
og-encuesta.png, the old poll address) and the pact simulator. Rendered with the site's own fonts and logo. Run: python3 scripts/og_imagenes.py
(writes site/brand/out/og-encuesta.png and og-simulador.png; build_dist.py copies them to /img/)."""
import asyncio, os
from playwright.async_api import async_playwright

SITE = '/home/claude/site'
OUT = os.path.join(SITE, 'brand', 'out')
F = 'file://' + os.path.join(SITE, 'fonts')
LOGO = 'file://' + os.path.join(OUT, 'logo.png')

# Mismo diseño que la web: papel blanco, tinta negra, Archivo ancha en el titular y el color solo en el logo.
BASE = f'''<!doctype html><html lang="es"><head><meta charset="utf-8"><style>
@font-face{{font-family:Archivo;font-weight:100 900;font-stretch:62% 125%;src:url({F}/archivo-latin-wdth-normal.woff2) format('woff2')}}
html,body{{margin:0;width:1200px;height:630px;overflow:hidden}}
body{{background:#fff;color:#000;font-family:Archivo,sans-serif;box-sizing:border-box;padding:64px 72px 44px;display:flex;flex-direction:column}}
.k{{font-weight:600;font-size:26px;color:#4d5560}}
h1{{font-weight:800;font-stretch:125%;font-size:88px;line-height:.96;letter-spacing:-.03em;margin:22px 0 0}}
p{{font-weight:500;font-size:30px;line-height:1.35;color:#2c3239;margin:26px 0 0;max-width:1000px}}
.pie{{margin-top:auto;display:flex;align-items:center;justify-content:space-between;border-top:3px solid #000;padding-top:22px}}
.pie img{{height:44px}}
.pie span{{font-weight:700;font-size:26px}}
</style></head><body>__CUERPO__</body></html>'''

IMAGENES = {
    'og-encuesta.png': '''<div class="k">Elecciones generales del 29 de noviembre de 2026</div>
<h1>Resultados<br>del 29-N</h1>
<p>Votos, escaños y participación en cada provincia, y quién puede gobernar con los nuevos diputados.</p>
<div class="pie"><img src="__LOGO__" alt=""><span>pactometro.es/29n/resultados</span></div>''',
    'og-simulador.png': '''<div class="k">Simulador de pactos del Congreso</div>
<h1>¿Qué pactos suman<br>176 escaños?</h1>
<p>Reparte los 350 escaños como creas que quedarán y comprueba qué mayorías permiten la investidura.</p>
<div class="pie"><img src="__LOGO__" alt=""><span>pactometro.es/congreso/simulador</span></div>''',
}


async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1200, 'height': 630})
        for nombre, cuerpo in IMAGENES.items():
            # file:// page, so the fonts and the logo (file:// too) can load
            tmp = os.path.join(OUT, '_og_tmp.html')
            open(tmp, 'w', encoding='utf-8').write(BASE.replace('__CUERPO__', cuerpo.replace('__LOGO__', LOGO)))
            await pg.goto('file://' + tmp)
            await pg.evaluate('document.fonts.ready')
            ok = await pg.evaluate("[document.fonts.check('800 88px Archivo'), document.querySelector('.pie img').naturalWidth]")
            print(nombre, 'fuentes y logo:', ok)
            os.remove(tmp)
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=os.path.join(OUT, nombre), type='png')
            print('escrita', os.path.join(OUT, nombre))
        await b.close()

asyncio.run(main())
