/* ---------- classifica ---------- */
function tcCheck(calc,imp){
  if(!imp.length||!S.imported||!S.imported.round) return null; var L=lastPlayedRound();
  if(+S.imported.round!==L) return {state:"old",round:+S.imported.round};
  var by={}; calc.forEach(function(r){ by[r.id]=r; }); var diffs=[];
  imp.forEach(function(r){ var c=by[r.id]; if(!c){ return; } var parts=[];
    if(+c.pts!==+r.pts) parts.push(["pts",c.pts,r.pts]); if(+c.g!==+r.g) parts.push(["g",c.g,r.g]); if(+c.gf!==+r.gf||+c.gs!==+r.gs) parts.push(["gol",c.gf+"–"+c.gs,r.gf+"–"+r.gs]);
    if(parts.length) diffs.push({id:r.id, a:parts.map(function(p){ return p[0]==="pts"?p[1]+" pt":p[0]==="g"?p[1]+" partite":"gol "+p[1]; }).join(", "), b:parts.map(function(p){ return p[0]==="pts"?p[2]+" pt":p[0]==="g"?p[2]+" partite":"gol "+p[2]; }).join(", ")}); });
  return {state:diffs.length?"diff":"ok", round:L, diffs:diffs}; }
/* ---------- classifica: casa / trasferta / ultime 5 ---------- */
var clsScope="all";
var SCOPE_MENU={all:"Totale",home:"Casa",away:"Trasferta",last5:"Forma"};
/* tocco su Punti / Attacco / Difesa: si apre sotto un piccolo menu per scegliere la divisione */
function clsUpdate(fn){
  var app=$("app"), main=app.querySelector(".cls-main"), sr=app.querySelector(".srt-row");
  if(tab!=="classifica"||!main||!sr){ smooth(function(){ fn(); render(); }); return; }
  var old={}, crests={};
  main.querySelectorAll(".crow[data-tid]").forEach(function(r){ var t=r.getAttribute("data-tid"); old[t]=r.getBoundingClientRect().top; var c=r.querySelector(".crest"); if(c) crests[t]=c; });
  fn();
  var tmp=document.createElement("div"); tmp.innerHTML=vClassifica();
  var nm=tmp.querySelector(".cls-main"), ns=tmp.querySelector(".srt-row");
  if(!nm||!ns){ render(); return; }
  /* gli stemmi già caricati si spostano nelle righe nuove: niente immagini che si ricaricano */
  nm.querySelectorAll(".crow[data-tid]").forEach(function(r){ var t=r.getAttribute("data-tid"), oc=crests[t], nc=r.querySelector(".crest"); if(oc&&nc){ nc.replaceWith(oc); delete crests[t]; } });
  /* la riga Punti / Attacco / Difesa resta la stessa: cambiano solo il pulsante acceso e la scritta a destra (così la pastiglia scivola) */
  var os=sr.querySelector(".seg"), nsg=ns.querySelector(".seg");
  if(os&&nsg){ nsg.querySelectorAll("[data-srt]").forEach(function(nb){ var ob=os.querySelector('[data-srt="'+nb.getAttribute("data-srt")+'"]'); if(ob){ ob.setAttribute("aria-pressed",nb.getAttribute("aria-pressed")); if(ob.innerHTML!==nb.innerHTML) ob.innerHTML=nb.innerHTML; } });
    while(os.nextSibling) os.nextSibling.remove(); while(nsg.nextSibling) sr.appendChild(nsg.nextSibling); segInd(sr); }
  else sr.replaceWith(ns);
  main.replaceWith(nm);
  var moved=[];
  nm.querySelectorAll(".crow[data-tid]").forEach(function(r){ var t=r.getAttribute("data-tid"); if(old[t]==null) return; var d=old[t]-r.getBoundingClientRect().top; if(Math.abs(d)>1){ r.style.transition="none"; r.style.transform="translateY("+d+"px)"; moved.push(r); } });
  if(moved.length){ void nm.offsetHeight; requestAnimationFrame(function(){ moved.forEach(function(r){ r.style.transition="transform .42s cubic-bezier(.25,.9,.3,1)"; r.style.transform=""; }); setTimeout(function(){ moved.forEach(function(r){ r.style.transition=""; }); },460); }); }
}
function closeScopeMenu(){ var m=document.querySelector(".scope-menu"), bg=document.querySelector(".scope-bg"); if(bg) bg.remove(); if(m){ m.classList.remove("in"); setTimeout(function(){ m.remove(); },180); } window.removeEventListener("scroll",closeScopeMenu); }
function openScopeMenu(btn,k){ closeScopeMenu();
  var r=btn.getBoundingClientRect(), W=196, left=Math.max(12,Math.min(innerWidth-W-12,r.left+r.width/2-W/2));
  var bg=document.createElement("div"); bg.className="scope-bg";
  bg.addEventListener("click",function(){ closeScopeMenu(); if(k!==clsSort) clsUpdate(function(){ clsSort=k; }); });
  var m=document.createElement("div"); m.className="scope-menu"; m.setAttribute("role","menu"); m.style.left=left+"px"; m.style.top=(r.bottom+8)+"px"; m.style.width=W+"px";
  m.style.transformOrigin=(r.left+r.width/2-left)+"px 0";
  m.innerHTML=["all","home","away","last5"].map(function(q){ var on=clsScope===q; return '<button type="button" role="menuitemradio" aria-checked="'+on+'" data-scopepick="'+q+'" data-srtv="'+k+'"><span>'+SCOPE_MENU[q]+'</span>'+(on?icon("check"):'')+'</button>'; }).join("");
  document.body.appendChild(bg); document.body.appendChild(m);
  requestAnimationFrame(function(){ m.classList.add("in"); });
  window.addEventListener("scroll",closeScopeMenu,{passive:true}); }
var SCOPE_LAB={all:"Totale",home:"Casa",away:"Trasferta",last5:"Forma"};
function last5Table(){
  var list=S.teams.map(function(t){
    var r={id:t.id,g:0,v:0,n:0,p:0,gf:0,gs:0,pts:0,form:[]};
    S.matches.filter(function(m){ return played(m)&&involves(m,t.id); }).sort(sortMatches).slice(-5).forEach(function(m){
      var f=+(m.homeId===t.id?m.hg:m.ag), a=+(m.homeId===t.id?m.ag:m.hg);
      r.g++; r.gf+=f; r.gs+=a;
      if(f>a){ r.v++; r.pts+=3; r.form.push("V"); } else if(f<a){ r.p++; r.form.push("P"); } else { r.n++; r.pts++; r.form.push("N"); }
    });
    return r; });
  list.sort(function(x,y){ return y.pts-x.pts || (y.gf-y.gs)-(x.gf-x.gs) || y.gf-x.gf || tname(x.id).localeCompare(tname(y.id)); });
  list.forEach(function(r,i){ r.pos=i+1; }); return list;
}
function scopeTable(sc){ var lp=lastPlayedRound()||1; return sc==="last5"?last5Table():filteredTable(1,lp,sc); }

function vClassifica(){
  var tb=currentTable(), my=me(), FN='';
  var cf=clsRange();
  var ftools='<button class="iconbtn" type="button" data-shr="t" aria-label="Condividi la classifica come immagine">'+icon("share")+'</button><button class="iconbtn" type="button" data-act="prog" aria-label="Classifica giornata per giornata">'
      +icon("clock")+'</button><button class="iconbtn arrbtn'+(showArrows()?' on':'')+'" type="button" data-act="arrows" aria-pressed="'+showArrows()+'" aria-label="'+(showArrows()?'Nascondi':'Mostra')
      +' le frecce di posizione">'+icon("updn")+'</button><button class="iconbtn'+(cf.active?' on':'')+'" type="button" data-act="clsFilter" aria-label="Filtra la classifica'
      +(cf.active?' (filtro attivo)':'')+'">'+icon("filter")+'</button>';
  var fbtn=(clsView==="squadre")?ftools:'', hasSeg=S.players.some(function(p){return p.teamId && p.teamId!==my;});
  /* con tre viste i pulsanti della classifica stanno accanto al titolo; in Marcatori e Statistiche spariscono */
  var h=hasSeg?'<div class="col" style="gap:4px">'+girSel()+'<div class="row between" style="align-items:center;gap:8px"><h1>Classifica</h1><span class="cls-tools hdr'+(clsView==="squadre"?'':' off')+'">'+ftools+'</span></div></div>':header("Classifica",1);
  if (hasSeg){
    h+='<div class="seg" role="group" aria-label="Classifica"><button type="button" data-cls="squadre" aria-pressed="'+(clsView==="squadre")+'">Squadre</button><button type="button" data-cls="marcatori" aria-pressed="'+(clsView==="marcatori")+'">Marcatori</button><button type="button" data-cls="stats" aria-pressed="'+(clsView==="stats")+'">Statistiche</button>'+'</div>';
    fbtn='';
    if (clsView==="marcatori") return h+vMarcatori();
    if (clsView==="stats") return h+vStats();
  } else if (clsView!=="squadre") clsView="squadre";
  if(fbtn) h+='<div class="row" style="justify-content:flex-end;margin-top:-8px">'+fbtn+'</div>';
  if (tb.rows.length<2) return h+'<div class="empty"><span class="muted">Servono almeno due squadre. Incolla la classifica in Impostazioni e le squadre si creano da sole.</span><button class="btn primary" type="button" data-go="import">'+icon("paste")+'Incolla classifica</button></div>';
  if(cf.active) h+='<div class="fchip"><span>Filtro: giornate '+cf.from+'–'+cf.to+' · '+SIDE_LAB[cf.side]+'</span><button type="button" data-act="clsReset" aria-label="Togli il filtro">'+icon("x")+'</button></div>';
  var calc=standings(), imp=importedRows();
  var chk0=(!cf.active&&clsScope==="all")?tcCheck(calc,imp):null;
  var tcOk=chk0&&chk0.state==="ok";
  var four=!cf.active&&S.matches.some(function(m){return !played(m);});
  /* con il quarto pulsante (Proiezione) i pulsanti occupano tutta la riga: la divisione scelta (Casa, Trasferta, Forma) si legge sul pulsante Punti */
  h+='<div class="srt-row"><div class="seg sm srt'+(four?' four':'')+'" role="group" aria-label="Ordina">'+[["pts","Punti"],["gf","Attacco"],["gs","Difesa"]].concat(four?[["prj","Proiezione"]]:[]).map(function(o){ var on=clsSort===o[0];
    return '<button type="button" data-srt="'+o[0]+'" aria-pressed="'+on+'"'+(o[0]==="pts"?' aria-haspopup="menu"':'')+'>'+(four&&o[0]==="pts"&&clsScope!=="all"?SCOPE_LAB[clsScope]:o[1])
        +(on&&o[0]==="pts"&&!cf.active?'<span class="srt-car">'+icon("chev")+'</span>':'')+'</button>'; }).join("")+'</div>'+(four?'':clsScope!=="all"&&!cf.active?'<span class="srt-scope">'+({home:"Casa",away:"Trasferta",last5:"Forma"})[clsScope]+'</span>':tcOk&&clsSort==="pts"?'<span class="zok" title="Uguale alla classifica di Tuttocampo dopo la '+chk0.round+'ª giornata">'+icon("check")+'Come Tuttocampo</span>':'')+'</div>';
  var CR=null;
  if (cf.active){ tb={src:"calc", rows:filteredTable(cf.from,cf.to,cf.side)}; calc=tb.rows; ZOFF=true; }
  var scoped=!cf.active&&clsScope!=="all", gen=tb;
  if (scoped){ tb={src:"calc", rows:scopeTable(clsScope)}; calc=tb.rows; ZOFF=true; }
  var chk=(!cf.active&&!CR&&!scoped)?tcCheck(calc,imp):null;
  if (chk && chk.state==="diff"){
    h+='<section class="card vdiff"><div class="row" style="gap:10px;align-items:flex-start">'+icon("alert")+'<div class="col grow" style="gap:4px"><b>Diversa da Tuttocampo</b><span class="small muted">Dopo la '+chk.round+'ª giornata la classifica calcolata dai risultati non coincide con quella di Tuttocampo (di solito per una penalizzazione o un risultato a tavolino):</span>'+chk.diffs.slice(0,6).map(function(d){ return '<span class="small"><b>'+esc(tname(d.id))+'</b> · qui '+d.a+', su Tuttocampo '+d.b+'</span>'; }).join("")+'</div></div>'+
       '<div class="seg sm" role="group" aria-label="Origine classifica" style="margin-top:10px"><button type="button" data-src="calc" aria-pressed="'+(tb.src==="calc")+'">Dai risultati</button><button type="button" data-src="imp" aria-pressed="'+(tb.src==="imp")+'">Di Tuttocampo</button></div></section>';
  }
  var forms={}; if(tb.src==="calc") calc.forEach(function(r){ forms[r.id]=(r.form||[]).slice(-5); });
  if(clsSort==="prj"&&cf.active) clsSort="pts";
  if(clsSort==="prj"){ h+='<div class="cls-main">'+prjMain()+'</div>'; }
  else {
  var sorted=clsSort!=="pts";
  if (sorted){ var k=clsSort; ZOFF=true; tb={src:tb.src, rows:tb.rows.map(function(r){ var o={}; for(var q in r) o[q]=r[q]; return o; }).sort(function(a,b){ return k==="gf"? (b.gf-a.gf||a.gs-b.gs) : (a.gs-b.gs||b.gf-a.gf); })}; tb.rows.forEach(function(r,i){ r.pos=i+1; }); }
  h+='<div class="cls-main">'+compactTable(tb,forms,true);
  /* Attacco e Difesa: il dato principale (in grassetto, subito dopo la squadra) sono i gol fatti o subiti; i punti passano tra i dati normali */
  var gk=(clsSort==="gf"||clsSort==="gs")?clsSort:null, ok2=gk==="gf"?"gs":"gf";
  if(innerWidth>=720) h+='<section class="card flush only-wide'+(gk?' wide-g':'')+'"><div class="tbl"><table><thead><tr><th>#</th><th class="name">Squadra</th>'
    +(gk?'<th>'+gk.toUpperCase()+'</th><th>'+ok2.toUpperCase()+'</th><th>DR</th><th>Pt</th><th>G</th><th>V</th><th>N</th><th>P</th>':'<th>Pt</th><th>G</th><th>V</th><th>N</th><th>P</th><th>Gol</th><th>DR</th>')
    +(tb.src==="calc"?'<th>Forma</th>':'')+'</tr></thead><tbody>'+tb.rows.map(function(r){ var dr=(+r.gf||0)-(+r.gs||0), drs=(dr>0?"+":dr<0?"−":"")+Math.abs(dr);
    return '<tr'+(r.id===my?' class="me"':'')+zAttr(r.pos)+'><td><span class="pcell"><span class="posn">'+r.pos+'</span></span></td><td class="name"><button type="button" class="tbtn" data-team="'
        +r.id+'">'+crest(r.id,30)+'<span>'+esc(tname(r.id))+'</span>'+mvHtml(r.id,r.pos)+'</button></td>'
        +(gk?'<td class="pts">'+r[gk]+'</td><td>'+r[ok2]+'</td><td>'+drs+'</td><td>'+r.pts+'</td><td>'+r.g+'</td><td>'+r.v+'</td><td>'+r.n+'</td><td>'+r.p+'</td>'
            :'<td class="pts">'+r.pts+'</td><td>'+r.g+'</td><td>'+r.v+'</td><td>'+r.n+'</td><td>'+r.p+'</td><td>'+r.gf+':'+r.gs+'</td><td>'+drs+'</td>')
        +(tb.src==="calc"?'<td><span class="fdots">'+(forms[r.id]||[]).map(function(f){return '<span class="r-'+f+'">'+f+'</span>';}).join("")+'</span></td>':'')
        +'</tr>'; }).join("")+'</tbody></table></div></section>';
  ZOFF=false; MVR=null;
  if(cf.active) h+='<span class="tiny muted">Classifica calcolata solo sulle partite dalla '+cf.from+'ª alla '+cf.to+'ª giornata, '+SIDE_LAB[cf.side]+'. Niente zone e frecce, perché non è la classifica ufficiale.</span>';
  else if(sorted) h+='<span class="tiny muted">'+(clsSort==="gf"?'Ordinata per gol fatti: il miglior attacco in cima':'Ordinata per gol subiti: la miglior difesa in cima')+'. Tocca Punti per tornare alla classifica.</span>';
  else if(scoped){ var mr=tb.rows.filter(function(r){return r.id===my;})[0], gr=gen.rows.filter(function(r){return r.id===my;})[0];
    h+='<span class="tiny muted">'+(clsScope==="last5"?'Forma: solo le ultime 5 partite di ogni squadra':clsScope==="home"?'Solo le partite giocate in casa':'Solo le partite giocate in trasferta')+(mr&&gr?': '+esc(tname(my))+' <b>'+mr.pos+'ª</b> (nella classifica vera '+gr.pos+'ª)':'')+'. Niente zone e frecce, non è la classifica ufficiale.</span>'; }
  else h+=zLegend(four&&tcOk?'<span class="zok" title="Uguale alla classifica di Tuttocampo dopo la '+chk0.round+'ª giornata">'+icon("check")+'Come Tuttocampo</span>':''), FN=forbNotes(tb.rows);
  h+='</div>';
  }
  if(tab==="classifica"&&!cf.active&&!CLS_NOPRJ) setTimeout(prjStart,80);
  if(!S.players.some(function(p){return p.teamId && p.teamId!==my;})) h+=vStats();   /* senza la scelta Squadre/Marcatori/Statistiche restano in fondo */
  h+=FN;   /* le note sulle forbici: in fondo, a margine */
  return h;
}
/* Classifica › Statistiche: solo dati di tutto il girone (quelli di una squadra stanno in Squadre) */
function vStats(){
  var h='';
  h+=liveStreaks(); h+=seasonRecords(); h+=upsets(); h+=homeFactor(); h+=goalsLeague(); h+=restCalendar();
  return h||'<p class="meta">Le statistiche compaiono dopo le prime giornate.</p>';
}
var progView="round", progRound=null;
function openProg(keep){
  var L=lastPlayedRound(); if(L<2){ toast("Serve almeno la seconda giornata"); return; }
  var r=(progRound&&progRound<=L)?progRound:L, body='';
  if(progView==="round"){
    MVR=r; var tb={src:"calc",rows:standings(r)}, forms={}; tb.rows.forEach(function(x){ forms[x.id]=(x.form||[]).slice(-5); });
    body='<div class="chips" id="progChips" role="group" aria-label="Giornata">'+Array.from({length:L},function(_,i){ var q=i+1;
      return '<button type="button" class="rchip" data-pr="'+q+'" aria-pressed="'+(q===r)+'">'+q+'</button>'; }).join("")+'</div>'+compactTable(tb,forms).replace('only-narrow','').replace(/ style="view-transition-name:[^"]*"/g,'')+zLegend();
    MVR=null;
  } else body=posGrid().replace(/^<section class="card">/,'<section class="card pg-card">');
  $("dlgBody").innerHTML='<div class="row between"><h2>Classifica nel tempo</h2><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div><div class="seg sm" role="group" aria-label="Vista"><button type="button" data-pv2="round" aria-pressed="'
      +(progView==="round")+'">Giornata per giornata</button><button type="button" data-pv2="grid" aria-pressed="'+(progView==="grid")+'">Tabellone</button></div>'+(progView==="round"?'<p class="small muted" style="margin:0">Classifica dopo la '+r+'ª giornata. Le frecce confrontano con la giornata prima.</p>':'')
      +body;
  if(!keep) showDlg();
  var pc=document.querySelector('#progChips .rchip[aria-pressed="true"]'), ps=$("progChips"); if(pc&&ps) ps.scrollLeft=pc.offsetLeft-ps.clientWidth/2+pc.clientWidth/2;
}
function posGrid(){
  var h=history(), L=h.L, my=me(); if(L<2) return '';
  var now=standings(); 
  return '<section class="card"><div class="card-head"><h2>Tabellone</h2><span class="meta">posizione dopo ogni giornata</span></div><div class="pg-wrap"><table class="pg"><thead><tr><th class="pg-n"></th>'+Array.from({length:L},function(_,i){return '<th>'+(i+1)+'</th>';}).join("")+'</tr></thead><tbody>'+now.map(function(r){ var a=h.by[r.id]||[];
    return '<tr'+(r.id===my?' class="me"':'')+'><th class="pg-n"><button type="button" class="pg-t" data-team="'+r.id+'">'+crest(r.id,18)+'<span>'+esc(tname(r.id))+'</span></button></th>'+a.map(function(x){ var z=zoneOf(x.pos);
    return '<td'+(z?' style="--zc:var(--z-'+z+')" class="z"':'')+'>'+x.pos+'</td>'; }).join("")+'</tr>'; }).join("")+'</tbody></table></div></section>';
}
function clsFull(){ try { return localStorage.getItem("baggese-clsfull")==="1"; } catch(e){ return false; } }
function compactTable(tb,forms,sortable){
  var my=me(), th=function(k,l){ return sortable?'<button type="button" class="th'+(clsSort===k?' on':'')+'" data-srth="'+k+'" aria-pressed="'+(clsSort===k)+'" aria-label="Ordina per '+(k==="gf"?'gol fatti':k==="gs"?'gol subiti':'punti')+'">'+l+'</button>':'<span>'+l+'</span>'; };
  var gonly=sortable&&(clsSort==="gf"||clsSort==="gs"), vns=!gonly&&sortable&&(clsScope==="home"||clsScope==="away");   /* Attacco e Difesa: solo gol fatti, gol subiti e differenza reti */
  /* vista semplice (differenza reti e punti) o dettagliata (anche giocate, gol fatti e subiti): si sceglie col tasto Dettagli */
  var full=clsFull(), tog=sortable&&!gonly&&!vns&&!document.documentElement.classList.contains("dk");
  return '<section class="card flush only-narrow'+(sortable&&clsSort!=="pts"?' srt-'+clsSort:'')+(vns?' vns':'')+(gonly?' gonly':'')+(full?' full':'')+'"><div class="ct-head"><span>#</span><span class="ct-sq">Squadra'
    +(tog?'<button type="button" class="ct-full" data-act="clsFull" aria-pressed="'+full+'" aria-label="'+(full?'Classifica semplice':'Classifica dettagliata')+'">'+icon("table")+'Dettagli</button>':'')+'</span>'+(gonly?(clsSort==="gs"?th("gs","GS")+th("gf","GF"):th("gf","GF")+th("gs","GS"))+'<span>DR</span>':(vns?'<span>V</span><span>N</span><span>S</span>':'<span>G</span>')+th("gf","GF")+th("gs","GS")+(vns?'':'<span>DR</span>')+th("pts","Pt"))+'</div><div class="list">'+tb.rows.map(function(r){
    var dr=(+r.gf||0)-(+r.gs||0), f=forms[r.id]||[];
    return '<div class="crow'+(r.id===my?' me':'')+'" data-tid="'+r.id+'"'+zAttr(r.pos)+'><button type="button" class="crow-main" data-exp="1" aria-expanded="false" aria-label="'
        +esc(r.pos+'° '+tname(r.id)+', '+r.pts+' punti')+'"><span class="pcell"><span class="posn">'+r.pos+'</span></span><span class="nm">'+crest(r.id,24)+'<span class="tn">'
        +esc(tname(r.id))+'</span>'+mvHtml(r.id,r.pos)+'</span>'+(gonly?(clsSort==="gs"?'<span class="c gsc">'+r.gs+'</span><span class="c gfc">'+r.gf+'</span>':'<span class="c gfc">'+r.gf+'</span><span class="c gsc">'+r.gs+'</span>')
        +'<span class="c dr">'+(dr>0?'+':dr<0?'−':'')+Math.abs(dr)+'</span>':(vns?'<span class="c">'+r.v+'</span><span class="c">'+r.n+'</span><span class="c">'+r.p+'</span>':'<span class="c">'+r.g+'</span>')+'<span class="c gfc">'+r.gf+'</span><span class="c gsc">'
        +r.gs+'</span>'+(vns?'':'<span class="c dr">'+(dr>0?'+':dr<0?'−':'')+Math.abs(dr)+'</span>')+'<span class="pts">'+r.pts+'</span>')
        +'</button><div class="crow-det"><span class="box"><b>'+r.v+'</b> V · <b>'+r.n+'</b> N · <b>'+r.p+'</b> P</span><span class="box">Gol <b>'+r.gf+'</b> fatti · <b>'+r.gs+'</b> subiti</span>'+prevLabel(r.id,r.pos)+''+(f.length?'<span class="box fdots">'+f.map(function(x){return '<span class="r-'+x+'">'+x+'</span>';}).join("")+'</span>':'')
        +'<button type="button" class="linkbtn" data-team="'+r.id+'">Scheda squadra</button></div></div>';
  }).join("")+'</div></section>';
}
function mkGroup(){ try { return localStorage.getItem("baggese-mkgroup")==="1"; } catch(e){ return false; } }
var MK_ALL=false, MK_F="all", MK_T=null;   /* Marcatori: tutti o solo i primi 40; filtro: tutti, una squadra (MK_T), solo gol su azione */
function vMarcatori(){
  var st=playerStats(), my=me(), dk=document.documentElement.classList.contains("dk");
  if(dk) MK_F="all";
  if(MK_F==="team"&&!team(MK_T)) MK_F="all";
  var T=MK_F==="team"?MK_T:null;
  /* rigori segnati e gol dell'ultima giornata giocata (dai marcatori delle partite) */
  var lastR=0, pen={}, nowG={}, nOg=0, nPen=0, nG=0;
  S.matches.forEach(function(m){ if(played(m)&&+m.round>lastR) lastR=+m.round; });
  S.matches.forEach(function(m){ if(!played(m)) return; nG+=T?(m.homeId===T?+m.hg:m.awayId===T?+m.ag:0):(+m.hg)+(+m.ag);
    (m.scorers||[]).forEach(function(x){ if(x.og){ if(!T||x.teamId===T) nOg++; return; } if(!x.playerId) return;
      if(x.pen){ pen[x.playerId]=(pen[x.playerId]||0)+1; if(!T||x.teamId===T) nPen++; } if(+m.round===lastR) nowG[x.playerId]=(nowG[x.playerId]||0)+1; }); });
  var val=function(p){ var g=st[p.id].gol; return MK_F==="az"?Math.max(0,g-(pen[p.id]||0)):g; };
  var list=S.players.filter(function(p){ return val(p)>0 && (!T||pTeam(p)===T); }).sort(function(a,b){return val(b)-val(a) || a.name.localeCompare(b.name);});
  /* filtro: Tutti · una squadra (si sceglie dall'elenco) · Su azione */
  var tl=S.teams.slice().sort(function(a,b){ return (b.id===my)-(a.id===my) || tname(a.id).localeCompare(tname(b.id)); });
  var flt=dk?'':'<div class="seg sm mk-flt" role="group" aria-label="Quali marcatori"><button type="button" data-act="mkF" data-f="all" aria-pressed="'+(MK_F==="all")+'">Tutti</button>'
    +'<button type="button" class="mk-tb" tabindex="-1" aria-hidden="true" aria-pressed="'+(MK_F==="team")+'"><span>'+esc(tname(T||my))+'</span>'+icon("chev")+'</button>'
    +'<button type="button" data-act="mkF" data-f="az" aria-pressed="'+(MK_F==="az")+'">Su azione</button>'
    +'<select class="mk-ts" data-mkteam="1" aria-label="Marcatori di una squadra">'+(T?'':'<option value="" selected disabled>Scegli la squadra</option>')
    +tl.map(function(t){ return '<option value="'+t.id+'"'+(t.id===T?' selected':'')+'>'+esc(tname(t.id))+'</option>'; }).join("")+'</select></div>';
  if(!list.length) return flt+'<div class="empty"><span class="muted">Nessun marcatore ancora.</span></div>';
  var note='<span class="tiny muted">Gol dalle schede dei giocatori. Possono mancare autoreti o reti non attribuite. Tocca un nome per la scheda del giocatore.</span>';
  var rank=0, prev=null, mx=st[list[0].id].gol, rk=list.map(function(p,i){ var g=val(p); if(g!==prev){ rank=i+1; prev=g; } return rank; });
  if(dk) /* computer: elenco su due colonne, com'era */
    return '<section class="card flush"><div class="list">'+list.slice(0,40).map(function(p,i){ var g=st[p.id].gol, t=pTeam(p);
      return '<div class="mk'+(t===my?' me':'')+'"><span class="posn" style="text-align:center">'+rk[i]+'</span><span class="who"><button type="button" class="plink ellipsis" data-player="'
        +p.id+'">'+esc(p.name)+'</button><span class="tm">'+crest(t,20)+'<span>'+esc(tname(t))+'</span></span><span class="bar"><i style="width:'+Math.round(g/mx*100)+'%"></i></span></span><span class="pts">'
        +g+'</span></div>'; }).join("")+'</div></section>'+note;
  /* telefono: podio con i primi tre, una riga coi numeri, poi gli altri raggruppati per gol in un elenco semplice */
  var pod=list.slice(0,3), cut=MK_ALL?list.length:Math.min(40,list.length), hi=function(t){ return t===my&&!T?' me':''; };
  while(cut<list.length && val(list[cut])===val(list[cut-1])) cut++;
  var up=function(id){ return nowG[id]?'<i class="mk-up" title="Gol nella '+lastR+'ª giornata">+'+nowG[id]+'</i>':''; };
  var h=flt+'<section class="card mk-pod">'+[1,0,2].filter(function(i){ return pod[i]; }).map(function(i){ var p=pod[i], t=pTeam(p), n=MK_F==="az"?0:pen[p.id];
      return '<button type="button" class="mk-pc r'+Math.min(rk[i],3)+hi(t)+'" data-player="'+p.id+'" aria-label="'+esc(rk[i]+'° '+p.name+', '+tname(t)+', '+val(p)+' gol')+'">'
        +crest(t,i?38:48)+'<span class="mk-gr"><b class="mk-g">'+val(p)+'</b>'+up(p.id)+'</span><span class="mk-nm">'+esc(p.name)+'</span><span class="mk-tm">'+esc(tname(t))+(n?' · '+n+' rig.':'')+'</span><span class="mk-step">'+rk[i]+'°</span></button>'; }).join("")+'</section>';
  h+='<p class="mk-sum">'+[[nG,"gol"],[list.length,MK_F==="az"?"in gol su azione":"marcatori"],[nPen,"su rigore"]].concat(T&&!nOg?[]:[[nOg,T?"autogol a favore":"autogol"]]).map(function(o){
      return '<span><b>'+o[0]+'</b> '+o[1]+'</span>'; }).join('<i>·</i>')+'</p>';
  var rest=list.slice(pod.length,cut);
  /* gli altri: una tabella ordinata come la classifica (posizione, stemma, giocatore e squadra, gol);
     con «Raggruppa» posizione e gol si scrivono una volta sola per tutti quelli a pari gol */
  var grp=mkGroup(), row=function(p,k,cls){ var t=pTeam(p), g=val(p), r=rk[k+pod.length];
      return '<button type="button" class="'+cls+hi(t)+'" data-player="'+p.id+'" aria-label="'+esc(r+'° '+p.name+', '+tname(t)+', '+g+' gol')+'">'+(cls==="mk-r"?'<span class="mk-p">'+r+'</span>':'')+crest(t,24)
        +'<span class="mk-w"><b>'+esc(p.name)+'</b><span>'+esc(tname(t))+'</span></span><span class="mk-u">'+(nowG[p.id]?'+'+nowG[p.id]:'')+'</span>'+(cls==="mk-r"?'<span class="mk-v">'+g+'</span>':'')+'</button>'; };
  if(rest.length){
    h+='<section class="card flush mk-tab'+(T?' mk-t':'')+(grp?' mk-grp':'')+'"><div class="mk-h"><span>#</span><span></span><span class="ct-sq">Giocatore<button type="button" class="ct-full" data-act="mkGrp" aria-pressed="'+grp+'" aria-label="'+(grp?'Una riga per giocatore':'Raggruppa per numero di gol')+'">Raggruppa</button></span><span></span><span>Gol</span></div>';
    if(!grp) h+=rest.map(function(p,k){ return row(p,k,"mk-r"); }).join("");
    else { var gs=[]; rest.forEach(function(p,k){ var g=val(p); if(!gs.length||gs[gs.length-1].g!==g) gs.push({g:g,r:rk[k+pod.length],ps:[]}); gs[gs.length-1].ps.push([p,k]); });
      h+=gs.map(function(G){ return '<div class="mk-gp'+(G.ps.length>1?' multi':'')+'"><span class="mk-p">'+G.r+'</span><div class="mk-rows">'+G.ps.map(function(x){ return row(x[0],x[1],"mk-r2"); }).join("")
        +'</div><span class="mk-v"><b>'+G.g+'</b></span></div>'; }).join(""); }
    h+='</section>'; }
  if(cut<list.length) h+='<button type="button" class="btn mk-more" data-act="mkAll">Mostra tutti ('+(list.length-cut)+' giocatori in più)</button>';
  else if(MK_ALL&&list.length>40) h+='<button type="button" class="btn mk-more" data-act="mkAll">Mostra solo i primi</button>';
  var keys=[];
  if(lastR&&Object.keys(nowG).length) keys.push('<i class="mk-up">+1</i> gol nella '+lastR+'ª giornata');
  if(MK_F==="az") keys.push('Su azione: senza i gol su rigore');
  if(keys.length) h+='<span class="tiny muted mk-key">'+keys.join('<i class="mk-dot">·</i>')+'</span>';
  return h+note;
}

