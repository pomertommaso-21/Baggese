/* ---------- home ---------- */
/* Home: "Da scoprire", le sezioni che stanno più in profondità */
function hmDiscover(){
  var L=lastPlayedRound(); if(!L) return '';
  var row=function(attr,ic,t,sub){ return '<button type="button" class="srow" '+attr+'><span class="ds-ic">'+icon(ic)+'</span><span class="col grow" style="gap:2px"><b>'+t+'</b><span class="meta">'+sub+'</span></span>'+icon("right")+'</button>'; };
  var sr=simRound();
  return '<section class="card sg ds"><div class="card-head ds-h"><h2>Da scoprire</h2></div>'
    +(sr&&prModel()?row('data-sim="1"','sim','Simula la '+sr+'ª giornata','Pronostico e classifica, anche fino a 3 giornate'):'')
    +row('data-top11="'+L+'"','trophy','Top 11 della '+L+'ª giornata','Il migliore di ogni ruolo')
    +row('data-tab="classifica" data-cv="stats"','chart','Statistiche del girone','Sorprese, fattore campo, gol')
    +row('data-tab="classifica" data-cv="squadre" data-cs="prj"','flash','Classifica a fine stagione','Dove arriva ogni squadra')+'</section>';
}
function vHome(){
  var my=me(), myName=tname(my), myRow=tableRow(my);
  var gir=String(S.settings.girone||'').replace(/\s*Categoria\s*/i,' ').replace(/\s+/g,' ').trim();
  var h='<header class="top hm-top"><button type="button" class="crestbtn" data-act="pickTeam" aria-label="Cambia squadra preferita">'+crest(my,44)+'</button><div class="col grow hm-tt"><h1>'+esc(myName)+'</h1><span class="hm-gir">'+esc(gir)+'</span></div>'+(myRow&&myRow.g?'<div class="pos-chip"><b>'+myRow.pos+'°</b><span>'+myRow.pts+' pt</span></div>':'')+'</header>';
  if (S.teams.length<2 && !S.matches.length){
    return h+'<div class="empty"><h2>Prepara il girone</h2><ol class="steps small"><li>Apri la classifica del girone su Tuttocampo o il comunicato del giovedì.</li><li>Seleziona tutto e copia.</li><li>Incolla in Gestione: squadre, risultati e classifica si creano da soli.</li></ol><button class="btn primary" type="button" data-go="import">'+icon("paste")+'Incolla i dati</button></div>';
  }
  var mine=S.matches.filter(function(m){return involves(m,my);}).sort(sortMatches);
  var next=mine.filter(function(m){return !played(m);})[0], last=mine.filter(played).slice(-1)[0];
  h+='<div class="home-grid">';
  if (next) h+=hmNext(next);
  var b2='';
  if (last){
    var r=resultFor(last,my);
    var lside=function(id,cls){ return '<span class="hl-t '+cls+(id===my?' me':'')+'">'+(cls==='l'?'<span class="ellipsis">'+esc(tname(id))+'</span>'+crest(id,22):crest(id,22)+'<span class="ellipsis">'+esc(tname(id))+'</span>')+'</span>'; };
    b2+='<div class="card-head"><h2>Ultimo risultato</h2><span class="meta"><b class="hl-r r-'+r+'">'+resLabel(r)+'</b> · '+(last.round?last.round+'ª · ':'')+esc(fmtDate(last.date))+'</span></div>'
      +'<button type="button" class="hl" data-view="'+last.id+'">'+lside(last.homeId,'l')+'<b class="hl-s num">'+esc(last.hg)+'–'+esc(last.ag)+'</b>'+lside(last.awayId,'r')+'</button>';
    var cg=function(x){ return x.split('<br>').join(', ').replace(/ [A-ZÀ-Ý]\.(?=,| ×|<|$)/g,''); };
    var sh=cg(tsc(last,last.homeId)), sa=cg(tsc(last,last.awayId));
    if(sh||sa) b2+='<div class="hl-sc"><span class="l">'+sh+'</span><span class="r">'+sa+'</span></div>';
  }
  if(b2) h+='<section class="card">'+b2+'</section>';
  h+=hmSeason(my);
  var b3='', tb=currentTable();
  if (tb.rows.length>1){
    var idx=0; tb.rows.forEach(function(x,i){ if(x.id===my) idx=i; });
    var from=Math.max(0,Math.min(idx-2,tb.rows.length-5)), GP=getGoal().pos;
    var lo=Math.min(idx,GP-1), hi=Math.max(idx,GP);
    if(GP<tb.rows.length && hi-lo<=4){ from=lo-Math.floor((4-(hi-lo))/2); from=Math.max(0,Math.min(from,tb.rows.length-5)); if(from>lo) from=lo; }
    b3+='<div class="card-head"><h2>Classifica</h2><button class="linkbtn" type="button" data-tab="classifica">Completa</button></div>'+goalChips(tb)+'<div class="list" style="--gc:'
        +getGoal().col+'">'+tb.rows.slice(from,from+5).map(function(x){ return (x.pos===GP+1&&from<=GP-1?'<div class="pline">'+esc(getGoal().line)+'</div>':'')+'<button type="button" class="mini-row'+(x.id===my?' me':'')+'" data-team="'+x.id
        +'"><span class="posn num">'+x.pos+'</span>'+crest(x.id,28)+'<span class="ellipsis">'+esc(tname(x.id))+'</span><b class="num">'+x.pts+'</b></button>'; }).join("")
        +'</div>';
  }
  var top=topScorers(my,4);
  if(top.length){
    b3+=(b3?'<hr class="sep">':'')+'<div class="card-head"><h2>Marcatori</h2></div><div class="ldr-b hm-sc"><div class="ldr-grid"><div class="ldr-c"><span class="ldr-lab">Capocannoniere</span><button type="button" class="ldr-1" data-player="'+top[0].p.id+'"><b class="num">'+top[0].g+'</b><span class="ellipsis">'+esc(top[0].p.name)+'</span></button>'
      +(top.length>1?'<div class="ldr-rs">'+top.slice(1).map(function(o){ return '<button type="button" class="ldr-r" data-player="'+o.p.id+'"><span class="ellipsis">'+esc(o.p.name)+'</span><span class="num">'+o.g+'</span></button>'; }).join("")+'</div>':'')+'</div></div></div>';
  }
  if(b3) h+='<section class="card">'+b3+'</section>';
  h+=hmDiscover();
  h+='</div>';
  return h+syncChip();
}
/* giorno della partita: dalla vigilia a fine partita la prossima partita mostra conto alla rovescia, campo e meteo */
function mdState(m){ var x=daysTo(m.date); if(x===null||x<0||x>1) return null; var ko=null;
  if(m.time){ var p=m.date.split("-"), t=m.time.split(":"); ko=new Date(+p[0],+p[1]-1,+p[2],+t[0],+t[1]); }
  if(x===0&&ko&&Date.now()>ko.getTime()+2*36e5) return null; return {day:x,ko:ko}; }
function cdText(ko){ var s=Math.ceil((ko.getTime()-Date.now())/6e4); if(s<=0) return "in corso"; var h=Math.floor(s/60), mi=s%60;
  if(h>=24) return "domani"; return "tra "+(h?h+" h"+(mi?" ":""):"")+(mi||!h?mi+" min":""); }
var WX={};
function wxText(c){ return c===0?"Sereno":c<=2?"Poco nuvoloso":c===3?"Nuvoloso":c<=48?"Nebbia":c<=57?"Pioggerella":c<=67?"Pioggia":c<=77?"Neve":c<=82?"Rovesci":c<=86?"Neve":"Temporale"; }
function wxIcon(c){ var sun='<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  cl='<path d="M7 18.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.3A3.4 3.4 0 0 0 7 18.5z"/>',
  cs='<path d="M8.5 5.2a3.6 3.6 0 0 1 5 2.2"/><path d="M5.4 4.4l.9.9M3 9.5h1.3M8.5 1.8v1.3"/><path d="M8 20h9a3.6 3.6 0 0 0 .4-7.2 5 5 0 0 0-9.6 1.2A3 3 0 0 0 8 20z"/>',
  dr=function(d){ return '<path d="M7 15.5h10a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.6 1.3A3.4 3.4 0 0 0 7 15.5z"/>'+d; };
  var k=c===0?sun:c<=2?cs:c===3?cl:c<=48?'<path d="M4 9h16M3 13h18M5 17h14"/>':c<=67||(c>=80&&c<=82)?dr('<path d="M9 18l-1 3M13 18l-1 3M17 18l-1 3"/>'):c<=86?dr('<path d="M9 19.5h.01M13 19.5h.01M17 19.5h.01M11 22h.01M15 22h.01"/>'):dr('<path d="M12.5 16l-2 3.5h3l-2 3.5"/>');
  return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+k+'</svg>'; }
function wxPut(o){ var e=document.querySelector('[data-wx]'); if(!e) return;
  e.innerHTML=o?wxIcon(o.c)+'<span class="col"><b><span class="num">'+o.t+'°</span> '+esc(wxText(o.c))+'</b><span>'+(o.p!=null?'Pioggia '+o.p+'%':'Alle '+esc(o.h||''))+'</span></span>':'<span class="col"><b>Meteo</b><span>non disponibile</span></span>'; }
function wxLoad(m){ var c=campoOf(m.homeId); if(!c||!m.date) return; var k="baggese-wx|"+m.id+"|"+(m.time||""), hit=WX[k];
  if(!hit){ try{ hit=JSON.parse(localStorage.getItem(k)||"null"); }catch(e){} }
  if(hit&&Date.now()-hit.at<36e5){ WX[k]=hit; wxPut(hit); return; }
  var city=c.city.replace(/\s*\(.*\)$/,""), hh=(m.time||"15:00").slice(0,2), j=function(r){ return r.json(); };
  fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=it&country=IT&name="+encodeURIComponent(city)).then(j).then(function(g){ var x=g&&g.results&&g.results[0]; if(!x) throw 0;
    return fetch("https://api.open-meteo.com/v1/forecast?latitude="+x.latitude+"&longitude="+x.longitude+"&hourly=temperature_2m,precipitation_probability,weather_code&timezone=Europe%2FRome&start_date="+m.date+"&end_date="+m.date); }).then(j).then(function(f){
    var i=f.hourly.time.indexOf(m.date+"T"+hh+":00"); if(i<0) throw 0;
    var o={at:Date.now(),t:Math.round(f.hourly.temperature_2m[i]),p:f.hourly.precipitation_probability[i],c:f.hourly.weather_code[i],h:m.time||""}; WX[k]=o; try{ localStorage.setItem(k,JSON.stringify(o)); }catch(e){} wxPut(o); })["catch"](function(){ wxPut(null); }); }
setInterval(function(){ var e=document.querySelector("[data-cd]"); if(e) e.textContent=cdText(new Date(+e.getAttribute("data-cd"))); },30000);
/* Home: la stagione tutta visibile (come "La stagione" del computer, in piccolo). In alto gli stemmi delle avversarie
   nell'ordine dell'andata, sotto una fila per l'andata e una per il ritorno: ogni colonna è la stessa avversaria.
   Se il ritorno non segue l'ordine dell'andata, ogni fila ha i suoi stemmi. */
function hmSeason(tid){ var mine=S.matches.filter(function(m){return involves(m,tid);}).sort(sortMatches), next=mine.filter(function(m){return !played(m);})[0];
  var maxR=0; S.matches.forEach(function(m){ if(+m.round>maxR) maxR=+m.round; }); if(maxR<6||!mine.length) return '';
  var half=Math.ceil(maxR/2), byR={}; mine.forEach(function(m){ byR[+m.round]=m; });
  var opp=function(r){ var m=byR[r]; return m?(m.homeId===tid?m.awayId:m.homeId):null; };
  var same=true; for(var q=1;q<=half;q++) if(opp(q)!==opp(q+half)) same=false;
  var cell=function(r,withCrest){ var m=byR[r], cr=withCrest&&m?crest(opp(r),16):withCrest?'<span class="hs-cr"></span>':'';
    if(!m) return '<span class="hs-c off" aria-label="'+r+'ª giornata: riposo">'+cr+'<span class="hs-p"></span></span>';
    var hm=m.homeId===tid, isN=next&&m.id===next.id, al=r+'ª giornata, '+(hm?'in casa':'fuori')+', '+tname(m.homeId)+(played(m)?' '+m.hg+' a '+m.ag+' ':' contro ')+tname(m.awayId);
    if(played(m)){ var rr=resultFor(m,tid), f=hm?m.hg:m.ag, a=hm?m.ag:m.hg;
      return '<button type="button" class="hs-c r-'+rr+'" data-view="'+m.id+'" aria-label="'+esc(al)+'">'+cr+'<span class="hs-p num">'+esc(f)+'-'+esc(a)+'</span></button>'; }
    return '<button type="button" class="hs-c fu'+(isN?' nx':'')+'" data-view="'+m.id+'" aria-label="'+esc(al)+'">'+cr+'<span class="hs-p num">'+(m.date?esc(+m.date.slice(8,10)+'/'+(+m.date.slice(5,7))):'')+'</span></button>'; };
  var line=function(a,b,l,wc){ var c=''; for(var r=a;r<=b;r++) c+=cell(r,wc); return '<span class="hs-l">'+l+'</span>'+c; };
  var head=''; if(same){ head='<span></span>'; for(var r=1;r<=half;r++) head+='<span class="hs-h">'+(opp(r)?crest(opp(r),16):'<span class="hs-cr"></span>')+'</span>'; }
  var pl=mine.filter(played), pc=0, pf=0; pl.forEach(function(m){ var x=resultFor(m,tid), v=x==="V"?3:x==="N"?1:0; if(m.homeId===tid) pc+=v; else pf+=v; });
  return '<section class="card hs"><div class="card-head"><h2>La stagione</h2><span class="meta">'+pc+' pt in casa · '+pf+' fuori</span></div>'
    +'<div class="hs-g" style="--n:'+half+'">'+head+line(1,half,'And.',!same)+line(half+1,maxR,'Rit.',!same)+'</div>'+streakLine(tid)+'</section>'; }
/* colore di una squadra che si legge su fondo chiaro e scuro (il primo della divisa, o il secondo se il primo è quasi bianco) */
function tcol(id){ var k=kit(id), lum=function(h){ h=String(h||'').replace('#',''); if(h.length<6) return 1; var r=parseInt(h.slice(0,2),16),g=parseInt(h.slice(2,4),16),b=parseInt(h.slice(4,6),16); return (0.2126*r+0.7152*g+0.0722*b)/255; };
  var c=lum(k.c1)<.82?k.c1:lum(k.c2)<.82?k.c2:'#8A8F9A'; return c; }
/* Home: prossima partita in una fascia compatta + il confronto in riquadri */
function hmNext(next){
  var my=me(), H=next.homeId, A=next.awayId, opp=H===my?A:H, rh=tableRow(H), ra=tableRow(A), wl=whenLabel(next.date);
  var g=function(r,k){ return r&&r.g?r[k]:null; };
  var sd=function(id,cls){ return '<span class="hm-ns '+cls+'">'+crest(id,42,id===my?'lit':'')+'<b>'+esc(tname(id))+'</b></span>'; };
  var where=next.homeId===my?'in casa':'in trasferta';
  var md=mdState(next), cdl=md&&md.ko&&md.day===0?'<small class="hm-cd" data-cd="'+md.ko.getTime()+'">'+cdText(md.ko)+'</small>':'';
  var mid=(next.time?'<b class="num">'+esc(next.time)+'</b>':'<b class="hm-vs">VS</b>')+(cdl||'<small>'+esc(next.date?fmtDate(next.date):'Data da definire')+'</small>')+'<small>'+where+'</small>';
  var mdb='';
  var cf=md&&campoOf(H);
  if(cf){ setTimeout(function(){ wxLoad(next); },0);
    mdb='<div class="hm-md"><div class="hm-mdc" data-wx><span class="col"><b>Meteo</b><span>in arrivo…</span></span></div>'
      +(cf?'<a class="hm-mdc" href="'+mapsUrl(cf)+'" target="_blank" rel="noopener" aria-label="'+esc('Campo: '+cf.name+', '+cf.addr+', '+cf.city+'. Apri le indicazioni')+'">'+PIN+'<span class="col"><b class="ellipsis">'+esc(cf.main.replace(/^(C\.S\.|Centro Sportivo)\s+/i,''))+'</b><span class="ellipsis">'+esc(cf.city.replace(/\s*\(.*\)$/,''))+' · mappa</span></span></a>':'')+'</div>'; }
  /* confronto "testa a testa": per ogni voce i due valori e due barre che partono dal centro (la più lunga è di chi sta meglio) */
  var num=function(v){ return v==null?null:parseFloat(String(v).replace(',','.')); };
  var row=function(k,lv,rv,better,sub,mid){ var a=num(lv), b=num(rv), lw=false, rw=false;
    if(better&&a!=null&&b!=null&&a!==b){ lw=better==="high"?a>b:a<b; rw=!lw; }
    var w=function(x,y){ if(x==null||y==null) return 0; if(better==="low") return x===y?100:Math.round(Math.min(x,y)/Math.max(x,0.01)*100); var mx=Math.max(x,y); return mx?Math.round(x/mx*100):0; };
    var bar=mid||'<span class="hx-bar"><span class="l'+(H===my?' me':'')+(rw?' lo':'')+'" style="--tc:'+tcol(H)+'"><i style="width:'+Math.max(4,w(a,b))+'%"></i></span><span class="r'+(A===my?' me':'')+(lw?' lo':'')+'" style="--tc:'+tcol(A)+'"><i style="width:'+Math.max(4,w(b,a))+'%"></i></span></span>';
    return '<div class="hx-r"><span class="hx-v'+(lw?' on':'')+'">'+(lv==null?'–':lv)+'</span><span class="hx-k">'+k+(sub?'<small>'+sub+'</small>':'')+'</span><span class="hx-v r'+(rw?' on':'')+'">'+(rv==null?'–':rv)+'</span>'+bar+'</div>'; };
  /* rendimento in casa di chi ospita e in trasferta di chi viaggia: punti a partita */
  var ppg=function(t,home){ var g=0,p=0; S.matches.forEach(function(m){ if(!played(m)||(home?m.homeId:m.awayId)!==t) return; var r=resultFor(m,t); g++; p+=r==="V"?3:r==="N"?1:0; }); return g?(p/g).toFixed(1).replace('.',','):null; };
  var f5=function(t){ return formOf(t,5); }, p5=function(t){ return f5(t).reduce(function(s,m){ var r=resultFor(m,t); return s+(r==="V"?3:r==="N"?1:0); },0); };
  var chips=function(t,cls){ return '<span class="hx-ch '+cls+'">'+f5(t).map(function(m){ var r=resultFor(m,t); return '<i class="r-'+r+'"></i>'; }).join("")+'</span>'; };
  var bom=function(t){ return topScorers(t,1)[0]; }, bH=bom(H), bA=bom(A);
  var bname=function(o,r){ return o?'<button type="button" class="plink" data-player="'+o.p.id+'">'+(r?'<b class="num">'+o.g+'</b> ':'')+esc(sName({playerId:o.p.id},true))+(r?'':' <b class="num">'+o.g+'</b>')+'</button>':'<span class="muted">–</span>'; };
  var ln=function(k,l,r,c){ return '<div class="hx-l'+(c?' '+c:'')+'"><span class="l">'+l+'</span><span class="hx-k">'+k+'</span><span class="r">'+r+'</span></div>'; };
  var first=function(t){ return esc(tname(t).split(' ')[0]); };
  var mod=prModel(), od=mod&&simOdds(mod,H,A), pron='';
  if(od){ var P=function(x){ return Math.round(x*100); }, a1=P(od.p1), a2=P(od.p2), ax=Math.max(0,100-a1-a2);
    pron=ln('Pronostico<small>pari '+ax+'%</small>','<b class="num'+(a1>a2?' on':'')+'">'+a1+'%</b>','<b class="num'+(a2>a1?' on':'')+'">'+a2+'%</b>','hx-pn'); }
  var and=null;
  if(+next.round>15) and=S.matches.filter(function(m){ return +m.round===+next.round-15 && involves(m,my) && involves(m,opp) && played(m); })[0];
  var note=and?'<button type="button" class="and-chip" data-view="'+and.id+'"><span class="meta">Andata</span>'+crest(and.homeId,16)+'<span class="num">'+esc(and.hg)+'–'+esc(and.ag)+'</span>'+crest(and.awayId,16)+'</button>'
    :'';
  return '<section class="block span2 hm-blk"><div class="night hero hm-nx"><div class="hm-nh"><span>'+(md?(md.day===0?'Giorno partita':'Vigilia'):'Prossima partita')+(next.round?' · '+next.round+'ª giornata':'')+'</span>'+(wl?'<span class="hm-when">'+wl+'</span>':'')+'</div>'
    +'<button type="button" class="hm-mu" data-view="'+next.id+'">'+sd(H,'l')+'<span class="hm-ct">'+mid+'</span>'+sd(A,'r')+'</button>'+mdb+'</div>'
    +'<div class="hm-vsb hx">'
    +row('Posizione',rh&&rh.g?rh.pos+'°':null,ra&&ra.g?ra.pos+'°':null,'low')+row('Punti',g(rh,'pts'),g(ra,'pts'),'high')
    +row('Punti a partita',ppg(H,true),ppg(A,false),'high','casa · fuori')
    +row('Gol fatti',g(rh,'gf'),g(ra,'gf'),'high')+row('Gol subiti',g(rh,'gs'),g(ra,'gs'),'low')
    +'<div class="hx-ls">'+ln('Ultime 5',chips(H,'l'),chips(A,'r'))+ln('Bomber',bname(bH),bname(bA,true))+pron+'</div>'
    +(note?'<div class="hx-nt">'+note+'</div>':'')+'</div></section>';
}
/* Home: l'obiettivo in tre riquadri, come il confronto della prossima partita */
function goalChips(tb){
  var my=me(), rows=tb.rows, r=rows.filter(function(x){return x.id===my;})[0], G=getGoal(), P=G.pos;
  if(!r||!r.g||rows.length<=P) return '';
  var tot=0; S.matches.forEach(function(m){ if(+m.round>tot) tot=+m.round; });
  var left=Math.max(0,tot-r.g), num, lab, ref;
  if(r.pos<=P){ ref=rows[P]; var d=r.pts-ref.pts; num=d>0?'+'+d:'='; lab=d>0?'di margine sul '+(P+1)+'°':'pari con il '+(P+1)+'°'; }
  else { ref=rows[P-1]; var d2=ref.pts-r.pts; num=d2>0?'−'+d2:'='; lab=d2>0?'dal '+P+'° posto':'pari con il '+P+'°'; }
  var need=left&&ref.g?Math.max(0,((ref.pts/ref.g*tot)-r.pts)/left):null;
  /* proiezione: la stessa della Classifica (avversari rimasti, simulazione); finché non è pronta si mostra la stima semplice */
  var pr=prjRows(), pj=null; if(pr) pr.forEach(function(x){ if(x.id===my) pj=x; });
  var proj=pj?Math.round(pj.e):Math.round(r.pts/r.g*tot); if(!pj&&left&&prModel()) setTimeout(prjStart,120);
  var c=function(k,v,u){ return '<span class="c"><span class="hm-lab">'+k+'</span><span class="pair num">'+v+(u?'<small>'+u+'</small>':'')+'</span></span>'; };
  return '<button type="button" class="hm-chips hm-goal" data-act="goalEdit" style="--n:'+(need!=null?3:2)+';--gc:'+G.col+'" aria-label="'+esc('Obiettivo '+G.short+': '+num+' '+lab+', proiezione '+proj+' punti. Tocca per cambiarlo')+'">'
    +c('<i class="zd"></i>'+esc(G.short),num==='='&&document.documentElement.classList.contains('uno')?'pari':num,num==='='?'':'pt')+c('Proiezione','<span data-hmprj="'+my+'">'+proj+'</span>','pt')+(need!=null?c(r.pos<=P?'Per restarci':'Media utile',dec(need),'a gara'):'')+'</button>';
}
function boardWhen(m){ if(!m.date) return "da fissare";
  var c={}, top=null;
  S.matches.forEach(function(x){ if(x.round===m.round&&x.date){ c[x.date]=(c[x.date]||0)+1;
  if(!top||c[x.date]>c[top]) top=x.date; } });
  var day=fmtDate(m.date).split(" ")[0];
  if(!m.time) return fmtDate(m.date).split(" ").slice(0,2).join(" ");
  return (m.date!==top?day+" ":"")+m.time; }
function sTeam(s){ if(s.teamId) return s.teamId; var p=s.playerId&&S.players.filter(function(x){return x.id===s.playerId;})[0]; return p?pTeam(p):me(); }
function sName(s,short){ if(s.og) return "Autogol"; var p=s.playerId&&S.players.filter(function(x){return x.id===s.playerId;})[0]; var n=p?p.name:(s.name||"?"); if(!short) return n; var w=n.split(" "); return w.length>1? w.slice(0,-1).join(" ")+" "+w[w.length-1][0]+"." : n; }
function minKey(s){ var m=String(s.min||"").match(/(\d+)'\s*(1T|2T)?/); if(!m) return 999; return (m[2]==="2T"?100:0)+(+m[1]); }
function minLabel(s){ var m=String(s.min||"").match(/(\d+)'\s*(1T|2T)?/); if(!m) return s.min?esc(s.min)+"'":""; return (m[2]==="2T"? (45+(+m[1])) : (+m[1]))+"'"; }
function groupScorers(list){ var o=[], idx={}; list.forEach(function(s){ var k=s.og?"og":(s.playerId||s.name); if(idx[k]==null){ idx[k]=o.length; o.push({s:s,n:0,pen:0}); } o[idx[k]].n++; if(s.pen) o[idx[k]].pen++; }); return o; }
function initials(n){ var a=String(n||'').trim().split(/\s+/).filter(function(w){ return !/^(de|di|da|la|lo|del|della|dell'?)$/i.test(w); }); return ((a[0]||'')[0]||'').toUpperCase()+((a[1]||'')[0]||'').toUpperCase(); }
function pname(x){ return x.playerId&&!x.og ? '<button type="button" class="plink" data-player="'+esc(x.playerId)+'">'+esc(sName(x))+'</button>' : '<b>'+esc(sName(x))+'</b>'; }
function tsc(m,t){ var g=groupScorers((m.scorers||[]).filter(function(x){return sTeam(x)===t;})); return g.length?'<span class="t-sc">'+g.map(function(o){ return esc(sName(o.s,true))+(o.n>1?' ×'+o.n:''); }).join('<br>')+'</span>':''; }
