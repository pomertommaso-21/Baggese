/* ---------- events ---------- */
document.addEventListener("click", function(e){
  var b=e.target.closest("button,[data-tab],[data-go],[data-view]"); if(!b||b===document.documentElement||b===document.body) return;
  var ds=b.dataset;
  if((ds.tab&&ds.tab!==tab) || (b.matches("[data-cls],[data-srt],[data-scope],[data-stk],[data-rtab],[data-pv],[data-cmode],[data-pv2],[data-pr],[data-fside],[data-filter],[data-themeset]") && b.getAttribute("aria-pressed")!=="true")) haptic();
  if(ds.navback){ navBack(); return; }
  if(ds.tab&&b.closest("nav.tabs")) NAVBACK=null;
  if(ds.tab){ var nt=ds.tab, ti=function(k){ for(var q=0;q<TABS.length;q++) if(TABS[q][0]===k) return q;
    return 0; };
    if(nt!==tab){ document.documentElement.dataset.vt=ti(nt)>ti(tab)?"fwd":"back";
    clearTimeout(smooth.vt);
    smooth.vt=setTimeout(function(){ delete document.documentElement.dataset.vt; },800); }
    if(nt==="partite") calJump=true;
    var go=function(){ smooth(function(){ tab=nt; if(ds.cv) clsView=ds.cv; if(ds.cs) clsSort=ds.cs;
    render();
    window.scrollTo(0,0);
    document.body.classList.remove("scrolled"); }); };
    if(nt==="home"&&G!==MYG) switchGirone(MYG,go); else go();
    return; }
  if(ds.gir){ var ng=ds.gir; closeDlg(); switchGirone(ng,function(){ smooth(function(){ if(tab==="home"&&ng!==MYG) tab="classifica"; render(); window.scrollTo(0,0); }); }); return; }
  if(ds.star){ toggleFav(ds.star); return; }
  if(ds.openteam){ var ot=ds.openteam; if(tab!=="rosa") navPush("rosa"); closeDlg(); switchGirone(IDX[ot]?IDX[ot].g:G,function(){ smooth(function(){ rosaTeam=ot; tab="rosa"; render(); window.scrollTo(0,0); }); }); return; }
  if(ds.pcat){ openTeamPicker.cat=ds.pcat; openTeamPicker.g=GIRONI.filter(function(g){return g.cat===ds.pcat;})[0].id; drawPicker(); return; }
  if(ds.pg){ openTeamPicker.g=ds.pg; drawPicker(); return; }
  if(ds.ics){ addToCalendar(ds.ics); return; }
  if(ds.rk){ var o=RK_OPTS.filter(function(x){ return x[0]===ds.rk; })[0];
    if(o){ try { if(o[2]==null) localStorage.removeItem("baggese-rk"); else localStorage.setItem("baggese-rk",o[2].toFixed(2)); } catch(e){}
    var sgk=b.closest(".seg");
    if(sgk){ sgk.querySelectorAll("[data-rk]").forEach(function(x){ x.setAttribute("aria-pressed",String(x===b)); });
    segInd(sgk.parentNode); }
    haptic(); }
    return; }
  if(ds.themeset){ try { localStorage.setItem("baggese-theme",ds.themeset); } catch(e){} var tv=ds.themeset; smooth(function(){ applyTheme(tv); render(); }); return; }
  if(ds.go){ GOPEN.adv=GOPEN[ds.go==="teams"?"teams":"import"]=true; tab="gestione"; render(); var target=$(ds.go==="teams"?"newTeam":"pasteBox"); if(target){ target.scrollIntoView({block:"center"}); target.focus(); } return; }
  if(ds.src){ tableSrc=ds.src; render(); return; }
  if(ds.myteam){ var nt3=ds.myteam, g3=IDX[nt3]?IDX[nt3].g:G; closeDlg(); setMyTeam(nt3); switchGirone(g3,function(){ smooth(function(){ tab="home"; partView="mine"; render(); window.scrollTo(0,0); }); }); toast("Ora segui "+tname(nt3)); return; }
  if(ds.goal){ try { localStorage.setItem("baggese-goal",ds.goal); } catch(e){} closeDlg(); render(); return; }
  if(ds.cmode){ chartMode=ds.cmode; var fi=b.closest(".fold-in"), ch=fi&&fi.querySelector(".chart-wrap");
    if(ch){ fi.querySelectorAll("[data-cmode]").forEach(function(x){ x.setAttribute("aria-pressed",String(x.dataset.cmode===chartMode)); }); ch.innerHTML=chartMode==="pts"?ptsChart(me()):posChart(me()); segInd(fi); } else render(); return; }
  if(ds.pr){ progRound=+ds.pr; openProg(true); return; }
  if(ds.pv2){ progView=ds.pv2; openProg(true); return; }
  if(ds.srt==="pts"&&clsSort!=="pts"){ clsUpdate(function(){ clsSort="pts"; clsScope="all"; }); return; }
  if(ds.srt){ if(clsRange().active||ds.srt!=="pts"){ var sv0=ds.srt; clsUpdate(function(){ clsSort=sv0; if(sv0!=="pts") clsScope="all"; }); return; }
    var sg=b.closest(".seg"); if(sg&&b.getAttribute("aria-pressed")!=="true"){ sg.querySelectorAll("[data-srt]").forEach(function(x){ x.setAttribute("aria-pressed",String(x===b)); }); var car=sg.querySelector(".srt-car"); if(car) b.appendChild(car); segInd(sg); }
    openScopeMenu(b,ds.srt); return; }
  if(ds.srth){ var sv=ds.srth; clsUpdate(function(){ clsSort=sv; if(sv!=="pts") clsScope="all"; }); return; }
  if(ds.scopepick){ var sp=ds.scopepick, st=ds.srtv; closeScopeMenu(); clsUpdate(function(){ clsSort=st; clsScope=sp; }); return; }
  if(ds.cls){ if(ds.cls!==clsView){ var CO=["squadre","marcatori","stats"]; clsSwitch(ds.cls, CO.indexOf(ds.cls)>CO.indexOf(clsView)?1:-1); } return; }
  if(ds.fside){ openClsFilter.side=ds.fside; document.querySelectorAll("[data-fside]").forEach(function(x){ x.setAttribute("aria-pressed",String(x.dataset.fside===ds.fside)); }); return; }
  if(ds.fpre){ var lpp=lastPlayedRound(); if(ds.fpre==="and"){ $("fFrom").value=1; $("fTo").value=Math.min(15,lpp); } else { $("fFrom").value=Math.max(1,lpp-(+ds.fpre)+1); $("fTo").value=lpp; } return; }
  if(ds.teampick){ haptic(); openTeamGrid(); return; }
  if(ds.copyaddr){ var tx=ds.copyaddr; haptic(); var ok=function(){ toast("Indirizzo copiato"); }; try { navigator.clipboard.writeText(tx).then(ok,function(){ toast(tx); }); } catch(e){ toast(tx); } return; }
  if(ds.rteam){ var rt=ds.rteam; if($("dlg").open) closeDlg(); smooth(function(){ rosaTeam=rt; render(); }); return; }
  if(ds.exp){ var cr=b.closest(".crow"); if(cr){ var o=!mvAp(cr), cd0=cr.querySelector(".crow-det"); b.setAttribute("aria-expanded",String(o)); if(!cd0||!mvTendina([{it:cr,b:cd0,on:o,clip:1}])) cr.classList.toggle("open",o); } return; }
  if(ds.team){ var tt2=ds.team; if(tab!=="rosa") navPush("rosa"); closeDlg(); smooth(function(){ rosaTeam=tt2; tab="rosa"; render(); window.scrollTo(0,0); }); return; }
  if(ds.rstep){ stepRound(+ds.rstep); return; }

  if(ds.pedit){ openPlayer(ds.pedit); return; }
  if(ds.side){ if(ds.side!==calSide){
      /* la partita che si sta guardando resta ferma sullo schermo: si prende la prima riga visibile sotto la barra
         e, dopo la scelta, si mette nello stesso punto la prima riga rimasta da lì in avanti (le righe sono in ordine di data) */
      var sv2=ds.side, sfl=$("segfloat"), lim=(sfl&&document.body.classList.contains("segup"))?sfl.getBoundingClientRect().bottom:0, i0=-1, at=0;
      var rws=Array.prototype.slice.call(document.querySelectorAll("#app .cal-row[data-h]"));
      for(var ri=0;ri<rws.length;ri++){ if(rws[ri].hidden) continue; var rr=rws[ri].getBoundingClientRect(); if(rr.bottom>lim){ i0=ri; at=rr.top; break; } }
      var y0=window.scrollY; autoUntil=Date.now()+700; calSide=sv2; sideApply();
      if(i0>=0 && y0>0){ var anc=null; for(var rj=i0;rj<rws.length;rj++){ if(!rws[rj].hidden){ anc=rws[rj]; break; } } if(!anc){ for(var rk=i0;rk>=0;rk--){ if(!rws[rk].hidden){ anc=rws[rk]; break; } } }
        if(anc){ window.scrollTo(0, Math.max(0, y0+(anc.getBoundingClientRect().top+(window.scrollY-y0))-at)); } } }
    return; }
  if(ds.pv){ if(ds.pv!==partView&&document.querySelector('#app .seg[aria-label="Vista partite"]')) partSwitch(ds.pv, ds.pv==="round"?1:-1); else if(ds.pv!==partView){ var pv=ds.pv; if(pv==="mine") calJump=true; smooth(function(){ partView=pv; render(); }); } return; }
  if(ds.round){ rcJump(+ds.round); return; }
  if(ds.unlogo){ setLogo(ds.unlogo,null); return; }
  if(ds.shr){ openShare(ds.shr==="t"?"table":ds.shr==="k"?"scorers":"match",ds.shr.slice(2)); return; }
  if(ds.shrgo){ shareGo(); return; }
  if(ds.fold){ toggleFold(b); return; }
  if(ds.top11){ haptic(); openTop11(ds.top11); return; }
  if(ds.sim){ haptic(); openSim(); return; }
  if(ds.simn){ haptic(); simN(ds.simn); return; }
  if(ds.simtab){ if(ds.simtab!==SIM.tab) haptic(); simTab(ds.simtab,b); return; }
  if(ds.simstep){ var sq=ds.simstep.split('|'); haptic(); simStep(sq[0],+sq[1],+sq[2],b); return; }
  if(ds.simreset){ haptic(); simReset(b); return; }
  if(ds.prjgo){ haptic();
    navPush("classifica");
    clsSort="prj";
    clsScope="all";
    clsView="squadre";
    var tb0=document.querySelector('nav.tabs [data-tab="classifica"]'), keep=NAVBACK;
    if(tb0){ tb0.click();
    NAVBACK=keep;
    if(tab==="classifica") render();
    setTimeout(function(){ window.scrollTo(0,0); },60); }
    return; }
  if(ds.t11fd){ var fi=b.closest(".t11-fd"), fo=!mvAp(fi); hAnim(fi,fi.querySelector(".t11-fd-b"),fo); b.setAttribute("aria-expanded",String(fo));
    if(fo) setTimeout(function(){ var dl=$("dlg"), r=fi.getBoundingClientRect();
      if(!dl.open||!dl.contains(fi)){ var vh=innerHeight-96;
      if(r.bottom>vh) window.scrollBy({top:Math.min(r.bottom-vh,r.top-80),behavior:"smooth"});
      return; }
      var dr=dl.getBoundingClientRect();
      if(r.bottom>dr.bottom-8) dl.scrollBy({top:r.bottom-dr.bottom+16,behavior:"smooth"}); },MV_TD+40);
    return; }
  if(ds.t11why){ var wi=b.closest(".rx"), wo=!mvAp(wi); hAnim(wi,wi.querySelector(".rx-body"),wo); b.setAttribute("aria-expanded",String(wo));
    if(wo) setTimeout(function(){ var dl=$("dlg"), r=wi.getBoundingClientRect(), dr=dl.getBoundingClientRect(); if(r.bottom>dr.bottom-8) dl.scrollBy({top:Math.min(r.bottom-dr.bottom+16,r.top-dr.top-12),behavior:"smooth"}); },MV_TD+40); return; }
  if(ds.rtab){ var mvD=mvRosa(rosaTab,ds.rtab); rosaTab=ds.rtab;
    var stk=document.querySelector(".rt-stick"), wasStuck=stk&&stk.classList.contains("stuck");
    var sg2=b.closest(".seg");
    if(sg2) sg2.querySelectorAll("[data-rtab]").forEach(function(x){ x.setAttribute("aria-pressed",String(x===b)); });
    document.querySelectorAll("[data-rpanel]").forEach(function(pn){ var on=pn.getAttribute("data-rpanel")===rosaTab;
    if(on) rtFill(pn);
    pn.hidden=!on;
    if(on){ pn.classList.remove("rt-in");
    if(mvD) mvIn(Array.prototype.slice.call(pn.children),mvD); else { void pn.offsetWidth;
    pn.classList.add("rt-in"); } } });
    if(sg2) segInd(sg2.parentNode);
    /* se la barra è fissa in alto, la sezione nuova parte da subito sotto */
    if(wasStuck){ var tbh=$("topbar")?$("topbar").offsetHeight:50, an=document.querySelector(".rt-anchor"); if(an) window.scrollTo(0,Math.max(0,an.getBoundingClientRect().top+(window.scrollY||0)-tbh+4)); }
    return; }
  if(ds.stk){ stkTone=ds.stk;
    var cd=b.closest(".stk-card");
    if(cd){ cd.querySelectorAll("[data-stk]").forEach(function(x){ x.setAttribute("aria-pressed",String(x===b)); });
    cd.querySelectorAll("[data-stklist]").forEach(function(l){ var on=l.getAttribute("data-stklist")===stkTone;
    l.hidden=!on;
    if(on){ l.classList.remove("stk-in");
    void l.offsetWidth;
    l.classList.add("stk-in"); } });
    segInd(cd); }
    return; }
  if(ds.rx){ toggleRx(b); return; }
  if(ds.shrsave){ shareSave(); return; }
  if(ds.view){ openMatchView(ds.view); return; }
  if(ds.edit){ openMatch(ds.edit); return; }
  if(ds.new){ openMatch(null); return; }
  if(ds.player){ if(ds.player==="new") openPlayer("new"); else openPlayerView(ds.player); return; }
  if(ds.scdel!=null){ readDraft(); openMatch.draft.scorers.splice(+ds.scdel,1); drawMatch(); return; }
  if(ds.cddel!=null){ readDraft(); openMatch.draft.cards.splice(+ds.cddel,1); drawMatch(); return; }
  if(ds.pndel!=null){ readDraft(); openMatch.draft.pens.splice(+ds.pndel,1); drawMatch(); return; }
  if(ds.delteam){
    var tid=ds.delteam, cnt=S.matches.filter(function(m){return involves(m,tid);}).length;
    $("delTeamConfirm").innerHTML='<div class="note row" style="flex-wrap:wrap"><span class="grow">Eliminare <strong>'+esc(tname(tid))+'</strong>'+(cnt?' e le sue '+cnt+' partite':'')+'?</span><button class="btn danger" type="button" data-act="delTeam" data-id="'+tid+'">Elimina</button><button class="btn" type="button" data-act="cancelDel">Annulla</button></div>';
    return;
  }
  switch(ds.act){
    case "close": closeDlg(); break;
    case "clsFilter": openClsFilter(); break;
    case "goalEdit": openGoal(); break;
    case "pickTeam": if(FOL.length) openFollow(); else openTeamPicker(false); break;
    case "follow": openFollow(); break;
    case "bkCopy": openBackup(false); bkCopyText(); break;
    case "bkCopy2": bkCopyText(); break;
    case "bkShare": try { navigator.share({title:"Impostazioni app Baggese", text:bkCode()}).catch(function(){}); } catch(e){} break;
    case "bkRestore": openBackup(true); break;
    case "bkApply": if(bkApply(($("bkIn")||{}).value)){ haptic(); toast("Impostazioni ripristinate"); setTimeout(function(){ location.reload(); },700); } else toast("Codice non valido"); break;
    case "addFollow": openTeamPicker(false); break;
    case "pickGirone": openGironi(); break;
    case "prog": progRound=null; openProg(); break;
    case "openSet": navPush("gestione"); smooth(function(){ tab="gestione"; render(); window.scrollTo(0,0); }); break;
    case "mkAll": MK_ALL=!MK_ALL; render(); break;
    case "mkGrp": try { localStorage.setItem("baggese-mkgroup",mkGroup()?"0":"1"); } catch(e){} render(); break;
    case "mkF": if(MK_F!==ds.f){ MK_F=ds.f; MK_ALL=false; render(); } break;
    case "clsFull": try { localStorage.setItem("baggese-clsfull",clsFull()?"0":"1"); } catch(e){} render(); toast(clsFull()?"Classifica dettagliata":"Classifica semplice"); break;
    case "arrows": try { localStorage.setItem("baggese-arrows",showArrows()?"0":"1"); } catch(e){} render(); toast(showArrows()?"Frecce visibili":"Frecce nascoste"); break;
    case "clsApply": var ff=+$("fFrom").value, ft=+$("fTo").value; if(ff>ft){ var tmp=ff; ff=ft; ft=tmp; } clsF={from:ff,to:ft,side:openClsFilter.side||"all"}; closeDlg(); render(); break;
    case "clsReset": clsF={from:0,to:0,side:"all"}; closeDlg(); render(); break;
    case "addSc": readDraft(); openMatch.draft.scorers.push({playerId:"",min:"",teamId:me()}); drawMatch(); break;
    case "addCd": readDraft(); openMatch.draft.cards.push({playerId:"",type:"y"}); drawMatch(); break;
    case "tcRestoreM": { var d0=openMatch.draft, t0=tcItem("matches",d0.id), c0=S.matches.filter(function(x){return x.id===d0.id;})[0]; if(!t0||!c0) break;
      var nm=JSON.parse(JSON.stringify(t0)), keep=(c0.pens||[]).filter(function(r){ return r.src!=="tc"; }); if(keep.length||nm.pens) nm.pens=(nm.pens||[]).concat(keep);
      S.matches=S.matches.map(function(x){ return x.id===d0.id?nm:x; }); closeDlg(); save(); toast("Partita riportata come su Tuttocampo"); break; }
    case "tcRestoreP": { var p0=openPlayer.cur, tp=p0&&tcItem("players",p0.id); if(!tp) break; S.players=S.players.map(function(x){ return x.id===p0.id?JSON.parse(JSON.stringify(tp)):x; }); closeDlg(); save(); toast("Giocatore riportato come su Tuttocampo"); break; }
    case "addPen": readDraft(); openMatch.draft.pens.push({playerId:"",how:"parato",keeperId:"",min:""}); drawMatch(); break;
    case "saveMatch": saveMatch(); break;
    case "askDelMatch": $("mDelZone").innerHTML='<div class="note row" style="flex-wrap:wrap"><span class="grow">Eliminare questa partita?</span><button class="btn danger" type="button" data-act="delMatch">Elimina</button><button class="btn" type="button" data-act="cancelDelMatch">Annulla</button></div>';
      break;
    case "cancelDelMatch": drawMatch(); break;
    case "delMatch": var did=openMatch.draft.id; S.matches=S.matches.filter(function(m){return m.id!==did;}); closeDlg(); save(); toast("Partita eliminata"); break;
    case "askDelPlayer": $("pDelZone").innerHTML='<div class="note row" style="flex-wrap:wrap"><span class="grow">Eliminare il giocatore? Spariscono anche i suoi gol e cartellini.</span><button class="btn danger" type="button" data-act="delPlayer">Elimina</button></div>'; break;
    case "delPlayer": var pid=openPlayer.cur.id;
      S.players=S.players.filter(function(p){return p.id!==pid;});
      S.matches.forEach(function(m){ m.scorers=(m.scorers||[]).filter(function(s){return s.playerId!==pid;});
      m.cards=(m.cards||[]).filter(function(c){return c.playerId!==pid;}); });
      closeDlg();
      save();
      toast("Giocatore eliminato");
      break;
    case "delTeam": var t2=b.dataset.id; S.teams=S.teams.filter(function(t){return t.id!==t2;}); S.matches=S.matches.filter(function(m){return !involves(m,t2);}); if(S.imported) S.imported.rows=S.imported.rows.filter(function(r){return r.teamId!==t2;}); save(); toast("Squadra eliminata"); break;
    case "cancelDel": $("delTeamConfirm").innerHTML=""; break;
    case "parse":
      var txt=$("pasteBox").value;
      if(!txt.trim()){ toast("Incolla prima il testo copiato da Tuttocampo"); return; }
      parsed=parsePaste(txt,$("pasteMode").value,$("pasteRound").value?+$("pasteRound").value:null); drawPreview(); break;
    case "applyPaste": applyPaste(); break;
    case "saveSettings":
      S.settings.season=$("setSeason").value.trim()||S.settings.season;
      S.settings.girone=$("setGirone").value.trim()||S.settings.girone;
      var lk=$("setLink").value.trim(); S.settings.tcLink=/^https:\/\//i.test(lk)?lk:"";
      save(); toast("Impostazioni salvate"); break;
    case "reseed": loadSeed(true); break;
    case "cerca": openSearch(); break;
    case "tapdbg": if(typeof TAPDBG!=="undefined"&&TAPDBG){ TAPDBG.set(!TAPDBG.on); render(); } break;
    case "keepEdits": try { localStorage.setItem("baggese-keepedits",keepEdits()?"0":"1"); } catch(e){} render(); toast(keepEdits()?"Le tue modifiche vincono su Tuttocampo":"Tuttocampo sostituisce le tue modifiche"); break;
    case "tcSync": { var nE=edCount();
      $("dlgBody").innerHTML='<div class="row between"><h2>Sincronizza con Tuttocampo</h2><button class="btn" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div><p class="small" style="margin:0">'
          +nE+(nE===1?' modifica tua viene sostituita':' modifiche tue vengono sostituite')+' dai dati arrivati da Tuttocampo, in '+esc(girLabel(G))+'. Non si può annullare.</p><div class="row" style="gap:8px;justify-content:flex-end"><button class="btn" type="button" data-act="close">Annulla</button><button class="btn danger" type="button" data-act="tcSyncGo">Sincronizza</button></div>';
      showDlg();
      break; }
    case "tcSyncGo": closeDlg(); if(tcSync()){ render(); toast("Dati di Tuttocampo ripristinati"); } else toast("Copia di Tuttocampo non ancora disponibile: aggiorna prima i dati"); break;
    case "refresh": checkNewer(true); break;
    case "backup":
      if(!downloads){ try{ var bl=new Blob([JSON.stringify(S,null,1)],{type:"application/json"}), a=document.createElement("a");
        a.href=URL.createObjectURL(bl);
        a.download="data.json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast("Copia scaricata come data.json"); }catch(e){ toast("Download non riuscito"); }
        return; }
      downloads.save({filename:"baggese-"+S.settings.season.replace(/\W+/g,"-")+".json", data:JSON.stringify(S,null,2)}).then(function(){toast("Copia scaricata");}).catch(function(err){ if(!err||err.code!=="declined") toast("Download non riuscito"); });
      break;
    case "restore":
      if(restorePending){ S=normalize(restorePending); restorePending=null; ensureMyTeam(); save(); toast("Dati ripristinati"); }
      break;
    case "cancelRestore": restorePending=null; $("restoreConfirm").innerHTML=""; break;
  }
});
document.addEventListener("toggle", function(e){ var d=e.target; if(d.classList&&d.classList.contains("gdet")) GOPEN[d.dataset.gk]=d.open; }, true);
document.addEventListener("input", function(e){ if(e.target.id==="tpSearch"){ openTeamPicker.q=e.target.value; drawPicker(); } });
document.addEventListener("change", function(e){
  var t=e.target;
  if(t.dataset && t.dataset.mkteam && t.value){ MK_F="team"; MK_T=t.value; MK_ALL=false; render(); return; }
  if(t.dataset && (t.dataset.pn!=null || t.dataset.pnk!=null) && openMatch.draft && $("dlg").open){ var dl=$("dlg"), y=dl.scrollTop; readDraft(); drawMatch(); dl.scrollTop=y; return; }
  if(t.dataset && t.dataset.pi!=null && parsed){ parsed.items[+t.dataset.pi].on=t.checked; return; }
  if(t.dataset && (t.dataset.kc1||t.dataset.kc2||t.dataset.kpat)){ var kid=t.dataset.kc1||t.dataset.kc2||t.dataset.kpat, ktm=team(kid);
    if(ktm){ var kk=kit(kid);
    ktm.kit={c1:kk.c1,c2:kk.c2,pat:kk.pat};
    if(t.dataset.kc1) ktm.kit.c1=hex(t.value,kk.c1);
    if(t.dataset.kc2) ktm.kit.c2=hex(t.value,kk.c2);
    if(t.dataset.kpat) ktm.kit.pat=t.value;
    save(); }
    return; }
  if(t.dataset && t.dataset.logo){ processLogo(t.files&&t.files[0], t.dataset.logo); t.value=""; return; }
  if(t.dataset && t.dataset.rename){ var tm=team(t.dataset.rename), v=t.value.trim(); if(tm&&v&&v!==tm.name){ tm.name=v; save(); toast("Nome aggiornato"); } return; }
  if(t.id==="restoreFile" && t.files && t.files[0]){
    var fr=new FileReader();
    fr.onload=function(){ try{ var d=JSON.parse(fr.result);
      if(!d||!Array.isArray(d.teams)) throw 0;
      restorePending=d;
      $("restoreConfirm").innerHTML='<div class="note row" style="flex-wrap:wrap"><span class="grow">Sostituire tutti i dati attuali con quelli del file ('+d.teams.length+' squadre, '+(d.matches||[]).length
          +' partite)?</span><button class="btn danger" type="button" data-act="restore">Sostituisci</button><button class="btn" type="button" data-act="cancelRestore">Annulla</button></div>'; } catch(err){ toast("Il file non è una copia valida di questa app"); }
      t.value=""; };
    fr.readAsText(t.files[0]);
  }
});
var restorePending=null;
document.addEventListener("submit", function(e){
  e.preventDefault();
  if(e.target.id==="addTeamForm"){ var n=$("newTeam").value.trim(); if(!n) return; if(findTeam(n)){ toast("Questa squadra c’è già"); return; } S.teams.push({id:uid("t"),name:n}); save(); toast("Squadra aggiunta"); setTimeout(function(){var x=$("newTeam"); if(x) x.focus();},50); }
  if(e.target.id==="playerForm"){
    var p=openPlayer.cur, name=$("pName").value.trim(); if(!name) return;
    var rec={id:p.id||uid("p"), teamId:p.teamId||curRosaTeam(), tc:p.tc||null, num:$("pNum").value?+$("pNum").value:"", name:name, role:$("pRole").value};
    if(p.id) S.players=S.players.map(function(x){return x.id===p.id?rec:x;}); else S.players.push(rec);
    closeDlg(); save(); toast("Giocatore salvato");
  }
});
$("dlg").addEventListener("click", function(e){ if(e.target===this) closeDlg(); });
(function(){
  var d=$("dlg"), sy=null, dy=0;
  var lt=0, ly=0, vel=0;
  d.addEventListener("touchstart",function(e){ if(window.innerWidth>=720||d.scrollTop>0||e.target.closest("input,select,textarea,.chips,.pchart")){ sy=null; return; } sy=e.touches[0].clientY; dy=0; vel=0; ly=sy; lt=e.timeStamp; d.classList.remove("snap"); },{passive:true});
  d.addEventListener("touchmove",function(e){ if(sy===null) return; var y=e.touches[0].clientY; dy=y-sy; var dt=e.timeStamp-lt; if(dt>0){ vel=.7*vel+.3*((y-ly)/dt); ly=y; lt=e.timeStamp; }
    if(dy>0 && d.scrollTop<=0){ d.classList.add("drag"); d.style.transform="translateY("+dy+"px)"; d.style.setProperty("--bd",String(Math.max(.25,1-dy/(d.offsetHeight||600)))); } },{passive:true});
  d.addEventListener("touchend",function(){ if(sy===null) return; var was=d.classList.contains("drag"); d.classList.remove("drag"); sy=null; if(!was) return;
    if(dy>110 || (vel>.5 && dy>24)){ haptic(); closeDlg(); } else { d.classList.add("snap"); d.style.transform=""; d.style.removeProperty("--bd"); } });
  /* la pagina sotto resta ferma: se il dito e' fuori dalla scheda, o la scheda non ha niente da scorrere, il gesto verticale si ferma qui */
  var bx=0, by=0; d.addEventListener("touchstart",function(e){ bx=e.touches[0].clientX; by=e.touches[0].clientY; },{passive:true});
  d.addEventListener("touchmove",function(e){ if(!e.cancelable||e.touches.length!==1||e.target.closest("input,select,textarea")) return; var t=e.touches[0]; if(Math.abs(t.clientX-bx)>Math.abs(t.clientY-by)) return;
    if(e.target===d||d.scrollHeight<=d.clientHeight+1) e.preventDefault(); },{passive:false});
  var app=$("app"), tx=null, ty=null;
  app.addEventListener("touchstart",function(e){ tx=null; if(tab!=="partite"||partView!=="round"||(e.target.closest&&e.target.closest("#roundChips,.pchart,#rcVp"))) return; tx=e.touches[0].clientX; ty=e.touches[0].clientY; },{passive:true});
  app.addEventListener("touchend",function(e){ if(tx===null) return; var t=e.changedTouches[0], dx=t.clientX-tx, dyy=t.clientY-ty; tx=null; if(Math.abs(dx)>60 && Math.abs(dx)>1.6*Math.abs(dyy)) stepRound(dx<0?1:-1); },{passive:true});
  var lastW=window.innerWidth; window.addEventListener("resize",function(){ clearTimeout(window._rz); window._rz=setTimeout(function(){ if(Math.abs(window.innerWidth-lastW)>60){ lastW=window.innerWidth; render(); } },200); });
  var py=null, pdy=0, ptr=$("ptr"), busy=false;
  window.addEventListener("touchstart",function(e){ py=null; var tg=e.target; if(busy||$("dlg").open||(window.scrollY||0)>0||(tg&&tg.closest&&tg.closest(".chips,.pchart,#roundCard,nav.tabs"))) return; py=e.touches[0].clientY; pdy=0; },{passive:true});
  window.addEventListener("touchmove",function(e){ if(py===null) return;
    pdy=e.touches[0].clientY-py;
    if(pdy<=0||(window.scrollY||0)>0){ ptr.style.transform="";
    ptr.classList.remove("show","ready");
    return; }
    var d=Math.min(pdy*0.5,70);
    ptr.classList.add("show");
    ptr.style.transform="translate(-50%,"+(d-50)+"px) rotate("+(d*5)+"deg)";
    ptr.classList.toggle("ready",pdy>110); },{passive:true});
  window.addEventListener("touchend",function(){ if(py===null) return;
    py=null;
    if(pdy>110 && !busy){ busy=true;
    haptic();
    ptr.classList.add("spinning");
    ptr.style.transform="translate(-50%,20px)";
    var t0=Date.now();
    Promise.resolve(checkNewer(true)).then(function(){ setTimeout(done,Math.max(0,700-(Date.now()-t0))); }); } else done();
    function done(){ busy=false;
    ptr.classList.remove("show","ready","spinning");
    ptr.style.transform=""; } });
  var ex=null, ey=0, edx=0;
  window.addEventListener("touchstart",function(e){ ex=null; if(!NAVBACK||$("dlg").open||(e.target.closest&&e.target.closest("nav.tabs"))) return; var t=e.touches[0]; if(t.clientX>22) return; ex=t.clientX; ey=t.clientY; edx=0; },{passive:true});
  window.addEventListener("touchmove",function(e){ if(ex===null) return;
    var t=e.touches[0];
    edx=t.clientX-ex;
    if(Math.abs(t.clientY-ey)>50&&edx<40){ ex=null;
    $("app").style.transform="";
    return; }
    if(edx>0){ $("app").style.transition="none";
    $("app").style.transform="translateX("+Math.min(edx*.5,90)+"px)";
    $("app").style.opacity=String(1-Math.min(edx/600,.3)); } },{passive:true});
  window.addEventListener("touchend",function(){ if(ex===null) return;
    var go=edx>80;
    ex=null;
    var a=$("app");
    a.style.transition="transform .25s ease, opacity .25s ease";
    a.style.transform="";
    a.style.opacity="";
    setTimeout(function(){ a.style.transition=""; },260);
    if(go) navBack(); },{passive:true});
  var ticking=false;
  var lastY=0, acc=0;
  function onScroll(){ if(ticking) return; ticking=true; requestAnimationFrame(function(){ var y=window.scrollY||0; var sc=y>70;
    /* in Partite, risalendo compare da sopra la scelta squadra / per giornata */
    var dy=y-lastY;
    lastY=y;
    acc=(acc>0)===(dy>0)?acc+dy:dy;
    if(Date.now()<autoUntil){ acc=0; } /* salto automatico alla prossima partita: non è uno scorrimento dell'utente, la barra resta */
    var sf=$("segfloat"), seg=tab==="partite"?document.querySelector('#app .seg[aria-label="Vista partite"]'):null;
    if(sf){ var hide=true; if(seg){ var tb=$("topbar"), lim=(tb?tb.offsetHeight:50); var gone=seg.getBoundingClientRect().bottom<lim;
        if(gone && acc<-6){ if(!document.body.classList.contains("segup")){ var sdf=seg.nextElementSibling;
          sf.innerHTML=seg.outerHTML.replace(/ aria-label="Vista partite"/,' aria-label="Vista partite (in alto)"')+(sdf&&sdf.classList.contains("sdf")?sdf.outerHTML.replace(/ aria-label="Casa o trasferta"/,' aria-label="Casa o trasferta (in alto)"'):""); }
          hide=false; }
        else if(gone && acc<=6 && document.body.classList.contains("segup")) hide=false; }
      /* durante uno scorrimento automatico (salto o scivolata alla prossima partita) la barra la decide chi scorre */
      if(Date.now()>=autoUntil && document.body.classList.contains("segup")===hide) document.body.classList.toggle("segup",!hide); }
    if(document.body.classList.contains("scrolled")!==sc) document.body.classList.toggle("scrolled",sc);
    /* la barra delle schede scende scorrendo in giù e torna appena si risale (o in fondo alla pagina) */
    var atEnd=y+innerHeight>=document.documentElement.scrollHeight-4, nh=document.body.classList.contains("navhide");
    if(!nh&&acc>14&&y>120&&!atEnd&&innerWidth<960) document.body.classList.add("navhide"); else if(nh&&(acc<-8||y<60||atEnd)) document.body.classList.remove("navhide");
    var stk=document.querySelector(".rt-stick"); if(stk){ var tbh=$("topbar")?$("topbar").offsetHeight:50, st=sc&&stk.getBoundingClientRect().top<=tbh+1; if(stk.classList.contains("stuck")!==st) stk.classList.toggle("stuck",st); }
    ticking=false; }); }
  window.addEventListener("scroll",onScroll,{passive:true});
  var setTbh=function(){ var tb=$("topbar"); if(tb) document.documentElement.style.setProperty("--tbh",tb.offsetHeight+"px"); }; setTbh(); window.addEventListener("resize",setTbh); setTimeout(setTbh,1500);
  document.addEventListener("pointermove",chartMove); document.addEventListener("pointerdown",chartMove);
})();

/* selettori: l'evidenziatore scivola dalla voce di prima a quella nuova */
var SEGPOS={};
function segInd(root){
  /* il nome per le animazioni deve essere unico in tutta la pagina, anche quando si aggiorna solo una parte */
  var all=Array.prototype.slice.call(document.querySelectorAll(".seg")), L=[], F=[];
  /* prima si misura tutto, poi si scrive tutto: alternando le due cose il telefono rifarebbe i conti della pagina a ogni gruppo di pulsanti */
  (root||document).querySelectorAll(".seg").forEach(function(sg){ var on=sg.querySelector('button[aria-pressed="true"]'); if(on) L.push([sg,[on.offsetLeft,on.offsetTop,on.offsetWidth,on.offsetHeight]]); });
  L.forEach(function(q){ var sg=q[0], pos=q[1], ind=sg.querySelector(".seg-ind"), appena=!ind, key=(sg.getAttribute("aria-label")||"seg")+"|"+sg.querySelectorAll("button").length;
    if(!sg.closest("dialog")){ sg.style.viewTransitionName="seg"+all.indexOf(sg); sg.style.viewTransitionClass="segvt"; }
    if(!ind){ ind=document.createElement("i"); ind.className="seg-ind"; ind.setAttribute("aria-hidden","true"); sg.insertBefore(ind,sg.firstChild); sg.classList.add("has-ind"); }
    var old=SEGPOS[key], put=function(p){ ind.style.transform="translate("+p[0]+"px,"+p[1]+"px)"; ind.style.width=p[2]+"px"; ind.style.height=p[3]+"px"; }, prevP=ind.dataset.p, cur=pos.join(",");
    if(!prevP&&old&&(old[0]!==pos[0]||old[2]!==pos[2])){ ind.style.transition="none"; put(old); F.push(function(){ ind.style.transition=""; put(pos); }); }   /* parte da dov'era */
    else if(prevP!==cur){ if(!appena){ ind.style.transition="none"; F.push(function(){ ind.style.transition=""; }); } put(pos); }
    ind.dataset.p=cur; SEGPOS[key]=pos; });
  if(F.length){ void document.body.offsetWidth; F.forEach(function(f){ f(); }); }
}
/* classifica: i nomi restano su una riga; quelli lunghi si rimpiccioliscono appena quanto basta */
/* riquadro della giornata: tutti i nomi della stessa grandezza. Se un nome non ci sta, si rimpiccioliscono tutti insieme
   quanto basta (mai sotto il 60%), così ingrandendo o stringendo il riquadro le scritte restano coerenti tra loro */
function rcFit(all){ var rg=document.createRange(), k=parseFloat(document.documentElement.style.getPropertyValue("--rk"))||1, two=k>=1.08;
  document.querySelectorAll(all?".rc-card":".rc-card:not([data-nmf])").forEach(function(card){ var ns=card.querySelectorAll(".b-team .nm"); if(!ns.length) return;
    card.style.removeProperty("--nmf"); card.classList.toggle("nm2",two); var r=1;
    ns.forEach(function(t){ var aw=t.getBoundingClientRect().width; if(!(aw>0)) return; var tx=t.firstChild; if(!tx||tx.nodeType!==3) return;
      if(two){ /* riquadro grande: i nomi possono andare su due righe, conta la parola più lunga */
        var w=0, re=/\S+/g, m; while((m=re.exec(tx.data))){ rg.setStart(tx,m.index); rg.setEnd(tx,m.index+m[0].length); w=Math.max(w,rg.getBoundingClientRect().width); }
        if(w>aw+.1) r=Math.min(r,aw/w); if(t.scrollHeight>t.clientHeight+1) r=Math.min(r,.9); }
      else { rg.selectNodeContents(t); var tw=rg.getBoundingClientRect().width; if(tw>aw+.1) r=Math.min(r,aw/tw); } });
    if(r<1) card.style.setProperty("--nmf",Math.max(.6,Math.floor(r*100)/100).toFixed(2)); card.setAttribute("data-nmf","1"); }); }
function fitNames(){ rcFit(); var ts=document.querySelectorAll(".crow .tn:not([data-fit])"); if(!ts.length) return;
  /* il testo può sforare di frazioni di pixel (e mostrare i puntini) anche se scrollWidth non lo dice: si misura il testo vero */
  var rg=document.createRange(), ov=function(t){ if(t.scrollWidth>t.clientWidth+.5) return true; rg.selectNodeContents(t); return rg.getBoundingClientRect().width>t.getBoundingClientRect().width+.1; };
  var over=[]; ts.forEach(function(t){ t.setAttribute("data-fit","1"); if(ov(t)) over.push(t); });
  over.forEach(function(t){ t.classList.add("fit1"); }); var o2=over.filter(ov); o2.forEach(function(t){ t.classList.add("fit2"); }); o2.filter(ov).forEach(function(t){ t.classList.add("fit3"); }); }
/* quando arriva il carattere vero i nomi cambiano larghezza: si rimisurano */
function refitNames(){ rcFit(true); document.querySelectorAll("[data-fit]").forEach(function(t){ t.removeAttribute("data-fit"); t.classList.remove("fit1","fit2","fit3"); }); fitNames(); }
try { if(document.fonts){ document.fonts.ready.then(refitNames); if(document.fonts.addEventListener) document.fonts.addEventListener("loadingdone",refitNames); } } catch(e){}
var TABPOS=null;
function tabInd(){
  var nav=document.querySelector("nav.tabs .in"), on=nav&&nav.querySelector('button[aria-current="page"]'); if(!on||window.innerWidth>=960) return;
  var host=document.querySelector("nav.tabs"), ind=host.querySelector(".tab-ind");
  if(!ind){ ind=document.createElement("div"); ind.className="tab-ind"; ind.setAttribute("aria-hidden","true"); ind.appendChild(document.createElement("i")); host.insertBefore(ind,host.firstChild); }
  var x=on.offsetLeft+nav.offsetLeft, w=on.offsetWidth, old=TABPOS;
  ind.style.width=w+"px"; ind.style.transform="translateX("+x+"px)";
  if(old && old[0]!==x && ind.animate && !(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)){
    var mid=(old[0]+x)/2, stretch=Math.min(1.35,1+Math.abs(x-old[0])/(w*4));
    ind.animate([{transform:"translateX("+old[0]+"px) scale(1,1)"},{transform:"translateX("+mid+"px) scale("+stretch+",.92)",offset:.45},{transform:"translateX("+x+"px) scale(1,1)"}],{duration:560,easing:"cubic-bezier(.3,.9,.3,1.05)"});
  }
  TABPOS=[x,w];
}
/* Classifica: Squadre <-> Marcatori senza ridisegnare la pagina. Si sostituisce solo quello che sta sotto i pulsanti,
   che entra scivolando dal lato giusto; la pillola scorre fino al pulsante scelto (se non c'è già, dopo un trascinamento) */
/* Le viste della Classifica si preparano prima (a riposo): al cambio non c'è calcolo a metà animazione, che la farebbe andare a scatti */
var CLS_CACHE={}, CLS_NOPRJ=false;
function clsHtml(cv){ if(CLS_CACHE[cv]) return CLS_CACHE[cv]; var keep=clsView; clsView=cv; CLS_NOPRJ=true; var h; try { h=vClassifica(); } finally { CLS_NOPRJ=false; clsView=keep; }
  var d=document.createElement("div"); d.innerHTML=h; CLS_CACHE[cv]=d; return d; }   /* già trasformata in elementi: al cambio si spostano e basta */
function clsPrepSoon(){ clearTimeout(clsPrepSoon._t);
  clsPrepSoon._t=setTimeout(function(){ if(tab!=="classifica"||clsSwitch.busy) return;
  ["squadre","marcatori","stats"].forEach(function(k){ if(k!==clsView&&!CLS_CACHE[k]&&document.querySelector('#app .seg[aria-label="Classifica"] [data-cls="'+k+'"]')) clsHtml(k); }); },mvSu()?1500:700); }
function clsSwitch(cv,dir,pillDone){
  var v=document.querySelector("#app .view"), sg=v&&v.querySelector('.seg[aria-label="Classifica"]'); if(!sg){ clsView=cv; render(); return; }
  if(clsSwitch.busy||cv===clsView) return;
  var pre=clsHtml(cv);
  var row=sg.closest(".row")||sg, old=[], seen=false; Array.prototype.forEach.call(v.children,function(c){ if(seen) old.push(c); if(c===row||c.contains(row)) seen=true; });
  var bs=Array.prototype.slice.call(sg.querySelectorAll("button")), on=null; bs.forEach(function(b){ var y=b.getAttribute("data-cls")===cv; b.setAttribute("aria-pressed",String(y)); if(y) on=b; });
  var tl=v.querySelector(".cls-tools"); if(tl) tl.classList.toggle("off",cv!=="squadre");
  var ind=sg.querySelector(".seg-ind");
  /* la pillola scorre con una transizione CSS (la muove la scheda grafica): non si ferma anche se intanto la pagina lavora */
  if(ind&&on&&!pillDone){ var g=[on.offsetLeft,on.offsetTop,on.offsetWidth,on.offsetHeight], key=(sg.getAttribute("aria-label")||"seg")+"|"+bs.length;
    ind.style.transition="transform "+(CS_OUT+CS_IN-60)+"ms cubic-bezier(.22,.8,.24,1),width "+(CS_OUT+CS_IN-60)+"ms cubic-bezier(.22,.8,.24,1)";
    ind.style.transform="translate("+g[0]+"px,"+g[1]+"px)"; ind.style.width=g[2]+"px"; ind.dataset.p=g.join(","); SEGPOS[key]=g;
    clearTimeout(ind._t); ind._t=setTimeout(function(){ ind.style.transition=""; },CS_OUT+CS_IN); }
  clsSwitch.busy=true;
  var go=function(){ var was=clsView; clsView=cv; var tmp=pre; delete CLS_CACHE[cv];
    var nsg=tmp.querySelector('.seg[aria-label="Classifica"]'), nrow=nsg&&(nsg.closest(".row")||nsg), fresh=[], s2=false; if(!nrow){ clsSwitch.busy=false; render(); return; }
    Array.prototype.slice.call(tmp.children).forEach(function(c){ if(s2) fresh.push(c); if(c===nrow||c.contains(nrow)) s2=true; });
    var y0=window.scrollY||0, rowTop=row.getBoundingClientRect().top+y0;
    old.forEach(function(n){ n.remove(); });
    var frag=document.createDocumentFragment(); fresh.forEach(function(n){ frag.appendChild(n); }); v.insertBefore(frag,row.nextSibling);
    /* se si era scesi sotto i pulsanti, si resta subito sotto di loro */
    var tbh=$("topbar")?$("topbar").offsetHeight:50; if(y0>rowTop-tbh) window.scrollTo(0,Math.max(0,rowTop-tbh-8));
    segInd(v); fitNames(); csIn(fresh,dir); clsSwitch.busy=false;
    setTimeout(function(){ if(tab==="classifica"&&clsView==="squadre"&&!clsRange().active) prjStart(); clsPrepSoon(); },CS_IN+60); };
  if(pillDone) go(); else csOut(old,dir,go);
}
/* Riquadro della giornata: misura su misura.
   --rk è la scala delle righe (1 = misura di partenza). Senza scelte dell'utente il riquadro riempie lo spazio dello schermo
   (tra i pulsanti in alto e la barra in basso); in Gestione › Aspetto si può scegliere una misura fissa (Compatto, Normale, Grande). */
var RK_MIN=.8, RK_MAX=1.4;
function rkSaved(){ try { var v=parseFloat(localStorage.getItem("baggese-rk")); return v>=RK_MIN&&v<=RK_MAX?v:null; } catch(e){ return null; } }
function rkSet(k){ document.documentElement.style.setProperty("--rk",k.toFixed(3)); }
function rkMeasure(){ var c=document.querySelector("#rcVp .rc-slot.cur .rc-card"); return c?c.getBoundingClientRect().height:0; }
/* quanti pixel cresce il riquadro per ogni punto di scala (misurato, non stimato) */
function rkSlope(){ var root=document.documentElement, old=root.style.getPropertyValue("--rk")||"1", k=parseFloat(old)||1; rkSet(k); var a=rkMeasure(); rkSet(k+.1); var b=rkMeasure(); rkSet(k); return Math.max(40,(b-a)/.1); }
function rkAutoK(){ var vp=$("rcVp"); if(!vp) return 1; var root=document.documentElement, anim=root.classList.contains("rk-anim"); root.classList.remove("rk-anim");
  rkSet(1); var top=vp.getBoundingClientRect().top+(window.scrollY||0), nav=document.querySelector("nav.tabs"), navH=nav&&innerWidth<960?(innerHeight-nav.getBoundingClientRect().top):0;
  var hint=vp.nextElementSibling, hintH=hint?hint.getBoundingClientRect().height+14:0;
  var avail=innerHeight-top-Math.max(0,navH)-hintH-10, h1=rkMeasure(), k=1+(avail-h1)/rkSlope();
  if(anim) root.classList.add("rk-anim"); return Math.max(RK_MIN,Math.min(1.3,k)); }
/* la misura giusta per una giornata si calcola una volta sola e si ricorda: riaprendo Giornate è già pronta */
var RKM={}, RKF=0; try{ RKM=JSON.parse(localStorage.getItem("baggese-misure")||"{}")||{}; }catch(e){} try{ document.fonts.ready.then(function(){ RKF=1; }); }catch(e){ RKF=1; }
function rkAuto(){ var vp=$("rcVp"); if(!vp) return; var cd=$("roundCard"), ck=RKF&&cd&&!rkSaved()?[G,cd.dataset.r,innerWidth,innerHeight,S.updatedAt||"",S.matches.length,APP_VERSION,document.documentElement.className].join("|"):""; if(ck&&RKM[ck]){ rkSet(RKM[ck]); refitNames(); return; } rkAutoCalc(vp); if(ck){ var ks=Object.keys(RKM); if(ks.length>40) RKM={}; RKM[ck]=parseFloat(document.documentElement.style.getPropertyValue("--rk"))||1; try{ localStorage.setItem("baggese-misure",JSON.stringify(RKM)); }catch(e){} } }
function rkAutoCalc(vp){ var sv=rkSaved(); if(sv){ rkSet(sv); refitNames(); return; }
  var k=rkAutoK(); rkSet(k); refitNames();
  /* con i nomi lunghi su due righe il riquadro può crescere un po': si ricontrolla e, se serve, si stringe quanto basta */
  var nav=document.querySelector("nav.tabs"), lim=nav&&innerWidth<960?nav.getBoundingClientRect().top:innerHeight, hint=vp.nextElementSibling, hb=(hint?hint.getBoundingClientRect().height+14:0)+10;
  var over=rkMeasure()+vp.getBoundingClientRect().top+hb-lim; if(over>2){ rkSet(Math.max(RK_MIN,k-over/rkSlope())); refitNames(); } }
/* Sottosezioni: si passa da una all'altra trascinando il dito sul contenuto; la pillola segue il dito.
   Un solo aggiornamento per fotogramma; al rilascio la pillola va dritta alla sezione nuova e nessuno la riporta indietro */
(function(){
  var st=null, raf=0;
  function hScroll(el){ for(var n=el;n&&n.id!=="app";n=n.parentElement){ if(n.scrollWidth>n.clientWidth+2){ var ox=getComputedStyle(n).overflowX; if(ox==="auto"||ox==="scroll") return true; } } return false; }
  function segOf(){ if(tab==="classifica") return document.querySelector('#app .seg[aria-label="Classifica"]'); if(tab==="rosa") return document.querySelector("#app .rt-seg"); if(tab==="partite") return document.querySelector('#app .seg[aria-label="Vista partite"]'); return null; }
  function moving(sg){ if(tab==="rosa"){ var pn=document.querySelector('#app [data-rpanel]:not([hidden])'); if(!pn) return []; pn.classList.remove("rt-in"); /* il pannello non ha una scatola sua (display:contents): si muovono i suoi blocchi */ return swBoxes(pn.children); }
    var row=sg.closest(".row")||sg, v=document.querySelector("#app .view"), out=[], seen=false; Array.prototype.forEach.call(v.children,function(c){ if(seen) out.push(c); if(c===row||c.contains(row)) seen=true; }); return swBoxes(out); }
  function geo(b){ return [b.offsetLeft,b.offsetTop,b.offsetWidth,b.offsetHeight]; }
  function frame(){ raf=0; var s=st; if(!s||!s.on) return;
    var dx=s.dx, dir=dx<0?1:-1, ni=s.cur+dir, has=ni>=0&&ni<s.bs.length, p=has?Math.min(1,Math.abs(dx)/(s.W*.55)):0;
    var a=s.g[s.cur], b=has?s.g[ni]:a, x=a[0]+(b[0]-a[0])*p, w=a[2]+(b[2]-a[2])*p;
    if(s.ind){ s.ind.style.transform="translate("+x.toFixed(1)+"px,"+a[1]+"px)"; if(Math.abs(b[2]-a[2])>2) s.ind.style.width=w.toFixed(1)+"px"; }
    var hi=has&&p>.5?ni:s.cur; if(hi!==s.hi){ if(s.hi!=null) s.bs[s.hi].classList.remove("swhov"); s.bs[hi].classList.add("swhov"); s.hi=hi; }
    var vic=has&&mvNear(s,ni,dx), pg=tab==="classifica"||vic||(mvSu()), cx=vic?dx:has?dx*(pg?.6:.35):dx*.12, op=pg?"":(1-Math.min(.5,Math.abs(cx)/260)).toFixed(3); s.mv.forEach(function(n){ n.style.transform="translate3d("+cx.toFixed(1)+"px,0,0)"; n.style.opacity=op; }); s.cx=cx;
    s.p=p; s.ni=has?ni:-1; }
  document.addEventListener("touchstart",function(e){ st=null;
    if(e.touches.length!==1||$("dlg").open) return;
    var tg=e.target;
    if(!tg.closest||!(tg.closest("#app .view")||(!tg.closest("nav,dialog,#topbar,#segfloat,.toast")&&(tg===document.body||tg===document.documentElement||tg.closest("#app"))))) return;   /* anche nello spazio vuoto sotto una pagina corta */
    var t=e.touches[0], round=tab==="partite"&&partView==="round";
    /* Partite, vista "Per giornata": il riquadro della giornata scorre le giornate; per tornare a "Baggese" si parte dal bordo sinistro dello schermo */
    var edge=round&&t.clientX<22&&!NAVBACK;
    if(round&&!edge) return;   /* fuori dal bordo, in "Per giornata" il dito di lato cambia giornata (come sempre) */
    if(!edge){ if(tg.closest(".seg,.sdf,#rcVp,#roundChips,input,select,textarea,.crow.open .crow-det")||hScroll(tg)) return; if(t.clientX<24) return; }
    var sg=segOf(); if(!sg) return;
    if(edge) e.stopPropagation();   /* il riquadro delle giornate non deve partire insieme */
    var bs=Array.prototype.slice.call(sg.querySelectorAll("button")), cur=-1; bs.forEach(function(b,i){ if(b.getAttribute("aria-pressed")==="true") cur=i; }); if(cur<0) return;
    st={W:innerWidth,x:t.clientX,y:t.clientY,on:false,sg:sg,bs:bs,cur:cur,dx:0,lx:t.clientX,lt:performance.now(),v:0,hi:null}; },{passive:true,capture:true});
  document.addEventListener("touchmove",function(e){ if(!st) return; var t=e.touches[0], dx=t.clientX-st.x, dy=t.clientY-st.y;
    if(!st.on){ if(Math.abs(dx)<10&&Math.abs(dy)<10) return; if(Math.abs(dy)*1.15>Math.abs(dx)){ st=null; return; }
      st.on=true; st.x=t.clientX-(dx>0?10:-10); st.g=st.bs.map(geo); st.ind=st.sg.querySelector(".seg-ind"); st.mv=moving(st.sg);
      st.mv.forEach(function(n){ n.style.transition="none"; n.style.animation="none"; n.style.willChange="transform,opacity"; }); if(st.ind){ st.ind.style.transition="none"; st.ind.style.willChange="transform,width"; } }
    e.preventDefault(); var now=performance.now(), iv=(t.clientX-st.lx)/Math.max(1,now-st.lt); st.v=st.v*.4+iv*.6; st.lx=t.clientX; st.lt=now; st.dx=t.clientX-st.x;
    if(!raf) raf=requestAnimationFrame(frame);
  },{passive:false});
  function end(){ if(!st) return; var s=st; st=null; if(raf){ cancelAnimationFrame(raf); raf=0; } if(!s.on) return;
    var dir=s.dx<0?1:-1, ni=s.cur+dir, has=ni>=0&&ni<s.bs.length; s.ni=has?ni:-1; s.p=has?Math.min(1,Math.abs(s.dx)/(innerWidth*.55)):0;
    
    s.bs.forEach(function(q){ q.classList.remove("swhov"); });
    var go=s.ni>=0&&(s.p>.35||(s.p>.08&&Math.abs(s.v)>.35&&(s.v<0)===(s.dx<0)));
    var E="cubic-bezier(.25,.9,.3,1)", tgt=go?s.ni:s.cur, g=s.g[tgt];
    if(s.ind){ s.ind.style.transition="transform .3s "+E+",width .3s "+E; s.ind.style.transform="translate("+g[0]+"px,"+g[1]+"px)"; s.ind.style.width=g[2]+"px";
      /* la pillola è già in viaggio verso la sezione giusta: il ridisegno deve trovarla lì e non farla ripartire da quella di prima */
      s.ind.dataset.p=g.join(","); SEGPOS[(s.sg.getAttribute("aria-label")||"seg")+"|"+s.bs.length]=g;
      setTimeout(function(){ s.ind.style.willChange=""; },320); }
    var clean=function(){ s.mv.forEach(function(n){ n.style.transition=""; n.style.transform=""; n.style.opacity=""; n.style.animation=""; n.style.willChange=""; }); };
    if(!go){ if(s.nr) mvNearVia(s,s.dx<0?innerWidth:-innerWidth); s.mv.forEach(function(n){ n.style.transition="transform .34s cubic-bezier(.3,1.15,.4,1),opacity .25s ease"; n.style.transform=""; n.style.opacity=""; }); setTimeout(clean,360); return; }
    if(mvSu()){ haptic(); var md=s.dx<0?1:-1, nb2=s.bs[s.ni], cx=s.cx||0, vai=function(){ MV.vic=!!s.nr; if(s.nr) mvNearVia(s); MV.gia=1;
        if(tab==="classifica"&&nb2.getAttribute("data-cls")) clsSwitch(nb2.getAttribute("data-cls"),md,true); else if(tab==="partite"&&nb2.getAttribute("data-pv")) partSwitch(nb2.getAttribute("data-pv"),md,true); else nb2.click(); MV.gia=0; MV.vic=false; };
      if(tab==="rosa"){ var gh=mvGhost(s.mv); clean(); mvOut(gh,md,cx); vai(); } else mvCambia(s.mv,md,cx,function(){ clean(); vai(); }); return; }
    haptic(); var pg=tab==="classifica", out=pg?(s.dx<0?-innerWidth:innerWidth):(s.dx<0?-36:36), dur=pg?CS_OUT:150;
    s.mv.forEach(function(n){ n.style.transition=pg?"transform "+dur+"ms cubic-bezier(.45,0,1,.6)":"transform .15s ease-in,opacity .15s ease-in"; n.style.transform="translate3d("+out+"px,0,0)"; if(!pg) n.style.opacity="0"; });
    setTimeout(function(){ clean(); var nb=s.bs[s.ni]; if(tab==="classifica"&&nb.getAttribute("data-cls")) clsSwitch(nb.getAttribute("data-cls"),s.dx<0?1:-1,true); else if(tab==="partite"&&nb.getAttribute("data-pv")) partSwitch(nb.getAttribute("data-pv"),s.dx<0?1:-1,true); else nb.click(); },dur);
  }
  document.addEventListener("touchend",end,{passive:true}); document.addEventListener("touchcancel",end,{passive:true});
})();
/* Barra in basso: facendo scorrere il dito, la pillola segue il dito e illumina la sezione sotto;
   al rilascio si aggancia alla sezione verso cui si stava andando (conta anche lo slancio) e la apre.
   La pillola parte da dove è e raggiunge il dito in pochi fotogrammi, senza salti; tutto con transform, un aggiornamento per fotogramma */
(function(){
  var host=document.querySelector("nav.tabs"); if(!host) return;
  var st=null, raf=0;
  function tabsGeo(){ var nav=host.querySelector(".in"), bs=Array.prototype.slice.call(nav.querySelectorAll("button[data-tab]")); return bs.map(function(b){ return {b:b, x:b.offsetLeft+nav.offsetLeft, w:b.offsetWidth}; }); }
  function nearest(g,cx){ var k=0, best=1e9; g.forEach(function(t,i){ var d=Math.abs(t.x+t.w/2-cx); if(d<best){ best=d; k=i; } }); return k; }
  function goal(){ var g=st.g, w=g[0].w, min=g[0].x, max=g[g.length-1].x, x=st.fx-w/2;
    if(x<min) x=min-Math.min(18,(min-x)*.3); else if(x>max) x=max+Math.min(18,(x-max)*.3);   /* ai bordi fa un po' di resistenza */
    return x; }
  function frame(){ raf=0; if(!st||!st.drag) return;
    var tx=goal(), d=tx-st.x; st.x=Math.abs(d)<.4?tx:st.x+d*.5;   /* insegue il dito: niente salto all'inizio, nessun ritardo dopo */
    st.sc+=(1.1-st.sc)*.35;
    st.ind.style.transform="translateX("+st.x.toFixed(2)+"px) scale("+st.sc.toFixed(3)+")";
    var g=st.g, k=nearest(g,st.x+g[0].w/2); if(k!==st.k){ if(st.k>=0) g[st.k].b.classList.remove("hov"); g[k].b.classList.add("hov"); if(st.k>=0) haptic(); st.k=k; }
    if(st.x!==tx||Math.abs(st.sc-1.1)>.002) raf=requestAnimationFrame(frame);
  }
  host.addEventListener("touchstart",function(e){ st=null; if(window.innerWidth>=960||e.touches.length!==1||document.body.classList.contains("navhide")) return;
    var ind=host.querySelector(".tab-ind"); if(!ind) return; var t=e.touches[0];
    st={x0:t.clientX, y0:t.clientY, fx:0, drag:false, ind:ind, k:-1, sc:1, v:0, lx:t.clientX, lt:performance.now(), left:host.getBoundingClientRect().left+host.clientLeft};
  },{passive:true});
  host.addEventListener("touchmove",function(e){ if(!st) return; var t=e.touches[0], dx=t.clientX-st.x0, dy=t.clientY-st.y0;
    if(!st.drag){ if(Math.abs(dx)<6 && Math.abs(dy)<6) return; if(Math.abs(dy)>Math.abs(dx)*1.2){ st=null; return; }
      st.drag=true; st.g=tabsGeo(); host.classList.add("dragging"); if(st.ind.getAnimations) st.ind.getAnimations().forEach(function(a){ a.cancel(); });
      var cur=0; st.g.forEach(function(q,i){ if(q.b.getAttribute("aria-current")==="page") cur=i; }); st.k=-1; st.ind.style.width=st.g[cur].w+"px"; st.x=st.g[cur].x; st.ind.style.willChange="transform"; }
    e.preventDefault(); var now=performance.now(), iv=(t.clientX-st.lx)/Math.max(1,now-st.lt); st.v=st.v*.4+iv*.6; st.lx=t.clientX; st.lt=now;
    st.fx=t.clientX-st.left; if(!raf) raf=requestAnimationFrame(frame);
  },{passive:false});
  function end(e,cancel){ if(!st) return; var s0=st; st=null; if(raf){ cancelAnimationFrame(raf); raf=0; } if(!s0.drag) return;
    if(e&&e.cancelable) e.preventDefault();   /* niente tocco "fantasma" sul pulsante sotto il dito */
    host.classList.remove("dragging"); s0.g.forEach(function(q){ q.b.classList.remove("hov"); });
    /* con uno slancio deciso si va alla sezione verso cui si stava andando, anche se il dito non c'è ancora arrivato */
    var w=s0.g[0].w, proj=s0.x+w/2+Math.max(-1.2,Math.min(1.2,s0.v))*110;
    var k=nearest(s0.g,cancel?s0.x+w/2:proj), to=s0.g[k], from=s0.x, sc=s0.sc;
    s0.ind.style.transform="translateX("+to.x+"px)";
    if(s0.ind.animate) s0.ind.animate([{transform:"translateX("+from+"px) scale("+sc+")"},{transform:"translateX("+to.x+"px) scale(1)"}],{duration:380,easing:"cubic-bezier(.25,1.2,.4,1)"});
    setTimeout(function(){ s0.ind.style.willChange=""; },400);
    TABPOS=[to.x,to.w];   /* la pillola è già in viaggio: il ridisegno della barra non deve farla ripartire da dove era prima */
    if(!cancel && to.b.getAttribute("aria-current")!=="page"){ haptic(); to.b.classList.add("hov");
      /* la pagina si ridisegna appena la pillola è partita, così il movimento non si inceppa */
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ to.b.click(); }); }); }
  }
  host.addEventListener("touchend",function(e){ end(e,false); },{passive:false});
  host.addEventListener("touchcancel",function(e){ end(e,true); },{passive:false});
})();

(function(){ var pend=false;
  new MutationObserver(function(){ if(pend) return;
  pend=true;
  requestAnimationFrame(function(){ pend=false;
  segInd(document);
  tabInd();
  fitNames(); }); }).observe(document.body,{childList:true,subtree:true});
  window.addEventListener("resize",function(){ SEGPOS={};
  TABPOS=null;
  segInd(document);
  tabInd(); }); })();
render(); boot();
/* app salvata sul telefono: si apre subito anche senza rete */
if("serviceWorker" in navigator && !window.claude && (location.protocol==="https:"||location.hostname==="localhost")){ window.addEventListener("load",function(){ navigator.serviceWorker.register("sw.js").catch(function(){}); }); }
if(typeof module!=="undefined") module.exports.parse=parsePaste, module.exports.S=function(){return S;}, module.exports.apply=function(p){parsed=p;applyPaste();};
/* Tocco mentre la pagina scorre ancora (inerzia): l'iPhone usa quel tocco solo per fermare la pagina e non fa partire il clic.
   Qui il clic lo facciamo noi: se il dito si appoggia mentre la pagina scorre e si stacca subito, senza spostarsi,
   premiamo il pulsante (o la riga) che c'era sotto il dito. Vale sia quando Safari manda la fine del tocco sia quando lo annulla.
   Un clic vero di Safari subito dopo (doppione) viene scartato. Con la pagina ferma non cambia nulla. */
var TAPDBG=(function(){ var on=false; try { on=localStorage.getItem("baggese-tapdbg")==="1"; } catch(e){}
  var c={s:0,a:0,f:0,x:0,k:0,n:0}, box=null;
  function draw(){ if(!on){ if(box){ box.remove(); box=null; } return; } if(!box){ box=document.createElement("div"); box.className="tapdbg"; document.body.appendChild(box); }
    box.innerHTML='<b>Prova dei tocchi</b> scorrimento '+c.s+' · tocchi mentre scorre '+c.a+' · fine '+c.f+' · annullati '+c.x+' · premuti da noi '+c.k+' · clic di Safari '+c.n; }
  return { get on(){ return on; }, set:function(v){ on=!!v; try { localStorage.setItem("baggese-tapdbg",on?"1":"0"); } catch(e){} if(on) c={s:0,a:0,f:0,x:0,k:0,n:0}; draw(); },
    n:function(k){ if(!on) return; c[k]++; draw(); }, draw:draw }; })();
(function(){
  var lastT=-1e9, st=null, sup=null, lastS=0, ACT="button,a[href],summary,label,[data-tab],[data-go],[data-view],[data-team],[role=button]";
  function onScroll(){ var now=performance.now(); if(now-lastS>250) TAPDBG.n("s"); lastS=now; lastT=now; }
  document.addEventListener("scroll",onScroll,{passive:true,capture:true});
  window.addEventListener("scroll",onScroll,{passive:true});
  function down(x,y){ var now=performance.now(); if(now-lastT>140) return null; TAPDBG.n("a"); return {x:x,y:y,t:now}; }
  document.addEventListener("touchstart",function(e){ st=null; if(e.touches.length!==1) return; var t=e.touches[0]; st=down(t.clientX,t.clientY); },{passive:true,capture:true});
  document.addEventListener("touchmove",function(e){ if(!st) return; var t=e.touches[0]; if(Math.abs(t.clientX-st.x)>12||Math.abs(t.clientY-st.y)>12) st=null; },{passive:true,capture:true});
  function fire(s,x,y,ev){ if(performance.now()-s.t>600) return;
    var el=document.elementFromPoint(x,y); if(!el||el.closest("input,select,textarea")) return;
    var a=el.closest(ACT); if(!a||a.disabled||a.getAttribute("aria-disabled")==="true") return;
    if(ev&&ev.cancelable) ev.preventDefault();
    sup={x:x,y:y,t:performance.now()}; TAPDBG.n("k"); a.click(); }
  document.addEventListener("touchend",function(e){ var s=st; st=null; if(!s) return; TAPDBG.n("f"); if(e.defaultPrevented) return; var c=e.changedTouches[0]; fire(s,c.clientX,c.clientY,e); },{passive:false,capture:true});
  document.addEventListener("touchcancel",function(){ var s=st; st=null; if(!s) return; TAPDBG.n("x"); fire(s,s.x,s.y,null); },{passive:true,capture:true});
  document.addEventListener("click",function(e){ if(!e.isTrusted) return; if(sup&&performance.now()-sup.t<600&&Math.abs(e.clientX-sup.x)<40&&Math.abs(e.clientY-sup.y)<40){ sup=null; TAPDBG.n("n"); e.preventDefault(); e.stopImmediatePropagation(); } },true);
  if(TAPDBG.on) setTimeout(TAPDBG.draw,0);
})();

