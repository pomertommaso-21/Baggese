/* ---------- match editor ---------- */
function openMatch(id){
  var m = id ? S.matches.filter(function(x){return x.id===id;})[0] : null;
  var my=me();
  var draft = m ? JSON.parse(JSON.stringify(m)) : {id:null, round:"", date:"", time:"", homeId:my, awayId:"", hg:"", ag:"", scorers:[], cards:[]};
  draft.scorers=draft.scorers||[]; draft.cards=draft.cards||[]; draft.pens=draft.pens||[];
  openMatch.draft=draft;
  drawMatch();
  showDlg();
}
function drawMatch(){
  var d=openMatch.draft, my=me();
  var teams=S.teams.slice().sort(byName);
  function opts(sel){ return '<option value="">Scegli…</option>'+teams.map(function(t){return '<option value="'+t.id+'"'+(t.id===sel?' selected':'')+'>'+esc(t.name)+'</option>';}).join(""); }
  var pOpts=function(sel){ return '<option value="">Giocatore…</option>'+S.players.filter(function(p){return pTeam(p)===my;}).sort(function(a,b){return (+a.num||99)-(+b.num||99);}).map(function(p){return '<option value="'+p.id+'"'+(p.id===sel?' selected':'')+'>'+esc((p.num?p.num+" · ":"")+p.name)+'</option>';}).join(""); };
  var mine=d.homeId===my||d.awayId===my;
  var h='<div class="row between"><h2>'+(d.id?'Partita':'Nuova partita')+'</h2><button class="btn" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>';
  var tm=d.id?tcItem("matches",d.id):null, cur=d.id?S.matches.filter(function(x){return x.id===d.id;})[0]:null;
  if(tm&&cur&&tcDiffers(tm,cur,["pens"])) h+='<div class="tc-note"><span>Hai modificato questa partita · su Tuttocampo <b class="num">'+(tm.hg!==""&&tm.hg!=null?esc(tm.hg)+'–'+esc(tm.ag):'da giocare')+'</b></span><button class="btn sm" type="button" data-act="tcRestoreM">Usa il dato di Tuttocampo</button></div>';
  h+='<div class="grid3"><label class="f">Giornata<input id="mRound" type="number" min="1" max="40" inputmode="numeric" value="'+esc(d.round)+'"></label><label class="f">Data<input id="mDate" type="date" value="'+esc(d.date)+'"></label><label class="f">Ora<input id="mTime" type="time" value="'+esc(d.time)+'"></label></div>';
  h+='<div class="grid2"><label class="f">In casa<select id="mHome">'+opts(d.homeId)+'</select></label><label class="f">In trasferta<select id="mAway">'+opts(d.awayId)+'</select></label></div>';
  h+='<div class="grid2"><label class="f">Gol casa<input id="mHg" type="number" min="0" max="30" inputmode="numeric" placeholder="–" value="'+esc(d.hg)+'"></label><label class="f">Gol trasferta<input id="mAg" type="number" min="0" max="30" inputmode="numeric" placeholder="–" value="'+esc(d.ag)+'"></label></div><span class="tiny muted">Lascia vuoti i gol se la partita è ancora da giocare.</span>';
  if (mine){
    if (!S.players.some(function(p){return pTeam(p)===my;})) h+='<div class="note">Per segnare marcatori e cartellini aggiungi prima i giocatori nella sezione Rosa.</div>';
    else {
      h+='<span class="small" style="font-weight:600">Marcatori '+esc(tname(my))+'</span>'+d.scorers.map(function(s,i){ if(sTeam(s)!==my || s.og) return '';
        return '<div class="row"><select aria-label="Marcatore" data-sc="'+i+'" class="grow">'+(s.playerId||!s.name?'':'<option value="" selected>'+esc(s.name)+'</option>')+pOpts(s.playerId)
            +'</select><input aria-label="Minuto" data-scmin="'+i+'" type="text" placeholder="Min" value="'+esc(s.min||"")+'" style="width:84px;flex:none"><button class="btn" type="button" aria-label="Rimuovi marcatore" data-scdel="'
            +i+'">'+icon("x")+'</button></div>'; }).join("")+'<button class="btn ghost" type="button" data-act="addSc">'+icon("plus")+'Marcatore</button>';
      h+='<span class="small" style="font-weight:600">Cartellini</span>'+d.cards.map(function(c,i){ return '<div class="row"><select aria-label="Giocatore ammonito o espulso" data-cd="'+i+'" class="grow">'+pOpts(c.playerId)+'</select><select aria-label="Tipo cartellino" data-cdt="'
          +i+'" style="width:110px;flex:none"><option value="y"'+(c.type!=="r"?' selected':'')+'>Giallo</option><option value="r"'+(c.type==="r"?' selected':'')+'>Rosso</option></select><button class="btn" type="button" aria-label="Rimuovi cartellino" data-cddel="'
          +i+'">'+icon("x")+'</button></div>'; }).join("")
          +'<button class="btn ghost" type="button" data-act="addCd">'+icon("plus")+'Cartellino</button>';
    }
  }
  /* rigori sbagliati: chi lo sbaglia (una delle due squadre) e, se parato, il portiere dell'altra */
  if(d.homeId&&d.awayId){
    var tOpts=function(t,sel,lab){ var ps=S.players.filter(function(p){return pTeam(p)===t;}).sort(byName), o=function(L){ return L.map(function(p){return '<option value="'+p.id+'"'+(p.id===sel?' selected':'')+'>'+esc(p.name)+'</option>';}).join(""); }, gk=ps.filter(function(p){return p.role==="Portiere";}), ot=ps.filter(function(p){return p.role!=="Portiere";});
      return '<option value="">'+lab+'</option>'+(gk.length?'<optgroup label="Portieri">'+o(gk)+'</optgroup><optgroup label="Altri giocatori">'+o(ot)+'</optgroup>':o(ps)); };
    var bothOpts=function(sel){ return '<option value="">Chi lo sbaglia…</option>'+[d.homeId,d.awayId].map(function(t){ return '<optgroup label="'+esc(tname(t))+'"><option value="t:'+t+'"'+('t:'+t===sel?' selected':'')+'>'+esc(tname(t))+' · giocatore non indicato</option>'+S.players.filter(function(p){return pTeam(p)===t;}).sort(byName).map(function(p){return '<option value="'+p.id+'"'+(p.id===sel?' selected':'')+'>'+esc(p.name)+'</option>';}).join("")
        +'</optgroup>'; }).join(""); };
    h+='<span class="small" style="font-weight:600">Rigori sbagliati</span>'+d.pens.map(function(r,i){ var st=penTeam(r), other=st?(st===d.homeId?d.awayId:d.homeId):null;
      return '<div class="pen-ed"><div class="row"><select aria-label="Chi sbaglia il rigore" data-pn="'+i+'" class="grow">'+bothOpts(r.playerId||(r.team?'t:'+r.team:''))+'</select><input aria-label="Minuto" data-pnmin="'+i+'" type="text" placeholder="Min" value="'+esc(r.min||"")+'" style="width:70px;flex:none"><button class="btn" type="button" aria-label="Rimuovi rigore" data-pndel="'+i+'">'+icon("x")+'</button></div>'
        +'<div class="row"><select aria-label="Esito" data-pnk="'+i+'" style="width:130px;flex:none"><option value="parato"'+(!r.how||r.how==="parato"?' selected':'')+'>Parato</option><option value="fuori"'+(r.how==="fuori"?' selected':'')+'>Fuori</option><option value="palo"'+(r.how==="palo"?' selected':'')+'>Palo o traversa</option><option value="sbagliato"'+(r.how==="sbagliato"?' selected':'')+'>Non indicato</option></select>'
        +(!r.how||r.how==="parato"?'<select aria-label="Portiere che para" data-pngk="'+i+'" class="grow">'+(other?tOpts(other,r.keeperId,'Parato da…'):'<option value="">Prima scegli chi lo sbaglia</option>')+'</select>':'')+'</div></div>'; }).join("")+'<button class="btn sm" type="button" data-act="addPen" style="align-self:flex-start">'+icon("plus")+'Rigore sbagliato</button>';
  }
  h+='<p class="small" id="mErr" style="color:var(--loss);margin:0" hidden></p><button class="btn primary" type="button" data-act="saveMatch">Salva</button>';
  if (d.id) h+='<div id="mDelZone"><button class="btn danger" type="button" data-act="askDelMatch" style="width:100%">Elimina partita</button></div>';
  $("dlgBody").innerHTML=h;
}
function readDraft(){
  var d=openMatch.draft;
  d.round=$("mRound").value?+$("mRound").value:""; d.date=$("mDate").value; d.time=$("mTime").value;
  d.homeId=$("mHome").value; d.awayId=$("mAway").value;
  d.hg=$("mHg").value===""?"":+$("mHg").value; d.ag=$("mAg").value===""?"":+$("mAg").value;
  document.querySelectorAll("[data-sc]").forEach(function(el){ var sc=d.scorers[+el.dataset.sc]; if(el.value){ sc.playerId=el.value; delete sc.name; } });
  document.querySelectorAll("[data-scmin]").forEach(function(el){ d.scorers[+el.dataset.scmin].min=el.value; });
  document.querySelectorAll("[data-cd]").forEach(function(el){ d.cards[+el.dataset.cd].playerId=el.value; });
  document.querySelectorAll("[data-cdt]").forEach(function(el){ d.cards[+el.dataset.cdt].type=el.value; });
  document.querySelectorAll("[data-pn]").forEach(function(el){ var r=d.pens[+el.dataset.pn], v=el.value, was=penTeam(r);
    if(/^t:/.test(v)){ r.playerId=""; r.team=v.slice(2); } else { r.playerId=v; delete r.team; }
    if(penTeam(r)!==was) r.keeperId=""; });
  document.querySelectorAll("[data-pnmin]").forEach(function(el){ d.pens[+el.dataset.pnmin].min=el.value; });
  document.querySelectorAll("[data-pnk]").forEach(function(el){ var r=d.pens[+el.dataset.pnk]; r.how=el.value; if(el.value!=="parato") r.keeperId=""; });
  document.querySelectorAll("[data-pngk]").forEach(function(el){ d.pens[+el.dataset.pngk].keeperId=el.value; });
}
function saveMatch(){
  readDraft(); var d=openMatch.draft, err=$("mErr");
  if(!d.homeId||!d.awayId){ err.textContent="Scegli entrambe le squadre."; err.hidden=false; return; }
  if(d.homeId===d.awayId){ err.textContent="Le due squadre devono essere diverse."; err.hidden=false; return; }
  if((d.hg==="")!==(d.ag==="")){ err.textContent="Inserisci i gol di entrambe le squadre, oppure lasciali vuoti tutti e due."; err.hidden=false; return; }
  if(d.tav&&(+d.hg||+d.ag||d.hg==="")) delete d.tav;   /* risultato riscritto a mano: non è più a tavolino */
  d.scorers=d.scorers.filter(function(s){return s.playerId||s.name||s.og;}); d.cards=d.cards.filter(function(c){return c.playerId;}); d.pens=(d.pens||[]).filter(function(r){return r.playerId||r.team;}); if(!d.pens.length) delete d.pens;
  if(!d.id){ d.id=uid("m"); S.matches.push(d); }
  else S.matches=S.matches.map(function(m){return m.id===d.id?d:m;});
  closeDlg(); save(); toast("Partita salvata");
}

/* carriera: le stagioni archiviate (dal 2026/27, "anno zero") più quella in corso presa dai dati dell'app */
var CARR={};
function girShort(g){ return String(g||'').replace(/\s*Categoria\s*/i,' ').replace(/^Prima\b/i,'1ª').replace(/^Seconda\b/i,'2ª').replace(/^Terza\b/i,'3ª').replace(/Lombardia\s*/i,'').replace(/Girone\s+/i,'Girone ').replace(/\s+/g,' ').trim(); }
function careerBlock(p,s){
  var cur={season:S.settings.season||'',teamId:pTeam(p),team:tname(pTeam(p)),gir:girShort(S.settings.girone),pres:s.pres||0,gol:s.gol||0,now:true};
  var rows=[cur].concat(CARR[p.id]||[]);
  var h='<div class="car"><div class="car-h"><span>Stagione</span><span></span><span class="n">Pres.</span><span class="n">Gol</span></div>'
    +rows.map(function(r){ return '<div class="car-r'+(r.now?' now':'')+'"><span class="car-s num">'+esc(r.season)+'</span><span class="car-t">'+(r.teamId?crest(r.teamId,26):'')+'<span class="col"><b class="ellipsis">'
        +esc(r.team)+'</b><span class="ellipsis">'+esc(r.gir)+'</span></span></span><span class="n num">'+(r.pres||'–')+'</span><span class="n num"><b>'+r.gol+'</b></span></div>'; }).join('');
  if(rows.length>1){ var tp=0,tg=0,tm={}; rows.forEach(function(r){ tp+=+r.pres||0; tg+=+r.gol||0; tm[r.team]=1; });
    h+='<div class="car-r tot"><span class="car-s">Totale</span><span class="car-t"><span class="col"><b>'+Object.keys(tm).length+(Object.keys(tm).length===1?' squadra':' squadre')+'</b></span></span><span class="n num">'+tp+'</span><span class="n num"><b>'+tg+'</b></span></div>'; }
  else h+='<p class="car-nt">Dal 2026/27 l’app tiene la carriera: ogni stagione e ogni cambio di squadra si aggiungono qui.</p>';
  var tms={}; rows.forEach(function(r){ tms[r.team]=1; }); var nt=Object.keys(tms).length, seas={}; rows.forEach(function(r){ seas[r.season]=1; }); var ns=Object.keys(seas).length;
  var sub=ns+(ns===1?' stagione':' stagioni')+' · '+(nt===1?esc(cur.team):nt+' squadre'), op=foldOpen("car");
  return '<div class="fold car-fd'+(op?' open':'')+'"><button type="button" class="fold-head" data-fold="car" aria-expanded="'+op+'"><span class="fold-ic">'+icon("trophy")+'</span><span class="fold-tx"><b>Carriera</b><span class="fold-sub">'+sub+'</span></span><span class="fold-chev">'+icon("chev")+'</span></button><div class="fold-body"><div class="fold-in">'+h+'</div></div></div></div>';
}
function openPlayerView(id){
  var p=S.players.filter(function(x){return x.id===id;})[0]; if(!p) return;
  var st=playerStats(), s=st[id], tid=pTeam(p), pz=parziali(tid,st), pzC=function(k){ return pz[k]?' pz':''; };
  var pa=accOf(tid);
  var h='<div class="sh-band team" style="--tbL:'+pa.l+';--tbdL:'+pa.ld+';--tbD:'+pa.d+';--tbdD:'+pa.dd+'"><div class="row between"><span class="eyebrow muted">Giocatore</span><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>';
  h+='<div class="ps-head">'+crest(tid,60,tid===me()?'lit':'')+'<div class="col grow"><h2>'+esc(p.name)+'</h2><span class="meta">'+[p.num?'Numero '+esc(p.num):'',esc(p.role||''),'<button type="button" class="plink" data-team="'+tid+'">'+esc(tname(tid))+'</button>'].filter(Boolean).join(' · ')+'</span></div></div>';
  h+='<div class="stats light"><div class="stat"><b>'+s.gol+'</b><span>Gol</span></div><div class="stat'+pzC("pres")+'"><b>'+(s.pres||'–')+'</b><span>Presenze</span></div><div class="stat'+pzC("cart")+'"><b>'+(pz.cart&&!s.y?'–':s.y)+'</b><span>Gialli</span></div><div class="stat'+pzC("cart")+'"><b>'+(pz.cart&&!s.r?'–':s.r)+'</b><span>Rossi</span></div></div>'+(pz.pres||pz.cart?'<p class="pz-p">'+(pz.pres&&pz.cart?'Presenze e cartellini':pz.pres?'Presenze':'Cartellini')+' parziali su Tuttocampo</p>':'')+'</div>';
  var pMiss=0, pSave=0; S.matches.forEach(function(m){ (m.pens||[]).forEach(function(r){ if(r.playerId===id) pMiss++; if(r.keeperId===id) pSave++; }); });
  if(pMiss||pSave) h+='<div class="pen-line">'+(pSave?'<span><b class="num">'+pSave+'</b> '+(pSave===1?'rigore parato':'rigori parati')+'</span>':'')+(pMiss?'<span><b class="num">'+pMiss+'</b> '+(pMiss===1?'rigore sbagliato':'rigori sbagliati')+'</span>':'')+'</div>';
  if(s.gol>0){
    var better=0, same=0; S.players.forEach(function(q){ if(st[q.id].gol>s.gol) better++; else if(st[q.id].gol===s.gol && q.id!==id) same++; });
    var tb=S.players.filter(function(q){return pTeam(q)===tid && st[q.id].gol>s.gol;}).length;
    h+='<div class="rank-line"><b>'+(better+1)+'°</b><span>nella classifica marcatori del girone'+(same?' (a pari merito con '+same+(same===1?' altro':' altri')+')':'')+(tb===0?'. Miglior marcatore della squadra.':', '+(tb+1)+'° in squadra.')+'</span></div>';
  }
  var ts=top11Season()[id];
  if(ts){ var tr=t11Rank(id), L=lastPlayedRound(), mv={}; (function(){ for(var r=1;r<=L;r++){ var t=top11(r); if(t&&t.mvp.p.id===id) mv[r]=1; } })();
    h+='<div class="ps-t11"><div class="ps-t11-top"><b>'+ts.n+'</b><span class="ps-t11-tx"><strong>'+(ts.n===1?'volta':'volte')+' nella Top 11 della giornata</strong><span>'+tr.pos+'° nel girone'+(tr.same?' a pari merito':'')+' · su '+L+' giornate'+(ts.mvp?' · '+(ts.mvp===1?'1&nbsp;volta':ts.mvp+'&nbsp;volte')+' migliore in&nbsp;campo':'')+'</span></span></div>'
      +'<div class="ps-t11-rs">'+ts.rs.map(function(r){ return '<button type="button" class="ps-t11-r'+(mv[r]?' mvp':'')+'" data-top11="'+r+'" aria-label="Apri la Top 11 della '+r+'ª giornata">'+r+'ª'+(mv[r]?'<i>'+icon("star")+'</i>':'')+'</button>'; }).join('')+'</div></div>'; }
  var gm=S.matches.filter(function(m){ return (m.scorers||[]).some(function(x){return x.playerId===id;}); }).sort(sortMatches);
  var att=0;
  if(gm.length){
    h+='<h3 class="eyebrow muted" style="margin-top:4px">Gol partita per partita</h3><div class="list">'+gm.map(function(m){
      var mine=m.scorers.filter(function(x){return x.playerId===id;}); att+=mine.length;
      var opp=m.homeId===tid?m.awayId:m.homeId, mins=mine.map(function(x){ return (minLabel(x)||'')+(x.pen?' rig.':''); }).filter(function(t){return t.trim();}).join(', ');
      return '<button type="button" class="gl" data-view="'+m.id+'"><span class="fx-round num">'+esc(m.round)+'</span>'+crest(opp,30)+'<span class="col"><b class="ellipsis">'+esc(tname(opp))+'</b><span class="gmin">'+(m.homeId===tid?'Casa':'Trasferta')+' · '+esc(ptsDi(m,tid))+(mins?' · '+mins:'')+'</span></span><span class="gcnt num">'+(mine.length>1?'×'+mine.length:'')+'</span></button>';
    }).join("")+'</div>';
  }
  if(s.gol>att) h+='<p class="tiny muted" style="margin:0">'+(att?'Altri ':'')+(s.gol-att)+' gol '+(s.gol-att===1?'risulta':'risultano')+' dalla scheda del giocatore senza il dettaglio della partita.</p>';
  if(!s.gol) h+='<div class="mv-empty">Nessun gol in questa stagione.</div>';
  h+=careerBlock(p,s);
  h+='<button class="btn" type="button" data-pedit="'+p.id+'">'+icon("edit")+'Modifica giocatore</button>';
  $("dlgBody").innerHTML=h; showDlg();
}
function showDlg(){ setTimeout(function(){ if(typeof segInd==="function") segInd(document); },0);
  var d=$("dlg");
  clearTimeout(closeDlg._t);
  d.classList.remove("closing");
  d.style.transform="";
  if(!d.open) d.showModal(); else if(!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){ d.classList.remove("swap");
  void d.offsetWidth;
  d.classList.add("swap");
  clearTimeout(showDlg._s);
  showDlg._s=setTimeout(function(){ d.classList.remove("swap"); },400); }
  d.scrollTop=0; }
function closeDlg(){
  var d=$("dlg"); if(!d.open) return;
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduce){ d.close(); return; }
  d.classList.add("closing"); clearTimeout(closeDlg._t);
  var fin=function(){ clearTimeout(closeDlg._t); d.removeEventListener("animationend",onEnd); d.classList.remove("closing","snap"); d.style.transform=""; d.style.removeProperty("--bd"); if(d.open) d.close(); };
  var onEnd=function(e){ if(e.target===d) fin(); };
  d.addEventListener("animationend",onEnd); closeDlg._t=setTimeout(fin,480);
}
function smooth(fn){
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(document.startViewTransition && !reduce){ try { document.startViewTransition(fn); return; } catch(e){} }
  fn();
}
function stepRound(dir){ if($("rcVp")){ rcGo(dir); return; } var rs=rounds(), i=rs.indexOf(selRound)+dir; if(i<0||i>=rs.length) return; selRound=rs[i]; render(); }
