/* ===== Versione desktop (desktop.html) =====
   Si aggiunge in fondo al codice dell'app, dentro la stessa funzione: le funzioni ridefinite qui prendono il posto di quelle del telefono.
   La versione desktop si aggiorna solo quando lo chiede l'utente: index.html può cambiare, questo file no.
   Sul computer: niente da scorrere fino in cima per cambiare vista, tutto quello che serve insieme sullo schermo. */
document.documentElement.classList.add("dk");
IC.find='<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>';

/* ---------- Home: griglia ordinata, ogni riga con schede della stessa altezza ---------- */
function vHome(){
  var my=me(), myName=tname(my), myRow=tableRow(my);
  var gir=String(S.settings.girone||'').replace(/\s*Categoria\s*/i,' ').replace(/\s+/g,' ').trim();
  var h='<header class="top dk-top"><button type="button" class="crestbtn" data-act="pickTeam" aria-label="Cambia squadra preferita">'+crest(my,56)+'</button>'
    +'<div class="col grow"><span class="dk-eb">'+esc(gir)+'</span><h1>'+esc(myName)+'</h1></div>';
  if(myRow&&myRow.g) h+='<div class="dk-kpis">'+[[myRow.pos+'°','Posizione'],[myRow.pts,'Punti'],[myRow.v+'–'+myRow.n+'–'+myRow.p,'V · N · P'],[myRow.gf+':'+myRow.gs,'Gol']]
    .map(function(k){ return '<div><b class="num">'+k[0]+'</b><span>'+k[1]+'</span></div>'; }).join('')+'</div>';
  h+='</header>';
  if (S.teams.length<2 && !S.matches.length) return h+'<div class="empty"><h2>Prepara il girone</h2><p>Apri Impostazioni per incollare squadre e risultati.</p></div>';
  var mine=S.matches.filter(function(m){return involves(m,my);}).sort(sortMatches);
  var next=mine.filter(function(m){return !played(m);})[0], last=mine.filter(played).slice(-1)[0], L=lastPlayedRound();
  var A={};
  A.hero=next?hmNext(next):'';
  var cf=next&&campoOf(next.homeId);
  if(cf) A.hero=A.hero.replace(/(<button type="button" class="hm-mu"[\s\S]*?<\/button>)/,'$1<a class="dk-venue" href="'+mapsUrl(cf)+'" target="_blank" rel="noopener">'+PIN+'<span>'+esc(cf.main)+(cf.city?' · '+esc(cf.city.replace(/\s*\(.*\)$/,'')):'')+'</span></a>');
  var mod=next&&prModel(), od=mod&&simOdds(mod,next.homeId,next.awayId);
  if(od){ var pc=function(l,x,on){ return '<span class="'+(on?'on':'')+'"><small>'+l+'</small><b class="num">'+pct(x)+'</b></span>'; };
    A.hero=A.hero.replace(/<\/div><\/section>$/,'<div class="dk-prn"><span class="dk-prn-l">Pronostico</span>'+pc(esc(tname(next.homeId)),od.p1,od.fav==="1")+pc('Pareggio',od.px,od.fav==="X")+pc(esc(tname(next.awayId)),od.p2,od.fav==="2")
      +'<span class="dk-prn-s"><b class="num">'+od.s[0]+'–'+od.s[1]+'</b><small>più probabile</small></span>'+(+next.round===simRound()?'<button type="button" class="btn sm" data-sim="1">'+icon("sim")+'Simula</button>':'')+'</div></div></section>'); }
  if(last){ var r=resultFor(last,my), cg=function(x){ return x.split('<br>').join(', ').replace(/ [A-ZÀ-Ý]\.(?=,| ×|<|$)/g,''); };
    var side=function(id){ return '<span class="dk-lr-t'+(id===my?' me':'')+'">'+crest(id,40)+'<b>'+esc(tname(id))+'</b><span>'+(cg(tsc(last,id))||'&nbsp;')+'</span></span>'; };
    A.lr='<section class="card dk-lr"><div class="card-head"><h2>Ultimo risultato</h2><span class="meta">'+(last.round?last.round+'ª · ':'')+esc(fmtDate(last.date))+'</span></div>'
      +'<button type="button" class="dk-lr-b" data-view="'+last.id+'">'+side(last.homeId)+'<span class="dk-lr-c"><b class="num">'+esc(last.hg)+'–'+esc(last.ag)+'</b><span class="res-pill r-'+r+'">'+resLabel(r)+'</span></span>'+side(last.awayId)+'</button>'+dkCards(last)
      +(L?(t11Teaser(L)?'<div class="dk-t11w">'+t11Teaser(L)+'</div>':'<button type="button" class="dk-lnk" data-top11="'+L+'">'+icon("trophy")+'<span>Top 11 della '+L+'ª giornata</span>'+icon("right")+'</button>'):'')+'</section>';
  }
  var fc=formCard(my); if(fc){ var sl=streakLine(my), hs=history().by[my];
    A.fm=fc.replace(/<\/section>$/,(hs&&hs.length>1?'<div class="dk-and"><span class="dk-and-l">Andamento <span class="meta">posizione dopo ogni giornata</span></span>'+posChart(my,true)+'</div>':'')+(sl?'<div class="dk-stk">'+sl+'</div>':'')+'</section>'); }
  var up=mine.filter(function(m){return !played(m);}).slice(0,6);
  if(up.length) A.fx='<section class="card"><div class="card-head"><h2>Prossime partite</h2><button class="linkbtn" type="button" data-tab="partite">Calendario</button></div><div class="dk-fx">'
    +up.map(function(m){ var opp=m.homeId===my?m.awayId:m.homeId, d=m.date?fmtDate(m.date).split(' '):['',''];
      return '<button type="button" class="dk-fx-r" data-view="'+m.id+'"><span class="dk-fx-d"><b class="num">'+esc(d[1]||'')+'</b><span>'+esc(d[2]||'')+'</span></span>'+crest(opp,28)
        +'<span class="col grow"><b class="ellipsis">'+esc(tname(opp))+'</b><span class="meta">'+m.round+'ª · '+(m.homeId===my?'in casa':'in trasferta')+(m.time?' · '+esc(m.time):'')+'</span></span></button>'; }).join('')+'</div></section>';
  var top=topScorers(my,6);
  if(top.length) A.sc='<section class="card"><div class="card-head"><h2>Marcatori</h2><button class="linkbtn" type="button" data-tab="classifica" data-cv="marcatori">Girone</button></div><div class="dk-sc">'
    +top.map(function(o,i){ return '<button type="button" class="dk-sc-r'+(i?'':' first')+'" data-player="'+o.p.id+'"><span class="num dk-sc-n">'+o.g+'</span><span class="ellipsis">'+esc(o.p.name)+'</span><span class="meta dk-role">'+esc(o.p.role||'')+'</span></button>'; }).join('')+'</div></section>';
  var tb=currentTable();
  if(tb.rows.length>1){ var GP=getGoal().pos;
    A.tb='<section class="card dk-tb"><div class="card-head"><h2>Classifica</h2><button class="linkbtn" type="button" data-tab="classifica">Completa</button></div>'+goalChips(tb)
      +'<div class="dk-tb-h"><span>#</span><span>Squadra</span><span>G</span><span>DR</span><span>Pt</span></div><div class="list" style="--gc:'+getGoal().col+'">'
      +tb.rows.map(function(x){ var dr=(+x.gf||0)-(+x.gs||0); return (x.pos===GP+1?'<div class="pline">'+esc(getGoal().line)+'</div>':'')
        +'<button type="button" class="dk-tb-r'+(x.id===my?' me':'')+'" data-team="'+x.id+'"><span class="posn num">'+x.pos+'</span><span class="dk-tb-n">'+crest(x.id,22)+'<span class="ellipsis">'+esc(tname(x.id))+'</span></span><span class="num">'+x.g+'</span><span class="num">'+(dr>0?'+':dr<0?'−':'')+Math.abs(dr)+'</span><b class="num">'+x.pts+'</b></button>'; }).join('')+'</div></section>';
  }
  var nr=nextRound(), ms=S.matches.filter(function(m){return +m.round===nr;});
  if(ms.length) A.rd='<section class="card dk-rd"><div class="card-head"><h2>'+nr+'ª giornata</h2><span class="row" style="gap:14px">'+(nr===simRound()&&prModel()?'<button class="linkbtn" type="button" data-sim="1">Simula</button>':'')+'<button class="linkbtn" type="button" data-act="dkRound" data-r="'+nr+'">Apri</button></span></div><div class="list">'+ms.map(function(m){ return boardRowSz(m,24); }).join('')+'</div></section>';
  var cell=function(k){ return A[k]?'<div class="dk-c dk-'+k+'">'+A[k]+'</div>':''; };
  return h+'<div class="dk-home">'+cell('hero')+cell('tb')+cell('lr')+cell('fm')+cell('fx')+cell('sc')+cell('rd')+'</div>'+syncChip();
}
/* cartellini di una partita (dai tabellini): giallo e rosso con il nome, squadra di casa a sinistra */
function dkCards(m){ var cs=m.cards||[]; if(!cs.length) return ''; var P={}; S.players.forEach(function(p){ P[p.id]=p; });
  var col=function(t){ var by={}, o=[]; cs.forEach(function(c){ var p=P[c.playerId]; if(!p||p.teamId!==t) return; if(!by[p.id]){ by[p.id]={y:0,r:0}; o.push(p.id); } by[p.id][c.type==="r"?"r":"y"]++; });
    return o.map(function(id){ var x=by[id], ic=''; for(var i=0;i<x.y;i++) ic+='<i class="y"></i>'; for(var j=0;j<x.r;j++) ic+='<i class="r"></i>'; return '<span class="dk-cd'+(x.r?' rr':'')+'"><span class="cd">'+ic+'</span>'+esc(sName({playerId:id},true))+'</span>'; }).join(''); };
  var h=col(m.homeId), a=col(m.awayId); if(!h&&!a) return '';
  return '<div class="dk-cds"><span>'+h+'</span><span class="dk-cds-k">Cartellini</span><span class="r">'+a+'</span></div>'; }
/* "Apri" sulla giornata: va in Partite e mostra quella giornata a destra */
document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest('[data-act="dkRound"]'); if(!b) return; e.preventDefault(); e.stopPropagation();
  var r=+b.getAttribute('data-r'); selRound=r; tab="partite"; render(); window.scrollTo(0,0); },true);

/* ---------- Partite: due pannelli sempre insieme, a sinistra le partite della tua squadra, a destra la giornata ---------- */
vPartite=(function(orig){ return function(){
  var my=me(); if(!S.matches.length) return orig();
  var h=header("Partite",1), rs=rounds(), nr=nextRound();
  if(selRound===null||rs.indexOf(selRound)<0) selRound=nr;
  var list=S.matches.filter(function(m){return involves(m,my);}).sort(sortMatches), nx=list.filter(function(m){return !played(m);})[0];
  var sums=["home","away"].map(function(sd){ var o={v:0,n:0,p:0,left:0}; list.forEach(function(m){ if((m.homeId===my)!==(sd==="home")) return; if(!played(m)){ o.left++; return; } var r=resultFor(m,my); if(r==="V") o.v++; else if(r==="P") o.p++; else o.n++; });
    return '<span class="sd-sum" data-s="'+sd+'" hidden><span class="sd-rec"><b>'+(o.v*3+o.n)+' pt</b><i>·</i><span class="r-v">'+o.v+'V</span> <span class="r-n">'+o.n+'N</span> <span class="r-p">'+o.p+'P</span></span>'+(o.left?'<span class="sd-left">'+o.left+' da giocare</span>':'')+'</span>'; }).join("");
  var MON=["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"], g=[], cur=null;
  list.forEach(function(m){ var k=(m.date||"").slice(0,7)||"x"; if(!cur||cur.k!==k){ cur={k:k,ms:[]}; g.push(cur); } cur.ms.push(m); });
  var dated=list.some(function(m){ return !played(m)&&m.date; });
  var left='<div class="dk-tbar"><div class="sdf" role="group" aria-label="Casa o trasferta">'+[["all","Tutte"],["home","Casa"],["away","Trasferta"]].map(function(x){ return '<button type="button" data-side="'+x[0]+'" aria-pressed="false">'+x[1]+'</button>'; }).join("")+sums+'</div>'
    +(dated?'<button class="iconbtn" type="button" data-ics="all" title="Aggiungi tutte al calendario" aria-label="Aggiungi tutte al calendario">'+icon("calplus")+'</button>':'')+'</div>'
    +'<section class="card dk-cal"><div class="card-head"><h2>Calendario '+esc(tname(my))+'</h2><span class="meta">'+list.length+' partite</span></div>'
    +'<div class="dk-cal-sc" id="dkCal">'+g.map(function(x){ var p=x.k.split("-");
      return '<div class="cal-mon"><div class="mon">'+(x.k==="x"?'Data da fissare':MON[+p[1]-1]+' '+p[0])+'</div><div class="list">'+x.ms.map(function(m){ return calRow(m,m===nx).replace('<div class="cal-row','<div data-r="'+(+m.round||0)+'" class="cal-row'); }).join("")+'</div></div>'; }).join("")+'</div></section>';
  slideDir=0;
  var right='<div class="dk-rdw"><div class="dk-tbar"><div class="chips" id="roundChips" role="group" aria-label="Giornata">'+rs.map(function(r){ var done=S.matches.some(function(m){return +m.round===r&&played(m);});
      return '<button type="button" class="rchip'+(done?'':' future')+'" data-round="'+r+'" aria-pressed="'+(r===selRound)+'" aria-label="Giornata '+r+'">'+r+'</button>'; }).join("")+'</div></div>'
    +'<div class="rc-vp" id="rcVp"><div class="rc-slot cur" data-r="'+selRound+'">'+roundCardHtml(selRound,true)+'</div></div></div>';
  return h+'<div class="dk-pt"><div class="dk-pt-l">'+left+'</div><div class="dk-pt-r">'+right+'</div></div>';
}; })(vPartite);
/* le righe della tua squadra della giornata mostrata a destra sono evidenziate; la lista parte dalla prossima partita */
function dkCalMark(scroll){ var c=$("dkCal"); if(!c) return; var on=null;
  Array.prototype.forEach.call(c.querySelectorAll(".cal-row"),function(r){ var y=+r.getAttribute("data-r")===selRound; r.classList.toggle("dk-on",y); if(y) on=r; });
  var t=document.querySelector('#roundChips .rchip[aria-pressed="true"]'), s=$("roundChips"); if(t&&s) s.scrollLeft=t.offsetLeft-s.clientWidth/2+t.clientWidth/2;
  if(scroll){ var n=c.querySelector(".cal-row.next")||on; if(n){ var pv=n.previousElementSibling||(n.parentNode.parentNode.previousElementSibling&&n.parentNode.parentNode.previousElementSibling.querySelector(".cal-row:last-child")), tgt=pv||n, mon=c.querySelector(".mon");
      c.scrollTop=Math.max(0,tgt.getBoundingClientRect().top-c.getBoundingClientRect().top+c.scrollTop-(mon?mon.offsetHeight+8:30)); } }
  else if(on){ var rt=on.getBoundingClientRect(), ct=c.getBoundingClientRect(); if(rt.top<ct.top||rt.bottom>ct.bottom) c.scrollTop+=rt.top-ct.top-ct.height/3; } }
function dkFitCal(){ var c=document.querySelector(".dk-cal"), pt=document.querySelector(".dk-pt"), rc=$("roundCard"); if(!c||!pt) return;
  var top=c.getBoundingClientRect().top, avail=Math.max(420,innerHeight-16-top);
  pt.style.setProperty("--dkrc",Math.round(avail)+"px"); c.style.height=Math.round(avail)+"px"; }
addEventListener("resize",function(){ clearTimeout(dkFitCal._t); dkFitCal._t=setTimeout(dkFitCal,120); });
/* un tocco su una partita a sinistra: la giornata a destra va su quella partita (la scheda si apre toccandola a destra, o con doppio clic) */
document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest('#dkCal .cal-main'); if(!b) return;
  var row=b.closest(".cal-row"), r=+row.getAttribute("data-r"); if(!r||r===selRound){ return; }
  e.preventDefault(); e.stopPropagation(); rcJump(r); setTimeout(function(){ dkCalMark(false); },650); },true);
document.addEventListener("dblclick",function(e){ var b=e.target.closest&&e.target.closest('#dkCal .cal-main'); if(b) openMatchView(b.getAttribute("data-view")); });
["click","pointerup","keyup"].forEach(function(ev){ document.addEventListener(ev,function(){ if($("dkCal")) setTimeout(function(){ dkCalMark(false); },520); }); });

/* ---------- Classifica: la tabella con i marcatori del girone a lato; Marcatori e Statistiche su due colonne ---------- */
vClassifica=(function(orig){ return function(){
  var h=orig(), i=h.indexOf('<div class="cls-main">');
  if(clsView!=="squadre"||i<0) return h;
  var st=playerStats(), my=me(), list=S.players.filter(function(p){ return st[p.id].gol>0; }).sort(function(a,b){ return st[b.id].gol-st[a.id].gol||a.name.localeCompare(b.name); }).slice(0,8);
  var rank=0, prev=null, aside=list.length?'<section class="card dk-mk"><div class="card-head"><h2>Marcatori</h2><button class="linkbtn" type="button" data-cls="marcatori">Tutti</button></div><div class="list">'
    +list.map(function(p,k){ var g=st[p.id].gol, t=pTeam(p); if(g!==prev){ rank=k+1; prev=g; }
      return '<button type="button" class="dk-mk-r'+(t===my?' me':'')+'" data-player="'+p.id+'"><span class="posn num">'+rank+'</span>'+crest(t,20)+'<span class="col" style="min-width:0;gap:0"><b class="ellipsis">'+esc(p.name)+'</b><span class="meta ellipsis">'+esc(tname(t))+'</span></span><b class="num">'+g+'</b></button>'; }).join("")+'</div></section>':'';
  var L=lastPlayedRound(), lm=L?S.matches.filter(function(m){ return +m.round===L&&played(m); }).sort(sortMatches):[];
  if(lm.length) aside+='<section class="card dk-lg"><div class="card-head"><h2>'+L+'ª giornata</h2><button class="linkbtn" type="button" data-act="dkRound" data-r="'+L+'">Apri</button></div><div class="list">'
    +lm.map(function(m){ var hw=+m.hg>+m.ag, aw=+m.ag>+m.hg; return '<button type="button" class="dk-lg-r'+(involves(m,my)?' me':'')+'" data-view="'+m.id+'"><span class="dk-lg-t l'+(hw?' w':'')+(m.homeId===my?' mi':'')+'"><span class="ellipsis">'+esc(tname(m.homeId))+'</span>'+crest(m.homeId,18)+'</span><b class="num">'+esc(m.hg)+'–'+esc(m.ag)+'</b><span class="dk-lg-t'+(aw?' w':'')+(m.awayId===my?' mi':'')+'">'+crest(m.awayId,18)+'<span class="ellipsis">'+esc(tname(m.awayId))+'</span></span></button>'; }).join('')+'</div></section>';
  return h.slice(0,i)+'<div class="dk-cls"><div class="dk-cls-m">'+h.slice(i)+'</div>'+(aside?'<aside class="dk-cls-a">'+aside+'</aside>':'')+'</div>';
}; })(vClassifica);
var DKM={k:"gol",d:-1,t:"",q:""};
vMarcatori=function(){ var st=playerStats(), my=me(), all=S.players.filter(function(p){ return st[p.id].gol>0; });
  if(!all.length) return '<div class="empty"><span class="muted">Nessun marcatore ancora.</span></div>';
  var tms=(currentTable().rows.length?currentTable().rows.map(function(r){ return r.id; }):S.teams.map(function(t){ return t.id; })).filter(function(id){ return all.some(function(p){ return pTeam(p)===id; }); });
  return '<div class="dk-mkt"><div class="dk-mkt-bar"><label class="dk-mkt-q">'+icon("find")+'<input type="search" id="dkMq" placeholder="Cerca un giocatore" value="'+esc(DKM.q)+'" autocomplete="off" spellcheck="false"></label>'
    +'<label class="dk-mkt-sel"><select id="dkMt" aria-label="Squadra"><option value="">Tutte le squadre</option>'+tms.map(function(id){ return '<option value="'+id+'"'+(DKM.t===id?' selected':'')+'>'+esc(tname(id))+'</option>'; }).join('')+'</select>'+icon("chev")+'</label>'
    +'<span class="meta" id="dkMn"></span></div><section class="card flush"><div id="dkMb">'+dkMkTable()+'</div></section>'
    +'<span class="tiny muted">Gol, presenze e cartellini dalle schede dei giocatori e dai tabellini. Possono mancare autoreti o reti non attribuite. Clic su un nome per la scheda, su un titolo di colonna per ordinare.</span></div>'; };
function dkMkTable(){ var st=playerStats(), my=me(), q=DKM.q.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim();
  var all=S.players.filter(function(p){ return st[p.id].gol>0; }), rank={}, k=0, prev=null;
  all.slice().sort(function(a,b){ return st[b.id].gol-st[a.id].gol||a.name.localeCompare(b.name); }).forEach(function(p,i){ var g=st[p.id].gol; if(g!==prev){ k=i+1; prev=g; } rank[p.id]=k; });
  var val=function(p,c){ var x=st[p.id]; return c==="gol"?x.gol:c==="pres"?(x.pres||0):c==="avg"?(x.pres?x.gol/x.pres:0):c==="y"?(x.y||0):c==="r"?(x.r||0):c==="name"?p.name:tname(pTeam(p)); };
  var list=all.filter(function(p){ return (!DKM.t||pTeam(p)===DKM.t)&&(!q||(p.name+' '+tname(pTeam(p))).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").indexOf(q)>=0); })
    .sort(function(a,b){ var x=val(a,DKM.k), y=val(b,DKM.k); var c=typeof x==="string"?x.localeCompare(y):(x-y); return c*DKM.d||(rank[a.id]-rank[b.id])||a.name.localeCompare(b.name); });
  var n=$("dkMn"); if(n) n.textContent=list.length+(list.length===1?' marcatore':' marcatori');
  var th=function(c,l,cl){ var on=DKM.k===c; return '<th class="'+(cl||'')+(on?' on':'')+'"><button type="button" data-dkms="'+c+'"'+(on?' aria-sort="'+(DKM.d<0?'descending':'ascending')+'"':'')+'>'+l+(on?'<i>'+(DKM.d<0?'↓':'↑')+'</i>':'')+'</button></th>'; };
  if(!list.length) return '<div class="dk-pal-none">Nessun marcatore con questo filtro.</div>';
  return '<table class="dk-mkt-t"><thead><tr><th class="c">#</th>'+th('name','Giocatore','l')+th('team','Squadra','l')+th('gol','Gol')+th('pres','Pres.')+th('y','<span class="card-y"></span>')+th('r','<span class="card-r"></span>')+'</tr></thead><tbody>'
    +list.map(function(p){ var x=st[p.id], t=pTeam(p);
      return '<tr class="'+(t===my?'me':'')+'" data-player="'+p.id+'"><td class="c num">'+rank[p.id]+'</td><td class="l"><b>'+esc(p.name)+'</b>'+(p.role?'<span class="meta"> · '+esc(p.role)+'</span>':'')+'</td>'
        +'<td class="l"><span class="dk-mkt-tm">'+crest(t,20)+esc(tname(t))+'</span></td><td class="g num">'+x.gol+'</td><td class="num">'+(x.pres||'–')+'</td>'
        +'<td class="num">'+(x.y||'–')+'</td><td class="num">'+(x.r||'–')+'</td></tr>'; }).join('')+'</tbody></table>'; }
document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest("[data-dkms]"); if(!b) return; e.preventDefault(); e.stopPropagation();
  var c=b.getAttribute("data-dkms"); if(DKM.k===c) DKM.d=-DKM.d; else { DKM.k=c; DKM.d=(c==="name"||c==="team")?1:-1; } var m=$("dkMb"); if(m) m.innerHTML=dkMkTable(); },true);
document.addEventListener("click",function(e){ var tr=e.target.closest&&e.target.closest(".dk-mkt-t tr[data-player]"); if(!tr) return; var b=document.createElement("button"); b.type="button"; b.setAttribute("data-player",tr.getAttribute("data-player")); b.style.display="none"; document.body.appendChild(b); b.click(); b.remove(); });
document.addEventListener("input",function(e){ if(e.target&&e.target.id==="dkMq"){ DKM.q=e.target.value; var m=$("dkMb"); if(m) m.innerHTML=dkMkTable(); } });
document.addEventListener("change",function(e){ if(e.target&&e.target.id==="dkMt"){ DKM.t=e.target.value; var m=$("dkMb"); if(m) m.innerHTML=dkMkTable(); } });
vStats=(function(orig){ return function(){ return '<div class="dk-g2 dk-stats">'+orig()+'</div>'; }; })(vStats);

/* ---------- Squadre: tutte le squadre del girone sempre a portata, sezioni su più colonne ---------- */
vRosa=(function(orig){ return function(){
  var h=orig(), tid=curRosaTeam(), i=h.indexOf('<div class="rt-anchor">');
  if(i<0||S.teams.length<2) return h;
  var tb=currentTable().rows, ids=tb.length?tb.map(function(r){ return r.id; }):S.teams.map(function(t){ return t.id; });
  var rail='<div class="dk-rail" role="group" aria-label="Squadre del girone">'+ids.map(function(id){ var r=tableRow(id);
    return '<button type="button" class="dk-rail-b'+(id===tid?' on':'')+(id===me()?' me':'')+'" data-team="'+id+'" title="'+esc(tname(id))+'" aria-label="'+esc(tname(id))+'"'+(id===tid?' aria-current="true"':'')+'>'+crest(id,30)+'<span class="num">'+(r&&r.g?r.pos+'°':'')+'</span></button>'; }).join("")+'</div>';
  return h.slice(0,i)+rail+h.slice(i);
}; })(vRosa);
/* Panoramica della squadra: due colonne ordinate che finiscono alla stessa riga.
   A sinistra quello che riguarda le partite (prossima, forma, calendario, andamento), a destra i numeri (fine stagione, serie, leader, campo) */
teamCards=function(tid){ var my=me(), L='', R='';
  if(tid!==my){ var nx=S.matches.filter(function(m){return involves(m,tid)&&!played(m);}).sort(sortMatches)[0];
    if(nx&&!involves(nx,my)) L+='<section class="card flush"><div class="card-head" style="padding:10px 6px 4px"><h2>Prossima partita</h2><span class="meta">'+nx.round+'ª giornata</span></div><div class="list">'+boardRow(nx)+'</div></section>';
    var ms=S.matches.filter(function(m){return involves(m,my)&&involves(m,tid);}).sort(sortMatches);
    if(ms.length) L+='<section class="card flush"><div class="card-head" style="padding:10px 6px 4px"><h2>Contro '+esc(tname(my))+'</h2><span class="meta">andata e ritorno</span></div><div class="list">'+ms.map(boardRow).join("")+'</div></section>'; }
  var hs=history().by[tid]||[], sm='';
  if(hs.length>1){ var best=hs.reduce(function(a,x){ return x.pos<a.pos?x:a; },hs[0]), worst=hs.reduce(function(a,x){ return x.pos>=a.pos?x:a; },hs[0]), cur=hs[hs.length-1], st5=hs.length>5?hs[hs.length-6]:hs[0], d=st5.pos-cur.pos;
    var c=function(v,l,sub,cl){ return '<div'+(cl?' class="'+cl+'"':'')+'><b class="num">'+v+'</b><span>'+l+'</span><small>'+sub+'</small></div>'; };
    sm='<div class="dk-ands">'+c(cur.pos+'°','Oggi',cur.pts+' punti')+c(best.pos+'°','Migliore',best.r+'ª giornata')+c(worst.pos+'°','Peggiore',worst.r+'ª giornata')
      +c(d>0?'▲ '+d:d<0?'▼ '+(-d):'=','Ultime 5 giornate',d>0?'posizioni guadagnate':d<0?'posizioni perse':'stessa posizione',d>0?'up':d<0?'dn':'')+'</div>'; }
  L+=formCard(tid)+teamCalCard(tid)+'<section class="card dk-andc"><div class="card-head"><h2>Andamento</h2><span class="meta">posizione dopo ogni giornata</span></div>'+sm+posChart(tid)+'</section>';
  R+=prjTeamCard(tid)+streakCard(tid)+leadersCard(tid)+campoCard(tid);
  return '<div class="dk-pan"><div class="dk-pan-l">'+L+'</div><div class="dk-pan-r">'+R+'</div></div>'; };
teamMatches=(function(orig){ return function(tid){ return '<div class="dk-g2">'+orig(tid)+'</div>'; }; })(teamMatches);
teamNumbers=(function(orig){ return function(tid){ return '<div class="dk-g2 dk-num">'+orig(tid)+'</div>'; }; })(teamNumbers);

/* sul computer le tendine delle statistiche partono aperte (c'è spazio); quello che si chiude resta chiuso */
foldOpen=(function(orig){ return function(k){ var v=null; try { v=localStorage.getItem("baggese-fold-"+k); } catch(e){} return v===null&&k!=="gb"&&k!=="car"?true:orig(k); }; })(foldOpen);

/* ---------- dopo ogni disegno della pagina ---------- */
render=(function(orig){ return function(){ var r=orig.apply(this,arguments);
  if(tab==="partite"&&$("dkCal")){ sideApply(); dkFitCal(); dkCalMark(true); }
  dkNav(); dkHead();
  return r; }; })(render);
/* intestazione della pagina: resta in alto scorrendo, più compatta */
function dkHead(){ var v=document.querySelector("#app .view"); if(!v) return; var h=null;
  Array.prototype.some.call(v.children,function(c){ if(c.classList.contains("navback")) return false; h=c; return true; });
  if(h&&(h.tagName==="HEADER"||h.classList.contains("row")||h.classList.contains("col"))){ h.classList.add("dk-ph"); dkScroll(); } }
function dkScroll(){ var y=window.scrollY||0, r=document.documentElement, on=r.classList.contains("dk-sc"); if(!on&&y>40) r.classList.add("dk-sc"); else if(on&&y<8) r.classList.remove("dk-sc");
  var hh=document.querySelector("#app .dk-ph"); if(hh) r.style.setProperty("--dkph",hh.offsetHeight+"px"); }
addEventListener("scroll",dkScroll,{passive:true});
function dkKeys(){ var o=$("dkKeys"); if(!o){ o=document.createElement("div"); o.id="dkKeys"; o.className="dk-pal"; o.hidden=true;
    var k=function(a,b){ return '<div class="dk-k-r"><span>'+a+'</span><span>'+b+'</span></div>'; }, mac=/Mac/.test(navigator.platform)?'⌘':'Ctrl';
    o.innerHTML='<div class="dk-pal-box dk-k" role="dialog" aria-label="Tasti rapidi"><div class="dk-k-h"><b>Tasti rapidi</b><kbd>Esc</kbd></div>'
      +k('Cerca una squadra o un giocatore','<kbd>'+mac+'</kbd><kbd>K</kbd> o <kbd>/</kbd>')+k('Home, Partite, Classifica, Squadre, Gestione','<kbd>1</kbd> … <kbd>5</kbd>')
      +k('Giornata prima e dopo (in Partite)','<kbd>←</kbd> <kbd>→</kbd>')+k('Chiudi una scheda o la ricerca','<kbd>Esc</kbd>')+k('Questo elenco','<kbd>?</kbd>')+'</div>';
    document.body.appendChild(o); o.addEventListener("mousedown",function(e){ if(e.target===o) o.hidden=true; }); }
  o.hidden=!o.hidden; }
document.addEventListener("keydown",function(e){ var o=$("dkKeys"); if(o&&!o.hidden&&e.key==="Escape"){ o.hidden=true; return; }
  var el=e.target; if(el&&(el.tagName==="INPUT"||el.tagName==="TEXTAREA"||el.isContentEditable)) return;
  if(e.key==="?"&&!(($("dlg")||{}).open)){ e.preventDefault(); dkKeys(); } });
document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest(".dk-keys")){ dkKeys(); } });

/* ---------- barra laterale: ricerca in alto, le sottosezioni sotto la sezione aperta, in fondo aggiornamento e scorciatoie ---------- */
function dkNav(){ var nav=document.querySelector("nav.tabs"), t=$("tabs"); if(!nav||!t||mode==="loading") return;
  if(!nav.querySelector(".dk-find")){ var f=document.createElement("button"); f.type="button"; f.className="dk-find"; f.setAttribute("data-dkfind","1");
    f.innerHTML=icon("find")+'<span>Cerca squadra o giocatore</span><kbd>'+(/Mac/.test(navigator.platform)?'⌘':'Ctrl')+' K</kbd>'; nav.insertBefore(f,t); }
  var sub=null, cur=tab;
  if(cur==="classifica"&&S.players.some(function(p){ return p.teamId&&p.teamId!==me(); })) sub=[["cls","squadre","Squadre",clsView],["cls","marcatori","Marcatori",clsView],["cls","stats","Statistiche",clsView]];
  if(cur==="rosa") sub=[["rtab","pan","Panoramica",rosaTab],["rtab","par","Partite",rosaTab],["rtab","ros","Rosa",rosaTab],["rtab","num","Numeri",rosaTab]];
  var a=t.querySelector('[aria-current="page"]');
  if(sub&&a){ var d=document.createElement("div"); d.className="dk-sub"; d.innerHTML=sub.map(function(x){ return '<button type="button" data-'+x[0]+'="'+x[1]+'" aria-pressed="'+(x[3]===x[1])+'">'+x[2]+'</button>'; }).join(""); a.parentNode.insertBefore(d,a.nextSibling); }
  var ft=nav.querySelector(".dk-foot"); if(!ft){ ft=document.createElement("div"); ft.className="dk-foot"; nav.appendChild(ft); }
  ft.innerHTML=syncChip().replace(/ · salvati[^<]*/,'')+'<span class="dk-keys" role="button" tabindex="0" title="Tutti i tasti rapidi"><span><kbd>1</kbd>–<kbd>5</kbd> sezioni</span><span><kbd>←</kbd><kbd>→</kbd> giornate</span><span><kbd>?</kbd> tutti i tasti</span></span>'; }
/* le sottosezioni in barra: si aggiorna quale è scelta (la pagina cambia con le sue animazioni) */
document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest(".dk-sub [data-cls],.dk-sub [data-rtab]"); if(!b) return;
  var k=b.hasAttribute("data-cls")?"data-cls":"data-rtab"; Array.prototype.forEach.call(b.parentNode.children,function(x){ x.setAttribute("aria-pressed",String(x===b)); });
  if(k==="data-rtab") window.scrollTo({top:0}); });

function dkSubSync(){ var d=document.querySelector(".dk-sub"); if(!d) return;
  Array.prototype.forEach.call(d.children,function(x){ var c=x.getAttribute("data-cls"), r=x.getAttribute("data-rtab"); x.setAttribute("aria-pressed",String(c?c===clsView:r===rosaTab)); }); }
document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest("[data-cls],[data-rtab]")){ setTimeout(dkSubSync,30); setTimeout(dkSubSync,700); } });
/* ---------- ricerca (Ctrl/⌘ K o /): squadre e giocatori del girone ---------- */
var DKF={i:0,list:[]};
function dkFindOpen(){ var o=$("dkPal"); if(!o){ o=document.createElement("div"); o.id="dkPal"; o.className="dk-pal"; o.hidden=true;
    o.innerHTML='<div class="dk-pal-box" role="dialog" aria-label="Cerca"><div class="dk-pal-in">'+icon("find")+'<input type="search" placeholder="Cerca una squadra o un giocatore" aria-label="Cerca" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div><div class="dk-pal-res" role="listbox"></div></div>';
    document.body.appendChild(o);
    o.addEventListener("mousedown",function(e){ if(e.target===o) dkFindClose(); });
    var inp=o.querySelector("input"); inp.addEventListener("input",function(){ DKF.i=0; dkFindDraw(inp.value); });
    inp.addEventListener("keydown",function(e){ if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); DKF.i=Math.max(0,Math.min(DKF.list.length-1,DKF.i+(e.key==="ArrowDown"?1:-1))); dkFindMark(); }
      else if(e.key==="Enter"){ e.preventDefault(); dkFindGo(DKF.i); } else if(e.key==="Escape"){ e.preventDefault(); dkFindClose(); } });
    o.querySelector(".dk-pal-res").addEventListener("click",function(e){ var r=e.target.closest("[data-i]"); if(r) dkFindGo(+r.getAttribute("data-i")); }); }
  o.hidden=false; var inp2=o.querySelector("input"); inp2.value=""; DKF.i=0; dkFindDraw(""); setTimeout(function(){ inp2.focus(); },10); }
function dkFindClose(){ var o=$("dkPal"); if(o) o.hidden=true; }
function dkFindDraw(q){ var n=function(x){ return String(x||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""); }, w=n(q).trim().split(/\s+/).filter(Boolean), st=playerStats();
  var hit=function(t){ var x=n(t); return w.every(function(k){ return x.indexOf(k)>=0; }); };
  var teams=(currentTable().rows.length?currentTable().rows.map(function(r){ return r.id; }):S.teams.map(function(t){ return t.id; })).filter(function(id){ return !w.length||hit(tname(id)); });
  var ps=w.length?S.players.filter(function(p){ return hit(p.name+' '+tname(pTeam(p))); }).sort(function(a,b){ return (st[b.id].gol-st[a.id].gol)||a.name.localeCompare(b.name); }):[];
  DKF.list=teams.slice(0,w.length?6:16).map(function(id){ var r=tableRow(id); return {k:"team",id:id,h:crest(id,24)+'<span class="col grow"><b>'+esc(tname(id))+'</b><span class="meta">Squadra'+(r&&r.g?' · '+r.pos+'ª con '+r.pts+' punti':'')+'</span></span>'}; })
    .concat(ps.slice(0,8).map(function(p){ var t=pTeam(p), x=st[p.id]; return {k:"player",id:p.id,h:crest(t,24)+'<span class="col grow"><b>'+esc(p.name)+'</b><span class="meta">'+esc(tname(t))+(p.role?' · '+esc(p.role):'')+(x.gol?' · '+x.gol+' gol':'')+'</span></span>'}; }));
  var res=$("dkPal").querySelector(".dk-pal-res");
  res.innerHTML=DKF.list.length?(w.length?'':'<span class="dk-pal-h">Squadre del girone</span>')+DKF.list.map(function(x,i){ return '<button type="button" class="dk-pal-r" role="option" data-i="'+i+'">'+x.h+'<span class="dk-pal-k">'+(x.k==="team"?'Apri squadra':'Scheda')+'</span></button>'; }).join(""):'<span class="dk-pal-none">Nessun risultato in questo girone</span>';
  dkFindMark(); }
function dkFindMark(){ var rs=$("dkPal").querySelectorAll(".dk-pal-r"); Array.prototype.forEach.call(rs,function(r,i){ r.classList.toggle("on",i===DKF.i); if(i===DKF.i) r.scrollIntoView({block:"nearest"}); }); }
function dkFindGo(i){ var x=DKF.list[i]; if(!x) return; dkFindClose(); var b=document.createElement("button"); b.type="button"; b.setAttribute(x.k==="team"?"data-team":"data-player",x.id); b.style.display="none"; document.body.appendChild(b); b.click(); b.remove(); }
document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest("[data-dkfind]")){ e.preventDefault(); dkFindOpen(); } });

/* ---------- scorciatoie da tastiera ---------- */
document.addEventListener("keydown",function(e){
  var el=e.target, typing=el&&(el.tagName==="INPUT"||el.tagName==="TEXTAREA"||el.tagName==="SELECT"||el.isContentEditable);
  if((e.key==="k"||e.key==="K")&&(e.metaKey||e.ctrlKey)){ e.preventDefault(); dkFindOpen(); return; }
  if(typing||e.metaKey||e.ctrlKey||e.altKey) return;
  var dlg=$("dlg"); if(dlg&&dlg.open) return;
  var pal=$("dkPal"); if(pal&&!pal.hidden) return;
  if(e.key==="/"){ e.preventDefault(); dkFindOpen(); return; }
  if(/^[1-5]$/.test(e.key)){ var bt=document.querySelectorAll("nav.tabs [data-tab]")[+e.key-1]; if(bt){ e.preventDefault(); bt.click(); } return; }
  if((e.key==="ArrowLeft"||e.key==="ArrowRight")&&tab==="partite"&&$("rcVp")){ e.preventDefault(); stepRound(e.key==="ArrowLeft"?-1:1); setTimeout(function(){ dkCalMark(false); },650); }
});

/* sul telefono la versione desktop rimanda all'app normale */
if(window.innerWidth<900 && !/[?&]d\b/.test(location.search) && !navigator.webdriver) location.replace("./"+location.hash);
