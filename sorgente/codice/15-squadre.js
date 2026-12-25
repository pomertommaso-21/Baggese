/* ---------- squadre ---------- */
function vRosa(){
  var tid=curRosaTeam(), my=me(), st=playerStats(), row=tableRow(tid);
  var h=header("Squadre",1);
  var list=S.players.filter(function(p){return pTeam(p)===tid;});
  var gol=list.reduce(function(s,p){return s+st[p.id].gol;},0);
  var mine=(tid===my&&G===MYG), ta=mine?null:accOf(tid);
  h+='<section class="night'+(mine?' hero':' oth')+' pitch team-hero"'+(ta?' style="--tbL:'+ta.l+';--tbdL:'+ta.ld+';--tbD:'+ta.d+';--tbdD:'+ta.dd+'"':'')+'><div class="row" style="gap:16px">'+crest(tid,72,(tid===my&&G===MYG)?'lit':'')+'<div class="col grow"><span class="eyebrow" style="color:var(--on-night-muted)">'
      +((tid===my&&G===MYG)?'La tua squadra':'<span class="ey-full">'+esc(S.settings.girone)+'</span><span class="ey-short">'+esc(gir(G).cat+' '+gir(G).area+' · '+gir(G).name)+'</span>')+'</span><h1 style="font-size:clamp(26px,6vw,36px)"><button type="button" class="tsel" data-teampick="1" aria-label="Cambia squadra: '
      +esc(tname(tid))+'"><span>'+esc(tname(tid))+'</span><span class="tsel-ch">'+icon("chev")+'</span></button></h1></div>'+(IDX[tid]?starBtn(tid,"hero-star"):'')+'</div><div class="stats"><div class="stat"><b>'
      +(row&&row.g?row.pos+'°':'–')+'</b><span>Posizione</span></div><div class="stat"><b>'+(row?row.pts:'–')+'</b><span>Punti</span></div><div class="stat"><b>'+(row?row.v+'-'+row.n+'-'+row.p:'–')
      +'</b><span>V-N-P</span></div><div class="stat"><b>'+(row?row.gf+':'+row.gs:'–')+'</b><span>Gol</span></div></div></section>';
  var RT=[["pan","Panoramica"],["par","Partite"],["ros","Rosa"],["num","Numeri"]];
  h+='<div class="rt-anchor"></div><div class="rt-stick"><div class="seg sm rt-seg" role="group" aria-label="Sezioni della squadra">'+RT.map(function(x){ return '<button type="button" data-rtab="'+x[0]+'" aria-pressed="'+(rosaTab===x[0])+'">'+x[1]+'</button>'; }).join("")+'</div></div>';
  /* si costruisce solo la sezione aperta: le altre al primo tocco (o poco dopo, quando il telefono è libero) */
  RTLAZY={};
  var panel=function(k,mk){ if(rosaTab===k) return '<div class="rt-panel" data-rpanel="'+k+'">'+mk()+'</div>'; RTLAZY[k]=mk; return '<div class="rt-panel" data-rpanel="'+k+'" data-lazy="1" hidden></div>'; };
  h+=panel("pan",function(){ return teamCards(tid); });
  h+=panel("par",function(){ return teamMatches(tid); });
  h+=panel("num",function(){ return teamNumbers(tid); });
  h+=panel("ros",function(){ return rosaHtml(tid,list,st,gol); });
  return h;
}
var RTLAZY={};
function rtFill(pn){ if(!pn||!pn.hasAttribute("data-lazy")) return; var k=pn.getAttribute("data-rpanel"), mk=RTLAZY[k]; pn.removeAttribute("data-lazy"); if(!mk) return; delete RTLAZY[k];
  pn.innerHTML=mk(); if(typeof segInd==="function") segInd(pn); }
function rtLater(fn,ms){ setTimeout(function(){ if(window.requestIdleCallback) requestIdleCallback(fn,{timeout:600}); else fn(); },ms); }
function rtFillIdle(){ var go=function(){ var pn=document.querySelector("[data-rpanel][data-lazy]"); if(!pn) return; rtFill(pn); rtLater(go,150); }; rtLater(go,mvSu()?1500:700); /* sul telefono a movimenti finiti */ }
function rosaHtml(tid,list,st,gol){
  var rh='', pz=parziali(tid,st), pzT=pz.pres&&pz.cart?'Presenze e cartellini parziali':pz.pres?'Presenze parziali':pz.cart?'Cartellini parziali':'', ds=disc();
  if(!list.length) rh='<div class="empty"><span class="muted">Nessun giocatore per questa squadra.</span></div>';
  else if(pzT) rh='<p class="pz-n"><b>'+pzT+'</b> su Tuttocampo</p>';
  var groups=[["Portiere","Portieri"],["Difensore","Difensori"],["Centrocampista","Centrocampisti"],["Attaccante","Attaccanti"],["","Altri"]];
  groups.forEach(function(g){
    var ps=list.filter(function(p){ return g[0] ? p.role===g[0] : ["Portiere","Difensore","Centrocampista","Attaccante"].indexOf(p.role)<0; }).sort(function(a,b){ return st[b.id].pres-st[a.id].pres || st[b.id].gol-st[a.id].gol || a.name.localeCompare(b.name); });
    if(!ps.length) return;
    rh+='<section class="card"><div class="card-head"><h2>'+g[1]+'</h2><span class="meta">'+ps.length+'</span></div><div class="list"><div class="pl pl-head"><span></span><span>Giocatore</span><span>Pres</span><span>Gol</span><span>Cart.</span></div>'+ps.map(function(p){ var s=st[p.id];
      return '<button type="button" class="pl" data-player="'+p.id+'">'+shirtSvg(pTeam(p))+'<span class="col" style="min-width:0;gap:1px"><b class="pl-nm">'+esc(p.name)+'</b>'
          +(p.num?'<span class="meta">Maglia n. '+esc(p.num)+'</span>':'')+dsTag(p.id,ds)+'</span><span class="num">'+(s.pres||'–')+'</span><span class="pgol num">'+(s.gol||'<span class="muted" style="font-family:var(--body);font-size:14px;font-weight:500">–</span>')
          +'</span><span class="cards">'+(s.y?'<span class="card-y"></span>'+s.y:'')+(s.r?' <span class="card-r"></span>'+s.r:'')+(!s.y&&!s.r?'<span class="muted">–</span>':'')
          +'</span></button>'; }).join("")+'</div></section>';
  });
  if(list.length) rh+='<span class="tiny muted">'+list.length+' giocatori, '+gol+' gol attribuiti. '+(S.imported&&S.imported.round?'Presenze, gol e cartellini dalle schede dei giocatori fino alla '+S.imported.round+'ª giornata, più quelli che segni tu nelle partite successive; le presenze di alcune squadre sono incomplete.':'')+'</span>';
  return rh;
}

var rosaTab="pan";
/* Partite: tutte le partite della squadra, giocate e da giocare */
function teamMatches(tid){
  var ms=S.matches.filter(function(m){ return involves(m,tid); }).sort(sortMatches);
  var pl=ms.filter(played), fu=ms.filter(function(m){ return !played(m); });
  var sec=function(t,a,meta){ return a.length?'<section class="card flush"><div class="card-head" style="padding:10px 6px 4px"><h2>'+t+'</h2><span class="meta">'+meta+'</span></div><div class="list">'+a.map(boardRow).join("")+'</div></section>':''; };
  return sec('Giocate',pl,pl.length+(pl.length===1?' partita':' partite'))+sec('Da giocare',fu,fu.length+(fu.length===1?' partita':' partite'));
}
/* Numeri: casa e trasferta, marcatori, record della squadra */
function teamNumbers(tid){
  var out='', ms=S.matches.filter(function(m){ return played(m)&&involves(m,tid); }).sort(sortMatches);
  var split=function(home){ var r={g:0,v:0,n:0,p:0,gf:0,gs:0,pts:0}; ms.forEach(function(m){ var h=m.homeId===tid; if(h!==home) return; var x=gSub(m,tid), f=x[0], a=x[1]; r.g++; r.gf+=f; r.gs+=a; if(f>a){r.v++;r.pts+=3;} else if(f<a) r.p++; else {r.n++;r.pts++;} }); return r; };
  var c=split(true), t=split(false);
  if(c.g||t.g) out+='<section class="card"><div class="card-head"><h2>Casa e trasferta</h2></div><div class="ct-mini"><div class="ctm-h"><span></span><span>G</span><span>V</span><span>N</span><span>S</span><span>GF</span><span>GS</span><span>PT</span></div>'+[["Casa",c],["Trasferta",t]].map(function(x){ var r=x[1];
    return '<div class="ctm-r"><span>'+x[0]+'</span><span>'+r.g+'</span><span>'+r.v+'</span><span>'+r.n+'</span><span>'+r.p+'</span><span>'+r.gf+'</span><span>'+r.gs+'</span><b>'+r.pts+'</b></div>'; }).join("")+'</div></section>';
  var top=mvOn()?[]:topScorers(tid,6);   /* telefono: i marcatori si leggono già in Gol per giornata */
  if(top.length) out+='<section class="card"><div class="card-head"><h2>Marcatori</h2><span class="meta">gol in campionato</span></div><div class="tn-sc">'+top.map(function(o,i){ return '<button type="button" class="tn-r" data-player="'+o.p.id+'"><span class="rx-p'+(i===0?' first':'')+'">'+(i+1)+'</span><span class="ellipsis">'+esc(o.p.name)+'</span><b class="num">'
      +o.g+'</b></button>'; }).join("")
      +'</div></section>';
  if(ms.length){
    var mk=function(m){ var x=gSub(m,tid); return {m:m,f:x[0],a:x[1]}; }, L=ms.map(mk);
    var bw=L.filter(function(x){return x.f>x.a;}).sort(function(a,b){ return (b.f-b.a)-(a.f-a.a)||b.f-a.f; })[0];
    var bl=L.filter(function(x){return x.f<x.a;}).sort(function(a,b){ return (b.a-b.f)-(a.a-a.f)||b.a-a.a; })[0];
    var mg=L.slice().sort(function(a,b){ return (b.f+b.a)-(a.f+a.a); })[0];
    var rr=function(lab,x,val){ if(!x) return '';
      var m=x.m;
      return '<button type="button" class="tn-rec" data-view="'+m.id+'"><span class="rec-lab">'+lab+'</span><span class="tn-recm">'+crest(m.homeId,20)+'<span class="ellipsis">'+esc(tname(m.homeId))+' <span class="num">'+ptsDi(m,tid)+'</span> '+esc(tname(m.awayId))+'</span>'+crest(m.awayId,20)+'</span><span class="rec-sub">'+m.round+'ª giornata · '+val+'</span></button>'; };
    out+='<section class="card"><div class="card-head"><h2>Record della squadra</h2></div><div class="list">'+rr('Vittoria più larga',bw,bw?'+'+(bw.f-bw.a)+' di scarto':'')+rr('Sconfitta più pesante',bl,bl?'−'+(bl.a-bl.f)+' di scarto':'')+rr('Partita con più gol',mg,mg?(mg.f+mg.a)+' gol':'')+'</div></section>';
  }
  out+=goalMap(tid);
  return out||'<div class="empty"><span class="muted">Ancora niente da mostrare.</span></div>';
}
/* Leader della squadra: per ogni statistica il primo in evidenza, poi secondo e terzo più piccoli */
function leadersCard(tid){
  var st=playerStats(), ps=S.players.filter(function(p){ return pTeam(p)===tid; }); if(ps.length<3) return '';
  var games=S.matches.filter(function(m){ return played(m)&&involves(m,tid); }).length, t11=top11Season(), minP=Math.max(3,Math.ceil(games*.4));
  var pz=parziali(tid,st), nm=function(p){ return sName({playerId:p.id},true); };
  var top3=function(val,tie){ return ps.filter(function(p){ var v=val(p); return v!=null&&v>0; }).sort(function(a,b){ return val(b)-val(a) || tie(a,b) || a.name.localeCompare(b.name); }).slice(0,3).map(function(p){ return {p:p,v:val(p)}; }); };
  var L=[
    ["Gol",top3(function(p){ return st[p.id].gol; },function(a,b){ return st[a.id].pres-st[b.id].pres; }),String],
    ["Presenze",top3(function(p){ return st[p.id].pres; },function(a,b){ return st[b.id].gol-st[a.id].gol; }),String],
    ["Top 11",top3(function(p){ return t11[p.id]?t11[p.id].n:0; },function(a,b){ return (t11[b.id]?t11[b.id].mvp:0)-(t11[a.id]?t11[a.id].mvp:0); }),String],
    ["Gol a partita",top3(function(p){ var x=st[p.id]; return !pz.pres&&x.pres>=minP&&x.gol>0?x.gol/x.pres:null; },function(a,b){ return st[b.id].gol-st[a.id].gol; }),function(v){ return v.toFixed(2).replace(".",","); }]
  ].filter(function(x){ return x[1].length; });
  if(!L.length) return '';
  return '<section class="card ldr ldr-b"><div class="card-head"><h2>Leader</h2></div><div class="ldr-grid">'
    +L.map(function(x){ var f=x[1][0], rest=x[1].slice(1);
      return '<div class="ldr-c"><span class="ldr-lab">'+x[0]+(pz.pres&&x[0]==="Presenze"?'<i class="pz-i">parziali</i>':'')+'</span><button type="button" class="ldr-1" data-player="'+f.p.id+'"><b class="num">'+x[2](f.v)+'</b><span class="ellipsis">'+esc(nm(f.p))+'</span></button><div class="ldr-rs">'
        +rest.map(function(o){ return '<button type="button" class="ldr-r" data-player="'+o.p.id+'"><span class="ellipsis">'+esc(nm(o.p))+'</span><span class="num">'+x[2](o.v)+'</span></button>'; }).join("")+'</div></div>'; }).join("")
+'</div></section>'; }
function teamCards(tid){
  /* ordine: prima quello che cambia ogni settimana (forma, calendario, serie), poi proiezione e leader, in fondo andamento e campo */
  var my=me(), out='';
  out+=formCard(tid);
  if(tid!==my){
    /* la prossima partita della squadra che stai guardando (per la tua squadra c'è già in Home; se è contro la tua, c'è già nel riquadro sotto) */
    var nx=S.matches.filter(function(m){return involves(m,tid)&&!played(m);}).sort(sortMatches)[0];
    if(nx&&!involves(nx,my)) out+='<section class="card flush"><div class="card-head" style="padding:10px 6px 4px"><h2>Prossima partita</h2><span class="meta">'+nx.round+'ª giornata</span></div><div class="list">'+boardRow(nx)+'</div></section>';
    var ms=S.matches.filter(function(m){return involves(m,my)&&involves(m,tid);}).sort(sortMatches);
    if(ms.length) out+='<section class="card flush"><div class="card-head" style="padding:10px 6px 4px"><h2>Contro '+esc(tname(my))+'</h2><span class="meta">andata e ritorno</span></div><div class="list">'+ms.map(boardRow).join("")+'</div></section>';
  }
  /* telefono: per importanza (forma, prossime partite, leader, serie, andamento, proiezione, campo); sul computer com'era */
  var dk=document.documentElement.classList.contains("dk"), and='<section class="card"><div class="card-head"><h2>Andamento</h2><span class="meta">posizione dopo ogni giornata</span></div>'+andStrip(tid)+posChart(tid,true)+'</section>';
  out+=dk?teamCalCard(tid)+streakCard(tid)+prjTeamCard(tid)+leadersCard(tid)+and+campoCard(tid)
         :teamCalCard(tid)+leadersCard(tid)+streakCard(tid)+and+prjTeamCard(tid)+campoCard(tid);
  return '<div class="two">'+out+'</div>';
}

