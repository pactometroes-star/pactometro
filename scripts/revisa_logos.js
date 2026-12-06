// Revisión de logos: cuántas candidaturas reciben cada uno y qué logos de partidos de un solo territorio salen fuera de él
// (municipales, municipales del 29-N y mapa de alcaldes). Uso: node scripts/revisa_logos.js  (solo deben salir PNV y EH Bildu en el Condado de Treviño, provincia 09)
const fs = require('fs'), path = require('path');
globalThis.nice = s => s;
const src = fs.readFileSync('/home/claude/site/src/pactometro.html', 'utf8');
const js = src.split('<script>')[1].split('</script>')[0];
const trozo = (ini, fin) => { const i = js.indexOf(ini); const j = js.indexOf(fin, i); return js.slice(i, j + fin.length); };
globalThis.LOGOS = JSON.parse(fs.readFileSync('/home/claude/site/logos/logos.json', 'utf8'));
eval(trozo('const SIG_FIX', '};').replace('const SIG_FIX', 'globalThis.SIG_FIX'));
eval(trozo('function niceSig', '\n}').replace('function niceSig', 'globalThis.niceSig = function'));
eval(trozo('const LOGO_SIG = {', '};').replace('const LOGO_SIG', 'globalThis.LOGO_SIG'));
eval(trozo('const MAYUS', ';').replace('const MAYUS', 'globalThis.MAYUS'));
eval(trozo('const COALICION', ';').replace('const COALICION', 'globalThis.COALICION'));
eval(trozo('const LOGO_PROV_AND', ';').replace('const LOGO_PROV_AND', 'globalThis.LOGO_PROV_AND'));
eval(trozo('const IU_AND_SIG', ';').replace('const IU_AND_SIG', 'globalThis.IU_AND_SIG'));
eval(trozo('const LOGO_REGLAS = [', '\n];').replace('const LOGO_REGLAS', 'globalThis.LOGO_REGLAS'));
eval(trozo('const LOGO_NOM = {', '\n};').replace('const LOGO_NOM', 'globalThis.LOGO_NOM'));
eval(trozo('function logoDe', '\n}').replace('function logoDe', 'globalThis.logoDe = function'));
const CAT = ['08','17','25','43'], AND = ['04','11','14','18','21','23','29','41'];
const TER = {'coalicion-canaria': ['35','38'], upn: ['31'], erc: [...CAT, '07', '03', '12', '46'], junts: CAT, psc: CAT, bng: ['15','27','32','36'],
  'eaj-pnv': ['01','20','48','31'], 'eh-bildu': ['01','20','48','31'], compromis: ['03','12','46'], 'adelante-andalucia': ['04','11','14','18','21','23','29','41'],
  'mas-madrid': ['28'], 'democracia-ourensana': ['32'], 'comuns-sumar': CAT, 'alianca-catalana': CAT, cup: [...CAT, '03', '12', '46', '07'], 'nueva-canarias': ['35', '38'], asg: ['38'], ahi: ['38'], 'celanova-decide': ['32'], 'compostela-aberta': ['15'],
  'por-andalucia': AND, 'iu-andalucia': AND, 'partido-andalucista': AND, 'andalucia-por-si': AND};
const fuera = {}, cuenta = {};
const anota = (id, prov, txt) => { if (!id) return; cuenta[id] = (cuenta[id] || 0) + 1; if (TER[id] && !TER[id].includes(prov)) { const k = `${id} | prov ${prov} | ${txt}`; fuera[k] = (fuera[k] || 0) + 1; } };
for (const base of ['mun', 'mun29n']) {
  const dir = '/home/claude/site/data/' + base;
  for (const f of fs.readdirSync(dir)) {
    const D = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')), prov = f.slice(0, 2);
    const visita = x => { if (Array.isArray(x)) { if (x.length >= 4 && x.slice(0, 4).every(v => typeof v === 'string')) anota(logoDe({sig: x[0], nom: x[1], fam: x[3]}), prov, `${base} ${x[0]} | ${x[1]}`); x.forEach(visita); } else if (x && typeof x === 'object') Object.values(x).forEach(visita); };
    visita(D);
  }
}
const mdir = '/home/claude/site/data/mapa';
for (const f of fs.readdirSync(mdir).filter(f => /^alc-/.test(f))) {
  const D = JSON.parse(fs.readFileSync(path.join(mdir, f), 'utf8'));
  for (const [ine, l] of Object.entries(D.m)) for (const [li] of l) { const [sig, fam] = D.l[li]; anota(logoDe({sig: niceSig(sig), fam, prov: ine.slice(0, 2)}), ine.slice(0, 2), `${f} ${sig} (${ine})`); }
}
console.log(cuenta);
Object.entries(fuera).sort().forEach(([k, n]) => console.log(n, k));
