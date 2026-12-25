/* ---------- storage ---------- */
function save(){
  S.updatedAt = new Date().toISOString();
  pendingWrite = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function(){
    var copy = JSON.parse(JSON.stringify(S));
    if (docRef){
      docRef.set(copy).then(function(){ pendingWrite=false; }).catch(function(e){
        pendingWrite=false;
        toast(e && e.code==="invalid_argument" ? "Non hai i permessi per modificare questi dati." : "Salvataggio non riuscito, riprova tra poco.");
      });
    } else {
      try { localStorage.setItem(lsKey(), JSON.stringify(copy)); } catch(e){}
      pendingWrite=false;
    }
  }, 350);
  render();
}
function normalize(d){
  var b=blank(); d=d||{};
  b.settings=Object.assign(b.settings, d.settings||{});
  b.teams=Array.isArray(d.teams)?d.teams:[]; b.matches=Array.isArray(d.matches)?d.matches:[];
  b.players=Array.isArray(d.players)?d.players:[];
  /* nomi scritti tutti minuscoli o tutti maiuscoli su Tuttocampo: "Baye niass" -> "Baye Niass", "TORQUATO" -> "Torquato" */
  var nice=function(n){ return typeof n!=="string"?n:n.replace(/[^\s'’-]+/g,function(w){ if(w.length<2) return w; return (w===w.toLowerCase()||w===w.toUpperCase())? w.charAt(0).toUpperCase()+w.slice(1).toLowerCase() : w; }); };
  b.players.forEach(function(p){ p.name=nice(p.name); });
  b.matches.forEach(function(m){ (m.scorers||[]).forEach(function(x){ if(x.name) x.name=nice(x.name); }); });
  b.imported=d.imported||null; b.updatedAt=d.updatedAt||null; if(d.tcRound!=null) b.tcRound=d.tcRound; if(d.disciplina) b.disciplina=d.disciplina;
  return b;
}
function boot(){
  var useP = (window.claude && window.claude.use) ? window.claude.use("db") : Promise.resolve(null);
  useP.then(function(ns){
    db=ns;
    if (!db){ fallbackLocal(); return; }
    mode="db";
    db.collection("loghi").onSnapshot(function(q){ LOGOS={}; q.docs.forEach(function(x){ var v=x.data(); if(v&&typeof v.src==="string"&&/^data:image\/(png|jpeg|webp|gif);base64,/.test(v.src)) LOGOS[x.id]=v.src; }); render(); }, function(){});
    subscribeDoc();
  }).catch(fallbackLocal);
  if (window.claude && window.claude.use) window.claude.use("downloads").then(function(d){ downloads=d; if(tab==="gestione") render(); }).catch(function(){});
}
var unsub=null;
function subscribeDoc(cb){
  if(unsub){ try{ unsub(); }catch(e){} unsub=null; }
  docRef=db.doc(docPath()); var first=true;
  unsub=docRef.onSnapshot(function(snap){
    if (pendingWrite && snap.metadata && !snap.metadata.hasPendingWrites) return;
    S = normalize(snap.exists ? snap.data() : null);
    ensureMyTeam(); render(); if(first&&cb){ first=false; cb(); }
  }, function(){ fallbackLocal(); toast("Archivio non raggiungibile: dati salvati solo su questo dispositivo."); });
}
/* cambia il girone che stai guardando */
function switchGirone(g,cb){
  if(g===G && S.teams.length){ if(cb) cb(); return; }
  G=g; rosaTeam=null; clsF={from:0,to:0,side:"all"}; selRound=null; partView=(G===MYG&&document.documentElement.classList.contains("dk")?"mine":"round"); calSide="all"; tableSrc=null;
  if(mode==="db"){ subscribeDoc(cb); return; }
  var raw=null; try { raw=localStorage.getItem(lsKey()); } catch(e){}
  if(raw){ try { S=normalize(JSON.parse(raw)); ensureMyTeam(); loadLocalLogos(); if(cb) cb(); else render(); checkNewer(); return; } catch(e){} }
  fetch(gFile()+"?r=1",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){
    if(G!==g) return false;
    S=normalize(d); tcPut(normalize(d)); ensureMyTeam(); loadLocalLogos();
    try { localStorage.setItem(lsKey(), JSON.stringify(S)); } catch(e){}
    return true;
  }, function(){ toast("Girone non disponibile offline"); return false; }).then(function(ok){ if(ok){ if(cb) cb(); else render(); } });
}
function fallbackLocal(){
  if (mode==="local") return;
  mode="local"; docRef=null;
  var raw=null; try { raw=localStorage.getItem(lsKey()); } catch(e){}
  if (raw){ try { S=normalize(JSON.parse(raw)); } catch(e){ S=blank(); } ensureMyTeam(); loadLocalLogos(); render(); checkNewer(); return; }
  loadSeed(false); checkNewer();
}
/* rigore sbagliato: squadra di chi l'ha tirato (dal giocatore, oppure indicata da sola) */
function tcItem(k,id){ var b=tcGet(); if(!b) return null; return (b[k]||[]).filter(function(x){return x.id===id;})[0]||null; }
function tcDiffers(a,b,skip){ var ks={}; Object.keys(a).concat(Object.keys(b)).forEach(function(q){ if(skip.indexOf(q)<0) ks[q]=1; }); return Object.keys(ks).some(function(q){ return JSON.stringify(a[q]==null?null:a[q])!==JSON.stringify(b[q]==null?null:b[q]); }); }
function penTeam(r){ if(r.playerId){ var p=S.players.filter(function(x){return x.id===r.playerId;})[0]; if(p) return pTeam(p); } return r.team||null; }
/* Le tue modifiche vincono sui dati di Tuttocampo. Accanto ai dati del telefono resta la copia arrivata da Tuttocampo
   (chiave …|tc): quando ne arriva una nuova si ricavano le tue modifiche confrontando i tuoi dati con la copia vecchia,
   si parte dalla copia nuova e si riapplicano. "Sincronizza con Tuttocampo" (Gestione) le butta e rimette la copia. */
function tcKey(){ return lsKey()+"|tc"; }
function tcGet(){ try { var r=localStorage.getItem(tcKey()); return r?JSON.parse(r):null; } catch(e){ return null; } }
/* nella copia si segna quale versione dell'app l'ha salvata: una versione vecchia butta i dati che non conosce, la nuova così li riprende */
function tcPut(d){ try { localStorage.setItem(tcKey(),JSON.stringify(Object.assign({},d,{app:APP_VERSION}))); } catch(e){} }
function keepEdits(){ try { return localStorage.getItem("baggese-keepedits")!=="0"; } catch(e){ return true; } }
function edDiff(base,cur){
  var ed={}, n=0, js=JSON.stringify;
  ["teams","matches","players"].forEach(function(k){
    var bi={}, ci={}, o={mod:{},add:[],del:[]};
    (base[k]||[]).forEach(function(x){ bi[x.id]=x; }); (cur[k]||[]).forEach(function(x){ ci[x.id]=x; });
    (cur[k]||[]).forEach(function(x){ var b=bi[x.id]; if(!b){ o.add.push(x); n++; return; } var f={}, any=false;
      Object.keys(x).forEach(function(q){ if(js(x[q])!==js(b[q])){ f[q]=x[q]; any=true; } }); Object.keys(b).forEach(function(q){ if(!(q in x)){ f[q]=null; any=true; } });
      if(k==="matches"&&(("hg" in f)||("ag" in f))){ f.hg=x.hg; f.ag=x.ag; }   /* il risultato va tenuto intero */
      if(any){ o.mod[x.id]=f; n++; } });
    (base[k]||[]).forEach(function(x){ if(!ci[x.id]){ o.del.push(x.id); n++; } });
    ed[k]=o; });
  var sf={}; Object.keys(cur.settings||{}).forEach(function(q){ if(q!=="myTeamId"&&js(cur.settings[q])!==js((base.settings||{})[q])){ sf[q]=cur.settings[q]; n++; } });
  ed.settings=sf; ed.n=n; return ed;
}
function edApply(base,ed){
  var d=JSON.parse(JSON.stringify(base));
  ["teams","matches","players"].forEach(function(k){ var o=ed[k]; if(!o) return;
    d[k]=(d[k]||[]).filter(function(x){ return o.del.indexOf(x.id)<0; }).map(function(x){ var f=o.mod[x.id]; if(!f) return x; Object.keys(f).forEach(function(q){ if(f[q]===null) delete x[q]; else x[q]=f[q]; }); return x; });
    o.add.forEach(function(x){ if(!d[k].some(function(y){ return y.id===x.id; })) d[k].push(x); }); });
  Object.keys(ed.settings||{}).forEach(function(q){ d.settings[q]=ed.settings[q]; });
  return d;
}
/* dati nuovi da Tuttocampo (data.json): diventano la copia; le tue modifiche, se le tieni, ci tornano sopra */
function tcArrive(d){
  var nb=normalize(d), ob=tcGet(), ed=(ob&&keepEdits())?edDiff(normalize(ob),S):null;
  tcPut(nb); S=normalize(ed&&ed.n?edApply(nb,ed):nb); S.updatedAt=nb.updatedAt; return ed?ed.n:0;
}
function edCount(){ var b=tcGet(); return b?edDiff(normalize(b),S).n:0; }
function tcSync(){ var b=tcGet(); if(!b) return false; S=normalize(b); ensureMyTeam(); try { localStorage.setItem(lsKey(),JSON.stringify(S)); } catch(e){} return true; }
/* versione pubblicata su GitHub: dati e app più recenti sostituiscono quelli tenuti dal telefono */
function stamp(x){ var t=Date.parse(x||""); return isNaN(t)?0:t; }
function checkNewer(manual){
  if (window.claude){ if(manual){ render(); toast("Dati aggiornati"); } return Promise.resolve(); }
  var g0=G, p1=fetch(gFile()+"?r=1",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){
    var ob=tcGet(), ok=G===g0 && S.teams.length && d && Array.isArray(d.teams);
    /* prima volta con questa versione: se Tuttocampo non ha niente di nuovo, il file pubblicato diventa la copia (così le modifiche fatte finora restano tue) */
    if(ok && !ob && !(stamp(d.updatedAt) > stamp(S.updatedAt))){ tcPut(normalize(d)); ob=tcGet(); }
    var piu=ok && stamp(d.updatedAt) > stamp(ob?ob.updatedAt:S.updatedAt), rifai=false;
    /* stessi dati ma salvati da un'altra versione dell'app: si riprendono solo se mancava qualcosa */
    if(ok && !piu && ob && ob.app!==APP_VERSION && stamp(d.updatedAt)===stamp(ob.updatedAt)){ rifai=JSON.stringify(normalize(d))!==JSON.stringify(normalize(ob)); if(!rifai) tcPut(normalize(d)); }
    if (piu || rifai){
      if(!ob) tcPut(normalize(d));
      var kept=ob?tcArrive(d):(S=normalize(d),0); ensureMyTeam();
      try { localStorage.setItem(lsKey(), JSON.stringify(S)); } catch(e){}
      if(kept) setTimeout(function(){ toast("Dati aggiornati: tenute "+kept+(kept===1?" tua modifica":" tue modifiche")); },2500);
      return true;
    } else if (manual) toast("Hai già i dati più recenti");
    return false;
  }, function(){ if(manual) toast("Non riesco a controllare: sei offline?"); return false; }).then(function(nuovi){ if(nuovi){ render(); toast("Dati aggiornati"); } });
  /* versione nuova dell'app: niente ricarica durante l'avvio (faceva "scattare" il logo);
     il service worker la scarica in silenzio e la usa dalla prossima apertura */
  return p1;
}
document.addEventListener("visibilitychange",function(){ if(document.visibilityState==="visible" && mode==="local") checkNewer(); });
function loadSeed(manual){
  fetch(gFile()+"?r=1",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){
    S=normalize(d); tcPut(normalize(d)); ensureMyTeam(); loadLocalLogos();
    try { localStorage.setItem(lsKey(), JSON.stringify(S)); } catch(e){}
    return 1;
  }, function(){ if(manual){ toast("data.json non trovato accanto all\u2019app"); return 0; } S=blank(); ensureMyTeam(); return 2; }).then(function(k){ if(k) render(); if(k===1&&manual) toast("Dati ricaricati da data.json"); });
}
function ensureMyTeam(){
  if (!S.settings.myTeamId || !team(S.settings.myTeamId)){
    var t=findTeam("Baggese")||S.teams[0];
    if (!t){ if(G!=="O") return; t={id:uid("t"), name:"Baggese"}; S.teams.push(t); }
    S.settings.myTeamId=t.id;
  }
}

