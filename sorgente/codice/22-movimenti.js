/* ===== TELEFONO: MOVIMENTI (classe uno) =====
   Il rosso in alto è un elemento solo (#fascia) che resta sempre lì: cambiando pagina si allunga e si accorcia,
   mentre i riquadri entrano dal lato giusto. Con "riduci movimento" attivo nel telefono non si muove niente. */
var MV_RM=matchMedia("(prefers-reduced-motion: reduce)"), MV={};
/* la larghezza si legge solo quando cambia: chiederla al telefono nel mezzo di un aggiornamento lo costringe a rifare tutti i conti */
var MV_W=innerWidth, MV_UNO=document.documentElement.classList.contains("uno"); addEventListener("resize",function(){ MV_W=innerWidth; });
function mvOn(){ return MV_UNO&&MV_W<960; }
var MV_E="cubic-bezier(.2,.85,.2,1)";
/* la fascia prende altezza e colore dalla pagina: è un pezzo alto fisso che sale e scende (solo spostamento: lo fa la scheda grafica).
   La barra di stato del telefono resta grigia finché in apertura il rosso non arriva lassù */
function mvBar(){ if($("splash")&&!MV.bar&&mvOn()){ var t=getTheme(); document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){ var g=t==="dark"?"#0B0B0D":t==="light"?"#F1F1F3":m.dataset.orig; if(g) m.setAttribute("content",g); }); } }
nvBand=(function(orig){ return function(){ orig.apply(this,arguments); if(!mvOn()) return; mvBar(); var v=document.querySelector("#app>.view"), f=$("fascia"); if(!v) return; var nuova=!f; if(!f){ f=document.createElement("div"); f.id="fascia"; f.setAttribute("aria-hidden","true"); f.innerHTML="<b><i></i></b>"; document.body.insertBefore(f,document.body.firstChild); }
  var h=parseFloat(v.style.getPropertyValue("--band"))||0, top=v.getBoundingClientRect().top+(window.scrollY||0); var pc=tab==="home"&&v.querySelector(".pp-c .bl-fb"); if(pc) h=pc.getBoundingClientRect().bottom-v.getBoundingClientRect().top+52;   /* Home: la fascia contiene tutta la prossima partita */
  if(!h) return; MV.fh=Math.round(h+top); if(nuova) f.firstChild.style.transition="none"; f.firstChild.style.transform="translate3d(0,"+MV.fh+"px,0)"; if(nuova){ void f.offsetHeight; f.firstChild.style.transition=""; } }; })(nvBand);

/* ---------- scorrimento continuo: quello che esce e quello che entra si muovono insieme, come un foglio solo ---------- */
/* MV_A: due fotogrammi di attesa, così la pagina nuova è già pronta (fuori dallo schermo) quando tutto comincia a muoversi */
var MV_T=440, MV_A=34, MV_P="cubic-bezier(.3,.72,.12,1)";
/* i riquadri che escono. Se la pagina li butta via comunque si usano proprio loro (veri=true: nessuna copia, nessuno scatto), altrimenti una copia */
function mvGhost(nodes,veri){ var g=document.createElement("div"); g.className="view mv-gh"; g.setAttribute("aria-hidden","true"); g.inert=true; g.veri=!!veri; g.l=[]; nodes.forEach(function(n){ var r=n.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight||!r.width) return; g.l.push([veri?n:n.cloneNode(true),n.offsetLeft,r.top,r.width,Math.min(r.height,innerHeight-r.top+20)]); }); return g; }
function mvPosa(g){ g.l.forEach(function(x){ var c=x[0]; c.removeAttribute("id"); c.querySelectorAll("[id]").forEach(function(q){ if(q.tagName!=="clipPath") q.removeAttribute("id"); }); c.style.cssText+=";position:absolute;margin:0;transition:none;animation:none;transform:none;opacity:1;overflow:hidden;left:"+x[1]+"px;top:"+x[2]+"px;width:"+x[3]+"px;height:"+x[4]+"px"; g.appendChild(c); }); }
function mvStart(g,dir,from){ var W=MV_W, via=function(){ g.remove(); if(MV.gh2===g) MV.gh2=null; }; MV.from=from||0; g.animate([{transform:"translate3d("+(from||0)+"px,0,0)"},{transform:"translate3d("+(dir*-W)+"px,0,0)"}],{duration:MV_T,delay:MV_A,easing:MV_P,fill:"both"}).onfinish=via; setTimeout(via,MV_T+240); }
function mvMetti(g,from){ var sx=document.querySelector("#app>.view").getBoundingClientRect().left; if(MV.gh2) MV.gh2.remove(); MV.gh2=g; g.style.cssText="position:fixed;left:"+sx+"px;top:0;right:0;height:100%;transform:translate3d("+(from||0)+"px,0,0)"; mvPosa(g); $("app").appendChild(g); }
function mvOut(g,dir,from){ mvMetti(g,from); mvStart(g,dir,from); }
/* il cambio è diviso in due fotogrammi, così nessuno dei due è pesante: nel primo i riquadri vecchi si staccano dalla pagina (a vista non cambia
   niente), nel secondo entra il contenuto nuovo e partono insieme. La pagina prova a buttare via i vecchi: per ora restano, li toglie il foglio che esce */
function mvCambia(nodes,dir,from,cb){ var v=document.querySelector("#app>.view"), g=mvGhost(nodes,true); v.style.minHeight=v.offsetHeight+"px"; g.l.forEach(function(x){ x[0].remove=function(){}; }); mvMetti(g,from); requestAnimationFrame(function(){ mvStart(g,dir,from||0); cb(); MV.from=0; v.style.minHeight=""; }); }
function mvIn(nodes,dir){ var W=MV_W, f=MV.from||0, bx=swBoxes(nodes), rs=[]; MV.from=0; nodes.forEach(function(n){ if(n.nodeType!==1) return; if(MV.vic) n.querySelectorAll(".mk-pc").forEach(function(x){ x.classList.add("mv-fermo"); }); else rs=rs.concat(mvRighe(n)); });   /* prima si misura tutto, poi si muove */
  bx.forEach(function(n){ n.animate([{transform:"translate3d("+(dir*W+f)+"px,0,0)"},{transform:"none"}],{duration:MV_T,delay:MV_A,easing:MV_P,fill:"backwards"}); }); mvRows(rs,dir,60+MV_A); }
function mvSu(){ return mvOn()&&!MV_RM.matches&&!!document.body.animate; }
csOut=(function(o){ return function(nodes,dir,cb,from){ if(!mvSu()) return o.apply(this,arguments); requestAnimationFrame(function(){ mvCambia(swBoxes(nodes),dir,from,cb); }); }; })(csOut);
swOut=(function(o){ return function(nodes,dir,cb){ if(!mvSu()) return o.apply(this,arguments); requestAnimationFrame(function(){ mvCambia(swBoxes(nodes),dir,0,cb); }); }; })(swOut);
csIn=(function(o){ return function(nodes,dir){ if(!mvSu()) return o.apply(this,arguments); mvIn(nodes,dir); }; })(csIn);
swIn=(function(o){ return function(nodes,dir){ if(!mvSu()) return o.apply(this,arguments); mvIn(nodes,dir); }; })(swIn);
/* sezioni della squadra (Panoramica, Partite, Rosa, Numeri): stessa cosa */
function mvRosa(da,a){ if(!mvSu()||da===a) return 0; var o=Array.prototype.map.call(document.querySelectorAll("#app .seg [data-rtab]"),function(b){ return b.getAttribute("data-rtab"); }), d=o.indexOf(a)>o.indexOf(da)?1:-1; if(!MV.gia){ var pn=document.querySelector("#app [data-rpanel]:not([hidden])"); if(pn){ pn.classList.remove("rt-in"); mvOut(mvGhost(swBoxes(pn.children)),d,0); } } return d; }
/* Classifica col dito: la vista accanto si vede già mentre trascini, attaccata a quella di adesso */
function mvNear(s,ni,dx){ if(tab!=="classifica"||!mvSu()) return false; var cv=s.bs[ni].getAttribute("data-cls"); if(!cv) return false; var W=MV_W;
  if(s.nr&&s.nri!==ni) mvNearVia(s);
  if(!s.nr){ var d=clsHtml(cv), v=document.querySelector("#app>.view"), row=s.sg.closest(".row")||s.sg, sg=d.querySelector('.seg[aria-label="Classifica"]'), nr=sg&&(sg.closest(".row")||sg), k=0; if(!nr) return false; s.nas=[]; Array.prototype.every.call(d.children,function(c){ s.nas.push([c,c.style.display]); c.style.display="none"; return !(c===nr||c.contains(nr)); });
    var y0=window.scrollY||0, rt=row.getBoundingClientRect().top+y0, tbh=$("topbar").offsetHeight; if(y0>rt-tbh) k=y0-(rt-tbh-8); d.className="view mv-near"; d.style.top=(row.offsetTop+row.offsetHeight+12+k)+"px"; v.appendChild(d); s.nr=d; s.nri=ni; d.querySelectorAll(".mk-pc").forEach(function(x){ x.classList.add("mv-fermo"); }); fitNames(); }
  s.nr.style.transition="none"; s.nr.style.transform="translate3d("+(dx+(dx<0?W:-W)).toFixed(1)+"px,0,0)"; return true; }
function mvNearVia(s,torna){ var d=s.nr, nas=s.nas; if(!d) return; s.nr=null; var via=function(){ d.remove(); d.className=""; d.removeAttribute("style"); nas.forEach(function(x){ x[0].style.display=x[1]; }); }; if(!torna){ via(); return; } d.style.transition="transform .34s cubic-bezier(.3,1.15,.4,1)"; d.style.transform="translate3d("+torna+"px,0,0)"; setTimeout(via,350); }
/* le righe di classifica e marcatori arrivano in fila, una dopo l'altra, appena dietro al loro riquadro */
function mvRighe(v){ var H=innerHeight, o=[], l=v.querySelectorAll(".only-narrow .list>.crow[data-tid]"); for(var i=0;i<l.length&&o.length<13;i++){ var b=l[i].getBoundingClientRect(); if(b.top>H) break; if(b.height&&b.bottom>0) o.push(l[i]); } return o; }
function mvRows(rs,dir,wait){ rs.forEach(function(r,i){ r.animate([{opacity:0,transform:dir?"translate3d("+(dir*(36+i*7))+"px,0,0)":"translate3d(0,22px,0)"},{opacity:1,transform:"none"}],{duration:460,delay:(wait||0)+i*26,easing:MV_E,fill:"backwards"}); }); }

/* cambio pagina: la vecchia esce di lato mentre la nuova entra dall'altro; il rosso in alto resta fermo e il titolo cambia sul posto */
smooth=(function(orig){ return function(fn){ var v=document.querySelector("#app>.view"); if(!mvSu()||!v||mode==="loading") return orig.apply(this,arguments);
  var t0=tab, tm=curRosaTeam(), dir=document.documentElement.dataset.vt==="back"?-1:1, r=v.getBoundingClientRect(), fl=MV.fly, W=innerWidth; MV.fly=null; if(fl&&Date.now()-fl.t>500) fl=null; delete document.documentElement.dataset.vt; if(MV.gh) MV.gh.remove();
  var esce=mvParts(v), tit=esce.filter(mvHead), y=[]; fn(); var n=document.querySelector("#app>.view"); if(!n||n===v) return; var pag=tab!==t0||(tab==="rosa"&&curRosaTeam()!==tm);
  v.className="view mv-old"; v.setAttribute("aria-hidden","true"); v.inert=true; v.querySelectorAll("[id]").forEach(function(x){ if(x.tagName!=="clipPath") x.removeAttribute("id"); }); v.style.cssText+=";top:"+r.top+"px;left:"+r.left+"px;width:"+r.width+"px;height:"+Math.max(0,innerHeight-r.top)+"px"; v.querySelectorAll(".ric-b,.set-b").forEach(function(x){ x.style.display="none"; }); $("app").appendChild(v); MV.gh=v;
  var via=function(){ v.remove(); if(MV.gh===v) MV.gh=null; }; var land=fl&&mvLand(n,fl);
  if(!pag||land){ v.animate([{opacity:1},{opacity:0}],{duration:170,easing:"ease-out",fill:"both"}).onfinish=via; setTimeout(via,330); if(!pag) n.animate([{opacity:0},{opacity:1}],{duration:220,easing:"ease-out"}); else mvEnter(n,0); return; }
  esce.forEach(function(c){ if(tit.indexOf(c)>=0) c.animate([{opacity:1},{opacity:0}],{duration:130,easing:"ease-out",fill:"both"}); else c.animate([{transform:"none"},{transform:"translate3d("+(dir*-W)+"px,0,0)"}],{duration:MV_T,delay:MV_A,easing:MV_P,fill:"both"}); }); setTimeout(via,MV_T+MV_A+30); mvEnter(n,dir); }; })(smooth);
function mvHead(c){ return !c.classList.contains("team-hero")&&!c.closest(".home-grid")&&!c.closest("[data-rpanel]")&&(c.matches("header,.navback")||!!c.querySelector("h1")||(c.offsetHeight<48&&!!c.querySelector(".gsel,[data-gsel]"))); }
function mvParts(v){ var o=[]; Array.prototype.forEach.call(v.children,function(c){ if(c.classList.contains("home-grid")) Array.prototype.push.apply(o,c.children); else if(!c.classList.contains("ric-b")&&!c.classList.contains("set-b")&&!c.classList.contains("mv-gh")) o.push(c); }); var H=innerHeight; return swBoxes(o).filter(function(c){ var r=c.getBoundingClientRect(); return r.height&&r.bottom>-10&&r.top<H; }); }
function mvEnter(v,dir,wait){ wait=wait||0; var i=0, W=MV_W; mvParts(v).forEach(function(c){ if(mvHead(c)){ c.animate([{opacity:0},{opacity:1}],{duration:240,delay:wait+70,fill:"backwards",easing:"ease-out"}); return; }
    if(dir) c.animate([{transform:"translate3d("+dir*W+"px,0,0)"},{transform:"none"}],{duration:MV_T,delay:MV_A,easing:MV_P,fill:"backwards"});
    else c.animate([{opacity:0,transform:"translate3d(0,30px,0)"},{opacity:1,offset:.45},{opacity:1,transform:"none"}],{duration:560,delay:wait+i*45,easing:MV_E,fill:"backwards"}); i++; });
  var t=v.querySelector(":scope>div:first-of-type:not(.team-hero) h1,:scope>header.top h1"); if(t) mvTitle(t,wait); }
/* il titolo nuovo sale al posto del vecchio. Si muove il titolo stesso, senza cambiarne il contenuto: così la sua altezza resta identica e la
   pagina sotto non si sposta di un pixel */
function mvTitle(h,wait){ h.animate([{opacity:0,transform:"translate3d(0,16px,0)"},{opacity:1,transform:"translate3d(0,0,0)"}],{duration:420,delay:(wait||0)+70,easing:MV_E,fill:"backwards"}); }

/* apertura: il colore della squadra scende dall'alto fino al suo posto (quindi parte insieme alla barra di stato), lo stemma va nella
   testata e i riquadri salgono. Si muovono solo pezzi già pronti, con spostamenti, ingrandimenti e trasparenze */
var MV_AP=640;
function mvOpen(sp){ var st=sp.querySelector(".sp-c"), bl=st||sp.querySelector("svg"), v=document.querySelector("#app>.view"), f=$("fascia"); if(!bl||!v||!f||!MV.fh) return false; sp.dataset.via="1";
  var b=bl.getBoundingClientRect(), c=v.querySelector(".hm-top .crest"), q=c&&c.getBoundingClientRect(), nav=document.querySelector("nav.tabs"), E="cubic-bezier(.3,.72,.12,1)";
  MV.bar=1; nvBand(); sp.style.background="none"; sp.style.pointerEvents="none";
  f.firstChild.animate([{transform:"translate3d(0,0,0)"},{transform:"translate3d(0,"+MV.fh+"px,0)"}],{duration:MV_AP,easing:E});
  if(st&&q&&q.width){ var o=st.offsetWidth; c.style.visibility="hidden"; st.style.transition="none"; st.firstChild.animate([{opacity:1},{opacity:0}],{duration:300,fill:"both"});
    st.animate([{transform:"translate3d(0,0,0) scale("+b.width/o+")"},{transform:"translate3d("+(q.left+q.width/2-b.left-b.width/2)+"px,"+(q.top+q.height/2-b.top-b.height/2)+"px,0) scale("+q.width/o+")"}],{duration:500,easing:"cubic-bezier(.4,0,.15,1)",fill:"both"}); }
  else bl.animate([{opacity:1,transform:"none"},{opacity:0,transform:"scale(.86)"}],{duration:260,easing:"ease-in",fill:"both"});
  v.querySelectorAll(":scope>.set-b,:scope>.ric-b").forEach(function(x){ x.animate([{opacity:0},{opacity:1}],{duration:260,delay:300,fill:"backwards",easing:"ease-out"}); });
  if(nav) nav.animate([{opacity:0,transform:"translate3d(0,26px,0)"},{opacity:1,transform:"none"}],{duration:460,delay:270,easing:MV_E,fill:"backwards"});
  /* i riquadri entrano quando lo stemma è già passato */ mvEnter(v,0,270); mvFirst(v,190);
  /* lo stemma vero compare sotto quello in volo, ormai fermo nello stesso punto; quello in volo si toglie poco dopo: Safari disegna lo sfondo tondo in ritardo */
  setTimeout(function(){ if(c) c.style.visibility=""; },520); setTimeout(function(){ sp.remove(); },MV_AP+80);
  return true; }

/* le cifre importanti scorrono fino al valore, come un contatore. Il numero vero resta al suo posto (trasparente) e le cifre girano sopra, nella
   stessa identica posizione: alla fine si toglie la copia e non si muove niente */
function mvRoll(b,wait){ if(b._r||b.childNodes.length!==1||b.firstChild.nodeType!==3) return; var n=b.firstChild, t=n.data; if(!/\d/.test(t)||t.length>7) return; var B=b.getBoundingClientRect(), g=document.createRange(), k=0, last=null, o=document.createElement("span"), st=getComputedStyle(b).position==="static", l=[]; if(!B.width) return; b._r=1; o.className="mv-ov"; o.setAttribute("aria-hidden","true");
  t.split("").forEach(function(c,i){ g.setStart(n,i); g.setEnd(n,i+1); var q=g.getBoundingClientRect(); l.push([c,q.left-B.left-b.clientLeft,q.top-B.top-b.clientTop,q.width,q.height]); });
  o.innerHTML=l.map(function(q){ var box='left:'+q[1].toFixed(2)+'px;top:'+q[2].toFixed(2)+'px;width:'+q[3].toFixed(2)+'px;height:'+q[4].toFixed(2)+'px;line-height:'+q[4].toFixed(2)+'px', h=''; if(!/\d/.test(q[0])) return '<span style="'+box+'">'+esc(q[0])+'</span>'; for(var i=5;i>=0;i--) h+='<i>'+((+q[0]-i+10)%10)+'</i>'; return '<span class="d" style="'+box+'"><u>'+h+'</u></span>'; }).join("");
  if(st) b.style.position="relative"; b.style.webkitTextFillColor="transparent"; b.appendChild(o);
  o.querySelectorAll("u").forEach(function(u){ last=u.animate([{transform:"translate3d(0,0,0)"},{transform:"translate3d(0,-83.3333%,0)"}],{duration:900+k*110,delay:wait||0,easing:"cubic-bezier(.16,.9,.2,1)",fill:"both"}); k++; });
  last.onfinish=function(){ o.remove(); b.style.webkitTextFillColor=""; if(st) b.style.position=""; b._r=0; }; }
/* la classifica si apre com'era la giornata prima e si assesta: ognuno scivola al posto di oggi */
function mvSettle(v,wait){ wait=wait||0; var L=lastPlayedRound(), key=G+"|"+L; if(L<2||MV.set===key||!showArrows()||clsView!=="squadre"||clsSort!=="pts"||clsScope!=="all") return false; var by=history().by, rs=[].slice.call(v.querySelectorAll(".only-narrow .list>.crow[data-tid]")); if(rs.length<4) return false; var top=rs.map(function(r){ return r.offsetTop; }), any=false; MV.set=key;
  rs.forEach(function(r,i){ var h=by[r.getAttribute("data-tid")], p=h&&h[L-2]; if(!p||top[p.pos-1]===undefined) return; var d=top[p.pos-1]-top[i]; if(!d) return; any=true; var up=d>0; r.style.zIndex=up?3:1; r.style.background=r.classList.contains("me")?"linear-gradient(var(--mine),var(--mine)),var(--surface)":"var(--surface)"; var a=r.animate([{transform:"translate3d(0,"+d+"px,0)"},{transform:"none"}],{duration:900,delay:wait+240,easing:"cubic-bezier(.5,0,.1,1)",fill:"backwards"}); a.onfinish=function(){ r.style.zIndex=""; r.style.background=""; }; var m=r.querySelector(".mv"); if(m) m.animate([{opacity:0},{opacity:1}],{duration:260,delay:wait+1100,fill:"backwards"}); }); return any; }
/* quello che si raggiunge scorrendo si disegna quando lo vedi */
function mvWatch(v,wait){ if(!window.IntersectionObserver) return; if(MV.io) MV.io.disconnect(); var io=MV.io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.remove("mv-wait"); e.target.classList.add("mv-see"); io.unobserve(e.target); } }); },{rootMargin:"0px 0px -12% 0px",threshold:.2}); v.querySelectorAll(".hs-g").forEach(function(g){ var n=+g.style.getPropertyValue("--n")||15; g.querySelectorAll(".hs-h,.hs-c").forEach(function(c,i){ c.style.setProperty("--c",i%n); }); }); v.querySelectorAll(".hs-g,.hm-vsb").forEach(function(x){ x.classList.add("mv-wait"); x.style.setProperty("--w",(wait||0)+"ms"); io.observe(x); }); }
/* cosa si anima entrando in una pagina; in Home una volta sola, tornando indietro è già tutto al suo posto */
function mvFirst(v,wait){ if(tab==="home"){ if(MV.h1===G) return; MV.h1=G; } v.querySelectorAll(".hm-ct>b.num:not(.pp-g),.hl-s,.team-hero .stat b").forEach(function(b,i){ mvRoll(b,(wait||0)+140+i*60); }); if(tab==="home") mvWatch(v,wait); if(tab==="classifica"&&!mvSettle(v,MV_T-120)) mvRows(mvRighe(v),MV.pd||1,90); }
render=(function(orig){ return function(){ var sp=$("splash"), nuovo=sp&&!sp.dataset.going, was=MV.tab, wt=MV.tm, r; if(nuovo&&mvOn()&&!MV_RM.matches) MV.op=1; r=orig.apply(this,arguments); if(!mvOn()||mode==="loading") return r; var v=document.querySelector("#app>.view"); if(!v) return r; MV.tab=tab; MV.tm=curRosaTeam(); mvScroll(); if(MV_RM.matches||MV.op) return r; if(was!==tab||(tab==="rosa"&&wt!==MV.tm)) mvFirst(v); return r; }; })(render);

/* scorrendo: il titolo grande si raccoglie nella barra e la fascia rossa resta un po' indietro. Dove il telefono lo permette lo fa il foglio di
   stile, legato direttamente allo scorrimento (vedi 07-carattere.css): segue il dito senza ritardi. Altrove la barra compare e basta */
var MV_CSS=false; try{ MV_CSS=CSS.supports("animation-timeline","scroll()"); }catch(e){}
function mvScroll(){ MV.raf=0; if(!mvOn()||(MV_CSS&&!MV_RM.matches)) return; var su=(window.scrollY||0)>54; if(su!==MV.su){ MV.su=su; document.body.classList.toggle("mv-su",su); } }
addEventListener("scroll",function(){ if(!MV.raf) MV.raf=requestAnimationFrame(mvScroll); },{passive:true});

/* lo stemma toccato vola nella testata della squadra, e torna al suo posto */
document.addEventListener("click",function(e){ MV.fly=null; if(!mvOn()||MV_RM.matches||!e.target.closest||$("dlg").open) return; var b=e.target.closest("#app [data-team]"), bk=e.target.closest(".navback"), c=null, id=null;
  if(b&&tab!=="rosa"){ id=b.getAttribute("data-team"); c=(b.closest(".crow")||b).querySelector(".crest"); } else if(bk&&tab==="rosa"){ id=curRosaTeam(); c=document.querySelector("#app .team-hero .crest"); }
  if(!c||!id) return; var r=c.getBoundingClientRect(); if(r.bottom<50||r.top>innerHeight-80) return; MV.fly={id:id,r:r,c:c.cloneNode(true),t:Date.now()}; },true);
function mvLand(v,f){ var c=null; if(tab==="rosa"&&curRosaTeam()===f.id) c=v.querySelector(".team-hero .crest"); else if(tab==="classifica") c=v.querySelector('.crow[data-tid="'+f.id+'"] .crest'); else if(tab==="home") c=v.querySelector('.mini-row[data-team="'+f.id+'"] .crest'); if(!c) return false; var r=c.getBoundingClientRect(); if(!r.width||r.top>innerHeight-60||r.bottom<40) return false;
  var k=c.cloneNode(true), o=f.r; k.classList.add("mv-fly"); k.style.cssText+=";left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px"; var z=getComputedStyle(c), im=c.querySelector("img,svg"), ki=k.querySelector("img,svg"); ["backgroundColor","borderRadius","boxShadow","overflow","display","alignItems","justifyContent"].forEach(function(n){ k.style[n]=z[n]; }); if(im&&ki){ ki.style.width=im.getBoundingClientRect().width+"px"; ki.style.height=im.getBoundingClientRect().height+"px"; } document.body.appendChild(k); c.style.visibility="hidden"; var dx=o.left+o.width/2-r.left-r.width/2, dy=o.top+o.height/2-r.top-r.height/2, s=o.width/r.width, arc=Math.min(46,Math.abs(dy)*.14);
  k.animate([{transform:"translate("+dx+"px,"+dy+"px) scale("+s+")"},{transform:"translate("+dx*.42+"px,"+(dy*.42-arc)+"px) scale("+(s+(1-s)*.58)*1.14+")",offset:.42},{transform:"none"}],{duration:680,easing:"cubic-bezier(.35,.1,.15,1)",fill:"both"}); var fine=function(){ c.style.visibility=""; k.remove(); }; setTimeout(fine,690); return true; }
/* ---------- telefono: la partita si apre dalla riga toccata ----------
   La riga si solleva e cresce fino a diventare la scheda; gli stemmi scivolano al loro posto. */
var TO={};
document.addEventListener("click",function(e){ TO.p=null; if(!mvOn()||MV_RM.matches||!e.target.closest) return; var b=e.target.closest("#app [data-view]"); if(!b||$("dlg").open) return; var c=b.querySelectorAll(".crest"); if(!c.length) return; TO.p={el:b,id:b.getAttribute("data-view"),t:Date.now()}; },true);
function mvRects(b){ var c=b.querySelectorAll(".crest"); return {r:b.getBoundingClientRect(),c:Array.prototype.map.call(c,function(x){ return x.getBoundingClientRect(); })}; }
function mvFlip(d,o,back,done){ var m=mvRects(o.el), R=d.getBoundingClientRect(), W=innerWidth, dy=m.r.top-R.top, B=Math.max(0,R.height-m.r.height), l=Math.max(0,m.r.left-8), rt=Math.max(0,W-m.r.right-8), ea="cubic-bezier(.2,.85,.2,1)", ms=back?400:640, cr=d.querySelectorAll(".mh-side .crest"), cf=Array.prototype.map.call(cr,function(x){ return x.getBoundingClientRect(); });
  var A=[{transform:"translateY("+dy+"px)",clipPath:"inset(0px "+rt+"px "+B+"px "+l+"px round 16px 16px 16px 16px)",easing:ea},{transform:"none",clipPath:"inset(0px 0px 0px 0px round 28px 28px 0px 0px)"}];
  var run=function(el,k,op){ if(back){ k=k.slice().reverse().map(function(f){ var g={}; for(var n in f) g[n]=f[n]; if(f.offset!==undefined) g.offset=1-f.offset; g.easing="cubic-bezier(.4,.1,.3,1)"; return g; }); } var o2={duration:ms,fill:"both"}; for(var n in op||{}) o2[n]=op[n]; var a=el.animate(k,o2); if(!back) a.onfinish=function(){ a.cancel(); }; return a; };
  var a=run(d,A), bd=d.querySelector(".sh-band"), ve=document.createElement("i"); d.querySelectorAll(".mv-ve").forEach(function(x){ x.remove(); }); ve.className="mv-ve"; ve.innerHTML="<u></u><u></u>"; bd.insertBefore(ve,bd.firstChild); /* due ante bianche (la riga) si aprono dal centro e scoprono il colore */ run(ve.firstChild,[{transform:"scaleX(1)",easing:ea},{transform:"scaleX(0)",offset:.7},{transform:"scaleX(0)"}]); run(ve.lastChild,[{transform:"scaleX(1)",easing:ea},{transform:"scaleX(0)",offset:.7},{transform:"scaleX(0)"}]); setTimeout(function(){ ve.remove(); },900); if(m.c.length===cr.length) cr.forEach(function(x,i){ var f=cf[i], q=m.c[i], T="translate("+(q.left+q.width/2-f.left-f.width/2).toFixed(1)+"px,"+(q.top+q.height/2-(f.top+dy)-f.height/2).toFixed(1)+"px) scale("+(q.width/f.width).toFixed(3)+")"; run(x,[{transform:T,easing:ea},{transform:"none"}]); });
  d.querySelectorAll(".sh-band .row,.mh-mid,.mh-side strong,.mh-side .mh-pos,.dlg>:not(.sh-band)").forEach(function(x){ run(x,[{opacity:0},{opacity:0,offset:.18},{opacity:1}]); });
  run(d.querySelector(".dlg"),[{opacity:0},{opacity:0,offset:.6},{opacity:1}],{pseudoElement:"::before"});
  if(done) a.onfinish=done; }
showDlg=(function(orig){ return function(){ var d=$("dlg"), was=d.open, r=orig.apply(this,arguments), o=TO.p; TO.p=null; if(was) return r; d.classList.remove("mv-op"); TO.o=null; var b=d.querySelector(".sh-band"); if(!mvOn()||!b||!b.querySelector(".mh")) return r;
  if(o&&Date.now()-o.t<400&&o.el.isConnected){ var m=S.matches.filter(function(x){ return x.id===o.id; })[0]; if(m){ d.classList.add("mv-op"); TO.o=o; mvFlip(d,o,false); } } return r; }; })(showDlg);
closeDlg=(function(orig){ return function(){ var d=$("dlg"), o=TO.o; if(!d.open||!o||!d.classList.contains("mv-op")) return orig.apply(this,arguments); TO.o=null; var r=o.el.isConnected&&o.el.getBoundingClientRect(); if(!r||d.style.transform||d.scrollTop>40||r.top<60||r.bottom>innerHeight-40){ d.classList.remove("mv-op"); return orig.apply(this,arguments); }
  d.classList.add("mv-cl"); mvFlip(d,o,true,function(){ d.close(); d.classList.remove("mv-op","mv-cl"); d.getAnimations({subtree:true}).forEach(function(a){ a.cancel(); }); }); }; })(closeDlg);
/* ---------- telefono: tendine (Home, Statistiche, record, Top 11, carriera, righe della classifica) ----------
   L'altezza della pagina cambia una volta sola, poi si muove tutto per trasformazione: nessun ricalcolo a ogni fotogramma.
   Il contenuto sta fermo e si scopre dall'alto (una finestra che scende); quello che c'è sotto e il fondo dei riquadri scendono con lei.
   L: elenco di {it: elemento con la classe open, b: corpo, on: si apre?, clip: corpo senza contenitore interno}. Rende false se non si può (computer, meno movimento). */
var MV_TD=440, MV_TC="cubic-bezier(.32,.72,0,1)";
function mvTendina(L){ if(!mvSu()) return false; var T=MV.td, it0=L[0].it, dl=it0.closest("dialog"), root=dl||document.querySelector("#app>.view"), dr=dl&&dl.getBoundingClientRect(); if(!root||(dl&&Math.abs(dr.bottom-innerHeight)>2)) return false;
  if(T){ if(T.L.length===1&&L.length===1&&T.L[0].it===it0){ T.ok=!T.ok; it0._su=L[0].on; T.a.forEach(function(a){ a.reverse(); }); T.timer(); return true; } T.fine(); }   /* secondo tocco a metà strada: torna indietro da dov'è */
  var a=[], M=new Map(), C=new Map(), via=[], chiude=0, top0=dr?dr.top:0, giu=0, sotto=0;
  L.forEach(function(x){ x.it._su=x.on; if(x.on) x.it.classList.add("open"); }); L.forEach(function(x){ x.h=x.b.offsetHeight; if(!x.on) chiude+=x.h; });
  var piu=function(m,n,x){ var v=m.get(n)||[0,0]; v[x.on?0:1]-=x.h; m.set(n,v); }, figli=function(e,f){ Array.prototype.forEach.call(e.children,f); },
    /* gli elementi senza una scatola loro (display:contents) non si possono spostare: si spostano i figli */
    ogni=function(n,f){ if(n.hidden) return; if(getComputedStyle(n).display==="contents") figli(n,function(c){ ogni(c,f); }); else f(n); }, segue=function(n,x){ ogni(n,function(e){ piu(M,e,x); }); };
  L.forEach(function(x){ var n, p; for(n=x.b.nextElementSibling;n;n=n.nextElementSibling) segue(n,x); for(p=x.it;p&&p!==root;p=p.parentElement){ if(p.matches(".card,.car-fd")) piu(C,p,x); for(n=p.nextElementSibling;n;n=n.nextElementSibling) segue(n,x); } });
  /* chiudendo vicino al fondo la pagina si accorcia: tutto scende della stessa misura, così alla fine non salta */
  if(chiude){ if(dl){ var fin=Math.min(dl.offsetHeight,dl.scrollHeight-chiude); sotto=dl.offsetHeight-fin; giu=Math.max(0,dl.scrollTop-Math.max(0,dl.scrollHeight-chiude-fin)); } else { var y=window.scrollY||0; giu=Math.min(y,Math.max(0,Math.round(y-(document.documentElement.scrollHeight-chiude-innerHeight))));
      /* se si chiude qualcosa sopra la riga toccata, la riga resta sotto il dito ed è la pagina a rientrare */
      var sopra=0; L.forEach(function(x){ if(!x.on&&x.it!==it0&&(it0.compareDocumentPosition(x.it)&2)) sopra+=x.h; }); giu=Math.max(giu,Math.min(y,sopra)); } }
  if(giu) figli(root,function(m){ ogni(m,function(n){ if(n.matches(".ric-b,.set-b,.rt-stick,.mv-gh")) return; var v=M.get(n)||[0,0]; v[1]+=giu; M.set(n,v); }); });
  var H=innerHeight, vis=[]; M.forEach(function(v,n){ var r=n.getBoundingClientRect(); if((v[0]||v[1])&&r.height&&r.top+Math.min(v[0],v[1])<H+40&&r.bottom+Math.max(v[0],v[1])>-40) vis.push([n,v]); });
  /* il fondo di un riquadro che cresce: una copia ferma fa la parte alta, un'altra scende con il bordo in basso */
  C.forEach(function(v,box){ var c=getComputedStyle(box); if(/^rgba\(.*, 0\)$|transparent/.test(c.backgroundColor)) return; var h=box.offsetHeight, r=parseFloat(c.borderTopLeftRadius)||20, bw=parseFloat(c.borderTopWidth)||0, f='<i style="position:absolute;box-sizing:border-box;inset:0;background:'+c.backgroundColor+';border:'+c.borderTopWidth+' solid '+c.borderTopColor+';border-radius:'+r+'px;box-shadow:'+c.boxShadow+'"></i>', d=document.createElement("div");
    d.className="td-fondo"; d.setAttribute("aria-hidden","true"); d.style.cssText="top:"+(-bw)+"px;left:"+(-bw)+"px;right:"+(-bw)+"px;height:"+h+"px"; d.innerHTML='<div style="position:absolute;inset:0 -40px;clip-path:inset(0 0 '+(h-r-2)+'px 0)"><div style="position:absolute;inset:0 40px">'+f+'</div></div><div style="position:absolute;top:'+r+'px;left:-40px;right:-40px;bottom:-50px;overflow:hidden"><div style="position:absolute;left:40px;right:40px;top:'+(-r)+'px;height:'+h+'px">'+f+'</div></div>'; via.push([box,d,v]); });
  via.forEach(function(q){ q[0].appendChild(q[1]); q[0].classList.add("td-mv"); }); root.classList.add("td-in");
  var K=function(y,o){ var k={transform:"translate3d(0,"+y+"px,0)"}; if(o!==undefined) k.opacity=o; return k; }, an=function(el,k0,k1){ a.push(el.animate([k0,k1],{duration:MV_TD,easing:MV_TC,fill:"both"})); };
  L.forEach(function(x){ var i=x.b.firstElementChild, h=x.h, pieno=x.it.closest(".pp-c"), k=x.clip?[{clipPath:"inset(0 0 100% 0)",opacity:0},{clipPath:"inset(0 0 0% 0)",opacity:1}]:[K(-h),K(0)], z=[K(pieno?h:h-Math.min(12,h),pieno?1:0),K(0,1)]; if(!x.on){ k.reverse(); z.reverse(); } an(x.b,k[0],k[1]); if(!x.clip&&i) an(i,z[0],z[1]); });
  vis.forEach(function(q){ an(q[0],K(q[1][0]),K(q[1][1])); }); via.forEach(function(q){ an(q[1].lastChild.firstChild,K(q[2][0]),K(q[2][1])); });
  if(dl){ var t1=dl.getBoundingClientRect().top, d0=top0-t1; if(d0>.5||sotto>.5) an(dl,K(Math.max(0,d0)),K(sotto)); }
  T=MV.td={L:L,a:a,ok:true,fine:function(){ if(T.via) return; T.via=1; clearTimeout(T.t); if(MV.td===T) MV.td=null; var y0=window.scrollY||0; L.forEach(function(x){ x.it._su=undefined; x.it.classList.toggle("open",T.ok?x.on:!x.on); }); via.forEach(function(q){ q[1].remove(); q[0].classList.remove("td-mv"); }); root.classList.remove("td-in"); a.forEach(function(q){ q.onfinish=null; q.cancel(); }); if(!dl&&giu&&T.ok) window.scrollTo(0,Math.max(0,y0-giu)); },timer:function(){ clearTimeout(T.t); T.t=setTimeout(T.fine,MV_TD+160); }};
  a[0].onfinish=T.fine; T.timer(); return true; }
