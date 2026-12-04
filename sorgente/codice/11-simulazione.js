/* ---------- simulatore della prossima giornata ----------
   Pronostico: ogni partita con lo stesso modello della proiezione di fine stagione (forza di attacco e difesa,
   vantaggio del campo, pareggi un po' più frequenti); la giornata intera è giocata SIM_N volte per sapere dove
   può finire ogni squadra. "Simula tu": si parte dal risultato più probabile e si cambiano i gol a piacere,
   la classifica dopo la giornata si aggiorna subito. Non cambia nessun dato dell'app. */
var SIM={k:null,r:null,tab:"p",sc:{},v:null,n:1}, SIM_N=5000;
try { SIM.n=Math.max(1,+localStorage.getItem("baggese-simn")||1); } catch(e){}
/* le prossime n giornate da simulare (fino a 3), a partire dalla prima con partite da giocare */
function simRoundsN(n){ var r0=simRound(); if(!r0) return []; var rs=rounds().filter(function(r){ return r>=r0&&S.matches.some(function(m){ return +m.round===r&&!played(m); }); }); return rs.slice(0,n||1); }
function simRound(){ var lp=lastPlayedRound()||0, rs=rounds();
  for(var i=0;i<rs.length;i++){ var r=rs[i]; if(r<lp) continue; if(S.matches.some(function(m){ return +m.round===r&&!played(m); })) return r; } return null; }
function simMatches(r){ var rs=[].concat(r); return S.matches.filter(function(m){ return rs.indexOf(+m.round)>=0&&!played(m)&&team(m.homeId)&&team(m.awayId); }).sort(function(a,b){ return (+a.round-+b.round)||String(a.date||"9").localeCompare(String(b.date||"9"))||String(a.time||"99").localeCompare(String(b.time||"99"))||tname(a.homeId).localeCompare(tname(b.homeId)); }); }
/* probabilità di ogni risultato (fino a 10 gol per parte) */
function simOdds(mod,h,a){ var T=mod.T, th=T[h], ta=T[a]; if(!th||!ta) return null;
  var lh=mod.muH*th.att*ta.def, la=mod.muA*ta.att*th.def, po=function(l){ var o=[], p=Math.exp(-l); for(var k=0;k<=10;k++){ o.push(p); p*=l/(k+1); } return o; };
  var ph=po(lh), pa=po(la), D=0, i, j; for(i=0;i<=10;i++) D+=ph[i]*pa[i];
  var Dp=D*(1+PR_DRAW)/(1+PR_DRAW*D), kd=Dp/D, kn=(1-Dp)/(1-D), cells=[], p1=0, px=0, p2=0, best={1:[1,0,-1],X:[1,1,-1],2:[0,1,-1]};
  for(i=0;i<=10;i++) for(j=0;j<=10;j++){ var v=ph[i]*pa[j]*(i===j?kd:kn), o=i>j?"1":i===j?"X":"2"; cells.push([i,j,v]);
    if(o==="1") p1+=v; else if(o==="X") px+=v; else p2+=v; if(v>best[o][2]) best[o]=[i,j,v]; }
  var fav=p1>=px&&p1>=p2?"1":p2>px?"2":"X";
  return {p1:p1,px:px,p2:p2,fav:fav,s:[best[fav][0],best[fav][1]],cells:cells}; }
/* classifica di partenza: punti ufficiali con le penalizzazioni, come nella proiezione */
function simBase(){ var st=standings(), pen={}, imp=importedRows(), ir=S.imported&&+S.imported.round;
  if(imp.length&&ir){ var at=standings(ir); imp.forEach(function(x){ var c=at.filter(function(y){return y.id===x.id;})[0]; if(c&&+x.g===c.g&&+x.pts!==c.pts) pen[x.id]=+x.pts-c.pts; }); }
  return st.map(function(r){ return {id:r.id,pts:r.pts+(pen[r.id]||0),gf:r.gf,gs:r.gs,g:r.g}; }); }
function simSort(rows){ rows.sort(function(x,y){ return y.pts-x.pts||(y.gf-y.gs)-(x.gf-x.gs)||y.gf-x.gf||tname(x.id).localeCompare(tname(y.id)); }); rows.forEach(function(r,i){ r.pos=i+1; }); return rows; }
function simTable(base,ms,res){ var by={}, rows=base.map(function(b){ var o={id:b.id,pts:b.pts,gf:b.gf,gs:b.gs,g:b.g,add:0}; by[b.id]=o; return o; });
  ms.forEach(function(m){ var s=res[m.id]; if(!s) return; var h=by[m.homeId], a=by[m.awayId]; if(!h||!a) return; var x=s[0], y=s[1];
    h.g++; a.g++; h.gf+=x; h.gs+=y; a.gf+=y; a.gs+=x; if(x>y){ h.pts+=3; h.add=3; } else if(x<y){ a.pts+=3; a.add=3; } else { h.pts++; a.pts++; h.add=1; a.add=1; } });
  return simSort(rows); }
/* la giornata giocata SIM_N volte: per ogni squadra punti medi e posizioni possibili */
function simRun(r){ var rs=simRoundsN(SIM.n); if(!rs.length) rs=[r]; var k=prKey()+'|'+rs.join(','); if(SIM.k===k&&SIM.v) return SIM.v;
  var mod=prModel(), ms=simMatches(rs); if(!mod||!ms.length) return null;
  var od={}; ms.forEach(function(m){ od[m.id]=simOdds(mod,m.homeId,m.awayId); }); if(ms.some(function(m){ return !od[m.id]; })) return null;
  var base=simBase(), n=base.length, pos={}, ept={}; base.forEach(function(b){ pos[b.id]=new Array(n).fill(0); ept[b.id]=0; });
  var sd=7; for(var q=0;q<k.length;q++) sd=(sd*31+k.charCodeAt(q))>>>0;
  var rnd=function(){ sd=(sd+0x6D2B79F5)>>>0; var t=sd; t=Math.imul(t^t>>>15,t|1); t^=t+Math.imul(t^t>>>7,t|61); return ((t^t>>>14)>>>0)/4294967296; };
  var NN=ms.length<=24?SIM_N:ms.length<=64?3000:2000;
  var cum={}; ms.forEach(function(m){ var c=od[m.id].cells.filter(function(x){ return x[2]>1e-6; }).sort(function(a,b){ return b[2]-a[2]; }), acc=0; cum[m.id]=c.map(function(x){ acc+=x[2]; return [x[0],x[1],acc]; }); });
  for(var s=0;s<NN;s++){ var res={};
    ms.forEach(function(m){ var c=cum[m.id], u=rnd()*c[c.length-1][2], pick=c[c.length-1]; for(var i=0;i<c.length;i++){ if(u<c[i][2]){ pick=c[i]; break; } } res[m.id]=[pick[0],pick[1]]; });
    simTable(base,ms,res).forEach(function(x){ pos[x.id][x.pos-1]++; ept[x.id]+=x.pts; }); }
  var now={}; simSort(base.map(function(b){ return {id:b.id,pts:b.pts,gf:b.gf,gs:b.gs}; })).forEach(function(x){ now[x.id]=x.pos; });
  var rows=base.map(function(b){ var p=pos[b.id], best=0; for(var i=1;i<n;i++) if(p[i]>p[best]) best=i; return {id:b.id,e:ept[b.id]/NN,now:now[b.id],pts:b.pts,p:p.map(function(c){ return c/NN; }),best:best+1}; })
    .sort(function(a,b){ return b.e-a.e||a.best-b.best; });
  SIM.k=k; SIM.v={r:rs[0],rl:rs[rs.length-1],rs:rs,N:NN,ms:ms,od:od,base:base,now:now,rows:rows}; return SIM.v; }
/* nel titoletto della giornata: il risultato della tua squadra (dal suo punto di vista, colorato: vinta, pari, persa) */
function simMine(mm,sc){ var my=me(), f=mm.homeId===my?sc[0]:sc[1], a=mm.homeId===my?sc[1]:sc[0], r=f>a?'V':f<a?'P':'N';
  return '<span class="sim-rh-me r-'+r+'" data-simme="'+mm.id+'"><span class="sim-rh-vs">'+(mm.homeId===my?'vs':'a')+'</span>'+crest(mm.homeId===my?mm.awayId:mm.homeId,18)+'<span class="num">'+f+'–'+a+'</span></span>'; }
/* le partite raggruppate per giornata, con un titoletto quando sono più giornate */
function simGroups(v,fn,edit){ var many=v.rs.length>3, my=me();
  return v.rs.map(function(r,i){ var ms=v.ms.filter(function(m){ return +m.round===r; }); if(!ms.length) return '';
    var head='<b>'+r+'ª giornata</b>'+(ms[0].date?'<span>'+esc(fmtDate(ms[0].date))+'</span>':'');
    if(many){ var mm=ms.filter(function(m){ return involves(m,my); })[0], mine='';
      if(mm) mine=simMine(mm,(edit&&SIM.sc[mm.id])||v.od[mm.id].s);
      return '<details class="sim-rd"'+(i===0?' open':'')+'><summary class="sim-rh">'+head+mine+icon("chev")+'</summary>'+fn(ms)+'</details>'; }
    return (v.rs.length>1?'<div class="sim-rh">'+head+'</div>':'')+fn(ms); }).join(""); }
function simMove(d){ return d>0?'<span class="sim-mv up">▲'+d+'</span>':d<0?'<span class="sim-mv dn">▼'+(-d)+'</span>':'<span class="sim-mv">=</span>'; }
function simPron(v){ var my=me(), many=v.rs.length>3, h=simGroups(v,function(ms){ return '<div class="sim-list">'+ms.map(function(m){ var o=v.od[m.id], pc=function(x,on){ return '<small'+(on?' class="on"':'')+'>'+pct(x)+'</small>'; };
    return '<div class="sim-m'+(involves(m,my)?' me':'')+'"><span class="sim-t l"><span class="sim-tn"><span class="sim-nm">'+esc(tname(m.homeId))+'</span>'+pc(o.p1,o.fav==="1")+'</span>'+crest(m.homeId,26)+'</span>'
      +'<span class="sim-c"><b class="num">'+o.s[0]+'–'+o.s[1]+'</b><small'+(o.fav==="X"?' class="on"':'')+'>pari '+pct(o.px)+'</small></span>'
      +'<span class="sim-t r">'+crest(m.awayId,26)+'<span class="sim-tn"><span class="sim-nm">'+esc(tname(m.awayId))+'</span>'+pc(o.p2,o.fav==="2")+'</span></span></div>'; }).join("")+'</div>'; });
  var games=h; h='';
  var mr=v.rows.filter(function(x){ return x.id===my; })[0];
  if(mr){ var top=mr.p.map(function(x,i){ return {i:i+1,x:x}; }).filter(function(o){ return o.x>=.005; }).sort(function(a,b){ return b.x-a.x; }).slice(0,3);
    h+='<div class="sim-me">'+crest(my,30)+'<span class="col grow" style="gap:1px;min-width:0"><b class="ellipsis">'+esc(tname(my))+' dopo la '+v.rl+'ª</b><span class="meta">oggi '+mr.now+'° con '+mr.pts+' punti</span></span><span class="sim-pos">'
      +top.map(function(o){ return '<span><b class="num">'+o.i+'°</b>'+pct(o.x)+'</span>'; }).join("")+'</span></div>'; }
  var pr={}; v.ms.forEach(function(m){ pr[m.id]=v.od[m.id].s; });
  h+=simTabHtml(v,pr,'Classifica più probabile'+(v.rs.length>1?' dopo la '+v.rl+'ª':''));
  h=many?h+'<div class="sim-sep">Le partite, giornata per giornata</div>'+games:games+h;
  return h+'<p class="sim-how">Classifica: ogni partita con il risultato più probabile. Le posizioni della '+esc(tname(my))+': '+(v.rs.length>1?'le '+v.rs.length+' giornate sono giocate':'la giornata è giocata')+' '+v.N.toLocaleString("it-IT")+' volte con lo stesso modello della proiezione di fine stagione. La freccia confronta con la classifica di oggi.</p>'; }
function simTabHtml(v,res,tit){ var my=me(), t=simTable(v.base,v.ms,res||SIM.sc);
  if(v.rs.length>1){ var by={}; v.base.forEach(function(b){ by[b.id]=b.pts; }); t.forEach(function(x){ x.add=x.pts-by[x.id]; }); }
  return '<div class="sim-th"><span>#</span><span>'+(tit||'Classifica dopo la '+v.rl+'ª')+'</span><span>Pt</span></div><div class="sim-tb">'+t.map(function(x){
    return '<div class="sim-r'+(x.id===my?' me':'')+'"><span class="posn num">'+x.pos+'</span>'+crest(x.id,22)+'<span class="ellipsis">'+esc(tname(x.id))+'</span>'+simMove(v.now[x.id]-x.pos)+'<b class="num">'+x.pts+(x.add?'<small>+'+x.add+'</small>':'')+'</b></div>'; }).join("")+'</div>'; }
function simEdit(v){ var my=me(), st=function(m,k){ var g=SIM.sc[m.id][k];
    return '<span class="sim-st"><button type="button" class="mx-ib" data-simstep="'+m.id+'|'+k+'|-1" aria-label="Un gol in meno"'+(g<=0?' disabled':'')+'>−</button><b class="num" data-simg="'+m.id+'|'+k+'">'+g+'</b><button type="button" class="mx-ib" data-simstep="'+m.id+'|'+k+'|1" aria-label="Un gol in più">+</button></span>'; };
  var many=v.rs.length>3, top=many?'<button type="button" class="btn sim-reset" data-simreset="1">'+icon("swap")+'Riparti dal pronostico</button><div class="sim-tw">'+simTabHtml(v)+'</div><div class="sim-sep">Cambia i gol, giornata per giornata</div>':'';
  return top+simGroups(v,function(ms){ return '<div class="sim-eds">'+ms.map(function(m){ return '<div class="sim-ed'+(involves(m,my)?' me':'')+'"><div class="sim-el">'+crest(m.homeId,24)+'<span class="ellipsis">'+esc(tname(m.homeId))+'</span>'+st(m,0)+'</div><div class="sim-el">'+crest(m.awayId,24)+'<span class="ellipsis">'+esc(tname(m.awayId))+'</span>'+st(m,1)+'</div></div>'; }).join("")+'</div>'; },true)
    +(many?'':'<button type="button" class="btn sim-reset" data-simreset="1">'+icon("swap")+'Riparti dal pronostico</button><div class="sim-tw">'+simTabHtml(v)+'</div>'); }
function simFill(v,force){ if(force||SIM.r!==v.r){ SIM.r=v.r; SIM.sc={}; } v.ms.forEach(function(m){ if(!SIM.sc[m.id]) SIM.sc[m.id]=v.od[m.id].s.slice(); }); }
function openSim(again){ var r=simRound(); if(!r){ toast("Non ci sono partite da simulare"); return; }
  var v=simRun(r); if(!v){ toast("Servono più partite giocate per il pronostico"); return; } simFill(v);
  var nmax=simRoundsN(99).length, all=v.rs.length>=nmax;
  var h='<div class="row between"><span class="eyebrow muted">'+(v.rs.length>1?v.r+'ª – '+v.rl+'ª giornata':v.r+'ª giornata · '+(v.r>15?'Ritorno':'Andata'))+'</span><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>'
    +'<div class="row between sim-hd"><h2 style="margin:0">'+(v.rs.length>1?'Simula '+v.rs.length+' giornate':'Simula la giornata')+'</h2>'
    +'</div>'+(nmax>1?'<div class="sim-ns" role="group" aria-label="Quante giornate simulare"><span class="sim-ns-l">Fino alla</span>'
      +'<button type="button" class="mx-ib" data-simn="-" aria-label="Una giornata in meno"'+(v.rs.length<=1?' disabled':'')+'>−</button>'
      +'<b class="num">'+v.rl+'ª</b><button type="button" class="mx-ib" data-simn="+" aria-label="Una giornata in più"'+(all?' disabled':'')+'>+</button>'
      +'<span class="sim-ns-n">'+(v.rs.length===1?'1 giornata':v.rs.length+' giornate')+'</span>'
      +'<span class="sim-ns-q">'+[[1,'Prossima'],[3,'3'],[nmax,'Fine stagione']].filter(function(x,i,a){ return x[0]<=nmax&&a.findIndex(function(y){ return y[0]===x[0]; })===i; }).map(function(x){ return '<button type="button" data-simn="'+x[0]+'" aria-pressed="'+(v.rs.length===x[0])+'">'+x[1]+'</button>'; }).join("")+'</span></div>':'')
    +simBox(v);
  $("dlgBody").innerHTML=h; if(again){ segInd($("dlgBody")); return; } showDlg(); }
function simN(k){ var nmax=simRoundsN(99).length, cur=Math.min(SIM.n,nmax); k=k==="+"?cur+1:k==="-"?cur-1:+k; k=Math.max(1,Math.min(nmax,k)); if(k===cur&&k===SIM.n) return; SIM.n=k; try { localStorage.setItem("baggese-simn",String(k)); } catch(e){} openSim(true);
  var b=$("dlgBody").querySelector(".sim-box"); if(b&&!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){ b.classList.add("sim-in","from-r"); } }
function simBox(v){ return '<div class="sim-box"><div class="seg sim-seg" role="group" aria-label="Simulazione"><button type="button" data-simtab="p" aria-pressed="'+(SIM.tab==="p")+'">Pronostico</button><button type="button" data-simtab="s" aria-pressed="'+(SIM.tab==="s")+'">Simula tu</button></div>'
    +'<div class="sim-pn" data-simpanel="p"'+(SIM.tab==="p"?'':' hidden')+'>'+simPron(v)+'</div><div class="sim-pn" data-simpanel="s"'+(SIM.tab==="s"?'':' hidden')+'>'+simEdit(v)+'</div></div>'; }
function simTab(k,b){ SIM.tab=k; var d=b.closest(".sim-box")||$("dlgBody"); d.querySelectorAll("[data-simtab]").forEach(function(x){ x.setAttribute("aria-pressed",String(x.getAttribute("data-simtab")===k)); });
  d.querySelectorAll("[data-simpanel]").forEach(function(p){ var on=p.getAttribute("data-simpanel")===k; p.hidden=!on; if(on){ p.classList.remove("sim-in","from-l","from-r"); void p.offsetWidth; p.classList.add("sim-in",k==="s"?"from-r":"from-l"); } });
  segInd(d); }
function simStep(id,k,dlt,b){ var v=SIM.v; if(!v||!SIM.sc[id]) return; var g=Math.max(0,Math.min(15,SIM.sc[id][k]+dlt)); SIM.sc[id][k]=g; var d=b.closest(".sim-box")||$("dlgBody");
  var el=d.querySelector('[data-simg="'+id+'|'+k+'"]'); if(el) el.textContent=g; var mn=d.querySelector('[data-simstep="'+id+'|'+k+'|-1"]'); if(mn) mn.disabled=g<=0;
  var t=d.querySelector(".sim-tw"); if(t) t.innerHTML=simTabHtml(v);
  var me2=d.querySelector('[data-simpanel="s"] [data-simme="'+id+'"]'), mm=me2&&v.ms.filter(function(m){ return m.id===id; })[0];
  if(mm) me2.outerHTML=simMine(mm,SIM.sc[id]); }
function simReset(b){ var v=SIM.v; if(!v) return; simFill(v,true); var d=b.closest(".sim-box")||$("dlgBody"), p=d.querySelector('[data-simpanel="s"]'); if(p) p.innerHTML=simEdit(v); }
/* anteprima nella scheda della giornata: un mini campo con gli stemmi, si tocca per aprire */
function t11Teaser(r){
  var t=top11(r); if(!t) return '';
  var cols=t.lines.slice().reverse(), mx=Math.max.apply(null,cols.map(function(l){return l.length;})), cs=mx>4?11:13;
  return '<button type="button" class="t11-tz" data-top11="'+r+'" aria-label="Apri la Top 11 della giornata"><span class="t11-tz-tx"><span class="t11-tz-ey">Top 11</span><b>'
      +t.f.join("-")+'</b><span class="t11-tz-mvp">'+icon("star")+'<span>'+esc(t11Surname(t.mvp.p.name))+'</span></span></span><span class="t11-mini">'+cols.map(function(l){ return '<span class="t11-mc">'+l.map(function(c){ return '<span class="t11-md'+(c===t.mvp?' mvp':'')+'">'+crest(c.tid,cs)+'</span>'; }).join("")+'</span>'; }).join("")
      +'</span></button>';
}

