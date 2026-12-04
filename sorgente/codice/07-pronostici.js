/* ---------- pronostici e proiezione di fine stagione (calcolati dall'app) ----------
   Forza di ogni squadra = gol fatti e subiti rispetto a quelli che ci si aspettava contro QUEGLI avversari
   (3 gol a una difesa di ferro valgono più di 3 gol all'ultima), con 3 partite "medie" in più così a inizio stagione
   nessuno sembra un fenomeno per una partita. Gol attesi in casa = media gol in casa × attacco di chi gioca in casa ×
   difesa di chi è fuori; lo stesso per chi è in trasferta; i gol seguono la distribuzione di Poisson, con i pareggi
   un po' più frequenti (+15%), come succede davvero nei nostri gironi. La forza è smorzata (^0,9).
   Tutte le scelte sono state provate sulle partite già giocate dei sei gironi (il modello vede le prime giornate e
   indovina le successive): si tiene solo quello che sbaglia di meno. Dare più peso alle ultime partite peggiorava: scartato. */
var PR_K=3, PR_EX=.9, PR_DRAW=.15, PR_UNC=.5;
function prModel(upTo){
  var ms=S.matches.filter(function(m){ return played(m)&&(!upTo||(m.round&&+m.round<upTo)); }); if(ms.length<Math.max(6,S.teams.length/2)) return null;
  var hg=0, ag=0; ms.forEach(function(m){ hg+= +m.hg; ag+= +m.ag; });
  var n=ms.length, muH=Math.max(.3,hg/n), muA=Math.max(.3,ag/n), avg=(muH+muA)/2, K=PR_K, T={}, ids=[];
  S.teams.forEach(function(t){ T[t.id]={gf:0,ga:0,g:0,a:1,d:1}; ids.push(t.id); });
  ms.forEach(function(m){ var h=T[m.homeId], a=T[m.awayId]; if(!h||!a) return; h.gf+= +m.hg; h.ga+= +m.ag; h.g++; a.gf+= +m.ag; a.ga+= +m.hg; a.g++; });
  /* forza corretta per gli avversari: si ricalcola qualche volta finché i numeri si assestano */
  for(var it=0; it<12; it++){
    var ef={}, ea={}; ids.forEach(function(id){ ef[id]=0; ea[id]=0; });
    ms.forEach(function(m){ var h=T[m.homeId], a=T[m.awayId]; if(!h||!a) return;
      ef[m.homeId]+=muH*a.d; ea[m.homeId]+=muA*a.a; ef[m.awayId]+=muA*h.d; ea[m.awayId]+=muH*h.a; });
    var na={}, nd={}, sa=0, sd=0; ids.forEach(function(id){ var t=T[id]; na[id]=(t.gf+K*avg)/(ef[id]+K*avg); nd[id]=(t.ga+K*avg)/(ea[id]+K*avg); sa+=na[id]; sd+=nd[id]; });
    sa/=ids.length; sd/=ids.length; ids.forEach(function(id){ T[id].a=na[id]/sa; T[id].d=nd[id]/sd; });
  }
  ids.forEach(function(id){ var t=T[id]; t.att=Math.pow(t.a,PR_EX); t.def=Math.pow(t.d,PR_EX); t.sa=t.gf+K*avg; t.sd=t.ga+K*avg; });
  return {muH:muH,muA:muA,T:T};
}
function prKey(){ return String(G)+'|'+S.matches.filter(played).length+'|'+S.matches.length+'|'+(S.imported&&S.imported.round||0); }
function pct(x){ var v=Math.round(x*100); return x>0&&v<1?'<1%':x<1&&v>99?'>99%':v+'%'; }
/* zone del girone secondo il regolamento del Comitato Lombardia:
   Prima: 1° promosso, playoff 2°–5°, playout 12°–15° (15ª-12ª e 14ª-13ª), ultima retrocede;
   Seconda: 1° promosso, playoff 2°–5°, playout solo tra terzultima e penultima, ultima retrocede;
   Terza: 1° promosso, playoff dal 2° al 7°, nessuna retrocessione */
function zRanges(){ var n=S.teams.length, c=gir(G).cat, r={promo:[1,1],po:[2,c==="Terza"?7:5]};
  if(c==="Prima"){ r.pl=[n-4,n-1]; r.rel=[n,n]; } else if(c!=="Terza"){ r.pl=[n-2,n-1]; r.rel=[n,n]; } return r; }
/* proiezione di fine stagione: le partite che mancano giocate 5.000 volte, in un lavoratore a parte (la pagina non si ferma) */
var PRJ={k:null,v:null,busy:false}, PRJ_N=5000;
function prjWork(d){ var n=d.ids.length, N=d.N, pos=[], out=[], ept=new Array(n).fill(0), i, j, s, r;
  for(i=0;i<n;i++){ pos.push(new Array(n).fill(0)); out.push([0,0,0,0,0]); }
  /* numeri casuali "fissi" per gli stessi dati: riaprendo la proiezione le percentuali non ballano */
  var sd=d.seed>>>0, rnd=function(){ sd=(sd+0x6D2B79F5)>>>0; var t=sd; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; };
  var pois=function(l){ var L=Math.exp(-l), k=0, p=1; do{ k++; p*=rnd(); } while(p>L); return k-1; };
  var gauss=function(){ var u=1-rnd(), v=rnd(); return Math.sqrt(-2*Math.log(u))*Math.cos(6.283185307179586*v); };
  /* gamma con media 1 (metodo di Marsaglia e Tsang): quanto può sbagliare la stima della forza, più incerta se si hanno pochi gol */
  var gam1=function(k){ var dd=k-1/3, c=1/Math.sqrt(9*dd), x, v, u; for(;;){ do{ x=gauss(); v=1+c*x; } while(v<=0); v=v*v*v; u=rnd(); if(u<1-.0331*x*x*x*x||Math.log(u)<.5*x*x+dd*(1-v+Math.log(v))) return dd*v/k; } };
  var pD=function(lh,la){ var a=Math.exp(-lh), b=Math.exp(-la), t=a*b; for(var k=1;k<14;k++){ a*=lh/k; b*=la/k; t+=a*b; } return t; };
  var u2=d.unc*d.unc, at=new Array(n), df=new Array(n), P=d.rules;
  for(s=0;s<N;s++){ var pt=d.pts.slice(), gd=d.gd.slice(), gf=d.gf.slice(), hp=d.hp.slice(), hgd=d.hgd.slice(), tb=[];
    for(i=0;i<n;i++){ at[i]=Math.pow(d.a0[i]*(u2?gam1(d.sa[i]/u2):1),d.ex); df[i]=Math.pow(d.d0[i]*(u2?gam1(d.sd[i]/u2):1),d.ex); tb.push(rnd()); }
    for(r=0;r<d.rem.length;r++){ var x=d.rem[r], h=x[0], w=x[1], lh=d.muH*at[h]*df[w], la=d.muA*at[w]*df[h], D=pD(lh,la), Dp=D*(1+d.draw)/(1+d.draw*D), a, b, tries=0;
      if(rnd()<Dp){ do{ a=pois(lh); b=pois(la); } while(a!==b && ++tries<60); if(a!==b) b=a; }
      else { do{ a=pois(lh); b=pois(la); } while(a===b && ++tries<60); if(a===b) a++; }
      gf[h]+=a; gf[w]+=b; gd[h]+=a-b; gd[w]+=b-a; hgd[h*n+w]+=a-b; hgd[w*n+h]+=b-a;
      if(a>b){ pt[h]+=3; hp[h*n+w]+=3; } else if(a<b){ pt[w]+=3; hp[w*n+h]+=3; } else { pt[h]++; pt[w]++; hp[h*n+w]++; hp[w*n+h]++; } }
    var ord=[]; for(i=0;i<n;i++){ ord.push(i); ept[i]+=pt[i]; }
    ord.sort(function(p,q){ return pt[q]-pt[p] || p-q; });
    /* a pari punti: classifica avulsa (scontri diretti, poi differenza reti, gol fatti); due squadre pari al primo posto fanno lo spareggio */
    for(i=0;i<n;){ j=i; while(j+1<n&&pt[ord[j+1]]===pt[ord[i]]) j++;
      if(j>i){ var grp=ord.slice(i,j+1), mp={}, mg={};
        grp.forEach(function(p){ mp[p]=0; mg[p]=0; grp.forEach(function(q){ if(p!==q){ mp[p]+=hp[p*n+q]; mg[p]+=hgd[p*n+q]; } }); });
        if(i===0&&grp.length===2) grp.sort(function(p,q){ return tb[q]-tb[p]; });
        else grp.sort(function(p,q){ return mp[q]-mp[p] || mg[q]-mg[p] || gd[q]-gd[p] || gf[q]-gf[p] || tb[q]-tb[p]; });
        for(var q2=0;q2<grp.length;q2++) ord[i+q2]=grp[q2]; }
      i=j+1; }
    var res=new Array(n).fill(2), PT=function(k){ return pt[ord[k-1]]; };   /* 0 primo, 1 playoff, 2 centro, 3 playout, 4 retrocessa */
    res[ord[0]]=0;
    /* playoff: se la 2ª è avanti più di 9 punti su chi segue, chi è troppo lontano resta fuori ("forbice") */
    var last=P.po[1]; if(P.forbice){ if(PT(2)-PT(3)>9) last=2; else if(PT(2)-PT(4)>9) last=3; else if(PT(2)-PT(5)>9) last=4; }
    for(i=P.po[0];i<=last;i++) res[ord[i-1]]=1;
    if(P.pl){ for(i=0;i<P.pl.length;i++){ var hi=P.pl[i][0], lo=P.pl[i][1];
        /* playout: se il distacco è più di 6 punti non si gioca, la peggiore retrocede e l'altra è salva */
        if(PT(hi)-PT(lo)>6){ res[ord[hi-1]]=2; res[ord[lo-1]]=4; } else { res[ord[hi-1]]=3; res[ord[lo-1]]=3; } }
      res[ord[n-1]]=4; }
    for(i=0;i<n;i++){ pos[ord[i]][i]++; out[i][res[i]]++; } }
  return {pos:pos,out:out,ept:ept.map(function(v){return v/N;}),N:N}; }
function prjInput(){ var mod=prModel(); if(!mod) return null; var ids=S.teams.map(function(t){return t.id;}), ix={}, n=ids.length; ids.forEach(function(id,i){ ix[id]=i; });
  /* punti ufficiali: le penalizzazioni che Tuttocampo riporta si tolgono anche qui */
  var st=standings(), pen={}, imp=importedRows(), ir=S.imported&&+S.imported.round;
  if(imp.length&&ir){ var at=standings(ir); imp.forEach(function(x){ var c=at.filter(function(y){return y.id===x.id;})[0]; if(c&&+x.g===c.g&&+x.pts!==c.pts) pen[x.id]=+x.pts-c.pts; }); }
  var pts=[], gd=[], gf=[], a0=[], d0=[], sa=[], sdv=[]; ids.forEach(function(id){ var r=st.filter(function(x){return x.id===id;})[0]||{pts:0,gf:0,gs:0}, t=mod.T[id]; pts.push(r.pts+(pen[id]||0)); gd.push(r.gf-r.gs); gf.push(r.gf); a0.push(t.a); d0.push(t.d); sa.push(t.sa); sdv.push(t.sd); });
  var hp=new Array(n*n).fill(0), hgd=new Array(n*n).fill(0);
  S.matches.forEach(function(m){ if(!played(m)) return; var h=ix[m.homeId], w=ix[m.awayId]; if(h==null||w==null) return; var a=+m.hg, b=+m.ag;
    hgd[h*n+w]+=a-b; hgd[w*n+h]+=b-a; if(a>b) hp[h*n+w]+=3; else if(a<b) hp[w*n+h]+=3; else { hp[h*n+w]++; hp[w*n+h]++; } });
  var rem=[]; S.matches.forEach(function(m){ if(played(m)||ix[m.homeId]==null||ix[m.awayId]==null) return; rem.push([ix[m.homeId],ix[m.awayId]]); });
  if(!rem.length) return null; var k=prKey(), seed=7; for(var q=0;q<k.length;q++) seed=(seed*31+k.charCodeAt(q))>>>0;
  var z=zRanges(), rules={po:z.po,forbice:gir(G).cat!=="Terza"&&n>=8,pl:null};
  if(z.pl){ rules.pl=gir(G).cat==="Prima"?[[n-4,n-1],[n-3,n-2]]:[[n-2,n-1]]; }
  return {ids:ids,pts:pts,gd:gd,gf:gf,rem:rem,hp:hp,hgd:hgd,muH:mod.muH,muA:mod.muA,a0:a0,d0:d0,sa:sa,sd:sdv,ex:PR_EX,unc:PR_UNC,draw:PR_DRAW,rules:rules,N:PRJ_N,seed:seed}; }
function prjStart(){ var k=prKey(); if(PRJ.k===k&&(PRJ.v||PRJ.busy)) return; var d=prjInput(); PRJ={k:k,v:null,busy:!!d}; if(!d){ prjFill(); return; }
  var done=function(res){ if(PRJ.k!==k) return; res.ids=d.ids; PRJ.v=res; PRJ.busy=false; prjFill(); };
  try { var src='var prjWork='+prjWork.toString()+';onmessage=function(e){postMessage(prjWork(e.data));};', url=URL.createObjectURL(new Blob([src],{type:"text/javascript"})), w=new Worker(url);
    w.onmessage=function(e){ done(e.data); w.terminate(); URL.revokeObjectURL(url); }; w.onerror=function(){ w.terminate(); setTimeout(function(){ done(prjWork(d)); },30); }; w.postMessage(d); }
  catch(e){ setTimeout(function(){ done(prjWork(d)); },30); } }
/* dati della proiezione per ogni squadra, in ordine di punti previsti */
function prjRows(){ var v=PRJ.k===prKey()&&PRJ.v; if(!v) return null; var n=v.ids.length, down=!noDown(), sum=function(i,a,b){ var t=0; for(var q=a;q<=b;q++) t+=v.pos[i][q]; return t/v.N; };
  return v.ids.map(function(id,i){ var best=0, o=v.out[i]; for(var q=1;q<n;q++) if(v.pos[i][q]>v.pos[i][best]) best=q; return {id:id,e:v.ept[i],c:o[0]/v.N,po:o[1]/v.N,mid:o[2]/v.N,pl:down?o[3]/v.N:0,rl:down?o[4]/v.N:0,best:best+1}; })
    .sort(function(a,b){ return b.e-a.e || a.best-b.best; }); }
function prjHow(){ return t11Fd('Come si calcola','<div class="t11-calc"><p>Le partite che mancano vengono giocate '+PRJ_N.toLocaleString("it-IT")+' volte. In ognuna i gol nascono dalla forza di attacco e difesa delle due squadre: gol fatti e subiti finora, pesati in base agli avversari affrontati, con il vantaggio di giocare in casa e i pareggi frequenti come nei nostri gironi. Siccome dopo poche giornate la forza di una squadra è solo una stima, in ogni stagione simulata cambia un po’: così anche chi è indietro conserva le sue possibilità.</p><p>Si parte dai punti ufficiali (con le penalizzazioni) e valgono le regole del Comitato Lombardia: a pari punti scontri diretti, spareggio per il primo posto, playoff e playout che non si giocano se il distacco è troppo grande (più di 9 punti per i playoff, più di 6 per i playout).</p><p>Pt: i punti che farà in media a fine stagione; l’ordine è quello dei punti previsti. La freccia indica quante posizioni guadagna (▲) o perde (▼) rispetto alla classifica di oggi. Tocca una squadra per vedere tutte le probabilità.</p></div>'); }
/* la classifica in versione "Proiezione": stesse righe, che scivolano verso il posto previsto.
   La freccia dice quante posizioni guadagna o perde rispetto a oggi; a destra l'esito più probabile.
   Toccando una riga si aprono tutte le probabilità. */
var PRJ_OUT=[["c","Promozione","promo"],["po","Playoff","po"],["mid","Centro classifica",""],["pl","Playout","pl"],["rl","Retrocessione","rel"]];
/* zone della classifica prevista: le forbici si applicano ai punti previsti, così chi resterebbe fuori perde il colore della zona */
function prjZones(rows){ var n=rows.length, c=gir(G).cat, Z=rows.map(function(r,i){ return zoneOf(i+1); }); if(n<8||c==="Terza") return Z;
  var P=function(k){ return Math.round(rows[k-1].e); }, ex=0; [3,4,5].some(function(k){ if(P(2)-P(k)>9){ ex=k; return true; } return false; });
  if(ex) for(var k=ex;k<=5;k++) Z[k-1]=null;
  (c==="Prima"?[[n-4,n-1],[n-3,n-2]]:[[n-2,n-1]]).forEach(function(q){ if(P(q[0])-P(q[1])>6){ Z[q[0]-1]=null; Z[q[1]-1]="rel"; } });
  return Z; }
function zAttrZ(z){ return z?' data-z="'+z+'" style="--zc:var(--z-'+z+')"':''; }
function prjMain(){ var rows=prjRows(); if(!rows) return '<section class="card flush prjt" data-prjwait="1"><div class="prj-wait">Sto calcolando la proiezione…</div></section>';
  var my=me(), down=!noDown(), PZ=prjZones(rows);
  return '<section class="card flush prjt"><div class="ct-head"><span>#</span><span style="text-align:left">Squadra</span><span>Pt</span><span>Esito</span></div><div class="list">'
    +rows.map(function(r,i){ var pos=i+1, tr=tableRow(r.id), now=tr&&tr.pos, d=now?now-pos:0;
      var mv=d>0?'<span class="mv up" title="Guadagna '+d+(d===1?' posizione':' posizioni')+'">▲'+d+'</span>':d<0?'<span class="mv dn" title="Perde '+(-d)+(d===-1?' posizione':' posizioni')+'">▼'+(-d)+'</span>':'<span class="mv eq" title="Stessa posizione di oggi">=</span>';
      var outs=PRJ_OUT.filter(function(o){ return down||(o[0]!=="pl"&&o[0]!=="rl"); }), top=outs.slice().sort(function(a,b){ return r[b[0]]-r[a[0]]; })[0];
      var SH={c:"1° posto",po:"Playoff",mid:"Centro",pl:"Playout",rl:"Ultimo"};
      var det='<div class="crow-det prj-det"><div class="pd">'
        +'<div class="pd-top"><div class="pd-s"><span>Oggi</span><b>'+(now?now+'°':'–')+'</b><i>'+(tr?tr.pts+' pt':'')+'</i></div><span class="pd-arr">'+icon("right")+'</span><div class="pd-s"><span>Fine stagione</span><b>'+pos+'°</b><i>'+Math.round(r.e)+' pt previsti</i></div>'
        +'<span class="pd-d'+(d>0?' up':d<0?' dn':'')+'">'+(d>0?'▲ '+d+(d===1?' posizione':' posizioni'):d<0?'▼ '+(-d)+(d===-1?' posizione':' posizioni'):'stessa posizione')+'</span></div>'
        +'<div class="pd-grid" style="--n:'+outs.length+'">'+outs.map(function(o){ var v=r[o[0]], on=o===top;
          return '<div class="pd-c'+(on?' on':'')+(v<.01?' low':'')+(o[2]?'':' pd-mid')+'" style="--zc:'+(o[2]?'var(--z-'+o[2]+')':'color-mix(in srgb,var(--fg) 30%,transparent)')+'"><b>'+(v?pct(v):'0%')+'</b><span>'+SH[o[0]]+'</span></div>'; }).join('')+'</div>'
        +'<button type="button" class="pd-go" data-team="'+r.id+'">'+crest(r.id,22)+'<span>Scheda di '+esc(tname(r.id))+'</span>'+icon("right")+'</button></div></div>';
      return '<div class="crow'+(r.id===my?' me':'')+'" data-tid="'+r.id+'"'+zAttrZ(PZ[i])+'><button type="button" class="crow-main" data-exp="1" aria-expanded="false" aria-label="'
          +esc(pos+'° previsto '+tname(r.id)+', '+Math.round(r.e)+' punti')+'"><span class="pcell"><span class="posn">'+pos+'</span></span><span class="nm">'+crest(r.id,24)
          +'<span class="tn">'+esc(tname(r.id))+'</span>'+mv+'</span><span class="prj-pt">'+Math.round(r.e)+'</span><span class="prj-out'+(top[2]?' z-'+top[2]:'')+'"><b>'+pct(r[top[0]])
          +'</b><span>'+top[1]+'</span></span></button>'+det+'</div>'; }).join('')
    +'</div></section>'+zLegend()+prjHow(); }
/* una riga nella pagina della squadra */
function prjLine(tid){ var rows=prjRows(); if(!rows) return '<span class="prl-ic">'+icon("chart")+'</span><span class="prl-tx"><b>Fine stagione</b><span>Sto calcolando la proiezione…</span></span>';
  var ri=-1; rows.forEach(function(x,i){ if(x.id===tid) ri=i; }); var r=rows[ri]; if(!r) return ''; var z=[["Primo posto",r.c],["Playoff",r.po],["Playout",r.pl],["Retrocessione",r.rl]].filter(function(x){ return x[1]>=.01; }).sort(function(a,b){return b[1]-a[1];}).slice(0,2);
  return '<span class="prl-ic">'+icon("chart")+'</span><span class="prl-tx"><b>Fine stagione: '+Math.round(r.e)+' punti previsti</b><span>'+(ri+1)+'ª nella classifica prevista'+(z.length?' · '+z.map(function(x){ return x[0].toLowerCase()+' '+pct(x[1]); }).join(' · '):'')+'</span></span><span class="prl-go">'+icon("right")+'</span>'; }
function prjTeamCard(tid){ if(!S.matches.some(function(m){ return !played(m); })||!prModel()) return ''; setTimeout(prjStart,80);
  return '<button type="button" class="card prl" data-prjgo="1" data-prjline="'+tid+'">'+prjLine(tid)+'</button>'; }
function prjFill(){
  document.querySelectorAll("[data-prjline]").forEach(function(el){ el.innerHTML=prjLine(el.getAttribute("data-prjline")); });
  var pr=prjRows(); if(pr) document.querySelectorAll("[data-hmprj]").forEach(function(el){ var id=el.getAttribute("data-hmprj"); pr.forEach(function(x){ if(x.id===id) el.textContent=Math.round(x.e); }); });
  if(tab==="classifica"&&clsSort==="prj"&&document.querySelector(".cls-main [data-prjwait]")) clsUpdate(function(){}); }
