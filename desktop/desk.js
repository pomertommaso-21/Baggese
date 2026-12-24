/* ===== Versione desktop (desktop.html) =====
   Si aggiunge in fondo al codice dell'app, dentro la stessa funzione: le funzioni ridefinite qui prendono il posto di quelle del telefono.
   La versione desktop si aggiorna solo quando lo chiede l'utente: index.html può cambiare, questo file no.
   Sul computer: niente da scorrere fino in cima per cambiare vista, tutto quello che serve insieme sullo schermo. */
document.documentElement.classList.add("dk"); partView="mine";
/* sul computer Partite si apre sulla tua squadra, com'era */
var IC_BALL='<svg class="dk-ball" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.6" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M8 4.6 10.9 6.7 9.8 10.1H6.2L5.1 6.7Z" fill="currentColor"/></svg>';
IC.find='<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>';

/* la stagione intera di una squadra: andata e ritorno, una casella per giornata (si tocca per aprire la partita nel pannello) */
function dkSeason(tid){ var mine=S.matches.filter(function(m){return involves(m,tid);}).sort(sortMatches), next=mine.filter(function(m){return !played(m);})[0];
  var maxR=0; S.matches.forEach(function(m){ if(+m.round>maxR) maxR=+m.round; }); if(maxR<6) return ''; var half=Math.ceil(maxR/2), byR={}; mine.forEach(function(m){ byR[+m.round]=m; });
  var opp=function(r){ var m=byR[r]; return m?(m.homeId===tid?m.awayId:m.homeId):null; };
  var same=true; for(var q=1;q<=half;q++) if(opp(q)!==opp(q+half)) same=false;   /* il ritorno segue l'ordine dell'andata: stemmi una volta sola in alto */
  var cell=function(r,wc){ var m=byR[r], cr=wc&&m?crest(opp(r),22):wc?'<span class="hs-cr"></span>':'';
    if(!m) return '<span class="hs-c off" title="'+r+'ª giornata: riposo">'+cr+'<span class="hs-p">riposo</span></span>';
    var hm=m.homeId===tid, isN=next&&m.id===next.id, tt=r+'ª giornata · '+(hm?'in casa':'fuori')+' · '+tname(m.homeId)+(m.tav?' (a tavolino) ':played(m)?' '+m.hg+'–'+m.ag+' ':' – ')+tname(m.awayId);
    if(played(m)){ var rr=resultFor(m,tid), x=gSub(m,tid), f=x[0], a=x[1];
      return '<button type="button" class="hs-c r-'+rr+'" data-view="'+m.id+'" title="'+esc(tt)+'">'+cr+'<span class="hs-p num">'+esc(f)+'–'+esc(a)+'</span></button>'; }
    return '<button type="button" class="hs-c fu'+(isN?' nx':'')+'" data-view="'+m.id+'" title="'+esc(tt+(m.date?' · '+fmtDate(m.date,m.time):''))+'">'+cr+'<span class="hs-p num">'+(m.date?esc(+m.date.slice(8,10)+'/'+(+m.date.slice(5,7))):r+'ª')+'</span></button>'; };
  var line=function(a,b,l,wc){ var c=''; for(var r=a;r<=b;r++) c+=cell(r,wc); return '<span class="hs-l">'+l+'</span>'+c; };
  var head=''; if(same){ head='<span></span>'; for(var r=1;r<=half;r++) head+='<span class="hs-h" title="'+esc(opp(r)?tname(opp(r)):'riposo')+'">'+(opp(r)?crest(opp(r),24):'<span class="hs-cr"></span>')+'</span>'; }
  var pl=mine.filter(played), pc=0, pf=0; pl.forEach(function(m){ var x=resultFor(m,tid), v=x==="V"?3:x==="N"?1:0; if(m.homeId===tid) pc+=v; else pf+=v; });
  return '<section class="card dk-st hs"><div class="card-head"><h2>La stagione</h2><span class="meta">'+pc+' punti in casa · '+pf+' in trasferta · '+(mine.length-pl.length)+' da giocare</span></div>'
    +'<div class="hs-g" style="--n:'+half+'">'+head+line(1,half,'Andata',!same)+line(half+1,maxR,'Ritorno',!same)+'</div></section>'; }
var DK_NEXT=null, DK_A=null;
/* zona della classifica di una posizione: promozione, playoff, playout, retrocessione */
function dkZone(p,n){ var z=zRanges(); if(p===1) return 'promo'; if(p>=z.po[0]&&p<=z.po[1]) return 'po'; if(z.rel&&p>=z.rel[0]) return 'rel'; if(z.pl&&p>=z.pl[0]&&p<=z.pl[1]) return 'pl'; return 'no'; }
/* ---------- Home: griglia ordinata, ogni riga con schede della stessa altezza ---------- */
function vHome(){
  var my=me(), myName=tname(my), myRow=tableRow(my);
  var gir=String(S.settings.girone||'').replace(/\s*Categoria\s*/i,' ').replace(/\s+/g,' ').trim();
  var h='<header class="top dk-top"><button type="button" class="crestbtn" data-act="pickTeam" aria-label="Cambia squadra preferita">'+crest(my,56)+'</button>'
    +'<div class="col grow"><span class="dk-eb">'+esc(gir)+'</span><h1>'+esc(myName)+'</h1></div>';
  if(myRow&&myRow.g) h+='<div class="dk-kpis">'+[[myRow.pos+'°','Posizione'],[myRow.pts,'Punti'],[myRow.v+'–'+myRow.n+'–'+myRow.p,'V · N · P'],[myRow.gf+':'+myRow.gs,'Gol']]
    .map(function(k){ return '<div><b class="num">'+k[0]+'</b><span>'+k[1]+'</span></div>'; }).join('')
    +'<div class="dk-kf"><b>'+formOf(my,5).map(function(m){ var r=resultFor(m,my); return '<i class="r-'+r+'">'+r+'</i>'; }).join('')+'</b><span>Ultime 5</span></div></div>';
  h+='</header>';
  if (S.teams.length<2 && !S.matches.length) return h+'<div class="empty"><h2>Prepara il girone</h2><p>Apri Impostazioni per incollare squadre e risultati.</p></div>';
  var mine=S.matches.filter(function(m){return involves(m,my);}).sort(sortMatches);
  var next=mine.filter(function(m){return !played(m);})[0], last=mine.filter(played).slice(-1)[0], L=lastPlayedRound();
  var A={};
  A.hero=next?hmNext(next).replace('<div class="night hero hm-nx">','<div class="night hero hm-nx" style="--hc:'+tcol(next.homeId)+';--ac:'+tcol(next.awayId)+'"><span class="dk-wm" aria-hidden="true">'+crest(my,260)+'</span>'):'';
  var cf=next&&campoOf(next.homeId);
  if(cf) A.hero=A.hero.replace(/(<button type="button" class="hm-mu"[\s\S]*?<\/button>)/,'$1<a class="dk-venue" href="'+mapsUrl(cf)+'" target="_blank" rel="noopener">'+PIN+'<span>'+esc(cf.main)+(cf.city?' · '+esc(cf.city.replace(/\s*\(.*\)$/,'')):'')+'</span></a>');
  DK_NEXT=next||null;
  A.st=dkSeason(my);
  var mod=next&&prModel(), od=mod&&simOdds(mod,next.homeId,next.awayId);
  if(next&&+next.round===simRound()&&prModel()){ var sim='<button type="button" class="btn sm" data-sim="1">'+icon("sim")+'Simula</button>', nt=A.hero.match(/<div class="hx-nt">[\s\S]*?<\/button><\/div>/);
    A.hero=A.hero.replace(nt?nt[0]:'','').replace(/<\/div><\/section>$/,'<div class="dk-hxf">'+(nt?nt[0].replace(/^<div class="hx-nt">|<\/div>$/g,''):'<span></span>')+sim+'</div></div></section>'); }
  if(last){ var r=resultFor(last,my), Lr=+last.round, hs0=history().by[my]||[], aft=hs0.filter(function(x){ return x.r===Lr; })[0], bef=hs0.filter(function(x){ return x.r===Lr-1; })[0];
    var scl=function(id){ var g=groupScorers((last.scorers||[]).filter(function(x){ return sTeam(x)===id; }));
      return g.length?g.map(function(o){ return '<li><span class="ellipsis">'+esc(sName(o.s))+'</span>'+(o.n>1?'<i>×'+o.n+'</i>':'')+'</li>'; }).join(''):'<li class="none">–</li>'; };
    var team=function(id){ return '<span class="dk-lr-t'+(id===my?' me':'')+'">'+crest(id,46)+'<b>'+esc(tname(id))+'</b></span>'; };
    /* dopo la partita: posizione (con il movimento), punti, serie in corso */
    var mv=aft&&bef?bef.pos-aft.pos:0, fr=mine.filter(played).map(function(m){ return resultFor(m,my); }), k=0; for(var q=fr.length-1;q>=0&&fr[q]===fr[fr.length-1];q--) k++;
    var srs=fr.length?(k>1?k+' '+({V:'vittorie',N:'pareggi',P:'sconfitte'})[fr[fr.length-1]]+' di fila':'1 '+({V:'vittoria',N:'pareggio',P:'sconfitta'})[fr[fr.length-1]]):'';
    var kp=function(v,l,cl){ return '<span class="'+(cl||'')+'"><b class="num">'+v+'</b><small>'+l+'</small></span>'; };
    var lt=function(id,cls){ return '<span class="hl-t '+cls+(id===my?' me':'')+'">'+(cls==='l'?'<span>'+esc(tname(id))+'</span>'+crest(id,30):crest(id,30)+'<span>'+esc(tname(id))+'</span>')+'</span>'; };
    var sl=function(id){ var g=groupScorers((last.scorers||[]).filter(function(x){ return sTeam(x)===id; })); return g.map(function(o){ return '<span class="dk-gl">'+IC_BALL+esc(sName(o.s))+(o.n>1?' <i>×'+o.n+'</i>':'')+'</span>'; }).join(''); };
    A.lr='<section class="card dk-lr dk-lr2"><div class="card-head"><h2>Ultimo risultato</h2><span class="meta"><b class="hl-r hl-'+r+'">'+resLabel(r)+'</b> · '+(Lr?Lr+'ª · ':'')+esc(fmtDate(last.date).replace(/^\S+\s/,''))+'</span></div>'
      +'<button type="button" class="hl" data-view="'+last.id+'">'+lt(last.homeId,'l')+'<b class="hl-s num">'+esc(ptsDi(last,my))+'</b>'+lt(last.awayId,'r')+'</button>'
      +'<div class="hl-sc"><span class="l">'+sl(last.homeId)+'</span><span class="r">'+sl(last.awayId)+'</span></div>'
      +(L?(t11Teaser(L)?'<div class="dk-t11w">'+t11Teaser(L)+'</div>':'<button type="button" class="dk-lnk" data-top11="'+L+'">'+icon("trophy")+'<span>Top 11 della '+L+'ª giornata</span>'+icon("right")+'</button>'):'')+'</section>';
  }
  var sl=streakLine(my), hs=history().by[my];
  if(hs&&hs.length>1) A.fm='<section class="card dk-fm2"><div class="card-head"><h2>Andamento</h2><span class="meta">posizione dopo ogni giornata</span></div><div class="dk-fm2-c">'+posChart(my,true,340)+'</div>'+(sl?'<div class="dk-stk">'+sl+'</div>':'')+'</section>';
  var top=topScorers(my,6);
  if(top.length) A.sc='<section class="card"><div class="card-head"><h2>Marcatori</h2><button class="linkbtn" type="button" data-tab="classifica" data-cv="marcatori">Girone</button></div><div class="dk-sc">'
    +top.map(function(o,i){ return '<button type="button" class="dk-sc-r'+(i?'':' first')+'" data-player="'+o.p.id+'" style="--w:'+Math.round(o.g/top[0].g*100)+'%"><span class="num dk-sc-n">'+o.g+'</span><span class="ellipsis">'+esc(o.p.name)+'</span><span class="meta dk-role">'+esc(o.p.role||'')+'</span></button>'; }).join('')+'</div></section>';
  var tb=currentTable();
  if(tb.rows.length>1){ var GP=getGoal().pos;
    A.tb='<section class="card dk-tb"><div class="card-head"><h2>Classifica</h2><button class="linkbtn" type="button" data-tab="classifica">Completa</button></div>'+goalChips(tb)
      +'<div class="dk-tb-h"><span>#</span><span>Squadra</span><span>G</span><span>DR</span><span>Pt</span></div><div class="list" style="--gc:'+getGoal().col+'">'
      +tb.rows.map(function(x){ var dr=(+x.gf||0)-(+x.gs||0); return (x.pos===GP+1?'<div class="pline">'+esc(getGoal().line)+'</div>':'')
        +'<button type="button" class="dk-tb-r'+(x.id===my?' me':'')+' z-'+dkZone(x.pos,tb.rows.length)+'" style="--p:'+Math.round((+x.pts||0)/Math.max(1,+tb.rows[0].pts)*100)+'%" data-team="'+x.id+'"><span class="posn num">'+x.pos+'</span><span class="dk-tb-n">'+crest(x.id,22)+'<span class="ellipsis">'+esc(tname(x.id))+'</span></span><span class="num">'+x.g+'</span><span class="num">'+(dr>0?'+':dr<0?'−':'')+Math.abs(dr)+'</span><b class="num">'+x.pts+'</b></button>'; }).join('')+'</div></section>';
  }
  var nr=nextRound(), ms=S.matches.filter(function(m){return +m.round===nr;});
  if(ms.length) A.rd='<section class="card dk-rd"><div class="card-head"><h2>'+nr+'ª giornata</h2><span class="row" style="gap:14px">'+(nr===simRound()&&prModel()?'<button class="linkbtn" type="button" data-sim="1">Simula</button>':'')+'<button class="linkbtn" type="button" data-act="dkRound" data-r="'+nr+'">Apri</button></span></div><div class="list">'+ms.map(function(m){ return boardRowSz(m,24); }).join('')+'</div></section>';
  DK_A={A:A,next:next,last:last,row:myRow,gir:gir};
  var cell=function(k){ return A[k]?'<div class="dk-c dk-'+k+'">'+A[k]+'</div>':''; };
  return h+'<div class="dk-home">'+cell('hero')+cell('tb')+cell('st')+cell('lr')+cell('fm')+cell('sc')+cell('rd')+'</div>'+syncChip();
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
  var left='<div class="dk-tbar"><div class="sdf" role="group" aria-label="Casa o trasferta">'+[["all","Tutte"],["home","Casa"],["away","Trasferta"]].map(function(x){ return '<button type="button" data-side="'+x[0]+'" aria-pressed="false">'+x[1]+'</button>'; }).join("")+sums+'</div>'
    +(dated?'<button class="iconbtn" type="button" data-ics="all" title="Aggiungi tutte al calendario" aria-label="Aggiungi tutte al calendario">'+icon("calplus")+'</button>':'')+'</div>'
    +'<section class="card dk-cal"><div class="card-head"><h2>Calendario '+esc(tname(my))+'</h2><span class="meta">'+list.length+' partite</span></div>'
    +'<div class="dk-cal-sc" id="dkCal">'+g.map(function(x){ var p=x.k.split("-");
      return '<div class="cal-mon"><div class="mon">'+(x.k==="x"?'Data da fissare':MON[+p[1]-1]+' '+p[0])+'</div><div class="list">'+x.ms.map(function(m){ return calRow(m,m===nx).replace('<div class="cal-row','<div data-r="'+(+m.round||0)+'" class="cal-row'); }).join("")+'</div></div>'; }).join("")+'</div></section>';
  var right='<div class="dk-rdw"><div class="dk-tbar"><div class="chips" id="roundChips" role="group" aria-label="Giornata">'+rs.map(function(r){ var done=S.matches.some(function(m){return +m.round===r&&played(m);});
      return '<button type="button" class="rchip'+(done?'':' future')+'" data-round="'+r+'" aria-pressed="'+(r===selRound)+'" aria-label="Giornata '+r+'">'+r+'</button>'; }).join("")+'</div></div>'
    +'<div class="rc-vp" id="rcVp"><div class="rc-slot cur" data-r="'+selRound+'">'+roundCardHtml(selRound,true)+'</div></div></div>';
  return h+'<div class="dk-pt"><div class="dk-pt-l">'+left+'</div><div class="dk-pt-r">'+right+'</div></div>';
}; })(vPartite);
var DK_RICH=false, DK_D0=null, DK_TB={}, DK_12=false;
/* riga di una partita nella giornata (solo in Partite sul computer): tre colonne fisse.
   Riga principale: stemma e nome · orario o risultato · nome e stemma, tutto sulla stessa linea.
   Sotto ogni nome: da giocare la posizione in classifica, giocata i marcatori; sotto l'orario il pronostico 1 X 2. */
boardRowSz=(function(orig){ return function(m,sz){ if(!DK_RICH) return orig(m,sz);
  var my=me(), pl=played(m), mid='', sub=['',''];
  if(pl){ var hw=+m.hg>+m.ag, aw=+m.ag>+m.hg;
    mid=m.tav?'<span class="dk-bw"><b>a tavolino</b></span>':'<span class="dk-bs"><span'+(hw?' class="w"':'')+'>'+esc(m.hg)+'</span><i>–</i><span'+(aw?' class="w"':'')+'>'+esc(m.ag)+'</span></span>';
    var sc=function(id,g){ var l=groupScorers((m.scorers||[]).filter(function(x){ return sTeam(x)===id; }));
      if(!l.length) return g>0?'<em>marcatori in attesa</em>':'';
      return l.map(function(o){ return esc(sName(o.s,true))+(o.n>1?'<i>&nbsp;×'+o.n+'</i>':''); }).join(', '); };
    sub=[sc(m.homeId,+m.hg),sc(m.awayId,+m.ag)]; }
  else { var dd=m.date&&m.date!==DK_D0?fmtDate(m.date).replace(/\s+\S+$/,'')+' · ':'', t=m.time?esc(m.time):(m.date?'ora da fissare':'da fissare');
    var mod=prModel(), o=mod&&simOdds(mod,m.homeId,m.awayId); if(o) DK_12=true;
    mid='<span class="dk-bw"><b>'+esc(dd)+t+'</b>'+(o?'<span class="dk-12">'+[['1',o.p1],['X',o.px],['2',o.p2]].map(function(x){
      return '<span'+(o.fav===x[0]?' class="on"':'')+' title="'+(x[0]==='1'?'Vince '+esc(tname(m.homeId)):x[0]==='2'?'Vince '+esc(tname(m.awayId)):'Pareggio')+': '+Math.round(x[1]*100)+'%">'+Math.round(x[1]*100)+'%</span>'; }).join('')+'</span>':'')+'</span>';
    var ps=function(id){ var r=DK_TB[id]; return r&&r.g?r.pos+'° · '+r.pts+' pt':''; };
    sub=[ps(m.homeId),ps(m.awayId)]; }
  var tm=function(id,k){ var s=sub[k], c=crest(id,28), n='<span class="dk-bn"><span class="nm">'+esc(tname(id))+'</span>'+(s?'<span class="dk-bx" title="'+esc(s.replace(/<[^>]+>/g,'').replace(/&nbsp;/g,' '))+'">'+s+'</span>':'')+'</span>';
    return '<span class="dk-bt'+(k?' away':'')+(id===my?' me':'')+'">'+(k?c+n:n+c)+'</span>'; };
  return '<button type="button" class="board dk-bd'+(pl?' pl':' fu')+(involves(m,my)?' is-me':'')+'" data-view="'+m.id+'">'+tm(m.homeId,0)+mid+tm(m.awayId,1)+'</button>'; }; })(boardRowSz);
roundCardHtml=(function(orig){ return function(r,cur){ DK_RICH=true; DK_12=false; DK_TB={}; var cnt={};
  S.matches.forEach(function(m){ if(+m.round===r&&m.date) cnt[m.date]=(cnt[m.date]||0)+1; });
  DK_D0=Object.keys(cnt).sort(function(a,b){ return cnt[b]-cnt[a]; })[0]||null;
  try { currentTable().rows.forEach(function(x){ DK_TB[x.id]=x; }); } catch(e){}
  try { var h=orig(r,cur);
    /* intestazione 1 X 2 una volta sola, sopra la colonna dei pronostici */
    if(DK_12) h=h.replace('<div class="list">','<div class="list"><div class="dk-12h" aria-hidden="true"><span></span><span><i>1</i><i>X</i><i>2</i></span><span></span></div>');
    return h; } finally { DK_RICH=false; } }; })(roundCardHtml);
/* se le partite non ci stanno tutte nell'altezza dello schermo: prima righe più strette, poi senza la seconda riga */
function dkFitRc(root){ Array.prototype.forEach.call((root||document).querySelectorAll('.dk-pt .rc-card .list'),function(l){
  l.classList.remove('dk-t1','dk-t2'); if(l.scrollHeight<=l.clientHeight+1) return;
  l.classList.add('dk-t1'); if(l.scrollHeight<=l.clientHeight+1) return; l.classList.add('dk-t2'); }); }
rcFill=(function(orig){ return function(slot,r,isCur){ orig(slot,r,isCur); if(document.documentElement.classList.contains('dk')) dkFitRc(slot); }; })(rcFill);
document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest('.dk-pt [data-fold="gb"]')) setTimeout(function(){ dkFitRc(); },30); });
/* le righe della tua squadra della giornata mostrata a destra sono evidenziate; la lista parte dalla prossima partita */
function dkCalMark(scroll){ var c=$("dkCal"); if(!c) return; var on=null;
  Array.prototype.forEach.call(c.querySelectorAll(".cal-row"),function(r){ var y=+r.getAttribute("data-r")===selRound; r.classList.toggle("dk-on",y); if(y) on=r; });
  var t=document.querySelector('#roundChips .rchip[aria-pressed="true"]'), s=$("roundChips"); if(t&&s) s.scrollLeft=t.offsetLeft-s.clientWidth/2+t.clientWidth/2;
  if(scroll){ var n=c.querySelector(".cal-row.next")||on; if(n){ var pv=n.previousElementSibling||(n.parentNode.parentNode.previousElementSibling&&n.parentNode.parentNode.previousElementSibling.querySelector(".cal-row:last-child")), tgt=pv||n, mon=c.querySelector(".mon");
      c.scrollTop=Math.max(0,tgt.getBoundingClientRect().top-c.getBoundingClientRect().top+c.scrollTop-(mon?mon.offsetHeight+8:30)); } }
  else if(on){ var rt=on.getBoundingClientRect(), ct=c.getBoundingClientRect(); if(rt.top<ct.top||rt.bottom>ct.bottom) c.scrollTop+=rt.top-ct.top-ct.height/3; } }
function dkFitCal(){ var c=document.querySelector(".dk-cal"), pt=document.querySelector(".dk-pt"), rc=$("roundCard"); if(!c||!pt) return;
  var top=c.getBoundingClientRect().top, avail=Math.max(420,innerHeight-16-top);
  pt.style.setProperty("--dkrc",Math.round(avail)+"px"); c.style.height=Math.round(avail)+"px"; dkFitRc(pt); }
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
  var L=lastPlayedRound(), lm=L?S.matches.filter(function(m){ return +m.round===L&&played(m); }).sort(sortMatches):[], ng=lm.filter(giocata).length||1;
  if(lm.length){ var gl=lm.reduce(function(a,m){ return a+(+m.hg||0)+(+m.ag||0); },0), d0=lm[0].date;
    aside+='<section class="card dk-lg"><div class="card-head"><h2>'+L+'ª giornata</h2><button class="linkbtn" type="button" data-act="dkRound" data-r="'+L+'">Apri</button></div>'
      +'<span class="dk-lg-m">'+(d0?esc(fmtDate(d0))+' · ':'')+gl+' gol, '+(gl/ng).toFixed(1).replace('.',',')+' a partita</span><div class="list">'
      +lm.map(function(m){ var hw=+m.hg>+m.ag, aw=+m.ag>+m.hg, cl=function(id,w){ return (w?' w':(hw||aw)?' lo':'')+(id===my?' mi':''); };
        return '<button type="button" class="dk-lg-r'+(involves(m,my)?' me':'')+'" data-view="'+m.id+'"><span class="dk-lg-t l'+cl(m.homeId,hw)+'"><span class="ellipsis">'+esc(tname(m.homeId))+'</span>'+crest(m.homeId,20)+'</span>'
          +(m.tav?'<b class="dk-lg-s tav">tav.</b>':'<b class="num dk-lg-s"><span'+(hw?' class="w"':'')+'>'+esc(m.hg)+'</span><i>–</i><span'+(aw?' class="w"':'')+'>'+esc(m.ag)+'</span></b>')+'<span class="dk-lg-t'+cl(m.awayId,aw)+'">'+crest(m.awayId,20)+'<span class="ellipsis">'+esc(tname(m.awayId))+'</span></span></button>'; }).join('')+'</div></section>'; }
  return h.slice(0,i)+'<div class="dk-cls"><div class="dk-cls-m">'+h.slice(i)+'</div>'+(aside?'<aside class="dk-cls-a">'+aside+'</aside>':'')+'</div>'+dkRace();
}; })(vClassifica);
/* Classifica sul computer: il riquadro a lato finisce esattamente dove finisce la tabella,
   e i marcatori stanno sulle stesse righe della tabella (stessa altezza, stesse linee).
   Se la giornata non ci sta tutta, si tolgono marcatori dal fondo (ne restano almeno 3). */
function dkFitCls(){ var a=document.querySelector(".dk-cls-a"), m=document.querySelector(".dk-cls-m"); if(!a||!m) return;
  a.style.height=""; a.classList.remove("dk-al"); Array.prototype.forEach.call(a.querySelectorAll(".dk-mk-r.dk-hid"),function(x){ x.classList.remove("dk-hid"); });
  var card=m.querySelector(".card.only-wide")||m.querySelector(".card"); if(!card||!card.offsetHeight) return;
  /* posizioni senza le animazioni in corso (le righe che scivolano al cambio di ordinamento) */
  var top=function(el){ var y=0; while(el){ y+=el.offsetTop; el=el.offsetParent; } return y; };
  var at=top(a), rows=card.querySelectorAll("tbody tr");
  if(rows.length<2) rows=card.querySelectorAll(".list>.crow");
  if(rows.length>1&&a.querySelector(".dk-mk")){ var tops=Array.prototype.slice.call(rows,0,10).map(top), t1=tops[0], pitch=1e9;
    for(var k=1;k<tops.length;k++) pitch=Math.min(pitch,tops[k]-tops[k-1]);
    if(pitch>30&&pitch<90){ a.style.setProperty("--dkhd",(t1-at)+"px"); a.style.setProperty("--dkrh",pitch+"px"); a.classList.add("dk-al"); } }
  var h=top(card)+card.offsetHeight-at; if(h<320) return; a.style.height=h+"px";
  var l=a.querySelector(".dk-lg .list"), mk=a.querySelectorAll(".dk-mk-r"), n=mk.length;
  while(l&&l.scrollHeight>l.clientHeight+1&&n>3){ mk[--n].classList.add("dk-hid"); } }
addEventListener("resize",function(){ clearTimeout(dkFitCls._t); dkFitCls._t=setTimeout(dkFitCls,150); });
/* Punti / Attacco / Difesa / Proiezione cambiano solo la tabella (senza ridisegnare la pagina): si riallinea anche lì */
clsUpdate=(function(orig){ return function(fn){ orig(fn); dkFitCls(); }; })(clsUpdate);
document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest(".dk-cls-m [data-exp]")){ setTimeout(dkFitCls,60); setTimeout(dkFitCls,480); } });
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
    var ms=S.matches.filter(function(m){return involves(m,my)&&involves(m,tid);}).sort(sortMatches);
    if(ms.length) L+='<section class="card flush"><div class="card-head" style="padding:10px 6px 4px"><h2>Contro '+esc(tname(my))+'</h2><span class="meta">andata e ritorno</span></div><div class="list">'+ms.map(boardRow).join("")+'</div></section>'; }
  var hs=history().by[tid]||[], sm='';
  if(hs.length>1){ var best=hs.reduce(function(a,x){ return x.pos<a.pos?x:a; },hs[0]), worst=hs.reduce(function(a,x){ return x.pos>=a.pos?x:a; },hs[0]), cur=hs[hs.length-1], st5=hs.length>5?hs[hs.length-6]:hs[0], d=st5.pos-cur.pos;
    var c=function(v,l,sub,cl){ return '<div'+(cl?' class="'+cl+'"':'')+'><span>'+l+'</span><b class="num">'+v+'</b><small>'+sub+'</small></div>'; };
    sm='<div class="dk-ands">'+c(best.pos+'°','Migliore','alla '+best.r+'ª giornata','up')+c(worst.pos+'°','Peggiore','alla '+worst.r+'ª giornata','dn')
      +c(d>0?'▲'+d:d<0?'▼'+(-d):'=','Ultime 5 giornate',d>0?(d===1?'una posizione su':d+' posizioni su'):d<0?(d===-1?'una posizione giù':(-d)+' posizioni giù'):'da '+st5.pos+'° a '+cur.pos+'°',d>0?'up':d<0?'dn':'')+'</div>'; }
  L+=teamCalCard(tid)+'<section class="card dk-andc"><div class="card-head"><h2>Andamento</h2><span class="meta">posizione dopo ogni giornata</span></div>'+sm+posChart(tid)+'</section>';
  R+=prjTeamCard(tid)+streakCard(tid)+leadersCard(tid)+campoCard(tid);
  return dkSeason(tid)+'<div class="dk-pan"><div class="dk-pan-l">'+L+'</div><div class="dk-pan-r">'+R+'</div></div>'; };
teamMatches=(function(orig){ return function(tid){ return '<div class="dk-g2">'+orig(tid)+'</div>'; }; })(teamMatches);
teamNumbers=(function(orig){ return function(tid){ return '<div class="dk-g2 dk-num">'+orig(tid)+'</div>'; }; })(teamNumbers);

/* sul computer le tendine delle statistiche partono aperte (c'è spazio); quello che si chiude resta chiuso */
foldOpen=(function(orig){ return function(k){ var v=null; try { v=localStorage.getItem("baggese-fold-"+k); } catch(e){} return v===null&&k!=="gb"&&k!=="car"?true:orig(k); }; })(foldOpen);

/* ---------- dopo ogni disegno della pagina ---------- */
render=(function(orig){ return function(){ var r=orig.apply(this,arguments);
  if(tab==="partite"&&$("dkCal")){ sideApply(); dkFitCal(); dkCalMark(true); }
  dkNav(); dkHead(); dkFitCls(); dkTitle();
  return r; }; })(render);
/* titolo della finestra: sezione e squadra, come nei programmi */
function dkTitle(){ var L={home:"Home",partite:"Partite",classifica:"Classifica",rosa:"Squadre",gestione:"Impostazioni"}; try { document.title=(L[tab]||"Baggese")+" · "+tname(me()); } catch(e){} }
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
      +k('Giornata prima e dopo (in Partite)','<kbd>←</kbd> <kbd>→</kbd>')+k('Partita o giocatore prima e dopo (pannello aperto)','<kbd>↑</kbd> <kbd>↓</kbd>')+k('Chiudi il pannello o la ricerca','<kbd>Esc</kbd>')+k('Questo elenco','<kbd>?</kbd>')+'</div>';
    document.body.appendChild(o); o.addEventListener("mousedown",function(e){ if(e.target===o) o.hidden=true; }); }
  o.hidden=!o.hidden; }
document.addEventListener("keydown",function(e){ var o=$("dkKeys"); if(o&&!o.hidden&&e.key==="Escape"){ o.hidden=true; return; }
  var el=e.target; if(el&&(el.tagName==="INPUT"||el.tagName==="TEXTAREA"||el.isContentEditable)) return;
  if(e.key==="?"&&!(($("dlg")||{}).open)){ e.preventDefault(); dkKeys(); } });
document.addEventListener("click",function(e){ if(e.target.closest&&e.target.closest(".dk-keys")){ dkKeys(); } });

/* ---------- barra laterale: ricerca in alto, le sottosezioni sotto la sezione aperta, in fondo aggiornamento e scorciatoie ---------- */
function dkNav(){ var nav=document.querySelector("nav.tabs"), t=$("tabs"); if(!nav||!t||mode==="loading") return;
  if(!nav.querySelector(".dk-find")){ var f=document.createElement("button"); f.type="button"; f.className="dk-find"; f.setAttribute("data-dkfind","1");
    f.innerHTML=icon("find")+'<span>Cerca</span><kbd>'+(/Mac/.test(navigator.platform)?'⌘':'Ctrl')+' K</kbd>'; nav.insertBefore(f,t); }
  var sub=null, cur=tab;
  if(cur==="classifica"&&S.players.some(function(p){ return p.teamId&&p.teamId!==me(); })) sub=[["cls","squadre","Squadre",clsView],["cls","marcatori","Marcatori",clsView],["cls","stats","Statistiche",clsView]];
  if(cur==="rosa") sub=[["rtab","pan","Panoramica",rosaTab],["rtab","par","Partite",rosaTab],["rtab","ros","Rosa",rosaTab],["rtab","num","Numeri",rosaTab]];
  var a=t.querySelector('[aria-current="page"]');
  if(sub&&a){ var d=document.createElement("div"); d.className="dk-sub"; d.innerHTML=sub.map(function(x){ return '<button type="button" data-'+x[0]+'="'+x[1]+'" aria-pressed="'+(x[3]===x[1])+'">'+x[2]+'</button>'; }).join(""); a.parentNode.insertBefore(d,a.nextSibling); }
  /* prossima partita, sempre visibile in barra laterale */
  var nxb=nav.querySelector(".dk-nx"); if(!nxb){ nxb=document.createElement("div"); nxb.className="dk-nx"; nav.appendChild(nxb); }
  var nxm=S.matches.filter(function(m){ return involves(m,me())&&!played(m); }).sort(sortMatches)[0];
  nxb.innerHTML=nxm?'<span class="dk-nx-h">Prossima partita · '+nxm.round+'ª</span><button type="button" class="dk-nx-b" data-view="'+nxm.id+'">'+crest(nxm.homeId,30)+'<span class="dk-nx-m"><b class="num">'+esc(nxm.time||'–')+'</b><small>'+esc(nxm.date?fmtDate(nxm.date):'da fissare')+'</small></span>'+crest(nxm.awayId,30)+'</button><span class="dk-nx-cd" data-cd="'+esc((nxm.date||'')+' '+(nxm.time||''))+'"></span>':'';
  nxb.hidden=!nxm||tab==="home";
  /* le tue squadre: si passa da una all'altra con un clic, come le cartelle di un programma */
  var fl=nav.querySelector(".dk-fol"); if(!fl){ fl=document.createElement("div"); fl.className="dk-fol"; nav.appendChild(fl); }
  var my=me(), ids=FOL.filter(function(id){ return IDX[id]; }); if(ids.indexOf(my)<0&&IDX[my]) ids.unshift(my);
  fl.innerHTML='<div class="dk-fol-h"><span>Le tue squadre</span><button type="button" data-act="addFollow" aria-label="Segui un\'altra squadra" title="Segui un\'altra squadra">'+icon("plus")+'</button></div>'
    +(ids.length<2?'':ids.map(function(id){ var g=gir(IDX[id].g); return '<button type="button" class="dk-fol-r'+(id===my?' on':'')+'" data-myteam="'+id+'"'+(id===my?' aria-current="true"':'')+'>'+crest(id,22)+'<span><b>'+esc(tname(id))+'</b><small>'+esc(g.cat+' · '+g.name)+'</small></span></button>'; }).join(""));
  var ft=nav.querySelector(".dk-foot"); if(!ft){ ft=document.createElement("div"); ft.className="dk-foot"; nav.appendChild(ft); }
  if(fl.nextSibling!==ft) nav.insertBefore(fl,ft); if(nxb.nextSibling!==fl) nav.insertBefore(nxb,fl); dkCountdown();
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
  var dlg=$("dlg"); if(dlg&&dlg.open&&!dlg.classList.contains("dk-insp")) return;
  var pal=$("dkPal"); if(pal&&!pal.hidden) return;
  if(e.key==="/"){ e.preventDefault(); dkFindOpen(); return; }
  if(/^[1-5]$/.test(e.key)){ var bt=document.querySelectorAll("nav.tabs [data-tab]")[+e.key-1]; if(bt){ e.preventDefault(); bt.click(); } return; }
  if((e.key==="ArrowLeft"||e.key==="ArrowRight")&&tab==="partite"&&$("rcVp")){ e.preventDefault(); stepRound(e.key==="ArrowLeft"?-1:1); setTimeout(function(){ dkCalMark(false); },650); }
});

/* sul telefono la versione desktop rimanda all'app normale */
if(window.innerWidth<900 && !/[?&]d\b/.test(location.search) && !navigator.webdriver) location.replace("./"+location.hash);

/* ===== Programma pulito: partita, giocatore e Top 11 nel pannello a destra (la pagina resta usabile) ===== */
var DK_INSP=false;
openMatchView=(function(o){ return function(){ DK_INSP=true; try { return o.apply(this,arguments); } finally { DK_INSP=false; } }; })(openMatchView);
openPlayerView=(function(o){ return function(){ DK_INSP=true; try { return o.apply(this,arguments); } finally { DK_INSP=false; } }; })(openPlayerView);
openTop11=(function(o){ return function(){ DK_INSP=true; try { return o.apply(this,arguments); } finally { DK_INSP=false; } }; })(openTop11);
openSim=(function(o){ return function(){ DK_INSP=true; try { return o.apply(this,arguments); } finally { DK_INSP=false; } }; })(openSim);
showDlg=(function(orig){ return function(){ var d=$("dlg"), insp=DK_INSP;
  if(d.open&&d.classList.contains("dk-insp")!==insp){ clearTimeout(closeDlg._t); d.classList.remove("closing"); d.close(); }
  d.classList.toggle("dk-insp",insp); document.documentElement.classList.toggle("dk-io",insp);
  if(insp&&!d.open){ clearTimeout(closeDlg._t); d.classList.remove("closing"); d.style.transform=""; d.show(); d.scrollTop=0;
    setTimeout(function(){ if(typeof segInd==="function") segInd(d); },0); return; }
  return orig(); }; })(showDlg);
$("dlg").addEventListener("close",function(){ document.documentElement.classList.remove("dk-io"); Array.prototype.forEach.call(document.querySelectorAll(".dk-sel"),function(x){ x.classList.remove("dk-sel"); }); });
/* la riga toccata resta evidenziata finché il pannello è aperto */
document.addEventListener("click",function(e){ var r=e.target.closest&&e.target.closest("#app [data-view],#app [data-player]"); if(!r) return;
  Array.prototype.forEach.call(document.querySelectorAll(".dk-sel"),function(x){ x.classList.remove("dk-sel"); }); r.classList.add("dk-sel"); },true);
document.addEventListener("keydown",function(e){ var d=$("dlg"); if(e.key==="Escape"&&d&&d.open&&d.classList.contains("dk-insp")){ e.preventDefault(); closeDlg(); } });

/* pannello aperto: ↑ e ↓ passano alla partita (o al giocatore) prima e dopo nella lista, come nella posta */
document.addEventListener("keydown",function(e){ if(e.key!=="ArrowUp"&&e.key!=="ArrowDown") return; var d=$("dlg"); if(!d||!d.open||!d.classList.contains("dk-insp")) return;
  var el=e.target; if(el&&(el.tagName==="INPUT"||el.tagName==="TEXTAREA"||el.tagName==="SELECT")) return;
  var cur=document.querySelector("#app .dk-sel"); if(!cur) return; var k=cur.hasAttribute("data-view")?"data-view":"data-player";
  var all=Array.prototype.filter.call(document.querySelectorAll("#app ["+k+"]"),function(x){ return x.offsetParent!==null; }), seen={}, list=[];
  all.forEach(function(x){ var v=x.getAttribute(k); if(!seen[v]||x===cur){ seen[v]=1; list.push(x); } });
  var i=list.indexOf(cur); if(i<0) return; var nx=list[i+(e.key==="ArrowDown"?1:-1)]; if(!nx) return;
  e.preventDefault(); nx.click(); try { nx.scrollIntoView({block:"nearest",behavior:"smooth"}); } catch(err){ nx.scrollIntoView(false); } });

/* conto alla rovescia vero: nel riquadro della prossima partita e in barra laterale, si aggiorna da solo */
function dkCdText(dt){ if(!dt) return ''; var p=dt.trim().split(' '), d=(p[0]||'').split('-'); if(d.length!==3) return ''; var t=(p[1]||'15:00').split(':');
  var at=new Date(+d[0],+d[1]-1,+d[2],+t[0]||15,+t[1]||0), ms=at-new Date(), min=Math.round(ms/60000);
  if(min<=-120) return ''; if(min<=0) return 'in corso'; if(min<60) return 'tra '+min+' min';
  var h=Math.floor(min/60), g=Math.floor(h/24); if(g<1) return 'tra '+h+' h '+(min%60)+' min'; return 'tra '+g+(g===1?' giorno':' giorni')+(h%24?' '+(h%24)+' h':''); }
function dkCountdown(){ var nx=DK_NEXT, ch=document.querySelector(".dk-home .hero .hm-when");
  if(ch&&nx&&nx.date){ var tx=dkCdText(nx.date+' '+(nx.time||'')); if(tx){ ch.textContent=tx; ch.classList.add("dk-cd"); } }
  Array.prototype.forEach.call(document.querySelectorAll(".dk-nx-cd"),function(x){ x.textContent=dkCdText(x.getAttribute("data-cd")); }); }
setInterval(dkCountdown,30000);
render=(function(orig){ return function(){ var r=orig.apply(this,arguments); dkCountdown(); return r; }; })(render);

/* Classifica: la corsa del girone, posizione di ogni squadra dopo ogni giornata (passando il mouse su un nome si accende la sua linea) */
function dkRace(){ var H=history(), by=H.by, L=0, ids=Object.keys(by); ids.forEach(function(id){ L=Math.max(L,by[id].length); }); if(L<3||ids.length<4) return '';
  var n=ids.length, my=me(), W=1000, Hh=Math.max(300,n*26), pl=44, pr=190, pt=14, pb=30, x=function(i){ return pl+i*(W-pl-pr)/(L-1); }, y=function(p){ return pt+(p-1)*(Hh-pt-pb)/(n-1); };
  var tb=currentTable(), cur={}; tb.rows.forEach(function(r){ cur[r.id]=r; });
  var order=ids.slice().sort(function(a,b){ return (cur[a]?cur[a].pos:99)-(cur[b]?cur[b].pos:99); });
  var col=function(id){ return id===my?'var(--brand)':'color-mix(in srgb,var(--fg) 30%,transparent)'; };
  var g='';
  for(var r=0;r<L;r++) g+='<line x1="'+x(r)+'" x2="'+x(r)+'" y1="'+pt+'" y2="'+(Hh-pb)+'" class="dk-rc-gl"/><text x="'+x(r)+'" y="'+(Hh-8)+'" class="dk-rc-ax">'+(r+1)+'ª</text>';
  for(var p=1;p<=n;p++) g+='<text x="'+(pl-12)+'" y="'+(y(p)+4)+'" class="dk-rc-ax" text-anchor="end">'+p+'°</text>';
  var lines=order.slice().reverse().map(function(id){ var hs=by[id], pts=hs.map(function(o,i){ return x(i).toFixed(1)+','+y(o.pos).toFixed(1); }).join(' '), last=hs[hs.length-1];
    return '<g class="dk-rc-t'+(id===my?' me':'')+'" data-rc="'+id+'"><polyline points="'+pts+'" style="stroke:'+col(id)+'"/>'+hs.map(function(o,i){ return '<circle cx="'+x(i).toFixed(1)+'" cy="'+y(o.pos).toFixed(1)+'" r="'+(i===hs.length-1?4.5:2.6)+'" style="fill:'+col(id)+'"><title>'+esc(tname(id))+' · '+o.r+'ª giornata: '+o.pos+'° con '+o.pts+' punti</title></circle>'; }).join('')
      +'<text x="'+(x(hs.length-1)+12)+'" y="'+(y(last.pos)+4)+'" class="dk-rc-n">'+last.pos+'. '+esc(tname(id))+'</text></g>'; }).join('');
  return '<section class="card dk-race"><div class="card-head"><h2>La corsa del girone</h2><span class="meta">posizione di ogni squadra dopo ogni giornata · passa sopra un nome per seguirla</span></div>'
    +'<svg class="dk-rc" viewBox="0 0 '+W+' '+Hh+'" role="img" aria-label="Posizione in classifica di ogni squadra giornata per giornata">'+g+lines+'</svg></section>'; }
document.addEventListener("mouseover",function(e){ var t=e.target.closest&&e.target.closest(".dk-rc-t"); var sv=e.target.closest&&e.target.closest(".dk-rc"); if(!sv) return;
  Array.prototype.forEach.call(sv.querySelectorAll(".dk-rc-t.hov"),function(x){ if(x!==t) x.classList.remove("hov"); }); sv.classList.toggle("hov",!!t); if(t){ t.classList.add("hov"); t.parentNode.appendChild(t); } });
document.addEventListener("mouseleave",function(e){ if(e.target&&e.target.classList&&e.target.classList.contains("dk-rc")){ e.target.classList.remove("hov"); Array.prototype.forEach.call(e.target.querySelectorAll(".hov"),function(x){ x.classList.remove("hov"); }); var me_=e.target.querySelector(".dk-rc-t.me"); if(me_) me_.parentNode.appendChild(me_); } },true);
document.addEventListener("click",function(e){ var t=e.target.closest&&e.target.closest(".dk-rc-t"); if(!t) return; var id=t.getAttribute("data-rc"), b=document.createElement("button"); b.setAttribute("data-team",id); b.style.display="none"; document.body.appendChild(b); b.click(); b.remove(); });
