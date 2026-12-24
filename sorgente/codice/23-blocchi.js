/* ===== TELEFONO: HOME PULITA (classe uno) =====
   La disposizione resta quella di sempre: qui si rifinisce l'interno dei singoli blocchi. Ogni blocco dice una cosa sola,
   il resto si apre con un tocco e il telefono ricorda quali tendine hai lasciato aperte. */
function blEl(html){ var t=document.createElement("template"); t.innerHTML=html; return t.content; }
var BLP={}; try{ BLP=JSON.parse(localStorage.getItem("baggese-aperti")||"{}")||{}; }catch(e){}
/* tendina: "prima" mette il pulsante sopra al contenuto invece che sotto */
function blPiega(k,nome,nodi,prima){ var on=!!BLP[k], c='<div class="bl-fg"><div class="bl-fi"></div></div>', b='<button type="button" class="bl-fb" data-bl="'+k+'" aria-expanded="'+on+'"><span>'+nome+'</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button>', f=blEl('<div class="bl-fo'+(on?' open':'')+'">'+(prima?b+c:c+b)+'</div>').firstChild, d=f.querySelector(".bl-fi"); nodi.forEach(function(n){ if(n) d.appendChild(n); }); return f; }
document.addEventListener("click",function(e){ var b=e.target.closest&&e.target.closest("[data-bl]"); if(!b) return; var k=b.getAttribute("data-bl"), on=!BLP[k], f=b.parentNode; BLP[k]=on; try{ localStorage.setItem("baggese-aperti",JSON.stringify(BLP)); }catch(x){} haptic(); b.setAttribute("aria-expanded",String(on)); if(!mvTendina([{it:f,b:f.querySelector(".bl-fg"),on:on}])) f.classList.toggle("open",on); });
/* 1. Prossima partita: una scena sola dentro la fascia. Chi, quando e il pronostico; il confronto si apre sotto */
var BL_GG=["Domenica","Lunedì","Martedì","Mercoledì","Giovedì","Venerdì","Sabato"];
function blPartita(k,next){ var H=next.homeId, A=next.awayId, my=me(), dove=H===my?"in casa":"in trasferta", hx=k.querySelector(".hx"), ls=hx.querySelector(".hx-ls"), nh=k.querySelector(".hm-nh"), ct=k.querySelector(".hm-ct"), rs=hx.querySelectorAll(":scope>.hx-r"), rH=tableRow(H);
  [[".l",H],[".r",A]].forEach(function(x){ var r=tableRow(x[1]), e=k.querySelector(".hm-ns"+x[0]); if(r&&r.g) e.insertAdjacentHTML("beforeend",'<small>'+r.pos+'° · '+r.pts+' pt</small>'); });
  if(rH&&rH.g&&rs.length>3){ rs[0].remove(); rs[1].remove(); }   /* posizione e punti sono già sotto i nomi */
  hx.querySelectorAll(".hx-ch i").forEach(function(i){ i.textContent=(/r-([VNP])/.exec(i.className)||[])[1]||""; });
  var g=daysTo(next.date), quando=g===0?"oggi":g===1?"domani":g>1?"tra "+g+" giorni":"", md=mdState(next), p=(next.date||"").split("-"), z;
  nh.innerHTML='<span>'+(next.round?next.round+'ª giornata ':'')+dove+(quando?', <b>'+quando+'</b>':'')+'</span>';
  /* la data in grande; il giorno della partita torna in grande l'orario, con il conto alla rovescia */
  if(p.length===3&&!(md&&md.day===0)) ct.innerHTML='<small>'+BL_GG[new Date(+p[0],+p[1]-1,+p[2]).getDay()]+'</small><b class="num pp-g">'+(+p[2])+' '+(fmtDate(next.date).split(" ")[2]||"")+'</b>'+(next.time?'<small>ore '+esc(next.time)+'</small>':'');
  else if((z=ct.querySelectorAll("small")).length>1) z[z.length-1].remove();
  var pn=hx.querySelector(".hx-pn"), mod=prModel(), od=pn&&mod&&simOdds(mod,H,A), altri=Array.prototype.filter.call(hx.children,function(c){ return c!==ls; }); if(pn) pn.remove(); altri.push(ls);
  if(od){ var a=Math.round(od.p1*100), b=Math.round(od.p2*100), x=Math.max(0,100-a-b), B=function(v,c){ return '<i class="'+c+'" style="flex-grow:'+Math.max(v,3)+'"></i>'; }, N=function(v){ return '<b class="num">'+v+'%</b>'; };
    hx.insertAdjacentHTML("beforeend",'<div class="bl-pr" role="img" aria-label="'+esc('Pronostico: '+tname(H)+' '+a+'%, pareggio '+x+'%, '+tname(A)+' '+b+'%')+'"><div class="bl-pb">'+B(a,H===my?'me':'')+B(x,'x')+B(b,A===my?'me':'')+'</div><div class="bl-pl"><span>'+N(a)+'</span><span>Pronostico, pari '+N(x)+'</span><span>'+N(b)+'</span></div></div>'); }
  hx.appendChild(blPiega("cf","Confronto",altri,true)); k.classList.add("pp-c"); }
/* 2. Ultimo risultato: una squadra per riga, il gol in fondo. I marcatori sono nella scheda della partita, a un tocco */
function blUltimo(s,last){ var r=resultFor(last,me()), H=last.homeId, A=last.awayId, riga=function(id,g,v){ return '<span class="ur-r'+(v?' v':'')+'"><span class="ur-s">'+crest(id,28)+'</span><b class="ur-n">'+esc(tname(id))+'</b><b class="hl-s num">'+esc(g)+'</b></span>'; };
  s.classList.add("ur"); s.innerHTML='<div class="card-head" data-view="'+last.id+'"><h2>Ultimo risultato</h2><span class="meta">'+(last.round?'<span class="bl-gi">'+last.round+'ª · </span>':'')+esc(fmtDate(last.date))+'<svg class="ur-f" viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 6l6 6-6 6"/></svg></span></div><button type="button" class="hl" data-view="'+last.id+'" aria-label="'+esc(tname(H)+' '+(last.tav?'a tavolino':last.hg+' a '+last.ag)+' '+tname(A)+', '+resLabel(r))+'">'+riga(H,last.tav?'tav.':last.hg,+last.hg>+last.ag)+riga(A,last.tav?'tav.':last.ag,+last.ag>+last.hg)+'</button>'; }
/* 3. La stagione: in alto a destra la linea delle posizioni, giornata per giornata */
function blStagione(s){ var my=me(), h=history().by[my]||[], n=S.teams.length, m=s.querySelector(".card-head .meta"); if(h.length<4||!m) return; var W=104, H=28, X=function(i){ return 3+i*(W-10)/(h.length-1); }, best=h.reduce(function(a,b){ return b.pos<a?b.pos:a; },99), wor=h.reduce(function(a,b){ return b.pos>a?b.pos:a; },0), Y=function(p){ return 4+(p-best)*(H-10)/Math.max(4,wor-best); }, last=h[h.length-1], d=h.map(function(p,i){ return (i?'L':'M')+X(i).toFixed(1)+' '+Y(p.pos).toFixed(1); }).join('');
  var pt=/^(\d+) pt in casa · (\d+)/.exec(m.textContent); m.outerHTML='<span class="bl-ln" role="img" aria-label="'+esc('Posizione giornata per giornata: ora '+last.pos+'°, migliore '+best+'°')+'"><svg viewBox="0 0 '+W+' '+H+'" width="'+W+'" height="'+H+'"><path class="a" d="'+d+'L'+X(h.length-1).toFixed(1)+' '+H+'L3 '+H+'Z"/><path class="l" d="'+d+'"/><circle cx="'+X(h.length-1).toFixed(1)+'" cy="'+Y(last.pos).toFixed(1)+'" r="3.5"/></svg><b class="num">'+last.pos+'°</b></span>';
  var k=s.querySelector(".stk-line"), t=pt?'<span class="bl-pt">'+pt[1]+' pt casa, '+pt[2]+' fuori</span>':''; if(!t) return; if(k) k.insertAdjacentHTML("beforeend",t); else s.insertAdjacentHTML("beforeend",'<p class="stk-line">'+t+'</p>'); }
/* 4. Classifica: la scala delle posizioni, con le zone e il punto dove siamo */
function blClassifica(l){ var my=me(), r=tableRow(my), n=S.teams.length; if(!r||!r.g||n<8) return; var h=''; for(var i=1;i<=n;i++){ var z=zoneOf(i); h+='<i'+(i===r.pos?' class="on"':'')+(z?' style="--zc:var(--z-'+z+')"':'')+'>'+(i===r.pos?'<b class="num">'+i+'°</b>':'')+'</i>'; }
  var g=l.parentNode.querySelector(".hm-goal"), e=blEl('<div class="bl-sc" role="img" aria-label="'+r.pos+'° posto su '+n+'">'+h+'</div>'); l.parentNode.insertBefore(e,g||l); }
/* 5. Marcatori: il capocannoniere con la maglia, gli altri tre affiancati */
function blMarcatori(b){ var my=me(), t=topScorers(my,4); if(!t.length) return;
  b.outerHTML='<div class="bl-mk"><button type="button" class="bl-m1" data-player="'+t[0].p.id+'">'+shirtSvg(my)+'<span><b>'+esc(t[0].p.name)+'</b><small>Capocannoniere</small></span><b class="num">'+t[0].g+'</b></button>'+(t.length>1?'<div class="bl-tre">'+t.slice(1).map(function(o){ return '<button type="button" data-player="'+o.p.id+'" aria-label="'+esc(o.p.name+', '+o.g+' gol')+'"><b class="num">'+o.g+'</b><span class="ellipsis">'+esc(blCognome(o.p.name))+'</span></button>'; }).join('')+'</div>':'')+'</div>'; }
/* cognome da "Di Maggio Simone": l'ultima parola è il nome, tranne quando è una sola */
function blCognome(n){ var w=n.trim().split(/\s+/); return w.length>1?w.slice(0,-1).join(" "):n; }
/* il resto della Home: cosa resta in vista e cosa va nelle tendine */
function blPulita(g){ var q=function(c){ return g.querySelector(c); }, e, n;
  /* la stagione: finché il ritorno non comincia si vedono i risultati fatti; date del ritorno e serie nella piega */
  if((e=q(".hs"))){ var gr=e.querySelector(".hs-g"), st=e.querySelector(".stk-line"), l=gr?gr.querySelectorAll(".hs-l"):[], due=[], rit=l[1]; if(rit){ for(n=rit;n;n=n.nextSibling) due.push(n); if(!due.some(function(x){ return /\br-[VNP]\b/.test(x.className||""); })){ var g2=gr.cloneNode(false); due.forEach(function(x){ g2.appendChild(x); }); due=[g2]; if(l[0]) l[0].textContent=""; rit.textContent=""; gr.classList.add("sola"); g2.classList.add("sola"); } else due=[]; }
    if(due.length||st) e.appendChild(blPiega("st",due.length?"Ritorno e serie":"Serie",[due[0],st])); }
  /* classifica: dove siamo, chi c'è subito sopra e subito sotto; obiettivo e proiezione nella piega */
  if((e=q(".bl-sc"))){ var card=e.closest(".card"), li=card.querySelector(".list"), go=card.querySelector(".hm-goal"), my=me(), rg=li?Array.prototype.slice.call(li.querySelectorAll(".mini-row")):[], k=-1; rg.forEach(function(r,i){ if(r.classList.contains("me")) k=i; }); if(k>=0){ var a=Math.max(0,Math.min(k-1,rg.length-3)); rg.forEach(function(r,i){ if(i<a||i>a+2) r.remove(); }); li.querySelectorAll(":scope>:not(.mini-row)").forEach(function(x){ x.remove(); }); }
    /* i marcatori hanno un riquadro loro */
    var hr=card.querySelector("hr.sep"), mk=document.createElement("section"); mk.className="card"; if(hr){ while(hr.nextSibling) mk.appendChild(hr.nextSibling); hr.remove(); card.parentNode.insertBefore(mk,card.nextSibling); }
    if(go) card.appendChild(blPiega("ob","Obiettivo e proiezione",[go])); }
  /* da scoprire: quattro pulsanti in fila */
  if((e=q(".ds"))){ e.classList.add("bl-ds"); var T=[[/^Simula/,"Simula"],[/^Top 11/,"Top 11"],[/^Statistiche/,"Statistiche"],[/fine stagione/,"Fine stagione"]]; e.querySelectorAll(".srow").forEach(function(r){ var b=r.querySelector("b"), t=b.textContent; T.forEach(function(x){ if(x[0].test(t)){ r.setAttribute("aria-label",t); b.textContent=x[1]; } }); }); } }
vHome=(function(orig){ return function(){ var h=orig.apply(this,arguments); if(!mvOn()||S.teams.length<2) return h; var d=document.createElement("div"); d.appendChild(blEl(h)); var g=d.querySelector(".home-grid"); if(!g) return h;
  var my=me(), mine=S.matches.filter(function(m){ return involves(m,my); }).sort(sortMatches), next=mine.filter(function(m){ return !played(m); })[0], last=mine.filter(played).slice(-1)[0], q=function(c){ return g.querySelector(c); }, e;
  try{ if(next&&(e=q(".hm-blk"))) blPartita(e,next); if(last&&(e=q(".hl"))) blUltimo(e.closest(".card"),last); if((e=q(".hs"))) blStagione(e); if((e=q(".list>.mini-row"))) blClassifica(e.parentNode); if((e=q(".hm-sc"))) blMarcatori(e); blPulita(g); }catch(x){ return h; }
  return d.innerHTML; }; })(vHome);
/* 6. Squadre: forma con il risultato colorato, calendario con la difficoltà di ogni avversaria */
teamCalCard=(function(orig){ return function(){ var h=orig.apply(this,arguments); if(!mvOn()||!h) return h; var c=blEl(h), n=S.teams.length; c.querySelectorAll(".rcal-o>b").forEach(function(b){ var p=parseInt(b.textContent,10); b.className+=" bl-d "+(p<=n/3?"h":p>n*2/3?"e":"m"); }); var d=document.createElement("div"); d.appendChild(c); return d.innerHTML; }; })(teamCalCard);
/* Squadre › Leader: i primi quattro in vista, secondi e terzi in una tendina */
leadersCard=(function(orig){ return function(){ var h=orig.apply(this,arguments); if(!mvOn()||!h) return h; var d=blEl(h), c=d.querySelector(".card"), alt=document.createElement("div"); alt.className="bl-lr";
  c.querySelectorAll(".ldr-c").forEach(function(x){ var rs=x.querySelector(".ldr-rs"); if(rs.children.length){ var q=document.createElement("div"); q.innerHTML='<span class="ldr-lab">'+x.querySelector(".ldr-lab").textContent+'</span>'; q.appendChild(rs); alt.appendChild(q); } else rs.remove(); });
  c.classList.add("bl-ld"); if(alt.children.length) c.appendChild(blPiega("ld","Secondi e terzi",[alt])); var w=document.createElement("div"); w.appendChild(d); return w.innerHTML; }; })(leadersCard);
document.documentElement.classList.add("bl");
