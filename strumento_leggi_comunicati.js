// Legge i comunicati ufficiali della Delegazione di Milano dalla pagina crlombardia.it/comunicati (filtro Milano), nel browser dell'utente.
// 1) incolla tutto in quella pagina; 2) await LEGGICU(28) avvia la lettura dal n. 28 in poi, un comunicato alla volta con pause;
// 3) __C.st / __C.fine dicono a che punto è; 4) RIGHECU() dà il testo da salvare per strumento_comunicato.py; CORTECU() i ricorsi e le rettifiche da guardare a mano.
window.__C = { L: [], T: {}, st: '', fine: false, err: [] };
window.LEGGICU = async da => {
  const V = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/', pj = await import(V + 'pdf.min.mjs');
  pj.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([`import "${V}pdf.worker.min.mjs"`], { type: 'text/javascript' }));
  const M = 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split(' '), S = {}, z = ms => new Promise(r => setTimeout(r, ms));
  document.querySelectorAll('a[href*="/documenti/"]').forEach(a => { const m = /COMUNICATO UFFICIALE N°\s*(\d+) Milano (\d+) (\w+) (\d{4})/i.exec(a.innerText.replace(/\s+/g, ' ')); if (m && +m[1] >= da) S[m[1]] = { n: +m[1], d: m[4] + '-' + String(M.indexOf(m[3].toLowerCase()) + 1).padStart(2, 0) + '-' + m[2].padStart(2, 0), u: a.href }; });
  __C.L = Object.values(S).sort((a, b) => a.n - b.n); __C.fine = false;
  (async () => { for (const x of __C.L) { __C.st = 'n. ' + x.n; try {
      const dd = new DOMParser().parseFromString(await (await fetch(x.u)).text(), 'text/html'), P = [...dd.querySelectorAll('a')].map(a => a.getAttribute('href') || '').filter(h => /storage\/uploads\/files\/\d+\/.*\.pdf$/i.test(h));
      const pdf = P.find(h => /comunicato/i.test(decodeURIComponent(h))) || P[0]; await z(2500);
      const doc = await pj.getDocument({ data: await (await fetch(new URL(pdf, location.origin))).arrayBuffer() }).promise, pg = [];
      for (let i = 1; i <= doc.numPages; i++) { const c = await (await doc.getPage(i)).getTextContent(); let s = '', y = null; for (const t of c.items) { const q = Math.round(t.transform[5]); if (y !== null && Math.abs(q - y) > 3) s += '\n'; s += t.str; y = q; } pg.push(s); }
      __C.T[x.n] = pg.join('\n'); } catch (e) { __C.err.push(x.n + ': ' + e.message); } await z(4000); } __C.fine = true; })();
  return __C.L.map(x => x.n + ' ' + x.d).join(', ');
};
const SEZ = t => { const o = { S: [], T: [] }; let c = null; for (const l of t.split('\n')) { const s = l.trim(); if (/\.{4,}/.test(s) || /^\d+ *\/ *\d+$/.test(s)) continue; if (s === 'SECONDA CATEGORIA MILANO') { c = 'S'; continue; } if (s === 'TERZA CATEGORIA MILANO') { c = 'T'; continue; } if (/^(JUNIORES|ALLIEVI|GIOVANISSIMI|UNDER|ESORDIENTI|PULCINI|CALCIO A 5|ATTIVIT)/.test(s)) c = null; if (c) o[c].push(s); } return o; };
const NUM = { UNA: 1, DUE: 2, TRE: 3, QUATTRO: 4, CINQUE: 5, SEI: 6, SETTE: 7, OTTO: 8, NOVE: 9, DIECI: 10, UNDICI: 11, DODICI: 12 };
const PROV = R => { const out = []; let g = '?', cal = false, tit = null, buf = [];
  const giu = () => { if (tit && cal) for (const m of buf.join(' ').matchAll(/([A-ZÀ-Ý][A-ZÀ-Ý' .\-]+?)\s*\(([^()]+)\)/g)) out.push([g, tit, m[1].replace(/\s+/g, ' ').trim() + '(' + m[2].replace(/\s+/g, ' ').trim() + ')']); buf = []; }, dt = m => m[3] + '-' + m[2].padStart(2, 0) + '-' + m[1].padStart(2, 0);
  for (const s of R) { let m;
    if (m = /^GAR[EA] DEL (\d+)\/ *(\d+)\/ *(\d+)/.exec(s)) { giu(); g = dt(m); cal = false; tit = null; }
    else if (/^(SOCIETA'|DIRIGENTI|ALLENATORI|MASSAGGIATORI|ASSISTENTE|CALCIATORI)/.test(s) && s === s.toUpperCase()) { giu(); cal = /^CALCIATORI/.test(s); tit = null; }
    else if (m = /^SQUALIFICA PER (\w+) GAR[AE] EFFETTIV[AE](.*)/.exec(s)) { giu(); tit = (/RECID/.test(m[2]) ? 'R' : 'S') + (NUM[m[1]] || '?' + m[1]); }
    else if (m = /^SQUALIFICA FINO AL *(\d+)\/ *(\d+)\/ *(\d+)/.exec(s)) { giu(); tit = 'F' + dt(m); }
    else if (/^AMMONIZIONE CON DIFFIDA/.test(s)) { giu(); tit = 'D'; }
    else if (/^(AMMENDA|PERDITA DELLA GARA|INIBIZIONE|AMMONIZIONE|SQUALIFICA|I+ AMMON|RETTIF|PENALIZ)/.test(s)) { giu(); tit = null; }
    else buf.push(s); } giu(); return out; };
window.RIGHECU = () => __C.L.filter(x => __C.T[x.n]).map(x => { const z = SEZ(__C.T[x.n]), G = {}; for (const c of ['S', 'T']) for (const [g, t, chi] of PROV(z[c])) (G[c + ' ' + g + ' ' + t] = G[c + ' ' + g + ' ' + t] || []).push(chi); return '@' + x.n + ' ' + x.d + '\n' + Object.entries(G).map(([k, v]) => k + ': ' + v.join('; ')).join('\n'); }).join('\n');
window.CORTECU = () => __C.L.map(x => (__C.T[x.n] || '').split('\n').map((s, i, a) => /^(Reclamo (della|soc)|RETTIFICHE|DECISIONI DEL GIUD|PERDITA DELLA GARA)/i.test(s.trim()) ? x.n + ': ' + a.slice(i, i + 5).join(' / ').slice(0, 400) : '').filter(Boolean).join('\n')).filter(Boolean).join('\n');
