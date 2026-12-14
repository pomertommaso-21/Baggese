/* Lettura da Tuttocampo dal Chrome dell'utente, come una normale visita: una pagina alla volta, con 3 secondi di pausa.
   Uso: aprire https://www.tuttocampo.it/robots.txt (pagina leggera dello stesso sito) e incollare tutto questo file.

   Di solito si usa ESEGUI con i lavori preparati da strumento_aggiorna.py (vedi lì):
     ESEGUI([...])           // fa i lavori uno dopo l'altro; avanzamento in __agg.stato, alla fine __agg.fine = true
                             // e tutte le righe lette in un <pre id="out"> (da scaricare con get_page_text)
   Funzioni singole (restano utilizzabili da sole):
     RIGHE(gp, N)            // solo la pagina della giornata N: risultati e chiave di ogni partita
     LEGGI(gp, N, 3000, {solo: [chiavi], dopo: false, classifica: false})
                             // giornata N, frasi dei marcatori delle partite con gol (solo quelle in "solo", se c'è),
                             // giornata N+1 (orari, se dopo non è false) e classifica (se classifica non è false)
     FORMAZIONI(gp, N, 3000, [chiavi])   // tabellini: formazioni, ammoniti, espulsi
     PULISCI()               // cancella le pagine salvate (chiavi lg_ e lf_) e rimette i timer normali
   Ogni pagina letta resta in localStorage: se qualcosa si ferma, si rilancia e riparte da dove era.
   Righe: M|giornata|data|ora|casa gol|gol ospite|chiave   S|chiave|frase marcatori   C|celle della classifica
          T|giornata|chiave|casa|ospite   F|chiave|n|SQUADRA|titolari;...|entrati;...   Y/X|chiave|minuto|giocatore|lettera   N|chiave|nessun tabellino */

/* Timer da un worker: se la scheda non è in primo piano, Chrome rallenta i timer della pagina fino a un minuto
   ciascuno e la lettura diventa lentissima. Quelli del worker no. Le pause verso Tuttocampo restano le stesse. */
(function () {
  if (window.__veloce) return;
  try {
    const w = new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data.id),e.data.ms)'], {type: 'text/javascript'})));
    const cb = {}; let id = 0; w.onmessage = e => { const f = cb[e.data]; delete cb[e.data]; if (f) f(); };
    window.__timerNormale = window.setTimeout;
    window.setTimeout = (fn, ms) => { const i = ++id; cb[i] = fn; w.postMessage({id: i, ms: ms || 0}); return i; };
    window.__veloce = w;
  } catch (e) { /* senza worker si va avanti con i timer normali */ }
})();

var __iframe = () => { const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;left:0;top:0;width:1200px;height:900px;opacity:.01;pointer-events:none;z-index:-1;border:0'; document.body.appendChild(f); return f; };
var __dorme = ms => new Promise(r => setTimeout(r, ms));
var __righeGiornata = (d, r) => { let date = ''; const out = [];
  [...d.querySelectorAll('tr')].forEach(t => { const tx = t.innerText.replace(/\s+/g, ' ').trim();
    const dm = tx.match(/^(LUN|MAR|MER|GIO|VEN|SAB|DOM)[A-Z]*\.?\s+(\d+\s+[A-Z]+)/i); if (dm && !/Partita/.test(t.innerHTML)) { date = dm[2].toUpperCase(); return; }
    const a = [...t.querySelectorAll('a')].map(a => a.getAttribute('href')).find(h => /\/Partita\/\d+\.\d+/.test(h || ''));
    if (a) { const c = [...t.cells].map(c => c.innerText.replace(/\s+/g, ' ').trim()); out.push('M|' + r + '|' + date + '|' + c[0] + '|' + c[1] + '|' + c[2] + '|' + a.match(/Partita\/(\d+\.\d+)/)[1]); } });
  return out; };
var __haRighe = d => [...d.querySelectorAll('tr')].filter(t => /Partita\/\d/.test(t.innerHTML)).length;

window.LEGGI = async function (gp, N, PAUSA, OPZ) {
  OPZ = OPZ || {}; PAUSA = PAUSA || 3000;
  const KEY = 'lg_' + gp + '_' + N, B = 'https://www.tuttocampo.it/Lombardia/' + gp + '/';
  const st = JSON.parse(localStorage.getItem(KEY) || '{}'); const save = () => localStorage.setItem(KEY, JSON.stringify(st));
  window.__lg = {step: '', n: 0, err: [], out: []};
  const f = __iframe();
  async function page(u, ready, read, max) {
    if (st[u] !== undefined) return st[u];
    f.src = u; const t = Date.now(); let last = -1, ok = false; await __dorme(500); const path = u.replace('https://www.tuttocampo.it', '');
    while (Date.now() - t < (max || 25000)) { let v = 0; try { const d = f.contentDocument; if (d && d.location.href.indexOf(path) >= 0) v = ready(d); } catch (e) {}
      if (v === true || (typeof v === 'number' && v > 0 && v === last)) { ok = true; break; } last = v; await __dorme(350); }
    if (!ok) __lg.err.push('lenta: ' + u.split('/').slice(-2).join('/'));
    let r = null; try { r = read(f.contentDocument); } catch (e) { __lg.err.push(e.message); }
    f.src = 'about:blank'; __lg.n++; if (ok) { st[u] = r; save(); } await __dorme(PAUSA); return r;
  }
  __lg.step = 'giornata'; const M = await page(B + 'Giornata' + N, __haRighe, d => __righeGiornata(d, N)) || [];
  __lg.step = 'partite'; const S = [];
  for (const l of M) { const c = l.split('|'); const hg = (c[4].match(/(\d+)$/) || [])[1], ag = (c[5].match(/^(\d+)/) || [])[1];
    if (hg === undefined || ag === undefined || +hg + +ag === 0) continue;
    if (OPZ.solo && OPZ.solo.indexOf(c[6]) < 0) continue;   /* solo le partite che hanno ancora qualcosa da sistemare */
    const s = await page(B + 'Partita/' + c[6] + '/x', d => /Per [^\n]*? in gol/.test(d.body ? d.body.innerText : ''), d => { const m = d.body.innerText.match(/(?:^|\n)\s*(Per [^\n]*? in gol[^\n]*)/); return m ? m[1].trim() : ''; }, 20000);
    S.push('S|' + c[6] + '|' + (s || '')); }
  __lg.step = 'giornata dopo'; const M2 = OPZ.dopo === false ? [] : (await page(B + 'Giornata' + (N + 1), __haRighe, d => __righeGiornata(d, N + 1)) || []);
  __lg.step = 'classifica'; const C = OPZ.classifica === false ? [] : (await page(B + 'Classifica', d => d.querySelectorAll('table tr a[href*="/Squadra/"]').length, d => {
    const t = [...d.querySelectorAll('table')].find(t => t.querySelector('a[href*="/Squadra/"]')); if (!t) return [];
    return [...t.querySelectorAll('tr')].filter(r => r.querySelector('a[href*="/Squadra/"]')).map(r => 'C|' + [...r.cells].map(c => c.innerText.replace(/\s+/g, ' ').trim()).join('|')); }) || []);
  f.remove(); __lg.step = 'fine'; __lg.out = [].concat(M, S, M2, C);
  return __lg.out.length + ' righe lette' + (__lg.err.length ? ', avvisi: ' + __lg.err.join('; ') : '');
};

/* RIGHE: solo la pagina della giornata N. La pagina resta salvata con la stessa chiave di LEGGI, che così non la rilegge. */
window.RIGHE = async function (gp, N) {
  const KEY = 'lg_' + gp + '_' + N, u = 'https://www.tuttocampo.it/Lombardia/' + gp + '/Giornata' + N;
  const st = JSON.parse(localStorage.getItem(KEY) || '{}');
  if (!st[u]) {
    const f = __iframe(); f.src = u; const t = Date.now(); let last = -1; await __dorme(500);
    while (Date.now() - t < 25000) { let v = 0; try { const d = f.contentDocument; if (d && d.location.href.indexOf('/Giornata' + N) >= 0) v = __haRighe(d); } catch (e) {}
      if (v > 0 && v === last) break; last = v; await __dorme(350); }
    let out = []; try { out = __righeGiornata(f.contentDocument, N); } catch (e) {}
    f.remove(); if (out.length) { st[u] = out; localStorage.setItem(KEY, JSON.stringify(st)); }
    await __dorme(3000);
  }
  return st[u] || [];
};

/* FORMAZIONI: tabellini delle partite (titolari, entrati dalla panchina con ↑, ammoniti, espulsi).
   Le pagine con la formazione di una sola squadra non si salvano, così rilanciando si riprovano. */
window.FORMAZIONI = async function (gp, N, PAUSA, SOLO) {
  PAUSA = PAUSA || 3000;
  const KEY = 'lf_' + gp + '_' + N, B = 'https://www.tuttocampo.it/Lombardia/' + gp + '/';
  const st = JSON.parse(localStorage.getItem(KEY) || '{}'); const save = () => localStorage.setItem(KEY, JSON.stringify(st));
  window.__lf = {step: '', n: 0, err: [], out: []};
  const f = __iframe();
  async function page(u, ready, read, max) {
    if (st[u] !== undefined) return st[u];
    f.src = u; const t = Date.now(); let ok = false; await __dorme(600); const path = u.replace('https://www.tuttocampo.it', '');
    while (Date.now() - t < (max || 25000)) { let v = false; try { const d = f.contentDocument; if (d && d.location.href.indexOf(path) >= 0) v = ready(d); } catch (e) {} if (v) { ok = true; break; } await __dorme(400); }
    if (!ok) __lf.err.push('lenta: ' + u.split('/').slice(-3).join('/'));
    let r = null; try { r = read(f.contentDocument); } catch (e) { __lf.err.push(e.message); }
    f.src = 'about:blank'; __lf.n++; if (ok) { st[u] = r; save(); } await __dorme(PAUSA); return r;
  }
  const nomi = s => s.split(/,\s*/).map(x => x.trim()).filter(Boolean);
  const pulisci = x => x.replace(/\s*\([^)]*\)/g, '').trim();
  __lf.step = 'giornata';
  const links = SOLO ? SOLO.map(k => '/Lombardia/' + gp + '/Partita/' + k + '/x') : (await page(B + 'Giornata' + N, d => d.querySelectorAll('a[href*="/Partita/"]').length > 2,
    d => [...new Set([...d.querySelectorAll('a[href*="/Partita/"]')].map(a => a.pathname))], 20000) || []);
  for (const p of links) {
    const key = (p.match(/Partita\/(\d+\.\d+)/) || [])[1]; __lf.step = 'partita ' + key;
    const r = await page('https://www.tuttocampo.it' + p, d => /\nTabellino [^\n]+ \d+ - \d+[\s\S]*\nA disposizione:[\s\S]*\nA disposizione:/.test(d.body ? d.body.innerText : ''), d => {
      const t = d.body.innerText, out = [], teams = (d.title || '').split(':')[0].trim().split(' - ');
      out.push('T|' + N + '|' + key + '|' + teams[0] + '|' + (teams[1] || ''));
      const i = t.search(/\nTabellino [^\n]+ \d+ - \d+/);
      if (i < 0) { out.push('N|' + key + '|nessun tabellino'); return out; }
      const L = t.slice(i, i + 5000).split('\n').map(s => s.trim()).filter(Boolean); let side = 0, cur = null;
      L.forEach(s => {
        const m = s.match(/^([A-Z0-9À-Ý .'’&-]{3,}?)(?:\s*\([\d-]+\))?:\s*(.+)$/);
        if (m && !/^(MARCATORI|AMMONITI|ESPULSI|ARBITRO|STADIO|NOTE|ASSISTENTI)/.test(m[1])) { cur = {nm: m[1].trim(), tit: nomi(m[2]).map(pulisci), ent: []}; side++; if (side <= 2) out.push(null); out[out.length - 1] = cur; cur.side = side; return; }
        const a = s.match(/^A disposizione:\s*(.+)$/); if (a && cur) { cur.ent = nomi(a[1]).filter(x => /↑/.test(x)).map(pulisci); return; }
        const y = s.match(/^(AMMONITI|ESPULSI):\s*(.+)$/);
        if (y) nomi(y[2]).forEach(x => { const q = x.match(/^(\d+'\s*(?:pt|st|ts)?)?\s*(.+?)\s*\((\w+)\)\s*$/); if (q) out.push((y[1] === 'AMMONITI' ? 'Y' : 'X') + '|' + key + '|' + (q[1] || '').trim() + '|' + q[2] + '|' + q[3]); });
      });
      return out.map(o => o && typeof o === 'object' ? 'F|' + key + '|' + o.side + '|' + o.nm + '|' + o.tit.join(';') + '|' + o.ent.join(';') : o).filter(Boolean);
    }, 15000) || [];
    __lf.out.push(...r);
  }
  f.remove(); __lf.step = 'fatto'; return __lf.out.length;
};

/* ESEGUI: lavori uno dopo l'altro. Ogni lavoro: {c: "O", gp: "SecondaCategoria/GironeOMilano", tipo: "righe"|"leggi"|"formazioni",
   N: 14, solo: [...], dopo: true, classifica: true, chiavi: [...]}. Con {pulisci: true} alla fine cancella le pagine salvate. */
window.ESEGUI = function (lavori, OPZ) {
  OPZ = OPZ || {};
  window.__agg = {fatti: 0, totale: lavori.length, stato: 'partito', fine: false, avvisi: [], out: {}};
  (async () => {
    for (const j of lavori) {
      __agg.stato = (__agg.fatti + 1) + '/' + lavori.length + ' · ' + j.c + ' ' + j.tipo + ' ' + j.N;
      const o = __agg.out[j.c] = __agg.out[j.c] || [];
      try {
        if (j.tipo === 'righe') o.push(...await RIGHE(j.gp, j.N));
        else if (j.tipo === 'leggi') { await LEGGI(j.gp, j.N, 3000, {solo: j.solo, dopo: j.dopo, classifica: j.classifica}); o.push(...__lg.out); __lg.err.forEach(e => __agg.avvisi.push(j.c + ' ' + j.N + ' ' + e)); }
        else if (j.tipo === 'formazioni') { await FORMAZIONI(j.gp, j.N, 3000, j.chiavi); o.push(...__lf.out); }
      } catch (e) { __agg.avvisi.push(j.c + ' ' + j.tipo + ' ' + j.N + ': ' + e.message); }
      __agg.fatti++;
    }
    let pre = document.getElementById('out'); if (!pre) { pre = document.createElement('pre'); pre.id = 'out'; document.body.appendChild(pre); }
    pre.textContent = Object.keys(__agg.out).map(c => '###' + c + '\n' + __agg.out[c].join('\n')).join('\n') + '\n###FINE';
    if (OPZ.pulisci) PULISCI();
    __agg.stato = 'fatto: ' + lavori.length + ' lavori' + (__agg.avvisi.length ? ' · avvisi: ' + __agg.avvisi.length : ''); __agg.fine = true;
  })();
  return 'avviato: ' + lavori.length + ' lavori';
};

window.PULISCI = function () {
  Object.keys(localStorage).filter(k => /^l[gf]_/.test(k)).forEach(k => localStorage.removeItem(k));
  if (window.__timerNormale) window.setTimeout = window.__timerNormale;
  if (window.__veloce) { window.__veloce.terminate(); window.__veloce = null; }
  return 'pulito';
};
'pronto: ESEGUI, RIGHE, LEGGI, FORMAZIONI, PULISCI'
