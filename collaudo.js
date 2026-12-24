/* Collaudo automatico dell'app: prova ogni girone e ogni scheda come farebbe una persona.
   Se trova errori esce con codice 1 e la nuova versione NON viene pubblicata.
   Uso: servire la cartella su http://localhost:8765 e poi  node collaudo.js */
const { chromium } = require('playwright'); const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const GIRONI = JSON.parse(fs.readFileSync('sorgente/codice/01-avvio-versione-gironi.js', 'utf8').match(/var GIRONI = (\[.*?\]);\n/)[1]);
const BASE = process.env.BASE || 'http://localhost:8765/';
const problemi = [];
const CONF = [];
GIRONI.forEach((g, i) => CONF.push({ g: g.id, team: g.teams[0][0], vw: 393, vh: 852, sch: i % 2 ? 'dark' : 'light' }));
CONF.push({ g: GIRONI[0].id, team: GIRONI[0].teams[2][0], vw: 375, vh: 667, sch: 'dark' });
CONF.push({ g: GIRONI[0].id, team: GIRONI[0].teams[2][0], vw: 1280, vh: 820, sch: 'light' });
(async () => {
  // file dei dati: devono esistere e avere squadre e partite
  for (const g of GIRONI) {
    try { const d = JSON.parse(fs.readFileSync(g.file, 'utf8')); if (!d.teams || d.teams.length < 2 || !d.matches || !d.matches.length) problemi.push(`${g.file}: senza squadre o partite`);
      const ids = new Set(d.teams.map(t => t.id)); d.matches.forEach(m => { if (!ids.has(m.homeId) || !ids.has(m.awayId)) problemi.push(`${g.file}: partita con squadra sconosciuta (${m.homeId}-${m.awayId})`); });
      g.teams.forEach(t => { if (!fs.existsSync(t[0] + '.png')) problemi.push(`stemma mancante: ${t[0]}.png`); });
    } catch (e) { problemi.push(`${g.file}: non leggibile (${e.message})`); }
  }
  // nomi usati nel codice ma mai definiti (per esempio una funzione tolta per sbaglio mentre altrove serve ancora):
  // si controlla tutto il codice, anche le parti che il giro di prova non tocca
  try { let ts; try { ts = require('typescript'); } catch (e) { ts = require('/opt/npm-tools/node_modules/typescript'); }
    [...(html + '\n' + fs.readFileSync('desktop.html', 'utf8')).matchAll(/<script>([\s\S]*?)<\/script>/g)].forEach((mm, i) => { const code = mm[1], name = 'app' + i + '.js';
      const opts = { allowJs: true, checkJs: true, noEmit: true, target: ts.ScriptTarget.ES2022, lib: ['lib.es2022.d.ts', 'lib.dom.d.ts'], types: [], noImplicitAny: false, strict: false };
      const host = ts.createCompilerHost(opts), orig = host.getSourceFile.bind(host);
      host.getSourceFile = (f, l) => f === name ? ts.createSourceFile(f, code, l, true, ts.ScriptKind.JS) : orig(f, l);
      host.fileExists = f => f === name || ts.sys.fileExists(f); host.readFile = f => f === name ? code : ts.sys.readFile(f);
      const nomi = new Set(); ts.createProgram([name], opts, host).getSemanticDiagnostics().filter(d => [2304, 2552, 2663].includes(d.code)).forEach(d => { const n = (ts.flattenDiagnosticMessageText(d.messageText, ' ').match(/name '([^']+)'/) || [])[1]; if (n && !/^(module|claude)$/.test(n)) nomi.add(n); });
      nomi.forEach(n => problemi.push(`codice: si usa "${n}" ma non esiste più`)); });
  } catch (e) { problemi.push('controllo dei nomi non eseguito: ' + e.message); }
  const b = await chromium.launch();
  for (const C of CONF) {
    const mob = C.vw < 700; const tag = `${C.g} ${C.vw}px ${C.sch}`;
    const c = await b.newContext({ viewport: { width: C.vw, height: C.vh }, colorScheme: C.sch, hasTouch: mob, isMobile: mob, serviceWorkers: 'block' });
    await c.addInitScript(([t, g]) => { try { localStorage.setItem('baggese-myteam', t); localStorage.setItem('baggese-follow', JSON.stringify([t])); localStorage.setItem('baggese-mygirone', g); } catch (e) {} }, [C.team, C.g]);
    const p = await c.newPage();
    p.on('pageerror', e => problemi.push(`${tag}: errore JavaScript: ${e.message}`));
    p.on('console', m => { if (m.type() === 'error' && !/favicon/.test(m.text())) problemi.push(`${tag}: errore in console: ${m.text().slice(0, 160)}`); });
    p.on('requestfailed', r => { if (r.url().startsWith(BASE)) problemi.push(`${tag}: file non caricato: ${r.url().replace(BASE, '')}`); });
    p.on('response', r => { if (r.url().startsWith(BASE) && r.status() >= 400) problemi.push(`${tag}: file mancante (${r.status()}): ${r.url().replace(BASE, '').split('?')[0]}`); });
    await p.goto(BASE + '?collaudo=' + Date.now()); await p.waitForTimeout(2600);
    async function check(name) {
      await p.waitForTimeout(500);
      const r = await p.evaluate(() => { const W = innerWidth, out = []; if (document.documentElement.scrollWidth > W + 1) out.push('la pagina scorre di lato');
        if (!document.querySelector('#app h1')) out.push('manca il titolo');
        if (/Prepara il girone|Nessuna partita ancora/.test(document.getElementById('app').innerText)) out.push('i dati del girone non si caricano (pagina vuota)');
        document.querySelectorAll('#app .crest').forEach(e => { if (e.getClientRects().length && e.getBoundingClientRect().width < 10) out.push('stemmi minuscoli'); });
        document.querySelectorAll('#app img').forEach(e => { if (e.complete && e.naturalWidth === 0 && getComputedStyle(e).display !== 'none') out.push('immagine rotta ' + e.getAttribute('src')); });
        document.querySelectorAll('#app *').forEach(e => { const s = getComputedStyle(e); if (s.display === 'none' || !e.getClientRects().length) return; const r = e.getBoundingClientRect(); if (!r.width) return;
          for (let a = e.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== 'visible') return; }
          if (r.right > W + 1 || r.left < -1) out.push('elemento fuori schermo ' + e.tagName.toLowerCase() + '.' + String(e.className).slice(0, 20)); });
        return [...new Set(out)].slice(0, 5); });
      r.forEach(x => problemi.push(`${tag} · ${name}: ${x}`));
    }
    async function tap(sel) { if (sel.includes('nav.tabs')) await p.evaluate(() => document.body.classList.remove('navhide')); const l = p.locator(sel).first(); if (!(await l.count())) return false; try { await l.scrollIntoViewIfNeeded({ timeout: 2000 }); await l.click({ timeout: 3000 }); return true; } catch (e) { problemi.push(`${tag}: non riesco a toccare ${sel}`); return false; } }
    async function closeDlg() { await p.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); }); await p.waitForTimeout(150); }
    await check('Home');
    if (await tap('[data-view]')) { await p.waitForTimeout(400); await closeDlg(); }
    for (const t of ['partite', 'classifica', 'rosa', 'gestione']) {
      if (t === 'gestione' && !(await p.locator('nav.tabs [data-tab="gestione"]').count())) { await tap('nav.tabs [data-tab="home"]'); await p.waitForTimeout(500); await tap('#app [data-act="openSet"]'); }
      else await tap(`nav.tabs [data-tab="${t}"]`);
      await check(t); }
    await tap('nav.tabs [data-tab="classifica"]'); await p.waitForTimeout(400);
    if (await tap('[data-act="prog"]')) { await p.waitForTimeout(400); await closeDlg(); }
    /* Partite per giornata: dopo il cambio giornata le schede accanto devono restare fuori dallo schermo */
    await tap('nav.tabs [data-tab="partite"]'); await p.waitForTimeout(400);
    if (await tap('#app [data-pv="round"]')) { await p.waitForTimeout(700);
      for (const st of ['1', '-1']) { if (!(await tap(`#roundCard [data-rstep="${st}"]:not([disabled])`))) continue; await p.waitForTimeout(1400);
        const bad = await p.evaluate(() => { const W = innerWidth, c = document.getElementById('roundCard'); if (!c) return 'scheda della giornata sparita';
          const vp = document.getElementById('rcVp').getBoundingClientRect(), cl = c.getBoundingClientRect().left - vp.left; if (cl < 0 || cl > 40) return 'scheda della giornata fuori posto';
          const s = [...document.querySelectorAll('.rc-side')].find(x => { const q = x.getBoundingClientRect(); return q.left < vp.right - 1 && q.right > vp.left + 1; });
          return s ? 'una giornata accanto è sopra quella attuale' : ''; });
        if (bad) problemi.push(`${tag}: Per giornata: ${bad}`); }
      /* La giornata in breve: la scheda che scorre non deve animare la sua altezza (su iPhone la farebbe tremare) */
      const last = p.locator('#roundChips .rchip:not(.future)').last();
      if (await last.count()) { await last.click(); await p.waitForTimeout(1400);
        const gb = p.locator('#roundCard [data-fold="gb"]');
        if (await gb.count()) { await gb.scrollIntoViewIfNeeded(); await gb.click(); await p.waitForTimeout(60);
          const h1 = await p.evaluate(() => document.getElementById('roundCard').getBoundingClientRect().height); await p.waitForTimeout(600);
          const h2 = await p.evaluate(() => document.getElementById('roundCard').getBoundingClientRect().height);
          if (Math.abs(h1 - h2) > 1) problemi.push(`${tag}: La giornata in breve: la scheda cambia altezza a poco a poco (su iPhone trema)`);
          await gb.click(); await p.waitForTimeout(200); } } }
    /* Calendario della squadra, filtro Tutte / Casa / Trasferta: la scelta nasconde le righe sul posto, senza ridisegnare né spostare la pagina */
    if (await tap('#app [data-pv="mine"]')) { await p.waitForTimeout(1200);
      if (await p.locator('#app .sdf [data-side="away"]').count()) {
        await p.evaluate(() => { scrollTo(0, 0); const ch = document.querySelector('#app > *'); if (ch) ch.__mk = 1; }); await p.waitForTimeout(300);
        await p.locator('#app .sdf [data-side="away"]').click(); await p.waitForTimeout(500);
        const r = await p.evaluate(() => { const ch = document.querySelector('#app > *'); const vis = [...document.querySelectorAll('#app .cal-row')].filter(x => x.offsetParent !== null);
          return { mk: !!(ch && ch.__mk), y: scrollY, casa: vis.filter(x => / in casa/.test(x.textContent)).length, vis: vis.length, sum: !!document.querySelector('#app .sdf .sd-sum:not([hidden])') }; });
        if (!r.mk) problemi.push(`${tag}: Calendario: scegliendo Trasferta la pagina si ridisegna`);
        if (r.y > 2) problemi.push(`${tag}: Calendario: scegliendo Trasferta la pagina si sposta`);
        if (r.casa || !r.vis) problemi.push(`${tag}: Calendario: il filtro Trasferta non mostra le partite giuste`);
        if (!r.sum) problemi.push(`${tag}: Calendario: manca il riassunto di Trasferta`);
        await p.locator('#app .sdf [data-side="all"]').click(); await p.waitForTimeout(300);
        /* risalendo, la barra con i pulsanti si attacca sotto quella in alto: nessuno spazio in mezzo da cui si veda la pagina */
        await p.evaluate(() => scrollTo(0, 1200)); await p.waitForTimeout(300); await p.evaluate(() => scrollBy(0, -100)); await p.waitForTimeout(120); await p.evaluate(() => scrollBy(0, -80)); await p.waitForTimeout(700);
        const g = await p.evaluate(() => document.body.classList.contains('segup') ? document.getElementById('segfloat').getBoundingClientRect().top - document.getElementById('topbar').getBoundingClientRect().bottom : null);
        if (g !== null && Math.abs(g) > 1) problemi.push(`${tag}: Calendario: risalendo, tra la barra in alto e quella con i pulsanti resta uno spazio di ${Math.round(g)} px`);
        await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300); } }
    /* toccare un punto qualsiasi (non un pulsante) non deve ridisegnare la pagina */
    for (const t of ['classifica', 'partite']) { await tap(`nav.tabs [data-tab="${t}"]`); await p.waitForTimeout(500);
      await p.evaluate(() => { const ch = document.querySelector('#app > *'); if (ch) ch.__mk = 1; });
      const tx = p.locator('#app h1, #app .eyebrow, #app h2').first(); if (await tx.count()) { try { await tx.click({ timeout: 2000 }); } catch (e) {} }
      await p.waitForTimeout(500);
      if (!(await p.evaluate(() => { const ch = document.querySelector('#app > *'); return !!(ch && ch.__mk); }))) problemi.push(`${tag}: ${t}: un tocco fuori dai pulsanti ridisegna tutta la pagina`); }
    await tap('nav.tabs [data-tab="rosa"]'); await p.waitForTimeout(400);
    /* la pagina squadra è divisa in sezioni: i giocatori stanno in "Rosa"; si provano tutte le sezioni */
    for (const rt of ['par', 'num', 'pan', 'ros']) { if (await p.locator(`#app [data-rtab="${rt}"]`).count()) { await tap(`#app [data-rtab="${rt}"]`); await p.waitForTimeout(350); if (rt === 'par') await check('Squadre › Partite'); } }
    if (await tap('#app [data-player]:visible')) { await p.waitForTimeout(400); await closeDlg(); }
    await c.close();
  }
  /* Barra in basso: facendo scorrere il dito da Home a Squadre la pillola segue il dito e al rilascio si apre Squadre (una volta sola) */
  {
    const g0 = GIRONI[0];
    const c = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await c.addInitScript(([t, g]) => { try { localStorage.setItem('baggese-myteam', t); localStorage.setItem('baggese-mygirone', g); } catch (e) {} }, [g0.teams[0][0], g0.id]);
    const p = await c.newPage(); p.on('pageerror', e => problemi.push(`Barra in basso: errore JavaScript: ${e.message}`));
    await p.goto(BASE + '?collaudo=' + Date.now()); await p.waitForTimeout(2600);
    await p.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    try {
      const cdp = await c.newCDPSession(p);
      const bx = await p.evaluate(() => [...document.querySelectorAll('nav.tabs button[data-tab]')].map(x => { const r = x.getBoundingClientRect(); return [x.dataset.tab, r.left + r.width / 2, r.top + r.height / 2]; }));
      const y = bx[0][2], T = (type, x) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
      await p.evaluate(() => { window.__nc = 0; document.addEventListener('click', e => { if (e.target.closest('nav.tabs')) window.__nc++; }, true); });
      await T('touchStart', bx[0][1]); const xs = [];
      for (let x = bx[0][1]; x <= bx[3][1]; x += 8) { await T('touchMove', x); await p.waitForTimeout(16); xs.push(await p.evaluate(() => document.querySelector('.tab-ind').getBoundingClientRect().left)); }
      const segue = xs.filter((v, i) => i && v > xs[i - 1] + 0.5).length;
      await T('touchEnd'); await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const on = document.querySelector('nav.tabs button[aria-current="page"]'); return { tab: on.dataset.tab, n: window.__nc, d: Math.abs(document.querySelector('.tab-ind').getBoundingClientRect().left - on.getBoundingClientRect().left) }; });
      if (segue < xs.length * 0.6) problemi.push('Barra in basso: trascinando, la pillola non segue il dito');
      if (r.tab !== bx[3][0]) problemi.push(`Barra in basso: trascinando fino a Squadre si apre "${r.tab}"`);
      if (r.n !== 1) problemi.push(`Barra in basso: al rilascio la sezione si apre ${r.n} volte`);
      if (r.d > 3) problemi.push('Barra in basso: dopo il rilascio la pillola non è sulla sezione aperta');
      await p.tap('nav.tabs [data-tab="partite"]'); await p.waitForTimeout(800);
      if (await p.evaluate(() => document.querySelector('nav.tabs button[aria-current="page"]').dataset.tab) !== 'partite') problemi.push('Barra in basso: il semplice tocco non cambia più sezione');
    } catch (e) { problemi.push('Barra in basso: prova non riuscita: ' + e.message.split('\n')[0]); }
    await c.close();
  }
  /* Barra in basso: scorrendo giù si nasconde, risalendo torna. "Indietro": dalla Classifica a una squadra e ritorno allo stesso punto */
  {
    const g0 = GIRONI[0];
    const c = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await c.addInitScript(([t, g]) => { try { localStorage.setItem('baggese-myteam', t); localStorage.setItem('baggese-mygirone', g); } catch (e) {} }, [g0.teams[0][0], g0.id]);
    const p = await c.newPage(); p.on('pageerror', e => problemi.push(`Navigazione: errore JavaScript: ${e.message}`));
    await p.goto(BASE + '?collaudo=' + Date.now()); await p.waitForTimeout(2600);
    await p.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    try {
      await p.click('nav.tabs [data-tab="rosa"]'); await p.waitForTimeout(600); await p.click('[data-rtab="ros"]'); await p.waitForTimeout(300);
      for (let i = 0; i < 15; i++) { await p.evaluate(() => window.scrollBy(0, 40)); await p.waitForTimeout(40); }
      await p.waitForTimeout(300);
      const tall = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight > 700);
      if (tall && !(await p.evaluate(() => document.body.classList.contains('navhide')))) problemi.push('Navigazione: scorrendo giù la barra in basso non si nasconde');
      for (let i = 0; i < 4; i++) { await p.evaluate(() => window.scrollBy(0, -12)); await p.waitForTimeout(40); }
      await p.waitForTimeout(300);
      if (await p.evaluate(() => document.body.classList.contains('navhide'))) problemi.push('Navigazione: risalendo la barra in basso non torna');
      await p.evaluate(() => { document.body.classList.remove('navhide'); window.scrollTo(0, 0); }); await p.click('nav.tabs [data-tab="classifica"]'); await p.waitForTimeout(700);
      await p.evaluate(() => window.scrollTo(0, 300)); await p.waitForTimeout(300); const y0 = await p.evaluate(() => Math.round(scrollY));
      await p.evaluate(() => { const r = [...document.querySelectorAll('.crow .crow-main')].find(x => { const q = x.getBoundingClientRect(); return q.top > 120 && q.bottom < 700; }); if (r) r.click(); }); await p.waitForTimeout(300);
      await p.evaluate(() => { const l = document.querySelector('.crow.open [data-team]'); if (l) l.click(); }); await p.waitForTimeout(900);
      if (!(await p.locator('[data-navback]').count())) problemi.push('Navigazione: aprendo una squadra dalla Classifica manca "‹ Classifica"');
      else { await p.click('[data-navback]'); await p.waitForTimeout(900);
        const back = await p.evaluate(() => [document.documentElement.getAttribute('data-curtab'), Math.round(scrollY)]);
        if (back[0] !== 'classifica' || Math.abs(back[1] - y0) > 4) problemi.push(`Navigazione: "indietro" non riporta al punto di prima (${back[0]}, ${back[1]} invece di ${y0})`); }
    } catch (e) { problemi.push(`Navigazione: prova non riuscita (${e.message.split('\n')[0]})`); }
    await c.close();
  }
  /* Proiezione: cambiando girone deve mostrare le squadre del girone nuovo, non quelle del precedente */
  if (GIRONI.length > 1) {
    const g0 = GIRONI[0], g1 = GIRONI.find(g => g.id !== g0.id && !/Terza/.test(g.cat)) || GIRONI[1];
    const c = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' });
    await c.addInitScript(([t, g]) => { try { localStorage.setItem('baggese-myteam', t); localStorage.setItem('baggese-follow', JSON.stringify([t])); localStorage.setItem('baggese-mygirone', g); } catch (e) {} }, [g0.teams[0][0], g0.id]);
    const p = await c.newPage(); p.on('pageerror', e => problemi.push(`Proiezione: errore JavaScript: ${e.message}`));
    await p.goto(BASE + '?collaudo=' + Date.now()); await p.waitForTimeout(2600);
    await p.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    try {
      await p.evaluate(() => document.body.classList.remove('navhide')); await p.click('nav.tabs [data-tab="classifica"]'); await p.waitForTimeout(600);
      if (await p.locator('[data-srt="prj"]').count()) {
        await p.click('[data-srt="prj"]'); await p.waitForSelector('.prjt .crow[data-tid]', { timeout: 10000 });
        const ids0 = new Set(g0.teams.map(t => t[0]));
        await p.click('[data-act="pickGirone"]'); await p.waitForTimeout(500); await p.click(`[data-gir="${g1.id}"]`); await p.waitForTimeout(1500);
        if (!(await p.locator('[data-srt="prj"][aria-pressed="true"]').count())) { await p.evaluate(() => document.body.classList.remove('navhide')); await p.click('nav.tabs [data-tab="classifica"]').catch(() => {}); await p.waitForTimeout(500); if (await p.locator('[data-srt="prj"]').count()) await p.click('[data-srt="prj"]'); }
        await p.waitForSelector('.prjt .crow[data-tid]', { timeout: 10000 });
        const shown = await p.$$eval('.prjt .crow[data-tid]', rs => rs.map(r => r.getAttribute('data-tid')));
        const wrong = shown.filter(id => ids0.has(id) || !g1.teams.some(t => t[0] === id));
        if (wrong.length) problemi.push(`Proiezione: dopo il passaggio da ${g0.id} a ${g1.id} mostra squadre dell'altro girone (${wrong.slice(0, 3).join(', ')})`);
      }
    } catch (e) { problemi.push(`Proiezione: prova del cambio girone non riuscita (${e.message.split('\n')[0]})`); }
    await c.close();
  }
  await b.close();
  const uniq = [...new Set(problemi)];
  if (uniq.length) { console.log('COLLAUDO NON SUPERATO (' + uniq.length + ' problemi):\n- ' + uniq.join('\n- ')); process.exit(1); }
  console.log('Collaudo superato: ' + CONF.length + ' prove, ' + GIRONI.length + ' gironi, nessun problema.');
})();
