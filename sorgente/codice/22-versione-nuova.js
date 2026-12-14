/* ---------- versione nuova (n3): pagine ridisegnate, scelta in Gestione › Aspetto ----------
   Qui ci sono solo i pezzi che nella versione nuova hanno un'altra disposizione: Home, rosa a card,
   leader, scheda del giocatore e formazione in campo. Il resto usa le stesse pagine con un altro stile (07-versione-nuova.css). */

/* maglia grande con luce e ombra, nei colori della squadra (per le card) */
function n3Shirt(id){ var k=kit(id), n="n3s"+(++shirtN);
  var P="M34 8 L18 13 L4 30 L15 41 L24 34 L24 92 L76 92 L76 34 L85 41 L96 30 L82 13 L66 8 Q50 20 34 8Z";
  return '<svg class="n3-shirt" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="'+n+'"><path d="'+P+'"/></clipPath><linearGradient id="'+n+'g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient></defs>'
    +'<g clip-path="url(#'+n+')"><g transform="matrix(3.286 0 0 3.5 -2.57 -6)">'+kitBody(k)+'</g><path d="M34 8 Q50 20 66 8 Q50 26 34 8Z" fill="rgba(0,0,0,.28)"/><rect width="100" height="100" fill="url(#'+n+'g)"/></g>'
    +'<path d="'+P+'" fill="none" stroke="rgba(0,0,0,.3)" stroke-width="1.6" stroke-linejoin="round"/></svg>'; }
/* card stile FC: numero grande, maglia, cognome; oro/argento/bronzo per i primi tre */
function n3Card(pid,tier,big,lab,sub,w,tag){ var p=S.players.filter(function(x){return x.id===pid;})[0]; if(!p) return '';
  return '<'+(tag||'button type="button"')+' class="n3-fc'+(tier?' '+tier:'')+(String(big).length>3?' long xl':String(big).length>2?' long':'')+'" data-player="'+esc(pid)+'" style="--w:'+(w||113)+'px" aria-label="'+esc(p.name+': '+big+' '+lab.toLowerCase())+'">'
    +'<span class="n"><b class="num">'+esc(big)+'</b><span>'+esc(lab)+'</span></span>'+n3Shirt(pTeam(p))+'<span class="nm">'+esc(t11Surname(p.name))+'</span>'+(sub!=null?'<span class="sb">'+sub+'</span>':'')+'</'+((tag||'button').split(' ')[0])+'>'; }
function n3Tier(i){ return ["oro","arg","brz"][i]||""; }
function n3Cards(s){ return (s.y?'<i class="cd y"></i>'+s.y:'')+(s.r?'<i class="cd r"></i>'+s.r:''); }
function n3Ic(k,bg){ return '<span class="n3-ic"'+(bg?' style="background:'+bg+'"':'')+'>'+icon(k)+'</span>'; }

/* ===== Home ===== */
function vHomeN3(){
  var my=me();
  var h='<header class="top n3-top"><button type="button" class="n3-av" data-act="pickTeam" aria-label="Cambia squadra preferita">'+crest(my,44)+'</button><div class="col grow n3-tt"><h1>'+esc(tname(my))+'</h1>'+girSel()+'</div></header>';
  if(S.teams.length<2 && !S.matches.length){
    return h+'<div class="empty"><h2>Prepara il girone</h2><ol class="steps small"><li>Apri la classifica del girone su Tuttocampo o il comunicato del giovedì.</li><li>Seleziona tutto e copia.</li><li>Incolla in Gestione: squadre, risultati e classifica si creano da soli.</li></ol><button class="btn primary" type="button" data-go="import">'+icon("paste")+'Incolla i dati</button></div>';
  }
  var mine=S.matches.filter(function(m){return involves(m,my);}).sort(sortMatches);
  var next=mine.filter(function(m){return !played(m);})[0], last=mine.filter(played).slice(-1)[0];
  if(next) h+=n3Next(next);
  /* marcatori: tre card */
  var top=topScorers(my,3), st=playerStats();
  if(top.length) h+='<div class="n3-sh"><h2>Marcatori</h2><button type="button" class="n3-lk" data-tab="classifica" data-cv="marcatori">Tutti</button></div><div class="n3-fcs hm-sc">'
    +top.map(function(o,i){ return n3Card(o.p.id,n3Tier(i),o.g,'GOL',(st[o.p.id].pres||0)+' pres'); }).join("")+'</div>';
  /* ultimo risultato, con la forma sotto */
  if(last){
    var cg=function(x){ return x.split('<br>').join(', ').replace(/ [A-ZÀ-Ý]\.(?=,| ×|<|$)/g,''); };
    var lo=function(id){ var r=resultFor(last,id); return r==="P"; };
    var sr=function(id,g){ return '<span class="n3-sr'+(lo(id)?' lo':'')+(id===my?' me':'')+'">'+crest(id,28)+'<span class="col grow"><b class="ellipsis">'+esc(tname(id))+'</b>'+(played(last)?'<small class="ellipsis">'+cg(tsc(last,id)).replace(/<[^>]+>/g,'')+'</small>':'')+'</span><b class="num">'+esc(g)+'</b></span>'; };
    var sk=teamStreaks(my)[0];
    h+='<div class="n3-sh"><h2>Ultimo risultato</h2><button type="button" class="n3-lk" data-tab="partite">Partite</button></div><section class="card n3-res">'
      +'<button type="button" class="hm-lr n3-sb" data-view="'+last.id+'">'+sr(last.homeId,last.hg)+sr(last.awayId,last.ag)+'</button>'
      +'<div class="n3-rm"><span>Finale · '+esc(fmtDate(last.date))+'</span>'+(sk?'<span class="n3-tag '+(sk.tone==="good"?'g':'r')+'">'+esc(sk.n+' '+stkLabel(sk).toLowerCase()+(sk.ctx?' '+sk.ctx.toLowerCase():''))+'</span>':'')+'</div>'
      +'<div class="n3-f5 hm-fm">'+formOf(my,5).map(function(m){ var rr=resultFor(m,my), opp=m.homeId===my?m.awayId:m.homeId;
        return '<button type="button" class="form-item" data-view="'+m.id+'" aria-label="'+esc(resLabel(rr)+' contro '+tname(opp)+' '+m.hg+' a '+m.ag)+'">'+crest(opp,26)+'<span class="n3-rp r-'+rr+' num">'+esc(m.hg)+'–'+esc(m.ag)+'</span></button>'; }).join("")+'</div></section>';
  }
  /* classifica intorno alla squadra */
  var tb=currentTable();
  if(tb.rows.length>1){
    var idx=0; tb.rows.forEach(function(x,i){ if(x.id===my) idx=i; });
    var from=Math.max(0,Math.min(idx-2,tb.rows.length-5)), GL=getGoal(), GP=GL.pos;
    var lo2=Math.min(idx,GP-1), hi2=Math.max(idx,GP);
    if(GP<tb.rows.length && hi2-lo2<=4){ from=lo2-Math.floor((4-(hi2-lo2))/2); from=Math.max(0,Math.min(from,tb.rows.length-5)); if(from>lo2) from=lo2; }
    h+='<div class="n3-sh"><h2>Classifica</h2><button type="button" class="n3-lk" data-tab="classifica">Completa</button></div><section class="card n3-cl">'+n3Goal(tb)+'<div class="list" style="--gc:'+GL.col+'">'
      +tb.rows.slice(from,from+5).map(function(x){ return (x.pos===GP+1&&from<=GP-1?'<div class="pline">'+esc(GL.line)+'</div>':'')+'<button type="button" class="mini-row'+(x.id===my?' me':'')+'" data-team="'+x.id
        +'"><span class="posn num">'+x.pos+'</span>'+crest(x.id,28)+'<span class="ellipsis">'+esc(tname(x.id))+'</span><b class="num">'+x.pts+'</b></button>'; }).join("")+'</div></section>';
  }
  h+=n3Discover();
  return h+'<div class="n3-sync">'+syncChip()+'</div>';
}
function n3Next(next){
  var my=me(), H=next.homeId, A=next.awayId, wl=whenLabel(next.date), md=mdState(next);
  var cdl=md&&md.ko&&md.day===0?'<b class="hm-cd" data-cd="'+md.ko.getTime()+'">'+cdText(md.ko)+'</b>':(wl?'<b>'+wl+'</b>':'');
  var dots=function(t){ return '<span class="n3-dots">'+formOf(t,5).map(function(m){ return '<i class="r-'+resultFor(m,t)+'"></i>'; }).join("")+'</span>'; };
  var sd=function(id){ return '<span class="n3-tm'+(id===my?' me':'')+'">'+crest(id,62)+'<b>'+esc(tname(id))+'</b>'+dots(id)+'</span>'; };
  var mdb='', cf=md&&campoOf(H);
  if(cf){ setTimeout(function(){ wxLoad(next); },0);
    mdb='<div class="hm-md"><div class="hm-mdc" data-wx><span class="col"><b>Meteo</b><span>in arrivo…</span></span></div>'
      +'<a class="hm-mdc" href="'+mapsUrl(cf)+'" target="_blank" rel="noopener" aria-label="'+esc('Campo: '+cf.name+', '+cf.addr+', '+cf.city+'. Apri le indicazioni')+'">'+PIN+'<span class="col"><b class="ellipsis">'+esc(cf.main.replace(/^(C\.S\.|Centro Sportivo)\s+/i,''))+'</b><span class="ellipsis">'+esc(cf.city.replace(/\s*\(.*\)$/,''))+' · mappa</span></span></a></div>'; }
  var rh=tableRow(H), ra=tableRow(A);
  var mid=next.time?'<b class="num">'+esc(next.time)+'</b><small>'+esc(next.date?fmtDate(next.date):'Data da definire')+'</small>':'<b class="n3-vsx">VS</b><small>'+esc(next.date?fmtDate(next.date):'Data da definire')+'</small>';
  return '<section class="n3-next hm-nx"><div class="n3-nh"><span>'+(md?(md.day===0?'Giorno partita':'Vigilia'):'Prossima partita')+'</span>'+cdl+'</div>'
    +'<button type="button" class="hm-mu n3-vs" data-view="'+next.id+'">'+sd(H)+'<span class="n3-ko">'+mid+'</span>'+sd(A)+'</button>'+mdb
    +'<div class="n3-nf"><span>'+(next.round?next.round+'ª giornata · ':'')+(H===my?'In casa':'In trasferta')+'</span>'+(rh&&rh.g&&ra&&ra.g?'<span><b>'+rh.pos+'°</b> contro <b>'+ra.pos+'°</b></span>':'')+'</div></section>';
}
/* obiettivo e proiezione in due etichette (stessi calcoli dei riquadri della versione classica) */
function n3Goal(tb){
  var my=me(), rows=tb.rows, r=rows.filter(function(x){return x.id===my;})[0], GL=getGoal(), P=GL.pos;
  if(!r||!r.g||rows.length<=P) return '';
  var tot=0; S.matches.forEach(function(m){ if(+m.round>tot) tot=+m.round; });
  var num;
  if(r.pos<=P){ var d=r.pts-rows[P].pts; num=d>0?'+'+d+' pt':'pari'; }
  else { var d2=rows[P-1].pts-r.pts; num=d2>0?'−'+d2+' pt':'pari'; }
  var pr=prjRows(), pj=null; if(pr) pr.forEach(function(x){ if(x.id===my) pj=x; });
  var left=Math.max(0,tot-r.g), proj=pj?Math.round(pj.e):Math.round(r.pts/r.g*tot); if(!pj&&left&&prModel()) setTimeout(prjStart,120);
  return '<div class="n3-chips"><button type="button" class="n3-tag b hm-goal" data-act="goalEdit" style="--gc:'+GL.col+'" aria-label="'+esc('Obiettivo '+GL.short+': '+num+'. Tocca per cambiarlo')+'"><i></i>'+esc(GL.short)+' '+num+'</button>'
    +'<span class="n3-tag"><span>Proiezione <span data-hmprj="'+my+'">'+proj+'</span> pt</span></span></div>';
}
function n3Discover(){
  var L=lastPlayedRound(); if(!L) return '';
  var t=function(attr,ic,bg,ti,sub){ return '<button type="button" class="n3-ds" '+attr+'>'+n3Ic(ic,bg)+'<b>'+ti+'</b><small>'+sub+'</small></button>'; };
  var sr=simRound();
  return '<div class="n3-sh"><h2>Da scoprire</h2></div><div class="n3-dsg">'
    +(sr&&prModel()?t('data-sim="1"','sim','','Simula la '+sr+'ª','Pronostico e classifica'):'')
    +t('data-top11="'+L+'"','trophy','','Top 11 della '+L+'ª','Il migliore di ogni ruolo')
    +t('data-tab="classifica" data-cv="stats"','chart','','Statistiche','Record e sorprese')
    +t('data-tab="classifica" data-cv="squadre" data-cs="prj"','flash','','Fine stagione','Dove arriva ognuna')+'</div>';
}

/* ===== Squadre › Rosa: una card per giocatore ===== */
var rosaSort="ruolo";
function rosaN3(tid,list,st,gol){
  if(!list.length) return '<div class="empty"><span class="muted">Nessun giocatore per questa squadra.</span></div>';
  var rank=list.filter(function(p){ return st[p.id].gol>0; }).sort(function(a,b){ return st[b.id].gol-st[a.id].gol||st[a.id].pres-st[b.id].pres; }), tier={};
  rank.slice(0,3).forEach(function(p,i){ tier[p.id]=n3Tier(i); });
  var card=function(p){ var s=st[p.id], big=rosaSort==="cart"?(s.y+s.r):rosaSort==="gol"?s.gol:(s.pres||0), lab=rosaSort==="cart"?'CART':rosaSort==="gol"?'GOL':'PRES';
    var sub=[lab!=="PRES"?(s.pres||0)+' pres':'', lab!=="GOL"&&s.gol?s.gol+' gol':''].filter(Boolean).join(' · ')+(lab!=="CART"&&(s.y||s.r)?' '+n3Cards(s):'');
    return n3Card(p.id,tier[p.id]||'',big,lab,sub,0); };
  var by=function(f){ return list.slice().sort(function(a,b){ return f(st[b.id])-f(st[a.id]) || st[b.id].pres-st[a.id].pres || a.name.localeCompare(b.name); }); };
  var out='<div class="n3-srt seg sm" role="group" aria-label="Ordina la rosa">'+[["ruolo","Per ruolo"],["gol","Gol"],["pres","Presenze"],["cart","Cartellini"]].map(function(x){ return '<button type="button" data-rsort="'+x[0]+'" aria-pressed="'+(rosaSort===x[0])+'">'+x[1]+'</button>'; }).join("")+'</div>';
  if(rosaSort==="ruolo"){
    [["Portiere","Portieri"],["Difensore","Difensori"],["Centrocampista","Centrocampisti"],["Attaccante","Attaccanti"],["","Altri"]].forEach(function(g){
      var ps=list.filter(function(p){ return g[0]?p.role===g[0]:["Portiere","Difensore","Centrocampista","Attaccante"].indexOf(p.role)<0; }).sort(function(a,b){ return st[b.id].pres-st[a.id].pres || st[b.id].gol-st[a.id].gol || a.name.localeCompare(b.name); });
      if(ps.length) out+='<div class="n3-cap">'+g[1]+' · '+ps.length+'</div><div class="n3-grid">'+ps.map(card).join("")+'</div>'; });
  } else {
    var f=rosaSort==="gol"?function(s){return s.gol;}:rosaSort==="pres"?function(s){return s.pres;}:function(s){return s.y+2*s.r;};
    out+='<div class="n3-grid" style="margin-top:12px">'+by(f).map(card).join("")+'</div>';
  }
  out+='<span class="tiny muted n3-note">'+list.length+' giocatori, '+gol+' gol attribuiti. '+(S.imported&&S.imported.round?'Presenze, gol e cartellini dalle schede dei giocatori fino alla '+S.imported.round+'ª giornata, più quelli segnati nelle partite dopo.':'')+'</span>';
  return out;
}
/* ===== Squadre › Panoramica: i leader come card ===== */
function leadersN3(L){
  var lab={"Gol":"GOL","Presenze":"PRES","Top 11":"TOP 11","Gol a partita":"MEDIA"};
  return '<section class="n3-ldr-w"><div class="n3-sh in"><h2>Leader</h2></div><div class="n3-ldr">'+L.map(function(x,i){ var f=x[1][0];
    return n3Card(f.p.id,i===0?'oro':'',x[2](f.v),lab[x[0]]||x[0],null,80); }).join("")+'</div></section>';
}

/* ===== scheda del giocatore ===== */
function openPlayerViewN3(id){
  var p=S.players.filter(function(x){return x.id===id;})[0]; if(!p) return;
  var st=playerStats(), s=st[id], tid=pTeam(p);
  var mates=S.players.filter(function(q){ return pTeam(q)===tid && st[q.id].gol>0; }).sort(function(a,b){ return st[b.id].gol-st[a.id].gol; });
  var ti=mates.indexOf(p), tier=s.gol>0&&ti>=0&&ti<3?n3Tier(ti):'';
  var role={Portiere:"POR",Difensore:"DIF",Centrocampista:"CEN",Attaccante:"ATT"}[p.role]||"";
  var big=s.gol>0?s.gol:(s.pres||0), lab=s.gol>0?'GOL':'PRES';
  var first=String(p.name).replace(t11Surname(p.name),'').trim();
  var h='<div class="n3-pv"><div class="n3-tbar"><span>Giocatore</span><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>';
  h+='<div class="n3-big '+tier+'"><span class="rt"><b class="num">'+big+'</b><span>'+lab+'</span>'+(role?'<i></i><span>'+role+'</span>':'')+crest(tid,30)+'</span>'+n3Shirt(tid)
    +'<span class="nm">'+esc(t11Surname(p.name))+'</span><span class="fn">'+[first?esc(first):'',p.num?'n. '+esc(p.num):'','<button type="button" class="plink" data-team="'+tid+'">'+esc(tname(tid))+'</button>'].filter(Boolean).join(' · ')+'</span>'
    +'<span class="st"><span><b class="num">'+(s.pres||0)+'</b>PRES</span><span><b class="num">'+s.gol+'</b>GOL</span><span><b class="num">'+s.y+'</b>GIALLI</span><span><b class="num">'+s.r+'</b>ROSSI</span></span></div>';
  var pMiss=0, pSave=0; S.matches.forEach(function(m){ (m.pens||[]).forEach(function(r){ if(r.playerId===id) pMiss++; if(r.keeperId===id) pSave++; }); });
  if(pMiss||pSave) h+='<div class="pen-line">'+(pSave?'<span><b class="num">'+pSave+'</b> '+(pSave===1?'rigore parato':'rigori parati')+'</span>':'')+(pMiss?'<span><b class="num">'+pMiss+'</b> '+(pMiss===1?'rigore sbagliato':'rigori sbagliati')+'</span>':'')+'</div>';
  /* traguardi: posto tra i marcatori e Top 11 */
  var ach='';
  if(s.gol>0){ var better=0, same=0; S.players.forEach(function(q){ if(st[q.id].gol>s.gol) better++; else if(st[q.id].gol===s.gol && q.id!==id) same++; });
    var tb=S.players.filter(function(q){return pTeam(q)===tid && st[q.id].gol>s.gol;}).length;
    ach+='<div class="n3-ach r"><b class="num">'+(better+1)+'°</b><span>Marcatori del girone</span><small>'+(same?'A pari merito con '+same+(same===1?' altro':' altri')+' · ':'')+(tb===0?'miglior marcatore della squadra':(tb+1)+'° in squadra')+'</small></div>'; }
  var ts=top11Season()[id], mv={};
  if(ts){ var L=lastPlayedRound(); for(var r=1;r<=L;r++){ var t=top11(r); if(t&&t.mvp.p.id===id) mv[r]=1; }
    ach+='<div class="n3-ach g"><b class="num">'+ts.n+'×</b><span>Nella Top 11 della giornata</span><small>'+(ts.mvp?icon("star")+(ts.mvp===1?'1 volta':ts.mvp+' volte')+' migliore in campo':'su '+L+' giornate')+'</small></div>'; }
  if(ach) h+='<div class="n3-achs">'+ach+'</div>';
  if(ts) h+='<div class="n3-t11">'+ts.rs.map(function(r){ return '<button type="button" class="ps-t11-r'+(mv[r]?' mvp':'')+'" data-top11="'+r+'" aria-label="Apri la Top 11 della '+r+'ª giornata">'+r+'ª'+(mv[r]?'<i>'+icon("star")+'</i>':'')+'</button>'; }).join('')+'</div>';
  /* gol per giornata e partite in cui ha segnato */
  var gm=S.matches.filter(function(m){ return (m.scorers||[]).some(function(x){return x.playerId===id;}); }).sort(sortMatches), att=0, byR={};
  gm.forEach(function(m){ byR[+m.round]=(byR[+m.round]||0)+m.scorers.filter(function(x){return x.playerId===id;}).length; });
  var LR=lastPlayedRound();
  if(gm.length&&LR>1){ var mx=1; Object.keys(byR).forEach(function(k){ mx=Math.max(mx,byR[k]); });
    var bars=''; for(var q=1;q<=LR;q++){ var n=byR[q]||0; bars+='<span class="bc"><span class="n3-bar'+(n?'':' z')+'" style="height:'+(n?Math.round(10+48*n/mx):5)+'px">'+(n?'<em class="num">'+n+'</em>':'')+'</span><small>'+q+'</small></span>'; }
    h+='<h3 class="n3-cap">Gol per giornata</h3><div class="n3-bars" style="--n:'+LR+'">'+bars+'</div>'; }
  if(gm.length){
    h+='<h3 class="n3-cap">Partite in cui ha segnato</h3><div class="n3-gl">'+gm.slice().reverse().map(function(m){
      var mine=m.scorers.filter(function(x){return x.playerId===id;}); att+=mine.length;
      var opp=m.homeId===tid?m.awayId:m.homeId, mins=mine.map(function(x){ return (minLabel(x)||'')+(x.pen?' rig.':''); }).filter(function(t){return t.trim();}).join(', ');
      return '<button type="button" class="gl" data-view="'+m.id+'"><span class="fx-round num">'+esc(m.round)+'ª</span>'+crest(opp,30)+'<span class="col"><b class="ellipsis">'+esc(tname(opp))+'</b><span class="gmin">'+(m.homeId===tid?'Casa':'Trasferta')+' · '+esc(m.hg)+'–'+esc(m.ag)+(mins?' · '+mins:'')+'</span></span><span class="gcnt">'+mine.length+' gol</span></button>';
    }).join("")+'</div>';
  }
  if(s.gol>att) h+='<p class="tiny muted" style="margin:0">'+(att?'Altri ':'')+(s.gol-att)+' gol '+(s.gol-att===1?'risulta':'risultano')+' dalla scheda del giocatore senza il dettaglio della partita.</p>';
  if(!s.gol) h+='<div class="mv-empty">Nessun gol in questa stagione.</div>';
  h+=careerBlock(p,s);
  h+='<button class="n3-edit" type="button" data-pedit="'+p.id+'">'+icon("edit")+'Modifica giocatore</button></div>';
  $("dlgBody").innerHTML=h; showDlg();
}

/* ===== scheda della partita: formazione in campo ===== */
function lineupPitch(m,side){
  var L=m.lineup; if(!L) return '';
  var has=function(k){ return (L[k]||[]).length>=7; };
  if(!has("h")&&!has("a")) return '';
  var my=me(); if(!side) side=(m.awayId===my&&has("a"))?"a":has("h")?"h":"a";
  var tid=side==="h"?m.homeId:m.awayId, ids=L[side]||[], xi=ids.slice(0,11), subs=ids.slice(11);
  var pl={}; S.players.forEach(function(p){ pl[p.id]=p; });
  var gol={}; (m.scorers||[]).forEach(function(s){ if(s.playerId&&!s.og) gol[s.playerId]=(gol[s.playerId]||0)+1; });
  var R=["Attaccante","Centrocampista","Difensore","Portiere"], lines={}; R.forEach(function(r){ lines[r]=[]; });
  xi.forEach(function(id){ var r=pl[id]&&pl[id].role; lines[R.indexOf(r)>=0?r:"Centrocampista"].push(id); });
  var mod=[lines.Difensore.length,lines.Centrocampista.length,lines.Attaccante.length].filter(Boolean).join("-");
  var one=function(id){ var p=pl[id]; if(!p) return ''; var g=gol[id]||0;
    return '<button type="button" class="n3-pl" data-player="'+esc(id)+'"><span class="jr">'+n3Shirt(tid)+(g?'<em class="num">'+g+'</em>':'')+'</span><b>'+esc(t11Surname(p.name))+'</b></button>'; };
  var seg=has("h")&&has("a")?'<div class="seg sm n3-luseg" role="group" aria-label="Formazione">'+["h","a"].map(function(k){ return '<button type="button" data-luside="'+k+'" data-lum="'+m.id+'" aria-pressed="'+(k===side)+'">'+esc(tname(k==="h"?m.homeId:m.awayId))+'</button>'; }).join("")+'</div>':'';
  return '<div class="n3-lu" data-lu="'+m.id+'"><div class="n3-luh"><h3>Formazione '+(seg?'':esc(tname(tid)))+'</h3>'+(mod?'<span class="n3-mod">'+mod+'</span>':'')+'</div>'+seg
    +'<div class="n3-pitch"><i class="half"></i><i class="box"></i><div class="lns">'+R.filter(function(r){ return lines[r].length; }).map(function(r){ return '<div class="ln">'+lines[r].map(one).join("")+'</div>'; }).join("")+'</div></div>'
    +(subs.length?'<p class="n3-bench">Entrati: '+subs.map(function(id){ return pl[id]?'<button type="button" class="plink" data-player="'+esc(id)+'">'+esc(t11Surname(pl[id].name))+'</button>':''; }).filter(Boolean).join(", ")+'</p>':'')+'</div>';
}
