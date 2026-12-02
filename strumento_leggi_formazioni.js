/* Formazioni delle partite di una giornata, dal "Tabellino" di Tuttocampo, dal Chrome dell'utente.
   Uso: aprire https://www.tuttocampo.it/robots.txt, incollare questo file, poi:
     FORMAZIONI("SecondaCategoria/GironeOMilano", 11)
     FORMAZIONI("SecondaCategoria/GironeOMilano", 11, 3000, ["11.2", "11.5"])   // solo queste partite (rilettura)
   Una pagina alla volta con pausa; ogni pagina letta resta in localStorage ("lf_<girone>_<giornata>"), quindi si riprende.
   Righe in window.__lf.out:
     T|giornata|chiave|casa|ospite                         una per partita letta
     F|chiave|1 o 2 (ordine nel tabellino)|SQUADRA come scritta nel tabellino|titolari separati da ;|entrati dalla panchina separati da ;
     Y|chiave|minuto|giocatore|lettera squadra             ammoniti
     X|chiave|minuto|giocatore|lettera squadra             espulsi
     N|chiave|nessun tabellino                              partita senza formazioni pubblicate */
window.FORMAZIONI = async function(gp, N, PAUSA, SOLO){
  PAUSA = PAUSA || 3000;
  const KEY = 'lf_'+gp+'_'+N, B = 'https://www.tuttocampo.it/Lombardia/'+gp+'/';
  const st = JSON.parse(localStorage.getItem(KEY) || '{}'); const save = () => localStorage.setItem(KEY, JSON.stringify(st));
  window.__lf = {step:'', n:0, err:[], out:[]};
  const f = document.createElement('iframe'); f.style.cssText='position:fixed;left:0;top:0;width:1200px;height:900px;opacity:.01;pointer-events:none;z-index:-1;border:0'; document.body.appendChild(f);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function page(u, ready, read, max){
    if (st[u] !== undefined) return st[u];
    f.src = u; const t = Date.now(); let ok = false; await sleep(600); const path = u.replace('https://www.tuttocampo.it','');
    while (Date.now()-t < (max||25000)) { let v = false; try { const d = f.contentDocument; if (d && d.location.href.indexOf(path) >= 0) v = ready(d); } catch(e){} if (v) { ok = true; break; } await sleep(400); }
    if (!ok) __lf.err.push('lenta: '+u.split('/').slice(-3).join('/'));
    let r = null; try { r = read(f.contentDocument); } catch(e){ __lf.err.push(e.message); }
    f.src = 'about:blank'; __lf.n++; if (ok) { st[u] = r; save(); } await sleep(PAUSA); return r;
  }
  const nomi = s => s.split(/,\s*/).map(x => x.trim()).filter(Boolean);
  const pulisci = x => x.replace(/\s*\([^)]*\)/g, '').trim();
  __lf.step = 'giornata';
  const links = SOLO ? SOLO.map(k => '/Lombardia/'+gp+'/Partita/'+k+'/x') : (await page(B+'Giornata'+N, d => d.querySelectorAll('a[href*="/Partita/"]').length > 2,
    d => [...new Set([...d.querySelectorAll('a[href*="/Partita/"]')].map(a => a.pathname))], 20000) || []);
  for (const p of links) {
    const key = (p.match(/Partita\/(\d+\.\d+)/)||[])[1]; __lf.step = 'partita '+key;
    const r = await page('https://www.tuttocampo.it'+p, d => /\nTabellino [^\n]+ \d+ - \d+[\s\S]*\nA disposizione:[\s\S]*\nA disposizione:/.test(d.body ? d.body.innerText : ''), d => {
      const t = d.body.innerText, out = [], teams = (d.title||'').split(':')[0].trim().split(' - ');
      out.push('T|'+N+'|'+key+'|'+teams[0]+'|'+(teams[1]||''));
      const i = t.search(/\nTabellino [^\n]+ \d+ - \d+/);
      if (i < 0) { out.push('N|'+key+'|nessun tabellino'); return out; }
      const L = t.slice(i, i+5000).split('\n').map(s => s.trim()).filter(Boolean); let side = 0, cur = null;
      L.forEach(s => {
        const m = s.match(/^([A-Z0-9À-Ý .'’&-]{3,}?)(?:\s*\([\d-]+\))?:\s*(.+)$/);
        if (m && !/^(MARCATORI|AMMONITI|ESPULSI|ARBITRO|STADIO|NOTE|ASSISTENTI)/.test(m[1])) { cur = {nm: m[1].trim(), tit: nomi(m[2]).map(pulisci), ent: []}; side++; if (side <= 2) out.push(null); out[out.length-1] = cur; cur.side = side; return; }
        const a = s.match(/^A disposizione:\s*(.+)$/); if (a && cur) { cur.ent = nomi(a[1]).filter(x => /↑/.test(x)).map(pulisci); return; }
        const y = s.match(/^(AMMONITI|ESPULSI):\s*(.+)$/);
        if (y) nomi(y[2]).forEach(x => { const q = x.match(/^(\d+'\s*(?:pt|st|ts)?)?\s*(.+?)\s*\((\w+)\)\s*$/); if (q) out.push((y[1] === 'AMMONITI' ? 'Y' : 'X')+'|'+key+'|'+(q[1]||'').trim()+'|'+q[2]+'|'+q[3]); });
      });
      return out.map(o => o && typeof o === 'object' ? 'F|'+key+'|'+o.side+'|'+o.nm+'|'+o.tit.join(';')+'|'+o.ent.join(';') : o).filter(Boolean);
    }, 15000) || [];
    __lf.out.push(...r);
  }
  f.remove(); __lf.step = 'fatto'; return __lf.out.length;
};
'pronto: FORMAZIONI("SecondaCategoria/GironeOMilano", N)'
