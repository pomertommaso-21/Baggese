/* Compone l'app partendo dai pezzi nella cartella sorgente/.
   - index.html   = sorgente/pagina.html, dove ogni riga  @@percorso@@  diventa il contenuto di sorgente/percorso
   - desktop.html = la stessa pagina senza le parti del solo telefono (righe  @@telefono percorso@@ ; quelle  @@computer percorso@@  entrano solo qui) più il livello per computer (cartella desktop/)
   L'app pubblicata resta un file unico (si aggiorna sul telefono tutta insieme), ma si modifica a pezzi.
   I pezzi sono commentati e leggibili; i due file composti escono alleggeriti: senza commenti e senza spazi inutili.
   Uso:  node strumento_componi.js            scrive index.html e desktop.html
         node strumento_componi.js --controlla  dice solo se i due file sono aggiornati (esce con 1 se no) */
const fs = require('fs'), path = require('path');
const R = __dirname, rd = p => fs.readFileSync(path.join(R, p), 'utf8');

/* ---------- alleggerimento ---------- */
/* legge una stringa da t[i] (che è la virgoletta) e dice dove finisce */
function finoVirgoletta(t, i) { const q = t[i]; for (i++; i < t.length; i++) { if (t[i] === '\\') i++; else if (t[i] === q) return i + 1; } return t.length; }
/* stile: via commenti e spazi. "scarta" dice quali selettori togliere */
function stile(t, scarta) {
  // 1. testo senza commenti, con stringhe e url messe da parte
  const S = []; let s = '';
  for (let i = 0; i < t.length;) {
    if (t[i] === '/' && t[i + 1] === '*') { i = t.indexOf('*/', i + 2) + 2; s += ' '; continue; }
    if (t[i] === '"' || t[i] === "'") { const j = finoVirgoletta(t, i); S.push(t.slice(i, j)); s += '\u0001' + (S.length - 1) + '\u0002'; i = j; continue; }
    if (t.startsWith('url(', i) && t[i + 4] !== '"' && t[i + 4] !== "'") { const j = t.indexOf(')', i) + 1; S.push(t.slice(i, j)); s += '\u0001' + (S.length - 1) + '\u0002'; i = j; continue; }
    s += t[i++]; }
  const sel = x => x.trim().replace(/\s+/g, ' ').replace(/ ?, ?/g, ',').replace(/ ?> ?/g, '>');
  const dividi = x => { const o = []; let d = 0, b = ''; for (const c of x) { if (c === '(' || c === '[') d++; if (c === ')' || c === ']') d--; if (c === ',' && !d) { o.push(b); b = ''; } else b += c; } o.push(b); return o; };
  const dich = x => dividiPV(x).map(q => { q = q.trim().replace(/\s+/g, ' '); const k = q.indexOf(':'); if (k < 0) return q; const v = q.slice(k + 1).trim().replace(/ ?, ?/g, ',').replace(/ ?!important/g, '!important'); return q.slice(0, k).trim() + ':' + v; }).filter(Boolean).join(';');
  function dividiPV(x) { const o = []; let d = 0, b = ''; for (const c of x) { if (c === '(') d++; if (c === ')') d--; if (c === ';' && !d) { o.push(b); b = ''; } else b += c; } o.push(b); return o; }
  // 2. blocchi, anche uno dentro l'altro
  function blocchi(x, chiavi) { let o = '', i = 0, b = '';
    while (i < x.length) { const c = x[i];
      if (c === ';' && b.trim()[0] === '@') { o += b.trim() + ';'; b = ''; i++; continue; }
      if (c !== '{') { b += c; i++; continue; }
      let d = 1, j = i + 1; while (d && j < x.length) { if (x[j] === '{') d++; else if (x[j] === '}') d--; j++; }
      const testa = b.trim(), corpo = x.slice(i + 1, j - 1); b = ''; i = j;
      if (testa[0] === '@' && !/^@(font-face|page)/.test(testa)) { const k = blocchi(corpo, /keyframes/.test(testa)); if (k) o += testa.replace(/\s+/g, ' ').replace(/ ?, ?/g, ',') + '{' + k + '}'; continue; }
      const L = chiavi || testa[0] === '@' ? [testa] : dividi(testa).filter(q => !scarta || !scarta(q)), D = dich(corpo);
      if (L.length && D) o += L.map(sel).join(',') + '{' + D + '}'; }
    return o; }
  return blocchi(s, false).replace(/\u0001(\d+)\u0002/g, (a, n) => S[n]); }
/* codice: via commenti e spazi che non servono. I nomi restano quelli dei pezzi, così un errore si ritrova */
function codice(t) {
  const P = /^(return|typeof|case|in|of|delete|void|throw|new|else|do|instanceof|yield|await)$/, id = c => /[\w$\u0080-\uffff]/.test(c || '');
  let o = '', i = 0, nl = false, sp = false, ultimo = ''; const pila = [];
  /* aggiunge un pezzo, rimettendo fra lui e il precedente solo lo spazio o l'a capo che serve */
  const metti = x => { if (o) { const a = o[o.length - 1], b = x[0], due = o.slice(-2);
      if (nl) { if (!((/[{;,(\[=&|?:*<>!~^%]/.test(a) && ultimo !== 'regex') || (/[+\-]/.test(a) && due !== '++' && due !== '--') || /[)\],;.?:&|=}]/.test(b))) o += '\n'; }
      else if (sp && ((id(a) && id(b)) || (/[+\-]/.test(a) && a === b) || (a === '/' && b === '/'))) o += ' '; }
    o += x; nl = sp = false; };
  while (i < t.length) { const c = t[i], n = t[i + 1];
    if (c === '\n') { nl = true; i++; continue; } if (/\s/.test(c)) { sp = true; i++; continue; }
    if (c === '/' && n === '/') { i = t.indexOf('\n', i); if (i < 0) i = t.length; continue; }
    if (c === '/' && n === '*') { const j = t.indexOf('*/', i + 2) + 2; if (t.slice(i, j).includes('\n')) nl = true; else sp = true; i = j; continue; }
    if (c === '"' || c === "'") { const j = finoVirgoletta(t, i); metti(t.slice(i, j)); ultimo = 'valore'; i = j; continue; }
    if (c === '`') { let j = i + 1, d = 0; for (; j < t.length; j++) { if (t[j] === '\\') { j++; continue; } if (!d && t[j] === '`') break; if (t[j] === '$' && t[j + 1] === '{') { d++; j++; } else if (d && t[j] === '}') d--; } metti(t.slice(i, j + 1)); ultimo = 'valore'; i = j + 1; continue; }
    if (c === '/' && ultimo !== 'valore') { let j = i + 1, k = false; for (; j < t.length; j++) { if (t[j] === '\\') { j++; continue; } if (t[j] === '[') k = true; else if (t[j] === ']') k = false; else if (t[j] === '/' && !k) break; } j++; while (/[a-z]/.test(t[j] || '')) j++; metti(t.slice(i, j)); ultimo = 'valore'; i = j; continue; }
    if (id(c)) { let j = i; while (id(t[j]) || (t[j] === '.' && /^\d/.test(t.slice(i, j)) && /\d/.test(t[j + 1] || ''))) j++; const w = t.slice(i, j); metti(w); ultimo = P.test(w) ? 'parola' : 'valore'; i = j; continue; }
    /* dopo la parentesi di un if o di un while una barra apre un'espressione regolare, dopo le altre è una divisione */
    if (c === '(') pila.push(/(^|[^\w$.])(if|while|for|with)$/.test(o.slice(-7))); metti(c); if (c === ')') ultimo = pila.pop() ? 'segno' : 'valore'; else ultimo = c === ']' ? 'valore' : 'segno'; i++; }
  return o; }
const pagina = (h, scarta) => h.replace(/<!--[\s\S]*?-->\n?/g, '').replace(/<style>([\s\S]*?)<\/style>/g, (a, t) => '<style>' + stile(t, scarta) + '</style>').replace(/<script>([\s\S]*?)<\/script>/g, (a, t) => { const c = codice(t); new Function(c); /* se l'alleggerimento rompe qualcosa ci si ferma qui */ return '<script>' + c + '</script>'; });

/* ---------- composizione ---------- */
function componi(leggeri = true) {
  const monta = telefono => rd('sorgente/pagina.html').split('\n').map(r => { const m = r.match(/^@@(?:(telefono|computer) )?(.+)@@$/); return !m ? r : m[1] && (m[1] === 'telefono') !== telefono ? null : rd(path.join('sorgente', m[2])).replace(/\n$/, ''); }).filter(r => r !== null).join('\n');
  const index = monta(true);
  // versione per computer: niente rimando al telefono, niente aspetto del telefono, più il livello desktop
  let d = monta(false).replace(/<script>\/\*desk-redirect[\s\S]*?\/\*\/desk-redirect\*\/<\/script>\n?/, '').replace(/<script>\/\*nuovo-aspetto[\s\S]*?\/\*\/nuovo-aspetto\*\/<\/script>\n?/, '');
  // il computer usa i suoi caratteri, il telefono solo Archivo
  d = d.replace(/<!--caratteri-->[\s\S]*?<!--\/caratteri-->/, () => '<link rel="preload" href="Inter-Regular.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="Tabellone-Bold.woff" as="font" type="font/woff" crossorigin><link rel="preload" href="Inter-SemiBold.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="Inter-Bold.woff2" as="font" type="font/woff2" crossorigin><link rel="preload" href="InterDisplay-ExtraBold.woff2" as="font" type="font/woff2" crossorigin>').replace(/@font-face\{font-family:"Archivo"[^}]*\}/, '');
  const i = d.lastIndexOf('</style>'); d = d.slice(0, i) + '\n' + rd('desktop/desk.css') + rd('desktop/stadio.css') + rd('desktop/scorri.css') + rd('desktop/pagine.css') + d.slice(i);
  const end = '\n})();\n</script>', k = d.lastIndexOf(end); d = d.slice(0, k) + '\n' + rd('desktop/desk.js') + rd('desktop/stadio.js') + rd('desktop/stoffa.js') + rd('desktop/scorri.js') + rd('desktop/pagine.js') + d.slice(k);
  d = d.replace(/<title>([^<]*)<\/title>/, (a, t) => '<title>' + t + ' · Desktop</title>');
  if (!leggeri) return { index, desktop: d };
  /* sul computer le classi del telefono non ci sono mai: i loro selettori non servono */
  const soloTelefono = q => /:root(\.(uno|nv|g\d|bl)\b|:not\(\.dk\))/.test(q);
  return { index: pagina(index), desktop: pagina(d, soloTelefono) };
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
