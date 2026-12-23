/* Compone l'app partendo dai pezzi nella cartella sorgente/.
   - index.html  = sorgente/pagina.html, dove ogni riga  @@percorso@@  diventa il contenuto di sorgente/percorso
   - desktop.html = index.html + il livello per computer (desktop/desk.css e desk.js, più il disegno Stadio in desktop/stadio.css e stadio.js)
   L'app pubblicata resta un file unico (si aggiorna sul telefono tutta insieme), ma si modifica a pezzi.
   Uso:  node strumento_componi.js            scrive index.html e desktop.html
         node strumento_componi.js --controlla  dice solo se i due file sono aggiornati (esce con 1 se no) */
const fs = require('fs'), path = require('path');
const R = __dirname, rd = p => fs.readFileSync(path.join(R, p), 'utf8');
function componi() {
  const pag = rd('sorgente/pagina.html').split('\n'), out = [];
  for (let i = 0; i < pag.length; i++) {
    const m = pag[i].match(/^@@(.+)@@$/);
    if (m) { const t = rd(path.join('sorgente', m[1])); out.push(t.endsWith('\n') ? t.slice(0, -1) : t); } else out.push(pag[i]);
  }
  const index = out.join('\n');
  // versione per computer: niente rimando al telefono, niente aspetto del telefono, più il livello desktop
  let d = index.replace(/<script>\/\*desk-redirect[\s\S]*?\/\*\/desk-redirect\*\/<\/script>\n?/, '').replace(/<script>\/\*nuovo-aspetto[\s\S]*?\/\*\/nuovo-aspetto\*\/<\/script>\n?/, '');
  // il computer usa i suoi caratteri, il telefono solo Archivo
  d = d.replace(/<!--caratteri-->[\s\S]*?<!--\/caratteri-->/, () => '<link rel="preload" href="Inter-Regular.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="Tabellone-Bold.woff" as="font" type="font/woff" crossorigin><link rel="preload" href="Inter-SemiBold.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="Inter-Bold.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="InterDisplay-ExtraBold.woff2" as="font" type="font/woff2" crossorigin>').replace(/@font-face\{font-family:"Archivo"[^}]*\}/, '');
  const i = d.lastIndexOf('</style>'); d = d.slice(0, i) + '\n' + rd('desktop/desk.css') + rd('desktop/stadio.css') + rd('desktop/scorri.css') + rd('desktop/pagine.css') + d.slice(i);
  const end = '\n})();\n</script>', k = d.lastIndexOf(end); d = d.slice(0, k) + '\n' + rd('desktop/desk.js') + rd('desktop/stadio.js') + rd('desktop/stoffa.js') + rd('desktop/scorri.js') + rd('desktop/pagine.js') + d.slice(k);
  d = d.replace(/<title>([^<]*)<\/title>/, (a, t) => '<title>' + t + ' · Desktop</title>');
  return { index, desktop: d };
}
module.exports = { componi };
if (require.main === module) {
  const c = componi(), ctrl = process.argv.includes('--controlla');
  const ok = [['index.html', c.index], ['desktop.html', c.desktop]].map(([f, t]) => {
    const now = fs.existsSync(path.join(R, f)) ? rd(f) : '';
    if (ctrl) { if (now !== t) console.log(f + ' NON è aggiornato: lancia  node strumento_componi.js'); return now === t; }
    fs.writeFileSync(path.join(R, f), t); console.log(f + ' composto: ' + Math.round(t.length / 1024) + ' KB'); return true; });
  if (ctrl) { if (ok.every(Boolean)) console.log('index.html e desktop.html sono aggiornati'); else process.exit(1); }
}
