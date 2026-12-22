
/* ===== PAGINE: Partite, Classifica, Squadre e Gestione parlano la stessa lingua della Home (dicembre 2026) =====
   Titolo stirato da bordo a bordo che si schiaccia scorrendo, menu a capsula che si allunga per le sottosezioni,
   strisce della maglia che portano da una pagina all'altra, righe che si riempiono con i colori delle squadre. */
var PG={tab:null,y:0,cx:null};
function pgHead(){ var r=document.documentElement; if(tab==="home"){ r.classList.remove("pz"); return; } r.classList.add("pz"); var ph=document.querySelector("#app .dk-ph"); if(!ph) return;
  var team=tab==="rosa", tid=team?curRosaTeam():me(), h1=ph.querySelector("h1"), tx=team?tname(tid):h1?h1.textContent:"", col=hexOf(sxDeep(tcol(tid)));
  var v=ph.parentNode; v.style.setProperty("--pc",col); ph.classList.add("pz-b","pz-"+tab); var t=ph.querySelector(".pz-t"); if(!t){ t=document.createElement("div"); t.className="pz-t"; t.setAttribute("aria-hidden","true"); ph.insertBefore(t,ph.firstChild); if(PG.ro) PG.ro.disconnect(); if(window.ResizeObserver){ PG.ro=new ResizeObserver(pgSize); PG.ro.observe(t); } }
  if(t._x!==tx){ t._x=tx; t.innerHTML='<span class="pz-i">'+tx.toUpperCase().split("").map(function(c){ return '<i>'+(c===" "?"&nbsp;":esc(c))+'</i>'; }).join("")+'</span>'; } pgSize();
  if(tab==="partite"&&PG.tab!==tab) requestAnimationFrame(function(){ var c=$("roundChips"), o=c&&c.querySelector('.on,[aria-pressed="true"],[aria-current]'); if(o){ var a=o.getBoundingClientRect(), b=c.getBoundingClientRect(); c.scrollTo({left:c.scrollLeft+a.left-b.left-(b.width-a.width)/2,behavior:"instant"}); } }); }
/* il titolo è disegnato una volta a 200px e poi stirato: larghezza piena, altezza fissa */
function pgSize(){ var t=document.querySelector(".pz-t"); if(!t||tab==="home") return; var i=t.firstElementChild, cx=PG.cx||(PG.cx=document.createElement("canvas").getContext("2d")); cx.font="800 200px Titoli"; var m=cx.measureText(t._x.toUpperCase()), H=t.clientHeight, W=t.clientWidth, cap=cx.measureText("H").actualBoundingBoxAscent, ab=(m.fontBoundingBoxAscent-m.fontBoundingBoxDescent)/2, w=i.offsetWidth||1, sy=H/cap;
  i.style.transform="translate(0,"+(H-ab*sy).toFixed(2)+"px) scale("+(W/w).toFixed(4)+","+sy.toFixed(4)+")"; i.style.setProperty("--oy",(ab-cap).toFixed(1)+"px"); }
addEventListener("resize",function(){ clearTimeout(pgSize._t); pgSize._t=setTimeout(pgSize,60); });
if(document.fonts&&document.fonts.load) document.fonts.load('800 200px Titoli','ABCDEFGHILMNOPQRSTUVZ').then(pgSize,function(){});
/* le lettere si allungano dall'alto, una dopo l'altra */
function pgLetters(){ sxQ(document,".pz-t i").forEach(function(l,i){ sxAn(l,[{transform:"scaleY(.04)"},{transform:"none"}],760,140+i*34,SX_SOF); }); }
sxEnter=(function(orig){ return function(){ orig(); if(tab!=="home") pgLetters(); }; })(sxEnter);
/* il menu: scendendo si richiude, risalendo mostra di nuovo le sottosezioni */
function pgMenu(){ var y=Math.max(0,window.scrollY||0), r=document.documentElement; if(y<90||y<PG.y-6) r.classList.remove("pz-dn"); else if(y>PG.y+3) r.classList.add("pz-dn"); PG.y=y; }
addEventListener("scroll",pgMenu,{passive:true});
render=(function(orig){ return function(){ var was=PG.tab, r=orig.apply(this,arguments); if(mode==="loading") return r; pgHead(); sxNav(); var d=document.documentElement;
  if(was!==tab){ PG.tab=tab; d.classList.remove("pz-dn"); if(tab==="home") d.classList.remove("pz-cut"); if(was&&tab!=="home"&&!SX_RM.matches){ d.classList.add("pz-cut"); clearTimeout(PG.t); PG.t=setTimeout(function(){ d.classList.remove("pz-cut"); },1100); } }
  return r; }; })(render);
/* le righe si riempiono con i colori: metà e metà per una partita, tutta per una squadra */
function pgMatch(id){ for(var i=0;i<S.matches.length;i++) if(S.matches[i].id===id) return S.matches[i]; return null; }
document.addEventListener("pointerover",function(e){ if(e.pointerType==="touch"||!e.target.closest||tab==="home") return; var b=e.target.closest(".rc-card .board.dk-bd"), m;
  if(b){ if(b._f) return; m=pgMatch(b.getAttribute("data-view")); if(!m) return; var c=sxPair(m.homeId,m.awayId,me()), f=document.createElement("span"); b._f=1; f.className="pz-f"; f.setAttribute("aria-hidden","true"); f.innerHTML='<i style="background:'+c[0]+'"></i><i style="background:'+c[1]+'"></i>'; b.insertBefore(f,b.firstChild); f.offsetWidth; return; }
  b=e.target.closest(".only-wide tbody tr"); if(b){ if(b._f) return; m=b.querySelector("[data-team]"); if(m){ b._f=1; b.style.setProperty("--hc",hexOf(sxDeep(tcol(m.getAttribute("data-team"))))); } return; } },{passive:true});
