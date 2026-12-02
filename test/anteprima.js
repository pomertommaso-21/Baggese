/* Anteprime PRIMA/DOPO affiancate, una immagine per punto.
   Uso: node test/anteprima.js <cartella app PRIMA> <cartella app DOPO> <cartella uscita> <file dei punti .js>
   Il file dei punti esporta [{nome, titolo, w, h, mobile, prep: async (p) => {...}}]: prep porta la pagina nel punto da mostrare. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const TIPI = { '.html': 'text/html', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.woff': 'font/woff', '.webmanifest': 'application/manifest+json' };
function server(root) { const s = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html'; const p = path.join(root, f);
  if (!p.startsWith(root) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': TIPI[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s))); }
(async () => {
  const [A, B, OUT, PUNTI] = process.argv.slice(2).map(x => path.resolve(x)); fs.mkdirSync(OUT, { recursive: true });
  const punti = require(PUNTI), sa = await server(A), sb = await server(B), br = await chromium.launch(); global.sb = sb;
  const foto = async (srv, pt) => {
    const mob = pt.mobile !== false;
    const c = await br.newContext({ viewport: { width: pt.w || 393, height: pt.h || 760 }, deviceScaleFactor: 2, isMobile: mob, hasTouch: mob, serviceWorkers: 'block', colorScheme: pt.dark ? 'dark' : 'light', timezoneId: 'Europe/Rome', reducedMotion: 'reduce' });
    await c.addInitScript(f => { try { localStorage.setItem('baggese-myteam', 't_baggese'); localStorage.setItem('baggese-mygirone', 'O'); localStorage.setItem('baggese-follow', JSON.stringify(f)); } catch (e) {} },
      ['t_baggese', 'sp_agape', 'pa_quintoromano', 'pb_zeta', 'pg_realtrezzano', 'tc_vllaznialelite']);
    await c.route(/open-meteo/, r => r.abort());
    const p = await c.newPage(); await p.goto('http://127.0.0.1:' + srv.address().port + '/' + (pt.pagina || '')); await p.waitForTimeout(3000);
    await p.addStyleTag({ content: '*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}' });
    await pt.prep(p, srv === sb); await p.waitForTimeout(900);
    const b = pt.el ? null : await p.screenshot({ fullPage: !!pt.full });
    const buf = pt.el ? await (await p.$(pt.el)).screenshot() : b; await c.close(); return buf.toString('base64');
  };
  for (const pt of punti) {
    const a = await foto(sa, pt), b = await foto(sb, pt);
    const c = await br.newContext({ viewport: { width: 400, height: 300 }, deviceScaleFactor: 1 }), p = await c.newPage();
    await p.setContent(`<html><body style="margin:0;background:#e9e9ee;font:600 15px system-ui,sans-serif;color:#111">
      <div style="padding:18px 22px 6px;font-size:22px;font-weight:800">${pt.titolo}</div>
      <div style="display:flex;gap:22px;padding:10px 22px 22px;align-items:flex-start">
      ${[[(pt.lab || ['PRIMA', 'DOPO'])[0], a, '#8a8a93'], [(pt.lab || ['PRIMA', 'DOPO'])[1], b, '#c8102e']].map(([t, s, col]) => `<div><div style="margin:0 0 8px;font-size:14px;letter-spacing:.12em;color:${col}">${t}</div>
      <img src="data:image/png;base64,${s}" style="width:${(pt.mostra || 393)}px;display:block;border-radius:14px;box-shadow:0 2px 12px rgba(0,0,0,.15)"></div>`).join('')}</div></body></html>`);
    await p.waitForTimeout(300); const el = await p.$('body > div:last-child'); const box = await p.evaluate(() => ({ w: document.body.scrollWidth, h: document.body.scrollHeight }));
    await p.setViewportSize({ width: box.w, height: box.h }); await p.screenshot({ path: path.join(OUT, pt.nome + '.png'), fullPage: true }); await c.close();
    console.log('fatta ' + pt.nome);
  }
  await br.close(); sa.close(); sb.close();
})();
