'use strict';
// Clickjacking: GitHub Pages can't send frame-ancestors or X-Frame-Options, so the pages refuse to work inside another
// site's frame (only the widget, /widget/, which has its own script, is meant to be embedded).
if (window.top !== window.self){
  try { window.top.location.replace(location.href); } catch (e) {}
  document.documentElement.classList.add('enmarcada');
  const aviso = document.createElement('p'), a = document.createElement('a');
  aviso.className = 'aviso-marco'; aviso.textContent = 'pactómetro.es no se puede usar dentro de otra web. ';
  a.href = location.href; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Ábrela en una pestaña nueva';
  aviso.append(a, '.'); document.body.prepend(aviso);
}
// Cookie notice and poll strip: they only work with JavaScript, so they are not in the static pages
document.getElementById('saltar').insertAdjacentHTML('afterend', `<section class="ck" id="ck" aria-labelledby="ck-t" hidden>
  <div class="wrap ck-in">
    <div class="ck-txt">
      <h2 class="ck-h" id="ck-t" tabindex="-1">Cookies y datos en tu navegador</h2>
      <p>pactómetro.es <b>no usa cookies</b>, ni analítica, ni publicidad. Guarda en tu navegador lo imprescindible para funcionar y, si lo aceptas, tus preferencias: el escenario del simulador. Nada sale de tu dispositivo. <a href="#cookies">Política de cookies</a></p>
    </div>
    <fieldset class="ck-cfg" id="ck-cfg" hidden>
      <legend class="vh">Elige qué puede guardar la web</legend>
      <label class="ck-op"><input type="checkbox" checked disabled><span><b>Necesarios</b>, siempre activos. Recuerdan tu elección en este aviso.</span></label>
      <label class="ck-op"><input type="checkbox" id="ck-pref"><span><b>Preferencias</b>, opcionales. Guardan tu escenario del simulador.</span></label>
    </fieldset>
    <div class="ck-acts">
      <button class="btn ck-b" type="button" data-ck="si">Aceptar</button>
      <button class="btn ck-b" type="button" data-ck="no">Rechazar</button>
      <button class="btn ghost" type="button" data-ck="cfg" aria-expanded="false" aria-controls="ck-cfg">Configurar</button>
      <button class="btn ck-b" type="button" data-ck="guardar" hidden>Guardar mi elección</button>
    </div>
  </div>
</section>`);
document.querySelector('.mast').insertAdjacentHTML('afterend', `<aside class="promo" id="promo" aria-label="Encuesta del 29-N" hidden>
  <div class="wrap promo-in"><p><b>Encuesta del 29-N:</b> ¿a quién piensas votar? Es anónima y se responde en un minuto.<span class="promo-mas"> Abierta hasta el 22 de noviembre a las 20:00.</span></p>
    <a class="btn promo-go" href="/encuesta/">Responder la encuesta</a>
    <button class="promo-x" type="button" id="promo-x" aria-label="Ocultar el aviso de la encuesta hasta mañana"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>
</aside>`);
/* ================================================================ utilidades */
const NF = new Intl.NumberFormat('es-ES');
const fmt = n => (n === null || n === undefined || isNaN(n)) ? '—' : NF.format(n);
const fmtPct = x => (x === null || x === undefined || !isFinite(x)) ? '—' : x.toLocaleString('es-ES', {minimumFractionDigits: 1, maximumFractionDigits: 1}) + ' %';
const MESES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
function fecha(iso){ if(!iso) return ''; const [y,m,d] = iso.split('-').map(Number); return d ? `${d} de ${MESES[m-1]} de ${y}` : String(y); }
function fechaCorta(iso){ const [y,m,d] = iso.split('-').map(Number); return `${d}-${m}-${y}`; }
const own = (o, k) => o && Object.prototype.hasOwnProperty.call(o, k) ? o[k] : undefined;   // lookups with ids taken from the URL
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const ACR = new Set(['PSOE','PP','IU','PSC','PSUC','ERC','CUP','BNG','PNV','EAJ','UPN','PAR','CHA','PRC','CDS','UCD','AP','PCE','EUPV','ICV','EUIA','PSPV','PSIB','PSN','PSE','EE','EA','HB','CC','NC','ASG','AHI','UPL','PDP','PL','UL','PDPC','JXCAT','PCPV','PCA','PCG','PSA','PA','UV','UPYD','CIU','IC','EUIB','PSM','UM','GBAI','EH','AV','PACMA','SALF','IULV','CA','PSDEG','PSG','EG','CG','CDN','IUN','NEB','RM','LV','IX','IAS','BA','CE','ICAN','AIC','ATI','AM','PSV','CM','CP','TE','XAV','SY','DO','CCN','PNC','NCA','FAC','UPCA','URAS','PAS','UNA','FIEF','AIPF','COP','EVIB','PCN','TC','CEX','SIEX','INME','EHAK','PCTV','ANV','MDYC','CPM','SML','UPV','EB','DL','CDC','JXSI','PDECAT','ECP','MM','VQ','AA','UXE']);
const PART = new Set(['de','del','la','las','los','el','y','e','i','per','por','para','con','en','a','al','da','das','do','dos','les','els','o','u','pel','dels','amb','sin','pola','na','no']);
function nice(s){
  s = String(s || '');
  if (!s || s !== s.toUpperCase() || !/[A-ZÁÉÍÓÚÑÇÀÈÒÏÜ]{3}/.test(s)) return s;
  let first = true;
  return s.toLowerCase().replace(/[\p{L}·'’]+/gu, w => {
    const up = w.toUpperCase().replace(/[·'’]/g, '');
    let out;
    if (ACR.has(up)) out = w.toUpperCase();
    else if (!first && PART.has(w)) out = w;
    else if (/^(d|l)['’]./.test(w)) out = w.slice(0, 2) + w.charAt(2).toUpperCase() + w.slice(3);
    else out = w.charAt(0).toUpperCase() + w.slice(1);
    first = false;
    return out;
  });
}
const SIG_FIX = {'PSDEG-PSOE': 'PSdeG-PSOE', 'CCA': 'CCa', 'CCA-PNC': 'CCa-PNC', 'MÉS': 'Més', 'GXF': 'GxF', 'EH BILDU': 'EH Bildu', 'JXCAT': 'JxCat', 'MXME': 'MxMe', 'VOX': 'Vox', 'SUMAR': 'Sumar'};
function niceSig(s){
  s = String(s || '');
  if (SIG_FIX[s.toUpperCase()]) return SIG_FIX[s.toUpperCase()];
  return (/\s/.test(s) && s.length > 6 && s === s.toUpperCase()) ? nice(s) : s;
}
function ink(hex){ // text colour on a party fill: white or black, whichever contrasts more (always ≥ 4.58:1)
  const h = hex.replace('#',''); const r = parseInt(h.substr(0,2),16)/255, g = parseInt(h.substr(2,2),16)/255, b = parseInt(h.substr(4,2),16)/255;
  const L = c => c <= .03928 ? c/12.92 : Math.pow((c+.055)/1.055, 2.4);
  const lum = .2126*L(r) + .7152*L(g) + .0722*L(b);
  return 1.05 / (lum + .05) >= (lum + .05) / .05 ? '#ffffff' : '#000000';
}
const app = document.getElementById('app');
const tip = document.getElementById('tip');
function showTip(ev, html){ tip.innerHTML = html; tip.hidden = false; moveTip(ev); }
function moveTip(ev){
  const pad = 14, w = tip.offsetWidth, hgt = tip.offsetHeight;
  let x = ev.clientX + pad, y = ev.clientY + pad;
  if (x + w > innerWidth - 8) x = ev.clientX - w - pad;
  if (y + hgt > innerHeight - 8) y = ev.clientY - hgt - pad;
  tip.style.left = Math.max(8, x) + 'px'; tip.style.top = Math.max(8, y) + 'px';
}
function hideTip(){ tip.hidden = true; }
// Consent (cookie notice). Necessary items (the consent itself, the «poll answered» mark) are always stored;
// preferences (simulator scenario, poll notice closed) only after the visitor accepts them. Asked again after 24 months
// or when CONSENT_V changes.
const CONSENT_KEY = 'pacto.consentimiento', CONSENT_V = 1, CONSENT_MESES = 24;
const esPreferencia = k => k.startsWith('pacto.sim') || k.startsWith('pacto.promo');
const memoria = {};   // preferences kept only while the page is open
function leerConsentimiento(){
  let c = null; try { c = JSON.parse(localStorage.getItem(CONSENT_KEY)); } catch(e){}
  if (!c || c.v !== CONSENT_V || !c.fecha || isNaN(Date.parse(c.fecha))) return null;
  const caduca = new Date(c.fecha); caduca.setMonth(caduca.getMonth() + CONSENT_MESES);
  return Date.now() < caduca.getTime() ? c : null;
}
const prefsAceptadas = () => { const c = leerConsentimiento(); return !!(c && c.pref); };
const store = {
  get(k){ if (esPreferencia(k) && !prefsAceptadas()) return k in memoria ? memoria[k] : null; try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } },
  set(k, v){ if (esPreferencia(k) && !prefsAceptadas()){ memoria[k] = v; return; } try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
};
function guardarConsentimiento(pref){
  try {
    localStorage.setItem(CONSENT_KEY, JSON.stringify({v: CONSENT_V, pref: !!pref, fecha: new Date().toISOString()}));
    if (pref) Object.keys(memoria).forEach(k => localStorage.setItem(k, JSON.stringify(memoria[k])));   // keep what was done before accepting
    else Object.keys(localStorage).filter(esPreferencia).forEach(k => localStorage.removeItem(k));
  } catch(e){}
}

/* ================================================================ datos */
const cache = {};
function load(path){
  if (!cache[path]) cache[path] = fetch('/data/' + path).then(r => {
    if (!r.ok) throw new Error(`No se pudo cargar «${path}» (error ${r.status}). Recarga la página para intentarlo de nuevo.`);
    return r.json();
  }).then(j => { if (path === 'municipios.json') indexarSlugs(j); return j; }).catch(e => { delete cache[path]; throw e; });
  return cache[path];
}
let FAM = {};
const rowToParty = (r, i) => ({ id: String(i), sig: r[0], nom: r[1], color: r[2], fam: r[3], votos: r[4], esc: r[5] });
// Logos de los partidos: archivos enviados por el titular y preparados con scripts/logos.py ({id: [ancho, alto, transparente]}).
// Solo se ponen cuando la candidatura es la marca de ese partido: las coaliciones con otro nombre se quedan con su color.
const LOGOS = {"adelante-andalucia": [84, 84, true], "ahi": [108, 84, true], "alianca-catalana": [102, 84, true], "alianza-popular": [168, 81, true], "andalucia-por-si": [99, 84, false], "asg": [72, 84, true], "bng": [92, 84, true], "celanova-decide": [79, 84, true], "ciudadanos": [99, 84, true], "coalicion-canaria": [89, 84, true], "compostela-aberta": [60, 84, false], "compromis": [89, 84, false], "comuns-sumar": [84, 84, false], "cup": [83, 84, true], "democracia-ourensana": [111, 84, false], "eaj-pnv": [84, 84, true], "eh-bildu": [139, 84, false], "erc": [168, 43, false], "frente-amplio": [168, 58, true], "iu-andalucia": [79, 84, true], "junts": [105, 84, true], "mas-madrid": [59, 84, true], "nueva-canarias": [84, 84, true], "partido-andalucista": [88, 84, true], "podemos": [84, 84, false], "por-andalucia": [168, 82, true], "pp": [120, 84, true], "psc": [84, 84, false], "psoe": [84, 84, false], "ucd": [87, 84, true], "upn": [79, 84, true], "vox": [168, 81, true]};
const LOGO_SIG = {
  'PP': ['pp', 'pp'],
  'PSOE': ['psoe', 'psoe'], 'PSOE-A': ['psoe', 'psoe'], 'PSDEG-PSOE': ['psoe', 'psoe'], 'PSE-EE': ['psoe', 'psoe'], 'PSE-EE (PSOE)': ['psoe', 'psoe'],
  'PSN-PSOE': ['psoe', 'psoe'], 'PSIB-PSOE': ['psoe', 'psoe'], 'PSPV-PSOE': ['psoe', 'psoe'], 'PSV-PSOE': ['psoe', 'psoe'],
  'VOX': ['vox', 'vox'],
  'ERC': ['erc', 'erc'], 'ESQUERRA': ['erc', 'erc'], 'ERC-CATSI': ['erc', 'erc'], 'ERC-CATSÍ': ['erc', 'erc'], 'ERC-SOBIRAN': ['erc', 'erc'],
  'ERC-SOBIRANISTES': ['erc', 'erc'], 'ERC - AM': ['erc', 'erc'], 'ERC-AM': ['erc', 'erc'], 'AM': ['erc', 'erc'],
  'FRENTE AMPLIO': ['frente-amplio', 'sumar'],
  'EH BILDU': ['eh-bildu', 'bildu'], 'BILDU': ['eh-bildu', 'bildu'],
  'JUNTS': ['junts', 'junts'], 'JUNTS+': ['junts', 'junts'], 'JXCAT - JUNTS': ['junts', 'junts'], 'JXCAT-JUNTS': ['junts', 'junts'], 'CM': ['junts', 'junts'],
  'ADELANTE ANDALUCÍA': ['adelante-andalucia', 'aa'],
  'COMPROMÍS': ['compromis', 'compromis'], 'COMPROMIS': ['compromis', 'compromis'], 'COMPROMÍS-Q': ['compromis', 'compromis'], 'ACORD PER GUANYAR': ['compromis', 'compromis'],
  'BNG': ['bng', 'bng'],
  'EAJ-PNV': ['eaj-pnv', 'pnv'], 'PNV': ['eaj-pnv', 'pnv'],
  'CC': ['coalicion-canaria', 'cc'], 'CCA': ['coalicion-canaria', 'cc'], 'CC-PNC': ['coalicion-canaria', 'cc'], 'CCA-PNC': ['coalicion-canaria', 'cc'],
  'UPN': ['upn', 'upn'], 'UPN-PP': ['upn', 'upn'], 'UPNA': ['upn', 'upn'], 'UNION DEL PUEBLO NAVARRO': ['upn', 'upn'], 'UNIÓN DEL PUEBLO NAVARRO': ['upn', 'upn'],
  'PODEMOS': ['podemos', 'podemos'],
  'COMUNS SUMAR': ['comuns-sumar', 'sumar'],
  'ASG': ['asg', 'asg'], 'AHI': ['ahi', 'ahi'], 'A.H.I.': ['ahi', 'ahi'],
  'ALIANÇA CATALANA': ['alianca-catalana', 'ac'], 'ALIANÇA.CAT': ['alianca-catalana', 'ac'],
  'POR ANDALUCÍA': ['por-andalucia', 'iu'], 'POR ANDALUCIA': ['por-andalucia', 'iu'],
  'UCD': ['ucd', 'ucd'], 'AP': ['alianza-popular', 'pp'],
};
// marcas con muchas variantes de siglas (sobre todo en las municipales): se reconocen por la familia y las siglas o el nombre oficial
const MAYUS = s => String(s || '').trim().toUpperCase();
const COALICION = /COALICI|[,+]|IZQUIERDA UNIDA|(^|[^A-Z])I\.?U\.?([^A-Z]|$)|UNIDA|INDEP|PROGRES|ENTESA|PSM|EUIB|EUIA|ICV|CUP|VERDS|VERDES|PODEM|ESQUERRA|(^|[^A-ZÀ-Ü])M[ÉE]S([^A-ZÀ-Ü]|$)|ALTERNATIVA|AGRUPACI|VECINOS|VEÏNS/;
const LOGO_PROV_AND = ['04', '11', '14', '18', '21', '23', '29', '41'];   // provincias andaluzas (para «IU» sin nombre en el mapa de alcaldes)
const IU_AND_SIG = /^I\.?U\.?[ .,-]*(L\.?V\.?[ .,-]*)?C\.?P?\.?A\.?([ -]|$)|^IUVCA|ANDALUC/;   // IU-CA, IULV-CA, IU.LV.CPA, IU Andalucía…
const LOGO_REGLAS = [
  // en Canarias «PSC-PSOE» es el Partido Socialista Canario; «CP» a secas solo si es la Candidatura de Progrés
  ['psc', (p, n) => p.fam === 'psoe' && !/CANARI/.test(n) && (/(^|[^A-Z])PSC([^A-Z]|$)/.test(MAYUS(p.sig)) || /^PSC(PMC|PSOE)/.test(MAYUS(p.sig)) || /SOCIALISTES DE CATAL/.test(n) || (MAYUS(p.sig) === 'CP' && (!n || /PROGR|SOCIALIST|(^|[^A-Z])CP$/.test(n))))],
  ['mas-madrid', (p, n) => p.fam === 'mm' && (/^M[AÁ]S\s+MADRID/.test(n) || /^M[AÁ]S MADRID$/.test(MAYUS(p.sig)))],
  ['democracia-ourensana', (p, n) => MAYUS(p.sig) === 'DO' && /OURENSANA/.test(n)],
  ['adelante-andalucia', (p, n) => p.fam === 'aa' && MAYUS(p.sig) === 'AA' && /ADELANTE ANDALUC/.test(n)],   // «AA» lo usan muchas listas locales
  // coaliciones con otros partidos o con independientes: sin logo, porque el de un solo partido no las representa
  ['psoe', (p, n) => p.fam === 'psoe' && !/HIST[OÓ]RIC/.test(n) && !COALICION.test(n) && !COALICION.test(MAYUS(p.sig)) && /SOCIALISTA OBRERO ESPA|SOCIALISTA DE EUS[KZ]ADI|SOCIALISTAS? DE GALICIA|(^|[^A-Z])P\.?S\.?O\.?E\.?([^A-Z]|$)/.test(n)],
  ['pp', (p, n) => p.fam === 'pp' && !COALICION.test(n) && !COALICION.test(MAYUS(p.sig)) && /^PARTIDO POPULAR([^A-Z]|$)/.test(n)],
  // las de Acord Municipal son la marca municipal de ERC, con independientes de cada pueblo
  ['erc', (p, n) => p.fam === 'erc' && !/EUIA|ESQUERRA UNIDA|ICV|INICIATIVA PER CATALUNYA|CUP|PODEM|COMUNS|JUNTS|PSC/.test(n + ' ' + MAYUS(p.sig)) && /ESQUERRA REPUBLICANA DE CATALUNYA|ESQ\.? ?REP\.? ?DE CATALUNYA/.test(n)],
  ['junts', (p, n) => p.fam === 'junts' && /JUNTS PER CATALUNYA/.test(n)],
  // Nueva Canarias y sus listas con ese nombre, también con partidos locales; no las coaliciones con CC, Podemos, IU, Sumar, CCN o el PSOE
  ['nueva-canarias', (p, n) => p.fam === 'nc' && !/COALICI[OÓ]N CANARIA|PODEMOS|(^|[^A-Z])IU([^A-Z]|$)|SUMAR|CENTRO CANARIO|PSOE/.test(n)
    && (/NUEVA\s?CANA/.test(n) || MAYUS(p.sig) === 'NCA' || !n && /(^|[^A-Z])NCA?([^A-Z]|$)/.test(MAYUS(p.sig)) && MAYUS(p.sig) !== 'NC')],   // sin nombre (mapa de alcaldes): «NC» a secas es Nuevo Castril
  // listas locales con logo: por el nombre, que sus siglas («CD», «CA») las usan muchas otras
  ['celanova-decide', (p, n) => /CELANOVA DECIDE/.test(n)],
  ['compostela-aberta', (p, n) => /COMPOSTELA ABERTA/.test(n) || MAYUS(p.sig) === 'COMPOSTELA ABERTA'],
  // CUP: la Candidatura d'Unitat Popular y sus listas con ese nombre (también CUP-Poble Actiu en el País Valencià); no las «Unidad Popular» de otros sitios
  ['cup', (p, n) => p.fam === 'cup' && !/VERDS|EUIA|ICV|PODEM|COMUNS|ESQUERRA REPUBLICANA|UNIDAD|UNIDÁ|UNITARIA|INDEPENDIENTE|COALICI[OÓ]N/.test(n)
    && (/CANDIDATURA D.{0,2}UNITAT POPULAR|(^|[^A-Z])C\.?U\.?P\.?([^A-Z]|$)/.test(n) || /(^|[^A-Z])CUP([^A-Z]|$)/.test(MAYUS(p.sig)))],
  // Ciudadanos: Cs, C's o CS con el nombre del partido (familia() ya manda a las listas locales con esas siglas a su sitio)
  ['ciudadanos', (p, n) => p.fam === 'cs' && /^C\s*[´'’`]?\s*S$/.test(MAYUS(p.sig)) && (!n || /CIUDADAN|CIUTADAN/.test(n))],
  // IU en Andalucía (IU-CA, IULV-CA, IU Andalucía, «IU para la gente»): por el nombre o las siglas; sin nombre (mapa de alcaldes),
  // «IU» a secas solo en una provincia andaluza. No las coaliciones con otros (Con Andalucía, Adelante, Equo…)
  ['iu-andalucia', (p, n) => p.fam === 'iu' && !/CON ANDALUC|PODEM|ADELANTE|EQUO|CONFLUENCIA|M[AÁ]S PA[IÍ]S|\+|COALICI/.test(n + ' ' + MAYUS(p.sig))
    && (n ? /^(PARTIDO )?(IZQUIERDA UNIDA|IU)([^A-Z]|$)/.test(n) && (/ANDALU|PARA LA GENTE|CONVOCATORIA POR AND/.test(n) || IU_AND_SIG.test(MAYUS(p.sig)))
      : IU_AND_SIG.test(MAYUS(p.sig)) || LOGO_PROV_AND.includes(p.prov) && /^(IU|PARA LA GENTE|PG)$/.test(MAYUS(p.sig)))],
  // Partido Andalucista (también PA-Espacio Plural Andaluz); no el PSA de 1979-1983 ni las coaliciones con el PSA u otros
  ['partido-andalucista', (p, n) => p.fam === 'pa' && !/^P\.?S\.?A/.test(MAYUS(p.sig)) && !/\+|SOCIALISTA|COMPROMISO|COALICI|INDEPENDIENT/.test(n)
    && (n ? /PARTIDO ANDALUCISTA/.test(n) : /^(PA|EP-AND|PA-EP)([^A-Z]|$)/.test(MAYUS(p.sig)))],
  // Andalucía por Sí, también dentro de Unión Andalucista; no las otras listas de esa coalición
  ['andalucia-por-si', (p, n) => /ANDALUC[IÍ]A POR S[IÍ]/.test(n) || /^AXS[IÍ]$|^ANDALUC[IÍ]A POR S[IÍ]$/.test(MAYUS(p.sig))],
];
// siglas que también usan listas locales: si sabemos el nombre de la candidatura, tiene que cuadrar con el partido
const LOGO_NOM = {
  'coalicion-canaria': /CANARI|CC-AHI/,
  'upn': /NAVARR/,
  'AM': /ACORD|ESQUERRA|REPUBLICAN|(^|[^A-Z])ERC([^A-Z]|$)/,
  'JUNTS': /^(?!.*ECOPACIFISTA)/,
  'asg': /GOMERA/, 'ahi': /HERRE/,   // «ASG» y «AHI» también son siglas de listas de otros sitios
  'ucd': /^(?!.*INDEPEND).*UNI[OÓ]N (DE )?CENTRO D/, 'alianza-popular': /ALIANZA POPULAR/,
};
function logoDe(p){
  if (!p || !p.sig) return null;
  const n = MAYUS(p.nom);
  const cuadra = (...claves) => !n || claves.every(k => !LOGO_NOM[k] || LOGO_NOM[k].test(n));
  for (const s of [p.sig, niceSig(p.sig)]){
    const k = MAYUS(s), x = LOGO_SIG[k];
    if (x && (!p.fam || x[1] === p.fam) && LOGOS[x[0]] && cuadra(x[0], k)) return x[0];
  }
  for (const [id, f] of LOGO_REGLAS) if (LOGOS[id] && f(p, n)) return id;
  return null;
}

const logoHTML = (id, cls = '') => { const d = id && LOGOS[id]; return d ? `<img class="logo${cls ? ' ' + cls : ''}${d[2] ? ' tr' : ''}" src="/logos/${id}.webp" width="${d[0]}" height="${d[1]}" alt="" loading="lazy" decoding="async">` : ''; };
// en una tabla, el hueco del logo se reserva en todas las filas si alguna lo tiene (así los nombres quedan alineados)
const tlogo = (todas, p) => todas.some(q => logoDe(q)) ? `<span class="tlogo">${logoHTML(logoDe(p), 't')}</span>` : '';
const imgLogos = {};
const cargaLogo = id => imgLogos[id] || (imgLogos[id] = new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = '/logos/' + id + '.webp'; }));

/* ================================================================ recuento de votos */
// Devuelve {censo, votantes, validos, blancos, nulos, cand} con lo que haya en los datos, o null si no hay recuento.
function recuentoDe(e){
  if (!e) return null;
  const n = v => (typeof v === 'number' && isFinite(v)) ? v : null;
  const censo = n(e.censo), blancos = n(e.blancos), nulos = n(e.nulos);
  let votantes = n(e.votantes), cand = n(e.votos_cand);
  if (votantes === null && cand !== null && blancos !== null && nulos !== null) votantes = cand + blancos + nulos;
  const validos = (votantes !== null && nulos !== null) ? votantes - nulos : (cand !== null && blancos !== null ? cand + blancos : null);
  if (cand === null && validos !== null && blancos !== null) cand = validos - blancos;
  if (votantes === null && validos === null) return null;
  return {censo, votantes, validos, blancos, nulos, cand, suma: e.recuento === 'suma-municipal'};
}
const recuentoMun = rec => recuentoDe({censo: rec[2], votantes: rec[3], blancos: rec[4], nulos: rec[5], votos_cand: rec[6].reduce((a, x) => a + (x[1] || 0), 0)});
// Votos de las candidaturas que no figuran una a una en los datos (sin escaño): votos a candidaturas menos los listados.
function otrasFila(rows, rc){
  if (!rc || rc.cand === null || !rows.some(r => r[4])) return null;
  const resto = rc.cand - rows.reduce((a, r) => a + (r[4] || 0), 0);
  return resto > 0 ? ['Otras', 'Resto de candidaturas (sin escaño)', '#b4bcc8', 'otras', resto, 0] : null;
}
const validosDe = (rows, rc) => (rc && rc.validos) || rows.reduce((a, r) => a + (r[4] || 0), 0) || 0;
const famNombre = f => f === 'otras' ? 'Resto de candidaturas sin escaño' : f === 'local' ? 'Candidaturas locales, independientes y otras' : (FAM[f] ? FAM[f].largo : f || '');
const famCorto = f => f === 'otras' ? 'Resto sin escaño' : f === 'local' ? 'Locales y otras' : (FAM[f] ? FAM[f].corto : f || '');
const famColor = f => f === 'otras' ? '#b4bcc8' : f === 'local' ? '#8a8f98' : (FAM[f] ? FAM[f].color : '#8a8f98');
const textoPlano = h => { const d = document.createElement('div'); d.innerHTML = h; return d.textContent.replace(/\s+/g, ' ').trim(); };
function recuentoHTML(rc){
  if (!rc) return '';
  const it = (k, v, sub) => v === null || v === undefined ? '' : `<div><dt>${k}</dt><dd>${v}${sub ? `<small>${sub}</small>` : ''}</dd></div>`;
  return `<dl class="recuento">${it('Censo', rc.censo !== null ? fmt(rc.censo) : null)}${it('Votantes', rc.votantes !== null ? fmt(rc.votantes) : null, rc.censo ? fmtPct(100 * rc.votantes / rc.censo) + ' de participación' : '')}${it('Votos válidos', rc.validos !== null ? fmt(rc.validos) : null)}${it('A candidaturas', rc.cand !== null ? fmt(rc.cand) : null)}${it('En blanco', rc.blancos !== null ? fmt(rc.blancos) : null, rc.validos && rc.blancos !== null ? fmtPct(100 * rc.blancos / rc.validos) + ' de los válidos' : '')}${it('Nulos', rc.nulos !== null ? fmt(rc.nulos) : null, rc.votantes && rc.nulos !== null ? fmtPct(100 * rc.nulos / rc.votantes) + ' de los votantes' : '')}${rc.censo && rc.votantes !== null ? it('Abstención', fmt(rc.censo - rc.votantes), fmtPct(100 * (rc.censo - rc.votantes) / rc.censo) + ' del censo') : ''}</dl>${rc.suma ? '<p class="small muted">Recuento: suma de los resultados municipales oficiales de los municipios de la provincia.</p>' : ''}`;
}

/* ================================================================ Excel (.xlsx) generado en el navegador, sin librerías */
const XLSX = (() => {
  const enc = new TextEncoder();
  const T = new Uint32Array(256);
  for (let n = 0; n < 256; n++){ let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; }
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  function zip(files){                       // ZIP sin compresión (método «stored»), válido para Excel, LibreOffice y Numbers
    const parts = [], central = []; let off = 0;
    const d = new Date();
    const dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF;
    const dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF;
    for (const f of files){
      const nm = enc.encode(f.name), data = enc.encode(f.text), c = crc32(data), n = data.length;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true);
      h.setUint32(14, c, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, data);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(12, dt, true); ch.setUint16(14, dd, true);
      ch.setUint32(16, c, true); ch.setUint32(20, n, true); ch.setUint32(24, n, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nm);
      off += 30 + nm.length + n;
    }
    const size = central.reduce((a, b) => a + b.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...central, new Uint8Array(e.buffer)], {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  }
  const x = s => String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '').replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const col = i => { let s = ''; i++; while (i > 0){ const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  // Estilos: b negrita · h cabecera · int miles · pct porcentaje · t título · intb/pctb en negrita · note nota · pp puntos con un decimal
  const STY = {b: 1, h: 2, int: 3, pct: 4, t: 5, intb: 6, pctb: 7, note: 8, pp: 9, sub: 10};
  const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="2"><numFmt numFmtId="164" formatCode="0.0%"/><numFmt numFmtId="165" formatCode="+0.0;-0.0;0.0"/></numFmts>
<fonts count="6"><font><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="15"/><color rgb="FF051E3E"/><name val="Calibri"/><family val="2"/></font><font><i/><sz val="10"/><color rgb="FF626E80"/><name val="Calibri"/><family val="2"/></font><font><b/><sz val="12"/><color rgb="FF051E3E"/><name val="Calibri"/><family val="2"/></font></fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF051E3E"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="11"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="0" fontId="2" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="164" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="164" fontId="1" fillId="0" borderId="0" xfId="0" applyNumberFormat="1" applyFont="1"/><xf numFmtId="0" fontId="4" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="165" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/><xf numFmtId="0" fontId="5" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
  function sheetXml(sh){
    let rows = '';
    sh.rows.forEach((r, ri) => {
      if (!r || !r.length) return;
      let cells = '';
      r.forEach((c, ci) => {
        let v = c, s = 0;
        if (c && typeof c === 'object'){ v = c.v; s = STY[c.s] || 0; }
        const ref = col(ci) + (ri + 1);
        if (v === null || v === undefined || v === ''){ if (s) cells += `<c r="${ref}" s="${s}"/>`; return; }
        if (typeof v === 'number'){
          if (!isFinite(v)) return;
          if (!s && Number.isInteger(v) && Math.abs(v) >= 1000) s = STY.int;
          cells += `<c r="${ref}"${s ? ` s="${s}"` : ''}><v>${v}</v></c>`;
        } else cells += `<c r="${ref}" t="inlineStr"${s ? ` s="${s}"` : ''}><is><t xml:space="preserve">${x(v)}</t></is></c>`;
      });
      if (cells) rows += `<row r="${ri + 1}">${cells}</row>`;
    });
    const cols = sh.cols ? `<cols>${sh.cols.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols>` : '';
    const pane = sh.freeze ? `<sheetViews><sheetView workbookViewId="0"><pane ySplit="${sh.freeze}" topLeftCell="A${sh.freeze + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` : '';
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${pane}${cols}<sheetData>${rows}</sheetData>${sh.filter ? `<autoFilter ref="${sh.filter}"/>` : ''}</worksheet>`;
  }
  // Rango A{fila}:{col}{fila final} para el autofiltro de una tabla que empieza en la fila `r0` (0-based) y tiene `nc` columnas
  const rango = (r0, nc, r1) => `A${r0 + 1}:${col(nc - 1)}${r1 + 1}`;
  function libro(hojas){
    const used = new Set();
    const names = hojas.map(h => {
      let n = String(h.name).replace(/[\[\]:*?\/\\]/g, ' ').replace(/^'+|'+$/g, '').trim().slice(0, 31) || 'Hoja';
      let k = n, i = 2; while (used.has(k.toLowerCase())){ const suf = ' (' + i++ + ')'; k = n.slice(0, 31 - suf.length) + suf; }
      used.add(k.toLowerCase()); return k;
    });
    const files = [];
    files.push({name: '[Content_Types].xml', text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${hojas.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>`});
    files.push({name: '_rels/.rels', text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/></Relationships>`});
    const now = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    files.push({name: 'docProps/core.xml', text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>pactómetro.es</dc:title><dc:creator>pactómetro.es · Javier Pereiro Pérez</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${now}</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">${now}</dcterms:modified></cp:coreProperties>`});
    files.push({name: 'docProps/app.xml', text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>pactometro.es</Application></Properties>`});
    const defs = hojas.map((h, i) => h.filter ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${names[i].replace(/'/g, "''")}'!${h.filter.replace(/([A-Z]+)(\d+)/g, '$$$1$$$2')}</definedName>` : '').join('');
    files.push({name: 'xl/workbook.xml', text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>${names.map((n, i) => `<sheet name="${x(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>${defs ? `<definedNames>${defs}</definedNames>` : ''}</workbook>`});
    files.push({name: 'xl/_rels/workbook.xml.rels', text: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${hojas.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${hojas.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`});
    files.push({name: 'xl/styles.xml', text: STYLES});
    hojas.forEach((h, i) => files.push({name: `xl/worksheets/sheet${i + 1}.xml`, text: sheetXml(h)}));
    return zip(files);
  }
  function descargar(hojas, nombre){
    const blob = libro(hojas);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = nombre.replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '') + '.xlsx';
    document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  return {libro, descargar, rango};
})();
const archivoSlug = s => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const hoyTexto = () => { const d = new Date(); return `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`; };
const pieExcel = fuente => [[], [{v: `Descargado de pactómetro.es el ${hoyTexto()} · ${location.href}`, s: 'note'}], [{v: `Datos: ${fuente || 'Ministerio del Interior y fuentes indicadas en pactometro.es/fuentes/'}`, s: 'note'}], [{v: '© 2026 Javier Pereiro Pérez · pactómetro.es · Cita la fuente si reutilizas estos datos.', s: 'note'}]];
const pct01 = (a, b) => (b ? a / b : null);
const fuenteTexto = f => f === 'simulacion' ? 'Escenario creado en el simulador de pactómetro.es (no es un resultado electoral)' : f === 'compilada' ? 'Resultados recopilados de fuentes públicas (no oficiales del Ministerio del Interior)' : 'Ministerio del Interior (ficheros oficiales de resultados) · Congreso de los Diputados';
// Filas de una tabla de resultados para Excel: devuelve {filas, inicio, fin} con cabecera incluida
function tablaResultadosExcel(rows, rc, total, extra){
  const validos = validosDe(rows, rc), otras = otrasFila(rows, rc);
  const hasV = rows.some(r => r[4]);
  const cab = ['Candidatura', 'Nombre completo', 'Familia política', 'Votos', '% votos válidos', 'Escaños', '% escaños'].concat(extra ? extra.cab : []);
  const out = [cab.map(v => ({v, s: 'h'}))];
  const ord = rows.slice().sort((a, b) => (b[5] || 0) - (a[5] || 0) || (b[4] || 0) - (a[4] || 0));
  ord.forEach((r, i) => out.push([niceSig(r[0]), r[1] ? nice(r[1]) : '', famNombre(r[3]), hasV ? r[4] ?? null : null, {v: hasV && r[4] ? pct01(r[4], validos) : null, s: 'pct'}, r[5] || 0, {v: pct01(r[5] || 0, total), s: 'pct'}].concat(extra ? extra.fila(r, i) : [])));
  if (otras) out.push([otras[0], otras[1], famNombre('otras'), otras[4], {v: pct01(otras[4], validos), s: 'pct'}, 0, {v: 0, s: 'pct'}]);
  if (rc && rc.blancos !== null) out.push(['En blanco', 'Votos en blanco', '', rc.blancos, {v: pct01(rc.blancos, validos), s: 'pct'}, '', '']);
  const sumE = rows.reduce((a, r) => a + (r[5] || 0), 0);
  out.push([{v: 'Total', s: 'b'}, '', '', {v: hasV ? (rc && rc.validos) || validos : null, s: 'intb'}, {v: hasV && rc && rc.validos ? 1 : null, s: 'pctb'}, {v: sumE, s: 'intb'}, {v: pct01(sumE, total), s: 'pctb'}]);
  return out;
}
function bloqueRecuentoExcel(rc){
  if (!rc) return [];
  const f = [[{v: 'Recuento de votos', s: 'sub'}]];
  const add = (k, v, s) => { if (v !== null && v !== undefined) f.push([k, s ? {v, s} : v]); };
  add('Censo', rc.censo); add('Votantes', rc.votantes); if (rc.censo && rc.votantes !== null) add('Participación', rc.votantes / rc.censo, 'pct');
  add('Votos válidos', rc.validos); add('Votos a candidaturas', rc.cand); add('Votos en blanco', rc.blancos); add('Votos nulos', rc.nulos);
  if (rc.censo && rc.votantes !== null) add('Abstención', rc.censo - rc.votantes);
  if (rc.suma) f.push([{v: 'Suma de los resultados municipales oficiales de la provincia.', s: 'note'}]);
  return f;
}

/* ================================================================ hemiciclo */
const layoutCache = {};
function seatLayout(n){
  if (layoutCache[n]) return layoutCache[n];
  const cap = N => { let t = 0; for (let i = 1; i <= N; i++) t += Math.floor(Math.PI / (2 * Math.asin(2 / (3*N + 4*i - 2)))); return t; };
  let rows = 1; while (cap(rows) < n) rows++;
  const total = cap(rows), rad = 0.4 / rows, pos = [];
  const arc = (J, R) => {
    if (J <= 0) return;
    if (J === 1) { pos.push([Math.PI/2, R]); return; }
    for (let j = 0; j < J; j++) pos.push([j * (Math.PI - 2*Math.sin(rad/R)) / (J-1) + Math.sin(rad/R), R]);
  };
  for (let i = 1; i < rows; i++) arc(Math.floor(n / total * Math.PI / (2 * Math.asin(2 / (3*rows + 4*i - 2)))), (3*rows + 4*i - 2) / (4*rows));
  arc(n - pos.length, (7*rows - 2) / (4*rows));
  pos.sort((a, b) => (b[0] - a[0]) || (a[1] - b[1]));
  return (layoutCache[n] = {pos, rad, rows});
}

/* ================================================================ coaliciones mínimas ganadoras */
function minimalWinning(parties, maj){
  const P = parties.filter(p => p.esc > 0).sort((a, b) => b.esc - a.esc).slice(0, 18);
  const n = P.length, out = [];
  for (let mask = 1; mask < (1 << n); mask++){
    let s = 0, mn = Infinity, k = 0;
    for (let i = 0; i < n; i++) if (mask & (1 << i)) { s += P[i].esc; k++; if (P[i].esc < mn) mn = P[i].esc; }
    if (s >= maj && s - mn < maj) out.push({members: P.filter((_, i) => mask & (1 << i)), s, k});
  }
  out.sort((a, b) => a.k - b.k || a.s - b.s);
  return out;
}

// ?si=PSOE,Sumar,EH%20Bildu → ['PSOE', 'Sumar', 'EH Bildu'] (commas inside a name come encoded)
function paramLista(k){
  const par = location.search.slice(1).split('&').find(x => x.split('=')[0] === k);
  if (!par) return [];
  return par.split('=').slice(1).join('=').split(',').filter(Boolean).map(x => { try { return decodeURIComponent(x.replace(/\+/g, ' ')); } catch(e){ return ''; } }).filter(Boolean);
}

/* ================================================================ componente pactómetro */
/* cfg: {total, partidos, regla:'congreso'|'parlamento'|'municipal'|'diputacion'|'insular', preset:{id:'si'|'abs'}, presetNota,
         editable, simKey, masVotada,
         simBases: [{k, label, origen, partidos}] (simulator starting points), simEstado: {base, mod}} */
let pactoN = 0;
function Pactometro(cfg){
  const uid = ++pactoN;
  const root = document.createElement('section');
  root.className = 'pacto';
  const st = { partidos: cfg.partidos.map(p => ({...p})), voto: new Map(), showAll: false,
    base: cfg.simEstado ? cfg.simEstado.base : null, mod: !!(cfg.simEstado && cfg.simEstado.mod) };
  st.partidos.forEach(p => st.voto.set(p.id, (cfg.preset && cfg.preset[p.id]) || 'no'));
  const total = cfg.total, maj = Math.floor(total / 2) + 1;
  const ICO_COMP = '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><circle cx="12" cy="3.5" r="2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="4" cy="8" r="2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12.5" r="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M5.8 7 10.2 4.5M5.8 9l4.4 2.5" stroke="currentColor" stroke-width="1.7"/></svg>';
  const ICO_XLSX = '<svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v9m0 0L4.5 6.5M8 10l3.5-3.5M2 12v2.5h12V12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  root.innerHTML = `
    <div class="pacto-main">
      ${cfg.cabeza ? `<div class="cabeza">${cfg.cabeza}</div>` : ''}
      <div class="stage"><figure class="hemi"></figure></div>
      <div class="verdict" aria-live="polite"></div>
      <div class="acciones">
        <button class="btn" type="button" data-act="compartir" aria-expanded="false" aria-controls="share-${uid}">${ICO_COMP}Compartir</button>
        ${cfg.exportar ? `<button class="btn" type="button" data-act="xlsx" title="Descarga los resultados, tu escenario, las mayorías posibles y el histórico en una hoja de Excel">${ICO_XLSX}Descargar Excel</button>` : ''}
      </div>
      <div class="share" id="share-${uid}" hidden></div>
      <div class="share-aviso" hidden></div>
      <div class="side">
        ${cfg.simBases ? `<div class="simctl" role="group" aria-labelledby="simctl-t">
          <h2 class="h3" id="simctl-t">Punto de partida</h2>
          <div class="simctl-b">
            ${cfg.simBases.map(b => `<button class="btn ghost" type="button" data-act="base" data-base="${b.k}" aria-pressed="false">${esc(b.label)}</button>`).join('')}
            <button class="btn ghost" type="button" data-act="ceros" data-base="cero" aria-pressed="false"><span class="cero" aria-hidden="true">0</span>Empezar de cero</button>
          </div>
          <p class="simctl-o" aria-live="polite"></p>
        </div>` : ''}
        <div class="side-head">
          <h2 class="h3">Voto de cada candidatura</h2>
          <div class="row">
            ${cfg.preset ? '<button class="texto" type="button" data-act="preset">Restaurar</button>' : ''}
            <button class="texto" type="button" data-act="nadie">Todos en contra</button>
          </div>
        </div>
        ${cfg.presetNota ? `<p class="preset-note">${esc(cfg.presetNota)}</p>` : ''}
        <div class="plist" role="list"></div>
        ${cfg.editable ? `<div class="sumline"></div>
          <form class="addform" autocomplete="off">
            <input type="text" id="sim-nombre" placeholder="Nueva candidatura (p. ej. SALF)" maxlength="40" aria-label="Nombre de la nueva candidatura" required>
            <input type="number" id="sim-escanos" min="0" max="${total}" value="1" aria-label="Escaños de la nueva candidatura">
            <button class="btn" type="submit">Añadir</button>
          </form>` : ''}
        <p class="law small muted"></p>
      </div>
    </div>
    ${cfg.recuento ? `<div class="rec-wrap"><h2 class="h3">Recuento de votos</h2>${recuentoHTML(cfg.recuento)}</div>` : ''}
    <div class="coal"></div>
    <div class="marcador" aria-hidden="true"><b></b><span class="m-cuerpo"><span class="m-txt"></span><span class="m-barra"></span></span></div>`;
  const $hemi = root.querySelector('.hemi'), $law = root.querySelector('.law'), $mar = root.querySelector('.marcador');
  const $ver = root.querySelector('.verdict'), $list = root.querySelector('.plist'), $coal = root.querySelector('.coal');
  const $sum = root.querySelector('.sumline'), $orig = root.querySelector('.simctl-o');

  const seatsOf = p => Math.max(0, Math.round(+p.esc || 0));
  const votosTot = cfg.editable ? 0 : (cfg.votosValidos || 0);
  const hayVotos = !cfg.editable && st.partidos.some(p => p.votos);
  const votosTexto = v => hayVotos && v ? `${fmt(v)} votos${votosTot ? ` (${fmtPct(100 * v / votosTot)})` : ''}` : '';
  const sinMovimiento = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function totals(){
    let si = 0, no = 0, ab = 0;
    for (const p of st.partidos){ const s = seatsOf(p), v = st.voto.get(p.id); if (v === 'si') si += s; else if (v === 'abs') ab += s; else no += s; }
    return {si, no, ab, asig: si + no + ab};
  }
  function ordered(){
    const rank = {si: 0, abs: 1, no: 2};
    return st.partidos.filter(p => seatsOf(p) > 0).slice().sort((a, b) => rank[st.voto.get(a.id)] - rank[st.voto.get(b.id)] || seatsOf(b) - seatsOf(a));
  }
  // ---------------------------------------------------------------- hemiciclo: se monta una vez y luego solo cambian los colores
  // Los síes van a la izquierda con el color de su partido, las abstenciones en un tono claro y el resto en gris: si el color
  // cruza la línea discontinua, hay mayoría absoluta. El número del centro son los votos a favor.
  const {pos, rad} = seatLayout(total);
  const rMin = pos.reduce((m, q) => Math.min(m, q[1]), 9), rMax = pos.reduce((m, q) => Math.max(m, q[1]), 0);
  (function montarHemi(){
    const pad = rad * 1.3, arriba = rMax + pad, abajo = rad + .34;
    const vbX = -(rMax + pad), vbW = 2 * (rMax + pad), vbY = -arriba, vbH = arriba + abajo;
    const pc = (x, y) => [((x - vbX) / vbW * 100).toFixed(3) + '%', ((y - vbY) / vbH * 100).toFixed(3) + '%'];
    const conLinea = maj < pos.length, am = conLinea ? (pos[maj - 1][0] + pos[maj][0]) / 2 : Math.PI / 2;
    const R0 = rMin - rad * 1.05, R1 = rMax + rad * 1.6, [ex, ey] = pc(R1 * Math.cos(am), -R1 * Math.sin(am)), [, cy0] = pc(0, rad * .55);
    $hemi.className = 'hemi ' + (total <= 15 ? 'h-s' : total <= 41 ? 'h-m' : 'h-l');
    [['--fc', (88 * (rMin - rad) / vbW).toFixed(2) + 'cqw'], ['--paso', Math.min(40, 780 / total).toFixed(2) + 'ms'], ['--ola', Math.min(18, 260 / total).toFixed(2) + 'ms'],
     ['--trazo', (rad * .07).toFixed(4)]].forEach(([k, v]) => $hemi.style.setProperty(k, v));
    const f = n => n.toFixed(4);
    $hemi.innerHTML = `<svg viewBox="${f(vbX)} ${f(vbY)} ${f(vbW)} ${f(vbH)}" role="img">${pos.map(([a, R], i) =>
        `<circle class="seat" cx="${f(R * Math.cos(a))}" cy="${f(-R * Math.sin(a))}" r="${f(rad * .84)}" style="--i:${i}"></circle>`).join('')}${conLinea
        ? `<line class="mayoria" x1="${f(R0 * Math.cos(am))}" y1="${f(-R0 * Math.sin(am))}" x2="${f(R1 * Math.cos(am))}" y2="${f(-R1 * Math.sin(am))}" stroke-width="${f(rad * .16)}" stroke-dasharray="${f(rad * .55)} ${f(rad * .42)}"></line>` : ''}</svg>
      ${conLinea ? `<span class="etq" style="left:${ex};top:${ey}" aria-hidden="true">Mayoría: ${maj}</span>` : ''}
      <p class="cuenta" style="top:${cy0}" aria-hidden="true">0</p><p class="cuenta-pie" style="top:${cy0}" aria-hidden="true">a favor</p>`;
  })();
  const $svg = $hemi.querySelector('svg'), sillas = [...$svg.querySelectorAll('.seat')], $cuenta = $hemi.querySelector('.cuenta');
  $svg.addEventListener('pointerover', ev => {
    const id = ev.target.dataset && ev.target.dataset.p; if (!id) return;
    highlight(id);
    const p = st.partidos.find(q => q.id === id); if (!p) return;
    const v = {si: 'a favor', abs: 'se abstiene', no: 'en contra'}[st.voto.get(id)];
    const vt = votosTexto(p.votos);
    showTip(ev, `<strong>${esc(niceSig(p.sig))}</strong>${fmt(seatsOf(p))} escaños, vota ${v}${vt ? '<br>' + vt : ''}${p.nota ? '<br>' + esc(p.nota) : ''}`);
  });
  $svg.addEventListener('pointermove', ev => { if (!tip.hidden) moveTip(ev); });
  $svg.addEventListener('pointerout', ev => { if (ev.target.dataset && ev.target.dataset.p) { highlight(null); hideTip(); } });
  let primeraVez = true;
  function contar(dest){
    const de = parseInt($cuenta.textContent, 10) || 0, inicial = primeraVez; primeraVez = false;
    $cuenta.dataset.n = dest;
    if (sinMovimiento() || de === dest){ $cuenta.textContent = dest; return; }
    const dur = inicial ? 1150 : 420, t0 = performance.now() + (inicial ? 180 : 0);
    const paso = t => { if (+$cuenta.dataset.n !== dest) return;
      const x = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - x, 3);
      $cuenta.textContent = Math.round(de + (dest - de) * e); if (x < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }
  const tono = (c, v) => v === 'si' ? c : v === 'abs' ? `color-mix(in srgb, ${c} 38%, var(--paper))` : cfg.editable ? `color-mix(in srgb, ${c} 26%, var(--paper))` : 'var(--seat-empty)';
  function drawHemi(){
    const seats = []; for (const p of ordered()) for (let k = 0; k < seatsOf(p); k++) seats.push(p);
    const t = totals();
    sillas.forEach((c, i) => { const p = seats[i];
      if (p){ c.style.fill = tono(p.color, st.voto.get(p.id)); c.dataset.p = p.id; c.classList.remove('empty'); }
      else { c.style.fill = 'var(--seat-empty)'; delete c.dataset.p; c.classList.add('empty'); } });
    $svg.setAttribute('aria-label', `Hemiciclo de ${total} escaños: ${t.si} a favor, ${t.ab} abstenciones y ${t.no} en contra. Mayoría absoluta: ${maj}.`);
    contar(t.si);
  }
  function highlight(id){
    $svg.classList.toggle('dim', !!id);
    sillas.forEach(c => c.classList.toggle('hi', !!id && c.dataset.p === id));
  }
  // marcador fijo del móvil: el resultado a la vista mientras se vota con el hemiciclo fuera de la pantalla
  function drawMarcador(){
    const t = totals(), o = ordered();
    $mar.querySelector('b').textContent = t.si;
    $mar.querySelector('.m-txt').textContent = st.titulo || '';
    $mar.querySelector('.m-barra').innerHTML = o.filter(p => st.voto.get(p.id) !== 'no').map(p => `<i style="flex:${seatsOf(p)} 1 0;background:${tono(p.color, st.voto.get(p.id))}"></i>`).join('')
      + `<i style="flex:${Math.max(0, Math.max(total, t.asig) - t.si - t.ab)} 1 0"></i><span class="m" style="left:${(100 * maj / Math.max(total, t.asig)).toFixed(3)}%"></span>`;
  }
  if ('IntersectionObserver' in window){
    let hemiVisible = true, listaVisible = false;
    const io = new IntersectionObserver(es => { for (const e of es){ if (e.target === $hemi) hemiVisible = e.isIntersecting; else listaVisible = e.isIntersecting; }
      $mar.classList.toggle('ver', !hemiVisible && listaVisible); });
    io.observe($hemi); io.observe($list);
  }
  // entrada: la primera vez, los escaños se sientan uno a uno de izquierda a derecha
  if (!sinMovimiento()) $hemi.classList.add('entra');
  function nombres(){
    const si = ordered().filter(p => st.voto.get(p.id) === 'si');
    if (!si.length) return 'Ninguna candidatura';
    const n = si.map(p => niceSig(p.sig));
    return n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1];
  }
  function drawVerdict(){
    const t = totals(), abs = t.si >= maj, simple = t.si > t.no, falta = Math.max(0, maj - t.si);
    let titulo, why = '', law = '', falla;
    const who = nombres(), varios = ordered().filter(p => st.voto.get(p.id) === 'si').length > 1;
    if (cfg.regla === 'municipal'){
      const mv = cfg.masVotada;
      titulo = abs ? 'Alcaldía con mayoría absoluta' : 'Sin mayoría absoluta'; falla = !abs;
      why = abs ? `${esc(who)} ${varios ? 'suman' : 'suma'} ${t.si} de ${total} concejales: su candidato sería elegido alcalde o alcaldesa en la sesión constitutiva.`
                : `Con ${t.si} concejales a favor faltan ${falta} para la mayoría absoluta (${maj}). Si ningún cabeza de lista la alcanza, es proclamado alcalde el de la lista más votada${mv ? `: <b>${esc(niceSig(mv.sig))}</b> (${fmt(mv.votos)} votos)` : ''}.`;
      law = 'Elección del alcalde: art. 196 de la Ley Orgánica del Régimen Electoral General (LOREG).';
    } else if (cfg.regla === 'diputacion'){
      titulo = abs ? 'Presidencia en la primera votación' : simple ? 'Presidencia en la segunda votación' : 'Sin mayoría'; falla = !abs && !simple;
      why = abs ? `${esc(who)} ${varios ? 'reúnen' : 'reúne'} ${t.si} de ${total} diputados provinciales: mayoría absoluta.` : simple ? `Faltan ${falta} para la mayoría absoluta, pero en la segunda votación basta la mayoría simple (${t.si} frente a ${t.no}).` : `No hay mayoría absoluta (faltan ${falta}) ni simple: los votos en contra (${t.no}) igualan o superan a los favorables (${t.si}).`;
      law = 'Elección del presidente de la diputación: mayoría absoluta en primera votación y simple en segunda (art. 207 LOREG).';
    } else if (cfg.regla === 'insular'){
      titulo = abs ? 'Mayoría absoluta' : 'Sin mayoría absoluta'; falla = !abs;
      why = abs ? `${esc(who)} ${varios ? 'reúnen' : 'reúne'} ${t.si} de ${total} escaños.` : `Faltan ${falta} escaños para la mayoría absoluta (${maj}). ${simple ? `Hay mayoría simple: ${t.si} a favor frente a ${t.no} en contra.` : ''}`;
      law = 'Cada institución insular o foral tiene su propio procedimiento de elección de presidencia; aquí se calcula la mayoría del pleno.';
    } else {
      titulo = !t.si ? 'No hay investidura' : abs ? 'Investidura en la primera votación' : simple ? 'Investidura en la segunda votación' : 'No hay investidura'; falla = !abs && !simple;
      why = !t.si ? 'Ninguna candidatura vota a favor.'
          : abs ? `${esc(who)} ${varios ? 'suman' : 'suma'} ${t.si} síes, ${t.si === maj ? 'justo los' : `${t.si - maj} más de los`} ${maj} que hacen falta.`
          : simple ? `En la primera votación faltan ${falta} síes. En la segunda, 48 horas después, basta con más síes que noes: ${t.si} frente a ${t.no}.`
          : `Faltan ${falta} síes para la mayoría absoluta, y en la segunda votación los noes (${t.no}) ${t.no === t.si ? 'empatan con' : 'superan a'} los síes (${t.si}).`;
      law = cfg.regla === 'congreso'
        ? 'Art. 99 de la Constitución: mayoría absoluta en la primera votación; simple en la segunda, 48 horas después. Si en dos meses nadie es investido, se disuelven las Cortes.'
        : 'Regla general de los estatutos de autonomía: mayoría absoluta en la primera votación y simple en las siguientes. Algunos parlamentos tienen procedimientos propios.';
    }
    const siVotos = hayVotos ? st.partidos.filter(p => st.voto.get(p.id) === 'si').reduce((a, p) => a + (p.votos || 0), 0) : 0;
    const votosLinea = siVotos ? `<p class="small">Las candidaturas del sí sumaron <b>${fmt(siVotos)} votos</b>${votosTot ? `: el ${fmtPct(100 * siVotos / votosTot)} de los votos válidos` : ''}.</p>` : '';
    const sinAsignar = total - t.asig;
    $ver.className = 'verdict' + (falla ? ' falla' : '');
    $ver.innerHTML = `<p class="v-t">${titulo}</p><p class="why">${why}</p>
      <div class="figures"><div class="fig"><span class="v">${t.si}</span><span class="k">a favor</span></div><div class="fig"><span class="v">${t.ab}</span><span class="k">abstención</span></div><div class="fig"><span class="v">${t.no}</span><span class="k">en contra</span></div>${sinAsignar > 0 ? `<div class="fig"><span class="v">${sinAsignar}</span><span class="k">sin asignar</span></div>` : ''}</div>${votosLinea}`;
    $law.textContent = law;
    st.titulo = titulo;
    st.veredicto = titulo + '. ' + textoPlano(why);
  }
  function drawList(){
    const parts = st.partidos.slice().sort((a, b) => seatsOf(b) - seatsOf(a) || (b.votos || 0) - (a.votos || 0));
    const conLogos = parts.some(p => (cfg.editable || seatsOf(p) > 0) && logoDe(p));
    $list.classList.toggle('con-logos', conLogos);
    $list.innerHTML = '';
    for (const p of parts){
      if (!cfg.editable && seatsOf(p) === 0) continue;
      const v = st.voto.get(p.id);
      const row = document.createElement('div');
      row.className = 'prow'; row.setAttribute('role', 'listitem'); row.dataset.p = p.id;
      const pct = hayVotos && votosTot && p.votos ? fmtPct(100 * p.votos / votosTot) : '';
      const vts = hayVotos && p.votos ? fmt(p.votos) + ' votos' : '';
      row.innerHTML = `<span class="sw" style="background:${p.color}"></span>${conLogos ? `<span class="plogo">${logoHTML(logoDe(p))}</span>` : ''}
        <div class="pname"><b></b><small></small></div>
        ${cfg.editable ? `<div class="pseats step">
          <button type="button" class="stp" data-step="-1" tabindex="-1" aria-label="Un escaño menos para ${esc(niceSig(p.sig))}">−</button>
          <input type="number" inputmode="numeric" min="0" max="${total}" value="${seatsOf(p)}" id="esc-${p.id}" aria-label="Escaños de ${esc(niceSig(p.sig))}">
          <button type="button" class="stp" data-step="1" tabindex="-1" aria-label="Un escaño más para ${esc(niceSig(p.sig))}">+</button>
        </div>` : `<div class="pseats"${vts ? ` title="${vts}${pct ? ` (${pct})` : ''}"` : ''}><span class="e">${seatsOf(p)}<span class="vh"> escaños</span></span>${vts ? `<small class="pv">${vts}</small>` : ''}${pct ? `<small class="pp">${pct}</small>` : ''}</div>`}
        <div class="seg" role="radiogroup" aria-label="Voto de ${esc(niceSig(p.sig))}">
          <button type="button" role="radio" data-v="si" aria-checked="${v === 'si'}" tabindex="${v === 'si' ? 0 : -1}">Sí</button>
          <button type="button" role="radio" data-v="abs" aria-checked="${v === 'abs'}" tabindex="${v === 'abs' ? 0 : -1}" aria-label="Abstención">Abst.</button>
          <button type="button" role="radio" data-v="no" aria-checked="${v === 'no'}" tabindex="${v === 'no' ? 0 : -1}">No</button>
        </div>`;
      row.querySelector('b').textContent = niceSig(p.sig);
      const nm = p.nota ? p.nota : p.nom && norm(p.nom) !== norm(p.sig) ? nice(p.nom) : '';
      const sm = row.querySelector('small'); sm.textContent = nm; sm.title = nm;
      row.addEventListener('pointerenter', () => highlight(p.id));
      row.addEventListener('pointerleave', () => highlight(null));
      $list.appendChild(row);
    }
    drawSum();
  }
  function drawSum(){
    if (!$sum) return;
    const t = totals();
    $sum.innerHTML = t.asig === total ? `<span>Escaños repartidos: <b>${t.asig} de ${total}</b></span><span>Cuadra</span>`
      : `<span>Escaños repartidos: <b>${t.asig} de ${total}</b></span><span class="warn">${t.asig < total ? `Faltan ${total - t.asig}` : `Sobran ${t.asig - total}`}</span>`;
  }
  function drawOrigen(){
    if (!$orig) return;
    root.querySelectorAll('.simctl-b [data-base]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.base === st.base)));
    const b = (cfg.simBases || []).find(x => x.k === st.base);
    const txt = st.base === 'cero' ? `Todas las candidaturas empiezan con 0 escaños. Escribe el número de cada una o usa − y + hasta repartir los ${total}.`
      : b ? b.origen : 'Escenario guardado en este navegador.';
    const o = txt + (st.mod && st.base !== null ? ' Incluye tus cambios.' : '');
    if ($orig.textContent !== o) $orig.textContent = o;
  }
  // mayorías posibles: cada coalición mínima es una barra que cruza la línea de la mayoría
  function drawCoal(){
    const parts = st.partidos.map(p => ({...p, esc: seatsOf(p)}));
    const sol = parts.find(p => p.esc >= maj);
    const list = minimalWinning(parts, maj), n = list.length;
    const shown = st.showAll ? list.slice(0, 120) : list.slice(0, 8);
    $coal.innerHTML = `<div class="coal-head"><h2>Mayorías absolutas posibles</h2><p class="small muted">${n === 1 ? 'Solo una combinación llega a la mayoría absoluta. Púlsala para probarla.'
        : n ? `${miles(n)} combinaciones mínimas: si se va cualquiera de sus miembros, se pierde la mayoría. Pulsa una para probarla.` : 'Ninguna combinación alcanza la mayoría absoluta.'}</p>
        ${sol ? `<p class="small">${esc(niceSig(sol.sig))} tiene mayoría absoluta en solitario (${sol.esc} de ${total}).</p>` : ''}</div>
      ${n ? '<ul class="coal-list"></ul>' : ''}
      ${n > 8 ? `<div><button class="btn ghost" type="button" data-act="todas">${st.showAll ? 'Ver menos' : `Ver las ${Math.min(n, 120)}${n > 120 ? ' primeras' : ''}`}</button></div>` : ''}`;
    const box = $coal.querySelector('.coal-list'), mk = (100 * maj / total).toFixed(3);
    for (const c of shown){
      const li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'cbox';
      const cv = hayVotos ? c.members.reduce((a, m) => a + (m.votos || 0), 0) : 0;
      const lgs = c.members.map(m => logoHTML(logoDe(m))).join('');
      b.innerHTML = `<span class="c-nom">${lgs ? `<span class="c-logos" aria-hidden="true">${lgs}</span>` : ''}<span class="c-txt"></span></span>${cv ? `<span class="c-cv">${votosTexto(cv)}</span>` : ''}<span class="c-n">${c.s}<small>${c.s === maj ? 'justo la mayoría' : `${c.s - maj} de margen`}</small></span>
        <span class="c-barra" aria-hidden="true">${c.members.map(m => `<i style="flex:${m.esc} 1 0;background:${m.color}"></i>`).join('')}<i style="flex:${Math.max(0, total - c.s)} 1 0"></i><span class="m" style="left:${mk}%"></span></span>`;
      const nombresC = c.members.map(m => niceSig(m.sig));
      b.querySelector('.c-txt').textContent = nombresC.join(' + ');
      b.setAttribute('aria-label', `Probar esta coalición: ${nombresC.join(', ')}, ${c.s} escaños`);
      b.addEventListener('click', () => { editado(); st.partidos.forEach(p => st.voto.set(p.id, c.members.some(m => m.id === p.id) ? 'si' : 'no')); refresh(false);
        const r = $hemi.getBoundingClientRect(); if (r.bottom < 60 || r.top > innerHeight - 60) $hemi.scrollIntoView({behavior: sinMovimiento() ? 'auto' : 'smooth', block: 'center'}); });
      li.appendChild(b); box.appendChild(li);
    }
  }
  function exportar(btn){
    const E = cfg.exportar, rc = cfg.recuento || null;
    const txt0 = btn.innerHTML; btn.disabled = true;
    try {
      const VOTO = {si: 'Sí', abs: 'Abstención', no: 'No'};
      const rows = st.partidos.map(p => [p.sig, p.nom, p.color, p.fam, cfg.editable ? null : (p.votos ?? null), seatsOf(p), p.id]);
      const t = totals();
      const h1 = [[{v: 'pactómetro.es · ' + E.institucion, s: 't'}], [{v: E.eleccion, s: 'sub'}], [],
        ['Escaños', total], ['Mayoría absoluta', maj], E.fecha ? ['Fecha', fecha(E.fecha)] : null, ['Fuente', fuenteTexto(E.fuente)], $orig ? ['Punto de partida', $orig.textContent] : null, []].filter(Boolean);
      const rec = bloqueRecuentoExcel(rc); if (rec.length) h1.push(...rec, []);
      h1.push([{v: 'Resultados y escenario del pactómetro', s: 'sub'}]);
      const r0 = h1.length;
      const tabla = tablaResultadosExcel(rows, cfg.editable ? null : rc, total, {cab: ['Voto en el pactómetro'], fila: r => [VOTO[st.voto.get(r[6])] || 'No']});
      h1.push(...tabla);
      const fin = h1.length - 1;
      h1.push([], [{v: 'Escenario', s: 'sub'}], ['Sí', t.si], ['Abstención', t.ab], ['No', t.no], ['Resultado', st.veredicto || '']);
      h1.push(...pieExcel(fuenteTexto(E.fuente)));
      const hojas = [{name: 'Pactómetro', rows: h1, cols: [30, 46, 34, 14, 15, 10, 11, 20], filter: XLSX.rango(r0, 8, r0 + tabla.length - 2)}];
      // mayorías posibles
      const parts = st.partidos.map(p => ({...p, esc: seatsOf(p)}));
      const list = minimalWinning(parts, maj).slice(0, 5000);
      const validos = validosDe(rows, rc);
      const h2 = [[{v: 'Mayorías absolutas posibles · ' + E.institucion, s: 't'}], [{v: `${E.eleccion} · mayoría absoluta: ${maj} de ${total}. Coaliciones mínimas ganadoras: si sale cualquiera de sus miembros, se pierde la mayoría.`, s: 'note'}], [],
        ['Nº', 'Candidaturas', 'Número de candidaturas', 'Escaños', 'Por encima de la mayoría', 'Votos', '% votos válidos'].map(v => ({v, s: 'h'}))];
      list.forEach((c, i) => { const v = hayVotos ? c.members.reduce((a, m) => a + (m.votos || 0), 0) : null; h2.push([i + 1, c.members.map(m => `${niceSig(m.sig)} (${m.esc})`).join(' + '), c.k, c.s, c.s - maj, v, {v: v && validos ? v / validos : null, s: 'pct'}]); });
      if (!list.length) h2.push(['', 'Ninguna combinación alcanza la mayoría absoluta']);
      hojas.push({name: 'Mayorías posibles', rows: h2, cols: [6, 70, 12, 10, 14, 14, 14], freeze: 4, filter: list.length ? XLSX.rango(3, 7, 3 + list.length) : null});
      // histórico de la institución
      if (E.historico && E.historico.length){
        const h3 = [[{v: 'Histórico · ' + E.institucion, s: 't'}], [], ['Elección', 'Fecha', 'Escaños de la cámara', 'Mayoría absoluta', 'Candidatura', 'Nombre completo', 'Familia política', 'Votos', '% votos válidos', 'Escaños', '% escaños'].map(v => ({v, s: 'h'}))];
        const h4 = [[{v: 'Participación · ' + E.institucion, s: 't'}], [], ['Elección', 'Fecha', 'Censo', 'Votantes', 'Participación', 'Votos válidos', 'A candidaturas', 'En blanco', 'Nulos'].map(v => ({v, s: 'h'}))];
        for (const el of E.historico){
          const rcx = el.rc || null, vv = validosDe(el.r, rcx), filas = el.r.slice().sort((a, b) => (b[5] || 0) - (a[5] || 0) || (b[4] || 0) - (a[4] || 0));
          const ot = otrasFila(el.r, rcx); if (ot) filas.push(ot);
          for (const r of filas) h3.push([el.eleccion, el.fecha ? fechaCorta(el.fecha) : '', el.total, Math.floor(el.total / 2) + 1, niceSig(r[0]), r[1] ? nice(r[1]) : '', famNombre(r[3]), r[4] ?? null, {v: r[4] && vv ? r[4] / vv : null, s: 'pct'}, r[5] || 0, {v: pct01(r[5] || 0, el.total), s: 'pct'}]);
          if (rcx) h4.push([el.eleccion, el.fecha ? fechaCorta(el.fecha) : '', rcx.censo, rcx.votantes, {v: rcx.censo && rcx.votantes !== null ? rcx.votantes / rcx.censo : null, s: 'pct'}, rcx.validos, rcx.cand, rcx.blancos, rcx.nulos]);
        }
        hojas.push({name: 'Histórico', rows: h3, cols: [16, 11, 10, 10, 22, 46, 32, 13, 12, 9, 10], freeze: 3, filter: XLSX.rango(2, 11, h3.length - 1)});
        if (h4.length > 3) hojas.push({name: 'Participación', rows: h4, cols: [16, 11, 13, 13, 13, 13, 14, 12, 12], freeze: 3});
      }
      if (E.provincias){
        const h5 = [[{v: 'Resultados por provincia · ' + E.eleccion, s: 't'}], [], ['Provincia', 'Escaños de la provincia', 'Candidatura', 'Nombre completo', 'Votos', '% votos (listados)', 'Escaños'].map(v => ({v, s: 'h'}))];
        Object.keys(E.provincias).sort((a, b) => E.provincias[a].n.localeCompare(E.provincias[b].n, 'es')).forEach(k => { const pv = E.provincias[k], sv = pv.r.reduce((a, r) => a + (r[4] || 0), 0); pv.r.forEach(r => h5.push([pv.n, pv.escanos, niceSig(r[0]), r[1] ? nice(r[1]) : '', r[4] ?? null, {v: r[4] && sv ? r[4] / sv : null, s: 'pct'}, r[5] || 0])); });
        hojas.push({name: 'Provincias', rows: h5, cols: [24, 12, 22, 46, 13, 12, 9], freeze: 3, filter: XLSX.rango(2, 7, h5.length - 1)});
      }
      XLSX.descargar(hojas, 'pactometro-' + (E.archivo || archivoSlug(E.institucion + ' ' + E.eleccion)));
    } catch(e){ console.error(e); alertaExcel(btn); }
    finally { setTimeout(() => { btn.disabled = false; btn.innerHTML = txt0; delete btn.dataset.err; }, btn.dataset.err ? 3500 : 600); }
  }
  function save(){ if (cfg.simKey && !st.compartido) store.set(cfg.simKey, {base: st.base, mod: st.mod, partidos: st.partidos.map(p => ({sig: p.sig, nom: p.nom, color: p.color, fam: p.fam, esc: seatsOf(p), nota: p.nota || ''})), voto: st.partidos.map(p => st.voto.get(p.id))}); }
  function refresh(coal = true){ drawHemi(); drawVerdict(); drawMarcador(); drawList(); if (coal) drawCoal(); drawOrigen(); save();
    if (cfg.alCambiar){ const m = new Map(); st.partidos.forEach(p => { const v = st.voto.get(p.id); if (v !== 'no') m.set(norm(niceSig(p.sig)), v); }); cfg.alCambiar(m); } }
  function editado(){ if (st.compartido){ st.compartido = false; avisoCompartido(); } }
  function escanosCambiados(){ editado(); st.mod = true; drawHemi(); drawVerdict(); drawMarcador(); drawCoal(); drawSum(); drawOrigen(); save(); }
  function cargarBase(k){
    if (k === 'cero'){ st.partidos.forEach(p => p.esc = 0); st.voto = new Map(st.partidos.map(p => [p.id, 'no'])); }
    else {
      const b = (cfg.simBases || []).find(x => x.k === k); if (!b) return;
      const t = Date.now();
      st.partidos = b.partidos.map((p, i) => ({...p, id: 'b' + i + '-' + t})); st.voto = new Map(st.partidos.map(p => [p.id, 'no']));
    }
    editado(); st.base = k; st.mod = false; st.showAll = false; refresh();
  }
  // ---------------------------------------------------------------- compartir
  const PALETA = ['#8d6e63', '#5c7a99', '#7e8f3a', '#8c6f8f', '#9e7a4a', '#5f8a8b'];
  const clave = sig => norm(niceSig(sig)).replace(/[^a-z0-9]+/g, '');
  function leerCompartido(){
    const si = paramLista('si'), ab = paramLista('abs'), ps = paramLista('p');
    if (cfg.editable && ps.length){
      const ref = {}; (cfg.simBases || []).forEach(b => b.partidos.forEach(x => { if (!ref[clave(x.sig)]) ref[clave(x.sig)] = x; }));
      cfg.partidos.forEach(x => { if (!ref[clave(x.sig)]) ref[clave(x.sig)] = x; });
      const filas = ps.map(x => x.split('~')).filter(x => x[0] && x[0].length <= 40).slice(0, 40);
      if (!filas.length) return;
      st.partidos = filas.map(([sig, n, v], i) => { const r = ref[clave(sig)];
        return {id: 'u' + i, sig: r ? r.sig : sig, nom: r ? r.nom : 'Candidatura añadida en el simulador', color: r ? r.color : PALETA[i % PALETA.length], fam: r ? r.fam : 'local', votos: null,
          esc: Math.max(0, Math.min(total, parseInt(n, 10) || 0)), nota: r && r.nota || ''}; });
      st.voto = new Map(st.partidos.map((p, i) => [p.id, {s: 'si', a: 'abs'}[filas[i][2]] || 'no']));
      st.base = null; st.mod = true; st.compartido = true;
    } else if (si.length || ab.length){
      const S = new Set(si.map(clave)), A = new Set(ab.map(clave));
      st.partidos.forEach(p => st.voto.set(p.id, S.has(clave(p.sig)) ? 'si' : A.has(clave(p.sig)) ? 'abs' : 'no'));
      st.compartido = !!cfg.simKey;
    }
  }
  function avisoCompartido(){
    const el = root.querySelector('.share-aviso');
    el.hidden = !st.compartido;
    el.innerHTML = st.compartido ? `<p><b>Escenario compartido por enlace.</b> Tu escenario guardado no se toca mientras no cambies nada. <a href="${esc(location.pathname)}">Volver a mi escenario</a></p>` : '';
  }
  const quienesSi = () => ordered().filter(p => st.voto.get(p.id) === 'si').map(p => niceSig(p.sig));
  function textoEscenario(){
    const t = totals(), unidad = cfg.regla === 'municipal' ? 'concejales' : 'escaños', n = quienesSi();
    const inst = (cfg.exportar && cfg.exportar.institucion) || 'esta institución';
    if (!n.length) return `¿Quién puede gobernar en ${inst}? Prueba los pactos posibles en pactómetro.es`;
    const quien = n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1];
    return `${quien} ${n.length > 1 ? 'suman' : 'tiene'} ${t.si} de ${total} ${unidad} (${inst}): ${t.si >= maj ? 'mayoría absoluta' : `${n.length > 1 ? 'les' : 'le'} faltan ${maj - t.si} para la mayoría absoluta, que está en ${maj}`}.`;
  }
  function consultaEscenario(){
    const lista = arr => arr.map(x => encodeURIComponent(String(x).replace(/[~,]/g, ' '))).join(',');
    const q = new URLSearchParams(location.search); ['si', 'abs', 'p'].forEach(k => q.delete(k));
    let extra = '';
    if (cfg.editable) extra = 'p=' + st.partidos.filter(p => seatsOf(p) > 0).map(p => `${encodeURIComponent(String(p.sig).replace(/[~,]/g, ' '))}~${seatsOf(p)}~${{si: 's', abs: 'a'}[st.voto.get(p.id)] || 'n'}`).join(',');
    else {
      const si = st.partidos.filter(p => st.voto.get(p.id) === 'si' && seatsOf(p) > 0).map(p => p.sig), ab = st.partidos.filter(p => st.voto.get(p.id) === 'abs' && seatsOf(p) > 0).map(p => p.sig);
      extra = [si.length ? 'si=' + lista(si) : '', ab.length ? 'abs=' + lista(ab) : ''].filter(Boolean).join('&');
    }
    const base = q.toString();
    return [base, extra].filter(Boolean).join('&');
  }
  const enlaceEscenario = () => { const qq = consultaEscenario(); return 'https://pactometro.es' + ((cfg.compartir && cfg.compartir.path) || location.pathname) + (qq ? '?' + qq : ''); };
  function codigoInsertar(){
    const qq = consultaEscenario().replace(/(^|&)eleccion=[^&]*/, '').replace(/^&/, '');
    const src = 'https://pactometro.es/widget/?i=' + encodeURIComponent((cfg.compartir && cfg.compartir.ruta) || rutaActual()) + (qq ? '&' + qq : '');
    const tit = (cfg.exportar && cfg.exportar.institucion) || 'pactómetro.es';
    return `<iframe src="${src}" title="Pactómetro: ${esc(tit)}" width="100%" height="480" style="border:0;max-width:680px" loading="lazy"></iframe>`;
  }
  function abrirCompartir(btn){
    const $s = root.querySelector('.share');
    const abrir = $s.hidden;
    btn.setAttribute('aria-expanded', String(abrir));
    if (!abrir){ $s.hidden = true; return; }
    const url = enlaceEscenario(), txt = textoEscenario(), u = encodeURIComponent(url), tt = encodeURIComponent(txt);
    const red = (n, href) => `<a class="btn ghost" href="${href}" target="_blank" rel="noopener">${n}<span class="vh"> (se abre en una pestaña nueva)</span></a>`;
    $s.innerHTML = `<h3 class="share-h" tabindex="-1">Compartir este escenario</h3>
      <p class="share-res">${esc(txt)}</p>
      <label class="share-l" for="share-url-${uid}">Enlace</label>
      <div class="share-row"><input id="share-url-${uid}" type="text" readonly value="${esc(url)}"><button class="btn" type="button" data-act="copiar">Copiar enlace</button></div>
      <div class="share-red">${red('WhatsApp', `https://wa.me/?text=${encodeURIComponent(txt + ' ' + url)}`)}${red('Telegram', `https://t.me/share/url?url=${u}&text=${tt}`)}${red('X', `https://twitter.com/intent/tweet?text=${tt}&url=${u}`)}${red('Bluesky', `https://bsky.app/intent/compose?text=${encodeURIComponent(txt + ' ' + url)}`)}${red('LinkedIn', `https://www.linkedin.com/sharing/share-offsite/?url=${u}`)}<a class="btn ghost" href="mailto:?subject=${encodeURIComponent('Pactómetro: ' + ((cfg.exportar && cfg.exportar.institucion) || 'pactos'))}&body=${encodeURIComponent(txt + '\n\n' + url)}">Correo</a>
        ${navigator.share ? '<button class="btn ghost" type="button" data-act="nativo">Más opciones…</button>' : ''}</div>
      <div class="share-img"><button class="btn" type="button" data-act="imagen">Descargar imagen</button><span class="small muted">Imagen de 1200 × 630 con el hemiciclo, lista para redes sociales.</span></div>
      <details class="share-emb"><summary>Insertar en tu web</summary>
        <p class="small">Copia este código en tu web o blog para mostrar este pactómetro. No usa cookies ni guarda datos de quien lo ve.</p>
        <label class="vh" for="share-emb-${uid}">Código para insertar</label><textarea id="share-emb-${uid}" readonly rows="3">${esc(codigoInsertar())}</textarea>
        <button class="btn ghost" type="button" data-act="copiar-emb">Copiar código</button></details>
      <p class="share-st small" role="status"></p>`;
    $s.hidden = false;
    $s.querySelector('.share-h').focus();
  }
  async function copiar(texto, campo){
    const st2 = root.querySelector('.share-st');
    try { await navigator.clipboard.writeText(texto); st2.textContent = 'Copiado.'; }
    catch(e){ campo.focus(); campo.select(); st2.textContent = 'Seleccionado: pulsa Ctrl+C (o mantén pulsado y elige Copiar).'; }
  }
  function recortar(x, t, w){ if (x.measureText(t).width <= w) return t; while (t.length > 1 && x.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; }
  async function imagenEscenario(){
    // la imagen para redes, con el mismo diseño que la web: papel blanco, tinta negra y solo el color de los partidos
    const W = 1200, H = 630, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d');
    try { await Promise.all(['800 40px Archivo', '600 22px Archivo'].map(f => document.fonts.load(f))); } catch(e){}
    const INK = '#000000', MUT = '#4d5560', VAC = '#e3e6ea', SANS = 'Archivo, Arial, sans-serif';
    // el ancho (fontStretch) va después de cada cambio de fuente: la propiedad font lo devuelve a normal
    const letra = (f, w = 'normal') => { x.font = f; try { x.fontStretch = w; } catch(e){} };
    const mezcla = (c, f) => { const n = parseInt(c.slice(1), 16), m = k => Math.round(((n >> k) & 255) * f + 255 * (1 - f)); return /^#[0-9a-f]{6}$/i.test(c) ? `rgb(${m(16)},${m(8)},${m(0)})` : VAC; };
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
    const t1 = (cfg.exportar && cfg.exportar.institucion) || 'pactómetro.es', t2 = (cfg.exportar && cfg.exportar.eleccion) || '';
    x.fillStyle = INK; letra(`800 40px ${SANS}`, 'expanded'); x.fillText(recortar(x, t1, W - 100), 50, 76);
    letra(`500 22px ${SANS}`); x.fillStyle = MUT; x.fillText(recortar(x, t2, W - 100), 50, 110);
    // hemiciclo: primero los síes con su color, luego las abstenciones en tono claro y el resto en gris
    const cx = 330, cy = 486, S = 262 / rMax, r = Math.max(1.6, rad * S * .84);
    const seats = []; for (const p of ordered()) for (let k = 0; k < seatsOf(p); k++) seats.push(p);
    pos.forEach(([a, R], i) => { const p = seats[i], v = p ? st.voto.get(p.id) : 'no';
      x.beginPath(); x.arc(cx + R * Math.cos(a) * S, cy - R * Math.sin(a) * S, r, 0, 2 * Math.PI);
      x.fillStyle = !p ? VAC : v === 'si' ? p.color : v === 'abs' ? mezcla(p.color, .38) : cfg.editable ? mezcla(p.color, .26) : VAC; x.fill(); });
    x.textAlign = 'center';
    if (maj < pos.length){
      const a = (pos[maj - 1][0] + pos[maj][0]) / 2, R0 = rMin - rad * 1.05, R1 = rMax + rad * 1.6;
      x.strokeStyle = INK; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath();
      x.moveTo(cx + R0 * Math.cos(a) * S, cy - R0 * Math.sin(a) * S); x.lineTo(cx + R1 * Math.cos(a) * S, cy - R1 * Math.sin(a) * S); x.stroke(); x.setLineDash([]);
      x.fillStyle = INK; letra(`700 20px ${SANS}`); x.fillText(`Mayoría: ${maj}`, cx + (R1 + .05) * Math.cos(a) * S, cy - (R1 + .05) * Math.sin(a) * S - 10);
    }
    const t = totals();
    x.fillStyle = INK; letra(`800 ${Math.round((rMin - rad) * S * 1.05)}px ${SANS}`, 'extra-condensed'); x.fillText(String(t.si), cx, cy + 4);
    letra(`600 22px ${SANS}`); x.fillText('a favor', cx, cy + 34);
    x.textAlign = 'left';
    // veredicto, cifras y quién vota sí
    const X0 = 690, MAXW = W - X0 - 50;
    letra(`800 30px ${SANS}`, 'semi-expanded'); x.fillStyle = st.titulo && /^(No hay|Sin)/.test(st.titulo) ? MUT : INK;
    const palabras = (st.titulo || '').split(' '), lineas = [''];
    palabras.forEach(w => { const l = lineas[lineas.length - 1], c = l ? l + ' ' + w : w; if (x.measureText(c).width > MAXW && l) lineas.push(w); else lineas[lineas.length - 1] = c; });
    lineas.slice(0, 2).forEach((l, i) => x.fillText(l, X0, 186 + i * 36));
    const yF = 186 + Math.min(2, lineas.length) * 36 + 48;
    [['a favor', t.si], ['abstención', t.ab], ['en contra', t.no]].forEach(([k, v], i) => {
      x.fillStyle = INK; letra(`800 62px ${SANS}`, 'extra-condensed'); x.fillText(String(v), X0 + i * 150, yF);
      x.fillStyle = MUT; letra(`600 17px ${SANS}`); x.fillText(k, X0 + i * 150, yF + 26);
    });
    const si = ordered().filter(p => st.voto.get(p.id) === 'si'), lista = si.length ? si : ordered().slice(0, 7);
    let y = yF + 74;
    x.fillStyle = MUT; letra(`600 17px ${SANS}`); x.fillText(si.length ? 'Votan sí' : 'Composición', X0, y);
    const filas = Math.max(1, Math.min(lista.length > 5 ? 4 : lista.length, Math.floor((H - 96 - y) / 33)));
    const imgs = await Promise.all(lista.slice(0, filas).map(p => logoDe(p) ? cargaLogo(logoDe(p)) : null));
    const xt = imgs.some(Boolean) ? X0 + 78 : X0 + 18;
    lista.slice(0, filas).forEach((p, i) => {
      const yy = y + 34 + i * 33, im = imgs[i];
      x.fillStyle = p.color; x.fillRect(X0, yy - 18, 6, 24);
      if (im){ const h = 26, w = Math.min(52, h * im.naturalWidth / im.naturalHeight), hh = w * im.naturalHeight / im.naturalWidth; x.drawImage(im, X0 + 16 + (52 - w) / 2, yy - 6 - hh / 2, w, hh); }
      x.fillStyle = INK; letra(`600 21px ${SANS}`); x.fillText(recortar(x, niceSig(p.sig), MAXW - (xt - X0) - 60), xt, yy);
      letra(`800 28px ${SANS}`, 'extra-condensed'); x.textAlign = 'right'; x.fillText(String(seatsOf(p)), W - 50, yy + 1); x.textAlign = 'left';
    });
    if (lista.length > filas){ x.fillStyle = MUT; letra(`500 18px ${SANS}`); x.fillText(`y ${lista.length - filas} más`, xt, y + 34 + filas * 33); }
    x.fillStyle = INK; x.fillRect(0, H - 70, W, 2);
    letra(`800 26px ${SANS}`, 'semi-expanded'); x.fillText('pactómetro.es', 50, H - 26);
    x.fillStyle = MUT; letra(`500 18px ${SANS}`); x.textAlign = 'right'; x.fillText('Calcula mayorías y pactos en pactometro.es', W - 50, H - 28); x.textAlign = 'left';
    return new Promise(res => cv.toBlob(res, 'image/png'));
  }
  const nombreImagen = () => 'pactometro-' + archivoSlug(((cfg.exportar && (cfg.exportar.archivo || cfg.exportar.institucion)) || 'escenario')) + '.png';
  async function descargarImagen(btn){
    const txt0 = btn.textContent; btn.disabled = true; btn.textContent = 'Generando…';
    try {
      const blob = await imagenEscenario(); const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = nombreImagen(); document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
      root.querySelector('.share-st').textContent = 'Imagen descargada.';
    } catch(e){ console.error(e); root.querySelector('.share-st').textContent = 'No se pudo generar la imagen.'; }
    finally { btn.disabled = false; btn.textContent = txt0; }
  }
  async function compartirNativo(){
    const url = enlaceEscenario(), text = textoEscenario();
    try {
      let files;
      try { const blob = await imagenEscenario(); const f = new File([blob], nombreImagen(), {type: 'image/png'}); if (navigator.canShare && navigator.canShare({files: [f]})) files = [f]; } catch(e){}
      await navigator.share(files ? {title: 'pactómetro.es', text, url, files} : {title: 'pactómetro.es', text, url});
    } catch(e){ /* cancelado */ }
  }
  root.addEventListener('click', ev => {
    const b = ev.target.closest('button'); if (!b) return;
    const row = b.closest('.prow');
    if (row && b.dataset.step){
      const p = st.partidos.find(q => q.id === row.dataset.p); if (!p) return;
      p.esc = Math.max(0, Math.min(total, seatsOf(p) + (+b.dataset.step)));
      const inp = row.querySelector('input'); if (inp) inp.value = p.esc;
      escanosCambiados();
      return;
    }
    if (row && b.dataset.v){
      const id = row.dataset.p, v = b.dataset.v, foco = row.contains(document.activeElement);
      editado(); st.voto.set(id, v); refresh(false);
      if (foco){ const nb = $list.querySelector(`.prow[data-p="${id}"] [data-v="${v}"]`); if (nb) nb.focus(); }
      return;
    }
    const act = b.dataset.act;
    if (act === 'nadie'){ editado(); st.partidos.forEach(p => st.voto.set(p.id, 'no')); refresh(false); }
    if (act === 'preset'){ editado(); st.partidos.forEach(p => st.voto.set(p.id, (cfg.preset && cfg.preset[p.id]) || 'no')); refresh(false); }
    if (act === 'compartir') abrirCompartir(b);
    if (act === 'copiar') copiar(root.querySelector('.share input').value, root.querySelector('.share input'));
    if (act === 'copiar-emb') copiar(root.querySelector('.share textarea').value, root.querySelector('.share textarea'));
    if (act === 'imagen') descargarImagen(b);
    if (act === 'nativo') compartirNativo();
    if (act === 'todas'){ st.showAll = !st.showAll; drawCoal(); }
    if (act === 'xlsx') exportar(b);
    if (act === 'ceros' || act === 'base'){ cargarBase(b.dataset.base); b.focus(); }
  });
  root.addEventListener('input', ev => {
    const inp = ev.target; if (!inp.id || !inp.id.startsWith('esc-')) return;
    const p = st.partidos.find(q => 'esc-' + q.id === inp.id); if (!p) return;
    p.esc = Math.max(0, Math.min(total, parseInt(inp.value, 10) || 0));
    escanosCambiados();
  });
  root.addEventListener('focusout', ev => {   // normalise what was typed (empty, negative or over the total)
    const inp = ev.target; if (!inp.id || !inp.id.startsWith('esc-')) return;
    const p = st.partidos.find(q => 'esc-' + q.id === inp.id); if (p && inp.value !== String(seatsOf(p))) inp.value = seatsOf(p);
  });
  const form = root.querySelector('.addform');
  if (form) form.addEventListener('submit', ev => {
    ev.preventDefault();
    const name = root.querySelector('#sim-nombre').value.trim(); if (!name) return;
    const seats = Math.max(0, Math.min(total, parseInt(root.querySelector('#sim-escanos').value, 10) || 0));
    const palette = ['#8d6e63', '#5c7a99', '#7e8f3a', '#8c6f8f', '#9e7a4a', '#5f8a8b'];
    const id = 'n' + Date.now();
    st.partidos.push({id, sig: name, nom: 'Candidatura añadida en el simulador', color: palette[st.partidos.length % palette.length], fam: 'local', votos: null, esc: seats});
    editado(); st.voto.set(id, 'no'); st.mod = true; form.reset(); refresh();
  });
  leerCompartido();
  refresh();
  avisoCompartido();
  return root;
}

/* ================================================================ piezas compartidas */
function miniBar(rows, total, deco = false){
  const maj = Math.floor(total / 2) + 1;
  const segs = rows.filter(r => r[5] > 0).map(r => `<i style="width:${(100 * r[5] / total).toFixed(3)}%;background:${r[2]}"${deco ? '' : ` title="${esc(r[0])}: ${r[5]}"`}></i>`).join('');
  const a11y = deco ? 'aria-hidden="true"' : `role="img" aria-label="${esc(rows.filter(r => r[5] > 0).map(r => r[0] + ' ' + r[5]).join(', '))}"`;
  return `<div class="minibar" ${a11y}>${segs}<span class="mk" style="left:${(100 * maj / total).toFixed(3)}%"></span></div>`;
}
function miniLegend(rows, max = 5){
  const r = rows.filter(x => x[5] > 0).slice(0, max);
  const rest = rows.filter(x => x[5] > 0).slice(max).reduce((a, x) => a + x[5], 0);
  return `<div class="minilegend">${r.map(x => `<span><i style="background:${x[2]}"></i>${esc(niceSig(x[0]))} ${x[5]}</span>`).join('')}${rest ? `<span>otros ${rest}</span>` : ''}</div>`;
}
function hbar(label, sub, rows, total, href, opts = {}){
  const maj = Math.floor(total / 2) + 1;
  const segs = rows.filter(r => r[5] > 0).map(r => {
    const w = 100 * r[5] / total, txt = w >= 7 ? r[5] : '';
    return `<i style="width:${w.toFixed(3)}%;background:${r[2]};color:${ink(r[2])}" data-tip="${esc(niceSig(r[0]))}|${r[5]}|${esc(nice(r[1] || ''))}">${txt}</i>`;
  }).join('');
  return `<a class="hbar" href="${href}"><span class="lab"><b>${esc(label)}</b><span>${esc(sub)}</span></span><span class="bar">${segs}${opts.noMark ? '' : `<span class="mk" style="left:${(100 * maj / total).toFixed(3)}%"></span>`}</span></a>`;
}
function wireBarTips(container, unit = 'escaños'){
  container.addEventListener('pointerover', ev => {
    const i = ev.target.closest('[data-tip]'); if (!i) return;
    const [sig, n, nom] = i.dataset.tip.split('|');
    showTip(ev, `<strong>${fmt(+n)} ${unit}</strong>${esc(sig)}${nom && nom !== sig ? ': ' + esc(nom) : ''}`);
  });
  container.addEventListener('pointermove', ev => { if (!tip.hidden) moveTip(ev); });
  container.addEventListener('pointerout', ev => { if (ev.target.closest('[data-tip]')) hideTip(); });
}
function resultsTable(rows, opts = {}){
  const validos = opts.validos || rows.reduce((a, r) => a + (r[4] || 0), 0);
  const hasV = rows.some(r => r[4]);
  return `<div class="tablewrap"><table class="data"><thead><tr><th>Candidatura</th>${hasV ? '<th class="n">Votos</th><th class="n">%</th>' : ''}<th class="n">${opts.unit || 'Escaños'}</th></tr></thead><tbody>
    ${rows.map(r => `<tr><td><span class="sw" style="background:${r[2]}"></span>${tlogo(rows.map(x => ({sig: x[0], nom: x[1], fam: x[3]})), {sig: r[0], nom: r[1], fam: r[3]})}<b>${esc(niceSig(r[0]))}</b>${r[1] && norm(r[1]) !== norm(r[0]) ? ` <span class="muted small nm">${esc(nice(r[1]))}</span>` : ''}</td>${hasV ? `<td class="n">${fmt(r[4])}</td><td class="n">${r[4] ? fmtPct(100 * r[4] / validos) : '—'}</td>` : ''}<td class="n"><b>${r[5]}</b></td></tr>`).join('')}
  </tbody></table></div>`;
}
function badge(fuente){
  if (fuente === 'simulacion') return '<span class="badge compilado" title="Escenario que puedes cambiar; no es un resultado electoral">Simulación</span>';
  return fuente === 'compilada'
    ? '<span class="badge compilado" title="Resultados recopilados de fuentes públicas y verificados (sumas de escaños)">Recopilado</span>'
    : '<span class="badge" title="Ficheros oficiales del Ministerio del Interior o del Congreso">Dato oficial</span>';
}
// Pactómetro del 29-N: de partida votan sí PP, Vox y UPN (132 + 52 + 2 = 186 escaños)
const PRESET_29N = ['pp', 'vox', 'upn'];
const PRESET_29N_NOTA = 'Empieza con PP, Vox y UPN a favor (186 escaños). Cambia el voto de cada partido para probar otras mayorías.';
function presetByFam(partidos, siFams, absFams = []){
  const pr = {};
  partidos.forEach(p => { if (siFams.includes(p.fam)) pr[p.id] = 'si'; else if (absFams.includes(p.fam)) pr[p.id] = 'abs'; });
  return pr;
}
function presetLargest(partidos){
  const p = partidos.filter(x => x.esc > 0).sort((a, b) => b.esc - a.esc)[0];
  return p ? {[p.id]: 'si'} : {};
}
function alertaExcel(btn){ btn.dataset.err = '1'; btn.textContent = 'No se pudo generar el Excel'; }
const cmpLink = (spec, txt = 'Comparar con otra') => `<a class="tab" href="#comparar?s=${encodeURIComponent(spec)}">${txt}</a>`;
// elecciones de una institución: una fila de años, con la elegida subrayada
const anosNav = (items, etiqueta) => `<nav class="anos" aria-label="${esc(etiqueta)}">${items.map(it => `<a href="${it.href}"${it.actual ? ' aria-current="page"' : ''}>${it.txt}</a>`).join('')}</nav>`;
const anoEleccion = (f, fechas) => fechas.filter(x => x.slice(0, 4) === f.slice(0, 4)).length > 1 ? `${f.slice(0, 4)}<small>${MESES[+f.slice(5, 7) - 1].slice(0, 3)}</small>` : f.slice(0, 4);
// enlaces de una ficha (comparar, mapa, volver al listado)
const enlacesPag = arr => `<p class="enlaces-pag">${arr.filter(Boolean).join('')}</p>`;
function setTitle(t){ if (primeraVista && document.body.dataset.ruta && document.body.dataset.ruta !== '404') return; document.title = t ? `${t} · pactómetro.es` : 'pactómetro.es'; }

/* ================================================================ aviso del 29-N (portada y Congreso) */
// Cuenta atrás con días, horas, minutos y segundos; iniciarCuenta() la pone en marcha. conv: G.convocatoria si ya se ha cargado.
function avisoElecciones(conv, sinEncuesta){
  const c = conv || {decreto_boe: '2026-10-06', campana: ['2026-11-13', '2026-11-27']};
  const camp = c.campana || ['2026-11-13', '2026-11-27'];
  return `<div class="notice cd"><span class="date">29-N</span><div class="cd-main"><p class="cd-titulo">Elecciones generales del domingo 29 de noviembre de 2026</p><div class="cuenta" id="cuenta" role="timer" aria-live="off"></div><p class="cd-meta">${ahoraReal() >= ELEC.cierre ? `Resultados provisionales del Ministerio del Interior. Las nuevas Cortes se constituyen el ${fecha(c.constitucion_cortes || '2026-12-23')}` : `Cortes disueltas por decreto (BOE del ${fechaCorta(c.decreto_boe)}). Campaña del ${+camp[0].slice(8)} al ${+camp[1].slice(8)} de noviembre`}</p></div><div class="row">${ahoraReal() >= ELEC.cierre ? '<a class="btn" href="#directo">Ver los resultados</a><a class="btn ghost" href="#congreso">El nuevo Congreso</a>' : '<a class="btn" href="#congreso-simulador">Simular el 29-N</a><a class="btn ghost" href="#29n">Calendario y cómo se vota</a>'}${encPromo() && !sinEncuesta ? `<a class="btn solid" href="#encuesta">${encModo() === 'previa' ? 'Ver la encuesta' : 'Responder la encuesta · hasta el 22-N'}</a>` : ''}</div></div>`;
}

/* ================================================================ vista: Congreso */
const ULT_GEN = '2026';   // última elección general: /congreso/ (las anteriores en /congreso/AAAA/)
const LEYENDA_ELECCION = k => k.includes('-') ? (k.endsWith('-04') ? 'abril de ' : 'noviembre de ') + k.slice(0, 4) : k;
const SIMULADOR_LEDE = 'Calculadora de pactos y mayorías del Congreso salido de las elecciones generales del 29 de noviembre de 2026: cambia los escaños de los 350 diputados si quieres y comprueba qué pactos alcanzan la mayoría absoluta (176) o la simple en la investidura. Puedes partir del resultado del 29-N, del 23-J, de la composición al disolverse las Cortes o de cero.';
async function viewCongreso(modo, clave){
  const G = await load('generales.json');
  const conv = G.convocatoria;
  const keys = Object.keys(G.congreso).sort();
  const notice = avisoElecciones(conv);
  let data, partidos, preset, presetNota, editable = false, simKey = null, simBases = null, simEstado = null, titulo, fuente = 'oficial', extra = '', cabecera = '';
  const base23 = G.congreso['2023'].r.map(rowToParty);
  const baseDis = G.disolucion.r.map(rowToParty);
  if (modo === 'disolucion'){
    partidos = baseDis; titulo = 'Composición al disolverse las Cortes';
    preset = presetByFam(partidos, ['psoe', 'sumar', 'erc', 'junts', 'bildu', 'pnv', 'podemos', 'bng', 'cc', 'compromis']);
    presetNota = 'Referencia de partida: votan sí los partidos que apoyaron la investidura de noviembre de 2023. Cambia los votos para probar otras mayorías.';
    extra = `<p class="small muted" style="margin-top:10px">${esc(G.disolucion.nota)}</p>`;
    fuente = 'compilada';
  } else if (modo === 'simulador'){
    titulo = 'Simulador de pactos para el 29-N'; editable = true; simKey = 'pacto.sim.v2'; fuente = 'simulacion';
    let D = null; if (ahoraReal().getTime() >= DIRECTO_DESDE) D = await datosDirecto().catch(() => null);
    const from23 = base23.map(p => ({...p, votos: null})), fromDis = baseDis.map(p => ({...p, votos: null}));
    const famDe = {}; base23.concat(baseDis).forEach(p => { if (!famDe[norm(niceSig(p.sig))]) famDe[norm(niceSig(p.sig))] = p.fam; });
    const de29 = D ? D.partidos.filter(p => +p.esc > 0).map((p, i) => ({id: 'n' + i, sig: String(p.sig), nom: String(p.nom || ''), color: /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : '#8a8f98', fam: p.fam || famDe[norm(niceSig(p.sig))] || (norm(String(p.sig)) === 'frenteamplio' ? 'sumar' : 'local'), votos: null, esc: +p.esc, nota: '29-N'})).sort((a, b) => b.esc - a.esc) : null;
    simBases = [
      de29 && de29.length && {k: 'r2026', label: 'Resultado del 29-N', partidos: de29, origen: `Escrutinio provisional de las elecciones generales del 29 de noviembre de 2026 (${fmtEscr(+D.escrutado || 0)} escrutado).`},
      {k: 'r2023', label: 'Resultado del 23-J', partidos: from23, origen: 'Escaños que obtuvo cada candidatura en las elecciones generales del 23 de julio de 2023.'},
      {k: 'dis', label: 'Al disolverse las Cortes', partidos: fromDis, origen: 'Composición del Congreso al disolverse las Cortes, con los cambios de la legislatura.'}].filter(Boolean);
    const saved = store.get(simKey);
    const ok = saved && Array.isArray(saved.partidos) && saved.partidos.length && saved.base !== 'cis';
    const bSaved = ok ? simBases.find(b => b.k === saved.base) : null;
    const votoGuardado = (lista, n) => { const pr = {}; if (saved && Array.isArray(saved.voto) && saved.voto.length === n) lista.forEach((p, i) => { const v = saved.voto[i]; if (v === 'si' || v === 'abs') pr[p.id] = v; }); return pr; };
    if (bSaved && !saved.mod){             // untouched starting point: reload it, so updated data reach returning visitors
      partidos = bSaved.partidos; preset = votoGuardado(partidos, partidos.length); simEstado = {base: bSaved.k, mod: false};
    } else if (ok){
      partidos = saved.partidos.map((p, i) => ({id: 's' + i, sig: String(p.sig), nom: String(p.nom || ''), color: /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '#8a8f98', fam: p.fam || 'local', votos: null, esc: +p.esc || 0, nota: typeof p.nota === 'string' ? p.nota.slice(0, 80) : ''}));
      preset = votoGuardado(partidos, partidos.length);
      simEstado = {base: bSaved || saved.base === 'cero' ? saved.base : null, mod: !!saved.mod};
    } else {
      partidos = simBases[0].partidos; preset = {}; simEstado = {base: simBases[0].k, mod: false};
    }
    presetNota = 'Cambia los escaños con − y + o escribiendo el número, añade candidaturas y marca el voto de cada una. ' + (prefsAceptadas() ? 'El escenario se guarda solo en este navegador.' : 'Tu escenario no se guardará al cerrar la página porque no has aceptado guardar preferencias (puedes cambiarlo en «Configurar cookies», al pie).');
    cabecera = '';
  } else {
    const k = (modo === 'hist' && G.congreso[clave]) ? clave : ULT_GEN;
    data = G.congreso[k];
    partidos = data.r.map(rowToParty);
    titulo = k === ULT_GEN ? 'Elecciones del 29 de noviembre de 2026' : k === '2023' ? 'Elecciones del 23 de julio de 2023' : `Elecciones de ${LEYENDA_ELECCION(k)}`;
    fuente = 'oficial';
    if (data.nota) extra = `<p class="small muted" style="margin-top:10px">${esc(data.nota)}</p>`;
    if (k === '2023'){
      preset = presetByFam(partidos, ['psoe', 'sumar', 'erc', 'junts', 'bildu', 'pnv', 'bng', 'cc']);
      presetNota = 'Votación real de la investidura de Pedro Sánchez (16-11-2023): 179 sí y 171 no.';
    } else if (k === ULT_GEN){
      preset = presetByFam(partidos, PRESET_29N);
      presetNota = PRESET_29N_NOTA;
    } else {
      preset = presetLargest(partidos);
      presetNota = 'Empieza con la candidatura más votada a favor. Usa las combinaciones de abajo para probar mayorías.';
    }
  }
  const validos = data ? (data.votantes - data.nulos) : 0;
  const rcData = data ? recuentoDe(data) : null;
  const kSel = data ? Object.keys(G.congreso).find(k => G.congreso[k] === data) : null;
  const exportar = {institucion: 'Congreso de los Diputados', eleccion: titulo, fecha: data ? data.fecha : null, fuente,
    archivo: 'congreso-' + (kSel || modo), provincias: data ? data.provincias : null,
    historico: modo === 'simulador' ? null : keys.slice().reverse().map(k => ({eleccion: 'Generales ' + LEYENDA_ELECCION(k), fecha: G.congreso[k].fecha, total: 350, r: G.congreso[k].r, rc: recuentoDe(G.congreso[k])}))};
  const tabs = `<div class="tabs">
      <a class="tab" href="#congreso" aria-current="${modo === 'ult' || (modo === 'hist' && clave === ULT_GEN)}">29-N 2026</a>
      <a class="tab" href="#congreso-2023" aria-current="${modo === 'hist' && clave === '2023'}">23-J 2023</a>
      <a class="tab" href="#congreso-disolucion" aria-current="${modo === 'disolucion'}">Al disolverse las Cortes</a>
      <a class="tab" href="#congreso-simulador" aria-current="${modo === 'simulador'}">Simulador</a>
      <select class="select" id="sel-congreso" aria-label="Otras elecciones generales">
        <option value="">Otras elecciones…</option>
        ${keys.slice().reverse().map(k => `<option value="${k}" ${modo === 'hist' && clave === k ? 'selected' : ''}>${G.congreso[k].leg === 'Constituyente' ? 'Constituyentes' : G.congreso[k].leg + ' Legislatura'}, ${fechaCorta(G.congreso[k].fecha)}</option>`).join('')}
      </select>
      ${kSel ? cmpLink('congreso::' + kSel) : modo === 'disolucion' ? '' : cmpLink('congreso::' + ULT_GEN, 'Comparar elecciones')}
    </div>`;
  app.innerHTML = `${notice}
    <div class="page-head"><span class="eyebrow">Congreso de los Diputados, 350 escaños</span><h1>${esc(titulo)}</h1>
    ${modo === 'simulador' ? `<p class="lede">${esc(SIMULADOR_LEDE)}</p>` : ''}
    <div class="row">${badge(fuente)}${data ?`<span class="small muted">${data.leg === 'Constituyente' ? 'Legislatura constituyente' : data.leg + ' Legislatura'}.${data.censo ? ` Censo de ${fmt(data.censo)} electores; participación del ${fmtPct(100 * data.votantes / data.censo)}.` : ''}</span>` : ''}</div></div>
    ${tabs}${cabecera}<div class="sheet pad" id="pacto-slot"></div>${extra}
    <div class="section" id="detalle"></div>${modo === 'simulador' ? '<section class="section" id="sec-faq" hidden></section>' : ''}`;
  iniciarCuenta();
  if (modo === 'simulador') ponerFaq('simulador', app.querySelector('#sec-faq'));
  app.querySelector('#sel-congreso').addEventListener('change', e => { if (e.target.value) irA('congreso-' + e.target.value); });
  app.querySelector('#pacto-slot').appendChild(Pactometro({total: 350, partidos, regla: 'congreso', preset, presetNota, editable, simKey, simBases, simEstado, votosValidos: validos, recuento: rcData, exportar}));
  const det = app.querySelector('#detalle');
  if (data){
    det.innerHTML = `<div class="section-head"><h2>Resultados por candidatura</h2><p>${data.fuente === 'oficial' ? 'Totales nacionales oficiales del Ministerio del Interior. Las candidaturas aparecen tal y como se agregan oficialmente (por ejemplo, las coaliciones con nombre propio en cada comunidad).' : esc(data.nota || '')}</p></div>
      ${resultsTable(data.r, {validos})}
      ${data.provincias ? `<details class="more"><summary>Escaños por provincia</summary><div>${provTable(data.provincias)}</div></details>
      <p class="small"><a href="/mapa/?eleccion=${encodeURIComponent(kSel)}">Ver en el mapa quién ganó cada provincia</a></p>` : ''}`;
  } else if (modo === 'disolucion'){
    det.innerHTML = `<div class="section-head"><h2>De dónde sale esta composición</h2><p>Escaños por partido según la composición de los grupos parlamentarios recogida en fuentes públicas y en la prensa al cierre de la legislatura. No es un dato del Ministerio del Interior: el resultado oficial de las elecciones es el de la pestaña «23-J 2023».</p></div>${resultsTable(G.disolucion.r)}`;
  }
}
function provTable(provs){
  const keys = Object.keys(provs).sort((a, b) => provs[a].n.localeCompare(provs[b].n, 'es'));
  return `<div class="tablewrap" style="margin-top:4px"><table class="data"><thead><tr><th>Provincia</th><th class="n">Escaños</th><th>Reparto</th></tr></thead><tbody>
    ${keys.map(k => { const p = provs[k]; return `<tr><td>${esc(p.n)}</td><td class="n">${p.escanos}</td><td>${p.r.filter(r => r[5] > 0).map(r => `<span class="chip"><i style="background:${r[2]}"></i>${esc(niceSig(r[0]))} ${r[5]}</span>`).join(' ')}</td></tr>`; }).join('')}
  </tbody></table></div>`;
}

/* ================================================================ vista: elecciones del 29-N */
// Información oficial: Constitución (arts. 68-69), LOREG (arts. 85, 96, 162-166), Real Decreto 806/2026 de convocatoria
// (BOE de 6-10-2026) y calendario de la Junta Electoral Central.
const ESC_2026 = {"02":4,"03":12,"04":6,"01":4,"33":7,"05":3,"06":5,"07":8,"08":32,"48":8,"09":4,"10":4,"11":8,"39":5,"12":5,"13":5,"14":6,"15":8,"16":3,"20":6,"17":6,"18":7,"19":3,"21":5,"22":3,"23":5,"24":4,"25":4,"27":4,"28":38,"29":11,"30":10,"31":5,"32":4,"34":3,"35":8,"36":7,"26":4,"37":4,"38":7,"40":3,"41":12,"42":2,"43":6,"44":3,"45":6,"46":16,"47":5,"49":3,"50":7,"51":1,"52":1};   // anexo del Real Decreto 806/2026
const CAL_GOBIERNO = [   // [inicio, fin, qué, detalle]; sin fecha: pasos que dependen de la investidura (Constitución, arts. 99 a 101)
  ['2026-11-29', null, 'Elecciones', 'Se eligieron los 350 diputados del Congreso y 209 senadores.'],
  ['2026-12-04', '2026-12-07', 'Escrutinio general', 'Las juntas electorales provinciales hacen el escrutinio oficial, con los votos llegados del extranjero, y proclaman a los diputados y senadores electos.'],
  ['2026-12-23', null, 'Constitución de las Cortes', 'Sesiones constitutivas del Congreso y del Senado, a las 10:00: los electos juran o prometen la Constitución y cada cámara elige su Mesa.'],
  [null, null, 'Consultas del Rey', 'El Rey se reúne con los representantes de los grupos con escaños en el Congreso y propone un candidato a la Presidencia del Gobierno a través de la presidencia de la cámara (art. 99.1).'],
  [null, null, 'Debate de investidura', 'El candidato expone su programa y pide la confianza del Congreso: en la primera votación necesita mayoría absoluta (176 síes); si no la logra, 48 horas después le basta la mayoría simple, más síes que noes (art. 99.3).'],
  [null, null, 'Nuevo Gobierno', 'Si obtiene la confianza, el Rey lo nombra presidente del Gobierno, toma posesión y nombra a sus ministros (arts. 99.3 y 100). Hasta entonces sigue el Gobierno en funciones (art. 101).'],
  [null, null, 'Si no hay investidura', 'Si dos meses después de la primera votación ningún candidato ha obtenido la confianza, el Rey disuelve las Cortes y se convocan nuevas elecciones (art. 99.5).'],
];
const DH_EJEMPLO = [['A', 168000], ['B', 104000], ['C', 72000], ['D', 64000], ['E', 40000], ['F', 32000]];   // ejemplo del art. 163 LOREG
// Reparto de escaños con la ley D'Hondt entre las candidaturas que superan la barrera (umbral, sobre los votos válidos):
// el 3 % en el Congreso (art. 163 LOREG) y el 5 % en las municipales (art. 180)
function dhondt(cands, blancos, escanos, umbral = .03){
  const validos = cands.reduce((a, c) => a + c.v, 0) + blancos, barrera = validos * umbral;
  const ok = cands.filter(c => c.v > 0 && c.v >= barrera);
  const cocientes = [];
  ok.forEach(c => { for (let d = 1; d <= escanos; d++) cocientes.push({c, d, q: c.v / d}); });
  cocientes.sort((a, b) => b.q - a.q || b.c.v - a.c.v);
  const gana = cocientes.slice(0, escanos);
  const sig = cocientes[escanos], ult = gana[gana.length - 1];
  const sorteo = !!(sig && ult && sig.q === ult.q && sig.c.v === ult.c.v);
  const res = new Map(cands.map(c => [c, 0])); gana.forEach(g => res.set(g.c, res.get(g.c) + 1));
  return {validos, barrera, ok, gana: new Set(gana.map(g => g.c.i + ':' + g.d)), res, ult, sorteo};
}
const fmtQ = q => q.toLocaleString('es-ES', {maximumFractionDigits: 2, useGrouping: 'always'});
// Calculadora D'Hondt: en su página (/calculadora-dhondt/) y en la de las elecciones del 29-N. Los textos son los mismos
// que los de la página estática (scripts/paginas.py, DHONDT_LEDE y DHONDT_PASOS).
const DHONDT_LEDE = "Escribe los votos de cada candidatura, los escaños en juego y la barrera electoral, y la calculadora reparte los escaños con la ley D'Hondt, la que se usa en las elecciones al Congreso, las municipales y las autonómicas. Empieza con el ejemplo de la propia ley.";
const DHONDT_PASOS = '<ol class="enlaces">'
  + '<li><b>Barrera.</b> Quedan fuera las candidaturas que no llegan al mínimo de votos válidos (los de las candidaturas más los votos en blanco): el 3&nbsp;% en cada provincia en las elecciones al Congreso y el 5&nbsp;% en las municipales.</li>'
  + '<li><b>Cocientes.</b> Los votos de cada candidatura se dividen entre 1, 2, 3… hasta el número de escaños que se reparten.</li>'
  + '<li><b>Reparto.</b> Los escaños van a los cocientes más altos, de mayor a menor, hasta repartirlos todos.</li>'
  + '<li><b>Empates.</b> Si dos cocientes coinciden, el escaño es para la candidatura con más votos; si también empatan en votos, se sortea.</li></ol>';
const DH_UMBRALES = [['3', '3 % (Congreso)'], ['5', '5 % (municipales)'], ['0', 'Sin barrera']];
function tablaDhondt(cands, escanos, r, caption){
  const cols = Math.min(escanos, 12);
  const filas = cands.slice().sort((a, b) => b.v - a.v).map(c => {
    const dentro = r.ok.includes(c);
    const celdas = Array.from({length: cols}, (_, j) => { const d = j + 1, g = dentro && r.gana.has(c.i + ':' + d); return `<td class="n${g ? ' win' : ''}${dentro ? '' : ' out'}">${dentro ? fmtQ(c.v / d) : '—'}${g ? '<span class="vh"> (escaño)</span>' : ''}</td>`; }).join('');
    return `<tr><th scope="row">${esc(c.n || 'Sin nombre')}</th><td class="n">${fmtQ(c.v)}</td><td class="n">${r.validos ? fmtPct(100 * c.v / r.validos) : '—'}</td>${celdas}<td class="n"><b>${dentro ? r.res.get(c) : '—'}</b></td></tr>`;
  }).join('');
  return `<div class="tablewrap"><table class="data e-dh-t"><caption class="vh">${caption || "Cocientes de la ley D'Hondt. Las celdas marcadas obtienen escaño."}</caption><thead><tr><th>Candidatura</th><th class="n">Votos</th><th class="n">% válidos</th>${Array.from({length: cols}, (_, j) => `<th class="n">÷ ${j + 1}</th>`).join('')}<th class="n">Escaños</th></tr></thead><tbody>${filas}</tbody></table></div>${escanos > 12 ? '<p class="small muted">Se muestran los doce primeros divisores; el reparto usa todos.</p>' : ''}`;
}
// El ejemplo del artículo 163 de la LOREG: 480.000 votos válidos y 8 escaños
function ejemploDhondt(el){
  if (!el) return;
  const ej = DH_EJEMPLO.map(([n, v], i) => ({i, n, v}));
  el.innerHTML = tablaDhondt(ej, 8, dhondt(ej, 0, 8), "Ejemplo del artículo 163 de la LOREG: cocientes de la ley D'Hondt. Las celdas marcadas obtienen escaño.")
    + '<p class="small">Resultado: A, 4 escaños; B, 2; C, 1, y D, 1. E y F superan el 3 % (14.400 votos) pero sus cocientes no llegan a los ocho más altos.</p>';
}
function htmlCalculadoraDhondt(){
  const provs = Object.entries(ESC_2026).map(([k, s]) => ({n: PROV_NOMBRE[k] || k, s})).sort((a, b) => a.n.localeCompare(b.n, 'es'));
  return `<div class="sheet pad e-dh">
      <div class="e-dh-cfg">
        <label>Escaños en juego <input type="number" id="dh-esc" min="1" max="60" value="8" inputmode="numeric"></label>
        <label>Usar los de una provincia <select class="select" id="dh-prov"><option value="">Elige una provincia</option>${provs.map(p => `<option value="${p.s}">${esc(p.n)} (${p.s})</option>`).join('')}</select></label>
        <label>Votos en blanco <input type="number" id="dh-bl" min="0" value="0" inputmode="numeric"></label>
        <label>Barrera <select class="select" id="dh-um">${DH_UMBRALES.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>
      </div>
      <div class="tablewrap"><table class="data e-dh-in"><caption class="vh">Candidaturas y votos de la calculadora</caption><thead><tr><th>Candidatura</th><th class="n">Votos</th><th><span class="vh">Quitar</span></th></tr></thead><tbody id="dh-rows"></tbody></table></div>
      <div class="row"><button class="btn ghost" type="button" id="dh-add">Añadir candidatura</button><button class="btn ghost" type="button" id="dh-reset">Volver al ejemplo de la ley</button></div>
      <p class="e-dh-sum" id="dh-sum" aria-live="polite"></p>
      <div id="dh-out"></div>
    </div>`;
}
function calculadoraDhondt(raiz){
  const q = s => raiz.querySelector(s);
  const $rows = q('#dh-rows'), $esc = q('#dh-esc'), $bl = q('#dh-bl'), $um = q('#dh-um'), $prov = q('#dh-prov'), $out = q('#dh-out'), $sum = q('#dh-sum');
  if (!$rows) return;
  let filas = DH_EJEMPLO.map(([n, v]) => ({n, v}));
  const pintarFilas = () => {
    $rows.innerHTML = filas.map((f, i) => `<tr><td><input type="text" data-i="${i}" data-f="n" value="${esc(f.n)}" aria-label="Nombre de la candidatura ${i + 1}" maxlength="30"></td><td class="n"><input type="number" data-i="${i}" data-f="v" value="${esc(f.v)}" min="0" inputmode="numeric" aria-label="Votos de la candidatura ${i + 1}"></td><td><button class="btn ghost" type="button" data-q="${i}" aria-label="Quitar la candidatura ${i + 1}"${filas.length < 2 ? ' disabled' : ''}>Quitar</button></td></tr>`).join('');
  };
  const calcular = () => {
    const escanos = Math.max(1, Math.min(60, parseInt($esc.value, 10) || 1)), blancos = Math.max(0, parseInt($bl.value, 10) || 0);
    const pc = Math.max(0, Math.min(99, +$um.value || 0));
    const cands = filas.map((f, i) => ({i, n: String(f.n).trim(), v: Math.max(0, Math.round(+f.v) || 0)}));
    const r = dhondt(cands, blancos, escanos, pc / 100);
    if (!r.validos){ $out.innerHTML = ''; $sum.textContent = 'Escribe los votos de al menos una candidatura.'; return; }
    const reparto = cands.filter(c => r.res.get(c) > 0).sort((a, b) => r.res.get(b) - r.res.get(a)).map(c => `${c.n || 'Sin nombre'} (${r.res.get(c)})`);
    const fuera = cands.filter(c => c.v > 0 && !r.ok.includes(c)).map(c => c.n || 'Sin nombre');
    const barrera = pc ? `La barrera del ${pc} % es de ${fmt(Math.ceil(r.barrera))} votos (sobre ${fmt(r.validos)} válidos).` : `Sin barrera: entran en el reparto todas las candidaturas con votos (${fmt(r.validos)} válidos).`;
    $sum.innerHTML = `<b>Reparto de ${escanos} ${escanos === 1 ? 'escaño' : 'escaños'}:</b> ${esc(listaY(reparto)) || 'ninguno'}. ${barrera}${fuera.length ? ` No llegan: ${esc(listaY(fuera))}.` : ''}${r.ult ? ` El último escaño se adjudica con un cociente de ${fmtQ(r.ult.q)}.` : ''}${r.sorteo ? ' Hay un empate exacto en el último escaño: se resolvería por sorteo.' : ''}`;
    $out.innerHTML = tablaDhondt(cands, escanos, r);
  };
  $rows.addEventListener('input', ev => { const t = ev.target, i = +t.dataset.i; if (!filas[i]) return; filas[i][t.dataset.f] = t.value; calcular(); });
  $rows.addEventListener('click', ev => { const b = ev.target.closest('[data-q]'); if (!b || filas.length < 2) return; filas.splice(+b.dataset.q, 1); pintarFilas(); calcular(); const f = $rows.querySelector('input'); if (f) f.focus(); });
  q('#dh-add').addEventListener('click', () => { filas.push({n: String.fromCharCode(65 + filas.length % 26), v: 0}); pintarFilas(); calcular(); const nf = $rows.querySelector('tr:last-child input'); nf.focus(); nf.select(); });
  q('#dh-reset').addEventListener('click', () => { filas = DH_EJEMPLO.map(([n, v]) => ({n, v})); $esc.value = 8; $bl.value = 0; $um.value = '3'; $prov.value = ''; pintarFilas(); calcular(); });
  // the seats of a province are those of the Congreso: its 3 % barrier goes with them
  $prov.addEventListener('change', ev => { if (ev.target.value){ $esc.value = ev.target.value; $um.value = '3'; calcular(); } });
  $esc.addEventListener('input', calcular); $bl.addEventListener('input', calcular); $um.addEventListener('change', calcular);
  pintarFilas(); calcular();
}

/* ================================================================ vista: calculadora D'Hondt */
function viewDhondt(){
  app.innerHTML = `
  <div class="page-head"><span class="eyebrow">Reparto de escaños</span><h1>Calculadora D'Hondt</h1>
    <p class="lede">${esc(DHONDT_LEDE)}</p></div>
  <div class="section">${htmlCalculadoraDhondt()}</div>
  <section class="section" aria-labelledby="t-como"><div class="section-head"><h2 id="t-como">Cómo funciona la ley D'Hondt</h2></div>
    ${DHONDT_PASOS}
    <p style="margin-top:18px">Este es el ejemplo que trae la propia ley (artículo 163 de la LOREG): 480.000 votos válidos en una provincia que elige 8 diputados.</p>
    <div id="dh-ej"></div></section>
  <section class="section" id="sec-faq" hidden></section>
  <section class="section" aria-labelledby="t-seguir"><div class="section-head"><h2 id="t-seguir">Para seguir</h2></div>
    <ul class="enlaces"><li><a href="#congreso-simulador">Simulador de pactos para el 29-N</a></li><li><a href="#29n">Elecciones generales del 29-N</a>: calendario, candidatos y escaños de cada provincia</li><li><a href="#mapa">Mapa electoral de España</a></li></ul></section>`;
  ejemploDhondt(app.querySelector('#dh-ej'));
  calculadoraDhondt(app);
  ponerFaq('dhondt', app.querySelector('#sec-faq'));
}

// Elecciones del 29-N, ya celebradas: resultado, diputados y senadores electos y calendario hasta el nuevo Gobierno.
// Lo mismo que la página estática (scripts/paginas.py, p29n). Datos: generales.json y 29n.json.
const calGobiernoHTML = () => {
  const dia = t => { const [y, m, d] = t.split('-').map(Number); return new Date(y, m - 1, d).getTime(); };
  const ahora = ahoraReal().getTime();
  return `<ol class="e-gob">${CAL_GOBIERNO.map(([i, f, q, d]) => {
    const est = !i ? '' : ahora >= dia(f || i) + 864e5 ? 'past' : ahora >= dia(i) ? 'now' : '';
    const cuando = !i ? 'Sin fecha fija' : fecha(i) + (f ? ' – ' + fecha(f) : '');
    return `<li class="${est}"><span class="e-gob-f">${cuando}${est === 'past' ? ', hecho' : est === 'now' ? ', ahora' : ''}</span><b>${esc(q)}</b><p>${esc(d)}</p></li>`; }).join('')}</ol>`;
};
function electosHTML(A, prov){
  const E = A && A.electos; if (!E) return '';
  const nom = c => (A.provincias[c] || {}).n || c;
  const lista = c => `<ul class="e-electos e-sw">${E[c].map(([sg, col, ns]) => `<li><span class="sw" style="background:${col}"></span><b>${esc(niceSig(sg))}</b> (${ns.length}): ${esc(ns.join(', '))}</li>`).join('')}</ul>`;
  if (prov) return E[prov] ? lista(prov) : '';
  const n = c => E[c].reduce((t, r) => t + r[2].length, 0);
  return `<div class="e-grid">${Object.keys(E).sort((a, b) => nom(a).localeCompare(nom(b), 'es')).map(c => `<details class="more"><summary><span><b>${esc(nom(c))}</b> <span class="e-n">· ${n(c)} ${n(c) === 1 ? 'diputado' : 'diputados'}</span></span></summary><div>${lista(c)}<p class="small"><a href="#prov-${c}">Resultado y senadores de ${esc(nom(c))}</a></p></div></details>`).join('')}</div>`;
}
function senadoresHTML(A){
  const C = A && A.senado && A.senado.circ; if (!C) return '';
  return `<div class="e-grid">${C.slice().sort((a, b) => a.n.localeCompare(b.n, 'es')).map(c => { const el = c.candidatos.filter(x => x[4]).sort((a, b) => b[2] - a[2]);
    return `<details class="more"><summary><span><b>${esc(c.n)}</b> <span class="e-n">${el.length} ${el.length === 1 ? 'senador' : 'senadores'}</span></span></summary><div><ul class="e-electos">${el.map(x => `<li><b>${esc(x[0])}</b> · ${esc(x[1])} · ${miles(x[2])} votos</li>`).join('')}</ul></div></details>`; }).join('')}</div>`;
}
async function view29N(){
  setTitle('Elecciones del 29-N');
  const [G, A] = await Promise.all([load('generales.json'), load('29n.json').catch(() => null)]);
  const e = G.congreso[ULT_GEN], filas = ordenarFilas(e.r.filter(r => r[5]));
  app.className = 'wrap';
  app.innerHTML = `<div class="page-head"><span class="eyebrow">Elecciones generales del 29 de noviembre de 2026</span><h1>Elecciones generales del 29-N: resultados y formación de gobierno</h1>
    <p class="lede">${esc(filas.map(r => niceSig(r[0]) + ' ' + r[5]).join(', '))}. ${A ? `Participación del ${fmtPct(A.espana.part)}. ` : ''}Las nuevas Cortes se constituyen el 23 de diciembre de 2026; después llegan las consultas del Rey y la investidura.</p></div>
  <nav class="tabs" aria-label="En esta página"><a class="tab" href="#sec-resultado">Resultado</a>${A && A.electos ? '<a class="tab" href="#sec-diputados">Diputados electos</a>' : ''}<a class="tab" href="#sec-senadores">Senadores electos</a><a class="tab" href="#sec-calendario">Calendario</a></nav>
  <section class="section" id="sec-resultado" aria-labelledby="t-res"><div class="section-head"><h2 id="t-res">Resultado</h2><p>Resultados provisionales del Ministerio del Interior${A ? ` (${fmtEscr(A.totalizado)} escrutado)` : ''}. <a href="#directo">Votos, participación, escaños más ajustados y comunidades</a>.</p></div>
    ${resultsTable(filas, {validos: e.votantes - e.nulos, unit: 'Escaños'})}
    ${A && A.nota_cera ? `<p class="small muted">${esc(A.nota_cera)}</p>` : ''}
    <p class="small"><a href="#congreso">El nuevo Congreso en el pactómetro: qué pactos suman 176</a></p></section>
  ${A && A.electos ? `<section class="section" id="sec-diputados" aria-labelledby="t-dip"><div class="section-head"><h2 id="t-dip">Diputados electos</h2><p>Los primeros de cada lista, tantos como escaños obtuvo. ${esc(A.electos_nota || '')}</p></div>${electosHTML(A)}</section>` : ''}
  <section class="section" id="sec-senadores" aria-labelledby="t-sen"><div class="section-head"><h2 id="t-sen">Senadores electos</h2><p>${A ? `${A.senado.electos} senadores elegidos en las urnas: en el Senado se vota a personas y salen los más votados de cada provincia o isla. Resultado provisional (${fmtEscr(A.senado.totalizado)} escrutado).` : ''}</p></div>${senadoresHTML(A)}</section>
  <section class="section" id="sec-calendario" aria-labelledby="t-cal"><div class="section-head"><h2 id="t-cal">De las urnas al nuevo Gobierno</h2><p>Fechas oficiales y pasos que marca la Constitución hasta que haya presidente del Gobierno.</p></div>${calGobiernoHTML()}</section>`;
  app.querySelectorAll('.tabs a[href^="#sec-"]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); const t = app.querySelector(a.getAttribute('href')); if (t) t.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); }));
}

/* ================================================================ vista: autonomías */
// Presidencia actual de una comunidad (autonomicas.json, campo gobierno; los datos están en scripts/presidencias.py). Lo mismo en scripts/paginas.py.
const presidenciaCorta = g => g && g.presidente ? `${g.presidente} (${g.partido})` : '';
function presidenciaHTML(g, etiqueta = 'Presidencia actual'){
  if (!g || !g.presidente) return '';
  const id = logoDe({sig: g.partido, fam: g.fam});
  return `<div class="presi">${id ? `<span class="presi-logo">${logoHTML(id)}</span>` : ''}<div class="presi-txt"><span class="presi-et">${etiqueta}</span>`
    + `<p class="presi-nom"><b>${esc(g.presidente)}</b> (${esc(g.partido)})${g.desde ? `, desde ${g.desde}` : ''}</p>`
    + (g.nota ? `<p class="presi-gob">${esc(g.nota)}</p>` : '') + '</div></div>';
}
// En una elección anterior: quién salió elegido tras ella (gobiernos.json, el primer presidente de la legislatura). En Ceuta y Melilla, hasta 1995, el alcalde.
const presidenciaTrasHTML = (x, id, f, rep) => {   // rep: [fecha, presidente] de la elección siguiente, si fue una repetición
  if (!x) return '';
  const et = (id === 'ceuta' || id === 'melilla') && f < '1995' ? 'Alcaldía tras estas elecciones' : 'Presidencia tras estas elecciones';
  if (x[0]) return presidenciaHTML({presidente: x[0], partido: x[1], fam: x[2], nota: x[3]}, et);
  // sin investidura (Madrid, mayo de 2003): la nota y quién salió de la repetición
  const r = rep && rep[1] && rep[1][0] && +rep[0].slice(0, 4) - +f.slice(0, 4) <= 1
    ? `<p class="presi-gob"><a href="#auto-${id}.${rep[0]}">Presidencia tras la repetición del ${fecha(rep[0])}</a>: <b>${esc(rep[1][0])}</b> (${esc(rep[1][1])})</p>` : '';
  return x[3] || r ? `<div class="presi"><div class="presi-txt"><span class="presi-et">${et}</span>${x[3] ? `<p class="presi-gob">${esc(x[3])}</p>` : ''}${r}</div></div>` : '';
};
async function viewAutonomias(){
  const A = await load('autonomicas.json');
  const ids = Object.keys(A).sort((a, b) => A[a].n.localeCompare(A[b].n, 'es'));
  app.innerHTML = `<div class="page-head"><span class="eyebrow">17 parlamentos y 2 asambleas</span><h1>Parlamentos autonómicos</h1>
    <p class="lede">Resultado de las últimas elecciones de cada comunidad y ciudad autónoma. Entra en cualquiera para probar pactos o recorrer todas sus elecciones desde 1980.</p></div>
    <h2 class="vh">Últimas elecciones de cada comunidad</h2>
    <div class="cards">${ids.map(id => { const a = A[id], e = a.elecciones[a.elecciones.length - 1]; return `<a class="card" href="#auto-${id}">
      <div class="stack" style="gap:2px"><span class="eyebrow">${esc(a.camara)}</span><h3>${esc(a.n)}</h3></div>
      ${miniBar(e.r, e.escanos)}${miniLegend(e.r)}
      <div class="meta"><span>${fecha(e.fecha)}</span><span>${e.escanos} escaños, mayoría ${Math.floor(e.escanos / 2) + 1}</span></div>
      ${a.gobierno ? `<div class="gov">Presidencia: ${esc(presidenciaCorta(a.gobierno))}</div>` : ''}</a>`; }).join('')}</div>
    <div class="section"><div class="section-head"><h2>Quién ganó cada elección</h2><p>Cada franja es una legislatura, del día de las elecciones al de las siguientes, con el color de la candidatura con más escaños. Opaca si tuvo mayoría absoluta; translúcida si no. Pulsa una franja para abrir esa elección.</p></div>
    <div id="tl"></div></div>`;
  app.querySelector('#tl').appendChild(timeline(ids.map(id => ({label: A[id].n, href: x => `#auto-${id}.${x.fecha}`, items: A[id].elecciones.map(e => ({fecha: e.fecha, r: e.r, total: e.escanos}))})), '1980-01-01'));
}
async function viewAutonomia(id, fechaSel){
  const [A, GB] = await Promise.all([load('autonomicas.json'), load('gobiernos.json').catch(() => null)]);
  const a = own(A, id); if (!a) return notFound();
  const els = a.elecciones;
  const e = els.find(x => x.fecha === fechaSel) || els[els.length - 1];
  const ultima = e === els[els.length - 1];
  const partidos = e.r.map(rowToParty);
  const rc = recuentoDe(e), validos = validosDe(e.r, rc);
  // the map shows parliaments as they stood after each round of May elections: the first one this election is part of
  const siguiente = els[els.indexOf(e) + 1];
  const GE = GB && GB[id] && GB[id].e;   // presidentes tras cada elección
  const corteMapa = AUTONOMICAS_CORTE.slice().reverse().find(y => `${y}-07-01` > e.fecha && (!siguiente || siguiente.fecha >= `${y}-07-01`));
  setTitle(a.n);
  app.innerHTML = `<div class="page-head"><span class="eyebrow">${esc(a.camara)}, ${e.escanos} escaños</span><h1>${esc(a.n)}</h1>
    <div class="row">${badge(e.fuente)}<span class="small muted">Elecciones del ${fecha(e.fecha)}</span></div>
    ${ultima ? presidenciaHTML(a.gobierno) : presidenciaTrasHTML(GE && GE[e.fecha], id, e.fecha, siguiente && [siguiente.fecha, GE && GE[siguiente.fecha]])}
    ${a.nota ? `<p class="small muted">${esc(a.nota)}</p>` : ''}</div>
    ${anosNav(els.slice().reverse().map(x => ({href: `#auto-${id}.${x.fecha}`, txt: anoEleccion(x.fecha, els.map(z => z.fecha)), actual: x === e})), 'Elecciones al ' + a.camara)}
    ${enlacesPag([cmpLink(`auto:${id}:${e.fecha}`), a.ccaa && (ultima || corteMapa) ? `<a href="/mapa/?nivel=comunidades&id=${a.ccaa}${ultima ? '' : '&eleccion=' + corteMapa}">Ver en el mapa</a>` : '', '<a href="#autonomias">Todas las autonomías</a>'])}
    <div class="sheet pad" id="pacto-slot"></div>
    <div class="section"><div class="section-head"><h2>Todas sus elecciones</h2><p>Escaños por candidatura en cada elección. La marca vertical indica la mayoría absoluta.</p></div><div class="hbars" id="hist"></div></div>
    <div class="section"><div class="section-head"><h2>${e.r.some(r => r[4]) ? 'Resultado' : 'Resultado en escaños'}</h2></div>${resultsTable(e.r, {validos})}</div>`;
  app.querySelector('#pacto-slot').appendChild(Pactometro({total: e.escanos, partidos, regla: 'parlamento', preset: presetLargest(partidos), votosValidos: validos, recuento: rc,
    exportar: {institucion: a.camara, eleccion: 'Elecciones del ' + fecha(e.fecha), fecha: e.fecha, fuente: e.fuente, archivo: `${id}-${e.fecha}`,
      historico: els.slice().reverse().map(x => ({eleccion: 'Autonómicas ' + x.fecha.slice(0, 4), fecha: x.fecha, total: x.escanos, r: x.r, rc: recuentoDe(x)}))},
    presetNota: 'Empieza con la candidatura con más escaños a favor. Cambia los votos o pulsa una de las combinaciones posibles.'}));
  const h = app.querySelector('#hist');
  h.innerHTML = els.slice().reverse().map(x => hbar(x.fecha.slice(0, 4), fechaCorta(x.fecha), x.r, x.escanos, `#auto-${id}.${x.fecha}`)).join('');
  wireBarTips(h);
}

/* ================================================================ vista: diputaciones, cabildos, consells, juntas */
const TIPOS = {
  dip: {k: 'diputaciones', titulo: 'Diputaciones provinciales', regla: 'diputacion', pref: 'Diputación de '},
  cab: {k: 'cabildos', titulo: 'Cabildos insulares', regla: 'insular', pref: 'Cabildo de '},
  con: {k: 'consells', titulo: 'Consells insulars', regla: 'insular', pref: ''},
  jjgg: {k: 'juntas', titulo: 'Juntas Generales', regla: 'insular', pref: ''},
};
const DIP_NOMBRE = {'03': 'Diputación de Alicante', '12': 'Diputación de Castellón', '46': 'Diputación de Valencia', '17': 'Diputació de Girona', '25': 'Diputació de Lleida', '43': 'Diputació de Tarragona', '08': 'Diputació de Barcelona', '15': 'Deputación da Coruña', '27': 'Deputación de Lugo', '32': 'Deputación de Ourense', '36': 'Deputación de Pontevedra'};
const nombreLocal = (tipo, x) => tipo === 'dip' ? (DIP_NOMBRE[x.id] || 'Diputación de ' + x.n.split('/')[0]) : tipo === 'cab' ? 'Cabildo de ' + x.n : x.n;
async function viewLocales(){
  const [L, M] = await Promise.all([load('locales.json'), load('municipios.json')]);
  const card = (tipo, x) => { const ys = Object.keys(x.e).sort(); const e = x.e[ys[ys.length - 1]]; return `<a class="card" href="#${tipo}-${x.id}">
      <h3>${esc(nombreLocal(tipo, x))}</h3>${miniBar(e.r, e.escanos)}${miniLegend(e.r, 4)}
      <div class="meta"><span>${fecha(e.fecha)}</span><span>${e.escanos} escaños</span></div></a>`; };
  const dips = Object.values(L.diputaciones);
  const byCa = {};
  dips.forEach(d => (byCa[d.ca] = byCa[d.ca] || []).push(d));
  const caOrder = Object.keys(byCa).sort((a, b) => M.ccaa[a].localeCompare(M.ccaa[b], 'es'));
  app.innerHTML = `<div class="page-head"><span class="eyebrow">Gobiernos provinciales e insulares</span><h1>Diputaciones, cabildos, consells y juntas</h1>
    <p class="lede">Las 38 diputaciones de régimen común se forman con los resultados municipales de cada partido judicial; los cabildos canarios, los consells baleares y las juntas generales vascas se eligen en urnas propias.</p></div>
    <div class="tabs"><a class="tab" href="#locales">Todas</a><a class="tab" href="#sec-cab">Cabildos</a><a class="tab" href="#sec-con">Consells</a><a class="tab" href="#sec-jjgg">Juntas Generales</a></div>
    <div class="stack" style="gap:26px">${caOrder.map(ca => `<div class="stack"><h2 class="group-label">${esc(M.ccaa[ca])}</h2><div class="cards">${byCa[ca].sort((a, b) => a.n.localeCompare(b.n, 'es')).map(d => card('dip', d)).join('')}</div></div>`).join('')}
    <div class="stack" id="sec-cab"><h2 class="group-label">Cabildos insulares de Canarias</h2><div class="cards">${Object.values(L.cabildos).sort((a, b) => a.n.localeCompare(b.n, 'es')).map(c => card('cab', c)).join('')}</div></div>
    <div class="stack" id="sec-con"><h2 class="group-label">Consells insulars de las Illes Balears</h2><div class="cards">${Object.values(L.consells).map(c => card('con', c)).join('')}</div></div>
    <div class="stack" id="sec-jjgg"><h2 class="group-label">Juntas Generales del País Vasco</h2><div class="cards">${Object.values(L.juntas).map(c => card('jjgg', c)).join('')}</div></div></div>`;
  app.querySelectorAll('.tabs a[href^="#sec-"]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); app.querySelector(a.getAttribute('href')).scrollIntoView({behavior: 'smooth'}); }));
}
async function viewLocal(tipo, id, year){
  const L = await load('locales.json');
  const T = TIPOS[tipo]; const x = own(L[T.k], id); if (!x) return notFound();
  const ys = Object.keys(x.e).sort();
  const y = (year && x.e[year]) ? year : ys[ys.length - 1];
  const e = x.e[y];
  const partidos = e.r.map(rowToParty);
  const rc = recuentoDe(e), validos = validosDe(e.r, rc);
  const titulo = nombreLocal(tipo, x);
  setTitle(titulo);
  app.innerHTML = `<div class="page-head"><span class="eyebrow">${esc(T.titulo)}, ${e.escanos} escaños</span><h1>${esc(titulo)}</h1>
    <div class="row">${badge(e.fuente)}<span class="small muted">${tipo === 'dip' ? 'Constituida tras las elecciones municipales del ' : 'Elecciones del '}${fecha(e.fecha)}</span></div>
    ${x.nota ? `<p class="small muted">${esc(x.nota)}</p>` : ''}
    ${tipo === 'dip' ? '<p class="small muted">Los votos son la suma de los obtenidos por cada candidatura en los municipios de la provincia; los diputados se reparten por partidos judiciales.</p>' : ''}</div>
    ${ys.length > 1 ? anosNav(ys.slice().reverse().map(k => ({href: `#${tipo}-${id}.${k}`, txt: k, actual: k === y})), 'Elecciones de ' + titulo) : ''}
    ${enlacesPag([cmpLink(`${tipo}:${id}:${y}`), +y >= 1987 ? `<a href="/mapa/?nivel=provincias&id=${tipo === 'jjgg' ? Object.keys(PROV_JJGG).find(p => PROV_JJGG[p] === id) : id}&eleccion=${y}">Ver en el mapa</a>` : '', '<a href="#locales">Todas las diputaciones, cabildos y consells</a>'])}
    <div class="sheet pad" id="pacto-slot"></div>
    ${ys.length > 1 ? `<div class="section"><div class="section-head"><h2>Todas sus elecciones</h2></div><div class="hbars" id="hist"></div></div>` : ''}
    <div class="section"><div class="section-head"><h2>Resultado</h2></div>${resultsTable(e.r, {validos})}</div>`;
  app.querySelector('#pacto-slot').appendChild(Pactometro({total: e.escanos, partidos, regla: T.regla, preset: presetLargest(partidos), votosValidos: validos || 0, recuento: rc,
    exportar: {institucion: titulo, eleccion: (tipo === 'dip' ? 'Tras las municipales del ' : 'Elecciones del ') + fecha(e.fecha), fecha: e.fecha, fuente: e.fuente, archivo: `${archivoSlug(titulo)}-${y}`,
      historico: ys.slice().reverse().map(k => ({eleccion: (tipo === 'dip' ? 'Municipales ' : 'Elecciones ') + k, fecha: x.e[k].fecha, total: x.e[k].escanos, r: x.e[k].r, rc: recuentoDe(x.e[k])}))},
    presetNota: 'Empieza con la candidatura con más escaños a favor.'}));
  const h = app.querySelector('#hist');
  if (h){ h.innerHTML = ys.slice().reverse().map(k => hbar(k, fechaCorta(x.e[k].fecha), x.e[k].r, x.e[k].escanos, `#${tipo}-${id}.${k}`)).join(''); wireBarTips(h); }
}

/* ================================================================ vista: ayuntamientos */
async function viewAyuntamientos(q0){
  const M = await load('municipios.json');
  const idx = M.municipios;
  if (!M._n) M._n = idx.map(r => norm(r[1]));
  const byIne = {}; idx.forEach(r => byIne[r[0]] = r);
  const provOpts = Object.entries(M.provincias).sort((a, b) => a[1].localeCompare(b[1], 'es')).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('');
  app.innerHTML = `<div class="page-head"><span class="eyebrow">Todos los municipios de España</span><h1>Ayuntamientos</h1>
    <p class="lede">Busca tu municipio para ver su pleno, calcular quién puede gobernar y recorrer sus elecciones municipales desde 1979. Resultados oficiales del Ministerio del Interior: 8.087 municipios con resultados en 2023; en el resto no hubo candidaturas o no constan resultados.</p></div>
    <div class="search"><input type="search" id="q" placeholder="Escribe un municipio: Lugo, Getafe, Ponferrada…" aria-label="Buscar municipio" autocomplete="off">
      <select class="select" id="prov" aria-label="Provincia"><option value="">Todas las provincias</option>${provOpts}</select></div>
    <p class="small muted" id="count" style="margin:12px 0"></p>
    <div class="results" id="res"></div>`;
  const $q = app.querySelector('#q'), $p = app.querySelector('#prov'), $res = app.querySelector('#res'), $c = app.querySelector('#count');
  const item = r => `<a class="result" href="#mun-${r[0]}"><span class="t"><b>${esc(r[1])}</b><small>${r[4] ? fmt(r[4]) + ' hab.' : ''}</small></span><span class="p">${esc(M.provincias[r[2]])}, ${r[3] === 2023 ? 'pleno de 2023' : 'último dato de ' + r[3]}</span></a>`;
  function render(){
    const q = norm($q.value.trim()), p = $p.value;
    let list;
    if (!q && !p){ list = M.capitales.map(c => byIne[c]).filter(Boolean); $c.textContent = 'Capitales de provincia y de comunidad. Escribe para buscar entre los ' + fmt(idx.length) + ' municipios con datos.'; }
    else {
      list = [];
      for (let i = 0; i < idx.length; i++){ const r = idx[i]; if (p && r[2] !== p) continue; if (q && !M._n[i].includes(q)) continue; list.push(r); }
      list.sort((a, b) => (q ? (norm(a[1]).startsWith(q) ? 0 : 1) - (norm(b[1]).startsWith(q) ? 0 : 1) : 0) || (b[3] - a[3]) || (b[4] - a[4]));
      $c.textContent = list.length ? `${fmt(list.length)} municipio${list.length === 1 ? '' : 's'}${list.length > 60 ? '; se muestran los 60 primeros' : ''}` : 'Ningún municipio coincide. Prueba sin tildes o con otra provincia.';
      list = list.slice(0, 60);
    }
    $res.innerHTML = list.map(item).join('');
  }
  $q.addEventListener('input', render); $p.addEventListener('change', render);
  if (q0) $q.value = q0;
  render(); if (!q0) $q.focus({preventScroll: true});
}
// Elecciones generales del 29-N en un municipio (data/mun29n/PP.json; lo mismo que la página estática de scripts/paginas.py).
function bloque29Mun(X, ine, nombre){
  const x = X && X.m && X.m[ine]; if (!x) return '';
  const [vot, abst, nul, bla, vv] = x, val = vot - nul, cat = X.c;
  const rows = vv.map((v, i) => [...cat[i], v]).filter(r => r[4]).sort((a, b) => b[4] - a[4]);
  if (!rows.length || !val) return '';
  const pc = (v, t) => fmtPct(100 * v / (t || val)), w = rows[0], seg = rows.slice(1, 3);
  const frase = `En las elecciones generales del 29-N, <b>${esc(niceSig(w[0]))}</b> fue la candidatura más votada en ${esc(nombre)}, con ${miles(w[4])} votos (${pc(w[4])})${seg.length ? ', por delante de ' + listaY(seg.map(r => `${esc(niceSig(r[0]))} (${pc(r[4])})`)) : ''}. La participación fue del ${pc(vot, vot + abst)}.`;
  const tabla = `<div class="tablewrap"><table class="data"><caption class="vh">Votos al Congreso el 29 de noviembre de 2026 en ${esc(nombre)}</caption><thead><tr><th>Candidatura</th><th class="n">Votos</th><th class="n">%</th></tr></thead><tbody>${rows.map(r => `<tr><td><span class="sw" style="background:${r[2]}"></span><b>${esc(niceSig(r[0]))}</b></td><td class="n">${miles(r[4])}</td><td class="n">${pc(r[4])}</td></tr>`).join('')}</tbody></table></div>`;
  const D = X.d && X.d[ine];
  const dist = D ? `<h3 class="h3">Por distritos</h3><div class="tablewrap"><table class="data"><caption class="vh">Resultados del 29-N por distrito en ${esc(nombre)}</caption><thead><tr><th>Distrito</th><th>Primera</th><th>Segunda</th><th>Tercera</th><th class="n">Participación</th></tr></thead><tbody>${Object.entries(D).map(([dn, d]) => {
    const dv = d[0] - d[2], top = d[4].map((v, i) => [cat[i], v]).filter(t => t[1]).sort((a, b) => b[1] - a[1]).slice(0, 3);
    return `<tr><td><b>${esc(dn)}</b></td>${top.map(([c, v]) => `<td><span class="sw" style="background:${c[2]}"></span>${esc(niceSig(c[0]))} ${pc(v, dv)}</td>`).join('')}${'<td></td>'.repeat(3 - top.length)}<td class="n">${pc(d[0], d[0] + d[1])}</td></tr>`; }).join('')}</tbody></table></div>` : '';
  return `<div class="section" id="sec-29n"><div class="section-head"><h2>Elecciones generales del 29-N en ${esc(nombre)}</h2></div><p>${frase}</p>${tabla}<p class="small muted">${miles(vot)} votantes de ${miles(vot + abst)} electores; ${miles(bla)} votos en blanco y ${miles(nul)} nulos. Votos al Congreso; resultados provisionales del Ministerio del Interior.</p>${dist}</div>`;
}
async function viewMunicipio(ine, year){
  const M = await load('municipios.json');
  const prov = ine.slice(0, 2);
  const P = await load('mun/' + prov + '.json');
  const m = P.m[ine]; if (!m) return notFound();
  const ys = Object.keys(m.e).sort();
  const y = (year && m.e[year]) ? year : ys[ys.length - 1];
  const rec = m.e[y];
  const [tipo, escanos, censo, votantes, blancos, nulos, res] = rec;
  const rows = res.map(([ci, v, s]) => { const c = P.c[ci]; return [c[0], c[1], c[2], c[3], v, s]; });
  rows.sort((a, b) => b[5] - a[5] || b[4] - a[4]);
  const validos = votantes - nulos;
  const partidos = rows.map(rowToParty);
  const masVotada = rows.slice().sort((a, b) => (b[4] || 0) - (a[4] || 0))[0];
  const L = await load('locales.json').catch(() => null);
  const dip = L && L.diputaciones[prov];
  const ix = M.municipios.find(r => r[0] === ine);
  setTitle(m.n);
  const TIPO = {G: 'Listas cerradas', A: 'Listas abiertas (municipio de 100 a 250 habitantes)', C: 'Concejo abierto (menos de 100 habitantes)'};
  app.innerHTML = `<div class="page-head"><p class="ruta"><a href="#ayuntamientos">Ayuntamientos</a> de la provincia de <a href="#prov-${prov}">${esc(M.provincias[prov])}</a>${M.ccaa[P.ca] ? ` (${esc(M.ccaa[P.ca])})` : ''}</p><h1>${esc(m.n)}</h1>
    <div class="row">${badge('oficial')}<span class="small muted">Elecciones municipales de ${y}: ${tipo === 'C' ? 'alcalde de elección directa' : `${escanos} concejales, mayoría absoluta ${Math.floor(escanos / 2) + 1}`}.${ix && ix[4] ? ` ${fmt(ix[4])} habitantes (${ix[3]}).` : ''}</span></div>
    <p class="small muted">${TIPO[tipo] || ''}.${censo ? ` Censo de ${fmt(censo)} electores; votaron ${fmt(votantes)} (${fmtPct(100 * votantes / censo)}).` : ''}</p></div>
    ${ys.length > 1 ? anosNav(ys.slice().reverse().map(k => ({href: `#mun-${ine}.${k}`, txt: k, actual: k === y})), 'Elecciones municipales en ' + m.n) : ''}
    ${enlacesPag([dip ? `<a href="#dip-${prov}">${esc(nombreLocal('dip', dip))}</a>` : '', cmpLink(`mun:${ine}:${y}`), `<a href="/mapa/?nivel=ayuntamientos&id=${ine}&eleccion=${y}">Ver en el mapa</a>`, '<a href="#ayuntamientos">Buscar otro municipio</a>'])}
    <div class="sheet pad" id="pacto-slot"></div>
    <div id="mun-alc"></div>
    ${ys.length > 1 ? `<div class="section"><div class="section-head"><h2>Su historia electoral</h2><p>Concejales por candidatura en cada elección municipal. Pulsa una fila para abrirla en el pactómetro.</p></div><div class="hbars" id="hist"></div></div>` : ''}
    <div class="section"><div class="section-head"><h2>Resultado de ${y}</h2></div>${resultsTable(rows, {validos: validos - 0, unit: tipo === 'C' ? 'Electo' : 'Concejales'})}
    <p class="small muted">Votos válidos: ${fmt(validos)}. En blanco: ${fmt(blancos)}. Nulos: ${fmt(nulos)}.</p></div>
    <div id="mun-alcaldes"></div>
    <div id="mun-29n"></div>`;
  load('mun29n/' + prov + '.json').then(X => { const el = app.querySelector('#mun-29n'); if (el) el.innerHTML = bloque29Mun(X, ine, m.n); }).catch(() => {});
  load('alc/' + prov + '.json').then(X => {
    const a = app.querySelector('#mun-alc'), t = app.querySelector('#mun-alcaldes');
    if (a) a.innerHTML = alcMandatoHTML(X, ine, y);
    if (t) t.innerHTML = alcTablaHTML(X, ine, m.n);
  }).catch(() => {});
  const slot = app.querySelector('#pacto-slot');
  if (tipo === 'C' || escanos < 2){
    const el = rows.filter(r => r[5] > 0);
    slot.innerHTML = `<div class="stack"><span class="eyebrow">Concejo abierto</span><h2>${el.length ? esc(el.map(r => niceSig(r[0])).join(', ')) : 'Sin candidato electo en los datos'}</h2><p class="muted">En los municipios de menos de 100 habitantes que funcionan en concejo abierto los vecinos eligen directamente al alcalde, sin pleno de concejales. No hay pactos que calcular.</p></div>`;
  } else {
    const filasDe = r => r[6].map(([ci, v, s2]) => { const c = P.c[ci]; return [c[0], c[1], c[2], c[3], v, s2]; });
    slot.appendChild(Pactometro({total: escanos, partidos, regla: 'municipal', preset: presetLargest(partidos), votosValidos: validos, masVotada: masVotada ? {sig: masVotada[0], votos: masVotada[4]} : null,
      recuento: recuentoMun(rec),
      exportar: {institucion: 'Ayuntamiento de ' + m.n + ' (' + M.provincias[prov] + ')', eleccion: 'Elecciones municipales de ' + y, fecha: null, fuente: 'oficial', archivo: `${archivoSlug(m.n)}-${ine}-${y}`,
        historico: ys.slice().reverse().map(k => ({eleccion: 'Municipales ' + k, fecha: null, total: Math.max(m.e[k][1], 1), r: filasDe(m.e[k]), rc: recuentoMun(m.e[k])}))},
      presetNota: tipo === 'A' ? 'Listas abiertas: los vecinos votan a personas; aquí se agrupan los concejales por candidatura.' : 'Empieza con la candidatura con más concejales a favor.'}));
  }
  const h = app.querySelector('#hist');
  if (h){
    h.innerHTML = ys.slice().reverse().map(k => { const r = m.e[k]; const rr = r[6].map(([ci, v, s]) => { const c = P.c[ci]; return [c[0], c[1], c[2], c[3], v, s]; }).sort((a, b) => b[5] - a[5]); return hbar(k, r[0] === 'C' ? 'concejo abierto' : r[1] + ' concejales', rr, Math.max(r[1], 1), `#mun-${ine}.${k}`, {noMark: r[0] === 'C'}); }).join('');
    wireBarTips(h, 'concejales');
  }
}

/* ================================================================ alcaldes por mandato */
// data/alc/PP.json (Ministerio de Política Territorial): {l: [[lista, familia]], m: {ine: [[mandato, nombre, lista, toma de posesión, cese, más votada]]}}
// más votada: 1 si la lista del alcalde fue la más votada en las elecciones de ese mandato, 0 si no, null si no se puede saber.
const alcFilas = (A, ine) => (A && A.m && A.m[ine]) || [];
const alcLista = (A, r) => { const [lab, fam] = (A.l && A.l[r[2]]) || ['', 'local']; return {lab, fam, color: famColor(fam)}; };
// Mandato en curso: solo se sabe quién ocupa hoy la alcaldía (ficha de concejales del Ministerio a ALC_FECHA), no quién la tuvo antes
const ALC_EN_CURSO = '2023', ALC_FECHA = '2026-10-21';
const alcTarde = r => String(r[0]) === ALC_EN_CURSO && !!r[3] && r[3] > '2023-06-30';   // tomó posesión después de constituirse los ayuntamientos (17-6-2023)
const ALC_SOLO_HOY = 'Del mandato en curso el Ministerio solo publica por ahora quién ocupa hoy la alcaldía: si antes de esa toma de posesión hubo otro alcalde o alcaldesa, todavía no figura aquí.';
function alcMandatoHTML(A, ine, y){
  const fs = alcFilas(A, ine).filter(r => String(r[0]) === String(y)); if (!fs.length) return '';
  const enCurso = String(y) === ALC_EN_CURSO;
  return `<div class="alc-box"><h2 class="h3">Alcaldía del mandato ${y}-${+y + 4}${enCurso ? ', en curso' : ''}</h2><ul class="e-electos e-sw">${fs.map(r => { const L = alcLista(A, r);
    return `<li><span class="sw" style="background:${L.color}"></span><b>${r[1] ? esc(r[1]) : 'Sin nombre en el registro'}</b> (${esc(L.lab)}), ${r[4] ? `del ${fechaCorta(r[3])} al ${fechaCorta(r[4])}` : r[3] ? `desde el ${fechaCorta(r[3])}` : ''}${r[5] === 0 ? '. <span class="muted">Su lista no fue la más votada</span>' : ''}</li>`; }).join('')}</ul>
    ${enCurso ? `<p class="small muted">Datos del Ministerio de Política Territorial a ${fechaCorta(ALC_FECHA)}.${fs.some(alcTarde) ? ' ' + ALC_SOLO_HOY : ''}</p>` : ''}
    <p class="small"><a href="#sec-alcaldes">Todos los alcaldes desde 1979</a></p></div>`;
}
function alcTablaHTML(A, ine, nombre){
  const fs = alcFilas(A, ine); if (!fs.length) return '';
  const grupos = []; fs.slice().reverse().forEach(r => { const g = grupos[grupos.length - 1]; if (g && g.y === r[0]) g.f.push(r); else grupos.push({y: r[0], f: [r]}); });
  grupos.forEach(g => g.f.reverse());
  const mv = v => v === 1 ? 'Sí' : v === 0 ? 'No' : '—';
  return `<div class="section" id="sec-alcaldes"><div class="section-head"><h2>Alcaldes de ${esc(nombre)} desde 1979</h2><p>Quién ocupó la alcaldía en cada mandato. «Lista más votada» dice si la candidatura del alcalde fue la más votada en las elecciones de ese mandato; con «—» no se puede saber (listas independientes o sin identificar).</p></div>
    <div class="tablewrap"><table class="data alc-t"><caption class="vh">Alcaldes de ${esc(nombre)} por mandato</caption>
    <thead><tr><th scope="col">Mandato</th><th scope="col">Alcalde o alcaldesa</th><th scope="col">Lista</th><th scope="col">Toma de posesión</th><th scope="col">Cese</th><th scope="col">Lista más votada</th></tr></thead><tbody>
    ${grupos.map(g => g.f.map((r, i) => { const L = alcLista(A, r);
      return `<tr>${i === 0 ? `<th scope="row" rowspan="${g.f.length}">${g.y}-${g.y + 4}</th>` : ''}<td class="alc-n">${r[1] ? esc(r[1]) : '<span class="muted">Sin nombre en el registro</span>'}</td><td><span class="sw" style="background:${L.color}"></span>${esc(L.lab)}</td><td class="n">${r[3] ? fechaCorta(r[3]) : '—'}</td><td class="n">${r[4] ? fechaCorta(r[4]) : ''}</td><td>${mv(r[5])}</td></tr>`; }).join('')).join('')}
    </tbody></table></div>
    <p class="small muted">Fuente: Ministerio de Política Territorial: relación de alcaldes de cada mandato hasta el de 2019-2023 y, del mandato en curso, ficha de concejales a ${fechaCorta(ALC_FECHA)}. Sin fecha de cese, el alcalde siguió hasta el final del mandato (en el de ${ALC_EN_CURSO}-${+ALC_EN_CURSO + 4}, sigue en el cargo).${fs.some(alcTarde) ? ' ' + ALC_SOLO_HOY : ''}</p>${alcExtinguidosHTML(A, ine, nombre)}</div>`;
}
// Municipios que ya no existen y hoy forman parte de este (data/alc/PP.json, clave x): [código antiguo, nombre, fecha de extinción, cómo]
function alcExtinguidosHTML(A, ine, nombre){
  const ext = (A && A.x && A.x[ine]) || []; if (!ext.length) return '';
  return `<h3 class="h3 alc-ext-t">Antiguos municipios que hoy forman parte de ${esc(nombre)}</h3><ul class="e-electos alc-ext">${ext.map(([viejo, nom, hasta, como]) =>
    `<li><b>${esc(nom)}</b>, municipio hasta ${hasta.slice(0, 4)}: ${esc(como)}. ${alcFilas(A, viejo).map(r => { const L = alcLista(A, r);
      return `Alcalde: ${r[1] ? esc(r[1]) : 'sin nombre en el registro'} (${esc(L.lab)}), ${r[4] ? `del ${fechaCorta(r[3])} al ${fechaCorta(r[4])}` : `desde el ${fechaCorta(r[3])}`}.`; }).join(' ')}</li>`).join('')}</ul>`;
}

/* ================================================================ vista: comparar */
const CMP_TIPOS = [
  ['congreso', 'Congreso (toda España)'],
  ['congreso-ca', 'Congreso (en una comunidad)'],
  ['congreso-prov', 'Congreso (en una provincia)'],
  ['auto', 'Parlamento autonómico'],
  ['dip', 'Diputación provincial'],
  ['cab', 'Cabildo insular'],
  ['con', 'Consell insular'],
  ['jjgg', 'Juntas Generales'],
  ['mun', 'Ayuntamiento'],
];
const CMP_LETRAS = ['A', 'B', 'C', 'D'];
const cmpSpec = s => `${s.t}:${s.id || ''}:${s.y || ''}`;
const cmpParse = str => { const [t, id, y] = String(str || '').split(':'); return CMP_TIPOS.some(x => x[0] === t) ? {t, id: id || '', y: y || ''} : null; };
// Territorios y elecciones disponibles para un tipo (y territorio)
async function cmpOpciones(t, id){
  const M = await load('municipios.json');
  if (t.startsWith('congreso')){
    const G = await load('generales.json');
    const ks = Object.keys(G.congreso).sort().reverse().filter(k => t === 'congreso' || G.congreso[k].provincias);
    let terr = [];
    if (t === 'congreso-prov') terr = Object.entries(M.provincias).sort((a, b) => a[1].localeCompare(b[1], 'es'));
    if (t === 'congreso-ca') terr = Object.entries(M.ccaa).filter(([k]) => Object.values(M.prov_ccaa).includes(k)).sort((a, b) => a[1].localeCompare(b[1], 'es'));
    return {terr, elecciones: ks.map(k => [k, 'Generales ' + LEYENDA_ELECCION(k)])};
  }
  if (t === 'auto'){
    const A = await load('autonomicas.json');
    const terr = Object.keys(A).sort((a, b) => A[a].n.localeCompare(A[b].n, 'es')).map(k => [k, A[k].n]);
    const a = A[id] || A[terr[0][0]];
    return {terr, elecciones: a.elecciones.slice().reverse().map(e => [e.fecha, fecha(e.fecha)])};
  }
  if (TIPOS[t]){
    const L = await load('locales.json'); const grp = L[TIPOS[t].k];
    const terr = Object.values(grp).sort((a, b) => nombreLocal(t, a).localeCompare(nombreLocal(t, b), 'es')).map(x => [x.id, nombreLocal(t, x)]);
    const x = grp[id] || grp[terr[0][0]];
    return {terr, elecciones: Object.keys(x.e).sort().reverse().map(k => [k, (t === 'dip' ? 'Municipales ' : 'Elecciones ') + k])};
  }
  if (t === 'mun'){
    const prov = (id || '15078').slice(0, 2);
    const terr = M.municipios.filter(r => r[2] === prov).sort((a, b) => a[1].localeCompare(b[1], 'es')).map(r => [r[0], r[1]]);
    const P = await load('mun/' + prov + '.json');
    const m = P.m[id] || P.m[terr[0][0]];
    return {terr, provincias: Object.entries(M.provincias).sort((a, b) => a[1].localeCompare(b[1], 'es')), elecciones: m ? Object.keys(m.e).sort().reverse().map(k => [k, 'Municipales ' + k]) : []};
  }
  return {terr: [], elecciones: []};
}
// Normaliza una selección: {titulo, lugar, eleccion, total, conMayoria, rows, rc, fuente, href}
async function cmpDatos(s){
  const M = await load('municipios.json');
  if (s.t.startsWith('congreso')){
    const G = await load('generales.json'); const e = own(G.congreso, s.y); if (!e) return null;
    const base = {eleccion: 'Generales ' + LEYENDA_ELECCION(s.y), fecha: e.fecha, fuente: e.fuente || 'oficial', href: '#congreso-' + s.y};
    if (s.t === 'congreso') return {...base, titulo: 'Congreso de los Diputados', lugar: 'España', total: e.escanos || 350, conMayoria: true, rows: e.r, rc: recuentoDe(e)};
    if (!e.provincias) return null;
    const provs = s.t === 'congreso-prov' ? [s.id] : Object.keys(e.provincias).filter(p => M.prov_ccaa[p] === s.id);
    const map = new Map(); let total = 0;
    for (const pk of provs){
      const pv = own(e.provincias, pk); if (!pv) continue; total += pv.escanos;
      for (const r of pv.r){ const k = r[0]; const cur = map.get(k); if (cur){ cur[4] = (cur[4] || 0) + (r[4] || 0); cur[5] += r[5] || 0; } else map.set(k, [r[0], r[1], r[2], r[3], r[4] || 0, r[5] || 0]); }
    }
    if (!map.size) return null;
    const lugar = s.t === 'congreso-prov' ? M.provincias[s.id] : M.ccaa[s.id];
    return {...base, titulo: 'Congreso: voto en ' + lugar, lugar, total, conMayoria: false, rows: [...map.values()].sort((a, b) => b[5] - a[5] || b[4] - a[4]), rc: null,
      nota: 'Diputados elegidos en ' + (s.t === 'congreso-prov' ? 'la provincia' : 'las provincias de la comunidad') + '; votos de las candidaturas que figuran en los datos provinciales.'};
  }
  if (s.t === 'auto'){
    const A = await load('autonomicas.json'); const a = own(A, s.id); if (!a) return null;
    const e = a.elecciones.find(x => x.fecha === s.y); if (!e) return null;
    return {titulo: a.camara, lugar: a.n, eleccion: 'Autonómicas ' + fecha(e.fecha), fecha: e.fecha, total: e.escanos, conMayoria: true, rows: e.r, rc: recuentoDe(e), fuente: e.fuente, href: `#auto-${s.id}.${e.fecha}`};
  }
  if (TIPOS[s.t]){
    const L = await load('locales.json'); const x = own(L[TIPOS[s.t].k], s.id); if (!x) return null;
    const e = own(x.e, s.y); if (!e) return null;
    return {titulo: nombreLocal(s.t, x), lugar: x.n, eleccion: (s.t === 'dip' ? 'Municipales ' : 'Elecciones ') + fecha(e.fecha), fecha: e.fecha, total: e.escanos, conMayoria: true, rows: e.r, rc: recuentoDe(e), fuente: e.fuente, href: `#${s.t}-${s.id}.${s.y}`};
  }
  if (s.t === 'mun'){
    if (!/^\d{5}$/.test(s.id)) return null;
    const P = await load('mun/' + s.id.slice(0, 2) + '.json'); const m = own(P.m, s.id); if (!m) return null;
    const rec = own(m.e, s.y); if (!rec) return null;
    const rows = rec[6].map(([ci, v, sx]) => { const c = P.c[ci]; return [c[0], c[1], c[2], c[3], v, sx]; }).sort((a, b) => b[5] - a[5] || b[4] - a[4]);
    return {titulo: 'Ayuntamiento de ' + m.n, lugar: m.n + ' (' + M.provincias[s.id.slice(0, 2)] + ')', eleccion: 'Municipales ' + s.y, fecha: null, total: Math.max(rec[1], 1), conMayoria: rec[0] !== 'C', rows, rc: recuentoMun(rec), fuente: 'oficial', href: `#mun-${s.id}.${s.y}`};
  }
  return null;
}
// Agrupa los resultados por familia política o por candidatura para poder compararlos
function cmpAgrupar(datos, modo){
  const claves = new Map();
  const vals = datos.map(d => {
    const out = new Map(); if (!d) return out;
    const filas = d.rows.slice(); const ot = otrasFila(d.rows, d.rc); if (ot) filas.push(ot);
    for (const r of filas){
      const k = modo === 'fam' ? (r[3] || 'local') : (r[3] === 'otras' ? '~otras' : norm(niceSig(r[0])));
      if (!claves.has(k)) claves.set(k, modo === 'fam' ? {k, label: famCorto(k), largo: famNombre(k), color: famColor(k)} : {k, label: r[3] === 'otras' ? 'Resto sin escaño' : niceSig(r[0]), largo: r[1] ? nice(r[1]) : '', color: r[2]});
      const c = out.get(k) || {votos: 0, esc: 0, tieneV: false};
      c.votos += r[4] || 0; c.esc += r[5] || 0; c.tieneV = c.tieneV || !!r[4];
      out.set(k, c);
    }
    return out;
  });
  const tot = datos.map(d => d ? {validos: validosDe(d.rows, d.rc), total: d.total, hayV: d.rows.some(r => r[4])} : null);
  const share = (k, i, met) => { const v = vals[i].get(k), t = tot[i]; if (!v || !t) return 0; return met === 'votos' ? (t.hayV && t.validos ? v.votos / t.validos : 0) : met === 'escp' ? v.esc / t.total : v.esc; };
  const keys = [...claves.values()];
  keys.forEach(c => { c.peso = Math.max(...datos.map((_, i) => Math.max(share(c.k, i, 'votos'), share(c.k, i, 'escp')))); });
  keys.sort((a, b) => (a.k === 'otras' || a.k === '~otras') - (b.k === 'otras' || b.k === '~otras') || (a.k === 'local') - (b.k === 'local') || b.peso - a.peso);
  return {keys, vals, tot, share};
}
const CMP_ESTADO = {sels: null, modo: 'fam', met: null};
async function viewComparar(query){
  setTitle('Comparar');
  const q = new URLSearchParams(query || '');
  let sels = (q.get('s') || '').split('|').map(cmpParse).filter(Boolean).slice(0, 4);
  if (sels.length === 1) sels.push(sels[0].t === 'congreso' && sels[0].y !== ULT_GEN ? {t: 'congreso', id: '', y: ULT_GEN} : {t: 'congreso', id: '', y: sels[0].t === 'congreso' ? '2023' : '2023'});
  if (!sels.length) sels = [{t: 'congreso', id: '', y: ULT_GEN}, {t: 'congreso', id: '', y: '2023'}];
  const st = {sels, modo: q.get('m') === 'cand' ? 'cand' : 'fam', met: ['votos', 'escp', 'esc'].includes(q.get('v')) ? q.get('v') : null};
  app.innerHTML = `<div class="page-head"><span class="eyebrow">Cruce de datos</span><h1>Comparar</h1>
    <p class="lede">Elige hasta cuatro instituciones y elecciones (el Congreso, un parlamento autonómico, una diputación, un cabildo, un consell, unas juntas generales o cualquier ayuntamiento) y compara votos y escaños. Puedes cruzar dimensiones distintas, la misma institución en dos elecciones o dos territorios entre sí.</p></div>
    <div class="sheet pad stack" style="gap:14px"><div class="cmp-sels" id="cmp-sels"></div>
      <div class="row" style="justify-content:space-between"><div class="row"><button class="btn ghost" type="button" id="cmp-add">+ Añadir otra</button></div>
      <div class="row"><span class="small muted">Agrupar por</span><div class="seg" role="radiogroup" aria-label="Agrupar por" id="cmp-modo"><button type="button" role="radio" data-m="fam">Familia política</button><button type="button" role="radio" data-m="cand">Candidatura</button></div>
      <button class="btn" type="button" id="cmp-xlsx"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1v9m0 0L4.5 6.5M8 10l3.5-3.5M2 12v2.5h12V12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>Descargar Excel</button></div></div></div>
    <div id="cmp-out" class="stack" style="gap:0"></div>`;
  const $sels = app.querySelector('#cmp-sels'), $out = app.querySelector('#cmp-out');
  let datos = [], gen = 0;
  async function drawSel(i){
    const s = st.sels[i];
    const o = await cmpOpciones(s.t, s.id);
    if (!s.id && o.terr.length) s.id = o.terr[0][0];
    if (s.t === 'mun' && !o.terr.some(t => t[0] === s.id) && o.terr.length) s.id = o.terr[0][0];
    if (s.t !== 'mun' && o.terr.length && !o.terr.some(t => t[0] === s.id)) s.id = o.terr[0][0];
    let el = o.elecciones;
    if (s.t === 'mun' || s.t === 'auto' || TIPOS[s.t]){ const o2 = await cmpOpciones(s.t, s.id); el = o2.elecciones; }
    if (!el.some(e => e[0] === s.y)){ const same = el.find(e => String(e[0]).slice(0, 4) === String(s.y).slice(0, 4)); s.y = (same || el[0] || [''])[0]; }
    const box = document.createElement('div'); box.className = 'cmp-sel'; box.dataset.i = i;
    const opt = (list, v) => list.map(([k, n]) => `<option value="${esc(k)}" ${k === v ? 'selected' : ''}>${esc(n)}</option>`).join('');
    box.innerHTML = `<span class="cmp-letter" aria-hidden="true">${CMP_LETRAS[i]}</span>
      <select class="select" data-f="t" aria-label="Institución ${CMP_LETRAS[i]}">${opt(CMP_TIPOS, s.t)}</select>
      ${s.t === 'mun' ? `<select class="select" data-f="mprov" aria-label="Provincia ${CMP_LETRAS[i]}">${opt(o.provincias, s.id.slice(0, 2))}</select>` : ''}
      ${o.terr.length ? `<select class="select" data-f="id" aria-label="Territorio ${CMP_LETRAS[i]}">${opt(o.terr, s.id)}</select>` : ''}
      <select class="select" data-f="y" aria-label="Elección ${CMP_LETRAS[i]}">${opt(el, s.y)}</select>
      ${st.sels.length > 2 ? `<button class="btn ghost cmp-x" type="button" data-f="x" aria-label="Quitar ${CMP_LETRAS[i]}">Quitar</button>` : ''}`;
    return box;
  }
  async function drawSels(){
    const boxes = [];
    for (let i = 0; i < st.sels.length; i++) boxes.push(await drawSel(i));
    $sels.replaceChildren(...boxes);
    app.querySelector('#cmp-add').hidden = st.sels.length >= 4;
  }
  $sels.addEventListener('change', async ev => {
    const f = ev.target.dataset.f; const box = ev.target.closest('.cmp-sel'); if (!f || !box) return;
    const s = st.sels[+box.dataset.i];
    if (f === 't'){ s.t = ev.target.value; s.id = s.t === 'mun' ? '15078' : ''; }
    if (f === 'mprov'){ const M = await load('municipios.json'); const first = M.municipios.filter(r => r[2] === ev.target.value).sort((a, b) => b[4] - a[4])[0]; s.id = first ? first[0] : ''; }
    if (f === 'id') s.id = ev.target.value;
    if (f === 'y') s.y = ev.target.value;
    await drawSels(); await compute();
  });
  $sels.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-f="x"]'); if (!b) return;
    st.sels.splice(+b.closest('.cmp-sel').dataset.i, 1); await drawSels(); await compute();
  });
  app.querySelector('#cmp-add').addEventListener('click', async () => {
    if (st.sels.length >= 4) return;
    const last = st.sels[st.sels.length - 1]; st.sels.push({...last}); await drawSels(); await compute();
  });
  const $modo = app.querySelector('#cmp-modo');
  const syncModo = () => $modo.querySelectorAll('button').forEach(b => { b.setAttribute('aria-checked', b.dataset.m === st.modo); b.tabIndex = b.dataset.m === st.modo ? 0 : -1; });
  $modo.addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; st.modo = b.dataset.m; syncModo(); render(); });
  syncModo();
  app.querySelector('#cmp-xlsx').addEventListener('click', ev => { const btn = ev.currentTarget; try { exportarComparacion(st, datos); } catch(e){ console.error(e); alertaExcel(btn); setTimeout(() => { btn.innerHTML = btn.dataset.html; delete btn.dataset.err; }, 3500); } });
  app.querySelector('#cmp-xlsx').dataset.html = app.querySelector('#cmp-xlsx').innerHTML;
  function syncHash(){
    const p = new URLSearchParams(); p.set('s', st.sels.map(cmpSpec).join('|')); if (st.modo !== 'fam') p.set('m', st.modo); if (st.met) p.set('v', st.met);
    const q = '?' + p.toString().replace(/%3A/g, ':').replace(/%7C/g, '|');
    history.replaceState(null, '', '/comparar/' + q); lastHash = 'comparar' + q;
  }
  async function compute(){
    const my = ++gen;
    $out.innerHTML = '<p class="loading">Cargando…</p>';
    const d = await Promise.all(st.sels.map(s => cmpDatos(s).catch(() => null)));
    if (my !== gen) return;
    datos = d; render();
  }
  function render(){
    syncHash();
    const ok = datos.map(Boolean);
    const allV = datos.every(d => d && d.rows.some(r => r[4]));
    const met = st.met || (allV ? 'votos' : 'escp');
    const G = cmpAgrupar(datos, st.modo);
    const L = i => `<span class="cmp-letter sm" aria-hidden="true">${CMP_LETRAS[i]}</span>`;
    const head = datos.map((d, i) => `<th class="n" colspan="3">${L(i)} ${d ? esc(d.lugar) : 'Sin datos'}<br><span class="cmp-sub">${d ? esc(d.eleccion) : ''}</span></th>`).join('');
    const nDif = datos.length - 1;
    const pp = x => (x >= 0 ? '+' : '−') + Math.abs(x * 100).toLocaleString('es-ES', {minimumFractionDigits: 1, maximumFractionDigits: 1});
    const cuerpo = G.keys.map(c => {
      const celdas = datos.map((d, i) => {
        const v = G.vals[i].get(c.k), t = G.tot[i];
        if (!d) return '<td class="n">—</td><td class="n">—</td><td class="n">—</td>';
        return `<td class="n">${v && v.tieneV ? fmt(v.votos) : '—'}</td><td class="n">${v && v.tieneV && t.validos ? fmtPct(100 * v.votos / t.validos) : '—'}</td><td class="n"><b>${v ? v.esc : 0}</b> <span class="muted small">${fmtPct(100 * (v ? v.esc : 0) / t.total)}</span></td>`;
      }).join('');
      const difs = datos.slice(1).map((d, j) => {
        const i = j + 1; if (!d || !datos[0]) return '<td class="n">—</td>';
        const m = met === 'esc' ? 'escp' : met;
        if (m === 'votos' && !(G.tot[0].hayV && G.tot[i].hayV)) return '<td class="n">—</td>';
        return `<td class="n">${pp(G.share(c.k, i, m) - G.share(c.k, 0, m))}</td>`;
      }).join('');
      return `<tr><td><span class="sw" style="background:${c.color}"></span><b>${esc(c.label)}</b>${c.largo && norm(c.largo) !== norm(c.label) ? ` <span class="muted small nm">${esc(c.largo)}</span>` : ''}</td>${celdas}${difs}</tr>`;
    }).join('');
    const totales = datos.map((d, i) => { const t = G.tot[i]; if (!d) return '<td></td><td></td><td></td>'; const sv = [...G.vals[i].values()].reduce((a, v) => a + v.votos, 0); return `<td class="n"><b>${t.hayV ? fmt(sv) : '—'}</b></td><td class="n"></td><td class="n"><b>${d.total}</b></td>`; }).join('');
    // gráfico de barras agrupadas
    const metLabel = {votos: '% de votos válidos', escp: '% de escaños', esc: 'Escaños'}[met];
    const max = Math.max(1e-9, ...G.keys.flatMap(c => datos.map((_, i) => G.share(c.k, i, met))));
    const opac = [1, .62, .38, .2];
    const chartKeys = G.keys.filter(c => datos.some((_, i) => G.share(c.k, i, met) > 0)).slice(0, 16);
    const chart = chartKeys.map(c => `<div class="cmp-row"><span class="cmp-lab" title="${esc(c.largo)}"><i style="background:${c.color}"></i>${esc(c.label)}</span><div class="cmp-bars">${datos.map((d, i) => {
        const v = G.share(c.k, i, met); const txt = !d ? '—' : met === 'esc' ? fmt(v) : fmtPct(100 * v);
        return `<div class="cmp-bar"><span class="cmp-l">${CMP_LETRAS[i]}</span><span class="cmp-track"><i style="width:${(100 * v / max).toFixed(2)}%;background:${c.color};opacity:${opac[i]}"></i></span><b>${txt}</b></div>`;
      }).join('')}</div></div>`).join('');
    // datos generales
    const filaG = (k, f) => `<tr><th scope="row">${k}</th>${datos.map(d => `<td class="n">${d ? f(d) : '—'}</td>`).join('')}</tr>`;
    const ganador = d => { const w = d.rows.slice().sort((a, b) => b[5] - a[5] || (b[4] || 0) - (a[4] || 0))[0]; return w ? `${esc(niceSig(w[0]))} (${w[5]})` : '—'; };
    const rcv = (d, k) => d.rc && d.rc[k] !== null && d.rc[k] !== undefined ? fmt(d.rc[k]) : '—';
    const generales = `<div class="tablewrap"><table class="data cmp-gen"><thead><tr><th><span class="vh">Dato</span></th>${datos.map((d, i) => `<th class="n">${L(i)} ${d ? esc(d.lugar) : ''}</th>`).join('')}</tr></thead><tbody>
      ${filaG('Institución', d => esc(d.titulo))}${filaG('Elección', d => esc(d.eleccion))}${filaG('Escaños', d => fmt(d.total))}${filaG('Mayoría absoluta', d => d.conMayoria ? fmt(Math.floor(d.total / 2) + 1) : '—')}
      ${filaG('Más escaños', ganador)}${filaG('Censo', d => rcv(d, 'censo'))}${filaG('Votantes', d => rcv(d, 'votantes'))}${filaG('Participación', d => d.rc && d.rc.censo && d.rc.votantes !== null ? fmtPct(100 * d.rc.votantes / d.rc.censo) : '—')}
      ${filaG('Votos válidos', d => rcv(d, 'validos'))}${filaG('En blanco', d => rcv(d, 'blancos'))}${filaG('Nulos', d => rcv(d, 'nulos'))}${filaG('Fuente', d => d.fuente === 'compilada' ? 'Recopilado' : 'Dato oficial')}
      ${filaG('<span class="vh">Enlace</span>', d => `<a href="${d.href}">Abrir en el pactómetro</a>`)}</tbody></table></div>`;
    const notas = datos.map((d, i) => d && d.nota ? `<li>${CMP_LETRAS[i]}: ${esc(d.nota)}</li>` : '').join('') + (datos.some(d => d && !d.rows.some(r => r[4])) ? '<li>En las elecciones sin votos en los datos solo se comparan escaños.</li>' : '') + (st.modo === 'fam' ? '<li>Las familias agrupan a cada partido con sus federaciones, coaliciones y nombres anteriores (PSOE con PSdeG, PSC…; PP con AP…) para poder comparar instituciones distintas. Cambia a «Candidatura» para ver las siglas exactas.</li>' : '');
    $out.innerHTML = `
      <div class="section"><div class="section-head"><h2>${metLabel}</h2></div>
        <div class="row cmp-met"><div class="seg" role="radiogroup" aria-label="Métrica del gráfico">${[['votos', '% votos'], ['escp', '% escaños'], ['esc', 'Escaños']].map(([k, n]) => `<button type="button" role="radio" data-met="${k}" aria-checked="${met === k}" tabindex="${met === k ? 0 : -1}" ${k === 'votos' && !datos.some(d => d && d.rows.some(r => r[4])) ? 'disabled' : ''}>${n}</button>`).join('')}</div>
        <div class="legend-row">${datos.map((d, i) => `<span><span class="cmp-letter sm">${CMP_LETRAS[i]}</span>${d ? esc(d.lugar + ', ' + d.eleccion) : 'Sin datos'}</span>`).join('')}</div></div>
        <div class="cmp-chart">${chart || '<p class="muted">No hay datos para comparar.</p>'}</div></div>
      <div class="section"><div class="section-head"><h2>Votos y escaños ${st.modo === 'fam' ? 'por familia política' : 'por candidatura'}</h2><p>${nDif ? `Las últimas columnas son la diferencia con ${CMP_LETRAS[0]} en puntos de ${met === 'votos' ? 'porcentaje de voto' : 'porcentaje de escaños'}.` : ''}</p></div>
        <div class="tablewrap"><table class="data cmp-tab"><thead><tr><th rowspan="2">${st.modo === 'fam' ? 'Familia política' : 'Candidatura'}</th>${head}${datos.slice(1).map((_, j) => `<th class="n" rowspan="2">${CMP_LETRAS[j + 1]} − ${CMP_LETRAS[0]}<br><span class="cmp-sub">puntos</span></th>`).join('')}</tr>
          <tr>${datos.map(() => '<th class="n">Votos</th><th class="n">%</th><th class="n">Escaños</th>').join('')}</tr></thead>
          <tbody>${cuerpo}<tr class="tot"><td><b>Total</b></td>${totales}${datos.slice(1).map(() => '<td></td>').join('')}</tr></tbody></table></div></div>
      <div class="section"><div class="section-head"><h2>Datos generales</h2></div>${generales}
        ${notas ? `<ul class="small muted cmp-notas">${notas}</ul>` : ''}</div>`;
    $out.querySelector('.cmp-met .seg').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b || b.disabled) return; const foco = b === document.activeElement; st.met = b.dataset.met; render(); if (foco){ const nb = $out.querySelector(`.cmp-met [data-met="${st.met}"]`); if (nb) nb.focus(); } });
  }
  await drawSels(); await compute();
}
function exportarComparacion(st, datos){
  const G = cmpAgrupar(datos, st.modo);
  const desc = (d, i) => d ? `${CMP_LETRAS[i]}: ${d.titulo}, ${d.eleccion}` : `${CMP_LETRAS[i]}: sin datos`;
  const h = [[{v: 'pactómetro.es · Comparativa', s: 't'}], [{v: st.modo === 'fam' ? 'Agrupado por familia política' : 'Agrupado por candidatura', s: 'note'}], []];
  datos.forEach((d, i) => h.push([{v: desc(d, i), s: 'b'}]));
  h.push([]);
  const cab = [st.modo === 'fam' ? 'Familia política' : 'Candidatura'];
  datos.forEach((_, i) => cab.push(`${CMP_LETRAS[i]} · Votos`, `${CMP_LETRAS[i]} · % votos válidos`, `${CMP_LETRAS[i]} · Escaños`, `${CMP_LETRAS[i]} · % escaños`));
  datos.slice(1).forEach((_, j) => cab.push(`${CMP_LETRAS[j + 1]} − ${CMP_LETRAS[0]} · % votos (puntos)`, `${CMP_LETRAS[j + 1]} − ${CMP_LETRAS[0]} · % escaños (puntos)`));
  const r0 = h.length;
  h.push(cab.map(v => ({v, s: 'h'})));
  for (const c of G.keys){
    const f = [c.label + (c.largo && norm(c.largo) !== norm(c.label) ? ' · ' + c.largo : '')];
    datos.forEach((d, i) => { const v = G.vals[i].get(c.k), t = G.tot[i]; if (!d){ f.push(null, null, null, null); return; }
      f.push(v && v.tieneV ? v.votos : null, {v: v && v.tieneV && t.validos ? v.votos / t.validos : null, s: 'pct'}, v ? v.esc : 0, {v: (v ? v.esc : 0) / t.total, s: 'pct'}); });
    datos.slice(1).forEach((d, j) => { const i = j + 1; const ok = d && datos[0];
      f.push({v: ok && G.tot[0].hayV && G.tot[i].hayV ? +(100 * (G.share(c.k, i, 'votos') - G.share(c.k, 0, 'votos'))).toFixed(2) : null, s: 'pp'}, {v: ok ? +(100 * (G.share(c.k, i, 'escp') - G.share(c.k, 0, 'escp'))).toFixed(2) : null, s: 'pp'}); });
    h.push(f);
  }
  const fin = h.length - 1;
  const tf = [{v: 'Total', s: 'b'}]; datos.forEach((d, i) => { if (!d){ tf.push(null, null, null, null); return; } const sv = [...G.vals[i].values()].reduce((a, v) => a + v.votos, 0); tf.push({v: G.tot[i].hayV ? sv : null, s: 'intb'}, null, {v: d.total, s: 'intb'}, null); });
  h.push(tf);
  h.push(...pieExcel('Ministerio del Interior, Congreso de los Diputados y fuentes recopiladas indicadas en pactómetro.es/#fuentes'));
  const hojas = [{name: 'Comparativa', rows: h, cols: [40].concat(datos.flatMap(() => [13, 12, 10, 11]), datos.slice(1).flatMap(() => [16, 16])), freeze: r0 + 1, filter: XLSX.rango(r0, cab.length, fin)}];
  // datos generales
  const g = [[{v: 'Datos generales', s: 't'}], [], ['', ...datos.map((d, i) => CMP_LETRAS[i])].map(v => ({v, s: 'h'}))];
  const fila = (k, f) => g.push([{v: k, s: 'b'}, ...datos.map(d => d ? f(d) : null)]);
  fila('Institución', d => d.titulo); fila('Territorio', d => d.lugar); fila('Elección', d => d.eleccion); fila('Fecha', d => d.fecha ? fechaCorta(d.fecha) : '');
  fila('Escaños', d => d.total); fila('Mayoría absoluta', d => d.conMayoria ? Math.floor(d.total / 2) + 1 : null);
  fila('Censo', d => d.rc ? d.rc.censo : null); fila('Votantes', d => d.rc ? d.rc.votantes : null);
  fila('Participación', d => ({v: d.rc && d.rc.censo && d.rc.votantes !== null ? d.rc.votantes / d.rc.censo : null, s: 'pct'}));
  fila('Votos válidos', d => d.rc ? d.rc.validos : null); fila('Votos a candidaturas', d => d.rc ? d.rc.cand : null); fila('En blanco', d => d.rc ? d.rc.blancos : null); fila('Nulos', d => d.rc ? d.rc.nulos : null);
  fila('Fuente', d => fuenteTexto(d.fuente)); fila('Enlace', d => location.origin + location.pathname + d.href);
  hojas.push({name: 'Datos generales', rows: g, cols: [22, ...datos.map(() => 40)]});
  // una hoja por selección
  datos.forEach((d, i) => {
    if (!d) return;
    const hh = [[{v: `${CMP_LETRAS[i]} · ${d.titulo}`, s: 't'}], [{v: d.eleccion, s: 'sub'}], [], ['Escaños', d.total]];
    if (d.conMayoria) hh.push(['Mayoría absoluta', Math.floor(d.total / 2) + 1]);
    hh.push([]); const rec = bloqueRecuentoExcel(d.rc); if (rec.length) hh.push(...rec, []);
    const r1 = hh.length; const tabla = tablaResultadosExcel(d.rows, d.rc, d.total); hh.push(...tabla);
    if (d.nota) hh.push([], [{v: d.nota, s: 'note'}]);
    hojas.push({name: `${CMP_LETRAS[i]} · ${d.lugar} ${d.fecha ? d.fecha.slice(0, 4) : d.eleccion.replace(/\D+/g, '')}`, rows: hh, cols: [30, 46, 34, 14, 15, 10, 11], filter: XLSX.rango(r1, 7, r1 + tabla.length - 2)});
  });
  XLSX.descargar(hojas, 'pactometro-comparativa-' + datos.map(d => d ? archivoSlug(d.lugar + '-' + (d.fecha ? d.fecha.slice(0, 4) : d.eleccion.replace(/\D+/g, ''))) : 'x').join('-vs-').slice(0, 120));
}

/* ================================================================ línea temporal (quién ganó) */
function timeline(series, start){
  const t0 = new Date(start).getTime(), t1 = new Date('2027-06-30').getTime();
  const W = 1000, labelW = 150, rowH = 26, gap = 6, top = 22, H = top + series.length * (rowH + gap) + 4;
  const X = d => labelW + (new Date(d).getTime() - t0) / (t1 - t0) * (W - labelW - 6);
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Línea temporal: candidatura con más escaños en cada elección">`;
  for (let y = 1980; y <= 2026; y += 2){
    if (new Date(y + '-01-01').getTime() < t0) continue;
    const x = X(y + '-01-01');
    svg += `<line x1="${x}" x2="${x}" y1="${top - 4}" y2="${H}" stroke="var(--rule)" stroke-width="1"/>`;
    if (y % 6 === 0 || y === 2026) svg += `<text x="${x}" y="12" font-size="11" text-anchor="middle">${y}</text>`;
  }
  const wrap = document.createElement('div'); wrap.className = 'stack';
  const famSeen = new Map();
  series.forEach((s, i) => {
    const y = top + i * (rowH + gap);
    svg += `<text x="0" y="${y + rowH / 2 + 4}" font-size="12.5" font-weight="600" style="fill:var(--ink)">${esc(s.label)}</text>`;
    s.items.forEach((it, j) => {
      const next = s.items[j + 1];
      const x0 = X(it.fecha), x1 = next ? X(next.fecha) : X('2027-05-31');
      const w = it.r.filter(r => r[5] > 0).sort((a, b) => b[5] - a[5])[0]; if (!w) return;
      const absm = w[5] >= Math.floor(it.total / 2) + 1;
      famSeen.set(w[3] + '|' + w[2], [w[0], w[2], w[3]]);
      const tipTxt = `${s.label}, ${fecha(it.fecha)}|${niceSig(w[0])} ${w[5]} de ${it.total}|${absm ? 'mayoría absoluta' : 'sin mayoría absoluta'}`;
      svg += `<a href="${s.href(it)}" aria-label="${esc(`${s.label}, ${fecha(it.fecha)}: ${niceSig(w[0])}, ${w[5]} de ${it.total} escaños, ${absm ? 'mayoría absoluta' : 'sin mayoría absoluta'}`)}"><rect class="cell" x="${(x0 + 1).toFixed(1)}" y="${y}" width="${Math.max(2, x1 - x0 - 2).toFixed(1)}" height="${rowH}" rx="3" fill="${w[2]}" fill-opacity="${absm ? 1 : .42}" data-t="${esc(tipTxt)}"></rect>`;
      if (x1 - x0 > 30) svg += `<text x="${((x0 + x1) / 2).toFixed(1)}" y="${y + rowH / 2 + 4}" font-size="11" font-weight="700" text-anchor="middle" style="fill:${absm ? ink(w[2]) : 'var(--ink)'};pointer-events:none">${w[5]}</text>`;
      svg += `</a>`;
    });
  });
  svg += '</svg>';
  const box = document.createElement('div'); box.className = 'tl-wrap'; box.innerHTML = svg;
  box.addEventListener('pointerover', ev => { const t = ev.target.getAttribute && ev.target.getAttribute('data-t'); if (!t) return; const [a, b, c] = t.split('|'); showTip(ev, `<strong>${esc(b)}</strong>${esc(a)}<br>${esc(c)}`); });
  box.addEventListener('pointermove', ev => { if (!tip.hidden) moveTip(ev); });
  box.addEventListener('pointerout', ev => { if (ev.target.getAttribute && ev.target.getAttribute('data-t')) hideTip(); });
  const leg = document.createElement('div'); leg.className = 'legend-row';
  const fams = {}; famSeen.forEach(v => { fams[v[2]] = fams[v[2]] || v; });
  leg.innerHTML = Object.values(fams).map(([sig, col, fam]) => `<span><i style="background:${col}"></i>${esc(fam !== 'local' && FAM[fam] ? FAM[fam].corto : sig)}</span>`).join('') +
    '<span style="margin-left:auto"><i style="background:var(--ink)"></i>mayoría absoluta</span><span><i class="plural" style="background:var(--ink)"></i>sin mayoría absoluta</span><span class="muted">El número es el de escaños del ganador.</span>';
  wrap.appendChild(leg); wrap.appendChild(box);
  return wrap;
}

/* ================================================================ vista: histórico */
async function viewHistorico(){
  const [G, A, L, R] = await Promise.all([load('generales.json'), load('autonomicas.json'), load('locales.json'), load('resumen.json')]);
  const keys = Object.keys(G.congreso).sort().reverse();
  const famBar = (fams, total, top = 9) => {
    const ent = Object.entries(fams).filter(([f]) => f !== 'local').sort((a, b) => b[1][0] - a[1][0]);
    const rows = ent.slice(0, top).map(([f, v]) => [FAM[f].corto, FAM[f].largo, FAM[f].color, f, v[1], v[0]]);
    const rest = total - rows.reduce((a, r) => a + r[5], 0);
    if (rest > 0) rows.push(['Locales y otros', 'Candidaturas locales, independientes y otras', '#8a8f98', 'local', null, rest]);
    return rows;
  };
  const munYears = Object.keys(R.municipales).sort().reverse();
  app.innerHTML = `<div class="page-head"><span class="eyebrow">De 1977 a 2026</span><h1>Histórico electoral</h1>
    <p class="lede">Todas las elecciones generales, las investiduras y mociones de censura, el Senado, los parlamentos autonómicos, las diputaciones y el voto municipal, con los datos oficiales disponibles. Pulsa cualquier barra para abrirla en el pactómetro.</p></div>
    <div class="tabs"><a class="tab" href="#h-congreso">Congreso</a><a class="tab" href="#h-inv">Investiduras</a><a class="tab" href="#h-senado">Senado</a><a class="tab" href="#h-auto">Autonomías</a><a class="tab" href="#h-dip">Diputaciones</a><a class="tab" href="#h-mun">Municipales</a></div>
    <div class="section" id="h-congreso"><div class="section-head"><h2>Congreso de los Diputados, 1977-2023</h2><p>Escaños por candidatura en las 16 elecciones generales. La marca vertical señala la mayoría absoluta (176).</p></div><div class="hbars" id="hb-congreso"></div></div>
    <div class="section" id="h-inv"><div class="section-head"><h2>Investiduras</h2><p>Votaciones de investidura del presidente del Gobierno según el archivo oficial del Congreso. En las votaciones fallidas de 2016 y 2019 se recoge la votación final de cada debate.</p></div>
      <div class="tablewrap"><table class="data"><thead><tr><th>Leg.</th><th>Fecha</th><th>Candidato</th><th>Votación</th><th class="n">Sí</th><th class="n">No</th><th class="n">Abst.</th><th>Resultado</th></tr></thead><tbody>
      ${G.investiduras.slice().reverse().map(r => `<tr><td>${r[0]}</td><td class="num">${fechaCorta(r[3])}</td><td><b>${esc(r[1])}</b> <span class="muted small">${esc(r[2])}</span></td><td>${r[4] === 'final' ? 'única/final' : r[4]}</td><td class="n">${r[5]}</td><td class="n">${r[6]}</td><td class="n">${r[7] ?? '—'}</td><td>${r[8] ? '<span class="pill on">Investido</span>' : '<span class="pill off">Rechazada</span>'}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="section-head" style="margin-top:12px"><h3>Mociones de censura</h3></div>
      <div class="tablewrap"><table class="data"><thead><tr><th>Fecha</th><th>Candidato</th><th>Contra</th><th class="n">Sí</th><th class="n">No</th><th class="n">Abst.</th><th>Resultado</th></tr></thead><tbody>
      ${G.mociones.slice().reverse().map(r => `<tr><td class="num">${fechaCorta(r[0])}</td><td><b>${esc(r[1])}</b> <span class="muted small">${esc(r[2])}</span></td><td>${esc(r[3])}</td><td class="n">${r[4]}</td><td class="n">${r[5]}</td><td class="n">${r[6]}</td><td>${r[7] ? '<span class="pill on">Aprobada</span>' : '<span class="pill off">Rechazada</span>'}</td></tr>`).join('')}
      </tbody></table></div></div>
    <div class="section" id="h-senado"><div class="section-head"><h2>Senado: senadores electos</h2><p>Senadores elegidos en las urnas en cada elección general (208; 207 en 1977), agrupados por partido. No incluye los designados por los parlamentos autonómicos.</p></div><div class="hbars" id="hb-senado"></div></div>
    <div class="section" id="h-auto"><div class="section-head"><h2>Parlamentos autonómicos, 1980-2026</h2><p>Partido con más escaños en cada elección autonómica. Opaco: mayoría absoluta; translúcido: sin ella.</p></div><div id="tl-auto"></div></div>
    <div class="section" id="h-dip"><div class="section-head"><h2>Diputaciones provinciales, 1987-2023</h2><p>Partido con más diputados provinciales tras cada elección municipal (datos oficiales disponibles desde 1987).</p></div><div id="tl-dip"></div></div>
    <div class="section" id="h-mun"><div class="section-head"><h2>Concejales en toda España, 1979-2023</h2><p>Concejales obtenidos por cada familia política en las elecciones municipales, sumando todos los municipios. Las candidaturas locales e independientes se agrupan.</p></div><div class="hbars" id="hb-mun"></div>
      <details class="more"><summary>Tabla de concejales por familia política</summary><div>${munTable(R, munYears)}</div></details></div>`;
  app.querySelectorAll('.tabs a[href^="#h-"]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); app.querySelector(a.getAttribute('href')).scrollIntoView({behavior: 'smooth'}); }));
  const hc = app.querySelector('#hb-congreso');
  hc.innerHTML = keys.map(k => { const e = G.congreso[k]; return hbar(LEYENDA_ELECCION(k).replace(/^\w/, c => c.toUpperCase()), e.leg === 'Constituyente' ? 'Constituyentes' : e.leg + ' Leg.', e.r, 350, `#congreso-${k}`); }).join('');
  wireBarTips(hc);
  const hs = app.querySelector('#hb-senado');
  hs.innerHTML = Object.keys(G.senado).sort().reverse().map(k => { const e = G.senado[k]; return hbar(LEYENDA_ELECCION(k).replace(/^\w/, c => c.toUpperCase()), e.electos + ' electos', e.r, e.electos, '#h-senado', {noMark: true}); }).join('');
  wireBarTips(hs, 'senadores');
  hs.querySelectorAll('a').forEach(a => a.addEventListener('click', ev => ev.preventDefault()));
  const aIds = Object.keys(A).sort((a, b) => A[a].n.localeCompare(A[b].n, 'es'));
  app.querySelector('#tl-auto').appendChild(timeline(aIds.map(id => ({label: A[id].n, href: x => `#auto-${id}.${x.fecha}`, items: A[id].elecciones.map(e => ({fecha: e.fecha, r: e.r, total: e.escanos}))})), '1980-01-01'));
  const dIds = Object.keys(L.diputaciones).sort((a, b) => L.diputaciones[a].n.localeCompare(L.diputaciones[b].n, 'es'));
  app.querySelector('#tl-dip').appendChild(timeline(dIds.map(id => { const d = L.diputaciones[id]; return {label: d.n.split('/')[0], href: x => `#dip-${id}.${x.fecha.slice(0, 4)}`, items: Object.keys(d.e).sort().map(y => ({fecha: d.e[y].fecha, r: d.e[y].r, total: d.e[y].escanos}))}; }), '1986-01-01'));
  const hm = app.querySelector('#hb-mun');
  hm.innerHTML = munYears.map(y => { const e = R.municipales[y]; return hbar(y, fmt(e.concejales) + ' conc.', famBar(e.familias, e.concejales), e.concejales, '#h-mun', {noMark: true}); }).join('');
  wireBarTips(hm, 'concejales');
  hm.querySelectorAll('a').forEach(a => a.addEventListener('click', ev => ev.preventDefault()));
}
function munTable(R, years){
  const fams = new Set(); years.forEach(y => Object.keys(R.municipales[y].familias).forEach(f => fams.add(f)));
  const tot = f => years.reduce((a, y) => a + ((R.municipales[y].familias[f] || [0])[0]), 0);
  const list = [...fams].sort((a, b) => tot(b) - tot(a));
  return `<div class="tablewrap"><table class="data"><thead><tr><th>Familia</th>${years.map(y => `<th class="n">${y}</th>`).join('')}</tr></thead><tbody>
    ${list.map(f => `<tr><td><span class="sw" style="background:${FAM[f].color}"></span>${esc(FAM[f].largo)}</td>${years.map(y => `<td class="n">${fmt((R.municipales[y].familias[f] || [null])[0])}</td>`).join('')}</tr>`).join('')}
    <tr><td><b>Total concejales</b></td>${years.map(y => `<td class="n"><b>${fmt(R.municipales[y].concejales)}</b></td>`).join('')}</tr>
  </tbody></table></div>`;
}

/* ================================================================ cuenta atrás 29-N */
// Colegios electorales: abren a las 9:00 y cierran a las 20:00 (hora peninsular; en Canarias, a la misma hora local).
const ELEC = {apertura: new Date('2026-11-29T08:00:00Z'), cierre: new Date('2026-11-29T19:00:00Z')};
// Resultado provisional del Ministerio del Interior (informe del 30-11-2026); cambiarlo si el escrutinio general mueve algún escaño.
const RESUMEN_29N = 'PP 132, PSOE 117, Vox 52, ERC 11, Frente Amplio 10, EH Bildu 7, Junts 5, Adelante Andalucía 4, Compromís 3, EAJ-PNV 3, BNG 2, CC 2 y UPN-PP 2';
let relojCuenta = null;
function pararCuenta(){ if (relojCuenta){ clearInterval(relojCuenta); relojCuenta = null; } }
function cuentaContenido(t){
  const pad = n => String(n).padStart(2, '0');
  const partes = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return {d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60}; };
  const seg = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nums = (p, conDias) => `<div class="cd-nums">${conDias ? `<span><b>${p.d}</b><i>${p.d === 1 ? 'día' : 'días'}</i></span>` : ''}<span><b>${pad(p.h)}</b><i>horas</i></span><span><b>${pad(p.m)}</b><i>min</i></span>${seg ? `<span><b>${pad(p.s)}</b><i>seg</i></span>` : ''}</div>`;
  const etiqueta = (p, que) => `Faltan ${p.d ? p.d + (p.d === 1 ? ' día, ' : ' días, ') : ''}${p.h} horas y ${p.m} minutos ${que}`;
  if (t < ELEC.apertura){
    const p = partes(ELEC.apertura - t);
    return {html: nums(p, true) + '<p class="cd-txt">para que abran los colegios electorales, a las 9:00 hora peninsular (en Canarias, una hora después).</p>', label: etiqueta(p, 'para que abran los colegios electorales.')};
  }
  if (t < ELEC.cierre){
    const p = partes(ELEC.cierre - t);
    return {html: '<p class="cd-hoy">Hoy se vota</p>' + nums(p, false) + '<p class="cd-txt">para que cierren los colegios electorales, a las 20:00 hora peninsular (en Canarias, una hora después).</p>', label: 'Hoy se vota. ' + etiqueta(p, 'para que cierren los colegios electorales.')};
  }
  return {html: '<p class="cd-hoy">Resultados del 29-N</p><p class="cd-txt">' + RESUMEN_29N + '. <a href="/29n/resultados/">Votos, participación, escaños más ajustados y pactos</a>.</p>', label: 'Resultados del 29-N: ' + RESUMEN_29N + '.', fin: true};
}
function iniciarCuenta(){
  pararCuenta();
  const el = document.getElementById('cuenta'); if (!el) return;
  let ultimaEtiqueta = '';
  const tick = () => {
    if (!el.isConnected){ pararCuenta(); return; }
    const c = cuentaContenido(ahoraReal());
    el.innerHTML = c.html;
    if (c.label !== ultimaEtiqueta){ el.setAttribute('aria-label', c.label); ultimaEtiqueta = c.label; }
    if (c.fin) pararCuenta();
  };
  tick();
  relojCuenta = setInterval(tick, 1000);
}

/* ================================================================ vista: encuesta 29-N */
/* En pactómetro.es la encuesta está abierta desde que se publica (config.js con la URL de la hoja) hasta el domingo 22 de noviembre a las 20:00
   (hora peninsular). Modos: «real» (config.js con la URL de la hoja de Google), «pendiente» (config.js sin URL)
   y «previa» (enlace de Claude: siempre visible para revisarla; no guarda nada). La dirección #encuesta-prueba
   deja al titular probar el envío cualquier día: esas respuestas van a la pestaña «Pruebas» y no cuentan. */
const CFG = window.PACTOMETRO_CONFIG || {};
let relojDesfase = 0;                                    // corrección con la hora del servidor de la web
const ahoraReal = () => new Date(Date.now() + relojDesfase);
const PROV_CAT = ['08', '17', '25', '43'], PROV_PV = ['01', '20', '48'], PROV_GAL = ['15', '27', '32', '36'], PROV_VAL = ['03', '12', '46'],
  PROV_CAN = ['35', '38'], PROV_AND = ['04', '11', '14', '18', '21', '23', '29', '41'];
const aliasProv = (provs, etiqueta, nota) => Object.fromEntries(provs.map(p => [p, [etiqueta, nota]]));
const ENC = {
  apertura: new Date('2026-10-12T22:00:00Z'),          // 13-X: abierta desde que se publica (cuando config.js tiene la URL)
  cierre: new Date('2026-11-22T19:00:00Z'),            // domingo 22-N, 20:00 hora peninsular
  clave: 'pacto.encuesta29n.v1',
  // Candidaturas al Congreso que se pueden votar en cada provincia, según las candidaturas presentadas que publicó el BOE
  // el 28-X (BOE-A-2026-22607; se revisa con las proclamadas del 3-XI). n: lo que se guarda en la hoja (no cambiar los que
  // ya existen: la hoja de Apps Script los reconoce por ese nombre); etiqueta / alias: lo que se ve, también según la
  // provincia. p: solo en esas provincias; sin: en todas menos esas.
  partidos: [
    {k: 'pp', n: 'PP', f: 'pp', sin: ['31']},                                     // en Navarra va con UPN
    {k: 'psoe', n: 'PSOE', f: 'psoe', alias: {...aliasProv(PROV_CAT, 'PSC-PSOE', 'Partit dels Socialistes de Catalunya'), ...aliasProv(PROV_GAL, 'PSdeG-PSOE', 'Partido dos Socialistas de Galicia'),
      ...aliasProv(PROV_PV, 'PSE-EE (PSOE)', 'Partido Socialista de Euskadi'), ...aliasProv(['31'], 'PSN-PSOE', 'Partido Socialista de Navarra'), ...aliasProv(['07'], 'PSIB-PSOE', 'Partit Socialista de les Illes Balears')}},
    {k: 'vox', n: 'Vox', f: 'vox'},
    {k: 'fa', n: 'Frente Amplio', nota: 'IU, Sumar y otros', f: 'sumar', sin: [...PROV_VAL, ...PROV_CAN, '44', '51', '52'],
      alias: {...aliasProv(['22', '50'], 'Chunta Aragonesista-Frente Amplio Aragón', 'CHA, IU y Sumar'), ...aliasProv(['07'], 'AraMés-Front Ampli', 'Ara Més, EU y Sumar'),
        ...aliasProv(['08', '17', '25'], 'Comuns-Front Ampli', 'Comuns, IU y Sumar'), ...aliasProv(['43'], 'Frente Amplio', 'Comuns, IU y Sumar'), ...aliasProv(['28'], 'Frente Amplio', 'Más Madrid, IU y Sumar'),
        ...aliasProv(['15', '32'], 'Frente Amplio-Fronte Ampla', 'Sumar, IU y otros'), ...aliasProv(['36'], 'Fronte Ampla', 'Sumar, IU y otros'),
        ...aliasProv(['01', '31'], 'Frente Amplio-Fronte Zabala', 'IU, Sumar y otros'), ...aliasProv(['33'], 'Frente Ampliu por Asturies', 'IU, Sumar y otros'),
        ...aliasProv(['11', '14', '18', '21', '41'], 'Frente Amplio Andaluz', 'IU, Sumar y otros')}},
    {k: 'podemos', n: 'Podemos', f: 'podemos', sin: [...PROV_CAT, ...PROV_VAL, ...PROV_CAN, '07', '52'],   // en esas va dentro de otra lista o no se presenta
      alias: {'33': ['Podemos (Paz, Casa y Trabajo)', '']}},
    {k: 'd21', n: 'Democracia 21', nota: 'Con Ciudadanos y UCIN, solo en Madrid y Barcelona', p: ['28', '08']},
    {k: 'salf', n: 'Se Acabó La Fiesta', nota: 'SALF', sin: ['25', '17', '20', '48', '39', '13']},
    {k: 'fo', n: 'Frente Obrero'},
    {k: 'erc', n: 'ERC', nota: 'Cataluña, con candidatos de Podemos', f: 'erc', p: PROV_CAT},
    {k: 'junts', n: 'Junts', nota: 'Cataluña', f: 'junts', p: PROV_CAT},
    {k: 'bildu', n: 'EH Bildu', nota: 'País Vasco y Navarra', f: 'bildu', p: [...PROV_PV, '31']},
    {k: 'pnv', n: 'PNV', nota: 'País Vasco', f: 'pnv', p: PROV_PV},
    {k: 'bng', n: 'BNG', nota: 'Galicia', f: 'bng', p: PROV_GAL},
    {k: 'compromis', n: 'Compromís', etiqueta: 'Compromís: Front Valencià', nota: 'Compromís, EUPV, Podem y ERPV', f: 'compromis', p: PROV_VAL},
    {k: 'cc', n: 'Coalición Canaria', nota: 'Con Primero Canarias', f: 'cc', p: PROV_CAN,
      alias: {'35': ['Primero Canarias-Coalición Canaria', 'Municipalistas Primero Canarias y CC'], '38': ['Coalición Canaria-Primero Canarias', 'CC y Municipalistas Primero Canarias']}},
    {k: 'upc', n: 'Unidad del Pueblo Canario', nota: 'Nueva Canarias, Podemos, IU y Sumar', f: 'nc', p: PROV_CAN},
    {k: 'upn', n: 'UPN', etiqueta: 'UPN-PP', nota: 'Unión del Pueblo Navarro y PP', f: 'upn', p: ['31']},
    {k: 'gbai', n: 'Geroa Bai', nota: 'Navarra', f: 'gbai', p: ['31']},
    {k: 'aa', n: 'Adelante Andalucía', nota: 'Andalucía', f: 'aa', p: PROV_AND},
    {k: 'texiste', n: 'Teruel Existe', nota: 'Teruel', f: 'texiste', p: ['44']},      // Aragón Existe retiró sus listas de Zaragoza y Huesca
    {k: 'sy', n: 'Soria Ya', etiqueta: 'Soria ¡Ya!', nota: 'Soria', p: ['42']},      // n sin ¡!: la hoja solo admite letras, números y . , ' ( ) / · -
  ],
  otras: [
    {k: 'otro', n: 'Otro partido', marca: true}, {k: 'blanco', n: 'En blanco'}, {k: 'nulo', n: 'Nulo'},
    {k: 'abst', n: 'No votaré'}, {k: 'nsnc', n: 'Aún no lo sé'},
  ],
  recuerdo: [['PP', 'PP'], ['PSOE', 'PSOE'], ['Vox', 'Vox'], ['Sumar', 'Sumar'], ['ERC', 'ERC'], ['Junts', 'Junts'],
    ['EH Bildu', 'EH Bildu'], ['PNV', 'PNV'], ['BNG', 'BNG'], ['Coalición Canaria', 'Coalición Canaria'], ['UPN', 'UPN'],
    ['Otro partido', 'Otro partido'], ['En blanco o nulo', 'En blanco o nulo'], ['No votó', 'No voté'],
    ['No tenía edad para votar', 'No tenía edad para votar']],
};
const ENC_ORDEN = (() => { const a = ENC.partidos.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
// config.js only exists on the self-hosted site: with it the poll is live (or pending until its URL is set); without it, preview.
const encModo = () => CFG.encuestaURL ? 'real' : ('encuestaURL' in CFG ? 'pendiente' : 'previa');
const encEstado = () => { const t = ahoraReal(); return t < ENC.apertura ? 'antes' : t < ENC.cierre ? 'abierta' : 'cerrada'; };
const encVisible = () => false;   // la encuesta del 29-N terminó: ya no se enseña (se quitó de la web tras las elecciones)
const encVotable = () => encModo() === 'previa' || encEstado() === 'abierta';    // botones que invitan a votar
function actualizarNavEncuesta(){ const a = document.querySelector('.nav a[data-nav="encuesta"]'); if (a) a.hidden = !encVisible(); }
// Promoción de la encuesta: mientras se pueda responder y esta persona no haya respondido ya.
const encYaRespondida = () => encModo() === 'real' && !!store.get(ENC.clave);
const encPromo = () => false;
const PROMO_KEY = 'pacto.promo.oculta';
function actualizarPromo(h){
  const el = document.getElementById('promo'); if (!el) return;
  const pag = (h || 'inicio').split(/[-.?]/)[0];
  el.hidden = !encPromo() || store.get(PROMO_KEY) === hoyISO() || pag === 'encuesta' || pag === '29n';
}

// Resultado de la encuesta: retirado del 24 al 28-XI por la ley electoral (art. 69.7 LOREG); mensaje cívico en su lugar.
function bloqueResultadoEnc(){
  return `<section class="sheet pad enc-res" aria-labelledby="enc-res-t"><h2 id="enc-res-t">Resultado de la encuesta retirado</h2>
    <div class="veda" role="note"><p><b>Hemos retirado el resultado de la encuesta por motivos legales.</b> Del 24 al 28 de noviembre la ley electoral (art. 69.7 de la LOREG) prohíbe publicar o difundir encuestas electorales, y en pactómetro.es queremos respetarla.</p></div>
    <p><b>El domingo 29 de noviembre, ve a votar.</b> Votes lo que votes, tu voto cuenta y es la forma de decidir cómo se reparte el Congreso. Gracias a todas las personas que participasteis en la encuesta.</p></section>`;
}
// Bloque destacado de la encuesta (página del 29-N)
function bloqueEncuesta(){ return ''; }
function bloqueEncuestaAntiguo(){
  if (encModo() === 'pendiente') return '';
  const estado = encModo() === 'previa' ? 'abierta' : encEstado();
  if (estado === 'cerrada') return '<section class="enc-promo" aria-label="Encuesta del 29-N"><p class="enc-promo-q">La encuesta del 29-N está cerrada</p><p>Se pudo responder hasta el domingo 22 de noviembre a las 20:00. Gracias a quienes participasteis.</p>' + '' + '</section>';
  if (encYaRespondida()) return '<section class="enc-promo" aria-label="Encuesta del 29-N"><p class="enc-promo-q">Ya has respondido la encuesta del 29-N</p><p>Gracias por participar. Puedes compartirla para que responda más gente: está abierta hasta el domingo 22 de noviembre a las 20:00.</p></section>';
  return `<section class="enc-promo" aria-labelledby="t-enc"><div class="enc-promo-txt"><p class="enc-promo-k">Encuesta de pactómetro.es</p><h2 id="t-enc">¿A quién piensas votar el 29-N?</h2><p>Es anónima, se responde en un minuto y está abierta hasta el domingo 22 de noviembre a las 20:00. Te preguntamos tu provincia, tu intención de voto y, si quieres, lo que votaste el 23-J.</p></div><a class="btn lg btn-l" href="#encuesta">${encModo() === 'previa' ? 'Ver la encuesta' : 'Responder la encuesta'}</a></section>`;
}
function sincronizarReloj(){
  // Usa la hora del servidor (cabecera Date, más Age si viene de una caché) para no depender del reloj del visitante.
  if (!('encuestaURL' in CFG)) return Promise.resolve();
  return fetch(location.href.split('#')[0], {method: 'HEAD', cache: 'no-store'}).then(r => {
    const t = Date.parse(r.headers.get('Date') || '') + (parseInt(r.headers.get('Age') || '0', 10) || 0) * 1000;
    if (!isNaN(t) && Math.abs(t - Date.now()) > 60000) relojDesfase = t - Date.now();
  }).catch(() => {});
}
const hoyISO = () => { const d = ahoraReal(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// Share the poll, before answering and after, only while it can be answered
const ENC_URL = 'https://pactometro.es/encuesta/';
const encCompartible = () => encModo() === 'previa' || (encModo() === 'real' && encEstado() === 'abierta');
function bloqueCompartirEncuesta(despues){
  if (!encCompartible()) return '';
  const txt = despues ? 'Ya he respondido la encuesta del 29-N de pactómetro.es. ¿Y tú? Es anónima y se responde en un minuto:'
    : '¿A quién piensas votar el 29-N? Responde la encuesta anónima de pactómetro.es, se tarda un minuto:';
  const u = encodeURIComponent(ENC_URL), t = encodeURIComponent(txt), tu = encodeURIComponent(txt + ' ' + ENC_URL);
  const red = (n, href) => `<a class="btn ghost" href="${href}" target="_blank" rel="noopener">${n}<span class="vh"> (se abre en una pestaña nueva)</span></a>`;
  return `<section class="enc-share" aria-labelledby="enc-share-t-${despues ? 2 : 1}" data-txt="${esc(txt)}">
    <p class="enc-share-t" id="enc-share-t-${despues ? 2 : 1}">${despues ? 'Ayuda a que la encuesta llegue a más gente' : 'Compártela para que llegue a más gente'}</p>
    ${despues ? '<p class="enc-share-i">Cuantas más personas respondan, más interesante será. Mándala a tus contactos o compártela en tus redes:</p>' : ''}
    <div class="share-red">${navigator.share ? '<button class="btn" type="button" data-encs="nativo">Compartir…</button>' : ''}${red('WhatsApp', `https://wa.me/?text=${tu}`)}${red('Telegram', `https://t.me/share/url?url=${u}&text=${t}`)}${red('X', `https://twitter.com/intent/tweet?text=${t}&url=${u}`)}${red('Facebook', `https://www.facebook.com/sharer/sharer.php?u=${u}`)}${red('Bluesky', `https://bsky.app/intent/compose?text=${tu}`)}<a class="btn ghost" href="mailto:?subject=${encodeURIComponent('Encuesta del 29-N')}&amp;body=${encodeURIComponent(txt + '\n\n' + ENC_URL)}">Correo</a><button class="btn ghost" type="button" data-encs="copiar">Copiar enlace</button></div>
    <p class="enc-share-st" role="status"></p></section>`;
}
function activarCompartirEncuesta(raiz){
  raiz.querySelectorAll('.enc-share').forEach(s => s.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-encs]'); if (!b) return;
    const st = s.querySelector('.enc-share-st');
    if (b.dataset.encs === 'nativo'){
      try { await navigator.share({title: 'Encuesta del 29-N · pactómetro.es', text: s.dataset.txt, url: ENC_URL}); } catch(e){ /* cancelado */ }
      return;
    }
    try { await navigator.clipboard.writeText(ENC_URL); st.textContent = 'Enlace copiado: ya puedes pegarlo donde quieras.'; }
    catch(e){ st.textContent = `Copia esta dirección: ${ENC_URL}`; }
  }));
}

async function viewEncuesta(prueba){
  const M = await load('municipios.json');
  const modo = encModo(), estado = encEstado();
  const probando = prueba && modo === 'real';
  const ya = modo === 'real' && !probando ? store.get(ENC.clave) : null;
  const provs = Object.entries(M.provincias).sort((a, b) => a[1].localeCompare(b[1], 'es'));
  const color = f => (FAM[f] || {}).color || '#8a8f98';
  const opHTML = (o, party) => `<label class="enc-op" data-k="${o.k}"${o.p ? ` data-prov="${o.p.join(' ')}"` : ''}${o.sin ? ` data-sin="${o.sin.join(' ')}"` : ''}>
      <input type="radio" name="intencion" value="${o.k}" id="enc-${o.k}">
      <span class="sw${party || o.marca ? '' : ' none'}" style="${party ? `background:${color(o.f)}` : o.marca ? 'background:var(--seat-empty)' : ''}"></span>
      <span class="t"><b>${esc(o.etiqueta || o.n)}</b><small${o.nota ? '' : ' hidden'}>${esc(o.nota || '')}</small></span></label>`;
  const aviso = modo === 'previa'
    ? '<div class="notice prev"><span class="date">Vista previa</span><p>En pactómetro.es la encuesta se podrá responder hasta el domingo 22 de noviembre a las 20:00. Aquí puedes probarla, pero no se guarda nada.</p></div>'
    : probando ? '<div class="notice prev"><span class="date">Modo prueba</span><p>Esta respuesta se guarda en la pestaña «Pruebas» de la hoja de cálculo y no cuenta en la encuesta.</p></div>' : '';
  const cabecera = `<div class="page-head"><span class="eyebrow">Encuesta de pactómetro.es, abierta hasta el 22 de noviembre a las 20:00</span>
    <h1>¿A quién piensas votar el 29-N?</h1>
    <p class="lede">Es anónima: no te pedimos nombre, correo ni ningún dato que te identifique. Al cerrar la encuesta publicamos aquí el resultado, solo como estimación orientativa.</p></div>${aviso}`;
  const como = `<aside class="enc-how"><h2 class="h3">Cómo funciona</h2><dl>
      <div><dt>Hasta el domingo 22 de noviembre</dt><dd>Se puede responder hasta las 20:00 de ese día (hora peninsular). En cada provincia salen las principales candidaturas que se presentan allí, según el BOE del 28 de octubre, y las demás se eligen con «Otro partido». La lista se revisará con las proclamadas, que el BOE publica el 3 de noviembre.</dd></div>
      <div><dt>Anónima</dt><dd>Solo se guardan tus respuestas, tu provincia y la fecha con la hora redondeada. Ni nombre, ni correo, ni dirección IP. Más en la <a href="#privacidad">política de privacidad</a>.</dd></div>
      <div><dt>Resultado al cerrar</dt><dd>Mientras está abierta, la web no muestra cuántos votos lleva cada partido. Al cerrarla publicamos el resultado agregado, como estimación orientativa.</dd></div>
      <div><dt>Una respuesta por navegador</dt><dd>Tu navegador recuerda que ya has respondido, sin cookies y sin guardar tu respuesta (<a href="#cookies">política de cookies</a>).</dd></div>
      <div><dt>Abierta, no representativa</dt><dd>Responde quien quiere, así que no es una muestra representativa ni una estimación de voto.</dd></div>
    </dl></aside>`;
  const msg = (eyebrow, titulo, texto, boton = true) => `<div class="sheet pad enc-msg"><span class="eyebrow">${eyebrow}</span><h2>${titulo}</h2><p>${texto}</p>${boton ? '<a class="btn" href="#congreso-simulador">Mientras tanto, prueba el simulador del 29-N</a>' : ''}</div>`;
  let cuerpo = null;
  if (prueba && modo === 'pendiente'){
    cuerpo = msg('Modo prueba', 'Falta conectar la hoja de cálculo', 'Pega la URL de tu aplicación web de Google en config.js y vuelve a publicar la web; después podrás probar aquí el envío.', false);
  } else if (!probando && modo !== 'previa'){
    if (estado === 'antes') cuerpo = msg('Próximamente', 'La encuesta abrirá muy pronto', 'Se podrá responder hasta el domingo 22 de noviembre a las 20:00 (hora peninsular).');
    else if (estado === 'cerrada') cuerpo = msg('Encuesta cerrada', 'Gracias a quienes participasteis', 'Se podía responder hasta el domingo 22 de noviembre a las 20:00 (hora peninsular).', false) + bloqueResultadoEnc();
    else if (modo === 'pendiente') cuerpo = msg('En un momento', 'La encuesta todavía no está disponible', 'Estamos terminando de preparar la recogida de respuestas. Vuelve a entrar en unos minutos.');
    else if (ya && ya.dia) cuerpo = `<div class="sheet pad enc-msg"><span class="eyebrow">Ya has respondido</span><h2>Gracias por participar</h2><p>Solo se admite una respuesta por navegador. Se puede responder hasta el domingo 22 de noviembre a las 20:00.</p>${bloqueCompartirEncuesta(true)}<div class="row"><a class="btn" href="#congreso-simulador">Probar pactos en el simulador</a><a class="btn ghost" href="#congreso">Ver el Congreso</a></div></div>`;
  }
  const conFormulario = !cuerpo;
  if (!cuerpo){
    cuerpo = `<form class="sheet pad enc" id="enc-form" novalidate autocomplete="off">
      <fieldset class="enc-q"><legend><span class="enc-n">1</span><span>¿En qué provincia votas?</span></legend>
        <select class="select" id="enc-prov" aria-label="¿En qué provincia votas? (obligatoria)" aria-describedby="enc-prov-h" required aria-required="true"><option value="" disabled selected>Elige tu provincia</option>${provs.map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join('')}</select>
        <p class="hint" id="enc-prov-h">Obligatoria. Así verás solo los partidos que se presentan allí. Si votas desde el extranjero, elige la provincia en la que estás inscrito.</p></fieldset>
      <fieldset class="enc-q"><legend><span class="enc-n">2</span><span>¿A quién piensas votar el 29 de noviembre?</span></legend>
        <div class="enc-ops">${ENC_ORDEN.map(o => opHTML(o, true)).join('')}</div>
        <span class="enc-sub">Otras respuestas</span>
        <div class="enc-ops">${ENC.otras.map(o => opHTML(o, false)).join('')}</div>
        <p class="hint">Los partidos aparecen en orden aleatorio para no favorecer a ninguno.</p></fieldset>
      <fieldset class="enc-q"><legend><span class="enc-n">3</span><span>¿A quién votaste en las generales del 23 de julio de 2023?<span class="opt">Opcional</span></span></legend>
        <select class="select" id="enc-rec" aria-label="¿A quién votaste en las generales del 23 de julio de 2023? (opcional)"><option value="">Prefiero no decirlo</option>${ENC.recuerdo.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('')}</select></fieldset>
      <div class="hp" aria-hidden="true"><label for="enc-web">No rellenes este campo</label><input type="text" id="enc-web" name="web" tabindex="-1" autocomplete="off"></div>
      <section class="enc-rgpd" aria-labelledby="enc-rgpd-t">
        <h2 class="enc-rgpd-t" id="enc-rgpd-t">Antes de enviar: protección de datos</h2>
        <dl>
          <div><dt>Responsable</dt><dd>Javier Pereiro Pérez, titular de pactómetro.es (pactometroes@gmail.com).</dd></div>
          <div><dt>Qué se guarda</dt><dd>Tus respuestas, tu provincia y la hora redondeada. Sin nombre, correo, dirección IP ni cookies: no se puede saber qué respuesta es la tuya.</dd></div>
          <div><dt>Para qué</dt><dd>Recuentos estadísticos agregados, que se publican como estimación orientativa. Las respuestas individuales no se publican.</dd></div>
          <div><dt>Base jurídica</dt><dd>Tu consentimiento explícito, porque la intención de voto es una opinión política (art. 9 del RGPD).</dd></div>
          <div><dt>Dónde</dt><dd>En una hoja de cálculo privada de Google, hasta el 31 de mayo de 2027 como máximo.</dd></div>
        </dl>
        <p>Más detalles y tus derechos en la <a href="#privacidad">política de privacidad</a>.</p>
        <label class="enc-ok"><input type="checkbox" id="enc-acepto" required aria-required="true"><span>Tengo 18 años o más y acepto enviar mi respuesta anónima, que incluye mi opinión política, para la encuesta de pactómetro.es.</span></label>
      </section>
      <div class="enc-foot"><button class="btn solid" type="submit" id="enc-enviar" disabled>${probando ? 'Enviar respuesta de prueba' : 'Enviar mi respuesta'}</button>
        <p class="small muted" id="enc-estado">Elige una respuesta en la pregunta 2 para poder enviar.</p></div>
    </form>`;
  }
  const soloResultado = !probando && modo !== 'previa' && estado === 'cerrada';
  app.innerHTML = soloResultado ? `${cabecera}<div id="enc-main" class="enc-ancha">${cuerpo}</div>` : `${cabecera}${conFormulario && !probando ? bloqueCompartirEncuesta(false) : ''}<div class="enc-layout"><div id="enc-main">${cuerpo}</div>${como}</div>`;
  activarCompartirEncuesta(app);
  const form = app.querySelector('#enc-form');
  if (!form) return;
  // after answering, the share block goes into the thank-you message (the one above the form is removed)
  // after answering: the top share block goes away, the one in the message works, and the focus (the button that was pressed
  // no longer exists) moves to the message, so keyboard and screen reader users carry on from there
  const graciasCompartir = main => {
    const arriba = app.querySelector(':scope > .enc-share'); if (arriba) arriba.remove();
    activarCompartirEncuesta(main);
    const h = main.querySelector('.enc-msg h2'); if (h){ h.tabIndex = -1; h.focus({preventScroll: true}); }
  };
  const $prov = form.querySelector('#enc-prov'), $rec = form.querySelector('#enc-rec'), $btn = form.querySelector('#enc-enviar'), $est = form.querySelector('#enc-estado'), $ok = form.querySelector('#enc-acepto');
  const etiquetaBoton = $btn.textContent;
  const marcar = () => {
    form.querySelectorAll('.enc-op').forEach(l => l.classList.toggle('sel', l.querySelector('input').checked));
    const conVoto = !!form.querySelector('input[name="intencion"]:checked'), conProv = !!$prov.value, conOk = $ok.checked, ok = conVoto && conProv && conOk;
    $btn.disabled = !ok;
    const falta = [!conProv && 'elige tu provincia (pregunta 1)', !conVoto && 'elige una respuesta en la pregunta 2', !conOk && 'marca la casilla de protección de datos'].filter(Boolean);
    $est.textContent = ok ? 'Respuesta anónima. Puedes cambiarla antes de enviar.'
      : 'Para poder enviar, ' + (falta.length === 1 ? falta[0] : falta.slice(0, -1).join(', ') + ' y ' + falta[falta.length - 1]) + '.';
  };
  form.addEventListener('change', ev => {
    if (ev.target === $prov){
      // only the candidacies that run in that province, with the name they use there
      const pv = $prov.value;
      form.querySelectorAll('.enc-op').forEach(l => {
        const o = ENC.partidos.find(x => x.k === l.dataset.k); if (!o) return;
        const visible = !pv || ((!o.p || o.p.includes(pv)) && !(o.sin && o.sin.includes(pv)));
        l.hidden = !visible;
        if (!visible) l.querySelector('input').checked = false;
        const [et, nota] = (pv && o.alias && o.alias[pv]) || [o.etiqueta || o.n, o.nota || ''];
        l.querySelector('.t b').textContent = et;
        const sm = l.querySelector('.t small'); sm.textContent = nota; sm.hidden = !nota;
      });
    }
    marcar();
  });
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    const sel = form.querySelector('input[name="intencion"]:checked');
    if (!sel || !$prov.value || !$ok.checked){ marcar(); (!$prov.value ? $prov : !sel ? form.querySelector('input[name="intencion"]') : $ok).focus(); return; }
    const main = app.querySelector('#enc-main');
    if (modo === 'real' && !probando && encEstado() !== 'abierta'){ viewEncuesta(false); return; }   // cerró mientras rellenaba
    const op = ENC.partidos.concat(ENC.otras).find(o => o.k === sel.value);
    const visto = ((op.alias || {})[$prov.value] || [])[0] || op.etiqueta || op.n;   // the name the person saw
    const datos = {intencion: op.n, recuerdo: $rec.value, provincia: $prov.value ? M.provincias[$prov.value] : '', consentimiento: '1', web: form.querySelector('#enc-web').value, v: '3'};
    if (probando) datos.prueba = '1';
    if (modo === 'previa'){
      main.innerHTML = `<div class="sheet pad enc-msg" role="status"><span class="eyebrow">Vista previa: no se ha guardado</span><h2>Así verá la confirmación quien responda</h2>
        <p>Has elegido <b>${esc(visto)}</b>${datos.provincia ? ` en ${esc(datos.provincia)}` : ''}${datos.recuerdo ? ` (recuerdo de voto: ${esc(datos.recuerdo)})` : ''}. En pactómetro.es esta respuesta se guardaría de forma anónima en la hoja de cálculo privada del titular.</p>
        ${bloqueCompartirEncuesta(true)}<button class="btn" type="button" id="enc-otra">Volver a probar</button></div>`;
      graciasCompartir(main);
      main.querySelector('#enc-otra').addEventListener('click', () => viewEncuesta(prueba));
      main.scrollIntoView({behavior: 'smooth', block: 'start'});
      return;
    }
    $btn.disabled = true; $btn.textContent = 'Enviando…';
    try {
      await fetch(CFG.encuestaURL, {method: 'POST', mode: 'no-cors', body: new URLSearchParams(datos)});
      if (probando){
        main.innerHTML = `<div class="sheet pad enc-msg" role="status"><span class="eyebrow">Prueba enviada</span><h2>Comprueba la pestaña «Pruebas»</h2>
          <p>Si la conexión con la hoja funciona, en unos segundos aparecerá una fila con <b>${esc(op.n)}</b> en la pestaña «Pruebas». No cuenta en la encuesta.</p>
          <button class="btn" type="button" id="enc-otra">Enviar otra prueba</button></div>`;
        main.querySelector('#enc-otra').addEventListener('click', () => viewEncuesta(true));
        return;
      }
      store.set(ENC.clave, {dia: hoyISO()});
      main.innerHTML = `<div class="sheet pad enc-msg" role="status"><span class="eyebrow">Respuesta registrada</span><h2>Gracias por participar</h2>
        <p>Tu respuesta se ha guardado de forma anónima. Al cerrar la encuesta publicaremos el resultado agregado.</p>
        ${bloqueCompartirEncuesta(true)}<div class="row"><a class="btn" href="#congreso-simulador">Probar pactos en el simulador</a><a class="btn ghost" href="#congreso">Ver el Congreso</a></div></div>`;
      graciasCompartir(main);
      main.scrollIntoView({behavior: 'smooth', block: 'start'});
    } catch(e){
      $btn.disabled = false; $btn.textContent = etiquetaBoton;
      $est.innerHTML = '<span class="enc-err">No se pudo enviar. Comprueba tu conexión a internet y vuelve a pulsar el botón.</span>';
    }
  });
  marcar();
}

/* ================================================================ vista: aviso legal, privacidad y cookies */
const LEGAL_FECHA = '22 de octubre de 2026';          // last change of the legal texts
const ACTUALIZADO = '6 de diciembre de 2026', ACTUALIZADO_ISO = '2026-12-06';   // date of the last publication, set by scripts/build_dist.py
const LINKEDIN = 'https://www.linkedin.com/in/javier-pereiro-p%C3%A9rez-159763213/';
const LEGAL_PAGS = [['aviso-legal', 'Aviso legal', 'Aviso legal'], ['privacidad', 'Privacidad', 'Política de privacidad'], ['cookies', 'Cookies', 'Política de cookies']];
// What the site keeps in the browser (localStorage). Keep in sync with every store.set() in this file.
const DATOS_LOCALES = [
  ['pacto.consentimiento', 'Necesario', 'Tu elección en el aviso de cookies y su fecha, para no preguntarte en cada visita.', 'Cuando eliges en el aviso.', '24 meses; después se te vuelve a preguntar.'],
  ['pacto.encuesta29n.v1', 'Necesario', 'La fecha en que respondiste la encuesta, para admitir una respuesta por navegador y no volver a pedírtela. No guarda tu respuesta.', 'Cuando envías la encuesta.', 'Hasta que lo borres.'],
  ['pacto.sim.v2', 'Preferencias', 'El escenario del simulador del 29-N: los escaños y el voto que pones a cada candidatura.', 'Cuando usas el simulador, si has aceptado las preferencias.', 'Hasta que lo borres o rechaces las preferencias.'],
  ['pacto.promo.oculta', 'Preferencias', 'El día en que cerraste el aviso de la encuesta, para no volver a enseñártelo ese día.', 'Cuando cierras el aviso, si has aceptado las preferencias.', 'Solo tiene efecto ese día; se borra si rechazas las preferencias.'],
];
const MAIL = '<a href="mailto:pactometroes@gmail.com">pactometroes@gmail.com</a>';
const EXT = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}<span class="vh"> (se abre en una pestaña nueva)</span></a>`;
function legalAviso(){
  return `<h2>Titular del sitio web</h2>
    <dl class="legal-dl">
      <dt>Titular</dt><dd>Javier Pereiro Pérez</dd>
      <dt>Sitio web</dt><dd>pactómetro.es (https://pactometro.es)</dd>
      <dt>Contacto</dt><dd class="copy"><output id="mail">pactometroes@gmail.com</output> <button class="btn ghost" type="button" id="copy-mail">Copiar</button></dd>
      <dt>Perfil profesional</dt><dd><a class="in-link" href="${LINKEDIN}" target="_blank" rel="noopener me" aria-label="Perfil de LinkedIn de Javier Pereiro Pérez (se abre en una pestaña nueva)">LinkedIn<svg width="11" height="11" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 3H3v10h10v-3M9 2h5v5M14 2 7 9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></a></dd>
      <dt>Naturaleza</dt><dd>Proyecto personal, informativo y sin ánimo de lucro. La web no vende productos ni servicios, no tiene publicidad y su acceso es gratuito.</dd>
    </dl>
    <p>pactómetro.es no está vinculado a ninguna administración pública, partido político ni medio de comunicación.</p>
    <h2>Condiciones de uso</h2>
    <p>El acceso a la web es libre, gratuito y sin registro. Al usarla te comprometes a hacerlo de forma lícita y, en particular, a no:</p>
    <ul>
      <li>dañar, sobrecargar o impedir el funcionamiento de la web, ni intentar acceder a sus partes no públicas;</li>
      <li>presentar los datos, las simulaciones o las capturas de la web como resultados oficiales.</li>
    </ul>
    <h2>Exactitud de los datos y responsabilidad</h2>
    <p>Los resultados electorales proceden de las fuentes oficiales que se indican en <a href="#fuentes">Fuentes y metodología</a> o, cuando no hay datos oficiales descargables, se han recopilado de fuentes públicas y llevan la marca «Recopilado». Se revisan con cuidado, pero pueden contener errores u omisiones.</p>
    <p>Los cálculos de mayorías y pactos y el simulador son herramientas orientativas: no son resultados oficiales ni predicciones. Para cualquier uso con efectos jurídicos, consulta las publicaciones oficiales (Boletín Oficial del Estado, boletines autonómicos y provinciales, y juntas electorales).</p>
    <p>El titular no garantiza que la web esté siempre disponible o libre de errores y no responde de los daños que puedan derivarse de su uso o de las decisiones tomadas a partir de su contenido, salvo en los casos en que la ley lo establezca.</p>
    <h2>Encuestas</h2>
    <h2>Propiedad intelectual</h2>
    <p>El diseño, el código, los textos y la recopilación y organización de los datos de pactómetro.es pertenecen a su titular. © 2026 Javier Pereiro Pérez. Todos los derechos reservados.</p>
    <p>Los resultados electorales oficiales son información del sector público, que se reutiliza citando su origen (Ley 37/2007, sobre reutilización de la información del sector público). Puedes reutilizar los datos que descargas en Excel citando pactómetro.es y la fuente oficial. Los datos de terceros se citan con su licencia en <a href="#fuentes">Fuentes y metodología</a>, y la tipografía Archivo se usa con licencia SIL Open Font License 1.1.</p>
    <h2>Enlaces a otras webs</h2>
    <p>La web enlaza a fuentes oficiales y a otros sitios para que puedas comprobar los datos. El titular no controla esos sitios ni responde de su contenido.</p>
    <h2>Legislación aplicable</h2>
    <p>Este aviso legal se rige por la legislación española.</p>`;
}
function legalPrivacidad(){
  return `<p class="lede">pactómetro.es no pide ni guarda datos que te identifiquen: no hay registro ni cuentas de usuario, y la web no usa cookies, analítica ni publicidad. Esta política explica los pocos casos en que se trata alguna información.</p>
    <h2>Responsable</h2>
    <p>Javier Pereiro Pérez, titular de pactómetro.es. Contacto: ${MAIL}.</p>
    <h2>1. Cuando visitas la web</h2>
    <p>pactómetro.es está alojada en GitHub Pages, un servicio de GitHub, Inc. Como en cualquier web, tu navegador se conecta con los servidores del alojamiento, y GitHub registra la dirección IP de quienes visitan las páginas por motivos de seguridad. pactómetro.es no tiene acceso a esos registros ni los usa. Más información en la ${EXT('https://docs.github.com/es/site-policy/privacy-policies/github-general-privacy-statement', 'declaración de privacidad de GitHub')}.</p>
    <p>La web no carga contenidos de terceros: el código, los datos y las tipografías se sirven desde el propio pactómetro.es. Los botones para compartir (WhatsApp, Telegram, X, Bluesky, LinkedIn, correo) son enlaces normales: la web no carga nada de esas redes y solo te llevan a ellas si los pulsas. La imagen para compartir se genera en tu propio navegador.</p>
    <p>La noche electoral del 29 de noviembre, la página de resultados en directo y el widget consultan cada minuto una hoja de cálculo de Google del titular para mostrar el escrutinio. Al hacerlo, tu navegador se conecta con los servidores de Google LLC, que reciben tu dirección IP como en cualquier conexión; la consulta no lleva cookies ni ningún dato tuyo.</p>
    <p>El widget que otras webs pueden insertar no usa cookies ni guarda nada en el navegador de quien lo ve.</p>
    <h2>2. La encuesta del 29-N (cerrada el 22 de noviembre de 2026)</h2>
    <dl class="legal-dl">
      <dt>Qué datos se recogen</dt><dd>Tu provincia y tu intención de voto (obligatorias), tu voto en las generales del 23 de julio de 2023 (opcional) y la fecha y la hora de la respuesta, redondeada a la hora en punto. Nada más: ni nombre, ni correo, ni dirección IP, ni identificadores de tu dispositivo.</dd>
      <dt>Por qué con especial cuidado</dt><dd>La intención y el recuerdo de voto son opiniones políticas, una categoría especial de datos según el artículo 9 del Reglamento General de Protección de Datos (RGPD). La encuesta está pensada para que las respuestas no se puedan asociar a ninguna persona y, además, solo se envían si lo aceptas expresamente marcando la casilla del formulario.</dd>
      <dt>Para qué</dt><dd>Para elaborar recuentos y cruces estadísticos (por provincia y según el recuerdo de voto) y publicar el resultado agregado, como estimación orientativa. Las respuestas individuales no se publican nunca.</dd>
      <dt>Base jurídica</dt><dd>Tu consentimiento explícito (artículos 6.1.a y 9.2.a del RGPD), que das al marcar la casilla y enviar. Responder es voluntario.</dd>
      <dt>Quién puede responder</dt><dd>Personas de 18 años o más.</dd>
      <dt>Dónde se guardan</dt><dd>En una hoja de cálculo privada de Google Sheets de la cuenta del titular, que recibe las respuestas a través de Google Apps Script. Al enviar, tu navegador se conecta con los servidores de Google LLC, que reciben tu dirección IP como en cualquier conexión a internet; el envío no lleva cookies y la hoja no guarda la IP. Más información en la ${EXT('https://policies.google.com/privacy?hl=es', 'política de privacidad de Google')}.</dd>
      <dt>Quién las ve</dt><dd>Solo el titular. No se ceden a nadie.</dd>
      <dt>Cuánto tiempo</dt><dd>Las respuestas individuales se borran como tarde el 31 de mayo de 2027. Después solo se conservan los totales agregados.</dd>
      <dt>Una respuesta por navegador</dt><dd>Tu navegador guarda la fecha en que respondiste, sin tu respuesta, para no volver a pedírtela. Se explica en la <a href="#cookies">política de cookies</a>.</dd>
    </dl>
    <h2>3. Si escribes al correo de contacto</h2>
    <p>Tu dirección y tu mensaje se usan solo para responderte y se conservan mientras haga falta para atender tu consulta. El correo se gestiona con Gmail, de Google LLC.</p>
    <h2>Transferencias internacionales</h2>
    <p>GitHub, Inc. y Google LLC tienen su sede en Estados Unidos. Según sus políticas de privacidad, las transferencias de datos desde la Unión Europea se amparan en el Marco de Privacidad de Datos UE-EE. UU. y en las demás garantías que prevé el RGPD.</p>
    <h2>Tus derechos</h2>
    <p>Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación del tratamiento y portabilidad, y retirar tu consentimiento, escribiendo a ${MAIL}.</p>
    <p>Las respuestas de la encuesta no llevan ningún dato que permita saber cuál es la tuya, así que no es posible localizarla para consultarla o borrarla (artículo 11 del RGPD). Por la misma razón, nunca podrá vincularse a ti.</p>
    <p>Si crees que no se han respetado tus derechos, puedes presentar una reclamación ante la Agencia Española de Protección de Datos (${EXT('https://www.aepd.es', 'aepd.es')}).</p>
    <h2>Seguridad</h2>
    <p>La web solo funciona con conexión cifrada (HTTPS), no carga código de terceros y tiene una política de seguridad de contenidos que impide ejecutar scripts ajenos. La hoja de respuestas es privada y solo se puede abrir desde la cuenta del titular.</p>`;
}
function legalCookies(){
  return `<p class="lede"><b>pactómetro.es no usa cookies</b>: ni propias ni de terceros, ni de analítica, ni de publicidad, ni de redes sociales.</p>
    <h2>Lo que sí guarda tu navegador</h2>
    <p>Para que algunas funciones recuerden lo que has hecho, la web usa el almacenamiento local de tu navegador (localStorage). Solo se guarda algo cuando haces la acción correspondiente, se queda en tu dispositivo y la web no lo envía a ningún sitio. Los datos <b>necesarios</b> se guardan siempre; los de <b>preferencias</b>, solo si los aceptas en el aviso de cookies.</p>
    <div class="tablewrap"><table class="data"><caption class="vh">Datos que pactómetro.es guarda en tu navegador</caption>
      <thead><tr><th>Dato</th><th>Tipo</th><th>Para qué sirve</th><th>Cuándo se guarda</th><th>Cuánto dura</th></tr></thead>
      <tbody>${DATOS_LOCALES.map(([k, t, a, b, c]) => `<tr><td data-l="Dato"><code>${k}</code></td><td data-l="Tipo">${t}</td><td data-l="Para qué sirve">${a}</td><td data-l="Cuándo se guarda">${b}</td><td data-l="Cuánto dura">${c}</td></tr>`).join('')}</tbody></table></div>
    <h2>El aviso de cookies</h2>
    <p>La primera vez que entras, la web te pregunta si puede guardar tus preferencias. Puedes aceptarlas, rechazarlas o configurarlas, con la misma facilidad, y cambiar de opinión cuando quieras desde «Configurar cookies», al pie de todas las páginas. Rechazar no te impide usar nada: solo hace que el simulador no recuerde tu escenario cuando cierras la página. Tu elección se vuelve a pedir pasados 24 meses.</p>
    <p>El artículo 22.2 de la Ley 34/2002, de servicios de la sociedad de la información y de comercio electrónico (LSSI), exige consentimiento para guardar o leer datos en el dispositivo de quien visita una web, salvo cuando sea estrictamente necesario para un servicio que ha pedido expresamente. Los datos necesarios de la tabla son de ese tipo; para los de preferencias, la web pide tu permiso aunque solo sirvan para funciones que tú usas y nunca para seguirte ni con fines publicitarios.</p>
    <p>Si algún día la web incorpora publicidad o analítica, esta política se actualizará y el aviso te pedirá permiso para cada uso, con la opción de rechazarlo.</p>
    <h2>Tu elección</h2>
    <p id="ck-estado" role="status">${textoConsentimiento()}</p>
    <div class="row"><button class="btn" type="button" data-ck-abrir>Cambiar mi elección</button></div>
    <h2>Cómo borrarlos</h2>
    <p>Puedes borrarlos con este botón o desde la configuración de tu navegador (datos de los sitios web). Se borrarán el escenario del simulador, la marca de encuesta respondida y tu elección en el aviso de cookies, que se te volverá a preguntar.</p>
    <div class="row"><button class="btn" type="button" id="borrar-local">Borrar los datos de pactómetro.es de este navegador</button></div>
    <p class="small" id="borrar-estado" role="status"></p>`;
}
function viewLegal(pag){
  const [, , titulo] = LEGAL_PAGS.find(x => x[0] === pag);
  setTitle(titulo);
  const cuerpo = pag === 'privacidad' ? legalPrivacidad() : pag === 'cookies' ? legalCookies() : legalAviso();
  app.innerHTML = `<div class="page-head"><span class="eyebrow">Información legal</span><h1>${titulo}</h1></div>
    <nav class="tabs" aria-label="Páginas de información legal">${LEGAL_PAGS.map(([k, n]) => `<a class="tab" href="#${k}"${k === pag ? ' aria-current="page"' : ''}>${n}</a>`).join('')}<a class="tab" href="#fuentes">Fuentes y metodología</a></nav>
    <div class="prose legal">${cuerpo}<p class="small muted">Última actualización: ${LEGAL_FECHA}.</p></div>`;
  const cm = app.querySelector('#copy-mail');
  if (cm) cm.addEventListener('click', async ev => {
    const out = app.querySelector('#mail');
    try { await navigator.clipboard.writeText(out.textContent); ev.target.textContent = 'Copiado'; }
    catch(e){ const r = document.createRange(); r.selectNodeContents(out); const s = getSelection(); s.removeAllRanges(); s.addRange(r); ev.target.textContent = 'Seleccionado: pulsa Ctrl+C'; }
  });
  const bl = app.querySelector('#borrar-local');
  if (bl) bl.addEventListener('click', () => {
    let n = 0;
    try { Object.keys(localStorage).filter(k => k.startsWith('pacto.')).forEach(k => { localStorage.removeItem(k); n++; }); } catch(e){}
    app.querySelector('#borrar-estado').textContent = n === 1 ? 'Hecho: se ha borrado el dato de pactómetro.es que había en este navegador.' : n ? `Hecho: se han borrado los ${n} datos de pactómetro.es que había en este navegador.` : 'Este navegador no tenía ningún dato de pactómetro.es guardado.';
    actualizarPromo('cookies');
    const est = app.querySelector('#ck-estado'); if (est) est.textContent = textoConsentimiento();
    abrirAvisoCookies(false);
  });
}

/* ================================================================ vista: fuentes y metodología */
async function viewFuentes(){
  setTitle('Fuentes y metodología');
  app.innerHTML = `<div class="page-head"><span class="eyebrow">Metodología</span><h1>Fuentes y metodología</h1></div>
  <div class="prose">
    <h2>De dónde salen los datos</h2>
    <ul>
      <li><b>Ayuntamientos (1979-2023), diputaciones provinciales (1987-2023), cabildos insulares (1987-2023) y Congreso (1977-2023):</b> ficheros oficiales de resultados del Ministerio del Interior (área de descargas de <a href="https://infoelectoral.interior.gob.es/" target="_blank" rel="noopener">infoelectoral.interior.gob.es</a>), leídos directamente con el formato oficial de registros. Los ficheros de 2023 son los publicados por el Ministerio; los de 1977 a 2019 proceden de la copia íntegra de esos mismos ficheros que mantiene el proyecto <a href="https://github.com/JaimeObregon/infoelectoral" target="_blank" rel="noopener">infoelectoral</a> de Jaime Gómez-Obregón.</li>
      <li><b>Congreso, 1989 y 1993:</b> el Ministerio no ofrece ficheros de totales para esas dos elecciones; los escaños se obtienen de la relación oficial de candidatos electos, decodificada por el proyecto <a href="https://github.com/PucelaBits/listas-electorales" target="_blank" rel="noopener">listas-electorales</a> (licencia CC BY 4.0). No hay votos para esos dos años.</li>
      <li><b>Senado:</b> senadores electos según la relación oficial de candidatos de cada elección.</li>
      <li><b>Alcaldes (mandatos 1979-2023):</b> relación de alcaldes por mandato del Ministerio de Política Territorial, con su lista, la toma de posesión y el cese. Se han corregido erratas de los ficheros (letras perdidas o mal codificadas, «/» por «ñ»), se ha puesto el nombre antes de los apellidos y, a los nombres de los mandatos antiguos, que vienen en mayúsculas y sin tildes, se les han puesto las tildes que esas palabras llevan casi siempre en su comunidad. «Lista más votada» compara la familia política de la lista del alcalde con la de la candidatura más votada en esas elecciones. Cuando el registro solo anota «Coalición electoral» u «Otros», se pone la lista con la que se presentó el alcalde, buscando su nombre en las candidaturas oficiales del Ministerio del Interior (decodificadas por el proyecto <a href="https://github.com/PucelaBits/listas-electorales" target="_blank" rel="noopener">PucelaBits/listas-electorales<span class="vh"> (se abre en una pestaña nueva)</span></a>); si no aparece, la única lista con concejales o la que tuvo mayoría absoluta, de la que sale el alcalde. Cuando una misma persona aparece escrita de varias formas en el mismo municipio («María del Carmen», «Mª Carmen», «Carmen»; «Xosé» y «José»; sin el segundo apellido), se usa una sola. Los municipios que ya no existen se muestran en la página del municipio del que hoy forman parte, hasta su extinción, según las «Variaciones de los municipios de España desde 1842» del Ministerio de Administraciones Públicas y los reales decretos publicados en el BOE.</li>
      <li><b>Investiduras y mociones de censura:</b> archivo oficial del <a href="https://www.congreso.es/es/cem/sesiones-de-investidura" target="_blank" rel="noopener">Congreso de los Diputados</a>.</li>
      <li><b>Parlamentos autonómicos:</b> las elecciones autonómicas no las publica el Ministerio del Interior sino cada comunidad. Los escaños de las 201 elecciones autonómicas celebradas entre 1980 y 2026 se han recopilado de fuentes públicas (Wikipedia) y se ha comprobado que cada elección suma exactamente el tamaño de su cámara. Ceuta y Melilla sí son datos oficiales, porque sus asambleas se eligen en las elecciones municipales. Se marcan como «Recopilado».</li>
      <li><b>Juntas Generales vascas y consells de Mallorca, Menorca y Eivissa (2023):</b> resultados recopilados de fuentes públicas. El Consell de Formentera es dato oficial (se elige en las municipales).</li>
      <li><b>Mapa electoral:</b> límites de municipios, provincias y comunidades del Equipamiento Geográfico de Referencia Nacional del <a href="https://www.ign.es/" target="_blank" rel="noopener">Instituto Geográfico Nacional</a> (© IGN, licencia CC BY 4.0), en la versión simplificada del proyecto <a href="https://github.com/martgnz/es-atlas" target="_blank" rel="noopener">es-atlas</a> de Martín González (licencia MIT), con Canarias desplazada junto a la península (proyección cónica conforme de d3-composite-projections). En cada lugar se colorea la candidatura con más escaños (y, si empatan, la más votada); el tono intenso indica que tiene más de la mitad. Las islas de Baleares y Canarias se dibujan uniendo sus municipios.</li>
      <li><b>Presidencias autonómicas:</b> la actual, actualizada el 5 de diciembre de 2026; en las elecciones anteriores, quién salió elegido tras cada una (el primer presidente de la legislatura), recopilado de fuentes públicas y, en Ceuta y Melilla, del registro de alcaldes del Ministerio de Política Territorial. Cada nombramiento se publica en el <a href="https://www.boe.es/buscar/boe.php" target="_blank" rel="noopener">BOE</a> como real decreto «por el que se nombra Presidente».</li>
      <li><b>Composición del Congreso al disolverse las Cortes (6-10-2026):</b> recopilada de fuentes públicas y prensa. No es un resultado electoral.</li>
      <li><b>Elecciones generales del 29-N (2026):</b> informe de resultados provisionales del Congreso y del Senado del Ministerio del Interior (30-11-2026, 99,99 % escrutado), por provincia, comunidad, municipio y distrito, sin el voto de los residentes en el extranjero (CERA), que se suma en el escrutinio general. En A Coruña, los escaños ya tienen en cuenta el voto CERA, contado el 4 de diciembre de 2026 en el escrutinio general (según la <a href="https://www.vozpopuli.com/espana/galicia/el-voto-cera-da-un-vuelco-al-29n-en-a-coruna-el-psoe-arrebata-al-bng-su-tercer-diputado-y-alcanza-117-escanos.html" target="_blank" rel="noopener">prensa</a>, a falta de la proclamación oficial de los electos). Senadores electos: los candidatos más votados de cada circunscripción en ese informe. Diputados electos: los primeros de cada lista proclamada (BOE), tantos como escaños obtuvo.</li>
    </ul>
    <h2>Cómo se calcula</h2>
    <ul>
      <li>Mayoría absoluta = la mitad del número legal de miembros, redondeada hacia abajo, más uno (176 en el Congreso).</li>
      <li>Investidura: mayoría absoluta en la primera votación; en la segunda basta con más votos a favor que en contra. Las abstenciones no cuentan como «no».</li>
      <li>Alcaldías: si ningún cabeza de lista obtiene la mayoría absoluta de los concejales, es alcalde el de la lista más votada (art. 196 LOREG).</li>
      <li>«Mayorías posibles» son las coaliciones mínimas ganadoras: suman mayoría absoluta y la pierden si sale cualquiera de sus miembros.</li>
      <li>Recuento de votos: los porcentajes de voto se calculan sobre los votos válidos (votos a candidaturas más votos en blanco), como en los resultados oficiales. En las diputaciones provinciales, el censo, los votantes, los votos en blanco y los nulos son la suma de los resultados municipales oficiales de los municipios de la provincia. «Resto de candidaturas sin escaño» son los votos a candidaturas que no figuran una a una en los datos.</li>
      <li>Comparar: las familias políticas agrupan a cada partido con sus federaciones, coaliciones y nombres anteriores para poder comparar instituciones distintas. «Congreso en una comunidad» suma los resultados del Congreso en las provincias de esa comunidad.</li>
      <li>Descargas en Excel: cada pactómetro y cada comparación se pueden descargar en una hoja de cálculo (.xlsx) generada en tu navegador con los mismos datos de la web. Si reutilizas los datos, cita pactómetro.es y la fuente oficial.</li>
      <li>Los colores identifican familias políticas (PSOE y sus federaciones, PP y la antigua AP, etc.) solo para leer los gráficos; el nombre oficial de cada candidatura se mantiene siempre.</li>
      <li>Los resultados reflejan lo que salió de las urnas. Cambios posteriores (tránsfugas, expulsiones, mociones de censura) no se recogen, salvo en la pestaña «Al disolverse las Cortes».</li>
    </ul>
    <h2>Información legal</h2>
    <p>Quién está detrás de la web y qué guarda tu navegador: <a href="#aviso-legal">aviso legal</a>, <a href="#privacidad">política de privacidad</a> y <a href="#cookies">política de cookies</a>. La web no usa cookies.</p>
    <p class="small muted">Datos actualizados a ${ACTUALIZADO}.</p>
  </div>`;
}
function notFound(){
  setTitle('Página no encontrada');
  app.innerHTML = `<div class="error"><h1 class="h3" style="font-size:24px">No encontramos esa página</h1><p class="muted">El enlace no corresponde a ninguna institución con datos. <a href="#inicio">Ir a la portada</a> o <a href="#ayuntamientos">buscar un municipio</a>.</p></div>`;
}

/* ================================================================ vista: portada */
// The portada teaches the idea by doing it (a live Congreso hemicycle: tap parties, watch them reach 176),
// takes people to any institution with one search box, and keeps the 29-N in view.
const INICIO_EJEMPLOS = [['#mun-28079', 'Ayuntamiento de Madrid'], ['#auto-cataluna', 'Parlament de Catalunya'], ['#dip-41', 'Diputación de Sevilla'], ['#cab-tenerife', 'Cabildo de Tenerife']];
const ICO_LUPA = '<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 13l5 5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ICO_OK = '<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const NUM_TXT = ['ninguna', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const miles = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');   // 8.174, también con cuatro cifras
const listaY = n => n.length < 2 ? (n[0] || '') : n.slice(0, -1).join(', ') + ' y ' + n[n.length - 1];

// Preguntas frecuentes (data/faq.json): las mismas que las de la página estática, que también las lleva como datos estructurados (FAQPage).
// Las respuestas son HTML de nuestro propio archivo (con enlaces internos).
function ponerFaq(clave, sec){
  if (!sec) return;
  load('faq.json').then(F => {
    const f = F && F[clave]; if (!f || !Array.isArray(f.preguntas) || !sec.isConnected) return;
    const portada = sec.classList.contains('h-sec');
    (sec.querySelector('.wrap') || sec).innerHTML = `<div class="${portada ? 'h-sec-head' : 'section-head'}"><h2 id="t-faq">${esc(f.titulo)}</h2></div>
      <div class="faq">${f.preguntas.map(([p, r]) => `<div class="faq-i"><h3>${esc(p)}</h3><p>${r}</p></div>`).join('')}</div>`;
    sec.setAttribute('aria-labelledby', 't-faq'); sec.hidden = false;
    enlazar(sec);
  }).catch(e => console.error(e));
}

// titular de la portada: va dentro del pactómetro, a la izquierda del hemiciclo
const CABEZA_INICIO = '<h1 id="h-titulo">¿Quién puede gobernar?</h1><p>Pactómetro del 29-N: el Congreso que salió de las urnas el 29 de noviembre. Marca qué vota cada partido en la investidura y comprueba si hay mayoría.</p>';
async function viewInicio(){
  document.title = 'Resultados elecciones generales 29N: escaños, pactos y mayorías · Pactómetro';
  app.className = 'home';
  app.innerHTML = `
  <section class="h-pacto" aria-labelledby="h-titulo"><div class="wrap">
    <div id="h-pacto-slot"><div class="pacto"><div class="pacto-main"><div class="cabeza">${CABEZA_INICIO}</div><p class="loading">Cargando el pactómetro…</p></div></div></div>
    <p class="small muted h-pacto-src" id="h-pacto-src"></p>
    <div class="h-pacto-links"><a class="btn lg solid" href="#29n">Diputados y senadores electos</a><a class="btn lg ghost" href="#directo">Votos y participación</a><a class="btn lg ghost" href="#congreso-simulador">Simulador: cambia los escaños</a></div>
  </div></section>
  <section class="h-hero h-busca" aria-labelledby="h-buscar"><div class="wrap">
    <div class="h-intro">
      <h2 class="h-title h-title-2" id="h-buscar">¿Quién puede gobernar en tu ayuntamiento?</h2>
      <p class="h-lede">Calculadora de pactos y mayorías: suma los escaños de los partidos y comprueba si llegan a la mayoría absoluta en los parlamentos autonómicos, las diputaciones, los cabildos y los más de 8.000 ayuntamientos de España, con los resultados oficiales desde 1977.</p>
      <form class="h-search" id="h-search" role="search" autocomplete="off" novalidate>
        <label for="h-q">Busca tu ayuntamiento, tu diputación o tu parlamento</label>
        <div class="h-sbox">
          <div class="h-sfield">
            <div class="h-sinput">${ICO_LUPA}<input id="h-q" type="text" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="h-list" aria-describedby="h-sres" placeholder="Por ejemplo: Getafe, Lugo o Canarias" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"></div>
            <button class="h-sgo" type="submit">Buscar</button>
          </div>
          <ul class="h-list" id="h-list" role="listbox" aria-label="Instituciones encontradas" hidden></ul>
        </div>
        <p class="vh" id="h-sres" aria-live="polite"></p>
      </form>
      <div class="h-try"><span>Prueba con</span>${INICIO_EJEMPLOS.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</div>
    </div>
  </div></section>
  <section class="h-band" aria-labelledby="h-gob"><div class="wrap">
    <div class="h-band-top">
      <div class="h-band-txt"><h2 id="h-gob">De las urnas al nuevo Gobierno</h2><p>Las nuevas Cortes se constituyen el 23 de diciembre. Después, el Rey consulta a los grupos y propone un candidato a la investidura.</p></div>
      <div class="h-band-acts"><a class="btn lg btn-l" href="/29n/#sec-calendario">Calendario completo</a></div>
    </div>
    <ol class="h-cal" id="h-cal" aria-label="Calendario hasta el nuevo Gobierno"></ol>
  </div></section>
  <section class="h-sec" aria-labelledby="h-niveles"><div class="wrap">
    <div class="h-sec-head"><h2 id="h-niveles">Del Congreso a tu ayuntamiento</h2><p>Cada institución tiene su propia mayoría absoluta: la mitad de sus miembros más uno. Elige dónde quieres calcularla.</p></div>
    <div class="h-levels">
      <div class="h-level">
        <div class="h-ltxt"><h3>Congreso de los Diputados</h3><p id="h-l1">350 diputados y una mayoría absoluta de 176, con todas las elecciones generales desde 1977.</p>
          <div class="h-acts"><a class="btn lg solid" href="#congreso">Abrir el Congreso</a><a class="btn lg ghost" href="#congreso-simulador">Simulador del 29-N</a></div></div>
        <figure class="h-fig"><figcaption>Escaños del partido ganador en cada elección general. La línea marca la mayoría absoluta.</figcaption><div id="h-wins"></div></figure>
      </div>
      <div class="h-level">
        <div class="h-ltxt"><h3>Parlamentos autonómicos</h3><p>Los 17 parlamentos autonómicos y las asambleas de Ceuta y Melilla, con todas sus elecciones desde 1980.</p>
          <div class="h-acts"><a class="btn lg ghost" href="#autonomias">Ver las autonomías</a></div></div>
        <figure class="h-fig"><figcaption>Reparto de escaños tras las últimas elecciones de cada comunidad. La marca vertical señala la mayoría absoluta.</figcaption><ul class="h-auto" id="h-auto"></ul></figure>
      </div>
      <div class="h-level">
        <div class="h-ltxt"><h3>Diputaciones, cabildos y consells</h3><p id="h-l3">Las diputaciones provinciales, los cabildos canarios, los consells de Baleares y las juntas generales del País Vasco.</p>
          <div class="h-acts"><a class="btn lg ghost" href="#locales">Ver todas</a></div></div>
        <form class="h-pick" id="h-pick"><label for="h-loc">Elige una institución provincial o insular</label><div class="h-pick-row"><select class="select" id="h-loc"><option value="">Cargando…</option></select><button class="btn lg solid" type="submit">Abrir</button></div></form>
      </div>
      <div class="h-level">
        <div class="h-ltxt"><h3>Ayuntamientos</h3><p id="h-l4">Todos los municipios de España, con las elecciones municipales desde 1979.</p>
          <div class="h-acts"><a class="btn lg ghost" href="#ayuntamientos">Buscar un municipio</a></div></div>
        <figure class="h-fig"><figcaption>Las ciudades más pobladas y la mayoría absoluta de su pleno.</figcaption><ul class="h-cities" id="h-cities"></ul></figure>
      </div>
    </div>
  </div></section>
  <section class="h-sec" aria-labelledby="h-prov"><div class="wrap">
    <div class="h-sec-head"><h2 id="h-prov">Tu provincia</h2><p>Cómo votó el 29-N, sus diputados y senadores y todos sus ayuntamientos. Púlsala en el mapa o elígela en la lista.</p></div>
    <div class="h-mapa">
      <figure class="h-mapa-fig"><div class="h-mapa-svg" id="h-mapa"></div><figcaption>Candidatura con más diputados en cada provincia en las elecciones generales del 29 de noviembre de 2026.</figcaption></figure>
      <div class="h-mapa-txt"><h3>Mapa electoral</h3><p>Quién ganó en cada provincia, comunidad, diputación y ayuntamiento, con todas las elecciones generales desde 1977 y las municipales desde 1979. Pulsa cualquier lugar para ver su resultado.</p><a class="btn lg solid" href="/mapa/">Abrir el mapa electoral</a></div>
    </div>
    <ul class="h-provs" id="h-provs">${Object.entries(ESC_2026).sort((a, b) => (PROV_NOMBRE[a[0]] || '').localeCompare(PROV_NOMBRE[b[0]] || '', 'es')).map(([k, n]) => `<li><a href="#prov-${k}"><span>${esc(PROV_NOMBRE[k] || k)}</span><b>${n}<span class="vh"> diputados</span></b></a></li>`).join('')}</ul>
  </div></section>
  <section class="h-sec h-more" aria-labelledby="h-mas"><div class="wrap">
    <h2 id="h-mas">Más formas de explorar</h2>
    <div class="h-tools">
      <div class="h-tool"><h3>Histórico electoral</h3><p>Las elecciones generales, las investiduras y el Senado desde 1977, las autonómicas desde 1980 y los concejales de toda España desde 1979.</p><a href="#historico">Ver el histórico</a></div>
      <div class="h-tool"><h3>Comparar</h3><p>Pon frente a frente hasta cuatro instituciones o elecciones: tu ayuntamiento en 2019 y en 2023, el Congreso y tu comunidad, dos diputaciones…</p><a href="#comparar">Comparar instituciones</a></div>
      <div class="h-tool"><h3>Calculadora D'Hondt</h3><p>Escribe los votos de cada candidatura y los escaños en juego y mira cómo se reparten con la ley D'Hondt, con la barrera del Congreso o la de las municipales.</p><a href="#dhondt">Abrir la calculadora D'Hondt</a></div>
      <div class="h-tool"><h3>Descargas en Excel</h3><p>Cada pactómetro y cada comparación se descargan en una hoja de cálculo con los votos, los escaños, las mayorías posibles y el histórico.</p></div>
      <div class="h-tool"><h3>De dónde salen los datos</h3><p>Resultados oficiales del Ministerio del Interior y del Congreso. Las autonómicas, que el Ministerio no publica, se han recopilado de fuentes públicas y llevan la marca «Recopilado».</p><a href="#fuentes">Fuentes y metodología</a></div>
    </div>
  </div></section>
  <section class="h-sec" id="h-faq" hidden><div class="wrap"></div></section>`;
  ponerFaq('inicio', app.querySelector('#h-faq'));
  Buscador(app.querySelector('#h-search'));
  iniciarCuenta();
  mapaInicio(app.querySelector('#h-mapa'));
  const aviso = (el, txt) => e => { console.error(e); if (el) el.innerHTML = `<p class="small muted">${txt} Recarga la página para intentarlo de nuevo.</p>`; };
  // lo primero de la portada: el pactómetro del Congreso salido del 29-N (el mismo de /congreso/)
  load('generales.json').then(G => {
    const slot = app.querySelector('#h-pacto-slot'); if (!slot || !slot.isConnected) return;
    const data = G.congreso[ULT_GEN], partidos = data.r.map(rowToParty), keys = Object.keys(G.congreso).sort();
    slot.innerHTML = '';
    slot.appendChild(Pactometro({total: 350, partidos, regla: 'congreso', preset: presetByFam(partidos, PRESET_29N), cabeza: CABEZA_INICIO,
      presetNota: PRESET_29N_NOTA,
      editable: false, votosValidos: data.votantes - data.nulos, recuento: recuentoDe(data), compartir: {path: '/congreso/', ruta: 'congreso'},
      exportar: {institucion: 'Congreso de los Diputados', eleccion: 'Elecciones del 29 de noviembre de 2026', fecha: data.fecha, fuente: 'oficial', archivo: 'congreso-' + ULT_GEN, provincias: data.provincias,
        historico: keys.slice().reverse().map(k => ({eleccion: 'Generales ' + LEYENDA_ELECCION(k), fecha: G.congreso[k].fecha, total: 350, r: G.congreso[k].r, rc: recuentoDe(G.congreso[k])}))}}));
    if (data.nota) app.querySelector('#h-pacto-src').textContent = data.nota;
    ganadoresCongreso(G, app.querySelector('#h-wins'), app.querySelector('#h-l1'));
  }).catch(aviso(app.querySelector('#h-pacto-slot'), 'No se pudo cargar el pactómetro.'));
  calendarioInicio(app.querySelector('#h-cal'));
  load('autonomicas.json').then(A => autonomiasInicio(A, app.querySelector('#h-auto'))).catch(aviso(app.querySelector('#h-auto'), 'No se pudieron cargar los parlamentos.'));
  load('locales.json').then(L => localesInicio(L, app.querySelector('#h-pick'), app.querySelector('#h-l3'))).catch(aviso(app.querySelector('#h-pick'), 'No se pudo cargar la lista.'));
  Promise.all([load('municipios.json'), load('resumen.json')]).then(([M, R]) => ciudadesInicio(M, R, app.querySelector('#h-cities'), app.querySelector('#h-l4'))).catch(aviso(app.querySelector('#h-cities'), 'No se pudieron cargar los municipios.'));
}

function ganadoresCongreso(G, box, txt){
  const ks = Object.keys(G.congreso).sort((a, b) => G.congreso[a].fecha.localeCompare(G.congreso[b].fecha));
  const MAX = 210, H = 160, BASE = 20, abs = [];
  const items = ks.map(k => {
    const e = G.congreso[k], total = e.escanos || 350, w = e.r.slice().sort((a, b) => b[5] - a[5])[0];  // one <li> per election
    const m = w[5] >= Math.floor(total / 2) + 1; if (m) abs.push(k.slice(0, 4));
    const nombre = `${LEYENDA_ELECCION(k)}: ${niceSig(w[0])}, ${w[5]} escaños`;
    return `<li><a href="#congreso-${k}" aria-label="${esc(nombre + (m ? ', mayoría absoluta' : ''))}" title="${esc(nombre)}" style="--h:${(Math.min(w[5], MAX) / MAX * H).toFixed(1)}px;--c:${w[2]}"><span class="b"></span><span class="y" aria-hidden="true">${k.slice(2, 4)}</span></a></li>`;
  });
  const mitad = Math.ceil(items.length / 2), linea = `<span class="h-maj" style="--y:${(BASE + 176 / MAX * H).toFixed(1)}px" aria-hidden="true"><b>176</b></span>`;
  box.innerHTML = `<div class="h-wins2">${[items.slice(0, mitad), items.slice(mitad)].map((parte, i) => `<div class="h-wins-c"><ul class="h-wins" aria-label="Partido ganador en las elecciones generales de ${i ? ks[mitad].slice(0, 4) : ks[0].slice(0, 4)} a ${i ? ks[ks.length - 1].slice(0, 4) : ks[mitad - 1].slice(0, 4)}">${parte.join('')}</ul>${linea}</div>`).join('')}</div>`;
  txt.textContent = `350 diputados y una mayoría absoluta de 176. De las ${ks.length} elecciones generales desde 1977, solo ${NUM_TXT[abs.length] || abs.length} dieron la mayoría absoluta a un partido: ${listaY(abs)}.`;
}

function autonomiasInicio(A, ul){
  const ids = Object.keys(A).sort((a, b) => A[a].n.localeCompare(A[b].n, 'es'));
  ul.innerHTML = ids.map(id => {
    const a = A[id], e = a.elecciones[a.elecciones.length - 1], maj = Math.floor(e.escanos / 2) + 1;
    const rows = e.r.filter(r => r[5] > 0).sort((x, y) => y[5] - x[5]), w = rows[0];
    const nombre = `${a.n}. ${a.camara}, elecciones del ${fecha(e.fecha)}: ${w ? `${niceSig(w[0])} tiene ${w[5]} de ${e.escanos} escaños` : ''}; la mayoría absoluta es ${maj}`;
    return `<li><a href="#auto-${id}" aria-label="${esc(nombre)}"><span>${esc(a.n)}</span>${miniBar(rows, e.escanos, true)}</a></li>`;
  }).join('');
}

function localesInicio(L, form, txt){
  const grupos = [['dip', 'Diputaciones provinciales'], ['cab', 'Cabildos insulares'], ['con', 'Consells insulars'], ['jjgg', 'Juntas Generales']];
  const sel = form.querySelector('select');
  sel.innerHTML = '<option value="">Elige de la lista</option>' + grupos.map(([t, g]) => `<optgroup label="${g}">${Object.values(L[TIPOS[t].k]).sort((a, b) => a.n.localeCompare(b.n, 'es')).map(x => `<option value="${t}-${x.id}">${esc(nombreLocal(t, x))}</option>`).join('')}</optgroup>`).join('');
  form.addEventListener('submit', ev => { ev.preventDefault(); if (sel.value) irA(sel.value); else sel.focus(); });
  const n = t => Object.keys(L[TIPOS[t].k]).length;
  txt.textContent = `Las ${n('dip')} diputaciones provinciales, los ${n('cab')} cabildos canarios, los ${n('con')} consells de Baleares y las ${n('jjgg')} juntas generales del País Vasco.`;
}

function ciudadesInicio(M, R, ul, txt){
  const top = M.municipios.filter(r => r[5]).sort((a, b) => (b[4] || 0) - (a[4] || 0)).slice(0, 12);
  ul.innerHTML = top.map(r => { const mj = Math.floor(r[5] / 2) + 1; return `<li><a href="#mun-${r[0]}" aria-label="${esc(`${r[1]}: ${r[5]} concejales, mayoría absoluta ${mj}`)}">${esc(r[1])}<small aria-hidden="true">${mj} de ${r[5]}</small></a></li>`; }).join('');
  const m23 = R && R.municipales && R.municipales['2023'];
  txt.textContent = `Los ${miles(M.municipios.length)} municipios con resultados y todas sus elecciones municipales desde 1979.${m23 ? ` En 2023 se eligieron ${miles(m23.concejales)} concejales.` : ''}`;
}

function calendarioInicio(ol){
  if (!ol) return;
  const CORTO = {'Elecciones': 'Elecciones generales', 'Escrutinio general': 'Escrutinio general y proclamación de los electos',
    'Constitución de las Cortes': 'Se constituyen el Congreso y el Senado', 'Consultas del Rey': 'Consultas del Rey con los grupos',
    'Debate de investidura': 'Investidura: 176 síes o, 48 horas después, más síes que noes', 'Nuevo Gobierno': 'Nombramiento del presidente y del Gobierno'};
  const items = CAL_GOBIERNO.filter(c => CORTO[c[2]]).map(([ini, fin, t]) => ({ini, fin, t: CORTO[t]}));
  const dia = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const ahora = ahoraReal().getTime();
  const siguiente = items.findIndex(it => !it.ini || ahora < dia(it.ini).getTime());
  ol.innerHTML = items.map((it, i) => {
    const sig = items[i + 1];
    let estado = i === siguiente ? 'next' : '', f = 0, hoy = false, cuando = 'Sin fecha todavía';
    if (it.ini){
      const ini = dia(it.ini).getTime(), fin = dia(it.fin || it.ini).getTime() + 864e5;
      const nxt = sig && sig.ini ? dia(sig.ini).getTime() : null;
      estado = ahora >= fin ? 'past' : ahora >= ini ? 'past now' : estado;
      f = nxt === null ? 0 : ahora >= nxt ? 100 : ahora <= ini ? 0 : 100 * (ahora - ini) / (nxt - ini);
      hoy = nxt !== null && ahora > ini && ahora < nxt;
      const [, m1, d1] = it.ini.split('-').map(Number);
      cuando = it.fin ? `${d1} al ${+it.fin.slice(8)} de ${MESES[+it.fin.slice(5, 7) - 1]}` : `${d1} de ${MESES[m1 - 1]}`;
    }
    const extra = estado.includes('now') ? ' (hoy)' : estado === 'next' ? ' (lo próximo)' : estado === 'past' ? ' (ya pasó)' : '';
    return `<li class="${estado}" style="--f:${f.toFixed(1)}%">${hoy ? '<span class="hoy" aria-hidden="true">Hoy</span>' : ''}${it.ini ? `<time datetime="${it.ini}">${cuando}</time>` : `<span class="t">${cuando}</span>`}<span class="d">${esc(it.t)}<span class="vh">${extra}</span></span></li>`;
  }).join('');
}

// Buscador universal: Congreso, parlamentos, diputaciones, cabildos, consells, juntas y los 8.000 ayuntamientos.
let INDICE = null;
function indiceBusqueda(){
  if (INDICE) return INDICE;
  INDICE = Promise.all([load('municipios.json'), load('autonomicas.json'), load('locales.json')]).then(([M, A, L]) => {
    const limpio = s => norm(s).replace(/[^a-z0-9]+/g, ' ').trim();
    const out = [];
    const add = (o, extra) => { o.k = ' ' + limpio(o.label + ' ' + (extra || '')) + ' '; o.nk = limpio(o.label); o.nk2 = o.nk.replace(/^(a|o|as|os|la|las|el|los|les|els|l|lo|sa|ses|es) /, ''); out.push(o); };
    add({label: 'Congreso de los Diputados', sub: 'Cortes Generales, elecciones generales', href: '#congreso', tipo: 0, total: 350}, 'españa generales cortes');
    for (const [id, a] of Object.entries(A)){
      const e = a.elecciones[a.elecciones.length - 1];
      add({label: a.camara, sub: (id === 'ceuta' || id === 'melilla' ? 'Ciudad autónoma de ' : 'Parlamento autonómico, ') + a.n, href: '#auto-' + id, tipo: 1, total: e.escanos}, a.n + ' comunidad autonomia autonomicas');
    }
    const SUB = {dip: 'Diputación provincial', cab: 'Cabildo insular', con: 'Consell insular', jjgg: 'Juntas Generales'};
    for (const t of Object.keys(TIPOS)) for (const x of Object.values(L[TIPOS[t].k])){
      const ys = Object.keys(x.e).sort();
      add({label: nombreLocal(t, x), sub: SUB[t] + (t === 'dip' ? ', provincia de ' + x.n : ''), href: `#${t}-${x.id}`, tipo: 2, total: x.e[ys[ys.length - 1]].escanos}, x.n + (t === 'dip' ? ' provincia diputacion' : ' isla'));
    }
    for (const r of M.municipios) add({label: r[1], sub: 'Ayuntamiento, ' + M.provincias[r[2]], href: '#mun-' + r[0], tipo: 3, total: r[5], c: r[6], pob: r[4] || 0});
    return out;
  }).catch(e => { INDICE = null; throw e; });
  return INDICE;
}
function buscarInstituciones(idx, q){
  const nq = norm(q).replace(/[^a-z0-9]+/g, ' ').trim(); if (!nq) return [];
  const toks = nq.split(' '), out = [];
  for (const o of idx){
    let sc = 0, ok = true;
    for (const t of toks){
      if (o.k.includes(' ' + t)) sc += 2;
      else if (t.length > 2 && o.k.includes(t)) sc += .5;
      else { ok = false; break; }
    }
    if (!ok) continue;
    // how well the name itself matches, then how important the institution is (population for ayuntamientos)
    const nk = ' ' + o.nk + ' ', nk2 = ' ' + o.nk2 + ' ';     // nk2: without a leading article (A Coruña, Las Rozas, Sa Pobla)
    sc += o.nk === nq || o.nk2 === nq ? 10 : nk.startsWith(' ' + nq + ' ') || nk2.startsWith(' ' + nq + ' ') ? 6 : o.nk.startsWith(nq) || o.nk2.startsWith(nq) ? 5 : nk.includes(' ' + nq + ' ') ? 5 : nk.includes(' ' + nq) ? 3 : 1;
    sc += o.tipo === 3 ? .5 * Math.log10(o.pob + 10) : [3.2, 3, 2.6][o.tipo] + (o.k.includes(' ' + nq + ' ') ? 2 : 0);
    out.push([sc, o]);
  }
  out.sort((a, b) => b[0] - a[0] || a[1].label.localeCompare(b[1].label, 'es'));
  return out.slice(0, 8).map(x => x[1]);
}
function Buscador(form){
  const $q = form.querySelector('input'), $l = form.querySelector('[role="listbox"]'), $res = form.querySelector('[aria-live]');
  let idx = null, items = [], act = -1, tAviso = 0;
  const cargar = () => idx ? Promise.resolve(idx) : indiceBusqueda().then(x => (idx = x));
  const mayoria = o => o.c === 'C' ? 'concejo abierto' : o.total ? `mayoría absoluta: ${Math.floor(o.total / 2) + 1} de ${o.total}` : '';
  function abrir(){ $l.hidden = false; $q.setAttribute('aria-expanded', 'true'); }
  function cerrar(){ $l.hidden = true; $q.setAttribute('aria-expanded', 'false'); $q.removeAttribute('aria-activedescendant'); act = -1; }
  function marcar(){
    $l.querySelectorAll('.h-opt').forEach((li, i) => li.setAttribute('aria-selected', i === act));
    const li = act >= 0 && $l.querySelector('#h-op-' + act);
    if (li){ $q.setAttribute('aria-activedescendant', li.id); li.scrollIntoView({block: 'nearest'}); } else $q.removeAttribute('aria-activedescendant');
  }
  const mensaje = t => `<li class="h-msg" role="option" aria-disabled="true" aria-selected="false">${t}</li>`;
  async function actualizar(){
    const q = $q.value.trim();
    if (!q){ cerrar(); $res.textContent = ''; return; }
    if (!idx){
      $l.innerHTML = mensaje('Cargando las instituciones…'); abrir();
      try { await cargar(); } catch(e){ $l.innerHTML = mensaje('No se pudo cargar el buscador. Recarga la página.'); return; }
      if ($q.value.trim() !== q) return;
    }
    items = buscarInstituciones(idx, q); act = -1;
    $l.innerHTML = items.length ? items.map((o, i) => `<li role="option" id="h-op-${i}" class="h-opt" aria-selected="false" data-i="${i}" aria-label="${esc(`${o.label}. ${o.sub}. ${mayoria(o)}`)}"><span class="t"><b>${esc(o.label)}</b><small>${esc(o.sub)}</small></span>${o.c === 'C' ? '<span class="mj">Concejo<br>abierto</span>' : o.total ? `<span class="mj"><strong>${Math.floor(o.total / 2) + 1}</strong>de ${o.total}</span>` : ''}</li>`).join('')
      : mensaje(`No encontramos «${esc(q)}». Prueba con otro nombre o sin tildes.`);
    abrir(); marcar();
    clearTimeout(tAviso);
    tAviso = setTimeout(() => { $res.textContent = items.length ? `${items.length} ${items.length === 1 ? 'resultado' : 'resultados'}. Usa las flechas para elegir y Intro para abrir.` : 'Ningún resultado.'; }, 500);
  }
  function ir(o){ cerrar(); irA(o.href); }
  $q.addEventListener('input', actualizar);
  $q.addEventListener('focus', () => { cargar().catch(() => {}); if ($q.value.trim()) actualizar(); });
  $q.addEventListener('keydown', ev => {
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp'){
      ev.preventDefault();
      if ($l.hidden){ actualizar(); return; }
      if (!items.length) return;
      act = ev.key === 'ArrowDown' ? (act + 1) % items.length : (act <= 0 ? items.length - 1 : act - 1);
      marcar();
    } else if (ev.key === 'Escape'){
      if (!$l.hidden){ ev.preventDefault(); cerrar(); } else if ($q.value){ ev.preventDefault(); $q.value = ''; $res.textContent = ''; }
    } else if (ev.key === 'Tab') cerrar();
  });
  $l.addEventListener('mousedown', ev => ev.preventDefault());
  $l.addEventListener('click', ev => { const li = ev.target.closest('.h-opt'); if (li) ir(items[+li.dataset.i]); });
  form.addEventListener('focusout', ev => { if (!form.contains(ev.relatedTarget)) cerrar(); });
  form.addEventListener('submit', async ev => {
    ev.preventDefault();
    if (act >= 0 && items[act]) return ir(items[act]);
    const q = $q.value.trim();
    if (!q){ $q.focus(); return; }
    try { await cargar(); } catch(e){ irA('ayuntamientos?q=' + encodeURIComponent(q)); return; }
    items = buscarInstituciones(idx, q);
    if (items.length) ir(items[0]); else irA('ayuntamientos?q=' + encodeURIComponent(q));
  });
  setTimeout(() => { if (form.isConnected) cargar().catch(() => {}); }, 1500);
}

/* ================================================================ vistas con contenido estático (provincias, programas, directo) */
// The static page already carries the full text (scripts/paginas.py); the app only adds what changes or needs data.
async function viewProvincia(p){}
async function viewProgramas(){}
// Noche electoral: escrutinio provisional que se actualiza solo. Datos: la pestaña «Directo» de la hoja de Google
// (Apps Script, ?directo=1) o, si no, /data/directo.json. Formato: {actualizado, escrutado, participacion, fuente,
// partidos: [{sig, nom?, esc, votos?, color?}]}.
const DIRECTO_DESDE = Date.parse('2026-11-29T19:00:00Z');   // 20:00 en la península: cierran los colegios
let relojDirecto = null;
const votosDirecto = new Map();                              // lo que marca quien mira, por candidatura, entre actualizaciones
function pararDirecto(){ if (relojDirecto){ clearTimeout(relojDirecto); relojDirecto = null; } }
const directoValido = D => D && Array.isArray(D.partidos) && D.partidos.some(p => +p.esc > 0);
const fmtEscr = v => (v >= 99.9 && v < 100) ? v.toFixed(2).replace('.', ',') + ' %' : fmtPct(v);   // 99,99 % no se redondea a 100
async function datosDirecto(){
  const src = CFG.directoURL || (CFG.encuestaURL ? CFG.encuestaURL + (CFG.encuestaURL.includes('?') ? '&' : '?') + 'directo=1' : '');
  const J0 = await fetch('/data/directo.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null);
  if (directoValido(J0) && J0.oficial) return J0;   // resultado oficial del Ministerio: ya no se lee la hoja de la noche electoral
  let D = null;
  if (src) D = await fetch(src, {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null);
  if (!directoValido(D)) D = await fetch('/data/directo.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null);
  if (directoValido(D) && !D.historial){ const J = await fetch('/data/directo.json', {cache: 'no-store'}).then(r => r.ok ? r.json() : null).catch(() => null); if (J && Array.isArray(J.historial)) D.historial = J.historial; }
  return directoValido(D) ? D : null;
}
// Página de resultados con el informe oficial (data/29n.json): votos y cambio de escaños, participación, escaños más ajustados, comunidades y Senado.
// Es lo mismo que la página estática (scripts/paginas.py, analisis_29n).
function analisis29N(A, G){
  const E = A.espana, f23 = {};
  G.congreso['2023'].r.forEach(r => { f23[r[3]] = (f23[r[3]] || 0) + r[5]; });
  const dif = n => n > 0 ? '+' + n : n < 0 ? '−' + (-n) : '=';
  const pc = v => fmtPct(v);
  const sec = (id, h, intro, body) => `<section class="section" id="${id}" aria-labelledby="${id}-t"><div class="section-head"><h2 id="${id}-t">${h}</h2>${intro ? `<p>${intro}</p>` : ''}</div>${body}</section>`;
  const filas = E.r.filter(r => r[4] || r[5] >= 0.3).map(([sg, c, f, v, e, p]) => `<tr><td><span class="sw" style="background:${c}"></span>${tlogo(E.r.map(x => ({sig: x[0], fam: x[2]})), {sig: sg, fam: f})}<b>${esc(niceSig(sg))}</b></td><td class="n">${miles(v)}</td><td class="n">${pc(p)}</td><td class="n"><b>${e}</b></td><td class="n">${!e && !f23[f] ? '—' : dif(e - (f23[f] || 0))}</td></tr>`).join('');
  const votos = `<div class="tablewrap"><table class="data"><caption class="vh">Votos y escaños en el Congreso el 29-N</caption><thead><tr><th>Candidatura</th><th class="n">Votos</th><th class="n">%</th><th class="n">Escaños</th><th class="n">Cambio desde 2023</th></tr></thead><tbody>${filas}</tbody></table></div>
    <p class="small muted">El cambio compara con la misma familia política en 2023: Frente Amplio con Sumar (que en 2023 incluía a Compromís, Podemos y otros), UPN-PP con UPN. Porcentajes sobre los votos válidos, incluidos los votos en blanco.</p>${A.nota_cera ? `<p class="small muted">${esc(A.nota_cera)}</p>` : ''}`;
  const part = `<p>Votaron <b>${miles(E.votantes)}</b> de los ${miles(E.censo)} electores residentes en España: una participación del <b>${pc(E.part)}</b>, ${fmtPct(E.part - E.part23).replace(' %', '')} puntos más que el 23-J de 2023 (${pc(E.part23)}). Hubo ${miles(E.blancos)} votos en blanco (${pc(100 * E.blancos / E.validos)}) y ${miles(E.nulos)} nulos (${pc(100 * E.nulos / E.votantes)}).</p>
    <p class="small muted">El 23-J incluye el voto de los residentes en el extranjero (CERA); el resultado provisional del 29-N todavía no.</p>`;
  const aj = Object.entries(A.provincias).filter(([, v]) => v.ultimo && v.escanos > 1).sort((a, b) => a[1].ultimo[2] - b[1].ultimo[2]).slice(0, 12);
  const ajus = `<ol class="enlaces">${aj.map(([c, v]) => `<li><a href="#prov-${c}">${esc(v.n)}</a>: ${v.cera
    ? `el voto CERA, contado el ${fecha(v.cera.fecha).replace(/ de \d{4}$/, '')}, dio el último escaño a <b>${esc(niceSig(v.cera.ahora))}</b>; en el escrutinio provisional era de ${esc(niceSig(v.cera.antes))}${v.cera.margen ? `, por <b>${miles(v.cera.margen)} votos</b>` : ''}.`
    : `el último escaño fue para <b>${esc(niceSig(v.ultimo[0]))}</b>; a ${esc(niceSig(v.ultimo[1]))} le faltaron <b>${miles(v.ultimo[2])} votos</b>.`}</li>`).join('')}</ol>`;
  const cc = `<div class="tablewrap"><table class="data"><caption class="vh">Diputados por comunidad autónoma el 29-N</caption><thead><tr><th>Comunidad</th><th class="n">Diputados</th><th>Reparto</th><th class="n">Participación</th></tr></thead><tbody>${A.ccaa.map(c => `<tr><td><b>${esc(c.n)}</b></td><td class="n">${c.escanos}</td><td>${esc(c.r.filter(r => r[3]).sort((a, b) => b[3] - a[3] || b[2] - a[2]).map(r => niceSig(r[0]) + ' ' + r[3]).join(', '))}</td><td class="n">${c.part ? pc(c.part) : '—'}</td></tr>`).join('')}</tbody></table></div>`;
  const S = A.senado;
  const sen = `<ul class="enlaces">${S.r.map(r => `<li><span class="sw" style="background:${r[2]}"></span><b>${esc(r[0])}</b>: ${r[5]} ${r[5] === 1 ? 'senador' : 'senadores'}${r[1] && (r[0] === 'SDP' || r[0] === 'ERC-EH Bildu') ? ' (' + esc(r[1]) + ')' : ''}</li>`).join('')}</ul>`;
  return sec('sec-votos', 'Votos y escaños', 'Resultado de cada candidatura en el Congreso y cambio de escaños respecto a las elecciones de 2023.', votos)
    + sec('sec-participacion', 'Participación', '', part)
    + sec('sec-ajustados', 'Los escaños más ajustados', 'Provincias donde el último diputado se decidió por menos votos: los que le faltaron a la candidatura siguiente para quitárselo.', ajus)
    + sec('sec-ccaa', 'Por comunidades autónomas', '', cc)
    + sec('sec-senado-29n', 'Senado', `${S.electos} senadores elegidos en las urnas (${fmtEscr(S.totalizado)} escrutado). Los senadores de cada provincia están en su página.`, sen);
}
// Gráfico de la evolución del escrutinio: escaños de cada candidatura según avanza el % escrutado. SVG sin bibliotecas.
function graficoEvolucion(H, colores){
  if (!Array.isArray(H) || H.length < 2) return '';
  const ult = H[H.length - 1], sigs = Object.keys(ult.esc).filter(k => ult.esc[k] > 0).sort((a, b) => ult.esc[b] - ult.esc[a]).slice(0, 6);
  const W = 720, Hh = 340, ml = 44, mr = 118, mt = 16, mb = 44, xmax = Math.max(50, Math.ceil(ult.e / 10) * 10), ymax = Math.ceil(Math.max(...H.map(h => Math.max(...sigs.map(k => h.esc[k] || 0)))) / 20) * 20;
  const X = e => ml + e / xmax * (W - ml - mr), Y = v => mt + (1 - v / ymax) * (Hh - mt - mb);
  let g = '';
  for (let v = 0; v <= ymax; v += 20) g += `<line x1="${ml}" x2="${W - mr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--rule)"/><text x="${ml - 8}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  for (let e = 0; e <= xmax; e += 10) g += `<text x="${X(e)}" y="${Hh - mb + 18}" text-anchor="middle">${e} %</text>`;
  g += `<text x="${(ml + W - mr) / 2}" y="${Hh - 6}" text-anchor="middle">% escrutado</text>`;
  const fin = sigs.map(k => ({k, y: Y(ult.esc[k])})).sort((a, b) => a.y - b.y); for (let i = 1; i < fin.length; i++) if (fin[i].y - fin[i - 1].y < 15) fin[i].y = fin[i - 1].y + 15;
  sigs.forEach(k => { const c = colores[k] || '#8a8f98';
    g += `<polyline fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round" points="${H.map(h => X(h.e).toFixed(1) + ',' + Y(h.esc[k] || 0).toFixed(1)).join(' ')}"/>` + H.map(h => `<circle cx="${X(h.e).toFixed(1)}" cy="${Y(h.esc[k] || 0).toFixed(1)}" r="3" fill="${c}"/>`).join('');
    const f = fin.find(x => x.k === k); g += `<text x="${W - mr + 8}" y="${f.y + 4}" style="fill:${c}" class="evol-et">${esc(k)} ${ult.esc[k]}</text>`; });
  const filas = H.map(h => `<tr><th scope="row">${esc(h.h)}</th><td class="n">${fmtPct(h.e)}</td>${sigs.map(k => `<td class="n">${h.esc[k] || 0}</td>`).join('')}</tr>`).join('');
  return `<h2 class="h3">Evolución del escrutinio</h2><p class="small muted">Escaños por candidatura en los cortes de la noche electoral, según laSexta, que sumaba los escaños de UPN-PP al PP y los de Compromís a Frente Amplio. El resultado oficial es el de arriba.</p>
    <svg class="evol" viewBox="0 0 ${W} ${Hh}" role="img" aria-label="Evolución de los escaños: ${esc(sigs.map(k => k + ' ' + ult.esc[k]).join(', '))}, con el ${fmtPct(ult.e)} escrutado." width="100%">${g}</svg>
    <details class="more"><summary>Ver los datos en tabla</summary><div class="tablewrap"><table class="data"><caption class="vh">Escaños por candidatura en cada actualización</caption><thead><tr><th scope="col">Hora</th><th scope="col" class="n">Escrutado</th>${sigs.map(k => `<th scope="col" class="n">${esc(k)}</th>`).join('')}</tr></thead><tbody>${filas}</tbody></table></div></details>`;
}
async function viewDirecto(){
  pararDirecto();
  if (ahoraReal().getTime() < DIRECTO_DESDE){
    app.insertAdjacentHTML('beforeend', `<div class="notice directo-aviso"><span class="date">29-N</span><p>Los resultados empezarán a aparecer aquí cuando cierren los colegios, a las 20:00 (hora peninsular) del domingo 29 de noviembre. Mientras tanto, puedes <a href="/congreso/simulador/">simular el resultado</a> o consultar el <a href="/29n/">calendario y cómo se reparten los escaños</a>.</p></div>`);
    return;
  }
  const G = await load('generales.json').catch(() => null);
  const color = {}, fam = {};
  const pon = (sig, c, f) => { const k = norm(niceSig(sig)); if (!color[k]){ color[k] = c; fam[k] = f; } };
  if (G) G.congreso['2023'].r.concat(G.disolucion.r).forEach(r => pon(r[0], r[2], r[3]));
  pon('Frente Amplio', '#e5007e', 'sumar'); pon('SALF', '#5b4b8a', 'local'); pon('UPN-PP', '#11246b', 'upn');
  let ultimo = null, escAnunciado = null;
  const dibujar = D => {
    const partidos = D.partidos.filter(p => +p.esc > 0 || +p.votos > 0).map((p, i) => { const k = norm(niceSig(p.sig));
      return {id: 'd' + i, sig: String(p.sig), nom: String(p.nom || ''), color: /^#[0-9a-f]{6}$/i.test(p.color || '') ? p.color : (color[k] || '#8a8f98'), fam: fam[k] || 'local', votos: +p.votos || null, esc: Math.max(0, +p.esc || 0)}; })
      .sort((a, b) => b.esc - a.esc || (b.votos || 0) - (a.votos || 0));
    const elegido = votosDirecto.size > 0, preset = elegido ? {} : presetByFam(partidos, PRESET_29N);
    if (elegido) partidos.forEach(p => { const v = votosDirecto.get(norm(niceSig(p.sig))); if (v) preset[p.id] = v; });
    const esc_ = +D.escrutado || 0, hora = D.actualizado ? new Date(D.actualizado).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'}) : '';
    const asignados = partidos.reduce((a, p) => a + p.esc, 0);
    app.innerHTML = `<div class="page-head"><span class="eyebrow">Elecciones generales del 29 de noviembre de 2026: resultados provisionales${D.oficial ? ' del Ministerio del Interior' : ''}</span><h1>${D.oficial ? 'Resultados de las elecciones generales del 29-N' : 'Resultados del 29-N en directo'}</h1>
      <div class="directo-cifras"><div><b>${fmtEscr(esc_)}</b><span>escrutado</span></div>${D.participacion ? `<div><b>${fmtPct(+D.participacion)}</b><span>participación</span></div>` : ''}<div><b>${asignados}</b><span>de 350 escaños asignados</span></div>${hora ? `<div><b>${hora}</b><span>última actualización</span></div>` : ''}</div>
      <p class="vh" id="directo-estado" aria-live="polite"></p></div>
      <div class="sheet pad" id="pacto-slot"></div>
      ${D.oficial ? '<div id="res-analisis"></div>' : ''}
      ${D.oficial ? '' : '<div class="sheet pad" id="evol-slot"></div>'}
      <p class="small muted">Fuente: ${esc(D.fuente || 'Ministerio del Interior, escrutinio provisional')}. Los resultados provisionales pueden cambiar con el escrutinio general de las juntas electorales, que empezó el 4 de diciembre${D.oficial ? ' y suma el voto de los residentes en el extranjero (CERA)' : '. La página se actualiza sola cada minuto'}.</p>`;
    app.querySelector('#pacto-slot').appendChild(Pactometro({total: 350, partidos, regla: 'congreso', preset, votosValidos: partidos.reduce((a, p) => a + (p.votos || 0), 0),
      alCambiar: m => { votosDirecto.clear(); m.forEach((v, k) => votosDirecto.set(k, v)); },
      exportar: {institucion: 'Congreso de los Diputados', eleccion: 'Elecciones generales del 29 de noviembre de 2026, escrutinio provisional al ' + fmtEscr(esc_), fecha: '2026-11-29', fuente: 'oficial', archivo: 'congreso-29n-provisional'},
      presetNota: elegido ? 'Tu escenario se mantiene mientras navegas por la web.' : PRESET_29N_NOTA}));
    if (D.oficial) Promise.all([load('29n.json'), load('generales.json')]).then(([A, G2]) => { const el = app.querySelector('#res-analisis'); if (el) el.innerHTML = analisis29N(A, G2); }).catch(() => {});
    { const col = {}; partidos.forEach(p => { col[p.sig] = p.color; }); const sl = app.querySelector('#evol-slot'); if (sl){ const html = graficoEvolucion(D.historial, col); if (html) sl.innerHTML = html; else sl.remove(); } }
    const estado = app.querySelector('#directo-estado');
    if (escAnunciado !== esc_){ estado.textContent = `Escrutado el ${fmtEscr(esc_)}.`; escAnunciado = esc_; }
  };
  const ciclo = async () => {
    if (!document.body.contains(app) || rutaActual() !== 'directo') return;
    const D = await datosDirecto();
    if (D && D.actualizado + '|' + D.escrutado !== ultimo){ ultimo = D.actualizado + '|' + D.escrutado; dibujar(D); }
    else if (!D && ultimo === null){
      const est = app.querySelector('.directo-aviso') || (app.insertAdjacentHTML('beforeend', '<div class="notice directo-aviso"><span class="date">29-N</span><p aria-live="polite">Esperando los primeros datos del escrutinio. Esta página se actualiza sola cada minuto.</p></div>'), null);
    }
    relojDirecto = setTimeout(ciclo, 60000 + Math.floor(Math.random() * 15000));
  };
  await ciclo();
}

/* ================================================================ vista: mapa */
// Mapa electoral de España en cuatro niveles: General (Congreso por provincias), Comunidades (parlamentos
// autonómicos), Provincias (diputaciones, juntas generales, cabildos y consells) y Ayuntamientos.
// Límites: Instituto Geográfico Nacional (CC BY 4.0) vía es-atlas, ya proyectados y simplificados por scripts/mapa.mjs
// (data/mapa/espana.json y municipios.json); ganador de cada municipio en cada elección: data/mapa/ayto-AAAA.json
// (scripts/build_dist.py). Se dibuja aquí en SVG, sin bibliotecas.
const PROV_CCAA = {"01": "14", "02": "07", "03": "17", "04": "01", "05": "08", "06": "10", "07": "04", "08": "09", "09": "08", "10": "10", "11": "01", "12": "17", "13": "07", "14": "01", "15": "11", "16": "07", "17": "09", "18": "01", "19": "07", "20": "14", "21": "01", "22": "02", "23": "01", "24": "08", "25": "09", "26": "16", "27": "11", "28": "12", "29": "01", "30": "15", "31": "13", "32": "11", "33": "03", "34": "08", "35": "05", "36": "11", "37": "08", "38": "05", "39": "06", "40": "08", "41": "01", "42": "08", "43": "09", "44": "02", "45": "07", "46": "17", "47": "08", "48": "14", "49": "08", "50": "02", "51": "18", "52": "19"};   // provincia → comunidad (códigos del Ministerio); lo pone build_dist.py
const MUNICIPALES = ['2023', '2019', '2015', '2011', '2007', '2003', '1999', '1995', '1991', '1987', '1983', '1979'];
const ALC_MANDATOS = ['2023', '2019', '2015', '2011', '2007', '2003', '1999', '1995', '1991', '1987', '1983', '1979'];   // mandatos con alcaldes en data/mapa/alc-AAAA.json (2023: el alcalde de hoy)
const AUTONOMICAS_CORTE = ['2023', '2019', '2015', '2011', '2007', '2003', '1999', '1995', '1991', '1987', '1983'];
const PROV_ISLAS = ['07', '35', '38'];                                    // un consell o un cabildo por isla
const PROV_JJGG = {'01': 'araba', '48': 'bizkaia', '20': 'gipuzkoa'};
const PROV_SIN_DIP = {'33': 'asturias', '39': 'cantabria', '26': 'la-rioja', '28': 'madrid', '30': 'murcia', '31': 'navarra', '51': 'ceuta', '52': 'melilla'};
const MAPA_HALOS = {general: ['51', '52'], provincias: ['51', '52'], comunidades: ['18', '19'], ayuntamientos: ['51001', '52001']};   // Ceuta y Melilla
const MAPA_NIVELES = [['general', 'General'], ['comunidades', 'Comunidades'], ['provincias', 'Provincias'], ['ayuntamientos', 'Ayuntamientos']];
const mayus = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
const ordenarFilas = rows => (rows || []).slice().sort((a, b) => (b[5] || 0) - (a[5] || 0) || (b[4] || 0) - (a[4] || 0));

// Geometry file → {W, H, marco, capas: {nombre: {ids, d: [path, …]} | path (líneas)}}. Arcs are delta-encoded, so a ring
// is its first point plus the deltas of its arcs (reversed and negated for arcs that run backwards): relative SVG paths.
const MAPA_GEO = {};
function mapaGeo(f){
  if (!MAPA_GEO[f]) MAPA_GEO[f] = load('mapa/' + f).then(T => {
    const A = T.arcos, n = A.length, ini = new Array(n), fin = new Array(n), ida = new Array(n), vuelta = new Array(n);
    for (let i = 0; i < n; i++){ const a = A[i]; let x = a[0], y = a[1]; for (let j = 2; j < a.length; j += 2){ x += a[j]; y += a[j + 1]; } ini[i] = a[0] + ',' + a[1]; fin[i] = x + ',' + y; }
    const fw = i => ida[i] !== undefined ? ida[i] : (ida[i] = A[i].slice(2).join(','));
    const bw = i => { if (vuelta[i] !== undefined) return vuelta[i]; const a = A[i], o = []; for (let j = a.length - 2; j >= 2; j -= 2) o.push(-a[j], -a[j + 1]); return (vuelta[i] = o.join(',')); };
    const tramo = a => a < 0 ? bw(~a) : fw(a);
    const anillo = r => { const t = r.map(tramo).filter(Boolean); return 'M' + (r[0] < 0 ? fin[~r[0]] : ini[r[0]]) + (t.length ? 'l' + t.join(',') : '') + 'z'; };
    const capas = {};
    for (const [k, c] of Object.entries(T.capas)){
      capas[k] = Array.isArray(c) ? c.map(a => 'M' + (a < 0 ? fin[~a] : ini[a]) + 'l' + (tramo(a) || '0,0')).join('')
        : {ids: c.ids, d: c.g.map(pols => pols.map(p => p.map(anillo).join('')).join(''))};
    }
    return {W: T.ancho * T.q, H: T.alto * T.q, marco: T.marco || '', nombres: T.nombres || {}, capas};
  }).catch(e => { delete MAPA_GEO[f]; throw e; });
  return MAPA_GEO[f];
}
// a region of the map: the candidature with most seats (then votes) is the winner; «may»: more than half of the seats
function mapaRegion(o){
  const g = o.rows && o.rows[0], s = o.rows && o.rows[1];
  if (g && ((g[5] || 0) > 0 || (g[4] || 0) > 0)) Object.assign(o, {sig: niceSig(g[0]), nom: g[1] || '', fam: g[3] || 'local', esc: g[5] || 0, may: o.total > 0 && g[5] > o.total / 2, empate: !!s && g[5] > 0 && s[5] === g[5]});
  return o;
}
function mapaTablaFicha(r, unidad){
  const con = r.rows.filter(x => x[5] > 0), hasV = con.some(x => x[4]);
  return `<div class="tablewrap"><table class="data mapa-tabla"><caption class="vh">Resultado en ${esc(r.n)}</caption><thead><tr><th scope="col">Candidatura</th>${hasV ? '<th scope="col" class="n">Votos</th>' : ''}<th scope="col" class="n">${unidad}</th></tr></thead><tbody>
    ${con.map(x => `<tr><td><span class="sw" style="background:${x[2]}"></span>${tlogo(con.map(y => ({sig: y[0], nom: y[1], fam: y[3]})), {sig: x[0], nom: x[1], fam: x[3]})}${esc(niceSig(x[0]))}</td>${hasV ? `<td class="n">${fmt(x[4])}</td>` : ''}<td class="n"><b>${x[5]}</b></td></tr>`).join('')}</tbody></table></div>`;
}
// panel for a selected region: o = {eyebrow, sub, extra, unidad, nota, vacio, enlaces: [[href, texto], …]}
function mapaFicha(r, o){
  const hay = r.rows.some(x => x[5] > 0);
  return `<div class="mapa-ficha-top"><span class="eyebrow">${esc(o.eyebrow)}</span><button type="button" class="mapa-x" data-mapa="resumen" aria-label="Quitar la selección y volver al resumen de España" title="Volver al resumen"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>
    <h2 id="mapa-panel-t" tabindex="-1">${esc(r.n)}</h2>${o.sub ? `<p class="small muted">${o.sub}</p>` : ''}${o.extra || ''}
    ${hay ? `${r.gob ? `<p class="small">${mapaFraseGana(r, o.unidad.toLowerCase())}</p>` : r.sig ? `<p class="mapa-gana">${logoHTML(logoDe(r), 'g') || `<i style="background:${famColor(r.fam)}"></i>`}<span>${mapaFraseGana(r, o.unidad.toLowerCase())}</span></p>` : ''}${miniBar(r.rows, r.total)}${mapaTablaFicha(r, o.unidad)}`
      : `<p class="muted">${esc(o.vacio || r.nota || 'No hay datos de esta elección.')}</p>`}
    ${o.nota ? `<p class="small muted">${o.nota}</p>` : ''}
    ${o.enlaces && o.enlaces.length ? `<div class="mapa-acts">${o.enlaces.map(([h, t], i) => `<a class="btn${i ? ' ghost' : ''}" href="${h}">${esc(t)}</a>`).join('')}</div>` : ''}`;
}
// «PP tiene mayoría absoluta: 14 de 25» / «PP y PSOE empatan a 9 concejales…»
function mapaFraseGana(r, unidad){
  const g = r.rows[0], s = r.rows[1];
  if (s && g[5] > 0 && s[5] === g[5]){
    const otros = r.rows.filter(x => x[5] === g[5]).map(x => `<b>${esc(niceSig(x[0]))}</b>`);
    return `${listaY(otros)} empatan a ${g[5]} ${unidad} (de ${r.total})${g[4] && s[4] ? `; el mapa usa el color de la más votada, ${esc(niceSig(g[0]))}` : ''}.`;
  }
  return `<b>${esc(niceSig(g[0]))}</b> ${g[5] > r.total / 2 ? 'tiene mayoría absoluta' : 'es la candidatura con más ' + unidad}: ${g[5]} de ${r.total}.`;
}
// «PP en 31, PSOE en 15 y PNV en 2»
function mapaCuentas(m, soloMay){
  const c = {}; m.regiones.forEach(r => { if (r.fam && (!soloMay || r.may)) c[r.fam] = (c[r.fam] || 0) + 1; });
  return Object.keys(c).sort((a, b) => c[b] - c[a] || (a === 'local') - (b === 'local')).map(f => [f, c[f]]);
}
const mapaFraseCuentas = (m, unidad) => { const c = mapaCuentas(m); return c.length ? `${m.gobierno ? (m.nivel === 'ayuntamientos' ? 'Alcaldías' : 'Presidencias') : 'Con más ' + unidad}: ${listaY(c.slice(0, 6).map(([f, n]) => `${famCorto(f)} en ${miles(n)}`))}${c.length > 6 ? ' y otras' : ''}.` : ''; };
// línea del partido que gobierna (presidente autonómico o alcalde) para la ficha
function mapaGobiernoHTML(r){
  if (!r.gob || !r.fam) return '';
  const quien = r.persona ? `<b>${esc(r.persona)}</b> (${esc(r.sig)}${r.inferido ? `: el registro lo anota como «${esc(r.inferido)}» y esa lista tenía mayoría absoluta` : ''})` : `gobierno de ${esc(r.sig)} en funciones`;
  const cargo = r.cargo || 'Gobierna';
  const desde = r.desde ? `, desde el ${fechaCorta(r.desde)}` : '';
  const luego = (r.cambios || []).length ? `; después, ${r.cambios.map(([l, n, d]) => `${esc(n)} (${esc(l)})${d ? ' desde el ' + fechaCorta(d) : ''}`).join('; ')}` : '';
  return `<p class="mapa-gana">${logoHTML(logoDe(r), 'g') || `<i style="background:${famColor(r.fam)}"></i>`}<span>${cargo}: ${quien}${desde}${luego}.${r.gnota ? ' ' + esc(r.gnota) : ''}</span></p>`;
}

async function mapaGeneral(k){
  const [geo, G] = await Promise.all([mapaGeo('espana.json'), load('generales.json')]);
  const ks = Object.keys(G.congreso).filter(x => Object.keys(G.congreso[x].provincias || {}).length).sort((a, b) => G.congreso[b].fecha.localeCompare(G.congreso[a].fecha));
  if (!ks.includes(k)) k = ks[0];
  const E = G.congreso[k], et = 'generales de ' + LEYENDA_ELECCION(k), capa = geo.capas.provincias;
  const regiones = capa.ids.map((id, i) => { const pv = own(E.provincias, id);
    return mapaRegion({id, n: PROV_NOMBRE[id] || (pv ? pv.n : id), lugar: PROV_NOMBRE[id] || id, d: capa.d[i], rows: pv ? ordenarFilas(pv.r) : [], total: pv ? pv.escanos : 0}); });
  const nac = ordenarFilas(E.r);
  const m = {nivel: 'general', el: k, opciones: ks.map(x => [x, 'Generales de ' + LEYENDA_ELECCION(x)]), etiqueta: 'Elecciones ' + et, corto: et, geo, regiones,
    unidad: 'diputados', irA: 'Provincia', leyenda: 'Candidatura con más diputados en cada provincia', lugares: 'provincias'};
  m.resumen = () => `<span class="eyebrow">Congreso de los Diputados, ${fecha(E.fecha)}</span><h2 id="mapa-panel-t" tabindex="-1">Elecciones ${esc(et)}</h2>
    <p class="small muted">${E.escanos} diputados, mayoría absoluta ${Math.floor(E.escanos / 2) + 1}</p>${miniBar(nac, E.escanos)}${miniLegend(nac, 6)}
    <p class="small">${esc(mapaFraseCuentas(m, 'diputados'))} Cada provincia es una circunscripción y reparte sus diputados con la ley D'Hondt: pulsa una en el mapa o elígela en la lista para ver su resultado.</p>
    <div class="mapa-acts"><a class="btn" href="#congreso-${k}">Abrir el Congreso de ${LEYENDA_ELECCION(k)}</a>${k === ks[0] ? '<a class="btn ghost" href="#congreso-simulador">Simulador del 29-N</a>' : ''}</div>`;
  m.enlace = r => `#prov-${r.id}`;
  m.ficha = r => mapaFicha(r, {eyebrow: `Provincia, ${et}`, sub: r.total ? `${r.total} ${r.total === 1 ? 'diputado' : 'diputados'} en juego` : '', unidad: 'Diputados',
    enlaces: [[`#prov-${r.id}`, `${r.n}: el 29-N y sus municipios`], [`#congreso-${k}`, `Congreso de ${LEYENDA_ELECCION(k)}`]]});
  return m;
}
async function mapaComunidades(k){
  const [geo, A, GB] = await Promise.all([mapaGeo('espana.json'), load('autonomicas.json'), load('gobiernos.json').catch(() => null)]);
  const porCa = {}; Object.values(A).forEach(a => { if (a.ccaa) porCa[a.ccaa] = a; });
  const opciones = [['ultimas', 'Últimas elecciones'], ...AUTONOMICAS_CORTE.map(y => [y, `Tras las autonómicas de ${y}`])];
  if (!opciones.some(o => o[0] === k)) k = 'ultimas';
  const corte = k === 'ultimas' ? '9999' : k + '-07-01', capa = geo.capas.comunidades;
  const regiones = capa.ids.map((id, i) => {
    const a = porCa[id], els = a ? a.elecciones.filter(x => x.fecha < corte) : [], e = els[els.length - 1];
    const r = mapaRegion({id, n: a ? a.n : id, lugar: a ? a.n : id, d: capa.d[i], rows: e ? ordenarFilas(e.r) : [], total: e ? e.escanos : 0, a, e,
      ultima: !!e && e === a.elecciones[a.elecciones.length - 1], nota: a && !e ? `Sus primeras elecciones fueron en ${a.elecciones[0].fecha.slice(0, 4)}.` : ''});
    // color: partido del presidente (gobiernos.json): el gobierno de hoy en «Últimas elecciones»; si no, el que salió de esa elección
    const gb = a && GB && own(GB, a.id), g = gb && e && (k === 'ultimas' ? gb.actual : (own(gb.e, e.fecha) || (r.ultima ? gb.actual : null)));
    if (g && g[2]) Object.assign(r, {gob: true, cargo: 'Presidencia', sig: g[1], persona: g[0], gnota: g[3] || '', may: !!r.may && r.fam === g[2], fam: g[2]});
    return r;
  });
  const m = {nivel: 'comunidades', el: k, opciones, etiqueta: k === 'ultimas' ? 'Últimas elecciones autonómicas' : `Tras las autonómicas de ${k}`, corto: k === 'ultimas' ? 'últimas elecciones' : `tras las autonómicas de ${k}`, geo, regiones,
    unidad: 'escaños', irA: 'Comunidad', leyenda: 'Candidatura con más escaños en cada parlamento', lugares: 'parlamentos'};
  if (regiones.some(r => r.gob)) Object.assign(m, {gobierno: true, leyenda: 'Partido del presidente de cada comunidad', lugares: 'comunidades'});
  m.resumen = () => `<span class="eyebrow">17 parlamentos y 2 asambleas</span><h2 id="mapa-panel-t" tabindex="-1">${esc(m.etiqueta)}</h2>
    <p class="small">${esc(mapaFraseCuentas(m, 'escaños'))}</p>
    ${m.gobierno ? `<p class="small">El color es el del partido del presidente de cada comunidad: ${k === 'ultimas' ? 'el gobierno de hoy' : 'el que salió elegido tras esas elecciones'}, gane o no su partido las elecciones. En Ceuta y Melilla, el alcalde-presidente.</p>` : ''}
    <p class="small">${k === 'ultimas' ? 'Cada comunidad con su última elección: las fechas no coinciden, porque Andalucía, Cataluña, Galicia, el País Vasco y algunas más votan en su propio calendario.' : `Cada comunidad con el parlamento que tenía en junio de ${k}, tras las elecciones autonómicas de mayo. Las que votan en otro calendario muestran su elección anterior.`} Pulsa una comunidad para ver su parlamento.</p>
    <div class="mapa-acts"><a class="btn" href="#autonomias">Todos los parlamentos</a></div>`;
  m.enlace = r => r.a ? `#auto-${r.a.id}${r.e && !r.ultima ? '.' + r.e.fecha : ''}` : '';
  m.ficha = r => !r.e ? mapaFicha(r, {eyebrow: 'Comunidad autónoma', unidad: 'Escaños', enlaces: r.a ? [[`#auto-${r.a.id}`, `${r.a.camara}: todas sus elecciones`]] : []})
    : mapaFicha(r, {eyebrow: `${r.a.camara}, ${fecha(r.e.fecha)}`, sub: `${r.total} escaños, mayoría absoluta ${Math.floor(r.total / 2) + 1}`, unidad: 'Escaños',
      extra: r.gob ? mapaGobiernoHTML(r) : r.ultima && r.a.gobierno && r.a.gobierno.presidente ? `<p class="small">Presidencia: <b>${esc(r.a.gobierno.presidente)}</b> (${esc(r.a.gobierno.partido)})</p>` : '',
      nota: r.e.fuente === 'compilada' ? 'Resultado recopilado de fuentes públicas.' : '',
      enlaces: [[`#auto-${r.a.id}${r.ultima ? '' : '.' + r.e.fecha}`, `${r.a.camara}: pactos y elecciones`]]});
  return m;
}
async function mapaProvincias(k){
  const [geo, L, A] = await Promise.all([mapaGeo('espana.json'), load('locales.json'), load('autonomicas.json')]);
  const anios = MUNICIPALES.filter(y => +y >= 1987);
  if (!anios.includes(k)) k = anios[0];
  const P = geo.capas.provincias, I = geo.capas.islas, regiones = [];
  const inst = (o, tipo, x) => { const e = x && own(x.e, k);
    return mapaRegion(Object.assign(o, {tipo, x, e, n: x ? nombreLocal(tipo, x) : o.lugar, rows: e ? ordenarFilas(e.r) : [], total: e ? e.escanos : 0, nota: x && !e ? `No hay datos de ${k} en pactómetro.es.` : ''})); };
  P.ids.forEach((id, i) => {
    if (PROV_ISLAS.includes(id)) return;
    const o = {id, lugar: PROV_NOMBRE[id] || id, d: P.d[i]};
    if (own(L.diputaciones, id)) regiones.push(inst(o, 'dip', L.diputaciones[id]));
    else if (PROV_JJGG[id]) regiones.push(inst(o, 'jjgg', own(L.juntas, PROV_JJGG[id])));
    else regiones.push(Object.assign(o, {n: o.lugar, rows: [], total: 0, tipo: 'sin', nota: 'No tiene diputación provincial', a: own(A, PROV_SIN_DIP[id])}));
  });
  I.ids.forEach((id, i) => { const cab = own(L.cabildos, id), x = cab || own(L.consells, id);
    regiones.push(inst({id, lugar: x ? x.n.replace(/^Consell (Insular )?(de |d')/, '') : id, d: I.d[i]}, cab ? 'cab' : 'con', x)); });
  const TIPO = {dip: ['Diputación provincial', 'diputados provinciales', 'Tras las municipales de '], jjgg: ['Juntas Generales', 'junteros', 'Elecciones de '],
    cab: ['Cabildo insular', 'consejeros', 'Elecciones de '], con: ['Consell insular', 'consejeros', 'Elecciones de ']};
  const m = {nivel: 'provincias', el: k, opciones: anios.map(y => [y, `Tras las municipales de ${y}`]), etiqueta: `Diputaciones, cabildos y consells tras las municipales de ${k}`, corto: `tras las municipales de ${k}`, geo, regiones,
    unidad: 'escaños', irA: 'Provincia o isla', leyenda: 'Candidatura con más escaños en cada diputación, cabildo o consell', lugares: 'instituciones'};
  m.resumen = () => `<span class="eyebrow">Gobiernos provinciales e insulares, ${k}</span><h2 id="mapa-panel-t" tabindex="-1">Diputaciones, cabildos y consells</h2>
    <p class="small">${esc(mapaFraseCuentas(m, 'escaños'))}</p>
    <p class="small">Las 38 diputaciones de régimen común se forman con los resultados de las municipales; en Canarias cada isla tiene su cabildo, en Baleares su consell y en el País Vasco cada territorio sus juntas generales. Asturias, Cantabria, La Rioja, Madrid, Murcia y Navarra, comunidades de una sola provincia, no tienen diputación; Ceuta y Melilla tampoco.</p>
    <div class="mapa-acts"><a class="btn" href="#locales">Todas las diputaciones y cabildos</a></div>`;
  m.enlace = r => r.tipo === 'sin' ? (r.a ? `#auto-${r.a.id}` : `#prov-${r.id}`) : r.x ? `#${r.tipo}-${r.x.id}${r.e && k !== Object.keys(r.x.e).sort().pop() ? '.' + k : ''}` : '';
  m.ficha = r => {
    if (r.tipo === 'sin'){
      const ciudad = r.id === '51' || r.id === '52';
      const txt = ciudad ? `${r.lugar} es una ciudad autónoma: no tiene diputación. Su Asamblea, que se elige en las elecciones municipales, hace a la vez de pleno municipal y de parlamento autonómico.`
        : r.id === '31' ? 'Navarra es una comunidad foral de una sola provincia: no tiene diputación provincial y sus funciones las asumen las instituciones forales.'
        : `${r.lugar} es una comunidad autónoma de una sola provincia: no tiene diputación provincial y sus funciones las asume la propia comunidad.`;
      return mapaFicha(r, {eyebrow: ciudad ? 'Ciudad autónoma' : 'Comunidad uniprovincial', unidad: 'Escaños', vacio: txt,
        enlaces: [...(r.a ? [[`#auto-${r.a.id}`, `${r.a.camara}: pactos y elecciones`]] : []), [`#prov-${r.id}`, `${r.lugar}: el 29-N y sus municipios`]]});
    }
    const T = TIPO[r.tipo], ult = r.x ? Object.keys(r.x.e).sort().pop() : k;
    const enl = r.x ? [[`#${r.tipo}-${r.x.id}${!r.e || k === ult ? '' : '.' + k}`, `${r.n}: pactos y elecciones`]] : [];
    if (r.tipo === 'dip' || r.tipo === 'jjgg') enl.push([`#prov-${r.id}`, `${r.lugar}: el 29-N y sus municipios`]);
    return mapaFicha(r, {eyebrow: `${T[0]}, ${T[2]}${k}`, sub: r.total ? `${r.total} ${T[1]}, mayoría absoluta ${Math.floor(r.total / 2) + 1}` : '', unidad: 'Escaños',
      nota: r.e && r.e.fuente === 'compilada' ? 'Resultado recopilado de fuentes públicas.' : '', enlaces: enl});
  };
  return m;
}
async function mapaAyuntamientos(k){
  if (!MUNICIPALES.includes(k)) k = ALC_MANDATOS[0] || MUNICIPALES[0];   // de partida, el último mandato con alcaldes
  const [geo, W, M, AL] = await Promise.all([mapaGeo('municipios.json'), load(`mapa/ayto-${k}.json`), load('municipios.json'), ALC_MANDATOS.includes(k) ? load(`mapa/alc-${k}.json`).catch(() => null) : null]);
  if (!M._ine){ M._ine = {}; M.municipios.forEach(r => { M._ine[r[0]] = r; }); }
  const capa = geo.capas.municipios;
  const regiones = capa.ids.map((id, i) => {
    const ix = M._ine[id], w = own(W.m, id), n = ix ? ix[1] : (geo.nombres[id] || id);
    const r = {id, n, lugar: n, d: capa.d[i], prov: id.slice(0, 2), ix, rows: [], total: 0};
    if (w){ const c = W.c[w[0]] || ['', 'local'], f = w[3] || 0;   // f: 1 concejo abierto, 2 empate en concejales
      Object.assign(r, {sig: niceSig(c[0]), fam: c[1] || 'local', esc: w[1], total: w[2], abierto: !!(f & 1), empate: !!(f & 2), may: !!(f & 1) || w[1] > w[2] / 2}); }
    else r.nota = ix ? `Sin resultados en las municipales de ${k}` : 'Territorio compartido por varios municipios';
    // color: partido del alcalde que salió elegido tras esas elecciones (Ministerio de Política Territorial); en el mandato en curso, el de hoy
    const al = AL && own(AL.m, id);
    if (al){ const [li, nom, pos, inf] = al[0]; let [lab, fam] = AL.l[li] || ['', 'local'];
      // el registro solo dice «Coalición electoral» u «Otros» y una lista tuvo mayoría absoluta: su color (de ella sale el alcalde)
      const inferido = inf && inf[1] ? lab : '';
      if (inferido){ lab = niceSig(inf[0]); fam = inf[1]; }
      Object.assign(r, {gob: true, cargo: 'Alcaldía', sig: lab, inferido, persona: nom || 'sin nombre en el registro', desde: pos, cambios: al.slice(1).map(x => [(AL.l[x[0]] || [''])[0], x[1] || 'sin nombre', x[2]]),
        may: !!r.abierto || (!!r.may && r.fam === fam), fam: fam || 'local'}); }
    else if (AL && ix){ r.fam = null; r.nota = `Sin datos del alcalde del mandato ${k}-${+k + 4}`; }
    return r;
  });
  const m = {nivel: 'ayuntamientos', el: k, opciones: MUNICIPALES.map(y => [y, ALC_MANDATOS.includes(y) ? `Alcaldes ${y}-${+y + 4}` : `Municipales de ${y} (alcaldes pendientes)`]), etiqueta: `Elecciones municipales de ${k}`, corto: `municipales de ${k}`, geo, regiones,
    unidad: 'concejales', irA: 'Provincia', leyenda: 'Candidatura con más concejales en cada municipio', lugares: 'municipios'};
  const enCurso = k === ALC_EN_CURSO;
  if (AL) Object.assign(m, {gobierno: true, leyenda: 'Partido del alcalde en cada municipio', etiqueta: enCurso ? `Alcaldes a ${fechaCorta(ALC_FECHA)} (mandato ${k}-${+k + 4})` : `Alcaldes tras las municipales de ${k}`, corto: `alcaldes del mandato ${k}-${+k + 4}`});
  const conDatos = regiones.filter(r => r.fam).length;
  m.resumen = () => `<span class="eyebrow">${miles(conDatos)} municipios ${AL ? 'con alcalde en los datos' : 'con resultados'}</span><h2 id="mapa-panel-t" tabindex="-1">${AL ? `Alcaldes del mandato ${k}-${+k + 4}` : `Municipales de ${k}`}</h2>
    <p class="small">${esc(mapaFraseCuentas(m, 'concejales'))}</p>
    <p class="small">${AL && enCurso ? `El color es el del partido de quien ocupa hoy la alcaldía (datos del Ministerio de Política Territorial a ${fechaCorta(ALC_FECHA)}), gane o no su lista; la ficha dice desde cuándo. Del mandato en curso solo se sabe por ahora quién es el alcalde actual: si antes hubo otro, todavía no figura. Fuentes: Ministerio de Política Territorial y Ministerio del Interior.`
      : AL ? 'El color es el del partido del alcalde que salió elegido tras las elecciones, gane o no su lista; si cambió durante el mandato, la ficha lo dice. Cuando el registro solo dice «Coalición electoral» u «Otros», se pone la lista con la que se presentó el alcalde (su nombre en las candidaturas oficiales) o, si no aparece, la única lista con concejales o la que tuvo mayoría absoluta; si no se puede saber, va en gris, como los independientes. Fuentes: Ministerio de Política Territorial y Ministerio del Interior.'
      : `Los alcaldes del mandato ${k}-${+k + 4} aún no están en pactómetro.es: aquí el color es el de la candidatura con más concejales, que no siempre gobierna. Elige un año anterior para ver el partido de cada alcalde.`} Amplía el mapa y pulsa tu municipio, o elígelo en las listas de arriba.</p>
    <div class="mapa-acts"><a class="btn" href="#ayuntamientos">Buscar un municipio</a></div>`;
  m.enlace = r => r.ix ? `#mun-${r.id}${r.fam && String(r.ix[3]) !== k ? '.' + k : ''}` : '';
  m.ficha = async r => {
    const pv = PROV_NOMBRE[r.prov] || '', base = {eyebrow: `${pv}, municipales de ${k}`, unidad: 'Concejales', extra: mapaGobiernoHTML(r)};
    if (!r.ix) return mapaFicha(r, {...base, eyebrow: pv, vacio: 'Territorio compartido por varios municipios: no tiene ayuntamiento propio.'});
    const todas = [`#mun-${r.id}`, `${r.n}: todas sus elecciones`];
    if (!r.fam) return mapaFicha(r, {...base, vacio: r.nota || `No hay resultados de ${r.n} en las municipales de ${k}.`, enlaces: [todas]});
    const P = await load('mun/' + r.prov + '.json'), mm = P.m[r.id], rec = mm && own(mm.e, k);
    if (!rec) return mapaFicha(r, {...base, enlaces: [todas]});
    // el registro de alcaldes solo trae las siglas: con el nombre de la candidatura de ese año se reconoce su logo (Celanova Decide, Andalucía por Sí…)
    if (r.gob && !r.nom && Array.isArray(rec[6])){ const c = rec[6].map(([ci]) => P.c[ci]).find(c => c && c[3] === r.fam && (c[0] === r.sig || niceSig(c[0]) === r.sig)); if (c) r.nom = c[1]; }
    const ult = Object.keys(mm.e).sort().pop();
    const f = {...r, rows: ordenarFilas(rec[6].map(([ci, v, s]) => { const c = P.c[ci]; return [c[0], c[1], c[2], c[3], v, s]; })), total: rec[1]};
    const abierto = rec[0] === 'C' || rec[1] < 2;
    return mapaFicha(f, {...base, unidad: abierto ? 'Electos' : 'Concejales', extra: mapaGobiernoHTML(r),
      sub: (abierto ? 'Concejo abierto' : `${rec[1]} concejales, mayoría absoluta ${Math.floor(rec[1] / 2) + 1}`) + (r.ix[4] ? `. ${fmt(r.ix[4])} habitantes` : ''),
      enlaces: [[`#mun-${r.id}${k === ult ? '' : '.' + k}`, `${r.n}: pactos y elecciones`]]});
  };
  return m;
}
const mapaNivel = (nivel, el) => nivel === 'comunidades' ? mapaComunidades(el) : nivel === 'provincias' ? mapaProvincias(el) : nivel === 'ayuntamientos' ? mapaAyuntamientos(el) : mapaGeneral(el);
const mapaTextoRegion = (m, r) => r.gob && r.fam ? `${r.n}: gobierna ${r.sig}${r.persona ? ` (${r.persona})` : ''}${r.may && !r.abierto ? ', con mayoría absoluta' : ''}`
  : r.fam ? `${r.n}: ${r.sig}, ${r.abierto ? 'concejo abierto' : `${r.esc} de ${r.total} ${m.unidad}`}${r.empate ? ', empate en escaños' : r.may ? ', mayoría absoluta' : ''}` : `${r.n}: ${r.nota || 'sin datos'}`;
const mapaTipHTML = (m, r) => r.gob && r.fam ? `<strong>${esc(r.n)}</strong>${esc(r.sig)}${r.persona ? `, ${esc(r.persona)}` : ''}${(r.cambios || []).length ? ' (cambió en el mandato)' : ''}`
  : `<strong>${esc(r.n)}</strong>${r.fam ? `${esc(r.sig)}: ${r.abierto ? 'concejo abierto' : `${r.esc} de ${r.total} ${m.unidad}`}${r.empate ? ' (empate en escaños; más votada)' : r.may && !r.abierto ? ' (mayoría absoluta)' : ''}` : esc(r.nota || 'Sin datos')}`;

// Zoom and pan of an SVG group: buttons, Ctrl + wheel (and trackpad pinch), drag with the mouse, two fingers on a
// touch screen (one finger still scrolls the page), keyboard. State in map units: scale k, translation x, y.
function ZoomMapa(lienzo, svg, g, alCambiar){
  const z = {k: 1, x: 0, y: 0, W: 1, H: 1, kmax: 8, arrastrado: false};
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  const limitar = s => { s.k = Math.min(z.kmax, Math.max(1, s.k)); s.x = Math.min(0, Math.max(z.W * (1 - s.k), s.x)); s.y = Math.min(0, Math.max(z.H * (1 - s.k), s.y)); return s; };
  let tQuieto = 0;
  const aplicar = () => {
    g.setAttribute('transform', `translate(${z.x.toFixed(1)},${z.y.toFixed(1)}) scale(${z.k.toFixed(4)})`); alCambiar(z.k);
    svg.classList.add('moviendo'); clearTimeout(tQuieto); tQuieto = setTimeout(() => svg.classList.remove('moviendo'), 160);
  };
  const aVista = (cx, cy) => { const b = svg.getBoundingClientRect(); return [(cx - b.left) / b.width * z.W, (cy - b.top) / b.height * z.H]; };
  let anim = 0;
  function ir(k, x, y, animar = true){
    cancelAnimationFrame(anim);
    const t = limitar({k, x, y});
    if (!animar || reducido.matches){ Object.assign(z, {k: t.k, x: t.x, y: t.y}); return aplicar(); }
    // interpolate the centre of the view and the logarithm of the scale, so the zoom feels even
    const c0 = [(z.W / 2 - z.x) / z.k, (z.H / 2 - z.y) / z.k], c1 = [(z.W / 2 - t.x) / t.k, (z.H / 2 - t.y) / t.k], l0 = Math.log(z.k), l1 = Math.log(t.k), t0 = performance.now();
    const paso = ahora => {
      const p = Math.min(1, (ahora - t0) / 340), e = 1 - Math.pow(1 - p, 3);
      const k2 = Math.exp(l0 + (l1 - l0) * e), cx = c0[0] + (c1[0] - c0[0]) * e, cy = c0[1] + (c1[1] - c0[1]) * e;
      Object.assign(z, limitar({k: k2, x: z.W / 2 - cx * k2, y: z.H / 2 - cy * k2})); aplicar();
      if (p < 1) anim = requestAnimationFrame(paso); else { Object.assign(z, {k: t.k, x: t.x, y: t.y}); aplicar(); }
    };
    anim = requestAnimationFrame(paso);
  }
  function en(vx, vy, f, animar){ const k2 = Math.min(z.kmax, Math.max(1, z.k * f)); ir(k2, vx - (vx - z.x) * k2 / z.k, vy - (vy - z.y) * k2 / z.k, animar); }
  // fit a box (map units) in the view; frac: share of the view it should fill
  function encuadrar(bb, frac = .85){
    if (!bb || !(bb.width > 0 || bb.height > 0)) return;
    const k = Math.min(z.kmax, Math.max(1, Math.min(z.W / Math.max(bb.width, 1), z.H / Math.max(bb.height, 1)) * frac));
    ir(k, z.W / 2 - (bb.x + bb.width / 2) * k, z.H / 2 - (bb.y + bb.height / 2) * k);
  }
  lienzo.addEventListener('wheel', ev => {
    if (!(ev.ctrlKey || ev.metaKey)) return;                      // the wheel alone scrolls the page
    ev.preventDefault();
    const d = Math.max(-.5, Math.min(.5, -ev.deltaY * (ev.deltaMode === 1 ? .05 : ev.deltaMode ? 1 : .01)));
    const [vx, vy] = aVista(ev.clientX, ev.clientY); en(vx, vy, Math.pow(2, d), false);
  }, {passive: false});
  let arr = null;
  svg.addEventListener('pointerdown', ev => { if (ev.pointerType === 'touch' || ev.button !== 0) return; arr = {id: ev.pointerId, cx: ev.clientX, cy: ev.clientY, x: z.x, y: z.y, mov: false}; });
  svg.addEventListener('pointermove', ev => {
    if (!arr || ev.pointerId !== arr.id) return;
    const dx = ev.clientX - arr.cx, dy = ev.clientY - arr.cy;
    if (!arr.mov){ if (Math.hypot(dx, dy) < 5 || z.k === 1) return; arr.mov = true; svg.setPointerCapture(ev.pointerId); svg.classList.add('arrastrando'); hideTip(); }
    const b = svg.getBoundingClientRect();
    Object.assign(z, limitar({k: z.k, x: arr.x + dx / b.width * z.W, y: arr.y + dy / b.height * z.H})); aplicar();
  });
  const soltar = () => { if (arr && arr.mov){ z.arrastrado = true; setTimeout(() => { z.arrastrado = false; }, 0); } arr = null; svg.classList.remove('arrastrando'); };
  svg.addEventListener('pointerup', soltar); svg.addEventListener('pointercancel', soltar);
  svg.addEventListener('dblclick', ev => { const [vx, vy] = aVista(ev.clientX, ev.clientY); en(vx, vy, 2); });
  // two fingers: zoom and move (one finger is left to the browser, so the page still scrolls)
  let pinza = null;
  const dos = t => { const [a, b] = [t[0], t[1]]; return {d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), cx: (a.clientX + b.clientX) / 2, cy: (a.clientY + b.clientY) / 2}; };
  lienzo.addEventListener('touchstart', ev => {
    if (ev.touches.length !== 2) return;
    ev.preventDefault(); hideTip();
    const p = dos(ev.touches), [vx, vy] = aVista(p.cx, p.cy);
    pinza = {d: Math.max(p.d, 1), k: z.k, px: (vx - z.x) / z.k, py: (vy - z.y) / z.k};
  }, {passive: false});
  lienzo.addEventListener('touchmove', ev => {
    if (!pinza || ev.touches.length !== 2) return;
    ev.preventDefault();
    const p = dos(ev.touches), [vx, vy] = aVista(p.cx, p.cy), k = Math.min(z.kmax, Math.max(1, pinza.k * p.d / pinza.d));
    Object.assign(z, limitar({k, x: vx - pinza.px * k, y: vy - pinza.py * k})); aplicar();
  }, {passive: false});
  lienzo.addEventListener('touchend', ev => { if (ev.touches.length < 2 && pinza){ pinza = null; z.arrastrado = true; setTimeout(() => { z.arrastrado = false; }, 350); } });
  lienzo.addEventListener('keydown', ev => {
    if (ev.target !== lienzo || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    const paso = .12 * z.W / z.k, mov = {ArrowLeft: [paso, 0], ArrowRight: [-paso, 0], ArrowUp: [0, paso * z.H / z.W], ArrowDown: [0, -paso * z.H / z.W]}[ev.key];
    if (mov){ ev.preventDefault(); ir(z.k, z.x + mov[0] * z.k, z.y + mov[1] * z.k); }
    else if (ev.key === '+' || ev.key === '='){ ev.preventDefault(); en(z.W / 2, z.H / 2, 1.6); }
    else if (ev.key === '-' || ev.key === '_'){ ev.preventDefault(); en(z.W / 2, z.H / 2, 1 / 1.6); }
    else if (ev.key === '0'){ ev.preventDefault(); ir(1, 0, 0); }
  });
  return {z, ir, en, encuadrar, aplicar, medida(W, H){ z.W = W; z.H = H; Object.assign(z, limitar({k: z.k, x: z.x, y: z.y})); aplicar(); }};
}

// Portada: mapa pequeño de las provincias con el ganador de las últimas generales; pulsar una lleva a su página. Se carga al acercarse.
function mapaInicio(box){
  if (!box) return;
  const ver = () => mapaGeneral('').then(m => {
    if (!box.isConnected) return;
    const g = m.geo;
    box.innerHTML = `<svg viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="${esc('Mapa de las provincias de España según la candidatura con más diputados el 29-N. ' + mapaFraseCuentas(m, 'diputados'))}"><g>${m.regiones.map((r, i) => `<path data-i="${i}" d="${r.d}" fill="${r.fam ? famColor(r.fam) : 'var(--wash)'}"/>`).join('')}</g><path class="mapa-bp" d="${g.capas.borde_prov}"/><path class="mapa-marco" d="${g.marco}"/><path class="mapa-hov"/></svg>`;
    const svg = box.querySelector('svg'), hov = svg.querySelector('.mapa-hov');
    svg.addEventListener('pointerover', ev => { const p = ev.target.closest('[data-i]'); if (!p || ev.pointerType !== 'mouse') return; const r = m.regiones[+p.dataset.i];
      hov.setAttribute('d', r.d); showTip(ev, `<strong>${esc(r.n)}</strong>${r.sig ? `<br>El 29-N ganó ${esc(r.sig)} (${r.esc} de ${r.total})` : ''}`); });
    svg.addEventListener('pointermove', ev => { if (!tip.hidden) moveTip(ev); });
    svg.addEventListener('pointerout', ev => { if (!(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('#h-mapa [data-i]'))){ hov.setAttribute('d', ''); hideTip(); } });
    svg.addEventListener('click', ev => { const p = ev.target.closest('[data-i]'); if (p){ hideTip(); irA('prov-' + m.regiones[+p.dataset.i].id); } });
  }).catch(() => { box.closest('.h-mapa').hidden = true; });
  if (!('IntersectionObserver' in window)) return ver();
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)){ io.disconnect(); ver(); } }, {rootMargin: '500px 0px'});
  io.observe(box);
}

async function viewMapa(){
  setTitle('Mapa electoral');
  const q = new URLSearchParams(location.search);
  const st = {nivel: MAPA_NIVELES.some(n => n[0] === q.get('nivel')) ? q.get('nivel') : 'general', el: {}, id: q.get('id') || null, filtro: null, may: q.get('mayoria') === '1',
    prov: /^\d\d$/.test(q.get('prov') || '') && own(PROV_NOMBRE, q.get('prov')) ? q.get('prov') : ''};
  if (q.get('eleccion')) st.el[st.nivel] = q.get('eleccion');
  app.innerHTML = `<div class="page-head"><span class="eyebrow">Mapa electoral</span><h1>Mapa electoral de España</h1>
    <p class="lede">Quién ganó en cada provincia, comunidad, diputación y ayuntamiento. Elige un nivel, pulsa en el mapa para ver el resultado y cambia de elección para ver cómo ha cambiado.</p></div>
    <div class="mapa">
    <div class="mapa-ctrl">
      <div class="mapa-campo"><span id="mapa-niv-t">Nivel</span><div class="seg mapa-niveles" role="radiogroup" aria-labelledby="mapa-niv-t">${MAPA_NIVELES.map(([k, t]) => `<button type="button" role="radio" data-nivel="${k}" aria-checked="${k === st.nivel}" tabindex="${k === st.nivel ? 0 : -1}">${t}</button>`).join('')}</div></div>
      <label class="mapa-campo"><span>Elección</span><select class="select" id="mapa-el"></select></label>
      <label class="mapa-campo"><span id="mapa-ir-t">Provincia</span><select class="select" id="mapa-ir"></select></label>
      <label class="mapa-campo" id="mapa-mun-c" hidden><span>Municipio</span><select class="select" id="mapa-mun"></select></label>
    </div>
        <div class="mapa-lienzo" id="mapa-lienzo" tabindex="0" role="region" aria-label="Mapa interactivo" aria-describedby="mapa-ayuda">
          <svg class="mapa-svg lv-${st.nivel}" id="mapa-svg" viewBox="0 0 10000 5900" role="img" aria-labelledby="mapa-svg-t"><title id="mapa-svg-t">Mapa electoral de España</title>
            <defs><pattern id="mapa-rayas" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="ry-f" width="40" height="40"/><rect class="ry-l" width="13" height="40"/></pattern></defs>
            <g id="mapa-g"><g id="mapa-regs"></g><path class="mapa-bp" id="mapa-bp"/><path class="mapa-bc" id="mapa-bc"/><path class="mapa-marco" id="mapa-marco"/><g id="mapa-halos"></g>
              <path class="mapa-hov" id="mapa-hov"/><path class="mapa-sel2" id="mapa-sel2"/><path class="mapa-sel" id="mapa-sel"/></g>
          </svg>
          <div class="mapa-zoom"><button type="button" class="btn ghost" data-z="mas" aria-label="Ampliar el mapa">+</button><button type="button" class="btn ghost" data-z="menos" aria-label="Reducir el mapa">−</button><button type="button" class="btn ghost" data-z="todo" aria-label="Ver toda España"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>
          <p class="mapa-carga" id="mapa-carga" hidden>Cargando el mapa…</p>
        </div>
        <div class="mapa-chip" id="mapa-chip" hidden></div>
        <div class="mapa-pie">
          <div class="mapa-ley-cab"><p class="mapa-ley-t" id="mapa-ley-t"></p><label class="mapa-may"><input type="checkbox" id="mapa-may"${st.may ? ' checked' : ''}> Solo mayorías absolutas</label></div>
          <div class="mapa-ley" id="mapa-ley" role="group" aria-labelledby="mapa-ley-t"></div>
          <p class="small muted" id="mapa-ayuda">Pulsa un partido de la leyenda para ver solo sus lugares. Amplía con + y −, con Ctrl y la rueda del ratón o pellizcando con dos dedos, y arrastra para moverte; con el teclado, sobre el mapa: + y − para ampliar, flechas para moverte y 0 para ver toda España.</p>
          <p class="small muted">Límites: © <a href="https://www.ign.es/" target="_blank" rel="noopener">Instituto Geográfico Nacional<span class="vh"> (se abre en una pestaña nueva)</span></a> (CC BY 4.0), vía es-atlas. Resultados: Ministerio del Interior; autonómicas, juntas generales y consells de 2023 recopilados de fuentes públicas. Alcaldes: Ministerio de Política Territorial; presidentes autonómicos: recopilados de fuentes públicas.</p>
        </div>
      <section class="mapa-panel sheet pad" id="mapa-panel" aria-labelledby="mapa-panel-t"><h2 id="mapa-panel-t" class="vh">Resultado</h2><p class="muted">Cargando el mapa…</p></section>
    </div>
    <p class="vh" id="mapa-estado" aria-live="polite"></p>
    <details class="mapa-datos" id="mapa-datos"><summary>Ver los datos del mapa en una tabla</summary><div id="mapa-tabla"></div></details>`;
  const $ = s => app.querySelector(s);
  const svg = $('#mapa-svg'), regs = $('#mapa-regs'), lienzo = $('#mapa-lienzo'), panel = $('#mapa-panel');
  let mod = null, paths = [], fichaN = 0, cargaN = 0, hovI = -1;
  const Z = ZoomMapa(lienzo, svg, $('#mapa-g'), k => {
    svg.classList.toggle('z-cerca', k >= 3); svg.classList.toggle('z-muy', k >= 9);
    app.querySelectorAll('.mapa-halo').forEach(c => c.setAttribute('r', Math.max(+c.dataset.r, 90 / Math.sqrt(k)).toFixed(1)));
  });
  const idx = id => mod ? mod.regiones.findIndex(r => r.id === id) : -1;
  const caja = i => { try { return paths[i] ? paths[i].getBBox() : null; } catch(e){ return null; } };
  const unir = bbs => { bbs = bbs.filter(b => b && b.width + b.height > 0); if (!bbs.length) return null; const x = Math.min(...bbs.map(b => b.x)), y = Math.min(...bbs.map(b => b.y)); return {x, y, width: Math.max(...bbs.map(b => b.x + b.width)) - x, height: Math.max(...bbs.map(b => b.y + b.height)) - y}; };
  const cajaProv = p => unir(mod.regiones.map((r, i) => r.prov === p ? caja(i) : null));
  const pantalla = bb => { const b = svg.getBoundingClientRect(); return bb ? Math.max(bb.width, bb.height) * Z.z.k * b.width / Z.z.W : 0; };

  function pintar(p, r){
    const nm = st.may && r.fam && !r.may;   // «solo mayorías absolutas»: the rest in grey
    p.setAttribute('class', 'reg' + (r.tipo === 'sin' ? ' sd' : !r.fam ? ' nd' : nm ? ' nm' : '') + (st.filtro && r.fam !== st.filtro ? ' dim' : ''));
    if (r.fam && !nm) p.setAttribute('fill', famColor(r.fam)); else p.removeAttribute('fill');
  }
  function dibujar(nuevo){
    const geo = mod.geo;
    svg.setAttribute('class', `mapa-svg lv-${mod.nivel}`);
    svg.setAttribute('viewBox', `0 0 ${geo.W} ${geo.H}`); svg.style.aspectRatio = `${geo.W} / ${geo.H}`;
    Z.z.kmax = mod.nivel === 'ayuntamientos' ? 40 : 10; Z.medida(geo.W, geo.H);
    if (nuevo){
      regs.innerHTML = mod.regiones.map((r, i) => `<path data-i="${i}" d="${r.d}"/>`).join('');
      paths = [...regs.children];
      $('#mapa-bp').setAttribute('d', geo.capas.borde_prov || ''); $('#mapa-bc').setAttribute('d', geo.capas.borde_ccaa || ''); $('#mapa-marco').setAttribute('d', geo.marco);
      // Ceuta and Melilla are a few pixels wide: a dashed ring around them, which can also be pressed
      $('#mapa-halos').innerHTML = MAPA_HALOS[mod.nivel].map(idx).filter(i => i >= 0).map(i => {
        const b = caja(i); if (!b) return ''; const rr = Math.max(b.width, b.height) * .9;
        return `<circle class="mapa-halo" data-i="${i}" data-r="${rr.toFixed(1)}" cx="${(b.x + b.width / 2).toFixed(1)}" cy="${(b.y + b.height / 2).toFixed(1)}" r="${Math.max(rr, 90 / Math.sqrt(Z.z.k)).toFixed(1)}"/>`; }).join('');
    }
    mod.regiones.forEach((r, i) => pintar(paths[i], r));
    $('#mapa-svg-t').textContent = `${mod.leyenda}. ${mod.etiqueta}. ${mapaFraseCuentas(mod, mod.unidad)}`;
    leyenda();
  }
  function leyenda(){
    let c = mapaCuentas(mod, st.may), nd = 0, sd = 0, nm = 0;
    const ocultas = !st.leyendaToda && c.length > 12 ? c.length - 10 : 0;
    if (ocultas) c = c.filter(([f], i) => i < 10 || f === st.filtro);
    mod.regiones.forEach(r => { if (!r.fam){ if (r.tipo === 'sin') sd++; else nd++; } else if (!r.may) nm++; });
    $('#mapa-ley-t').textContent = `${st.may ? (mod.gobierno ? 'Gobiernos con mayoría absoluta' : mod.leyenda.replace(/^Candidatura con más \S+/, 'Mayorías absolutas')) : mod.leyenda}, ${mod.corto}`;
    $('#mapa-ley').innerHTML = c.map(([f, n]) => `<button type="button" class="mapa-ley-b" data-f="${esc(f)}" aria-pressed="${st.filtro === f}"><i style="background:${famColor(f)}"></i>${esc(famCorto(f))}<b>${miles(n)}<span class="vh"> ${mod.lugares}</span></b></button>`).join('')
      + (ocultas ? `<button type="button" class="mapa-ley-mas" data-mapa="leyenda" aria-expanded="false">${ocultas} más</button>` : st.leyendaToda && mapaCuentas(mod, st.may).length > 12 ? '<button type="button" class="mapa-ley-mas" data-mapa="leyenda" aria-expanded="true">Ver menos</button>' : '')
      + (st.may && nm ? `<span class="mapa-ley-x"><i class="nm"></i>Sin mayoría absoluta<b>${miles(nm)}</b></span>` : '')
      + (sd ? `<span class="mapa-ley-x"><i class="sd"></i>Sin diputación<b>${sd}</b></span>` : '')
      + (nd ? `<span class="mapa-ley-x"><i class="nd"></i>Sin datos<b>${miles(nd)}</b></span>` : '');
  }
  function filtrar(f){
    st.filtro = st.filtro === f ? null : f;
    mod.regiones.forEach((r, i) => paths[i].classList.toggle('dim', !!st.filtro && r.fam !== st.filtro));
    app.querySelectorAll('.mapa-ley-b').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === st.filtro)));
    const n = st.filtro ? mod.regiones.filter(r => r.fam === st.filtro).length : 0;
    $('#mapa-estado').textContent = st.filtro ? `Resaltados los ${miles(n)} ${mod.lugares} donde ${mod.gobierno ? 'gobierna ' + famCorto(st.filtro) : famCorto(st.filtro) + ' tiene más ' + mod.unidad}.` : 'Se muestran todos los partidos.';
  }
  let munDe = null;   // province whose municipalities fill the second list
  function opciones(){
    const el = $('#mapa-el'); el.innerHTML = mod.opciones.map(([k, t]) => `<option value="${esc(k)}">${esc(t)}</option>`).join(''); el.value = mod.el;
    $('#mapa-ir-t').textContent = mod.irA;
    const lista = mod.nivel === 'ayuntamientos' ? Object.entries(PROV_NOMBRE).sort((a, b) => a[1].localeCompare(b[1], 'es'))
      : mod.regiones.slice().sort((a, b) => a.lugar.localeCompare(b.lugar, 'es')).map(r => [r.id, r.lugar]);
    $('#mapa-ir').innerHTML = '<option value="">Toda España</option>' + lista.map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('');
    munDe = null; sincronizar();
  }
  function sincronizar(){
    const sel = $('#mapa-ir'), mun = $('#mapa-mun'), cm = $('#mapa-mun-c');
    if (mod.nivel !== 'ayuntamientos'){ cm.hidden = true; sel.value = st.id || ''; return; }
    sel.value = st.prov || ''; cm.hidden = !st.prov;
    if (st.prov && munDe !== st.prov){
      munDe = st.prov;
      mun.innerHTML = '<option value="">Elige un municipio</option>' + mod.regiones.filter(r => r.prov === st.prov && r.ix).sort((a, b) => a.n.localeCompare(b.n, 'es')).map(r => `<option value="${r.id}">${esc(r.n)}</option>`).join('');
    }
    mun.value = st.id && st.prov && st.id.startsWith(st.prov) ? st.id : '';
  }
  function guardarURL(){
    const p = new URLSearchParams();
    if (st.nivel !== 'general') p.set('nivel', st.nivel);
    if (mod && mod.el !== mod.opciones[0][0]) p.set('eleccion', mod.el);
    if (st.id) p.set('id', st.id);
    else if (st.nivel === 'ayuntamientos' && st.prov) p.set('prov', st.prov);
    if (st.may) p.set('mayoria', '1');
    const u = '/mapa/' + (String(p) ? '?' + p : '');
    if (location.pathname + location.search !== u) history.replaceState(null, '', u);
  }
  function chip(r){
    const c = $('#mapa-chip');
    if (!r){ c.hidden = true; return; }
    c.innerHTML = `<span><b>${esc(r.n)}</b> ${r.fam ? `<i style="background:${famColor(r.fam)}"></i>${esc(r.sig)}: ${r.abierto ? 'concejo abierto' : `${r.esc} de ${r.total}`}` : esc(r.nota || 'Sin datos')}</span><button type="button" class="btn ghost" data-mapa="ver">Ver más</button>`;
    c.hidden = false;
  }
  async function ficha(r){
    const n = ++fichaN;
    if (!r){ panel.innerHTML = mod.resumen(); return; }
    const h = mod.ficha(r);
    if (typeof h === 'string'){ panel.innerHTML = h; return; }
    panel.innerHTML = `<span class="eyebrow">${esc(PROV_NOMBRE[r.prov] || '')}</span><h2 id="mapa-panel-t" tabindex="-1">${esc(r.n)}</h2><p class="muted">Cargando el resultado…</p>`;
    try { const html = await h; if (n === fichaN) panel.innerHTML = html; }
    catch(e){ if (n === fichaN) panel.insertAdjacentHTML('beforeend', `<p class="small muted">${esc(e.message)}</p>`); }
  }
  function seleccionar(id, o = {}){
    const i = idx(id), r = i >= 0 ? mod.regiones[i] : null;
    st.id = r ? r.id : null;
    if (r && mod.nivel === 'ayuntamientos') st.prov = r.prov;
    $('#mapa-sel').setAttribute('d', r ? r.d : ''); $('#mapa-sel2').setAttribute('d', r ? r.d : '');
    if (r && o.zoom){
      const bb = caja(i);
      Z.encuadrar(bb, mod.nivel === 'ayuntamientos' ? .25 : .5);
    }
    sincronizar(); guardarURL(); ficha(r); chip(r); tablaDatos();
    if (o.anunciar !== false) $('#mapa-estado').textContent = r ? mapaTextoRegion(mod, r) : 'Resumen de toda España.';
    if (o.foco){ const t = panel.querySelector('h2'); if (t) t.focus({preventScroll: true}); }
  }
  function tablaDatos(){
    const box = $('#mapa-tabla'); if (!$('#mapa-datos').open || !mod) return;
    let rs = mod.regiones;
    if (mod.nivel === 'ayuntamientos'){
      if (!st.prov){ box.innerHTML = '<p class="small muted">Elige una provincia en la lista de arriba para ver la tabla de sus municipios.</p>'; return; }
      rs = rs.filter(r => r.prov === st.prov && r.ix);
    }
    rs = rs.slice().sort((a, b) => a.lugar.localeCompare(b.lugar, 'es'));
    box.innerHTML = `<div class="tablewrap"><table class="data"><caption class="vh">${esc(mod.leyenda)} · ${esc(mod.etiqueta)}</caption><thead><tr><th scope="col">${esc(mod.irA === 'Provincia' && mod.nivel === 'ayuntamientos' ? 'Municipio' : mod.irA)}</th><th scope="col">Candidatura con más ${mod.unidad}</th><th scope="col" class="n">${mayus(mod.unidad)}</th></tr></thead><tbody>
      ${rs.map(r => { const h = mod.enlace(r); return `<tr><td>${h ? `<a href="${h}">${esc(r.n)}</a>` : esc(r.n)}</td><td>${r.fam ? `<span class="sw" style="background:${famColor(r.fam)}"></span>${esc(r.sig)}${r.gob && r.persona ? `, ${esc(r.persona)}` : ''}${r.may && !r.abierto ? ' <span class="small muted">(mayoría absoluta)</span>' : ''}` : `<span class="muted">${esc(r.nota || 'Sin datos')}</span>`}</td><td class="n">${r.fam ? (r.abierto ? 'concejo abierto' : `${r.esc} de ${r.total}`) : '—'}</td></tr>`; }).join('')}</tbody></table></div>`;
  }
  async function cargar(o = {}){
    const n = ++cargaN, aviso = setTimeout(() => { $('#mapa-carga').hidden = false; }, 150);
    let m;
    try { m = await mapaNivel(st.nivel, st.el[st.nivel] || ''); }
    catch(e){ if (n === cargaN) panel.innerHTML = `<h2 id="mapa-panel-t" class="h3">No se pudo cargar el mapa</h2><p class="muted">${esc(e.message)}</p>`; return; }
    finally { clearTimeout(aviso); if (n === cargaN) $('#mapa-carga').hidden = true; }
    if (n !== cargaN || !svg.isConnected) return;
    const nuevo = !mod || mod.nivel !== m.nivel;
    mod = m; st.el[mod.nivel] = mod.el;
    if (nuevo) st.filtro = null;
    else if (st.filtro && !mod.regiones.some(r => r.fam === st.filtro)) st.filtro = null;
    app.querySelectorAll('.mapa-niveles [role="radio"]').forEach(b => { const on = b.dataset.nivel === mod.nivel; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; });
    dibujar(nuevo); opciones();
    hovI = -1; $('#mapa-hov').setAttribute('d', '');
    if (st.id && idx(st.id) < 0) st.id = null;
    seleccionar(st.id, {zoom: o.zoom, anunciar: o.anunciar});
    if (!st.id && o.caja) Z.encuadrar(o.caja, .85);
  }
  // inherit the selection when moving to a coarser level (municipality → province → community)
  function heredar(de, id, a){
    if (!id) return null;
    const prov = de === 'ayuntamientos' ? id.slice(0, 2) : (de === 'general' || de === 'provincias') && /^\d\d$/.test(id) ? id : null;
    if (a === 'general') return prov;
    if (a === 'provincias') return prov && !PROV_ISLAS.includes(prov) ? prov : null;
    if (a === 'comunidades') return prov ? (PROV_CCAA[prov] || null) : de === 'comunidades' ? id : null;
    return null;
  }
  async function cambiarNivel(nv){
    if (!mod || nv === st.nivel) return;
    const de = st.nivel, prev = st.id, i = idx(prev), bb = i >= 0 ? caja(i) : null;
    st.nivel = nv;
    st.id = heredar(de, prev, nv);
    if (nv === 'ayuntamientos') st.prov = prev && /^\d\d$/.test(prev) && (de === 'general' || de === 'provincias') ? prev : (de === 'ayuntamientos' ? st.prov : '');
    await cargar({caja: st.id ? null : bb});
  }

  // ---- events
  app.querySelector('.mapa-niveles').addEventListener('click', ev => { const b = ev.target.closest('[data-nivel]'); if (b) cambiarNivel(b.dataset.nivel); });
  $('#mapa-el').addEventListener('change', ev => { st.el[st.nivel] = ev.target.value; cargar({anunciar: false}).then(() => { $('#mapa-estado').textContent = `${mod.etiqueta}. ${mapaFraseCuentas(mod, mod.unidad)}`; }); });
  $('#mapa-ir').addEventListener('change', ev => {
    const v = ev.target.value;
    if (mod.nivel === 'ayuntamientos'){
      st.prov = v;
      if (st.id && !st.id.startsWith(v)) st.id = null;
      seleccionar(st.id, {anunciar: false});
      if (v){ Z.encuadrar(cajaProv(v), .9); $('#mapa-estado').textContent = `${PROV_NOMBRE[v]}: elige un municipio en la lista o púlsalo en el mapa.`; }
      else { Z.ir(1, 0, 0); $('#mapa-estado').textContent = 'Toda España.'; }
      return;
    }
    if (v) seleccionar(v, {zoom: true}); else { seleccionar(null); Z.ir(1, 0, 0); }
  });
  $('#mapa-mun').addEventListener('change', ev => { if (ev.target.value) seleccionar(ev.target.value, {zoom: true}); else seleccionar(null); });
  $('#mapa-datos').addEventListener('toggle', tablaDatos);
  $('#mapa-may').addEventListener('change', ev => {
    st.may = ev.target.checked;
    if (st.filtro && st.may && !mod.regiones.some(r => r.fam === st.filtro && r.may)) st.filtro = null;
    mod.regiones.forEach((r, i) => pintar(paths[i], r)); leyenda(); guardarURL();
    const n = mod.regiones.filter(r => r.may).length;
    $('#mapa-estado').textContent = st.may ? `Mayoría absoluta en ${miles(n)} de ${miles(mod.regiones.filter(r => r.fam).length)} ${mod.lugares}.` : mod.gobierno ? 'Se muestra el partido que gobierna en cada lugar.' : 'Se muestra la candidatura con más escaños en cada lugar.';
  });
  $('#mapa-ley').addEventListener('click', ev => { const b = ev.target.closest('[data-f]'); if (b) filtrar(b.dataset.f); });
  app.querySelector('.mapa-zoom').addEventListener('click', ev => {
    const b = ev.target.closest('[data-z]'); if (!b) return;
    if (b.dataset.z === 'todo') Z.ir(1, 0, 0);
    else Z.en(Z.z.W / 2, Z.z.H / 2, b.dataset.z === 'mas' ? 1.8 : 1 / 1.8);   // around the centre of the view
  });
  app.addEventListener('click', ev => {
    const b = ev.target.closest('[data-mapa]'); if (!b) return;
    if (b.dataset.mapa === 'resumen'){ seleccionar(null); $('#mapa-ir').focus(); }
    else if (b.dataset.mapa === 'leyenda'){ st.leyendaToda = !st.leyendaToda; leyenda(); const m = $('#mapa-ley .mapa-ley-mas'); if (m) m.focus(); }
    else if (b.dataset.mapa === 'ver'){ panel.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start'}); const t = panel.querySelector('h2'); if (t) t.focus({preventScroll: true}); }
  });
  svg.addEventListener('click', ev => {
    if (Z.z.arrastrado || !mod) return;
    const el = ev.target.closest('[data-i]'); if (!el) return;
    const i = +el.dataset.i, r = mod.regiones[i];
    if (mod.nivel === 'ayuntamientos' && pantalla(caja(i)) < 12){   // too small to aim at: show its province closer, with it selected
      seleccionar(r.id); Z.encuadrar(cajaProv(r.prov), .9); return;
    }
    seleccionar(r.id);
  });
  svg.addEventListener('pointerover', ev => {
    if (ev.pointerType !== 'mouse' || svg.classList.contains('arrastrando') || !mod) return;
    const el = ev.target.closest('[data-i]'); if (!el) return;
    const i = +el.dataset.i, r = mod.regiones[i];
    if (i !== hovI){ hovI = i; $('#mapa-hov').setAttribute('d', r.d); }
    showTip(ev, mapaTipHTML(mod, r) + (mod.nivel === 'ayuntamientos' && pantalla(caja(i)) < 12 ? '<br><span class="small">Pulsa para acercarte</span>' : ''));
  });
  svg.addEventListener('pointermove', ev => { if (!tip.hidden && ev.pointerType === 'mouse') moveTip(ev); });
  svg.addEventListener('pointerout', ev => { if (ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('[data-i]')) return; hovI = -1; $('#mapa-hov').setAttribute('d', ''); hideTip(); });
  svg.addEventListener('pointerleave', () => { hovI = -1; $('#mapa-hov').setAttribute('d', ''); hideTip(); });

  await cargar({zoom: !!st.id, anunciar: false});
  if (mod && !st.id && st.prov && mod.nivel === 'ayuntamientos') Z.encuadrar(cajaProv(st.prov), .9);
}

/* ================================================================ direcciones */
// Every view has a route key, as before ('mun-27028', 'congreso-simulador', 'comparar?s=…'), and a real address
// (/ayuntamiento/lugo/, /congreso/simulador/, /comparar/?s=…). Each address is a static page with its own title and
// text for search engines (scripts/build_dist.py); this script then draws the interactive view on top.
const SLUG_PROV = {"01": "alava", "02": "albacete", "03": "alicante", "04": "almeria", "05": "avila", "06": "badajoz", "07": "baleares", "08": "barcelona", "09": "burgos", "10": "caceres", "11": "cadiz", "12": "castellon", "13": "ciudad-real", "14": "cordoba", "15": "a-coruna", "16": "cuenca", "17": "girona", "18": "granada", "19": "guadalajara", "20": "gipuzkoa", "21": "huelva", "22": "huesca", "23": "jaen", "24": "leon", "25": "lleida", "26": "la-rioja", "27": "lugo", "28": "madrid", "29": "malaga", "30": "murcia", "31": "navarra", "32": "ourense", "33": "asturias", "34": "palencia", "35": "las-palmas", "36": "pontevedra", "37": "salamanca", "38": "santa-cruz-de-tenerife", "39": "cantabria", "40": "segovia", "41": "sevilla", "42": "soria", "43": "tarragona", "44": "teruel", "45": "toledo", "46": "valencia", "47": "valladolid", "48": "bizkaia", "49": "zamora", "50": "zaragoza", "51": "ceuta", "52": "melilla"};   // provincia → slug de su dirección; lo pone build_dist.py
const PROV_NOMBRE = {"01": "Araba/Álava", "02": "Albacete", "03": "Alicante/Alacant", "04": "Almería", "05": "Ávila", "06": "Badajoz", "07": "Illes Balears", "08": "Barcelona", "09": "Burgos", "10": "Cáceres", "11": "Cádiz", "12": "Castellón/Castelló", "13": "Ciudad Real", "14": "Córdoba", "15": "A Coruña", "16": "Cuenca", "17": "Girona", "18": "Granada", "19": "Guadalajara", "20": "Gipuzkoa", "21": "Huelva", "22": "Huesca", "23": "Jaén", "24": "León", "25": "Lleida", "26": "La Rioja", "27": "Lugo", "28": "Madrid", "29": "Málaga", "30": "Murcia", "31": "Navarra", "32": "Ourense", "33": "Asturias", "34": "Palencia", "35": "Las Palmas", "36": "Pontevedra", "37": "Salamanca", "38": "Santa Cruz de Tenerife", "39": "Cantabria", "40": "Segovia", "41": "Sevilla", "42": "Soria", "43": "Tarragona", "44": "Teruel", "45": "Toledo", "46": "Valencia/València", "47": "Valladolid", "48": "Bizkaia", "49": "Zamora", "50": "Zaragoza", "51": "Ceuta", "52": "Melilla"};
let MUN_SLUG = null;               // INE → slug (columna 7 de municipios.json en la web publicada)
function indexarSlugs(M){
  if (MUN_SLUG || !M || !Array.isArray(M.municipios)) return;
  MUN_SLUG = {}; M.municipios.forEach(r => { if (r[7]) MUN_SLUG[r[0]] = r[7]; });
  setTimeout(() => enlazar(document), 0);
}
const cargarSlugs = () => MUN_SLUG ? Promise.resolve() : load('municipios.json').then(() => {});
const LOCAL_URL = {dip: 'diputacion', cab: 'cabildo', con: 'consell', jjgg: 'juntas-generales'};
const PAG_FIJAS = {inicio: '/', congreso: '/congreso/', 'congreso-disolucion': '/congreso/disolucion/', 'congreso-simulador': '/congreso/simulador/',
  autonomias: '/autonomias/', locales: '/locales/', ayuntamientos: '/ayuntamientos/', historico: '/historico/', 
  comparar: '/comparar/', '29n': '/29n/', directo: '/29n/resultados/', fuentes: '/fuentes/', 'aviso-legal': '/aviso-legal/',
  privacidad: '/privacidad/', cookies: '/cookies/', mapa: '/mapa/', dhondt: '/calculadora-dhondt/'};
const esRuta = h => !!h && !/^(sec-|h-|app$|ck-|t-|enc-)/.test(h);   // anything else after # is an in-page anchor
// Route key → address (null if a municipality's address is not known yet)
function urlDe(h){
  h = String(h || '').replace(/^#/, '');
  if (!h) return '/';
  if (own(PAG_FIJAS, h)) return PAG_FIJAS[h];
  const el = v => v ? '?eleccion=' + encodeURIComponent(v) : '';
  const qs = () => '?' + h.split('?').slice(1).join('?');
  let m;
  if ((m = h.match(/^congreso-(\d{4}(?:-\d{2})?)$/))) return m[1] === ULT_GEN ? '/congreso/' : `/congreso/${m[1]}/`;
  if ((m = h.match(/^auto-([a-z-]+?)(?:\.(\d{4}-\d{2}-\d{2}))?$/))) return `/parlamento/${m[1]}/${el(m[2])}`;
  if ((m = h.match(/^(dip|cab|con|jjgg)-([a-z0-9-]+?)(?:\.(\d{4}))?$/))) return `/${LOCAL_URL[m[1]]}/${m[1] === 'dip' ? (own(SLUG_PROV, m[2]) || m[2]) : m[2]}/${el(m[3])}`;
  if ((m = h.match(/^mun-(\d{5})(?:\.(\d{4}))?$/))) return MUN_SLUG && own(MUN_SLUG, m[1]) ? `/ayuntamiento/${MUN_SLUG[m[1]]}/${el(m[2])}` : null;
  if ((m = h.match(/^prov-(\d{2})$/))) return own(SLUG_PROV, m[1]) ? `/provincia/${SLUG_PROV[m[1]]}/` : null;
  if (h.startsWith('ayuntamientos?')) return '/ayuntamientos/' + qs();
  if (h.startsWith('comparar?')) return '/comparar/' + qs();
  return null;
}
// Address of this page → route key (each static page names its view in <body data-ruta>)
function rutaActual(){
  const base = document.body.dataset.ruta || '404';
  const p = new URLSearchParams(location.search), e = p.get('eleccion');
  if (/^(auto|dip|cab|con|jjgg|mun)-/.test(base) && e && /^\d{4}(-\d{2}-\d{2})?$/.test(e)) return base + '.' + e;
  if (base === 'ayuntamientos' && p.get('q')) return 'ayuntamientos?q=' + encodeURIComponent(p.get('q'));
  if (base === 'comparar' && location.search.length > 1) return 'comparar' + location.search;
  if (base === 'encuesta' && p.get('prueba') === '1') return 'encuesta-prueba';
  return base;
}
// Go to a view: same page with other options → no reload; another page → load it
async function irA(h, reemplazar){
  h = String(h || '').replace(/^#/, '');
  let u = urlDe(h);
  if (!u && /^mun-/.test(h)){ try { await cargarSlugs(); } catch(e){} u = urlDe(h); }
  if (!u){ if (reemplazar){ history.replaceState(null, '', location.pathname + location.search); return route(); } return; }
  const d = new URL(u, location.origin);
  if (d.pathname === location.pathname){
    history[reemplazar ? 'replaceState' : 'pushState'](null, '', d.pathname + d.search);
    return route();
  }
  if (reemplazar) location.replace(d.href); else location.assign(d.href);
}
// Links drawn with #ruta get their real address (so they can be opened in a new tab and followed by search engines)
let tEnlaces = 0;
function enlazar(root){
  root.querySelectorAll('a[href^="#"]').forEach(a => {
    const h = decodeURIComponent(a.getAttribute('href').slice(1));
    if (!esRuta(h)) return;
    const u = urlDe(h); if (u) a.setAttribute('href', u);
  });
}
document.addEventListener('click', ev => {
  if (ev.defaultPrevented || ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) return;
  const a = ev.target.closest('a[href]'); if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
  const href = a.getAttribute('href');
  if (href.startsWith('#')){ const h = decodeURIComponent(href.slice(1)); if (esRuta(h)){ ev.preventDefault(); irA(h); } return; }
  const d = new URL(a.href, location.href);
  if (d.origin === location.origin && d.pathname === location.pathname && d.search !== location.search && !d.hash){
    ev.preventDefault(); history.pushState(null, '', d.pathname + d.search); route();
  }
});

/* ================================================================ router */
async function dispatch(h){
  let m;
  if (h === '404') return notFound();
  if (!h || h === 'inicio') return viewInicio();
  if (h === 'congreso'){ setTitle('Congreso'); return viewCongreso('ult'); }
  if (h === 'congreso-disolucion'){ setTitle('Congreso al disolverse'); return viewCongreso('disolucion'); }
  if (h === 'congreso-simulador'){ setTitle('Simulador de pactos'); return viewCongreso('simulador'); }
  if ((m = h.match(/^congreso-(\d{4}(?:-\d{2})?)$/))){ setTitle('Congreso ' + m[1]); return viewCongreso('hist', m[1]); }
  if (h === 'autonomias'){ setTitle('Autonomías'); return viewAutonomias(); }
  if ((m = h.match(/^auto-([a-z-]+?)(?:\.(\d{4}-\d{2}-\d{2}))?$/))) return viewAutonomia(m[1], m[2]);
  if (h === 'locales'){ setTitle('Diputaciones y cabildos'); return viewLocales(); }
  if ((m = h.match(/^(dip|cab|con|jjgg)-([a-z0-9-]+?)(?:\.(\d{4}))?$/))) return viewLocal(m[1], m[2], m[3]);
  if (h === 'ayuntamientos' || h.startsWith('ayuntamientos?')){ setTitle('Ayuntamientos'); return viewAyuntamientos(new URLSearchParams(h.split('?')[1] || '').get('q') || ''); }
  if ((m = h.match(/^mun-(\d{5})(?:\.(\d{4}))?$/))) return viewMunicipio(m[1], m[2]);
  if (h === 'historico'){ setTitle('Histórico'); return viewHistorico(); }
  if (h === 'encuesta' || h === 'encuesta-prueba'){ setTitle('Resultados del 29-N'); return viewDirecto(); }   // la encuesta terminó
  if (h === 'comparar' || h.startsWith('comparar?')) return viewComparar(h.slice(9));
  if (h === '29n') return view29N();
  if (h === 'dhondt'){ setTitle("Calculadora D'Hondt"); return viewDhondt(); }
  if (h === 'fuentes'){ setTitle('Fuentes y metodología'); return viewFuentes(); }
  if ((m = h.match(/^prov-(\d{2})$/))) return viewProvincia(m[1]);
  if (h === 'programas') return view29N();   // los programas eran de la campaña
  if (h === 'directo'){ setTitle('Resultados del 29-N'); return viewDirecto(); }
  if (h === 'mapa') return viewMapa();
  if (LEGAL_PAGS.some(x => x[0] === h)) return viewLegal(h);
  return notFound();
}
const NAV = {inicio: 'inicio', '29n': '29n', congreso: 'congreso', disolucion: 'congreso', simulador: 'congreso', auto: 'autonomias', autonomias: 'autonomias', locales: 'locales', dip: 'locales', cab: 'locales', con: 'locales', jjgg: 'locales', ayuntamientos: 'ayuntamientos', mun: 'ayuntamientos', historico: 'historico', comparar: 'comparar', fuentes: 'fuentes', aviso: 'fuentes', privacidad: 'fuentes', cookies: 'fuentes', encuesta: 'encuesta', programas: '29n', directo: '29n', mapa: 'mapa', dhondt: '29n'};
const $mast = document.querySelector('.mast'), $menu = document.getElementById('menu-btn');
function cerrarMenu(){ $mast.classList.remove('open'); $menu.setAttribute('aria-expanded', 'false'); }
$menu.addEventListener('click', () => { const abrir = !$mast.classList.contains('open'); $mast.classList.toggle('open', abrir); $menu.setAttribute('aria-expanded', String(abrir)); });
document.getElementById('nav').addEventListener('click', ev => { if (ev.target.closest('a')) cerrarMenu(); });
document.getElementById('saltar').addEventListener('click', ev => { ev.preventDefault(); cerrarMenu(); app.focus(); });
document.getElementById('promo-x').addEventListener('click', () => { store.set(PROMO_KEY, hoyISO()); document.getElementById('promo').hidden = true; app.focus({preventScroll: true}); });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && $mast.classList.contains('open')){ cerrarMenu(); $menu.focus(); return; }
  // radio groups made of buttons (Sí / Abs. / No, métricas…): arrows move the choice, like native radios
  const b = ev.target.closest && ev.target.closest('[role="radiogroup"] > [role="radio"]'); if (!b) return;
  const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[ev.key]; if (!d) return;
  const all = [...b.parentElement.querySelectorAll(':scope > [role="radio"]:not(:disabled)')];
  const n = all[(all.indexOf(b) + d + all.length) % all.length];
  ev.preventDefault(); n.focus(); n.click();
});
// Tables and timelines wider (or, with a maximum height, taller) than their box scroll: make them reachable and
// scrollable from the keyboard.
function marcarDesplazables(){
  app.querySelectorAll('.tablewrap, .tl-wrap').forEach(el => {
    const ancho = el.scrollWidth > el.clientWidth + 1, alto = el.scrollHeight > el.clientHeight + 1, desborda = ancho || alto;
    if (desborda && el.getAttribute('role') !== 'region'){
      // named after the closest heading before it (each scrolling region needs its own name)
      const h = [...app.querySelectorAll('h1, h2, h3, summary')].filter(x => x.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING).pop();
      el.tabIndex = 0; el.setAttribute('role', 'region');
      const cap = el.querySelector('caption');
      el.setAttribute('aria-label', (cap ? cap.textContent.trim() : h ? h.textContent.trim() : 'Tabla de datos') + (ancho ? ' (se desplaza en horizontal)' : ' (se desplaza)'));
    } else if (!desborda && el.getAttribute('role') === 'region'){
      el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label');
    }
  });
}
let tDesplaza = 0;
const programarDesplazables = () => { clearTimeout(tDesplaza); tDesplaza = setTimeout(marcarDesplazables, 150); };
new MutationObserver(programarDesplazables).observe(app, {childList: true, subtree: true, attributes: true, attributeFilter: ['open']});
addEventListener('resize', programarDesplazables);
let lastHash = null, primeraVista = true;
async function route(){
  // an old address with # (pactometro.es/#encuesta, pactometro.es/#mun-27028): go to its own page
  const viejo = decodeURIComponent(location.hash.slice(1));
  if (esRuta(viejo)) return irA(viejo, true);
  const h = rutaActual();
  const key = NAV[(h || 'inicio').split(/[-.?]/)[0]] || '';
  document.querySelectorAll('.nav a').forEach(a => { if (a.dataset.nav === key) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  cerrarMenu();
  hideTip();
  pararCuenta();
  pararDirecto();
  actualizarNavEncuesta();
  actualizarPromo(h);
  const sameView = lastHash !== null && (lastHash.split('.')[0] === h.split('.')[0] || (lastHash.startsWith('comparar') && h.startsWith('comparar')));
  lastHash = h;
  app.className = 'wrap';
  try { await dispatch(h); }
  catch(e){ app.className = 'wrap'; app.innerHTML = `<div class="error"><h1 class="h3" style="font-size:24px">No se pudieron cargar los datos</h1><p class="muted">${esc(e.message)}</p></div>`; }
  enlazar(document);
  const ancla = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (ancla) ancla.scrollIntoView();           // /29n/#sec-fuentes: the section exists only once the view is drawn
  else if (!sameView){
    window.scrollTo(0, 0);
    // after moving to another page, put keyboard and screen-reader focus on its title
    if (!primeraVista){ const t = app.querySelector('h1'); if (t){ t.tabIndex = -1; t.focus({preventScroll: true}); } else app.focus({preventScroll: true}); }
  }
  primeraVista = false;
}
// Aviso de cookies: Aceptar y Rechazar en la primera capa, con el mismo peso; Configurar abre las dos categorías.
const $ck = document.getElementById('ck');
let ckVolver = null;
function ajustarHuecoCk(){ document.body.style.paddingBottom = $ck.hidden ? '' : $ck.offsetHeight + 'px'; }
function abrirAvisoCookies(configurar, desde){
  ckVolver = desde || null;
  const c = leerConsentimiento();
  $ck.querySelector('#ck-pref').checked = !!(c && c.pref);
  $ck.classList.toggle('cfg', !!configurar);
  $ck.querySelector('#ck-cfg').hidden = !configurar;
  $ck.querySelector('[data-ck="guardar"]').hidden = !configurar;
  $ck.querySelector('[data-ck="cfg"]').hidden = !!configurar;
  $ck.querySelector('[data-ck="cfg"]').setAttribute('aria-expanded', String(!!configurar));
  $ck.hidden = false; ajustarHuecoCk();
  if (desde) $ck.querySelector(configurar ? '#ck-pref' : '#ck-t').focus();
}
function cerrarAvisoCookies(){
  const dentro = $ck.contains(document.activeElement);
  $ck.hidden = true; ajustarHuecoCk();
  if (ckVolver && ckVolver.isConnected) ckVolver.focus(); else if (dentro) app.focus({preventScroll: true});
  ckVolver = null;
  const est = document.getElementById('ck-estado'); if (est) est.textContent = textoConsentimiento();
}
function textoConsentimiento(){
  const c = leerConsentimiento();
  if (!c) return 'Todavía no has elegido: solo se guardan los datos necesarios.';
  const f = new Date(c.fecha).toLocaleDateString('es-ES', {day: 'numeric', month: 'long', year: 'numeric'});
  return c.pref ? `Aceptaste guardar tus preferencias el ${f}.` : `Rechazaste guardar tus preferencias el ${f}: solo se guardan los datos necesarios.`;
}
$ck.addEventListener('click', ev => {
  const b = ev.target.closest('[data-ck]'); if (!b) return;
  const a = b.dataset.ck;
  if (a === 'si' || a === 'no'){ guardarConsentimiento(a === 'si'); cerrarAvisoCookies(); }
  else if (a === 'guardar'){ guardarConsentimiento($ck.querySelector('#ck-pref').checked); cerrarAvisoCookies(); }
  else if (a === 'cfg'){ abrirAvisoCookies(true, ckVolver); $ck.querySelector('#ck-pref').focus(); }
});
document.addEventListener('click', ev => { const b = ev.target.closest('[data-ck-abrir]'); if (b) abrirAvisoCookies(true, b); });
if (window.ResizeObserver) new ResizeObserver(ajustarHuecoCk).observe($ck);
if (!leerConsentimiento()) abrirAvisoCookies(false);

window.addEventListener('hashchange', () => { const h = decodeURIComponent(location.hash.slice(1)); if (esRuta(h)) irA(h, true); });
window.addEventListener('popstate', route);
new MutationObserver(() => { clearTimeout(tEnlaces); tEnlaces = setTimeout(() => enlazar(document), 0); }).observe(document.body, {childList: true, subtree: true});
{ const up = document.getElementById('actualizado'); if (up) up.innerHTML = `. Actualizado el <time datetime="${ACTUALIZADO_ISO}">${ACTUALIZADO}</time>`; }
Promise.all([load('resumen.json').then(R => { FAM = R.familias; }).catch(() => {}), sincronizarReloj()]).finally(route);
