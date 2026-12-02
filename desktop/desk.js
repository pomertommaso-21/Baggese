/* ===== Versione desktop (desktop.html) =====
   Si aggiunge in fondo al codice dell'app, dentro la stessa funzione: le funzioni ridefinite qui prendono il posto di quelle del telefono.
   La versione desktop si aggiorna solo quando lo chiede l'utente: index.html può cambiare, questo file no.
   Sul computer: niente da scorrere fino in cima per cambiare vista, tutto quello che serve insieme sullo schermo. */
document.documentElement.classList.add("dk");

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
  if(last){ var r=resultFor(last,my), cg=function(x){ return x.split('<br>').join(', ').replace(/ [A-ZÀ-Ý]\.(?=,| ×|<|$)/g,''); };
    var side=function(id){ return '<span class="dk-lr-t'+(id===my?' me':'')+'">'+crest(id,40)+'<b>'+esc(tname(id))+'</b><span>'+(cg(tsc(last,id))||'&nbsp;')+'</span></span>'; };
    A.lr='<section class="card dk-lr"><div class="card-head"><h2>Ultimo risultato</h2><span class="meta">'+(last.round?last.round+'ª · ':'')+esc(fmtDate(last.date))+'</span></div>'
      +'<button type="button" class="dk-lr-b" data-view="'+last.id+'">'+side(last.homeId)+'<span class="dk-lr-c"><b class="num">'+esc(last.hg)+'–'+esc(last.ag)+'</b><span class="res-pill r-'+r+'">'+resLabel(r)+'</span></span>'+side(last.awayId)+'</button>'
      +(L?'<button type="button" class="dk-lnk" data-top11="'+L+'">'+icon("trophy")+'<span>Top 11 della '+L+'ª giornata</span>'+icon("right")+'</button>':'')+'</section>';
  }
  var fc=formCard(my); if(fc){ var sl=streakLine(my); A.fm=sl?fc.replace(/<\/section>$/,'<div class="dk-stk">'+sl+'</div></section>'):fc; }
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
  var left='<section class="card dk-cal"><div class="card-head"><h2>'+esc(tname(my))+'</h2>'+(dated?'<button class="linkbtn" type="button" data-ics="all">'+icon("calplus")+'Nel calendario</button>':'')+'</div>'
    +'<div class="sdf" role="group" aria-label="Casa o trasferta">'+[["all","Tutte"],["home","Casa"],["away","Trasferta"]].map(function(x){ return '<button type="button" data-side="'+x[0]+'" aria-pressed="false">'+x[1]+'</button>'; }).join("")+sums+'</div>'
    +'<div class="dk-cal-sc" id="dkCal">'+g.map(function(x){ var p=x.k.split("-");
      return '<div class="cal-mon"><div class="mon">'+(x.k==="x"?'Data da fissare':MON[+p[1]-1]+' '+p[0])+'</div><div class="list">'+x.ms.map(function(m){ return calRow(m,m===nx).replace('<div class="cal-row','<div data-r="'+(+m.round||0)+'" class="cal-row'); }).join("")+'</div></div>'; }).join("")+'</div></section>';
  slideDir=0;
  var right='<div class="dk-rdw"><div class="chips" id="roundChips" role="group" aria-label="Giornata">'+rs.map(function(r){ var done=S.matches.some(function(m){return +m.round===r&&played(m);});
      return '<button type="button" class="rchip'+(done?'':' future')+'" data-round="'+r+'" aria-pressed="'+(r===selRound)+'" aria-label="Giornata '+r+'">'+r+'</button>'; }).join("")+'</div>'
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
/* un tocco su una partita a sinistra: la giornata a destra va su quella partita (la scheda si apre toccandola a destra, o con doppio clic) */
document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest('#dkCal .cal-main'); if(!b) return;
  var row=b.closest(".cal-row"), r=+row.getAttribute("data-r"); if(!r||r===selRound){ return; }
  e.preventDefault(); e.stopPropagation(); rcJump(r); setTimeout(function(){ dkCalMark(false); },650); },true);
document.addEventListener("dblclick",function(e){ var b=e.target.closest&&e.target.closest('#dkCal .cal-main'); if(b) openMatchView(b.getAttribute("data-view")); });
["click","pointerup","keyup"].forEach(function(ev){ document.addEventListener(ev,function(){ if($("dkCal")) setTimeout(function(){ dkCalMark(false); },520); }); });

/* ---------- Classifica: la tabella con i marcatori del girone a lato; Marcatori e Statistiche su due colonne ---------- */
vClassifica=(function(orig){ return function(){
  var h=orig(), i=h.indexOf('<div class="srt-row">');
  if(clsView!=="squadre"||i<0) return h;
  var st=playerStats(), my=me(), list=S.players.filter(function(p){ return st[p.id].gol>0; }).sort(function(a,b){ return st[b.id].gol-st[a.id].gol||a.name.localeCompare(b.name); }).slice(0,12);
  var rank=0, prev=null, aside=list.length?'<section class="card dk-mk"><div class="card-head"><h2>Marcatori</h2><button class="linkbtn" type="button" data-cls="marcatori">Tutti</button></div><div class="list">'
    +list.map(function(p,k){ var g=st[p.id].gol, t=pTeam(p); if(g!==prev){ rank=k+1; prev=g; }
      return '<button type="button" class="dk-mk-r'+(t===my?' me':'')+'" data-player="'+p.id+'"><span class="posn num">'+rank+'</span>'+crest(t,20)+'<span class="col" style="min-width:0;gap:0"><b class="ellipsis">'+esc(p.name)+'</b><span class="meta ellipsis">'+esc(tname(t))+'</span></span><b class="num">'+g+'</b></button>'; }).join("")+'</div></section>':'';
  return h.slice(0,i)+'<div class="dk-cls"><div class="dk-cls-m">'+h.slice(i)+'</div>'+(aside?'<aside class="dk-cls-a">'+aside+'</aside>':'')+'</div>';
}; })(vClassifica);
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
teamMatches=(function(orig){ return function(tid){ return '<div class="dk-g2">'+orig(tid)+'</div>'; }; })(teamMatches);
teamNumbers=(function(orig){ return function(tid){ return '<div class="dk-g2 dk-num">'+orig(tid)+'</div>'; }; })(teamNumbers);

/* sul computer le tendine delle statistiche partono aperte (c'è spazio); quello che si chiude resta chiuso */
foldOpen=(function(orig){ return function(k){ var v=null; try { v=localStorage.getItem("baggese-fold-"+k); } catch(e){} return v===null&&k!=="gb"&&k!=="car"?true:orig(k); }; })(foldOpen);

/* ---------- dopo ogni disegno della pagina ---------- */
render=(function(orig){ return function(){ var r=orig.apply(this,arguments);
  if(tab==="partite"&&$("dkCal")){ sideApply(); dkCalMark(true); }
  return r; }; })(render);

/* sul telefono la versione desktop rimanda all'app normale */
if(window.innerWidth<900 && !/[?&]d\b/.test(location.search) && !navigator.webdriver) location.replace("./"+location.hash);
