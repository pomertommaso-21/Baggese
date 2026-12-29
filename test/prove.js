/* Prove dell'app, da far girare prima di ogni pubblicazione (anche nel collaudo online).
   Controllano le cose che non si devono mai rompere: scorrimento delle giornate, viste di Partite e Classifica,
   barra in basso, tocchi della Home, proiezione, modifiche tue contro dati di Tuttocampo, Impostazioni,
   rigori, giorno della partita, carriera, fluidità ed errori.
   Uso: node test/prove.js        (serve da sola la cartella del repository, non serve altro)
   Esce con codice 1 se una prova non passa. Con CI=1 la fluidità avvisa ma non blocca (le macchine online sono lente). */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const TIPI = { '.html': 'text/html', '.json': 'application/json', '.js': 'text/javascript', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json', '.ics': 'text/calendar' };
const D0 = JSON.parse(fs.readFileSync(path.join(ROOT, 'data.json'), 'utf8'));
const esiti = []; let errori = [];
const ok = (cond, nome, info) => { esiti.push([!!cond, nome, info]); console.log((cond ? '  ✓ ' : '  ✗ ') + nome + (cond || info === undefined ? '' : '  → ' + (typeof info === 'string' ? info : JSON.stringify(info)))); };
const avviso = (cond, nome, info) => { if (!cond && process.env.CI) { console.log('  ! ' + nome + '  → ' + JSON.stringify(info) + ' (solo avviso)'); return; } ok(cond, nome, info); };

function server() {
  return new Promise(res => { const s = http.createServer((q, r) => {
    let f = decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html';
    const p = path.join(ROOT, f); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; }
    r.writeHead(200, { 'Content-Type': TIPI[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r);
  }); s.listen(0, '127.0.0.1', () => res(s)); });
}

(async () => {
  // l'app si modifica a pezzi in sorgente/: index.html e desktop.html devono essere quelli composti dai pezzi
  { const c = require(path.join(ROOT, 'strumento_componi.js')).componi();
    ok(fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8') === c.index && fs.readFileSync(path.join(ROOT, 'desktop.html'), 'utf8') === c.desktop,
      'index.html e desktop.html composti dai pezzi in sorgente/', 'lancia  node strumento_componi.js'); }
  const srv = await server(), BASE = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch();
  async function apri(o) { o = o || {};
    const c = await b.newContext({ viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true, serviceWorkers: 'block', timezoneId: 'Europe/Rome', colorScheme: o.dark ? 'dark' : 'light' });
    if (o.ora) await c.clock.setFixedTime(new Date(o.ora));
    await c.addInitScript(([t, g, extra]) => { try { localStorage.setItem('baggese-myteam', t); localStorage.setItem('baggese-mygirone', g); (extra || []).forEach(k => localStorage.removeItem(k)); } catch (e) {} }, [o.team || 't_baggese', o.girone || 'O', o.togli]);
    if (o.dati) await c.route('**/data.json*', r => r.fulfill({ json: o.dati() }));
    await c.route(/open-meteo\.com/, r => o.meteo === false ? r.abort() : r.fulfill({ json: /geocoding/.test(r.request().url()) ? { results: [{ latitude: 45.46, longitude: 9.1 }] } : meteoFinto(r.request().url()) }));
    const p = await c.newPage();
    p.on('pageerror', e => errori.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_FAILED|net::/.test(m.text())) errori.push('console: ' + m.text().slice(0, 140)); });
    await p.goto(BASE); await p.waitForTimeout(o.attesa || 2800);
    await p.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    const cdp = await c.newCDPSession(p);
    p.trascina = async (x0, x1, y, passi, pausa) => { passi = passi || 16; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y }] });
      for (let i = 1; i <= passi; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + (x1 - x0) * i / passi, y }] }); await p.waitForTimeout(16); }
      if (pausa) await p.waitForTimeout(pausa); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); };
    /* sul telefono le Impostazioni si aprono dall'ingranaggio in Home (non sono più nella barra in basso) */
    p.tab = async t => { const nav = await p.evaluate(t => { const b = document.querySelector('nav.tabs [data-tab="' + t + '"]'); if (b) { b.click(); return true; } document.querySelector('nav.tabs [data-tab="home"]').click(); return false; }, t);
      if (!nav) { await p.waitForTimeout(900); await p.evaluate(() => document.querySelector('[data-act="openSet"]').click()); } await p.waitForTimeout(1400); };
    p.premi = async (attr, val) => { await p.evaluate(([a, v]) => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); const x = document.createElement('button'); x.setAttribute(a, v); document.body.appendChild(x); x.click(); x.remove(); }, [attr, val]); await p.waitForTimeout(900); };
    p.cdp = cdp; p.ctx = c; return p; }
  function meteoFinto(u) { const d = (u.match(/start_date=([\d-]+)/) || [])[1] || '2026-01-01', t = [], T = [], P = [], W = [];
    for (let h = 0; h < 24; h++) { t.push(d + 'T' + String(h).padStart(2, '0') + ':00'); T.push(9); P.push(20); W.push(3); } return { hourly: { time: t, temperature_2m: T, precipitation_probability: P, weather_code: W } }; }
  const sezione = async (nome, fn) => { console.log(nome); try { await fn(); } catch (e) { ok(false, nome + ': si è fermata', e.message.split('\n')[0]); } };

  await sezione('Partite › Per giornata (scorrimento delle giornate)', async () => {
    const p = await apri(); await p.tab('partite'); await p.tap('[data-pv="round"]'); await p.waitForTimeout(1300);
    const st = () => p.evaluate(() => { const W = innerWidth, rc = document.getElementById('roundCard'), q = rc.getBoundingClientRect();
      return { r: +rc.dataset.r, left: Math.round(q.left), sel: +document.querySelector('.rchip[aria-pressed="true"]').dataset.round,
        lati: [...document.querySelectorAll('.rc-side')].every(s => { const z = s.getBoundingClientRect(); return z.left >= W - 1 || z.right <= 1; }) }; });
    const a = await st(), L = a.left, buono = s => s.left === L && s.lati && s.r === s.sel;
    ok(buono(a), 'giornata allineata e uguale al chip scelto', a);
    const passo = async (nome, fn, atteso) => { const s0 = await st(); await fn(); await p.waitForTimeout(1300); const s = await st(); ok(buono(s) && s.r === s0.r + atteso, nome, { da: s0.r, a: s.r, atteso: s0.r + atteso, s }); };
    const sw = d => p.trascina(200, 200 - d * 160, 420, 10);
    await passo('freccia avanti', () => p.click('#roundCard [data-rstep="1"]'), 1);
    await passo('freccia indietro', () => p.click('#roundCard [data-rstep="-1"]'), -1);
    await passo('scorrimento avanti', () => sw(1), 1);
    await passo('scorrimento indietro', () => sw(-1), -1);
    await passo('due scorrimenti di fila', async () => { await sw(1); await p.waitForTimeout(300); await sw(1); }, 2);
    await passo('due scorrimenti di fila indietro', async () => { await sw(-1); await p.waitForTimeout(300); await sw(-1); }, -2);
    await p.click('.rchip[data-round="3"]'); await p.waitForTimeout(1300); const c3 = await st(); ok(buono(c3) && c3.r === 3, 'tocco sul chip della 3ª', c3);
    await passo('scorrimento dopo il chip', () => sw(1), 1);
    await p.ctx.close(); });

  await sezione('Partite: passaggio tra le viste', async () => {
    const p = await apri(); await p.tab('partite');
    await p.evaluate(() => { window.__v = document.querySelector('#app .view'); window.__vt = 0; const o = document.startViewTransition; if (o) document.startViewTransition = function (f) { window.__vt++; return o.call(document, f); }; });
    const st = () => p.evaluate(() => { const sg = document.querySelector('#app .seg[aria-label="Vista partite"]'), i = sg.querySelector('.seg-ind').getBoundingClientRect(), on = sg.querySelector('[aria-pressed="true"]'), o = on.getBoundingClientRect();
      return { vista: on.dataset.pv, giornata: +((document.querySelector('#roundChips .rchip[aria-pressed="true"]') || {}).dataset || {}).round || 0, stessa: document.querySelector('#app .view') === __v, vt: __vt, pillola: Math.abs(i.left - o.left) < 2 && Math.abs(i.width - o.width) < 2 }; });
    const s1 = await st(); ok(s1.vista === 'round' && s1.pillola, 'Giornate si apre su tutto il girone', s1);
    await p.trascina(330, 90, 400); await p.waitForTimeout(1300); const s2 = await st(); ok(s2.vista === 'round' && s2.giornata === s1.giornata + 1, 'sulla giornata lo scorrimento cambia giornata', s2);
    await p.trascina(90, 330, 400); await p.waitForTimeout(1300); const s3 = await st(); ok(s3.giornata === s1.giornata, 'e torna indietro', s3);
    await p.tap('#app [data-pv="mine"]'); await p.waitForTimeout(1300); const s4 = await st(); ok(s4.vista === 'mine' && s4.stessa && s4.pillola, 'tocco sulla tua squadra: calendario, senza ridisegnare la pagina', s4);
    await p.trascina(90, 330, 500); await p.waitForTimeout(1300); const s5 = await st(); ok(s5.vista === 'round' && s5.stessa && !s5.vt && s5.pillola, 'scorrendo si torna a tutto il girone, senza dissolvenza', s5);
    await p.ctx.close(); });

  await sezione('Classifica: viste e pillola', async () => {
    const p = await apri(); await p.tab('classifica');
    await p.evaluate(() => { window.__v = document.querySelector('#app .view'); });
    const st = () => p.evaluate(() => { const sg = document.querySelector('.seg[aria-label="Classifica"]'), on = sg.querySelector('[aria-pressed="true"]'), i = sg.querySelector('.seg-ind');
      return { vista: on.dataset.cls, stessa: document.querySelector('#app .view') === __v, righe: document.querySelectorAll('#app .crow').length, marcatori: document.querySelectorAll('#app .mk, #app .mk-r, #app .mk-pc').length, pillola: !!i && Math.abs(i.getBoundingClientRect().left - on.getBoundingClientRect().left) < 3 }; });
    await p.tap('[data-cls="marcatori"]'); await p.waitForTimeout(1200); let s = await st(); ok(s.vista === 'marcatori' && s.marcatori > 0 && s.stessa && s.pillola, 'tocco su Marcatori', s);
    await p.trascina(330, 90, 600); await p.waitForTimeout(1300); s = await st(); ok(s.vista === 'stats' && s.pillola, 'scorrimento verso Statistiche', s);
    await p.trascina(70, 300, 600); await p.waitForTimeout(1300); await p.trascina(70, 300, 600); await p.waitForTimeout(1300); s = await st(); ok(s.vista === 'squadre' && s.righe > 1 && s.pillola, 'scorrimento fino a Squadre', s);
    await p.evaluate(() => document.querySelector('[data-srt="prj"]').click()); await p.waitForTimeout(3500);
    const n = await p.evaluate(() => document.querySelectorAll('.prjt .crow').length); ok(n > 1, 'classifica ordinata per proiezione', n);
    await p.ctx.close(); });

  await sezione('Barra in basso', async () => {
    const p = await apri(); const cur = () => p.evaluate(() => document.querySelector('nav.tabs [aria-current="page"]').dataset.tab);
    const xy = t => p.evaluate(t => { const r = document.querySelector('nav.tabs [data-tab="' + t + '"]').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, t);
    for (const t of ['partite', 'classifica', 'rosa', 'home']) { await p.tap('nav.tabs [data-tab="' + t + '"]'); await p.waitForTimeout(900); ok(await cur() === t, 'tocco su ' + t); }
    ok(await p.evaluate(() => document.querySelectorAll('nav.tabs [data-tab]').length) === 4, 'quattro schede in basso');
    await p.tap('#app [data-act="openSet"]'); await p.waitForTimeout(1300);
    ok(await p.evaluate(() => document.documentElement.getAttribute('data-curtab') === 'gestione' && !!document.querySelector('#app .navback')), 'ingranaggio in Home: si aprono le Impostazioni con Indietro');
    await p.tap('#app .navback'); await p.waitForTimeout(1300); ok(await cur() === 'home', 'Indietro riporta alla Home');
    let [x, y] = await xy('classifica'); const hx = (await xy('home'))[0]; await p.trascina(x, hx, y, 30, 250); await p.waitForTimeout(1000); ok(await cur() === 'home', 'trascinando la pillola fino a Home');
    await p.ctx.close(); });

  await sezione('Home: ogni tocco apre la sua scheda', async () => {
    const p = await apri();
    for (const [k, sel] of [['prossima partita', '.hm-mu'], ['ultimo risultato', '.hl'], ['obiettivo', '.hm-goal'], ['capocannoniere', '.bl-m1'], ['bomber', '.hx-l .plink'], ['stagione', '.hs-c[data-view]']]) {
      await p.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); }); await p.waitForTimeout(300);
      if (k === 'bomber' || k === 'obiettivo') { const f = k === 'bomber' ? 'cf' : 'ob'; ok(await p.evaluate(f => getComputedStyle(document.querySelector('[data-bl="' + f + '"]').parentNode.querySelector('.bl-fg')).visibility === 'hidden', f), 'la piega parte chiusa: ' + k); await p.evaluate(f => document.querySelector('[data-bl="' + f + '"]').click(), f); await p.waitForTimeout(700); }
      const el = await p.$(sel); if (!el) { ok(false, k, 'elemento non trovato'); continue; }
      await el.scrollIntoViewIfNeeded(); await el.tap(); await p.waitForTimeout(700); ok(await p.evaluate(() => document.getElementById('dlg').open), k); }
    await p.ctx.close(); });

  await sezione('Menu a comparsa in Home: si muovono senza salti', async () => {
    const p = await apri();
    for (const k of ['cf', 'st', 'ob']) for (const v of ['si apre', 'si chiude']) {
      const r = await p.evaluate(k => new Promise(res => { const b = document.querySelector('[data-bl="' + k + '"]'), box = b.closest('.home-grid>*'), n = box.nextElementSibling, y = []; scrollTo(0, b.getBoundingClientRect().top + scrollY - 300);
        setTimeout(() => { const t0 = performance.now(), Y = () => n.getBoundingClientRect().top + scrollY; y.push(Y()); b.click(); y.push(Y()); let h = box.offsetHeight, cambi = 0; (function g() { y.push(Y()); if (box.offsetHeight !== h) { h = box.offsetHeight; cambi++; } if (performance.now() - t0 < 1100) requestAnimationFrame(g); else res({ inizio: Math.abs(y[1] - y[0]), fine: Math.abs(y[y.length - 1] - y[y.length - 6]), corsa: Math.abs(y[y.length - 1] - y[0]), cambi, resti: document.querySelectorAll('.td-fondo,.td-mv,.td-in').length }); })(); }, 500); }), k);
      ok(r.inizio < 3 && r.fine < 1 && r.corsa > 20 && r.cambi <= 1 && !r.resti, k + ' ' + v, JSON.stringify(r)); }
    await p.ctx.close(); });

  await sezione('Partita persa a tavolino da tutte e due', async () => {
    const p = await apri({ team: 't_corsico' }), d = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data.json'), 'utf8')), uff = d.imported.rows;
    if (d.imported.uff) { await p.tab('classifica'); await p.waitForTimeout(900);
      const r = await p.evaluate(() => [...document.querySelectorAll('.cls-main .crow')].map(x => x.dataset.tid + ' ' + x.querySelector('.crow-main').innerText.trim().split(/\s+/).pop()));
      ok(r.length === 16 && uff.every(x => r.includes(x.teamId + ' ' + x.pts)), 'classifica come il comunicato ufficiale', r.join(', ')); await p.tab('home'); await p.waitForTimeout(700); }
    await p.tab('partite'); await p.waitForTimeout(700); await p.evaluate(() => [...document.querySelectorAll('[data-round="15"]')].find(x => x.offsetWidth).click()); await p.waitForTimeout(1300);
    await p.evaluate(() => [...document.querySelectorAll('[data-view="m15_5"]')].find(x => x.offsetWidth).click()); await p.waitForTimeout(700);
    const s = await p.evaluate(() => document.getElementById('dlg').innerText); ok(/A tavolino/.test(s) && /In campo era 2–2/.test(s) && !/Finale/.test(s), 'la scheda lo spiega', s.slice(0, 200));
    await p.ctx.close(); });

  await sezione('Gol dei marcatori completi', async () => {
    const F = { O: 'data.json', TC: 'terza-c.json', PB: 'prima-b.json' };
    for (const g of Object.keys(F)) { const d = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', F[g]), 'utf8')), p = await apri({ girone: g, team: d.teams[0].id });
      await p.tab('classifica'); await p.waitForTimeout(700); await p.evaluate(() => [...document.querySelectorAll('[data-cls="marcatori"]')].find(x => x.offsetWidth).click()); await p.waitForTimeout(900);
      await p.evaluate(() => { const b = document.querySelector('[data-act="mkAll"]'); if (b) b.click(); }); await p.waitForTimeout(700);
      const r = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.mk-pc,.mk-r,.mk-r2')].map(b => [b.dataset.player, +(/(\d+) gol$/.exec(b.getAttribute('aria-label')) || [])[1]])));
      const gf = {}, tot = {}; d.matches.forEach(m => { if (m.hg === '' || m.hg == null) return; gf[m.homeId] = (gf[m.homeId] || 0) + +m.hg; gf[m.awayId] = (gf[m.awayId] || 0) + +m.ag; });
      d.players.forEach(x => tot[x.teamId] = (tot[x.teamId] || 0) + (r[x.id] || 0)); const S = Object.values(tot).reduce((a, b) => a + b, 0), G = Object.values(gf).reduce((a, b) => a + b, 0);
      ok(Object.keys(tot).every(t => tot[t] <= (gf[t] || 0)), g + ': nessuna squadra ha più gol dei giocatori che gol segnati', JSON.stringify(tot)); ok(S >= G * .95, g + ': attribuito almeno il 95% dei gol', S + ' su ' + G); await p.ctx.close(); } });

  await sezione('Squalificati e diffidati', async () => {
    const leggi = () => JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data.json'), 'utf8')), d = leggi(), gioc = m => m.hg !== '' && m.hg != null, mie = d.matches.filter(m => gioc(m) && [m.homeId, m.awayId].includes('t_baggese')).sort((a, b) => a.date < b.date ? -1 : 1), R = d.players.filter(x => x.teamId === 't_baggese');
    const ult = mie[mie.length - 1].date, prima = mie[mie.length - 2].date, V = [[0, 'sq', { n: 1 }, ult], [1, 'sq', { n: 1 }, prima], [2, 'sq', { n: 3 }, prima], [3, 'dif', {}, prima], [4, 'dif', {}, prima], [4, 'sq', { n: 1, rec: 1 }, ult], [5, 'sq', { al: '2099-01-01' }, ult], [6, 'dif', {}, prima], [6, 'sq', { n: 1, rec: 1 }, prima], [7, 'sq', { n: 2 }, prima], [7, 'sq', { n: 1 }, ult]];
    const p = await apri({ team: 't_baggese', dati: () => { const x = leggi(); x.disciplina = { letti: [1], n: 1, data: ult, v: V.map(([i, k, z, g]) => ({ p: R[i].id, t: 't_baggese', cu: 1, d: g, k, ...z })) }; return x; } });
    await p.tab('rosa'); await p.waitForTimeout(700); await p.evaluate(() => [...document.querySelectorAll('[data-rtab="ros"]')].find(x => x.offsetWidth).click()); await p.waitForTimeout(900);
    const r = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.pl')].map(x => [x.dataset.player, (x.querySelector('.ds-t') || {}).innerText || ''])));
    ok([['Fermo 1 giornata'], [''], ['Fermo 2 giornate'], ['In diffida'], ['Fermo 1 giornata'], ['Fermo fino al 1 gen'], [''], ['Fermo 2 giornate'], ['']].every((z, i) => r[R[i].id] === z[0]), 'le giornate si scontano con le partite giocate', JSON.stringify(R.slice(0, 9).map(x => r[x.id])));
    await p.ctx.close(); });

  await sezione('La scheda della partita scorre, la pagina sotto no', async () => {
    const p = await apri({ team: 't_baggese' }); await p.waitForTimeout(1500); const vp = p.viewportSize(), cdp = await p.ctx.newCDPSession(p);
    const q = await p.evaluate(() => { const x = [...document.querySelectorAll('#app [data-view]')].find(e => { const r = e.getBoundingClientRect(); return r.width && r.top > 80 && r.bottom < innerHeight - 90; }); const r = x.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; });
    await p.mouse.click(q[0], q[1]); await p.waitForTimeout(1300);
    await p.evaluate(() => { const s = document.createElement('div'); s.style.cssText = 'height:900px;flex:none'; document.querySelector('#dlg .dlg').appendChild(s); });
    const y = k => Math.round(vp.height * k), x = Math.round(vp.width / 2), T = (type, yy) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: yy }] });
    for (let n = 0; n < 6; n++) { await T('touchStart', y(.85)); for (let i = 1; i <= 10; i++) { await T('touchMove', y(.85 - .05 * i)); await p.waitForTimeout(16); } await T('touchEnd'); await p.waitForTimeout(250); }
    const r = await p.evaluate(() => { const d = document.getElementById('dlg'); return { aperta: d.open, scheda: Math.round(d.scrollTop), pagina: Math.round(scrollY) }; });
    ok(r.aperta && r.scheda > 200, 'aperta toccando la riga, la scheda scorre', JSON.stringify(r)); ok(r.pagina === 0, 'la pagina sotto resta ferma', JSON.stringify(r)); await p.ctx.close(); });

  await sezione('Dati salvati da una versione vecchia dell’app', async () => {
    const p = await apri({ team: 't_baggese' }), K = 'baggese-2026-27', T = K + '|tc';
    await p.evaluate(([K, T]) => { [K, T].forEach(k => { const d = JSON.parse(localStorage.getItem(k)); delete d.disciplina; delete d.app; if (k === K) d.teams[0].name = 'Nome mio'; localStorage.setItem(k, JSON.stringify(d)); }); }, [K, T]);
    await p.goto(BASE); await p.waitForTimeout(3000);
    const r = await p.evaluate(([K, T]) => { const a = JSON.parse(localStorage.getItem(K)), b = JSON.parse(localStorage.getItem(T)); return { a: ((a.disciplina || {}).v || []).length, b: ((b.disciplina || {}).v || []).length, nome: a.teams[0].name, app: !!b.app }; }, [K, T]);
    ok(r.a > 0 && r.a === r.b && r.app, 'quello che la versione vecchia aveva scartato torna da solo', JSON.stringify(r)); ok(r.nome === 'Nome mio', 'le modifiche fatte a mano restano', JSON.stringify(r)); await p.ctx.close(); });

  await sezione('Stemmi già pronti quando cambia la pagina', async () => {
    const p = await apri(); await p.waitForTimeout(600);
    for (const t of ['partite', 'classifica', 'rosa', 'home']) { const r = await p.evaluate(t => new Promise(res => { document.querySelector('#app>.view').dataset.vecchia = 1; document.querySelector('nav.tabs [data-tab="' + t + '"]').click(); const t0 = performance.now(); (function g() { const v = document.querySelector('#app>.view:not([data-vecchia])'); if (!v) return performance.now() - t0 < 3000 ? requestAnimationFrame(g) : res({ tutti: 0 }); const V = [...v.querySelectorAll('.crest img')]; res({ tutti: V.length, no: V.filter(i => !i.classList.contains('ci') || !/^url/.test(getComputedStyle(i).backgroundImage)).length }); })(); }), t); await p.waitForTimeout(700); ok(r.tutti > 0 && r.no === 0, t, JSON.stringify(r)); }
    await p.ctx.close(); });

  await sezione('Tendine delle altre pagine: stesso movimento, nessun salto', async () => {
    const p = await apri(); await p.tab('classifica'); await p.waitForTimeout(700); await p.evaluate(() => document.querySelector('[data-cls="stats"]').click()); await p.waitForTimeout(1300);
    const vai = sel => p.evaluate(sel => new Promise(res => { const b = [...document.querySelectorAll(sel)].find(x => x.offsetWidth); scrollTo(0, b.getBoundingClientRect().top + scrollY - 220);
      setTimeout(() => { const Y = () => b.getBoundingClientRect().top, y0 = Y(); b.click(); const F = [Math.abs(Y() - y0)]; const t0 = performance.now(); (function g() { if (performance.now() - t0 < 470) F.push(Math.abs(Y() - y0)); if (performance.now() - t0 < 900) requestAnimationFrame(g); else res({ spostato: Math.max(...F), aperto: b.getAttribute('aria-expanded'), resti: document.querySelectorAll('.td-fondo,.td-mv,.td-in').length }); })(); }, 400); }), sel);
    for (const [nome, sel, ap] of [['record si apre', '[data-fold="rec"]', 'true'], ['primo record', '.rec .rx:nth-child(1) .rec-row', 'true'], ['un altro record: il primo si chiude e la riga resta sotto il dito', '.rec .rx:nth-child(3) .rec-row', 'true']]) { const r = await vai(sel); ok(r.spostato < 2 && r.aperto === ap && !r.resti, nome, JSON.stringify(r)); }
    ok(await p.evaluate(() => document.querySelectorAll('.rec .rx.open').length) === 1, 'resta aperto un record solo');
    await p.ctx.close(); });

  await sezione('Due scorrimenti di fila tra le giornate contano entrambi', async () => {
    const p = await apri(); await p.tab('partite'); await p.waitForTimeout(600); await p.evaluate(() => { const a = [...document.querySelectorAll('.rchip:not(.future)')]; a[a.length - 1].click(); }); await p.waitForTimeout(1300);
    for (const [ms, att] of [[16, 0], [80, 120]]) {
      const n = await p.evaluate(async ([ms, att]) => { const w = t => new Promise(r => setTimeout(r, t)), cur = () => +document.getElementById('roundCard').dataset.r, r0 = cur();
        const sw = async () => { const el = document.getElementById('roundCard'), mk = (t, x) => { const e = new Event(t, { bubbles: true, cancelable: true }); Object.defineProperty(e, 'touches', { value: x == null ? [] : [{ clientX: x, clientY: 300 }] }); return e; }; el.dispatchEvent(mk('touchstart', 120)); for (let i = 1; i <= 8; i++) { await w(ms); el.dispatchEvent(mk('touchmove', 120 + 150 * i / 8)); } document.dispatchEvent(mk('touchend', null)); };
        await sw(); if (att) await w(att); await sw(); await w(1500); return r0 - cur(); }, [ms, att]);
      ok(n === 2, ms < 40 ? 'gesti veloci' : 'gesti lenti', n); }
    await p.ctx.close(); });

  await sezione('Titoli e numeri non scattano a fine animazione', async () => {
    const p = await apri({ movimento: true });
    await p.evaluate(() => { const seg = () => { const o = {}, w = document.createTreeWalker(document.querySelector('#app>.view'), 4); let n; while ((n = w.nextNode())) { const e = n.parentElement; if (!n.data.trim() || e.closest('.mv-ov,.mv-gh,.mv-old,.mv-near') || !e.closest('h1,h2,.num')) continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (!b.height || b.top > innerHeight || b.bottom < 0) continue; const k = n.data.slice(0, 14) + '|' + e.className, q = k in o ? k + Object.keys(o).length : k; o[q] = [b.left, b.top]; } return o; };
      /* si guarda l'ultimo spostamento di ogni scritta: se è grande e arriva di colpo, è uno scatto */
      window.scatti = fa => new Promise(ok => { const t0 = performance.now(), L = []; fa(); const f = () => { L.push(seg()); if (performance.now() - t0 < 2300) return requestAnimationFrame(f); const fin = L[L.length - 1], out = []; for (const k in fin) for (let a = L.length - 1; a > 0; a--) { const A = L[a - 1][k], B = L[a][k]; if (!A || !B) break; const d = Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1])); if (d > .3) { if (d > 2) out.push(k + ' ' + d.toFixed(1)); break; } } ok(out); }; requestAnimationFrame(f); }); });
    for (const [n, q] of [['Giornate', 'nav.tabs [data-tab="partite"]'], ['Classifica', 'nav.tabs [data-tab="classifica"]'], ['Marcatori', '[data-cls="marcatori"]'], ['Squadre', 'nav.tabs [data-tab="rosa"]'], ['Home', 'nav.tabs [data-tab="home"]']]) {
      const r = await p.evaluate(q => scatti(() => document.querySelector(q).click()), q); ok(!r.length, n, r.slice(0, 4)); }
    await p.ctx.close(); });

  await sezione('Un solo carattere in tutta l’app (telefono)', async () => {
    const p = await apri(); const altri = () => p.evaluate(() => [...document.querySelectorAll('body *')].filter(e => e.offsetWidth && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).filter(e => !/^"?Archivo/.test(getComputedStyle(e).fontFamily)).map(e => e.className || e.tagName).slice(0, 5));
    for (const t of ['home', 'partite', 'classifica', 'rosa']) { await p.tab(t); await p.waitForTimeout(900); const a = await altri(); ok(!a.length, 'solo Archivo: ' + t, a); }
    ok(await p.evaluate(() => document.fonts.check('700 16px Archivo')), 'il carattere si carica'); ok(await p.evaluate(() => document.querySelectorAll('.mv-gh,.mv-fly,.mv-ve').length) === 0, 'finiti i movimenti non resta niente in giro'); await p.ctx.close(); });

  await sezione('Proiezione punti uguale in Home e in Squadre', async () => {
    const p = await apri({ attesa: 5000 }); const h = await p.evaluate(() => (document.querySelector('[data-hmprj]') || {}).textContent);
    await p.tab('rosa'); await p.waitForTimeout(1500); const s = await p.evaluate(() => ((document.querySelector('[data-prjline]') || {}).textContent || '').match(/(\d+) punti/));
    ok(h && s && h === s[1], 'stessa proiezione', { home: h, squadre: s && s[1] }); await p.ctx.close(); });

  await sezione('Le tue modifiche contro i dati di Tuttocampo', async () => {
    let D = D0; const p = await apri({ dati: () => D }); const K = 'baggese-2026-27';
    const get = () => p.evaluate(K => { const S = JSON.parse(localStorage.getItem(K)), m = x => S.matches.find(y => y.id === x); return { m1: [m('m1_1').hg, m('m1_1').ag], m2: [m('m1_2').hg, m('m1_2').ag], tc: !!localStorage.getItem(K + '|tc'), rig: (m('m1_1').pens || []).length }; }, K);
    const s0 = await get(); ok(s0.tc, 'la copia di Tuttocampo è salvata');
    await p.evaluate(K => { const S = JSON.parse(localStorage.getItem(K)), m = S.matches.find(y => y.id === 'm1_1'); m.hg = 9; m.pens = [{ playerId: 'p_bag_16', how: 'parato', keeperId: '', min: '30' }]; S.updatedAt = new Date().toISOString(); localStorage.setItem(K, JSON.stringify(S)); }, K);
    D = JSON.parse(JSON.stringify(D0)); D.updatedAt = new Date(Date.now() + 60000).toISOString(); D.matches.find(y => y.id === 'm1_2').hg = 7; D.matches.find(y => y.id === 'm1_1').ag = 5;
    await p.reload(); await p.waitForTimeout(3500); const s1 = await get();
    ok(s1.m1[0] == 9 && s1.m1[1] == s0.m1[1] && s1.rig === 1, 'la tua modifica vince sul dato nuovo', s1);
    ok(s1.m2[0] == 7, 'il resto arriva da Tuttocampo', s1);
    await p.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); }); await p.tab('gestione');
    await p.evaluate(() => document.querySelector('[data-act="tcSync"]').click()); await p.waitForTimeout(600); await p.evaluate(() => document.querySelector('[data-act="tcSyncGo"]').click()); await p.waitForTimeout(900);
    const s2 = await get(); ok(s2.m1[0] == D.matches.find(y => y.id === 'm1_1').hg && s2.m1[1] == 5 && s2.rig === 0, 'Sincronizza rimette i dati di Tuttocampo', s2);
    await p.ctx.close(); });

  await sezione('Impostazioni', async () => {
    const p = await apri(); await p.tab('gestione');
    ok(await p.evaluate(() => { const d = document.querySelector('.sg-av'); const era = d.open; d.querySelector('summary').click(); return !era && d.open; }), 'le voci di rado stanno in Avanzate'); await p.waitForTimeout(300);
    for (const k of ['import', 'teams', 'set', 'code', 'backup']) { const v = await p.evaluate(k => { const d = document.querySelector('.gdet[data-gk="' + k + '"]'); d.querySelector('summary').click(); return new Promise(r => setTimeout(() => r(d.open && d.querySelector('.gdet-body').innerText.trim().length > 10), 300)); }, k); ok(v, 'si apre: ' + k); }
    for (const [a, v] of [['data-new', '1'], ['data-player', 'new'], ['data-act', 'follow']]) { await p.evaluate(([a, v]) => { const d = document.getElementById('dlg'); if (d.open) d.close(); document.querySelector('#app [' + a + '="' + v + '"]').click(); }, [a, v]); await p.waitForTimeout(700); ok(await p.evaluate(() => document.getElementById('dlg').open), 'apre la scheda: ' + a + '=' + v); }
    await p.evaluate(() => document.getElementById('dlg').close()); await p.waitForTimeout(300);
    await p.evaluate(() => document.querySelector('[data-themeset="dark"]').click()); await p.waitForTimeout(400); ok(await p.evaluate(() => document.documentElement.getAttribute('data-theme')) === 'dark', 'tema scuro');
    await p.evaluate(() => document.querySelector('[data-themeset="auto"]').click()); await p.ctx.close(); });

  await sezione('Rigori nella modifica della partita', async () => {
    const m = D0.matches.find(x => x.homeId === 't_corsico' && x.awayId === 't_baggese' && x.hg !== '') || D0.matches.find(x => x.hg !== '');
    const p = await apri(); await p.premi('data-edit', m.id);
    if (!(await p.$('[data-pn="0"]'))) { await p.evaluate(() => document.querySelector('[data-act="addPen"]').click()); await p.waitForTimeout(400); }
    await p.evaluate(h => { const s = document.querySelector('[data-pn="0"]'), g = [...s.querySelectorAll('optgroup')].find(g => g.label.indexOf(h) >= 0) || s.querySelectorAll('optgroup')[0]; s.value = g.querySelectorAll('option')[0].value; s.dispatchEvent(new Event('change', { bubbles: true })); const k = document.querySelector('[data-pnk="0"]'); k.value = 'parato'; k.dispatchEvent(new Event('change', { bubbles: true })); }, 'Corsico'); await p.waitForTimeout(400);
    const g = await p.evaluate(() => { const g = document.querySelector('[data-pngk="0"]'); return g ? [...g.querySelectorAll('optgroup')].map(x => x.label).join(',') + ' ' + g.options.length : null; });
    ok(g && /Portieri/.test(g), 'parato: compare l’elenco dei portieri dell’altra squadra', g);
    await p.evaluate(() => { const k = document.querySelector('[data-pnk="0"]'); k.value = 'fuori'; k.dispatchEvent(new Event('change', { bubbles: true })); }); await p.waitForTimeout(400);
    ok(!(await p.$('[data-pngk="0"]')), 'fuori: il portiere sparisce'); await p.ctx.close(); });

  await sezione('Simula la giornata', async () => {
    const p = await apri(); await p.premi('data-sim', '1');
    const n = await p.evaluate(() => document.querySelectorAll('#dlg .sim-m').length); ok(n >= 1, 'pronostico di ogni partita della prossima giornata', n);
    const tot = await p.evaluate(() => document.querySelectorAll('#dlg [data-simpanel="p"] .sim-r').length); ok(tot === D0.teams.length, 'classifica più probabile con tutte le squadre', tot);
    await p.evaluate(() => document.querySelector('[data-simtab="s"]').click()); await p.waitForTimeout(500);
    const prima = await p.evaluate(() => document.querySelector('#dlg .sim-tw .sim-r.me b').textContent);
    await p.evaluate(() => { const ed = document.querySelector('.sim-ed.me') || document.querySelector('.sim-ed'); for (let i = 0; i < 6; i++) { const x = ed.querySelector('[data-simstep$="|0|-1"]'); if (x && !x.disabled) x.click(); } ed.querySelector('[data-simstep$="|1|1"]').click(); }); await p.waitForTimeout(300);
    let dopo = await p.evaluate(() => document.querySelector('#dlg .sim-tw .sim-r.me b').textContent);
    if (dopo === prima) { // se la squadra seguita gioca in trasferta il risultato non cambia: allora fa vincere la squadra di casa
      await p.evaluate(() => { const ed = document.querySelector('.sim-ed.me') || document.querySelector('.sim-ed'); for (let i = 0; i < 8; i++) ed.querySelector('[data-simstep$="|0|1"]').click(); }); await p.waitForTimeout(300);
      dopo = await p.evaluate(() => document.querySelector('#dlg .sim-tw .sim-r.me b').textContent); }
    ok(prima !== dopo || !(await p.$('.sim-ed.me')), 'cambiando i gol la classifica si aggiorna', prima + ' → ' + dopo);
    await p.evaluate(() => document.querySelector('[data-simreset]').click()); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = document.querySelector('[data-simn="3"]'); if (b) b.click(); }); await p.waitForTimeout(500);
    const t3 = await p.evaluate(() => ({ g: document.querySelectorAll('#dlg [data-simpanel="s"] .sim-rh').length, e: document.querySelectorAll('#dlg [data-simpanel="s"] .sim-ed').length, h: document.querySelector('#dlg h2').textContent }));
    ok(t3.g === 3 && t3.e > 16 && /3 giornate/.test(t3.h), 'Simula 3 giornate: tre giornate da cambiare', t3);
    const fine = await p.evaluate(() => { const b = [...document.querySelectorAll('.sim-ns-q button')].pop(); b.click(); return { h: document.querySelector('#dlg h2').textContent, rd: document.querySelectorAll('#dlg [data-simpanel="s"] .sim-rd').length, tab: document.querySelectorAll('#dlg [data-simpanel="s"] .sim-tw .sim-r').length }; });
    ok(/Simula \d+ giornate/.test(fine.h) && fine.rd > 3 && fine.tab > 10, 'Simula fino a fine stagione: giornate in tendine, classifica in cima', fine);
    await p.evaluate(() => { const b = document.querySelector('[data-simn="1"]'); if (b) b.click(); }); await p.waitForTimeout(400);
    ok(await p.evaluate(() => document.querySelector('#dlg .sim-tw .sim-r.me b').textContent) === prima, 'riparti dal pronostico'); await p.ctx.close(); });

  await sezione('Simula la giornata in Partite', async () => {
    const p = await apri(); await p.tab('partite'); await p.evaluate(() => document.querySelector('#app [data-pv="round"]').click()); await p.waitForTimeout(1200);
    ok(await p.evaluate(() => !!document.querySelector('#roundCard .rc-head .sim-ib')), 'icona accanto alle frecce della prossima giornata');
    ok(await p.evaluate(() => !!document.querySelector('#roundCard .gb')), 'giornata in breve e Top 11 restano');
    await p.evaluate(() => document.querySelector('#roundCard .sim-ib').click()); await p.waitForTimeout(900);
    const n = await p.evaluate(() => document.getElementById('dlg').open ? document.querySelectorAll('#dlg .sim-m').length : 0); ok(n >= 1, 'toccandola si apre la simulazione', n); await p.ctx.close(); });

  await sezione('Giorno della partita in Home', async () => {
    const nx = D0.matches.filter(m => (m.homeId === 't_baggese' || m.awayId === 't_baggese') && m.hg === '' && m.date && m.time).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
    if (!nx) { ok(true, 'nessuna partita futura con orario: prova saltata'); return; }
    const ko = new Date(nx.date + 'T' + nx.time + ':00+01:00');
    let p = await apri({ ora: new Date(ko.getTime() - 3 * 36e5 - 10 * 6e4).toISOString() });
    let t = await p.evaluate(() => document.querySelector('.hm-nx').innerText.replace(/\n+/g, ' | '));
    ok(/\boggi\b/i.test(t) && /\d\d:\d\d/.test(t) && /tra 3 h 10 min/.test(t) && /9°/.test(t) && /mappa/.test(t), 'conto alla rovescia, meteo e campo', t); await p.ctx.close();
    p = await apri({ ora: new Date(ko.getTime() - 3 * 36e5).toISOString(), meteo: false });
    t = await p.evaluate(() => document.querySelector('.hm-nx').innerText); ok(/non disponibile/.test(t), 'senza rete il meteo dice non disponibile'); await p.ctx.close();
    p = await apri({ ora: new Date(ko.getTime() - 4 * 864e5).toISOString() });
    t = await p.evaluate(() => document.querySelector('.hm-nx').innerText); ok(/tra 4 giorni/i.test(t) && /giornata,? in (casa|trasferta)/.test(t) && !/mappa/.test(t), 'gli altri giorni la Home resta normale'); await p.ctx.close(); });

  await sezione('Carriera nella scheda del giocatore', async () => {
    const p = await apri({ togli: ['baggese-fold-car'] }); await p.premi('data-player', 'p_bag_16');
    ok(await p.evaluate(() => !!document.querySelector('#dlg .car-fd:not(.open)')), 'la tendina è chiusa');
    await p.evaluate(() => document.querySelector('#dlg [data-fold="car"]').click()); await p.waitForTimeout(800);
    const r = await p.evaluate(() => document.querySelectorAll('#dlg .car-fd.open .car-r').length); ok(r >= 1, 'si apre con la stagione in corso', r);
    await p.ctx.close(); });

  await sezione('Fluidità (telefono rallentato 4 volte)', async () => {
    const p = await apri({ togli: ['baggese-fold-live', 'baggese-fold-rec', 'baggese-fold-cal'] }); await p.cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.tab('classifica'); await p.waitForTimeout(2000);
    const misura = async (nome, js) => { await p.evaluate(() => { window.__f = []; let l = performance.now(); window.__go = true; (function f(t) { window.__f.push(t - l); l = t; if (window.__go) requestAnimationFrame(f); })(performance.now()); });
      await p.evaluate(js); await p.waitForTimeout(900); const r = await p.evaluate(() => { window.__go = false; const f = window.__f.slice(1); return { max: Math.round(Math.max(...f)), oltre50: f.filter(x => x > 50).length }; });
      /* un fotogramma più lungo è ammesso: è quello in cui si prepara la vista nuova, prima che il movimento parta (MV_A) */ avviso(r.max < 140 && r.oltre50 <= 2, 'senza scatti: ' + nome, r); await p.waitForTimeout(1500); };
    await misura('Classifica › Marcatori', () => document.querySelector('[data-cls="marcatori"]').click());
    await misura('Classifica › Statistiche', () => document.querySelector('[data-cls="stats"]').click());
    await misura('apertura di una tendina', () => document.querySelector('[data-fold="rec"]').click());
    await misura('Classifica › Squadre', () => document.querySelector('[data-cls="squadre"]').click());
    await p.ctx.close(); });

  await sezione('Versione desktop con meno movimento', async () => {
    const c = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', serviceWorkers: 'block', timezoneId: 'Europe/Rome' });
    await c.addInitScript(() => { try { localStorage.setItem('baggese-myteam', 't_baggese'); localStorage.setItem('baggese-mygirone', 'O'); } catch (e) {} });
    await c.route(/open-meteo/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => errori.push('desktop: ' + e.message)); await p.goto(BASE + 'desktop.html'); await p.waitForTimeout(3000);
    await p.evaluate(() => { const d = document.getElementById('dlg'); if (d && d.open) d.close(); });
    const v = await p.evaluate(() => { const q = s => document.querySelector(s), r = s => q(s) && q(s).getBoundingClientRect();
      const b = s => r(s) && r(s).bottom, uguali = (x, y) => b(x) != null && b(y) != null && Math.abs(b(x) - b(y)) < 2;
      return { partita: !!q('.sx-stage .sx-cd, .sx-stage .sx-sc'), numeri: document.querySelectorAll('.sx-kp > div').length, stagione: document.querySelectorAll('.sx-st .sx-c').length, linea: !!q('.sx-st .ln'), righe: document.querySelectorAll('.dk-tb-r').length,
        menu: r('nav.tabs').top === 14 && r('nav.tabs').height === 52 && Math.abs(r('nav.tabs').left + r('nav.tabs').right - document.documentElement.clientWidth) < 4, allineati: uguali('.dk-c.dk-cmp', '.dk-c.dk-lr') && uguali('.dk-c.dk-sc', '.dk-c.dk-rd') && uguali('.dk-c.dk-tb', '.dk-c.dk-rd') }; });
    ok(v.partita && v.numeri > 5 && v.stagione > 5 && v.linea && v.righe > 1 && v.menu && v.allineati, 'Home: partita a tutto schermo, stagione e schede allineate', v);
    const cd1 = await p.evaluate(() => (document.querySelector('.sx-cd') || {}).innerText); await p.waitForTimeout(1600);
    ok(await p.evaluate(x => !document.querySelector('.sx-cd') || document.querySelector('.sx-cd').innerText !== x, cd1), 'il conto alla rovescia scorre');
    await p.hover('.sx-c[data-view]'); await p.waitForTimeout(500);
    ok(await p.evaluate(() => document.querySelector('.sx-st').classList.contains('hov') && /giornata/.test(document.querySelector('.sx-tip').innerText)), 'La stagione: il mouse racconta la partita');
    await p.evaluate(() => scrollTo(0, 9999)); await p.waitForTimeout(1200);
    ok(await p.evaluate(() => [...document.querySelectorAll('#app .card')].every(x => getComputedStyle(x).opacity === '1')), 'scorrendo compaiono tutte le schede');
    await p.evaluate(() => document.querySelector('.dk-lr-b, .dk-rd .board').click()); await p.waitForTimeout(900);
    const dr = await p.evaluate(() => { const d = document.getElementById('dlg'), r = d.getBoundingClientRect(); return d.open && Math.round(r.right) === innerWidth; });
    ok(dr, 'le schede si aprono come pannello a destra');
    await p.evaluate(() => document.getElementById('dlg').close());
    await p.evaluate(() => document.querySelector('nav.tabs [data-tab="partite"]').click()); await p.waitForTimeout(1200);
    const pt = await p.evaluate(() => ({ sx: !!document.querySelector('#dkCal .cal-row'), dx: !!document.getElementById('roundCard'), r: document.querySelector('#roundCard').getAttribute('data-r') }));
    ok(pt.sx && pt.dx, 'Partite: la tua squadra e la giornata insieme', pt);
    await p.evaluate(() => { const rows = [...document.querySelectorAll('#dkCal .cal-row')].filter(x => x.dataset.r !== document.getElementById('roundCard').getAttribute('data-r')); rows[0].querySelector('.cal-main').click(); }); await p.waitForTimeout(1400);
    const r2 = await p.evaluate(() => ({ r: document.getElementById('roundCard').getAttribute('data-r'), on: document.querySelector('#dkCal .cal-row.dk-on') && document.querySelector('#dkCal .cal-row.dk-on').dataset.r, dlg: document.getElementById('dlg').open }));
    ok(r2.r !== pt.r && r2.on === r2.r && !r2.dlg, 'un clic su una partita a sinistra porta a destra la sua giornata', r2);
    await p.evaluate(() => document.querySelector('nav.tabs [data-tab="classifica"]').click()); await p.waitForTimeout(1200);
    ok(await p.evaluate(() => document.querySelectorAll('.dk-cls-a .dk-mk-r').length > 3), 'Classifica: marcatori a lato della tabella');
    await p.evaluate(() => document.querySelector('nav.tabs [data-tab="rosa"]').click()); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelectorAll('.dk-rail-b')[0].click()); await p.waitForTimeout(1200);
    ok(await p.evaluate(() => document.querySelector('.dk-rail-b.on') === document.querySelectorAll('.dk-rail-b')[0]), 'Squadre: un clic sullo stemma cambia squadra');
    await p.keyboard.press('Control+k'); await p.waitForTimeout(300); await p.keyboard.type('pomer'); await p.waitForTimeout(200); await p.keyboard.press('Enter'); await p.waitForTimeout(1000);
    ok(await p.evaluate(() => document.getElementById('dlg').open && /Pomer/.test(document.getElementById('dlgBody').innerText)), 'ricerca: Ctrl K, nome, Invio apre la scheda');
    await p.evaluate(() => document.getElementById('dlg').close()); await p.waitForTimeout(300);
    await p.keyboard.press('2'); await p.waitForTimeout(1200);
    const k1 = await p.evaluate(() => document.getElementById('roundCard').dataset.r); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900);
    ok(await p.evaluate(k1 => document.documentElement.getAttribute('data-curtab') === 'partite' && document.getElementById('roundCard').dataset.r === String(+k1 + 1), k1), 'tastiera: 2 apre Partite, → giornata dopo');
    await p.keyboard.press('3'); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelector('.dk-sub [data-cls="marcatori"]').click()); await p.waitForTimeout(1400);
    ok(await p.evaluate(() => !!document.querySelector('#app .mk, #app .mk-r, #app .mk-pc') && document.querySelector('.dk-sub [data-cls="marcatori"]').getAttribute('aria-pressed') === 'true'), 'barra laterale: Classifica › Marcatori');
    for (const t of ['partite', 'classifica', 'rosa', 'gestione']) { await p.evaluate(t => document.querySelector('nav.tabs [data-tab="' + t + '"]').click(), t); await p.waitForTimeout(900); ok(await p.evaluate(t => document.querySelector('nav.tabs [aria-current="page"]').dataset.tab === t, t), 'desktop: ' + t); }
    await c.close(); });

  await sezione('Home del computer che si racconta scorrendo', async () => {
    const c = await b.newContext({ viewport: { width: 1440, height: 810 }, serviceWorkers: 'block', timezoneId: 'Europe/Rome' });
    await c.addInitScript(() => { try { localStorage.setItem('baggese-myteam', 't_baggese'); localStorage.setItem('baggese-mygirone', 'O'); } catch (e) {} });
    await c.route(/open-meteo/, r => r.abort());
    const p = await c.newPage(); p.on('pageerror', e => errori.push('scorri: ' + e.message)); await p.goto(BASE + 'desktop.html'); await p.waitForTimeout(4500);
    await p.waitForFunction(() => { const b = document.querySelectorAll('.sc-nw button'); return b.length === 3 && getComputedStyle(b[2]).opacity === '1'; }, null, { timeout: 9000, polling: 150 }).catch(() => {});
    const a = await p.evaluate(() => { const c = document.querySelector('.st-cv'), n = document.querySelector('.sc-nw').getBoundingClientRect(); return { w: document.querySelector('.sc-j').dataset.w, tela: !!c && c.width > 400, n: [...document.querySelectorAll('.sc-nw button')].map(x => x.innerText.replace(/\s+/g, ' ').trim()), dentro: n.bottom <= innerHeight + 1 && document.querySelector('.sc-nw').scrollWidth <= innerWidth, s: document.querySelectorAll('.sc-s').length }; }); ok(a.w === 'BAGGESE' && a.tela && a.n.length === 3 && /°.*punti/.test(a.n[0]) && a.dentro && a.s >= 3, 'la maglia di stoffa e le tre notizie', a);
    await p.evaluate(() => { const s = document.querySelector('[data-sc="maglia"]'); scrollTo(0, (s.offsetHeight - innerHeight) * .4); }); await p.waitForTimeout(1500); ok(await p.evaluate(() => document.querySelector('.st-cv').style.visibility === 'hidden'), 'scorrendo il sipario si apre del tutto');
    const vai = async (n, q) => { await p.evaluate(([n, q]) => { const s = document.querySelector('[data-sc="' + n + '"]'), r = s.getBoundingClientRect(); scrollTo(0, r.top + scrollY + (r.height - innerHeight) * q); }, [n, q]); await p.waitForTimeout(1300); };
    await vai('classifica', 1); const cl = await p.evaluate(() => { const rows = [...document.querySelectorAll('.sc-r')].map(x => [x.getBoundingClientRect().top, +x.querySelector('b').textContent]).sort((x, y) => x[0] - y[0]).map(x => x[1]); return { rows, ok: rows.every((v, i) => !i || rows[i - 1] >= v), r: document.querySelector('[data-r]').textContent }; });
    ok(cl.ok && cl.rows.length > 10, 'la corsa finisce con la classifica giusta', cl);
    await vai('stagione', 1); ok(await p.evaluate(() => /\d+°/.test(document.querySelector('[data-p]').textContent) && +document.querySelector('[data-q]').textContent > 0), 'stagione: posizione e punti seguono il pallone');
    await vai('marcatori', .8); const mk = await p.evaluate(() => { const e = document.querySelector('.sc-p'), a = e.children[0].getBoundingClientRect(), n = e.children[1].getBoundingClientRect(); return { a: a.right, n: n.left, r: n.right, W: innerWidth }; }); ok(mk.a <= mk.n + 6 && mk.a > mk.W * .6 && mk.r <= mk.W, 'marcatori: il nome riempie la fascia senza toccare il numero', mk);
    await p.evaluate(() => document.querySelector('.sc-p').click()); await p.waitForTimeout(700); ok(await p.evaluate(() => document.getElementById('dlg').open), 'clic su un marcatore: si apre la sua scheda'); await p.evaluate(() => document.getElementById('dlg').close());
    await p.evaluate(() => document.querySelector('.sc-go [data-tab="partite"]').click()); await p.waitForTimeout(1200); ok(await p.evaluate(() => !!document.getElementById('dkCal') && !document.documentElement.classList.contains('sc-on')), 'dal fondo si va a Partite');
    await p.evaluate(() => document.querySelector('nav.tabs [data-tab="home"]').click()); await p.waitForTimeout(1500);
    const pi = await p.evaluate(() => [document.querySelector('.sx-ind').getBoundingClientRect().left, document.querySelector('#tabs [aria-current="page"]').getBoundingClientRect().left]); ok(Math.abs(pi[0] - pi[1]) < 3, 'tornando in Home la pillola del menu sta sulla voce giusta', pi);
    for (const [tb, nome] of [['partite', 'PARTITE'], ['classifica', 'CLASSIFICA'], ['rosa', 'BAGGESE'], ['gestione', 'IMPOSTAZIONI']]) { await p.evaluate(x => document.querySelector('#tabs [data-tab="' + x + '"]').click(), tb); await p.waitForTimeout(1700);
      const ti = await p.evaluate(() => { const t = document.querySelector('.pz-t'), r = t.getBoundingClientRect(), q = t.firstElementChild.getBoundingClientRect(); return { x: t.textContent, w: r.width, q: q.width, h: document.querySelector('nav.tabs').offsetHeight, sub: !!document.querySelector('.dk-sub'), sb: document.documentElement.scrollWidth - innerWidth, h1: !!document.querySelector('#app .dk-ph h1') }; });
      ok(ti.x === nome && Math.abs(ti.w - ti.q) < 3 && ti.sb <= 0 && ti.h1 && ti.h === (ti.sub ? 96 : 52), 'titolo da bordo a bordo e menu giusto: ' + nome, ti); }
    await p.evaluate(() => document.querySelector('#tabs [data-tab="classifica"]').click()); await p.waitForTimeout(1500); await p.evaluate(() => scrollTo(0, 500)); await p.waitForTimeout(900);
    ok(await p.evaluate(() => document.querySelector('nav.tabs').offsetHeight) === 52, 'scendendo il menu si richiude');
    await c.close(); });

  ok(!errori.length, 'nessun errore JavaScript durante le prove', errori.slice(0, 5));
  await b.close(); srv.close();
  const no = esiti.filter(e => !e[0]);
  console.log('\n' + (no.length ? 'PROVE NON SUPERATE: ' + no.length + ' su ' + esiti.length : 'Prove superate: ' + esiti.length + ' su ' + esiti.length));
  process.exit(no.length ? 1 : 0);
})();
