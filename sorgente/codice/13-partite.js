/* ---------- partite ---------- */
function vPartite(){
  var my=me();
  var h=header("Partite",1);
  h+='<div class="seg" role="group" aria-label="Vista partite"><button type="button" data-pv="mine" aria-pressed="'+(partView==="mine")+'">'+esc(tname(my))+'</button><button type="button" data-pv="round" aria-pressed="'+(partView==="round")+'">Per giornata</button></div>';
  if(!S.matches.length) return h+'<div class="empty"><span class="muted">Nessuna partita ancora. Incolla risultati o calendario in Impostazioni, oppure aggiungi una partita.</span><button class="btn" type="button" data-go="import">'+icon("paste")+'Incolla i dati</button></div>';
  if (partView==="round"){
    var rs=rounds(), nr=nextRound(); if(selRound===null||rs.indexOf(selRound)<0) selRound=nr;
    h+='<div class="chips" id="roundChips" role="group" aria-label="Giornata">'+rs.map(function(r){ var done=S.matches.some(function(m){return +m.round===r&&played(m);});
      return '<button type="button" class="rchip'+(done?'':' future')+'" data-round="'+r+'" aria-pressed="'+(r===selRound)+'" aria-label="Giornata '+r+'">'+r+'</button>'; }).join("")+'</div>';
    slideDir=0;
    h+='<div class="rc-vp" id="rcVp"><div class="rc-slot cur" data-r="'+selRound+'">'+roundCardHtml(selRound,true)+'</div></div><span class="tiny muted" style="text-align:center">Scorri a destra o a sinistra per cambiare giornata</span>';
    return h;
  }
  var list=S.matches.filter(function(m){return involves(m,my);}).sort(sortMatches);
  /* filtro casa / trasferta: tre parole; il riassunto compare solo quando se ne sceglie una.
     Le righe ci sono tutte: la scelta le nasconde sul posto (sideApply), senza ridisegnare la pagina né spostarla */
  if(list.length){
    var sums=["home","away"].map(function(sd){ var o={v:0,n:0,p:0,left:0}; list.forEach(function(m){ if((m.homeId===my)!==(sd==="home")) return; if(!played(m)){ o.left++; return; } var r=resultFor(m,my); if(r==="V") o.v++; else if(r==="P") o.p++; else o.n++; });
      return '<span class="sd-sum" data-s="'+sd+'" hidden><span class="sd-rec"><b>'+(o.v*3+o.n)+' pt</b><i>·</i><span class="r-v">'+o.v+'V</span> <span class="r-n">'+o.n+'N</span> <span class="r-p">'+o.p+'P</span></span>'+(o.left?'<span class="sd-left">'+o.left+' da giocare</span>':'')+'</span>'; }).join("");
    h+='<div class="sdf" role="group" aria-label="Casa o trasferta">'+[["all","Tutte"],["home","Casa"],["away","Trasferta"]].map(function(x){ return '<button type="button" data-side="'+x[0]+'" aria-pressed="false">'+x[1]+'</button>'; }).join("")+sums+'</div>';
  }
  var fut=list.filter(function(m){return !played(m);}), past=list.filter(played), nx=fut[0];
  function byMonth(arr){ var g=[], cur=null; arr.forEach(function(m){ var k=(m.date||"").slice(0,7)||"x"; if(!cur||cur.k!==k){ cur={k:k,ms:[]}; g.push(cur); } cur.ms.push(m); }); return g; }
  function monLabel(k){ if(k==="x") return "Data da fissare"; var p=k.split("-"); return ["Gennaio","Febbraio","Marzo","Aprile","Maggio","Giugno","Luglio","Agosto","Settembre","Ottobre","Novembre","Dicembre"][+p[1]-1]+" "+p[0]; }
  if(past.length){
    h+='<div class="cal-part"><h2 style="margin-bottom:-4px">Già giocate</h2>';
    byMonth(past).forEach(function(g){ h+='<div class="cal-mon"><div class="mon">'+monLabel(g.k)+'</div><section class="card flush"><div class="list">'+g.ms.map(function(m){ return calRow(m,false); }).join("")+'</div></section></div>'; });
    h+='</div>';
  }
  if(fut.length){
    var dated=fut.filter(function(m){return m.date;}).length;
    h+='<div class="cal-part"><div class="row between" id="calNext" style="margin-bottom:-4px'+(past.length?';margin-top:10px':'')+'"><h2>Prossime partite</h2>'+(dated?'<button class="linkbtn" type="button" data-ics="all">'+icon("calplus")+'Aggiungi tutte al calendario</button>':'')+'</div>';
    byMonth(fut).forEach(function(g){ h+='<div class="cal-mon"><div class="mon">'+monLabel(g.k)+'</div><section class="card flush"><div class="list">'+g.ms.map(function(m){ return calRow(m,m===nx); }).join("")+'</div></section></div>'; });
    h+='</div>';
  }
  return h;
}
function sideApply(){
  var app=$("app"), sv=calSide, q=function(sel){ return Array.prototype.slice.call(app.querySelectorAll(sel)); }, both=function(sel){ return Array.prototype.slice.call(document.querySelectorAll("#app "+sel+",#segfloat "+sel)); };
  if(!app.querySelector(".sdf")) return;
  both(".sdf [data-side]").forEach(function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-side")===sv)); });
  both(".sdf .sd-sum").forEach(function(x){ x.hidden = x.getAttribute("data-s")!==sv; });
  q(".cal-row[data-h]").forEach(function(r){ r.hidden = sv!=="all" && (r.getAttribute("data-h")==="1")!==(sv==="home"); });
  q(".cal-mon,.cal-part").forEach(function(g){ g.hidden = !g.querySelector(".cal-row[data-h]:not([hidden])"); });
  q(".list").forEach(function(l){ var first=true; Array.prototype.forEach.call(l.children,function(r){ if(!r.classList.contains("cal-row")) return; r.classList.toggle("fv", first && !r.hidden); if(!r.hidden) first=false; }); });
}
/* andamento in quattro numeri: oggi, migliore, peggiore, ultime 5 giornate */
function andStrip(tid){ var hs=history().by[tid]||[]; if(hs.length<2) return '';
  var best=hs.reduce(function(a,x){ return x.pos<a.pos?x:a; },hs[0]), worst=hs.reduce(function(a,x){ return x.pos>=a.pos?x:a; },hs[0]), cur=hs[hs.length-1], st5=hs.length>5?hs[hs.length-6]:hs[0], d=st5.pos-cur.pos;
  var c=function(v,l,sub,cl){ return '<div'+(cl?' class="'+cl+'"':'')+'><span>'+l+'</span><b class="num">'+v+'</b><small>'+sub+'</small></div>'; };
  return '<div class="and-s">'+c(cur.pos+'°','Oggi',cur.pts+' punti')+c(best.pos+'°','Migliore','alla '+best.r+'ª','up')+c(worst.pos+'°','Peggiore','alla '+worst.r+'ª','dn')
    +c(d>0?'▲'+d:d<0?'▼'+(-d):'=',(hs.length>5?'Ultime 5':'Dall’inizio'),'da '+st5.pos+'° a '+cur.pos+'°',d>0?'up':d<0?'dn':'')+'</div>'; }
function calRow(m,isNext){
  var my=me(), home=m.homeId===my, opp=home?m.awayId:m.homeId, r=resultFor(m,my), dt=null;
  if(m.date){ var p=m.date.split("-"); dt=new Date(+p[0],+p[1]-1,+p[2]); }
  var wl=whenLabel(m.date), meta=[(m.round?m.round+'ª giornata':''),(home?'in casa':'in trasferta'),(m.time?esc(m.time):''),(isNext&&wl?wl.toLowerCase():'')].filter(Boolean).join(' · ');
  return '<div class="cal-row'+(isNext?' next':'')+'" data-h="'+(home?1:0)+'"><button type="button" class="cal-main" data-view="'+m.id+'"><span class="dtile">'+(dt?'<b>'+dt.getDate()+'</b><span>'+["dom","lun","mar","mer","gio","ven","sab"][dt.getDay()]+'</span>':'<b>–</b>')
      +'</span><span class="col" style="min-width:0;gap:2px"><span class="t">'+crest(opp,28)+'<b class="ellipsis">'+esc(tname(opp))+'</b></span><span class="meta">'+meta
      +'</span></span>'+(played(m)?'<span class="fx-score"><span class="num">'+esc(m.hg)+'–'+esc(m.ag)+'</span><span class="res-dot r-'+r+'">'+r+'</span></span>':'')+'</button>'
      +(!played(m)&&m.date?'<button type="button" class="ical" data-ics="'+m.id+'" aria-label="Aggiungi al calendario">'+icon("calplus")+'</button>':'')+'</div>';
}
function icsEsc(t){ return String(t).replace(/\\/g,"\\\\").replace(/;/g,"\;").replace(/,/g,"\\,").replace(/\n/g,"\\n"); }
function pad2(n){ return (n<10?"0":"")+n; }
function icsText(ms){
  var now=new Date(), st=now.getUTCFullYear()+pad2(now.getUTCMonth()+1)+pad2(now.getUTCDate())+"T"+pad2(now.getUTCHours())+pad2(now.getUTCMinutes())+"00Z";
  var L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Baggese app//IT","CALSCALE:GREGORIAN","METHOD:PUBLISH","X-WR-CALNAME:"+icsEsc(tname(me()))];
  ms.forEach(function(m){
    var p=m.date.split("-"), d=new Date(+p[0],+p[1]-1,+p[2]);
    function ymd(x){ return x.getFullYear()+pad2(x.getMonth()+1)+pad2(x.getDate()); }
    L.push("BEGIN:VEVENT","UID:"+m.id+"-"+String(S.settings.season).replace(/\W/g,"")+"@baggese-app","DTSTAMP:"+st,"SUMMARY:"+icsEsc(tname(m.homeId)+" – "+tname(m.awayId)),"DESCRIPTION:"+icsEsc((m.round?m.round+"ª giornata · ":"")+S.settings.girone));
    var tm=(m.time||"").match(/^(\d{1,2})[:.](\d{2})$/);
    if(tm){ var s1=new Date(d); s1.setHours(+tm[1],+tm[2]); var e1=new Date(s1.getTime()+105*60000); L.push("DTSTART;TZID=Europe/Rome:"+ymd(s1)+"T"+pad2(s1.getHours())+pad2(s1.getMinutes())+"00","DTEND;TZID=Europe/Rome:"+ymd(e1)+"T"+pad2(e1.getHours())+pad2(e1.getMinutes())+"00"); }
    else { var n1=new Date(d); n1.setDate(n1.getDate()+1); L.push("DTSTART;VALUE=DATE:"+ymd(d),"DTEND;VALUE=DATE:"+ymd(n1)); }
    L.push("END:VEVENT");
  });
  L.push("END:VCALENDAR"); return L.join("\r\n");
}
function addToCalendar(which){
  var my=me(), ms=which==="all" ? S.matches.filter(function(m){return involves(m,my)&&!played(m)&&m.date;}).sort(sortMatches) : S.matches.filter(function(m){return m.id===which;});
  if(!ms.length) return;
  if(which==="all" && mode==="local" && G==="O" && me()===S.settings.myTeamId && /^https?:$/.test(location.protocol)){
    // sul sito: iscrizione al calendario pubblicato, che si aggiorna da solo
    location.href="webcal://"+location.host+location.pathname.replace(/[^\/]*$/,"")+"baggese.ics"; return;
  }
  var name=which==="all"?"baggese-partite.ics":("baggese-"+ms[0].round+"-giornata.ics");
  var url=URL.createObjectURL(new Blob([icsText(ms)],{type:"text/calendar;charset=utf-8"}));
  var a=document.createElement("a"); a.href=url; a.download=name; document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(url); a.remove(); },2000);
  toast(which==="all"?"Calendario delle partite scaricato":"Partita aggiunta: aprila per salvarla nel calendario");
}
/* NB: boardRow si usa anche come ms.map(boardRow), che passa l'indice come secondo argomento: la misura dello stemma va in una funzione a parte */
function boardRow(m){ return boardRowSz(m,30); }
function boardRowSz(m,sz){ var my=me(), pl=played(m), lh=pl&&+m.hg<+m.ag, la=pl&&+m.ag<+m.hg;
  /* "lo" (chi ha perso) e i due gol separati servono alla versione nuova, che li mette uno sotto l'altro */
  return '<button type="button" class="board'+(involves(m,my)?' is-me':'')+'" data-view="'+m.id+'"><span class="b-team'+(m.homeId===my?' me':'')+(lh?' lo':'')+'"><span class="nm">'+esc(tname(m.homeId))
      +'</span>'+crest(m.homeId,sz)+'</span><span class="b-score">'+(pl?'<span class="b-g'+(lh?' lo':'')+'">'+esc(m.hg)+'</span><i>–</i><span class="b-g'+(la?' lo':'')+'">'+esc(m.ag)+'</span>':'<small>'+esc(boardWhen(m))+'</small>')+'</span><span class="b-team away'
      +(m.awayId===my?' me':'')+(la?' lo':'')+'">'+crest(m.awayId,sz)+'<span class="nm">'+esc(tname(m.awayId))+'</span></span></button>';
}

