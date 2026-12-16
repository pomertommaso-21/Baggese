/* ---------- ricerca (telefono): squadre e giocatori di tutti i gironi ----------
   La lente in alto a destra di ogni pagina apre la ricerca. Si cerca in tutti i gironi:
   il girone aperto subito, gli altri dalla copia sul telefono (o scaricati una volta sola). */
if(!IC.find) IC.find='<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>';
var RIC={q:"",gir:{},carica:{}};
function ricNorm(x){ return String(x||"").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9 ]/g," "); }
/* giocatori di un girone: nome, squadra, ruolo, gol */
function ricGiocatori(gid,d){ var gol={}; (d.matches||[]).forEach(function(m){ (m.scorers||[]).forEach(function(s){ if(s.playerId&&!s.og) gol[s.playerId]=(gol[s.playerId]||0)+1; }); });
  return (d.players||[]).filter(function(p){ return p.teamId&&p.name; }).map(function(p){ return {g:gid,id:p.id,n:p.name,t:p.teamId,r:p.role||"",gol:gol[p.id]||0,k:ricNorm(p.name+" "+(IDX[p.teamId]?tname(p.teamId):""))}; }); }
function ricPrepara(){ GIRONI.forEach(function(g){ if(RIC.gir[g.id]&&g.id!==G) return;
    if(g.id===G&&S.players.length){ RIC.gir[g.id]=ricGiocatori(g.id,S); return; }
    var raw=null; try { raw=localStorage.getItem(g.id==="O"?LS_KEY:LS_KEY+"-"+g.id); } catch(e){}
    if(raw){ try { RIC.gir[g.id]=ricGiocatori(g.id,JSON.parse(raw)); return; } catch(e){} }
    if(RIC.carica[g.id]) return; RIC.carica[g.id]=1;
    fetch(g.file).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){ RIC.gir[g.id]=ricGiocatori(g.id,d); if($("ricRes")) ricDisegna(); }).catch(function(){ RIC.carica[g.id]=0; }); }); }
function openSearch(){ RIC.q=""; ricPrepara();
  $("dlgBody").innerHTML='<div class="ric-top"><label class="ric-in">'+icon("find")+'<input id="ricIn" type="search" placeholder="Squadra o giocatore" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="search" aria-label="Cerca una squadra o un giocatore"></label>'
    +'<button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div><div id="ricRes" class="ric-res"></div>';
  $("dlg").classList.add("ric"); ricDisegna(); showDlg();
  var inp=$("ricIn"); try { inp.focus({preventScroll:true}); } catch(e){ inp.focus(); } }
function ricRiga(attr,cr,tit,sub,dx){ return '<button type="button" class="ric-r" '+attr+'>'+cr+'<span class="ric-t"><b>'+tit+'</b><small>'+sub+'</small></span>'+(dx||'')+'</button>'; }
function ricGir(gid){ var g=gir(gid); return g.cat+' '+g.area+' · '+g.name; }
function ricDisegna(){ var box=$("ricRes"); if(!box) return; var w=ricNorm(RIC.q).trim().split(/\s+/).filter(Boolean), h='';
  var hit=function(k){ return w.every(function(x){ return k.indexOf(x)>=0; }); };
  /* prima chi ha una parola che comincia così ("rossi" trova prima Rossi che Grossi) */
  var ini=function(k){ k=" "+k; return w.every(function(x){ return k.indexOf(" "+x)>=0; })?0:1; };
  if(!w.length){
    var seg=FOL.filter(function(id){ return IDX[id]; });
    if(seg.length) h+='<span class="ric-h">Le tue squadre</span>'+seg.map(function(id){ return ricRiga('data-openteam="'+id+'"',crest(id,34),esc(tname(id)),esc(ricGir(IDX[id].g))); }).join("");
    h+='<p class="ric-nota">Scrivi il nome di una squadra o di un giocatore: si cerca in tutti i '+GIRONI.length+' gironi.</p>';
    box.innerHTML=h; return; }
  /* squadre: prima quelle del girone aperto, poi le tue, poi le altre */
  var sq=Object.keys(IDX).filter(function(id){ return hit(ricNorm(tname(id)+" "+(IDX[id].name||""))); })
    .sort(function(a,b){ var pa=(IDX[a].g===G?0:FOL.indexOf(a)>=0?1:2), pb=(IDX[b].g===G?0:FOL.indexOf(b)>=0?1:2), ka=ricNorm(tname(a)), kb=ricNorm(tname(b)); return ini(ka)-ini(kb)||pa-pb||tname(a).localeCompare(tname(b)); });
  if(sq.length) h+='<span class="ric-h">Squadre</span>'+sq.slice(0,8).map(function(id){ var r=IDX[id].g===G?tableRow(id):null;
      return ricRiga('data-openteam="'+id+'"',crest(id,34),esc(tname(id)),esc(ricGir(IDX[id].g))+(r&&r.g?' · '+r.pos+'° con '+r.pts+' punti':'')); }).join("");
  var gs=[]; Object.keys(RIC.gir).forEach(function(gid){ RIC.gir[gid].forEach(function(p){ if(hit(p.k)) gs.push(p); }); });
  gs.sort(function(a,b){ return (ini(a.k)-ini(b.k))||((a.g===G?0:1)-(b.g===G?0:1))||(b.gol-a.gol)||a.n.localeCompare(b.n); });
  if(gs.length) h+='<span class="ric-h">Giocatori</span>'+gs.slice(0,14).map(function(p){ var sub=(IDX[p.t]?esc(tname(p.t)):'')+(p.r?' · '+esc(p.r.toLowerCase()):'')+(p.g!==G?' · '+esc(gir(p.g).name):'');
      return ricRiga(p.g===G?'data-player="'+p.id+'"':'data-ricp="'+p.g+'|'+p.t+'|'+p.id+'"',crest(p.t,34),esc(p.n),sub,p.gol?'<span class="ric-gol"><b class="num">'+p.gol+'</b><small>gol</small></span>':''); }).join("");
  var mancano=GIRONI.filter(function(g){ return !RIC.gir[g.id]; }).length;
  if(!sq.length&&!gs.length) h+='<p class="ric-nota">Nessuna squadra o giocatore con «'+esc(RIC.q.trim())+'»'+(mancano?' (sto ancora caricando '+mancano+(mancano===1?' girone':' gironi')+')':'')+'.</p>';
  else if(mancano) h+='<p class="ric-nota">Sto caricando '+(mancano===1?'un altro girone':mancano+' gironi')+'…</p>';
  box.innerHTML=h; }
document.addEventListener("input",function(e){ if(e.target&&e.target.id==="ricIn"){ RIC.q=e.target.value; ricDisegna(); } });
document.addEventListener("keydown",function(e){ if(e.target&&e.target.id==="ricIn"&&e.key==="Enter"){ e.preventDefault(); var f=document.querySelector("#ricRes .ric-r"); if(f) f.click(); else e.target.blur(); } });
/* giocatore di un altro girone: si passa a quel girone, si apre la sua squadra e poi la sua scheda */
document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest("[data-ricp]"); if(!b) return; e.preventDefault(); e.stopPropagation();
  var a=b.getAttribute("data-ricp").split("|"); if(tab!=="rosa") navPush("rosa"); closeDlg();
  switchGirone(a[0],function(){ smooth(function(){ rosaTeam=a[1]; tab="rosa"; render(); window.scrollTo(0,0); }); setTimeout(function(){ openPlayerView(a[2]); },520); }); },true);
$("dlg").addEventListener("close",function(){ this.classList.remove("ric"); });
/* la lente: in alto a destra di ogni pagina (sul computer c'è già la ricerca nella barra laterale) */
function ricLente(){ if(document.documentElement.classList.contains("dk")) return; var v=document.querySelector("#app>.view"); if(!v||v.querySelector(":scope>.ric-b")) return;
  var b=document.createElement("button"); b.type="button"; b.className="ric-b"; b.setAttribute("data-act","cerca"); b.setAttribute("aria-label","Cerca una squadra o un giocatore"); b.innerHTML=icon("find"); v.insertBefore(b,v.firstChild);
  if(tab==="home"&&!v.querySelector(":scope>.set-b")){ var g=document.createElement("button"); g.type="button"; g.className="set-b"; g.setAttribute("data-act","openSet"); g.setAttribute("aria-label","Impostazioni"); g.innerHTML=icon("gear"); v.insertBefore(g,v.firstChild); } }
render=(function(orig){ return function(){ var r=orig.apply(this,arguments); ricLente(); return r; }; })(render);
