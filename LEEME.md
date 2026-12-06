# pactómetro.es: cómo ponerla en marcha

Titular de la web y del dominio: **Javier Pereiro Pérez** · Contacto: **pactometroes@gmail.com**

Este ZIP tiene tres cosas:

| Archivo | Qué es |
|---|---|
| `pactometro.es/` | La web completa. Es la carpeta que se sube al alojamiento |
| `LEEME.md` | Esta guía |
| `encuesta-google-apps-script.gs` | El programa que guarda las respuestas de la encuesta en una hoja de Google (paso 4) |

Dentro de `pactometro.es/`:

| Archivo | Qué es |
|---|---|
| `index.html` | La web: portada con buscador, pactómetros de todas las instituciones, encuesta, histórico, comparador, fuentes y aviso legal |
| `config.js` | Configuración de la encuesta: aquí va la dirección de tu hoja de Google (paso 4) |
| `data/` | Datos electorales. `data/mun/` tiene un archivo por provincia con todos sus municipios de 1979 a 2023 |
| `img/`, `favicon.ico`, `site.webmanifest` | Logotipos, icono de la pestaña e iconos para móvil |
| `CNAME`, `robots.txt`, `sitemap.xml` | Dominio para GitHub Pages e indexación en buscadores |

La web no necesita servidor ni base de datos: sirve cualquier alojamiento de páginas estáticas.

## 1. Registra el dominio a tu nombre

El 8 de octubre de 2026 ni `pactómetro.es` ni `pactometro.es` estaban registrados.

1. Elige un agente registrador acreditado para .es (la lista oficial está en dominios.es, de Red.es). Dos opciones españolas:
   - **DonDominio**: unos 7 € al año, tanto el alta como la renovación.
   - **Dinahosting** (empresa de Santiago de Compostela): unos 10 € el primer año y unos 14 € las renovaciones.

   Son precios orientativos de octubre de 2026: comprueba el precio final, con IVA, al comprar.
2. Busca `pactómetro.es`. Si el buscador no admite la tilde, escribe `xn--pactmetro-86a.es`: es el mismo dominio.
3. Registra también `pactometro.es` (sin tilde), porque mucha gente lo escribirá así, y redirígelo al principal.
4. Titular: **Javier Pereiro Pérez**, con tu DNI. Correo de contacto: **pactometroes@gmail.com**. Comprueba que el titular eres tú y no el registrador: eso es lo que te da la propiedad del dominio.

## 2. Publica la web (gratis)

Puedes publicarla ya, antes de tener el dominio: tendrá una dirección provisional gratuita.

**GitHub Pages (recomendado)**

Es gratis, aguanta bien los picos de visitas (100 GB de tráfico al mes) y, si conectas tu cuenta de GitHub a Claude, puedo subir yo los cambios y la web se actualiza sola.

1. Crea una cuenta en github.com con pactometroes@gmail.com.
2. Pulsa *New repository*, llámalo `pactometro`, márcalo como *Public* y pulsa *Create repository*.
3. Pulsa *uploading an existing file*. Abre la carpeta `pactometro.es` en tu ordenador, selecciona todo lo que hay dentro (también las carpetas `data` e `img`) y arrástralo a la página. Pulsa *Commit changes*.
4. Ve a *Settings → Pages*. En *Branch* elige `main` y `/ (root)` y pulsa *Save*. En uno o dos minutos la web estará en `https://tu-usuario.github.io/pactometro/`.
5. Cuando tengas el dominio, en esa misma pantalla escribe `pactometro.es` en *Custom domain* y pulsa *Save*. Cuando lo permita, marca *Enforce HTTPS*.

**Cloudflare Pages (alternativa, con tráfico ilimitado)**

También es gratis y no limita el tráfico, pero para usar el dominio tienes que pasar su DNS a Cloudflare (cambiar los dos «servidores de nombres» en el registrador). Pasos: crea una cuenta en cloudflare.com, añade el dominio y copia sus dos servidores de nombres en el registrador. Después ve a *Workers & Pages → Create → Pages → Upload assets*, arrastra la carpeta `pactometro.es` y, en *Custom domains*, añade el dominio.

**Por qué no Netlify:** para las cuentas nuevas (desde septiembre de 2025), su plan gratuito funciona con 300 créditos al mes. Cada publicación gasta 15 y cada GB de tráfico 20, y cuando se acaban la web queda en pausa hasta el mes siguiente. Es un riesgo en una noche electoral.

## 3. Apunta el dominio al alojamiento

Con **GitHub Pages**, en el panel de DNS de tu registrador:

- Cuatro registros `A` para `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153` y `185.199.111.153`.
- Un registro `CNAME` para `www` → `tu-usuario.github.io`.

Con **Cloudflare Pages** no hace falta: basta con el cambio de servidores de nombres del paso anterior.

Si registraste también `pactometro.es` (sin tilde), configura en el registrador una redirección de ese dominio a `https://pactómetro.es`.

Comprueba estas direcciones en la ayuda del servicio antes de guardarlas, por si han cambiado. Los cambios tardan de minutos a unas horas, y el HTTPS se activa gratis cuando el dominio ya apunta al alojamiento.

## 4. Activa la encuesta del 29-N (10 minutos)

**Horario:** la encuesta se abre en cuanto `config.js` tiene la URL de la hoja y admite respuestas hasta el **domingo 22 de noviembre a las 20:00** (hora peninsular). Mientras `config.js` esté vacío no sale en el menú. Después de las 20:00 del 22 muestra «Encuesta cerrada». La hoja de Google también rechaza cualquier respuesta fuera de ese plazo, aunque alguien tenga mal la hora de su ordenador.

Las respuestas se guardan en una hoja de cálculo privada de tu cuenta de Google. Nadie más puede verla, y la web nunca muestra el recuento.

1. Entra en Google Drive con **pactometroes@gmail.com** y crea una hoja de cálculo nueva. Llámala «Encuesta 29-N».
2. En la hoja, abre **Extensiones → Apps Script**. Borra lo que aparece y pega todo el contenido de `encuesta-google-apps-script.gs`. Pulsa el icono de guardar.
3. En la lista de funciones de arriba elige **configurar** y pulsa **▶ Ejecutar**. Google pedirá permiso: elige tu cuenta y, si sale «Google no ha verificado esta aplicación», pulsa *Configuración avanzada → Ir a… (no seguro)* y luego *Permitir*. Es normal: la aplicación es tuya y solo escribe en esta hoja.
4. Pulsa **Implementar → Nueva implementación**. En el engranaje elige **Aplicación web**. Pon *Ejecutar como: Yo* y *Quién tiene acceso: Cualquier usuario*. Pulsa *Implementar* y copia la **URL de la aplicación web** (termina en `/exec`).
5. Pega esa URL entre las comillas de `encuestaURL: ''` en el archivo `config.js` de la web. En GitHub: abre `config.js` en el repositorio, pulsa el lápiz, pega la URL y pulsa *Commit changes*. (O mándame la URL y lo dejo hecho yo.)
6. Haz una prueba antes del 22: abre tu web añadiendo `#encuesta-prueba` al final de la dirección (por ejemplo, `https://pactometro.es/#encuesta-prueba`) y envía una respuesta. En unos segundos debe aparecer una fila en la pestaña «Pruebas», que no cuenta en el recuento. Esa dirección de prueba funciona cualquier día.

**Dónde ver los resultados:** en esa hoja. La pestaña «Respuestas» tiene una fila por respuesta (fecha con la hora redondeada, intención de voto, recuerdo de voto del 23-J y provincia). La pestaña «Recuento» tiene los totales y los cruces por provincia y por recuerdo de voto: actualízala con el menú **Encuesta 29-N → Actualizar recuento**. También puedes descargar la hoja (*Archivo → Descargar*) y pasármela para analizarla.

**Si cambias el script** más adelante, en Apps Script usa *Implementar → Gestionar implementaciones → editar → Versión: nueva versión*. Así se mantiene la misma URL.

**Versión 2 del script (14-10-2026):** solo guarda respuestas que llegan con la casilla de consentimiento marcada, comprueba que la provincia y el recuerdo de voto son opciones de la web, manda a la pestaña «Revisar» las intenciones de voto que no reconoce (sin contarlas) y limita las respuestas por minuto. Si cambia la lista de partidos de la encuesta, hay que cambiar también la lista `INTENCIONES` del script y volver a implementarlo; si no, esas respuestas irán a «Revisar».

**Conservación:** la política de privacidad dice que las respuestas individuales se borran como tarde el **31 de mayo de 2027**. Usa el menú *Encuesta 29-N → Borrar respuestas individuales…*: guarda los totales en «Recuento» y vacía el resto.

**Antes de publicar resultados, ten en cuenta la ley electoral:**
- No se pueden publicar ni difundir encuestas electorales los cinco días anteriores a la votación, del 24 al 28 de noviembre (art. 69.7 de la LOREG). Con la encuesta cerrada el domingo 22 a las 20:00, el último día para publicar sus resultados es el lunes 23.
- Una encuesta publicada en periodo electoral debe ir acompañada de su ficha técnica: quién la ha hecho, sus características técnicas y el texto íntegro de las preguntas. La Junta Electoral Central vigila el cumplimiento.
- Es una encuesta abierta (responde quien quiere), así que conviene presentarla como no representativa y no como una estimación de voto.

## 5. Cambios en la web

Pídemelos en el chat de Claude (en el mismo o en uno nuevo, pegando el enlace de la página publicada).

- **Con tu GitHub conectado a Claude:** subo yo los cambios al repositorio y la web se actualiza sola en uno o dos minutos.
- **Sin conectarlo:** te paso un ZIP nuevo y subes los archivos cambiados al repositorio (*Add file → Upload files*), o en Cloudflare Pages vuelves a arrastrar la carpeta.

## 6. Datos que habrá que actualizar

- **Candidaturas del 29-N:** están en `data/candidaturas.json` (ver el apartado 10). Desde el 28-10-2026 son las presentadas que publicó el BOE; las proclamadas salen en el BOE del 3 de noviembre y entonces se revisan también la encuesta y la versión del script.
- **Resultados del 29-N:** cuando el Ministerio del Interior publique los resultados oficiales, se añaden al Congreso y al histórico.
- **Municipales y autonómicas de mayo de 2027:** mismo procedimiento con los nuevos ficheros oficiales.

## 7. Derechos, aviso legal y seguridad

- El diseño, el código y la recopilación de datos son © 2026 Javier Pereiro Pérez. La web lo indica en el pie y en las páginas «Aviso legal», «Privacidad» y «Cookies».
- La web no usa cookies. Si algún día añades publicidad o analítica, antes hay que poner un gestor de consentimiento (con botón de rechazar), actualizar la política de cookies y añadir al aviso legal tu NIF y un domicilio.
- `index.html` lleva una política de seguridad de contenidos (CSP): el navegador solo ejecuta el código de la propia web y la encuesta solo puede enviar datos a Google Apps Script. Si añades un script externo (publicidad, analítica, un mapa…), hay que añadir su dominio a esa política o no funcionará.
- Las páginas no funcionan dentro de un marco (iframe) de otra web, para que nadie pueda superponer la encuesta o el simulador en su página y engañar a quien pulse (*clickjacking*): enseñan un aviso con el enlace para abrirla. Solo el widget (`/widget/`) se puede insertar.
- `/.well-known/security.txt` dice dónde avisar de un fallo de seguridad (pactometroes@gmail.com). Caduca el **30 de septiembre de 2027**: antes de esa fecha hay que cambiar `Expires` en `scripts/build_dist.py` (como mucho, un año más).
- Los resultados oficiales proceden del Ministerio del Interior y del Congreso de los Diputados; hay que citar siempre la fuente, como ya hace la web.
- Los escaños del Congreso de 1989 y 1993 proceden del proyecto *listas-electorales* (licencia CC BY 4.0), que exige atribución; ya figura en «Fuentes».
- Si algún día pones publicidad o cobras por algo en la web, la Ley 34/2002 (LSSI) obliga a añadir tu NIF y un domicilio en el aviso legal.

## 8. Páginas, compartir, widget y noche electoral (desde el 22-10-2026)

**Una dirección por página.** Cada institución tiene su propia dirección, con título, descripción y los datos en texto para Google:
`/congreso/`, `/congreso/1982/`, `/parlamento/galicia/`, `/diputacion/lugo/`, `/ayuntamiento/lugo/`, `/provincia/lugo/`, `/29n/`, `/29n/programas/`, `/29n/resultados/`…
Son más de 8.300 páginas. Los enlaces antiguos con almohadilla (`pactometro.es/#encuesta`, `#mun-27028`) siguen funcionando: llevan a la dirección nueva.

- **Search Console:** en «Sitemaps», vuelve a enviar `sitemap.xml` (ahora tiene todas las direcciones). Google tarda unos días o semanas en indexarlas.
- **Programas electorales:** la lista está en `data/programas.json` (estado, fecha y enlaces oficiales). Se actualiza a medida que los partidos los publiquen.

**Compartir.** Cada pactómetro tiene un botón «Compartir»: enlace con la coalición marcada (en el simulador, también los escaños), WhatsApp, Telegram, X, Bluesky, LinkedIn, correo, una imagen PNG de 1200 × 630 y el código para insertar el pactómetro en otra web.

**Widget para otras webs.** `https://pactometro.es/widget/?i=…` muestra el hemiciclo de cualquier institución (y la coalición, si se indica). No usa cookies. El código para copiarlo sale en «Compartir → Insertar en tu web». Ejemplos:
`?i=congreso`, `?i=mun-27028&si=PP,BNG`, `?i=auto-galicia`, `?i=directo` (resultados de la noche electoral).

**Noche electoral (29-N).** La página `/29n/resultados/` y el widget `?i=directo` leen la pestaña «Directo» de la hoja de Google de la encuesta y se actualizan solos cada minuto a partir de las 20:00.

1. Antes del 29-N: pega la **versión 3** de `encuesta-google-apps-script.gs` en Apps Script y publica una nueva versión (*Implementar → Gestionar implementaciones → editar → Versión: nueva versión*). La URL no cambia.
2. Recarga la hoja y usa el menú *Encuesta 29-N → Preparar la pestaña Directo (noche electoral)*.
3. La noche del 29-N: escribe en la pestaña «Directo» el porcentaje escrutado (B1), la participación (B2) y, desde la fila 7, cada candidatura con sus escaños (y, si quieres, sus votos). La web lo muestra en menos de un minuto; la hora se pone sola.

Si la conexión automática con los datos del Ministerio está disponible, se podrá rellenar la pestaña sola (los datos en directo del Ministerio solo se entregan a medios acreditados que lo pidieran antes del 28 de octubre).


## 9. Mapa electoral (desde el 22-10-2026)

`/mapa/` es un mapa interactivo de España con cuatro niveles: **General** (Congreso por provincias, elecciones generales desde 1977, menos 1989 y 1993, que no tienen datos por provincia), **Comunidades** (últimas elecciones de cada parlamento o la situación tras las autonómicas de cada mayo desde 1983), **Provincias** (diputaciones, juntas generales y, en Canarias y Baleares, un cabildo o un consell por isla, desde 1987) y **Ayuntamientos** (los 8.131 municipios, municipales desde 1979). Cada lugar lleva el color de la candidatura con más escaños (si empatan, la más votada); la opción «Solo mayorías absolutas» deja en gris el resto. Al pulsar un lugar se ve su resultado y el enlace a su página. La dirección guarda lo que se está viendo, así que se puede compartir: `/mapa/?nivel=ayuntamientos&id=27028`, `/mapa/?nivel=ayuntamientos&prov=27`, `/mapa/?eleccion=1982`, `/mapa/?nivel=comunidades&id=11`.

- **Límites:** Instituto Geográfico Nacional (CC BY 4.0) en la versión simplificada de *es-atlas* (MIT). La atribución figura bajo el mapa y en «Fuentes».
- **Ficheros:** `data/mapa/espana.json` (comunidades, provincias e islas, 135 KB) y `data/mapa/municipios.json` (1,1 MB; solo se descarga al abrir el nivel de ayuntamientos) los genera `scripts/mapa.mjs` (Node, con los paquetes `es-atlas`, `d3-geo`, `d3-composite-projections`, `topojson-client` y `topojson-simplify`); solo hay que volver a generarlos si cambian los municipios. Los ganadores de cada municipal (`data/mapa/ayto-AAAA.json`) los escribe `build_dist.py` con los datos de `data/mun/`.
- **Nuevas elecciones:** las generales del 29-N aparecerán solas en el nivel General cuando se añadan a `generales.json` con sus resultados por provincia; las municipales de 2027 necesitan añadir el año a `MUNICIPALES` en el código.
- **Familias políticas:** el mapa colorea por familia. La regla de Compromís solo vale ya para las listas valencianas («Compromiso por…» o «Compromís amb Formentera» son otras candidaturas); `scripts/corregir_compromis.py` aplicó la corrección a los datos.

## 10. Candidaturas del 29-N (desde el 28-10-2026)

`data/candidaturas.json` alimenta «Quién se presenta» en `/29n/` y la tabla «Candidaturas al Congreso el 29-N» de cada página de provincia (`/provincia/…/`).

- `congreso`, `solos` y `senado`: coaliciones al Congreso, quién va por su cuenta y pactos para el Senado, con sus fuentes.
- `provincias`: para cada circunscripción (código INE, `"01"`–`"52"`), la lista de candidaturas presentadas según el BOE del 28-10-2026 (BOE-A-2026-22607), con los cabezas de lista del BOE. En cada una, `s` son las siglas, `n` el nombre completo, `f` la familia (para el color), `c` el cabeza de lista y `nota` una aclaración (por ejemplo, una candidatura inadmitida); `a: 1` marcaría un cabeza de lista anunciado por el partido y no comprobado en el BOE (sale con asterisco). Se ordenan así: primero las de los partidos con diputados en el Congreso saliente y después el resto por orden alfabético. Los genera `scripts/candidaturas_29n/` (`build_cand_boe.py` con el texto del BOE en `boe_congreso.json` y `write_json.py`).
- **Encuesta:** en cada provincia solo salen las candidaturas que se presentan allí (`ENC.partidos` en el código: `p` = solo en esas provincias, `sin` = en todas menos esas, `alias` = el nombre que usan allí). Si se añade una opción, hay que añadirla también a `INTENCIONES` en `encuesta-google-apps-script.gs` (versión 5: Teruel Existe y Soria ¡Ya!, que se guarda como «Soria Ya» porque la hoja no admite signos de exclamación) y publicar una nueva versión del script.
- **3 de noviembre:** el BOE publica las candidaturas proclamadas. Entonces se sustituyen las presentadas por las proclamadas y se quitan las que no se hayan proclamado.

## 11. Buscadores y difusión (desde el 30-10-2026)

**Palabras clave.** Los títulos, las descripciones y los textos de las páginas principales usan las búsquedas habituales: «calculadora de pactos», «simulador de pactos», «calculadora de mayorías», «mayoría absoluta», «calculadora D'Hondt», «candidatos al Congreso por [provincia]», «encuesta elecciones generales» y, en los municipios, «concejales» y «elecciones municipales». No hace falta la etiqueta `meta keywords`: Google la ignora desde 2009. Tampoco conviene repetir palabras clave sin sentido: Google lo penaliza.

- **Calculadora D'Hondt:** tiene su propia página, `/calculadora-dhondt/`, con la barrera del 3 % (Congreso), del 5 % (municipales) o sin barrera. También sigue en `/29n/`.
- **Preguntas frecuentes:** las de la portada, el simulador y la calculadora D'Hondt están en `data/faq.json`. Salen en la página y van también como datos estructurados (`FAQPage`), igual que `WebApplication` en las herramientas. Los textos de las entradillas del simulador y de la calculadora están dos veces, en `scripts/paginas.py` (página estática) y en el código (`SIMULADOR_LEDE`, `DHONDT_LEDE`, `DHONDT_PASOS`): si se cambian, hay que cambiarlos en los dos sitios.
- **Imágenes para redes:** la encuesta y el simulador tienen su propia imagen al compartirlos (`og-encuesta.png`, `og-simulador.png`). Las genera `scripts/og_imagenes.py`; si cambia el texto, se vuelve a ejecutar.
- **Encuesta:** tiene botones para compartirla antes de responder y en la confirmación (WhatsApp, Telegram, X, Facebook, Bluesky, correo, copiar el enlace y, en el móvil, el menú de compartir del sistema). Desaparecen solos cuando la encuesta se cierra.
- **Search Console:** después de cada cambio grande, vuelve a enviar `sitemap.xml`. En «Rendimiento» se ve qué búsquedas traen visitas; con eso se pueden ajustar los títulos.

## 12. Encuesta del CIS (desde el 14-11-2026)

`data/cis.json` es la encuesta que muestran el simulador del 29-N (`/congreso/simulador/`, como punto de partida), la demostración de la portada, la tabla «Con la última encuesta del CIS» de cada provincia y el widget `?i=cis`. **Solo se muestra la última**: desde el 12-11-2026 es el estudio preelectoral n.º 3584 (campo del 7 al 30 de octubre, 45.074 entrevistas). La anterior, el barómetro de octubre (3582), se conserva en `scripts/cis3584/cis_3582_anterior.json` solo como archivo.

- **De dónde salen los datos:** los porcentajes y las horquillas de escaños son los del PDF «Estimación de voto» del CIS (`3584_estimacion-pdf`). Las horquillas de las 52 circunscripciones están en `scripts/cis3584/horquillas_provincias.json` y se comprobaron una a una contra el PDF.
- **Escaños de partida:** el CIS no da un reparto concreto, sino horquillas (percentiles 5-95). `scripts/cis3584/reparto_central.py` elige, por programación entera, el reparto que respeta todas las horquillas provinciales y nacionales, suma los escaños de cada provincia y queda más cerca de los centros. Después, `python3 scripts/cis_proyeccion.py` genera `data/cis.json`.
- **Veda:** del 24 al 28 de noviembre (artículo 69.7 de la LOREG) la web oculta sola toda la encuesta; no hay cifras del CIS en el HTML estático.
- **Siguiente encuesta:** pega las horquillas y la tabla nacional del nuevo PDF en esos dos ficheros, vuelve a ejecutar los scripts, compila y publica. Si cambian las candidaturas con horquilla, hay que tocar `COLS` y `EST` en `reparto_central.py`.

## 13. Resultado de la encuesta 29-N (22-XI-2026)
- Cierre automático el 22-XI a las 20:00 (ENC.cierre). Al cerrar, /encuesta/ muestra el resultado: imagen `img/encuesta-resultado-29n.png`, tabla y ficha técnica (`bloqueResultadoEnc`, constante `ENC_RES` en pactometro.html).
- Método: `scripts/encuesta_final.py` (pesos por CCAA, mezcla con el CIS 3584, K=40, mínimo 30 respuestas por territorio, tope ±30 % sobre el 23-J para partidos territoriales, rangos bootstrap 300) y `scripts/encuesta_hemiciclo.py` (imagen). Datos: 281 respuestas (265 válidas), PDF exportado el 22-XI.

## 14. CIS retirado de la web (30-XI-2026)
- Se quitó todo lo del CIS (panel, tablas, base del simulador, tabla provincial, widget `?i=cis`, textos y FAQ). `data/cis.json` ya no se publica; copia en fuente-repo/datos/cis.json y scripts/cis3584/.
- El simulador arranca con «Resultado del 29-N» (de directo.json). El widget `?i=cis` y `?i=congreso-simulador` enseñan ahora el resultado del 29-N. La demo de la portada (pactómetro) muestra el escrutinio del 29-N.

## 15. Resultados oficiales del 29-N (informe del Ministerio del Interior, 2-XII-2026)
- Fuente: «Informe Resultados Provisionales Congreso y Senado» (PDF de 1.898 páginas, 30-11-2026 04:23). Texto con `pdftotext -layout`.
- Scripts en `scripts/oficial29n/`: `parse_congreso.py` (España, 19 CCAA y 52 provincias; comprueba sumas y que D'Hondt da los mismos escaños), `parse_senado.py` (España, CCAA y 60 circunscripciones con candidatos; electos = los más votados), `parse_municipios.py` (8.131 municipios + 92 distritos de 7 ciudades; las sumas cuadran con cada provincia), `casar_municipios.py` (nombre → INE; `MANUAL` para los renombrados), `partidos.py` (siglas → clave/familia/color), `integrar.py` (escribe los datos) y `directo_oficial.py` (data/directo.json).
- Datos: `generales.json` → `congreso['2026']` (con `ultimo`, censo y votantes por provincia) y `senado['2026']`; `data/29n.json` (análisis: cambio desde 2023, participación, escaños más ajustados, CCAA, Senado con electos); `data/mun29n/PP.json` (votos al Congreso por municipio y distritos).
- Web: `/congreso/` es ahora el 29-N (`ULT_GEN` en app; `self.ULT` en paginas.py) y el 23-J pasa a `/congreso/2023/`. Provincias con resultado, último escaño y senadores; municipios con su resultado (y distritos en Madrid, Barcelona, Valencia, Sevilla, Zaragoza, Málaga y Bilbao); `/29n/resultados/` con el análisis; el banner de la portada usa `RESUMEN_29N`.
- Ojo: laSexta agrupaba UPN-PP con el PP y Compromís con Frente Amplio; el gráfico de la noche lo explica. Cuando llegue el escrutinio general (con CERA), repetir: parsear el nuevo informe y `integrar.py`.

## 16. Después del 29-N: fuera la encuesta y lo de la campaña (2-XII-2026)
- Quitados la encuesta (menú, pie, avisos, aviso legal, fuentes; `encVisible`/`encPromo` devuelven false y el código antiguo queda sin uso), los programas, las candidaturas presentadas, el calendario de la campaña (`CAL_29N`), «cómo se vota», el D'Hondt de la página del 29-N y el gráfico de la noche electoral.
- `/encuesta/` y `/29n/programas/` son páginas de redirección (noindex) a `/29n/resultados/` y `/29n/` (`REDIRIGIR` en build_dist.py). La privacidad mantiene el apartado de la encuesta (ya cerrada) mientras se conserven las respuestas (hasta el 31-5-2027).
- `/29n/` es ahora «resultados y formación de gobierno»: resultado, diputados electos (si `29n.json` trae `electos`), senadores electos y `CAL_GOBIERNO` (escrutinio general, constitución de las Cortes el 23-XII, consultas, investidura, art. 99.5).
- Diputados electos: `scripts/oficial29n/electos_congreso.json` (primeros de cada lista del BOE) → `integrar.py` los añade a `29n.json` solo si la provincia está completa.

## 17. Diputados electos del 29-N (3-XII-2026)
- `electos_congreso.json`: los 350 nombres (52 provincias), los N primeros de cada lista según las candidaturas proclamadas (BOE-A-2026-23103, 3-XI-2026) con la corrección BOE-A-2026-23383 (7-XI, Teruel PSOE n.º 1). El texto se leyó en la copia íntegra de derecho.com porque boe.es no respondía a la lectura automática; dos transcripciones independientes, idénticas. Cada lista lleva `literal_boe` y, si hay diferencias con las presentadas, `nota`.
- `integrar.py` corrige dos erratas evidentes de la proclamación con la grafía de las presentadas (`ERRATAS`: «Juán» → «Juan» Cruz Cigudosa, Navarra; «Urrutía» → «Urrutia», Cantabria). «Luís Javier Santamaría Ruíz» (Valencia) se deja así porque figura igual en los dos BOE.
- Pendiente: la segunda corrección BOE-A-2026-24503 (21-XI-2026) no se pudo leer; si cambia algún nombre con escaño, corregirlo en `electos_congreso.json`. Cuando se publique la proclamación oficial de electos, poner `"tipo": "electos"` y la nota cambia sola.
- Presentación: `.e-grid` (rejilla de `details.more`; el abierto ocupa toda la fila) en `/29n/` para diputados y senadores; `.e-electos.e-sw` para las listas con color de partido.

## 18. Portada: lo primero, el pactómetro del 29-N (3-XII-2026)
- `viewInicio` abre con «Pactómetro del 29-N»: el mismo componente `Pactometro` de `/congreso/` (resultado oficial de `G.congreso[ULT_GEN]`), con `compartir: {path: '/congreso/', ruta: 'congreso'}` para que los enlaces y el código de inserción apunten al Congreso. Debajo, enlaces a electos, resultados y simulador.
- Fuera de la portada: el aviso de resultados de arriba, la demo (`DemoCongreso`, borrada) y el calendario de campaña. La banda oscura es ahora «De las urnas al nuevo Gobierno» (`calendarioInicio(ol)` a partir de `CAL_GOBIERNO`; los pasos sin fecha salen como «Sin fecha todavía»).
- El buscador pasa a una segunda sección («¿Quién puede gobernar en tu ayuntamiento?»). La portada estática (paginas.py) sigue el mismo orden.

## 19. Alcaldes por mandato 1979-2023 (3-XII-2026)
- Entrada: los Excel «Alcaldes_Mandato_AAAA_AAAA.xlsx» del Ministerio de Política Territorial (uno por mandato; el 2023-2027 llegará después).
- Proceso (`scripts/alcaldes/`): `leer_excel.py <carpeta> raw.json` → `casar.py <scratch>` (código INE: los ficheros usan PPMMMC y, en algunas provincias y mandatos, PPPMMM; manda el código si existe en la provincia, que se deduce por mayoría; si no, el nombre; quedan fuera 7 municipios de 1979 que ya no existen) → `alcaldes.py casados.json site/data/alc`.
- Nombres (`nombres.py`): erratas de origen («/» = Ñ, «0» = O, «Ã?» y cp850: š = Ü, € = Ç, ¦ = ª), «APELLIDOS, NOMBRE» → «Nombre Apellidos», los ~400 sin coma se orientan por la misma persona en otros mandatos o por la estadística de nombres de pila; una sola grafía por persona y municipio (la más rica) y tildes por diccionario de cada comunidad (palabras que llevan tilde ≥ 90 % de las veces entre los nombres escritos con tildes; en las comunidades sin lengua propia, también el diccionario conjunto al 95 %).
- `data/alc/PP.json`: `{l: [[lista, familia]], m: {ine: [[mandato, nombre, lista, posesión, cese, más_votada]]}}`; `más_votada` compara la familia de la lista del alcalde con la de la candidatura más votada de esas municipales (null si la etiqueta no dice el partido: Otros, Coalición electoral, Comisión gestora, No adscrito, o si ambas son locales).
- Web: caja «Alcaldía del mandato» bajo el pactómetro de cada elección municipal y sección «Alcaldes de X desde 1979» (`#sec-alcaldes`) en la app y en la página estática.
- Para añadir el mandato 2023-2027: poner su Excel con los demás, repetir los tres pasos y reconstruir. Mientras no llegue, va el alcalde de hoy de cada municipio (sección 26).
- (3-XII) Municipios que ya no existen (los 7 de 1979 sin resultados en la web): tabla `EXTINGUIDOS` en `alcaldes.py` (código antiguo → municipio actual, fecha y cómo), con fuente en las «Variaciones de los municipios de España desde 1842» y los reales decretos del BOE. Sus alcaldes van en `m` con el código antiguo y la clave `x` del fichero de la provincia los lista por municipio actual; se muestran en «Antiguos municipios que hoy forman parte de X», dentro de `#sec-alcaldes`.
- (3-XII) Misma persona escrita de varias formas en un municipio («María del Carmen», «Mª Carmen», «Carmen Leite»): `unificar()` en `nombres.py` agrupa (mismos apellidos con una letra de margen, nombres de pila compatibles: iniciales, variantes gallegas/catalanas/vascas, partículas pegadas; o falta el segundo apellido) y nunca junta dos grafías del mismo mandato. Se queda la grafía más repetida (empate: la más larga, luego la más reciente), con «Mª» si alguna lleva María (petición expresa: Cartelle → «Mª Carmen Leyte Coello»), las tildes de las otras grafías y el apellido corriente si el elegido es una errata rara. Se quitan «Don», «Doña», «D.», «Dña.».

## 20. Pactómetro del 29-N con PP + Vox + UPN y mapa por partido que gobierna (3-XII-2026)
- Petición expresa: el pactómetro del 29-N (portada y `/congreso/`) empieza con PP, Vox y UPN-PP a favor (186): `PRESET_29N` / `PRESET_29N_NOTA`.
- Mapa, nivel Comunidades: color del partido del presidente (`data/gobiernos.json`, de `scripts/gobiernos_autonomicos.py`): en «Últimas elecciones», el gobierno de hoy (`autonomicas.json` → `gobierno`); en los demás años, el primer presidente de la legislatura que salió de esa elección (tabla `G`, recopilada; Madrid mayo de 2003 sin investidura: PP en funciones). Ceuta y Melilla: el primer alcalde-presidente de cada mandato (data/alc).
- Mapa, nivel Ayuntamientos: color del partido del primer alcalde del mandato (`data/mapa/alc-AAAA.json`, de `scripts/alcaldes/mapa_alcaldes.py`). Si el registro solo dice «Coalición electoral» u «Otros» y una lista tuvo mayoría absoluta, se usa la familia de esa lista (la ficha lo explica). De partida se abre el último mandato con alcaldes (`ALC_MANDATOS`; desde el 6-XII, 2023, con el alcalde de hoy: sección 26).
- La ficha muestra «Presidencia:» o «Alcaldía:» (y los cambios del mandato); la frase del resultado va sin color. Los niveles General y Provincias siguen por candidatura con más escaños.
- (3-XII) «Coalición electoral» y «Otros» resueltos (petición: «en donde sea coalición electoral lo pones»): `scripts/alcaldes/resolver_listas.py` busca el nombre del alcalde en las candidaturas oficiales de esas municipales (Ministerio del Interior, decodificadas por PucelaBits/listas-electorales, datos CC BY 4.0: `git clone --depth 1 https://github.com/PucelaBits/listas-electorales` → `docs/data/electoral_data.csv.gz`; cubre 2003-2023 completas y 1987-1999 en parte; no trae las listas abiertas de menos de 250 habitantes). Si no aparece: la única lista con concejales (o la del electo en concejo abierto) o la que tuvo mayoría absoluta. Resultado en `scripts/alcaldes/listas_resueltas.json` («ine|mandato|nombre» → [sigla, familia, cómo, orden]); `alcaldes.py` lo usa para la etiqueta, la familia y «Lista más votada» (comparando la sigla exacta). Quedan 18 «Coalición electoral» y 317 «Otros» sin poder saberse.
- Orden de ejecución: `alcaldes.py` sin `listas_resueltas.json` (nombres) → `resolver_listas.py` sobre esa salida → `alcaldes.py` otra vez → `mapa_alcaldes.py`.

## 21. Nuevo diseño «Escaño» (3-XII-2026)
Petición: «que el diseño de pactometro.es fuese más atractivo y con alguna animación bonita pero que no ralentice la página» y que no pareciera «el mítico de webs hechas con claude». Propuesta enseñada antes con una maqueta (portada y Cartelle) y aprobada con «Haz el cambio».
- Idea: papel blanco y tinta negra, como una papeleta; el color de los partidos es el único color de la página. Sin tarjetas, sin sombras, sin botones redondeados (píldoras), sin etiquetas en mayúsculas y sin cadenas separadas con «·». Las piezas se separan con espacio y filetes (2 px negro arriba, 1 px gris entre filas).
- Tipografía: solo Archivo (variable, autoalojada), en sus extremos: titulares al 125 % de anchura y peso 800; cifras al 62 % y peso 800 (`.cifra`). Se quitó Ibarra Real Nova (una fuente menos que descargar): `build_dist.py` ya no la copia y sus archivos se borraron de `site/fonts`.
- Colores (tokens en `:root` de `src/pactometro.html`, con modo oscuro): `--paper` #fff, `--ink` #000, `--ink-2` #2c3239, `--muted` #4d5560, `--rule` #e3e6ea (también los escaños sin voto a favor), `--wash` #f4f5f7. Oscuro: negro, blanco, #a9b0ba, #2b3038 y #121418; los escaños llevan un borde fino en oscuro (`--seat-ring`). `theme-color` blanco/negro según el modo.
- Pactómetro (`Pactometro()`): `.pacto-main` con el hemiciclo fijo (sticky) a la derecha en ordenador; a la izquierda el veredicto («Investidura en la primera votación»…), las cifras a favor/abstención/en contra, Compartir y Descargar Excel, y la lista de candidaturas con el control Sí/Abst./No. El hemiciclo se monta una vez (`montarHemi`) y luego solo cambian los colores: síes con el color del partido, abstenciones en tono claro, el resto en gris (en el simulador, tono claro del partido para ver el reparto). En el centro, el número de votos a favor; la línea discontinua marca la mayoría («Mayoría: 176»). Opción `cabeza` (HTML) para poner un titular en la columna izquierda (la usa la portada).
- Animación (una sola): al abrir, los escaños se sientan uno a uno de izquierda a derecha (`.hemi.entra`, animación CSS `sienta`) y el contador sube hasta el total; al cambiar un voto, el color recorre el hemiciclo en cadena (transición CSS con retraso por escaño) y el número se actualiza. Nada se anima si el sistema pide menos movimiento. Medido con el procesador ralentizado 4 veces: unos 50 fotogramas por segundo.
- Móvil: marcador fijo abajo (`.marcador`) con los síes, el veredicto y una barra con la marca de la mayoría; aparece cuando se vota con el hemiciclo fuera de la pantalla.
- Mayorías posibles: cada coalición mínima es una barra que cruza (o no) la línea de la mayoría; al pulsarla se prueba.
- Fichas de ayuntamiento, parlamento y diputación: los años de las elecciones en una fila (`anosNav`) en lugar del desplegable; los enlaces (comparar, mapa, volver) como texto (`enlacesPag`); en los ayuntamientos, «Ayuntamientos de la provincia de X (comunidad)» encima del nombre. En los ayuntamientos no se mostraba nada del mandato 2023-2027 hasta tener el fichero de alcaldes (petición: «no pongas nada de momento»); desde el 6-XII, sección 26.
- Imagen para compartir (1200 × 630) y `scripts/og_imagenes.py` (og-simulador, og-encuesta) con el mismo diseño. El widget (`src/widget.html`, `widget.js`) también.
- Revisión: sin errores de consola, sin desbordes a 360 y 390 px en 22 páginas, y axe (WCAG 2.1 AA) sin violaciones en 14 páginas, en claro y en oscuro.

## 22. Logos de los partidos (4-XII-2026)
Petición: «Dime los logos de todos los partidos que necesitas para implementarlos en la web». El titular mandó los 13 del Congreso del 29-N y el de Podemos (originales en `site/brand/partidos/original/`).
- `scripts/logos.py` prepara cada logo: recorta el símbolo cuando el original trae además el nombre en letra pequeña (Adelante Andalucía: la estrella; Compromís y Podemos: el cuadrado; BNG: sin el nombre de debajo; PNV: el círculo; UPN: el símbolo rojo; ERC: sin tanto margen amarillo; EH Bildu: algo más de fondo a los lados) y lo guarda en WebP dentro de una caja de 168 × 84 px en `site/logos/`, con `logos.json` (ancho, alto y si es transparente). No se dibuja ni se retoca ningún logo. Para añadir uno: original en `brand/partidos/original/`, una línea en `LOGOS` de `logos.py`, otra en `LOGO_SIG` de `src/pactometro.html`, y volver a generar.
- En la web (`LOGO_SIG`, `logoDe`, `logoHTML`): el logo sale solo cuando la candidatura es la marca de ese partido, por siglas y familia (el del PSOE también para sus federaciones, el de Junts para Junts+ y Compromís Municipal, el de ERC para Acord Municipal, el de Compromís para Acord per Guanyar). Las coaliciones con otro nombre (Sumar 2023, Senado de Progreso…) y las listas locales siguen con su barra de color.
- Dónde: lista del pactómetro (caja de 56 × 28 px; 42 × 24 en móvil), mayorías posibles, tablas de resultados (el hueco se reserva en todas las filas si alguna tiene logo), ficha del mapa e imagen para compartir. En modo oscuro, los logos van sobre un cuadrado blanco (`--logo-tile`).
- `build_dist.py` copia `site/logos/` a `dist/logos/` y mete `logos.json` en `app.js` (`__LOGOS__`).
- Ampliación (4-XII-2026): el titular mandó después los del PSC, Más Madrid y Democracia Ourensana. El del PSC es el cuadrado rojo entero; el de Más Madrid, solo la M (sin el nombre); el de DO, con su fondo amarillo y menos margen.
  - `LOGO_REGLAS` reconoce las marcas con muchas siglas distintas: PSC (PSC, PSC-PSOE, PSC-CP, PSC-PM, PSCPMC y listas «… - Candidatura de Progrés»; nunca el Partido Socialista Canario, que en Canarias también firma «PSC-PSOE»), Más Madrid (también MM-VQ con Verdes Equo; nunca Más País) y DO (siglas y nombre, porque «DO» lo usan otras listas). También pone el logo a listas con siglas raras pero el nombre oficial del partido: PSOE y sus federaciones, PP (no AP, CD ni PDP), ERC con Acord Municipal y Junts per Catalunya. Las coaliciones con otros partidos o con independientes (`COALICION`: PSOE-IU, «PP - Agrupación de Vecinos», ERC con EUiA…) se quedan sin logo, porque el de un solo partido no las representa.
  - `LOGO_NOM`: siglas que también usan listas locales (CC, UPN, AM, JUNTS). Si se conoce el nombre de la candidatura, tiene que cuadrar con el partido. Así se quitó el logo de Coalición Canaria a «Candidatura Comunista» o «Comunistes de Catalunya», el de ERC a «Alternativa Municipal» y el de UPN a «Unidade por Narón», que lo llevaban por compartir siglas. La ficha del mapa pasa ahora también el nombre (`nom`) de la candidatura ganadora.
  - Cataluña (5-XII-2026): Comuns Sumar (el cuadrado entero; solo la marca «Comuns Sumar», no Barcelona en Comú ni En Comú Podem), CUP y Aliança Catalana (también «ALIANÇA.CAT» en las municipales). El de la CUP sale en sus listas: siglas con «CUP» o nombre con «Candidatura d'Unitat Popular» o «CUP», también CUP-Poble Actiu en el País Valencià y Crida per Palma; no en las «Unidad Popular» de Tudela o Alicante, ni en «Candidatura Unitària i Popular d'Arbúcies», ni en las coaliciones con Els Verds o ICV. Las listas de Alternativa Municipalista sin «CUP» en el nombre, sin logo.
  - Canarias (5-XII-2026): Nueva Canarias (el círculo verde), ASG (la G reducida; el logo completo, con el nombre, está en `brand/partidos/original/asg-completo.png`) y AHI (el símbolo de la isla, sin el nombre de la derecha). El de NC sale en las listas con «Nueva Canarias» en el nombre (NC-BC, NC-FAC, Nueva Gran Canaria…, también con partidos locales) y con las siglas «NCa»; no en las coaliciones con CC, Podemos, IU, Sumar, CCN o el PSOE, ni en las «NC» de fuera (Nuevo Castril, Nueva Cendea…). ASG y AHI piden «Gomera» y «Herreña» en el nombre, porque en otras provincias hay listas con esas siglas.
  - Galicia, listas locales (6-XII-2026): Celanova Decide y Compostela Aberta (el bocadillo, recortado del JPG con fondo blanco). Se reconocen por el nombre de la candidatura, porque sus siglas («CD», «CA») las usan muchas otras listas.
  - Andalucía (6-XII-2026): Por Andalucía (entero), Ciudadanos (el bocadillo «C's», sin «Ciudadanos» debajo), IU Andalucía (el bocadillo con el sol), Partido Andalucista (la mano y «PA», sin «andalucistas»), Andalucía por Sí (la «a» sobre su verde), UCD (el círculo) y Alianza Popular («ap», sin el nombre).
    - Ciudadanos: Cs, C's o CS con el nombre del partido (también Ciutadans), en toda España. UCD y AP: sus siglas con su nombre (no UCD Independiente ni las coaliciones de AP: AP-PDP, AP-PDP-UL/PL «Coalición Popular»), también en el Congreso de 1977-1982.
    - IU Andalucía: solo las listas andaluzas de IU (IU-CA, IULV-CA y variantes de siglas, IU Andalucía, «IU para la gente»), por el nombre o las siglas (`IU_AND_SIG`); «IU» a secas sin nombre (mapa de alcaldes) solo en una provincia andaluza (`LOGO_PROV_AND`, con `p.prov`). Nunca Con Andalucía, Adelante ni las coaliciones con Podemos, Equo o Más País.
    - Partido Andalucista: PA y PA-Espacio Plural Andaluz; no el PSA (1979-1983) ni las coaliciones con el PSA u otros. Andalucía por Sí: por el nombre, también en «Andalucía por Sí - Unión Andalucista»; no las otras listas de Unión Andalucista.
    - Ficha del mapa de alcaldes: el registro solo trae las siglas; se busca la candidatura de ese año con esas siglas y familia y su nombre decide el logo (así salen también Andalucía por Sí en Coria del Río o Celanova Decide en Celanova).
  - `node scripts/revisa_logos.js` cuenta cuántas candidaturas reciben cada logo y avisa si el de un partido de un solo territorio sale fuera de él. Ahora solo salen PNV y EH Bildu en el Condado de Treviño (Burgos), que es correcto.

## 23. Voto CERA del 29-N: el escaño de A Coruña (5-XII-2026)
El titular avisó de que el 4 de diciembre, en el escrutinio general, el recuento del voto de los residentes en el extranjero (CERA) dio el último escaño de A Coruña al PSdeG-PSOE en lugar del BNG: PSOE 117 (antes 116) y BNG 2 (antes 3). Lo publicaron varios medios esa noche (COPE, Vozpópuli, The Objective, ElNacional.cat): entra Ana Alvite (número 3 del PSdeG-PSOE) y sale Rosana Pérez (número 2 del BNG), a falta de la proclamación oficial. El nombre completo, Ana Alvite García, es el de las listas del PSdeG a las autonómicas de 2024 (DOG).
- `scripts/oficial29n/cera.py` aplica los cambios de su tabla `CAMBIOS` sobre lo que dejó `integrar.py`: en `generales.json` (provincia, total de España, nota de la elección), en `29n.json` (España, comunidad, provincia, diputados electos y su nota) y en `directo.json` (pactómetro de resultados, simulador y widget). Se puede ejecutar varias veces. Orden: `integrar.py` y después `cera.py`. Si cambia otro escaño con el CERA, se añade una línea a `CAMBIOS` y se vuelve a ejecutar. Cuando llegue el escrutinio general oficial completo, se integra con `integrar.py` y se vacía `CAMBIOS`.
- Los votos siguen siendo los del escrutinio provisional (99,99 %, sin CERA); solo cambian los escaños. Lo explican la nota de la elección (`congreso.2026.nota`, bajo el pactómetro de la portada y del Congreso), `nota_cera` (bajo las tablas de /29n/ y /29n/resultados/), la fuente de `directo.json` (pie de resultados y widget), la página de A Coruña y la de fuentes.
- La provincia lleva `cera` (fecha, antes, ahora, margen provisional, quién entra y quién sale). «Los escaños más ajustados» y la página de la provincia la usan para decir que el voto CERA dio el último escaño a otra candidatura, en lugar de los votos que faltaron. También se cambió `RESUMEN_29N` (portada).

## 24. Presidencia actual de cada autonomía (5-XII-2026)
Petición: «Añade en la página de cada autonomía su presidente actual y partido al que pertenece», con los datos que mandó el titular (nombre completo, desde cuándo, cómo es el gobierno y las últimas o próximas elecciones).
- Los datos están en `scripts/presidencias.py` (`PRESIDENCIAS`). `build_site_data.py` los usa al generar `autonomicas.json`; para cambiarlos sin regenerar todo: `python3 scripts/presidencias.py && python3 scripts/gobiernos_autonomicos.py` (este último rehace `gobiernos.json`, que colorea el mapa por el partido del presidente).
- Campo `gobierno` de `autonomicas.json`: `presidente` (nombre completo), `partido`, `fam`, `desde`, `nota` y `elecciones` ({tipo: «ultimas» o «proximas», fecha o null si no hay fecha).
- En la página de cada autonomía (`presidenciaHTML` en la app, `presidencia_html` en `paginas.py`) sale un bloque «Presidencia actual» bajo el título: logo del partido, nombre, partido, desde cuándo y cómo es el gobierno. Las elecciones (campo `elecciones`) se guardan pero no se enseñan: el titular pidió quitarlas. Las tarjetas de /autonomias/ y la ficha del mapa dicen «Presidencia: Nombre (Partido)».
- Al elegir una elección anterior, el bloque pasa a «Presidencia tras estas elecciones» (en Ceuta y Melilla antes de 1995, «Alcaldía tras estas elecciones»), con el presidente que salió elegido de esa elección según `gobiernos.json` (`presidenciaTrasHTML`). Es el primer presidente de cada legislatura: los relevos a mitad de legislatura (Chaves → Griñán en 2009, Mazón → Pérez Llorca en 2025…) todavía no están. En Madrid, mayo de 2003, sale la nota de que no hubo investidura y un enlace a la repetición del 26 de octubre, con quien salió elegida (Esperanza Aguirre).
- Correcciones en `gobiernos_autonomicos.py` (`CORRECCIONES`): el registro de alcaldes anota al que estaba al empezar el mandato. Ceuta 1999: Antonio Sampietro Casarramona (GIL), elegido el 26-8-1999, y no Jesús Fortes (PP), que siguió en funciones hasta entonces. Melilla 1999: Mustafa Aberchán, de CpM.
- Fuente oficial: cada nombramiento sale en el BOE como real decreto «por el que se nombra Presidente…» (y el cese, «por el que se declara el cese…»). No hay una página oficial que los reúna todos.

## 25. «CD» no siempre es el PP (6-XII-2026)
Al añadir el logo de Celanova Decide se vio que `partidos.familia()` mandaba al PP cualquier lista con las siglas «CD» (por Coalición Democrática, la de 1979). Así, Celanova Decide salía con el azul del PP, el pactómetro de Celanova la ponía a votar con el PP y el mapa de alcaldes pintaba de PP a Antonio Puga, alcalde de Celanova desde 2019 con Celanova Decide. Pasaba lo mismo con Agrupació d'Independents (Altafulla, 1995), Plataforma per una Catalunya Solidària-CD y Plataforma Solidària-Ciutadans Demòcrates (comarcas de Girona y Premià de Mar, 1999-2007), Centro Democrático (Alcubillas, 1979), Centro Democrático Andaluz (2003) y C. por el Desarrollo del Valle de la Mujer Muerta (1999).
- `partidos.familia()`: «CD» solo es del PP si el nombre es Coalición Democrática (o no hay nombre).
- `scripts/corrige_cd.py` arregla los datos ya generados sin regenerarlo todo: candidaturas de `mun/*.json` y `locales.json` (pasan a listas locales, con su color de la paleta), etiquetas de los mapas de ayuntamientos de 1995 y 1999 y del de alcaldes de 2019, el alcalde de 2019 en `alc/32.json` y los totales de `resumen.json` (marca `correcciones: ["cd"]` para no restar dos veces). Se puede ejecutar varias veces.

## 26. Alcaldes del mandato 2023-2027: el alcalde de hoy (6-XII-2026)
Petición: «en los ayuntamientos tiene que salir en cada legislatura el partido y el alcalde que gobernó. Si fueron varios también lo pones». La relación de alcaldes del mandato 2023-2027 no está publicada todavía y la aplicación de concejales del Ministerio estaba en mantenimiento, así que el titular facilitó la «Ficha de Concejales de la Legislatura 2023» del Ministerio de Política Territorial y Memoria Democrática (Excel generado el 21-10-2026; copia del archivo de fuentes de OpenSanctions): una fila por concejal en el cargo, con cargo, fecha de posesión y partido.
- `scripts/alcaldes/leer_actual.py <xlsx> raw2023.json`: se queda con «Alcalde» (8.104), «Alcalde en Funciones» (6: el nombre lleva «(en funciones)») y «Presidente Gestor» (22: Comisión gestora). Formato de `leer_excel.py` más `cand` (la lista es la sigla exacta de la candidatura) y `func`. Después `casar.py` sobre esas filas (los nombres dudosos son cambios de nombre del municipio; queda fuera Usansolo, segregado de Galdakao en 2022, que no está en la web) y se añaden a los casados de 1979-2019 → `alcaldes.py casados_todos.json site/data/alc` → `mapa_alcaldes.py` → `gobiernos_autonomicos.py` (Ceuta y Melilla 2023).
- Lista: la candidatura de esas municipales con la misma sigla (sin puntos, espacios ni guiones) en el municipio (8.063); las siglas de más de 50 caracteres están cortadas en los resultados y se casan por el principio, mostrando la etiqueta entera. Sin casar (21: no adscritos, listas de municipios navarros sin resultados en la web…), la familia sale de `partidos.familia()` con la etiqueta como nombre.
- Nombres: el mandato en curso no cambia los de los mandatos cerrados (`nombrar()` se hace primero solo con ellos, con sus diccionarios); si el alcalde de hoy ya lo fue antes en el municipio (misma persona), lleva el nombre que ya se muestra (180 casos). `CORREGIR_NOMBRE`: Badalona, «Xavier García Albiol» (así en los registros de 2011 y 2023; «Xabier» solo en el de 2019, y la unificación lo había extendido).
- `listas_resueltas.json` se busca por clave de persona (sin tildes ni mayúsculas) y, si no, por la misma persona en ese municipio y mandato: otra grafía ya no pierde la lista resuelta. «CD» después de 1979 nunca es el PP, tampoco en las listas resueltas (Celanova 2019 ya no depende de `corrige_cd.py`). Altafulla 1995: «Lista más votada» pasa a «—» (la más votada era Agrupació d'Independents, que ya no cuenta como PP).
- Mandatos cerrados: idénticos a antes salvo Badalona y Altafulla. `alc-2023.json`: 8.131 municipios.
- Web: `ALC_MANDATOS` empieza por 2023; `ALC_EN_CURSO` y `ALC_FECHA` (2026-10-21) en la app y en `paginas.py`. Caja «Alcaldía del mandato 2023-2027, en curso» con «Datos del Ministerio de Política Territorial a 21-10-2026»; si la toma de posesión es posterior al 30-6-2023 (659 municipios), la nota de que el Ministerio solo publica quién ocupa hoy la alcaldía y que, si antes hubo otro, aún no figura. Lo mismo en la nota de la tabla (app y página estática). Mapa: de partida, «Alcaldes a 21-10-2026 (mandato 2023-2027)», color del partido del alcalde de hoy.
- Limitación: de los 659 municipios con toma de posesión posterior falta quién gobernó antes en el mandato (mociones de censura, dimisiones, pactos de alternancia…). Cuando el Ministerio publique «Alcaldes_Mandato_2023_2027.xlsx», se lee con `leer_excel.py` como los demás y se quitan las filas de `leer_actual.py`.

## 27. Listas locales con siglas de partido: «AP», «CS» y «PA» (6-XII-2026)
Al preparar los logos de Andalucía se vio el mismo fallo que con «CD» (sección 25): `partidos.familia()` mandaba al PP cualquier lista con «AP» en las siglas, a Ciudadanos cualquier «CS» y al Partido Andalucista cualquier «PA». Así salían como PP Agrupación La Plana, Avanza Pantón o Agrupación Popular Villanueva de la Vera; como Ciudadanos Cambiar Sabiñánigo (2023), Candidatura por Saucelle o Convergència Sant Joanina (1999, cuando Cs no existía); y como Partido Andalucista Por Alanís, Por Adrados o Persones en Acció. Y el Partido Andalucista-Espacio Plural Andaluz de Huelva (2011, siglas «AP-EP-And») iba al PP.
- `familia()`: con nombre, «AP» tiene que ser Alianza Popular o Coalición Popular, «CS» Ciudadanos/Ciutadans y «PA» andaluz. Las pruebas del módulo dan lo mismo que antes.
- `scripts/corrige_familias.py` arregla los datos ya generados (como `corrige_cd.py`): 30 candidaturas de `mun/*.json` (y `locales.json`), las etiquetas del mapa de ayuntamientos y de alcaldes donde ganaban o gobernaban (Alanís 2019 y Adrados 2023: alcaldes de Por Alanís y Por Adrados) y los totales de `resumen.json` (marca `familias-ap-cs-pa`). Se puede ejecutar varias veces.
- `alcaldes.py`: si la etiqueta del registro es del PP, Cs o PA y en ese municipio y año todas las candidaturas con esas siglas son de otra familia, se usa la de la candidatura. «Lista más votada» cambia en 5 alcaldías (Sant Joan 2015, Villanueva de la Vera 1983, Alamedilla 1999, Arakil 1999 y Saucelle 1999).
- De paso: en las autonómicas andaluzas de 1982 «PCA–PCE» es el Partido Comunista de Andalucía (salía «de Asturias»): corregido en `autonomicas.json` y en `build_site_data.py`.
