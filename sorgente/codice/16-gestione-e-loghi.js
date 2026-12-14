/* ---------- gestione ---------- */
function gDet(k,title,sub){ return '<details class="gdet" data-gk="'+k+'"'+(GOPEN[k]?' open':'')+'><summary>'+gIc(k)+'<span><b>'+title+'</b><span class="meta">'+sub+'</span></span>'+icon("right")+'</summary><div class="gdet-body">'; }
var GOPEN={};
/* versione nuova: icona colorata accanto a ogni voce, come nelle Impostazioni dell'iPhone (nella classica non c'è) */
var GIC={look:["#FF2D55",'<rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 7h6M9 11h6"/>'],tema:["#5E5CE6",'<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15z" fill="currentColor"/>'],riq:["#30B0C7",'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 10h16M10 10v10"/>'],
  tocchi:["#8E8E93",'<path d="M9 11V5.5a1.5 1.5 0 0 1 3 0V11m0-1V8.5a1.5 1.5 0 0 1 3 0V11m0-1a1.5 1.5 0 0 1 3 0v4a6 6 0 0 1-6 6h-1a5 5 0 0 1-4.3-2.4L4.5 14a1.5 1.5 0 0 1 2.5-1.6L9 15"/>'],dati:["#34C759",'<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4"/>'],mod:["#FF9F0A",'<path d="M4 20h4L19 9l-4-4L4 16z"/>'],
  sync:["#34C759",'<path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/>'],add:["#0A84FF",'<path d="M12 5v14M5 12h14"/>'],import:["#0A84FF",'<rect x="6" y="5" width="12" height="15" rx="2"/><path d="M9 5V3h6v2"/>'],
  code:["#AF52DE",'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4"/>'],backup:["#AF52DE",'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'],teams:["#FF453A",'<path d="M12 3 5 5.6v5.2c0 4.5 3 8.3 7 10.2 4-1.9 7-5.7 7-10.2V5.6z"/>'],set:["#FF453A",'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>']};
function gIc(k){ if(!N3()||!GIC[k]) return ''; return '<span class="n3-ic" style="background:'+GIC[k][0]+'"><svg viewBox="0 0 24 24" aria-hidden="true">'+GIC[k][1]+'</svg></span>'; }
/* Gestione › Aspetto: grandezza del riquadro della giornata (Partite › Per giornata) */
var RK_OPTS=[["auto","Automatico",null],["s","Compatto",.9],["m","Normale",1.05],["l","Grande",1.25]];
function rkPicker(){ var sv=rkSaved(), cur="auto"; RK_OPTS.forEach(function(o){ if(o[2]!=null&&sv!=null&&Math.abs(o[2]-sv)<.02) cur=o[0]; });
  return '<div class="col rkp" style="gap:8px"><b>Riquadro della giornata</b><div class="seg sm" role="group" aria-label="Riquadro della giornata">'
    +RK_OPTS.map(function(o){ return '<button type="button" data-rk="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+o[1]+'</button>'; }).join('')+'</div></div>'; }
function sgRow(attr,title,sub,right,ik){ return '<button type="button" class="srow" '+attr+'>'+(ik?gIc(ik):'')+'<span class="col grow" style="gap:2px"><b>'+title+'</b>'+(sub?'<span class="meta">'+sub+'</span>':'')+'</span>'+(right||'')+icon("right")+'</button>'; }
function vGestione(){
  var h=header("Impostazioni",S.settings.season), my=me();
  /* la tua squadra */
  h+='<section class="card sg"><button type="button" class="srow gme" data-act="follow">'+crest(my,40)+'<span class="col grow" style="gap:2px"><b>'+esc(tname(my))+'</b><span class="meta">'+(FOL.length>1?'Segui '+FOL.length+' squadre':'La tua squadra')+'</span></span><span class="sg-v">Cambia</span>'+icon("right")+'</button></section>';
  /* aspetto */
  var th=getTheme();
  var lk=hasLook()?'<div class="srow col">'+gIc("look")+'<b>Versione dell’app</b><div class="seg sm" role="group" aria-label="Versione dell’app">'+[['nuova','Nuova'],['classica','Classica']].map(function(o){ return '<button type="button" data-look="'+o[0]+'" aria-pressed="'+((N3()?'nuova':'classica')===o[0])+'">'+o[1]+'</button>'; }).join('')+'</div></div>':'';
  h+='<span class="sg-h">Aspetto</span><section class="card sg">'+lk+'<div class="srow col">'+gIc("tema")+'<b>Tema</b><div class="seg sm" role="group" aria-label="Tema">'+[['auto','Automatico'],['light','Chiaro'],['dark','Scuro']].map(function(o){ return '<button type="button" data-themeset="'+o[0]+'" aria-pressed="'+(th===o[0])+'">'+o[1]+'</button>'; }).join('')
      +'</div></div><div class="srow col">'+gIc("riq")+rkPicker()+'</div></section><span class="sg-f">'+(hasLook()?'Versione: puoi tornare a quella classica quando vuoi. ':'')+'Riquadro della giornata: la misura delle partite in Partite › Per giornata. Automatico si adatta al tuo schermo.</span>';
  var tp=typeof TAPDBG!=="undefined"&&TAPDBG&&TAPDBG.on;
  h+='<section class="card sg"><div class="srow">'+gIc("tocchi")+'<span class="col grow" style="gap:2px"><b>Prova dei tocchi</b><span class="meta">Mostra in basso cosa arriva quando tocchi mentre la pagina scorre</span></span><button type="button" class="tgl" data-act="tapdbg" role="switch" aria-checked="'+tp+'" aria-label="Prova dei tocchi"><i></i></button></div></section>';
  /* dati */
  var up=S.updatedAt?new Date(S.updatedAt).toLocaleDateString("it-IT",{day:"numeric",month:"long"}):"";
  h+='<span class="sg-h">Dati del girone</span><section class="card sg"><div class="srow">'+gIc("dati")+'<span class="col grow" style="gap:2px"><b>'+(up?'Aggiornati il '+up:'Non ancora aggiornati')+'</b><span class="meta">'+esc(girLabel(G))+'</span></span>'+(mode==="local"?'<button class="btn sm" type="button" data-act="refresh">Controlla</button>':'')+'</div>';
  var foot='I dati li aggiorna Claude quando gli scrivi “aggiorna tutto”: l’app li scarica da sola.';
  if(mode==="local"){ var ne=edCount(), ke=keepEdits();
    h+='<div class="srow">'+gIc("mod")+'<span class="col grow" style="gap:2px"><b>Le mie modifiche vincono</b><span class="meta">'+(ne?ne+(ne===1?' modifica tua':' modifiche tue')+' in questo girone':'Nessuna modifica tua in questo girone')
        +'</span></span><button type="button" class="tgl" data-act="keepEdits" role="switch" aria-checked="'+ke+'" aria-label="Le mie modifiche vincono su Tuttocampo"><i></i></button></div>';
    if(ne) h+=sgRow('data-act="tcSync"','Sincronizza con Tuttocampo','Rimette i dati di Tuttocampo al posto delle tue modifiche','','sync');
    foot=(ke?'Quando arrivano dati nuovi, quello che hai cambiato tu resta com’è; il dato di Tuttocampo viene comunque salvato da parte. ':'Le tue modifiche vengono sostituite dai dati di Tuttocampo a ogni aggiornamento. ')+foot; }
  h+='</section><span class="sg-f">'+foot+'</span>';
  /* modifica a mano */
  h+='<span class="sg-h">Modifica a mano</span><section class="card flush sg gdets">';
  h+='<button type="button" class="srow" data-new="1">'+gIc("add")+'<b class="grow">Aggiungi una partita</b>'+icon("right")+'</button>';
  h+='<button type="button" class="srow" data-player="new">'+gIc("add")+'<b class="grow">Aggiungi un giocatore</b>'+icon("right")+'</button>';
  h+=gDet("import","Incolla risultati e classifica","Dal comunicato o da Tuttocampo")+'<p class="small muted" style="margin:0">Apri il comunicato del giovedì della Delegazione di Milano oppure la pagina del girone su Tuttocampo, seleziona tutto (Ctrl+A), copia e incolla qui sotto. Vengono presi solo i dati del tuo girone.</p>'
      +(S.settings.tcLink?'<a class="btn" href="'+esc(S.settings.tcLink)+'" target="_blank" rel="noopener">Apri la pagina su Tuttocampo</a>':'')+'<label class="f">Testo copiato<textarea id="pasteBox" placeholder="Incolla qui il testo della pagina"></textarea></label><div class="grid2"><label class="f">Cosa contiene<select id="pasteMode"><option value="auto">Riconosci da solo</option><option value="res">Risultati o calendario</option><option value="tab">Classifica</option></select></label><label class="f">Giornata, se non indicata<input id="pasteRound" type="number" min="1" max="40" inputmode="numeric" placeholder="Es. 10"></label></div><button class="btn dark" type="button" data-act="parse">Analizza il testo</button><div id="preview"></div></div></details>';
  h+='</section>';
  /* copia e ripristino */
  h+='<span class="sg-h">Copia e ripristino</span><section class="card flush sg gdets">';
  h+=gDet("code","Codice delle impostazioni","Squadre seguite, tema e preferenze")+'<div class="row" style="gap:8px"><button class="btn sm" type="button" data-act="bkCopy">Copia il codice</button><button class="btn sm" type="button" data-act="bkRestore">Ripristina</button></div><span class="tiny muted">Salva il codice in Note: se cambi iPhone o rimetti l’app sulla Home, con “Ripristina” torna tutto com’era.</span></div></details>';
  h+=gDet("backup","File con tutti i dati","Scarica o ripristina da file")+'<p class="small muted" style="margin:0">Scarica tutti i dati in un file e ripristinali quando vuoi.</p><div class="row" style="flex-wrap:wrap">'
      +((downloads||mode==="local")?'<button class="btn" type="button" data-act="backup">Scarica copia</button>':'')+(mode==="local"?'<button class="btn" type="button" data-act="reseed">Ricarica data.json</button>':'')
      +'<label class="btn" for="restoreFile" style="cursor:pointer">Ripristina da file</label><input id="restoreFile" class="sr" type="file" accept=".json,application/json"></div><div id="restoreConfirm"></div></div></details>';
  h+='</section>';
  /* cose che si usano di rado: in fondo */
  h+='<span class="sg-h">Girone e squadre</span><section class="card flush sg gdets">';
  h+=gDet("teams","Squadre, colori e stemmi","Nomi, maglie e loghi")+'<p class="small muted" style="margin:0">Ogni squadra ha due colori e un disegno di maglia, usati per la maglietta nelle rose (e per lo stemma, se manca quello vero). Puoi cambiarli o caricare il logo vero: viene ridimensionato e messo nella stessa cornice tonda di tutti gli altri.</p><div class="list">'+S.teams.slice().sort(byName).map(function(t){ var k=kit(t.id);
    return '<div class="team-edit">'+crest(t.id,48)+'<input aria-label="Nome squadra" data-rename="'+t.id+'" value="'+esc(t.name)+'"><div class="ctrls"><input type="color" aria-label="Colore principale di '
        +esc(t.name)+'" data-kc1="'+t.id+'" value="'+k.c1+'"><input type="color" aria-label="Secondo colore di '+esc(t.name)+'" data-kc2="'+t.id+'" value="'+k.c2+'"><select aria-label="Disegno della maglia di '
        +esc(t.name)+'" data-kpat="'+t.id+'">'+PATS.map(function(p){return '<option value="'+p[0]+'"'+(p[0]===k.pat?' selected':'')+'>'+p[1]+'</option>';}).join("")+'</select><label class="btn sm" for="logo_'
        +t.id+'">Carica logo</label><input class="sr" id="logo_'+t.id+'" type="file" accept="image/*" data-logo="'+t.id+'">'+(LOGOS[t.id]?'<button class="btn sm" type="button" data-unlogo="'+t.id+'">Togli logo</button>':'')
        +'<button class="btn sm danger" type="button" aria-label="Elimina '+esc(t.name)+'" data-delteam="'+t.id+'"'+(t.id===me()?' disabled':'')+'>'+icon("x")+'</button></div></div>'; }).join("")+'</div><form class="row" id="addTeamForm"><input id="newTeam" aria-label="Nuova squadra" placeholder="Nome nuova squadra"><button class="btn" type="submit">'+icon("plus")+'Aggiungi</button></form><div id="delTeamConfirm"></div></div></details>';
  h+=gDet("set","Stagione e girone","Nome del campionato e link a Tuttocampo")+'<label class="f">Stagione<input id="setSeason" value="'+esc(S.settings.season)+'"></label><label class="f">Campionato e girone<input id="setGirone" value="'
      +esc(S.settings.girone)+'"></label><label class="f">Link della squadra su Tuttocampo<input id="setLink" type="url" placeholder="https://www.tuttocampo.it/…" value="'
      +esc(S.settings.tcLink)+'"></label><button class="btn" type="button" data-act="saveSettings">Salva impostazioni</button></div></details>';
  h+='</section><span class="tiny muted" style="text-align:center;margin-top:4px">Versione app '+APP_VERSION+'</span>';
  return h;
}

/* ---------- loghi ---------- */
function processLogo(file,tid){
  if(!file||!/^image\//.test(file.type)){ toast("Scegli un’immagine (PNG, JPG, SVG)"); return; }
  var fr=new FileReader();
  fr.onload=function(){ var img=new Image(); img.onload=function(){
    var c=document.createElement("canvas"); c.width=c.height=160; var x=c.getContext("2d");
    var w=img.naturalWidth||160, hh=img.naturalHeight||160, s=Math.min(144/w,144/hh), dw=w*s, dh=hh*s;
    x.drawImage(img,(160-dw)/2,(160-dh)/2,dw,dh);
    var url=c.toDataURL("image/png"); if(url.length>90000) url=c.toDataURL("image/jpeg",.86);
    setLogo(tid,url);
  }; img.onerror=function(){ toast("Non riesco a leggere questa immagine"); }; img.src=fr.result; };
  fr.readAsDataURL(file);
}
function setLogo(tid,url){
  if(url) LOGOS[tid]=url; else delete LOGOS[tid];
  if(db){ var ref=db.doc("loghi/"+tid); (url?ref.set({src:url}):ref.delete()).catch(function(){ toast("Logo non salvato, riprova"); }); }
  else saveLocalLogos();
  render(); toast(url?"Logo aggiornato":"Logo rimosso");
}
function saveLocalLogos(){ var o={}; Object.keys(LOGOS).forEach(function(k){ if(/^data:image\//.test(LOGOS[k])) o[k]=LOGOS[k]; }); try{ localStorage.setItem(LS_KEY+"-logos",JSON.stringify(o)); }catch(e){ toast("Memoria del browser piena: logo non salvato"); } }
function loadLocalLogos(){
  try{ var o=JSON.parse(localStorage.getItem(LS_KEY+"-logos")||"{}"); Object.keys(o).forEach(function(k){ if(/^data:image\//.test(o[k])) LOGOS[k]=o[k]; }); }catch(e){}
  if(window.claude) return;
  var ids=Object.keys(IDX); S.teams.forEach(function(t){ if(!IDX[t.id]) ids.push(t.id); });
  ids.map(function(id){ return {id:id}; }).forEach(function(t){ if(LOGOS[t.id]||IDX[t.id]) return;
    (function tryLogo(paths){ if(!paths.length) return;
    var im=new Image();
    im.onload=function(){ if(!LOGOS[t.id]){ LOGOS[t.id]=paths[0];
    clearTimeout(loadLocalLogos.t);
    loadLocalLogos.t=setTimeout(render,60); } };
    im.onerror=function(){ tryLogo(paths.slice(1)); };
    im.src=paths[0]; })([t.id+".png","logos/"+t.id+".png"]); });
}

