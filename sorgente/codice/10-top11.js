/* ---------- Top 11 della giornata (calcolata dall'app) ---------- */
/* La forza delle squadre è la classifica PRIMA della giornata.
   Gol: 3 punti (rigore 2,4) × forza dell'avversario (contro la 1ª ×1,3, contro l'ultima ×0,7).
   Decisivo: senza i suoi gol la squadra avrebbe fatto meno punti → +1,5 per ogni punto "portato" × forza dell'avversario.
   Risultato: vittoria +1, pareggio +0,4 (× forza dell'avversario). Ruolo: gol di un difensore +1, di un centrocampista +0,5.
   Porta inviolata: vale di più se l'avversario è forte e se la squadra è debole. Il portiere è quello della squadra
   più in basso in classifica che non ha preso gol. Il modulo è quello, tra quelli veri, che fa entrare più punti. */
function top11(r){
  var ms=S.matches.filter(function(m){ return +m.round===r&&giocata(m); }); if(ms.length<2) return null;
  var n=S.teams.length, pos={}; S.teams.forEach(function(t){ var q=r>1?posAfter(t.id,r-1):null; if(q==null){ var tr=tableRow(t.id); q=tr?tr.pos:Math.round(n/2); } pos[t.id]=q; });
  var oppF=function(id){ return .7+.6*(n-pos[id])/Math.max(1,n-1); }, weakF=function(id){ return .8+.4*(pos[id]-1)/Math.max(1,n-1); };
  var byId={}; S.players.forEach(function(p){ byId[p.id]=p; });
  var pres=function(p){ return (p.tc&&+p.tc.pres)||0; };
  var P={}, cand=function(p,tid,opp){ return P[p.id]=P[p.id]||{p:p,tid:tid,opp:opp,role:p.role||"Centrocampista",pts:0,g:0,pen:0,cs:false,dec:0,res:""}; };
  var all2=[];
  ms.forEach(function(m){ var hg=+m.hg, ag=+m.ag;
    [[m.homeId,m.awayId,hg,ag],[m.awayId,m.homeId,ag,hg]].forEach(function(x){ var tid=x[0], opp=x[1], f=x[2], a=x[3], res=f>a?"V":f<a?"P":"N", of=oppF(opp), rb=(res==="V"?1:res==="N"?.4:0)*of;
      var mine={}; (m.scorers||[]).forEach(function(s){ if(s.og||!s.playerId||sTeam(s)!==tid) return; (mine[s.playerId]=mine[s.playerId]||[]).push(s); });
      Object.keys(mine).forEach(function(pid){ var p=byId[pid]; if(!p) return; var c=cand(p,tid,opp), gs=mine[pid], k=gs.length, pe=gs.filter(function(s){return s.pen;}).length;
        var ptsOf=function(g){ return g>a?3:g===a?1:0; }, dp=ptsOf(f)-ptsOf(f-k);
        c.g+=k; c.pen+=pe; c.res=res; c.dec=dp;
        c.pts+=((k-pe)*3+pe*2.4)*of + dp*1.5*of + rb + (c.role==="Difensore"?k:c.role==="Centrocampista"?k*.5:0); });
      all2.push({tid:tid,opp:opp,res:res,ga:a,rb:rb,v:(4*of*weakF(tid)+rb)/(1+a*1.5)});
    }); });
  var minGa=Math.min.apply(null,all2.map(function(x){return x.ga;})), cs=all2.filter(function(x){ return x.ga===minGa; });
  /* porta inviolata: difensori più presenti della squadra (valgono metà del portiere) */
  cs.forEach(function(x){ S.players.filter(function(p){ return p.teamId===x.tid&&p.role==="Difensore"; }).sort(function(p,q){return pres(q)-pres(p);}).slice(0,4).forEach(function(d){ var c=cand(d,x.tid,x.opp); if(!c.cs){ c.cs=true; c.ga=x.ga; c.res=c.res||x.res; c.pts+=x.v/2; } }); });
  /* portiere: quello della squadra più in basso in classifica che non ha preso gol;
     un rigore parato vale come un gol evitato (3 × la forza di chi l'ha tirato) più il bonus per i punti salvati, come il gol decisivo;
     per chi para conta anche la sua partita (risultato e gol subiti), quindi può entrare anche se ha preso gol */
  var SV={};
  ms.forEach(function(m){ (m.pens||[]).forEach(function(pe){ var k=pe.how==="parato"&&pe.keeperId&&byId[pe.keeperId];
    if(!k) return;
    var kt=pTeam(k), st=kt===m.homeId?m.awayId:m.homeId, o=SV[k.id]=SV[k.id]||{n:0,v:0,tid:kt,opp:st}, kf=kt===m.homeId?+m.hg:+m.ag, ka=kt===m.homeId?+m.ag:+m.hg, pp=function(f,a){ return f>a?3:f===a?1:0; }, of=oppF(st);
    o.n++;
    o.v+=3*of+(pp(kf,ka)-pp(kf,ka+1))*1.5*of; }); });
  var gk=null, src=cs.slice().sort(function(a,b){ return pos[b.tid]-pos[a.tid] || b.v-a.v; })[0], gks=[];
  if(src){ var k0=S.players.filter(function(p){ return p.teamId===src.tid&&p.role==="Portiere"; }).sort(function(p,q){return pres(q)-pres(p);})[0]; if(k0) gks.push({p:k0,tid:src.tid,opp:src.opp,cs:true,ga:src.ga,res:src.res,v:src.v}); }
  Object.keys(SV).forEach(function(id){ if(gks.some(function(g){return g.p.id===id;})) return; var o=SV[id], csx=cs.filter(function(x){return x.tid===o.tid;})[0], rr=all2.filter(function(x){return x.tid===o.tid;})[0];
    gks.push({p:byId[id],tid:o.tid,opp:o.opp,cs:!!csx,ga:rr?rr.ga:0,res:rr?rr.res:"",v:csx?csx.v:rr?rr.v:0}); });
  gks.forEach(function(g){ g.tot=g.v+(SV[g.p.id]?SV[g.p.id].v:0); });
  var gb=gks.sort(function(a,b){ return b.tot-a.tot; })[0];
  if(gb){ gk=cand(gb.p,gb.tid,gb.opp); gk.cs=gb.cs; gk.ga=gb.ga; gk.res=gb.res; gk.pts+=gb.tot; gk.sv=SV[gb.p.id]?SV[gb.p.id].n:0; }
  if(!gk) return null;
  /* il modulo: tra quelli veri, quello che fa entrare più punti (deciso dai dati della giornata) */
  var MODS=[[4,4,2],[4,3,3],[3,5,2],[3,4,3],[4,5,1],[5,3,2],[5,4,1]];
  /* se in un ruolo mancano giocatori, entrano i più presenti delle squadre che hanno vinto (poi pareggiato): valgono poco */
  var fill=function(role){ var out=[]; all2.filter(function(x){ return x.res!=="P"; }).sort(function(a,b){ return b.rb-a.rb; }).forEach(function(x){
      S.players.filter(function(p){ return p.teamId===x.tid&&p.role===role&&!P[p.id]; }).sort(function(p,q){return pres(q)-pres(p);}).slice(0,2).forEach(function(p){ out.push({p:p,tid:x.tid,opp:x.opp,role:role,pts:x.rb*.5,g:0,pen:0,cs:false,dec:0,res:x.res,fill:true}); }); });
    return out; };
  var byRole=function(role){ return Object.keys(P).map(function(k){return P[k];}).filter(function(c){ return c!==gk&&c.role===role; }).sort(function(a,b){ return b.pts-a.pts || b.g-a.g; }).concat(fill(role)); };
  var RD=byRole("Difensore"), RM=byRole("Centrocampista"), RA=byRole("Attaccante"), best=null;
  MODS.forEach(function(f){ if(RD.length<f[0]||RM.length<f[1]||RA.length<f[2]) return;
    var pick=RD.slice(0,f[0]).concat(RM.slice(0,f[1]),RA.slice(0,f[2])), tot=pick.reduce(function(x,c){return x+c.pts;},0);
    if(!best||tot>best.tot+1e-9) best={f:f,sel:pick,tot:tot}; });
  if(!best) return null;
  var sel=best.sel, cnt={Difensore:best.f[0],Centrocampista:best.f[1],Attaccante:best.f[2]};
  var line=function(role){ return sel.filter(function(c){return c.role===role;}).sort(function(a,b){return b.pts-a.pts;}); };
  var lines=[line("Attaccante"),line("Centrocampista"),line("Difensore"),[gk]];
  var all=sel.concat([gk]), mvp=all.slice().sort(function(a,b){return b.pts-a.pts;})[0];
  return {f:[cnt.Difensore,cnt.Centrocampista,cnt.Attaccante], lines:lines, mvp:mvp, all:all, pos:pos};
}
function t11Tag(c){ if(c.sv) return (c.sv===1?'rigore parato':c.sv+' rigori parati')+(c.cs&&!c.ga?' · porta inviolata':'');
  return c.g?(c.g===1?'1 gol':c.g===2?'doppietta':c.g===3?'tripletta':c.g+' gol')+(c.pen&&c.g===c.pen?' (rig.)':''):c.cs?(c.ga?(c.ga===1?'1 gol subito':c.ga+' gol subiti'):'porta inviolata'):c.fill?(c.res==="V"?'vittoria':'pareggio'):''; }
/* quante volte ogni giocatore è entrato nella Top 11 (e in quali giornate) */
var T11S={k:null,v:null};
function top11Season(){ var L=lastPlayedRound(), k=String(G)+'|'+L+'|'+S.matches.filter(played).length+'|'+S.players.length+'|'+S.matches.reduce(function(t,m){ return t+(m.pens||[]).length; },0); if(T11S.k===k) return T11S.v;
  var by={}; for(var r=1;r<=L;r++){ var t=top11(r); if(!t) continue; t.all.forEach(function(c){ var x=by[c.p.id]=by[c.p.id]||{p:c.p,tid:c.tid,n:0,rs:[],mvp:0}; x.n++; x.rs.push(r); if(c===t.mvp) x.mvp++; }); }
  T11S={k:k,v:by}; return by; }
/* posizione di un giocatore per presenze in Top 11 (a pari presenze stessa posizione) */
function t11Rank(id){ var by=top11Season(), me1=by[id]; if(!me1) return null; var better=0, same=0; Object.keys(by).forEach(function(k){ if(by[k].n>me1.n) better++; else if(by[k].n===me1.n&&k!==id) same++; }); return {pos:better+1,same:same}; }
function t11List(rs){ rs=rs.map(function(r){return r+'ª';}); return rs.length<2?rs.join(''):rs.slice(0,-1).join(', ')+' e '+rs[rs.length-1]; }
function t11Fd(title,body){ return '<div class="t11-fd"><button type="button" class="t11-fd-h" data-t11fd="1" aria-expanded="false"><span>'+title+'</span><span class="t11-fd-ch">'+icon("chev")+'</span></button><div class="t11-fd-b"><div class="t11-fd-in">'+body+'</div></div></div>'; }
function t11Surname(n){ var w=String(n).split(" "); if(w.length>2&&/^(de|di|da|del|della|dello|dal|dalla|lo|la|li|le|van|von|d')$/i.test(w[0])) return w[0]+" "+w[1]; return w[0]; }
function openTop11(r){
  var t=top11(+r); if(!t){ toast("Servono più dati per questa giornata"); return; }
  var h='<div class="row between"><span class="eyebrow muted">'+r+'ª giornata · '+t.f.join("-")+'</span><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div><h2 style="margin:-4px 0 0">Top 11 della giornata</h2>';
  h+='<div class="t11-pitch">'+t.lines.map(function(l){ return '<div class="t11-line">'+l.map(function(c){ var mv=c===t.mvp;
    return '<button type="button" class="t11-p'+(mv?' mvp':'')+'" data-player="'+c.p.id+'">'+crest(c.tid,38)+(mv?'<span class="t11-star">'+icon("star")+'</span>':'')+'<b class="t11-n">'+esc(t11Surname(c.p.name))+'</b><span class="t11-t">'+t11Tag(c)+'</span></button>'; }).join("")+'</div>'; }).join("")+'</div>';
  var ord=t.all.slice().sort(function(a,b){return b.pts-a.pts;});
  /* simboli al posto delle etichette, in una colonna; la legenda è in fondo */
  var SY={mvp:'<span class="t11-sy sy-mvp" title="Migliore in campo">'+icon("star")+'</span>',
    dec:'<span class="t11-sy sy-dec" title="Gol decisivo per la vittoria">'+icon("flash")+'</span>',
    pari:'<span class="t11-sy sy-pari" title="Gol che vale il pareggio"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5h12M6 14.5h12"/></svg></span>'};
  var why=function(c){ var w=c.g?c.g+' gol'+(c.pen?' ('+(c.pen===c.g?'':c.pen+' ')+'rig.)':''):c.cs?(c.ga?(c.ga===1?'1 gol subito':c.ga+' gol subiti'):'Porta inviolata'):c.fill?(c.res==="V"?'Vittoria':'Pareggio'):'';
    return w+' <span class="t11-vs">vs</span> '+esc(tname(c.opp))+' <span class="t11-r-pos">('+t.pos[c.opp]+'ª)</span>'; };
  h+='<div class="rx t11-why"><button type="button" class="t11-wh" data-t11why="1" aria-expanded="false"><span class="t11-wh-tx"><b>Valutazioni della giornata</b><span>Indice di rendimento di ogni giocatore</span></span><span class="rx-chev">'+icon("chev")+'</span></button><div class="rx-body"><div class="rx-list t11-wl">'
    +'<div class="t11-th"><span></span><span>Giocatore</span><span></span><span>Indice</span></div>'
    +ord.map(function(c,i){ var nm=String(c.p.name), sn=t11Surname(nm), fn=nm.slice(sn.length).trim();
      var sy=(i===0?SY.mvp:'')+(c.g&&c.dec>=2?SY.dec:c.g&&c.dec===1?SY.pari:'');
      return '<button type="button" class="t11-r" data-player="'+c.p.id+'">'+crest(c.tid,24)+'<span class="t11-r-tx"><span class="t11-r-nm"><b>'+esc(sn)+'</b> '+esc(fn)+'</span><span class="t11-r-why">'+why(c)+'</span></span><span class="t11-r-sy">'+sy+'</span><span class="t11-r-pt num">'+c.pts.toFixed(1).replace(".",",")+'</span></button>'; }).join("")
    +t11Fd('Legenda','<div class="t11-leg"><span>'+SY.mvp+'Migliore in campo</span><span>'+SY.dec+'Gol decisivo per la vittoria</span><span>'+SY.pari+'Gol che vale il pareggio</span></div>')
    +t11Fd('Metodo di calcolo','<div class="t11-calc"><p>L’indice parte dalla classifica prima della giornata. Ogni gol vale 3 punti, moltiplicati per la forza dell’avversario: da ×1,3 contro la prima a ×0,7 contro l’ultima; il rigore vale 2,4. Il gol che cambia il risultato ha un bonus per ogni punto conquistato.</p><p>Il portiere è quello della squadra più in basso in classifica che non ha subito gol; un rigore parato vale come un gol evitato: 3 punti per la forza di chi l’ha tirato, più il bonus per i punti salvati se senza quella parata il risultato sarebbe cambiato; per chi para conta anche la sua partita (risultato e gol subiti), così può entrare anche chi ha preso gol; i difensori senza reti entrano, se servono, dalle squadre con la porta inviolata, scegliendo chi ha più presenze.</p><p>Il modulo è quello, tra i moduli reali (4‑4‑2, 4‑3‑3, 3‑5‑2, 3‑4‑3…), che totalizza l’indice più alto.</p></div>')+'</div></div></div>';
  $("dlgBody").innerHTML=h; showDlg();
}
