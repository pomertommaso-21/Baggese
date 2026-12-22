
/* ===== STADIO: il disegno del computer (dicembre 2026) =====
   Menu in alto, Home che si apre con la prossima partita a tutto schermo, stagione e andamento in un'unica linea.
   Le animazioni muovono solo transform e opacity, partono quando si cambia pagina (mai a ogni ridisegno)
   e si spengono da sole se nel sistema è attivo "riduci movimento". */
var SX_RM=window.matchMedia?matchMedia("(prefers-reduced-motion: reduce)"):{matches:false}, SX_KEY=null, SX_IO=null, SX_CD=null;
(function(){ var r=document.documentElement, mq=window.matchMedia?matchMedia("(prefers-color-scheme: dark)"):null; r.classList.add("sx");
  var set=function(){ var t=r.getAttribute("data-theme"); r.classList.toggle("sx-d",t==="dark"||(t!=="light"&&!!mq&&mq.matches)); };
  set(); if(mq&&mq.addEventListener) mq.addEventListener("change",set); new MutationObserver(set).observe(r,{attributes:true,attributeFilter:["data-theme"]}); })();
/* molla vera (smorzata) come curva linear(): z vicino a 1 = nessun rimbalzo */
function sxSpr(z,w){ var a=[], q=w*Math.sqrt(Math.max(.0001,1-z*z)); for(var i=0;i<=40;i++){ var t=i/40, e=Math.exp(-z*w*t); a.push((1-e*(Math.cos(q*t)+z*w/q*Math.sin(q*t))).toFixed(4)); } a[40]="1"; return "linear("+a.join(",")+")"; }
var SX_LIN=!!(window.CSS&&CSS.supports&&CSS.supports("transition-timing-function","linear(0,1)")), SX_OUT="cubic-bezier(.16,1,.3,1)", SX_BOU=SX_LIN?sxSpr(.62,13):"cubic-bezier(.3,1.4,.5,1)", SX_SOF=SX_LIN?sxSpr(.86,9):SX_OUT;
document.documentElement.style.setProperty("--sof",SX_SOF); document.documentElement.style.setProperty("--bou",SX_BOU); document.documentElement.style.setProperty("--out",SX_OUT);
function sxAn(el,fr,ms,dl,ez,ps){ if(!el||!el.animate||SX_RM.matches) return null; var o={duration:ms,delay:dl||0,easing:ez||SX_OUT,fill:"backwards"}; if(ps) o.pseudoElement=ps; try { return el.animate(fr,o); } catch(e){ return null; } }

/* ---------- colori delle due squadre: abbastanza scuri per il bianco, e diversi tra loro ---------- */
function sxLum(c){ var f=function(x){ x/=255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); }; return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]); }
function sxDeep(h){ var c=rgbOf(hex(h,"#3A3D45")), n=0; while(1.05/(sxLum(c)+.05)<5.2&&n++<20) c=mixC(c,[0,0,0],.08); return c; }
function sxPair(H,A,my){ var a=sxDeep(tcol(H)), b=sxDeep(tcol(A)), d=Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2]);
  if(d<110){ var o=H===my?A:H, k=kit(o), alt=[k.c2,"#17181D"].map(sxDeep).filter(function(c){ var m=o===H?b:a; return Math.abs(c[0]-m[0])+Math.abs(c[1]-m[1])+Math.abs(c[2]-m[2])>=110; })[0]||[23,24,29]; if(o===H) a=alt; else b=alt; }
  return [hexOf(a),hexOf(b)]; }

/* ---------- Home: la partita a tutto schermo ---------- */
function sxKo(m){ if(!m||!m.date) return null; var d=m.date.split("-"), t=(m.time||"15:00").split(":"); return new Date(+d[0],+d[1]-1,+d[2],+t[0]||15,+t[1]||0).getTime(); }
function sxLong(m){ var k=sxKo(m); if(!k) return "Data da definire"; var s=new Date(k).toLocaleDateString("it-IT",{weekday:"long",day:"numeric",month:"long"}); return s.charAt(0).toUpperCase()+s.slice(1)+(m.time?", ore "+m.time:""); }
function sxDig(s){ return '<b class="sx-dg">'+String(s).split("").map(function(c){ return '<i><u>'+c+'</u></i>'; }).join("")+'</b>'; }
function sxParts(ms){ var s=Math.max(0,Math.floor(ms/1000)), p=function(n){ return (n<10?"0":"")+n; }; return [p(Math.floor(s/86400)),p(Math.floor(s/3600)%24),p(Math.floor(s/60)%60),p(s%60)]; }
function sxStage(X,my){ var m=X.next||X.last; if(!m) return ''; var pl=played(m), H=m.homeId, A=m.awayId, co=sxPair(H,A,my), ko=sxKo(m), left=ko?ko-Date.now():0, half=0; S.matches.forEach(function(x){ if(+x.round>half) half=+x.round; }); half=Math.ceil(half/2);
  var tm=function(id,s){ var r=tableRow(id); return '<button type="button" class="sx-tm '+s+'" data-team="'+id+'"><span class="sx-cr">'+crest(id,200)+'</span><span class="sx-nm"><span>'+esc(tname(id))+'</span></span>'+(r&&r.g?'<span class="sx-sb"><span>'+r.pos+'° con '+r.pts+' punti</span></span>':'')+'</button>'; };
  var mid;
  if(pl) mid='<div class="sx-sc num">'+sxDig(m.hg)+'<em>–</em>'+sxDig(m.ag)+'</div>';
  else if(ko&&left>0){ var p=sxParts(left); mid='<div class="sx-cd" data-ko="'+ko+'" role="timer" aria-label="'+esc(dkCdText(m.date+' '+(m.time||'')))+'">'+["giorni","ore","minuti","secondi"].map(function(l,i){ return '<span class="sx-un">'+sxDig(p[i])+'<small>'+l+'</small></span>'; }).join("")+'</div>'; }
  else mid='<div class="sx-sc num"><b>'+(ko&&left>-7200000?'In corso':'VS')+'</b></div>';
  var cf=campoOf(H), sim=X.next&&+m.round===simRound()&&prModel();
  var h='<section class="sx-stage" style="--hc:'+co[0]+';--ac:'+co[1]+'" aria-label="'+(pl?'Ultima partita':'Prossima partita')+'"><div class="sx-bg" aria-hidden="true"><div class="sx-h l"><i></i></div><div class="sx-h r"><i></i></div><div class="sx-seam"></div></div>'
    +'<div class="sx-in">'+tm(H,"l")
    +'<div class="sx-mid"><div class="sx-pn"><p class="sx-rd">'+(m.round?m.round+'ª giornata, '+(+m.round>half?'ritorno':'andata'):'Partita')+'</p>'+mid+'<p class="sx-dt">'+esc(sxLong(m))+'</p></div>'
    +'<div class="sx-bt"><button type="button" class="sx-b1" data-view="'+m.id+'">Apri la partita</button>'+(sim?'<button type="button" class="sx-b2" data-sim="1">'+icon("sim")+'Simula</button>':'')
    +(cf?'<a class="sx-b2" href="'+mapsUrl(cf)+'" target="_blank" rel="noopener">'+PIN+esc(cf.city?cf.city.replace(/\s*\(.*\)$/,''):cf.main)+'</a>':'')+'</div></div>'+tm(A,"r")+'</div>';
  var r=X.row; h+='<header class="sx-bd"><button type="button" class="crestbtn" data-act="pickTeam" aria-label="Cambia squadra preferita">'+crest(my,52)+'</button><div class="sx-me"><h1>'+esc(tname(my))+'</h1><span>'+esc(X.gir)+'</span></div>';
  if(r&&r.g) h+='<div class="sx-kp">'+[[r.pos+'°','posizione'],[r.pts,'punti'],[r.v,'vinte'],[r.n,'pari'],[r.p,'perse'],[r.gf,'gol fatti'],[r.gs,'subiti']].map(function(k){ return '<div><b class="num" data-cu>'+k[0]+'</b><span>'+k[1]+'</span></div>'; }).join('')
    +'<div class="sx-fo"><b>'+formOf(my,5).map(function(x){ var q=resultFor(x,my); return '<i class="r-'+q+'">'+q+'</i>'; }).join('')+'</b><span>ultime 5</span></div></div>';
  return h+'</header></section>'; }

/* ---------- La stagione: una sola linea. Posizione dopo ogni giornata, sotto stemma e risultato (o data) ---------- */
dkSeason=function(tid){ var mine=S.matches.filter(function(m){ return involves(m,tid); }), N=0, byR={}, H=history().by[tid]||[], n=Math.max(2,S.teams.length); S.matches.forEach(function(m){ if(+m.round>N) N=+m.round; }); if(N<6||!mine.length) return '';
  mine.forEach(function(m){ byR[+m.round]=m; }); var half=Math.ceil(N/2), next=mine.filter(function(m){ return !played(m); }).sort(sortMatches)[0];
  var X=function(r){ return (r-.5)*10; }, Y=function(p){ return 4+(p-1)/(n-1)*92; }, z=zRanges(), st=92/(n-1), g='';
  [["promo",1,1],["po",z.po[0],z.po[1]]].concat(z.pl?[["pl",z.pl[0],z.pl[1]]]:[],z.rel?[["rel",z.rel[0],z.rel[1]]]:[]).forEach(function(q){ g+='<rect class="z" x="0" width="'+N*10+'" y="'+(Y(q[1])-st/2).toFixed(2)+'" height="'+((q[2]-q[1]+1)*st).toFixed(2)+'" fill="var(--z-'+q[0]+')"/>'; });
  var pts=H.map(function(o){ return X(o.r).toFixed(1)+' '+Y(o.pos).toFixed(2); }), last=H[H.length-1], pr=prjRows(), pp=null, pe=0; if(pr) pr.forEach(function(x,i){ if(x.id===tid){ pp=i+1; pe=Math.round(x.e); } });
  if(!pr&&prModel()) setTimeout(prjStart,120);
  var line=pts.length>1?'<path class="ar" d="M'+pts.join(' L')+' L'+X(last.r)+' 100 L'+X(H[0].r)+' 100Z"/><path class="ln" d="M'+pts.join(' L')+'"/>':'';
  var fut=last&&pp&&last.r<N?'<path class="pj" d="M'+X(last.r)+' '+Y(last.pos).toFixed(2)+' L'+X(N)+' '+Y(pp).toFixed(2)+'"/>':'';
  var lx=[1,z.po[1]].concat(z.pl?[z.pl[0]]:[],[n]).filter(function(v,i,a){ return a.indexOf(v)===i; }).map(function(p){ return '<span style="top:'+Y(p).toFixed(2)+'%">'+p+'°</span>'; }).join('');
  var dots=H.map(function(o){ var m=byR[o.r], q=m&&played(m)?resultFor(m,tid):''; return '<i class="sx-dt2 r-'+q+(o===last?' now':'')+'" style="left:'+((o.r-.5)/N*100).toFixed(3)+'%;top:'+Y(o.pos).toFixed(2)+'%"></i>'; }).join('');
  var cs=''; for(var r=1;r<=N;r++){ var m=byR[r]; if(!m){ cs+='<span class="sx-c off'+(r===half?' hf':'')+'"><span class="sx-cc"></span><span class="sx-ch">riposo</span></span>'; continue; }
    var hm=m.homeId===tid, op=hm?m.awayId:m.homeId, pl=played(m), q=pl?resultFor(m,tid):'', tx=pl?(hm?m.hg+'-'+m.ag:m.ag+'-'+m.hg):(m.date?(+m.date.slice(8,10))+'/'+(+m.date.slice(5,7)):r+'ª');
    cs+='<button type="button" class="sx-c'+(pl?' r-'+q:' fu')+(m===next?' nx':'')+(r===half?' hf':'')+'" data-view="'+m.id+'" data-r="'+r+'" aria-label="'+esc(r+'ª giornata, '+tname(m.homeId)+(pl?' '+m.hg+' a '+m.ag+' ':' contro ')+tname(m.awayId))+'"><span class="sx-cc">'+crest(op,26)+'</span><span class="sx-ch num">'+tx+'</span></button>'; }
  var pc=0, pf=0, lf=0; mine.forEach(function(m){ if(!played(m)){ lf++; return; } var q=resultFor(m,tid), v=q==="V"?3:q==="N"?1:0; if(m.homeId===tid) pc+=v; else pf+=v; });
  return '<section class="card sx-st dk-st" data-t="'+tid+'" style="--n:'+N+'"><div class="card-head"><h2>La stagione</h2><span class="meta">'+pc+' punti in casa, '+pf+' in trasferta, '+lf+' partite da giocare</span></div>'
    +'<div class="sx-pw"><div class="sx-ax" aria-hidden="true">'+lx+'</div><div class="sx-pl"><div class="sx-pt"><svg viewBox="0 0 '+N*10+' 100" preserveAspectRatio="none" aria-hidden="true">'+g+'<g class="sx-rv">'+line+'</g>'+fut+'</svg>'+dots
    +(fut?'<span class="sx-pp" style="top:'+Y(pp).toFixed(2)+'%">previsto '+pp+'° con '+pe+' punti</span>':'')+'<span class="sx-cur" aria-hidden="true"></span></div><div class="sx-cs">'+cs+'</div><div class="sx-tip" aria-hidden="true"></div></div></div></section>'; };
/* il mouse sulla stagione: il cursore scivola di giornata in giornata e racconta la partita */
function sxTip(c){ var s=c.closest(".sx-st"), t=s.querySelector(".sx-tip"), cur=s.querySelector(".sx-cur"), pl=s.querySelector(".sx-pl"), tid=s.getAttribute("data-t"), r=+c.getAttribute("data-r"), m=S.matches.filter(function(x){ return x.id===c.getAttribute("data-view"); })[0]; if(!m) return;
  var h=(history().by[tid]||[]).filter(function(o){ return o.r===r; })[0], p=played(m), sc=p?groupScorers((m.scorers||[]).filter(function(x){ return sTeam(x)===tid; })).map(function(o){ return esc(sName(o.s,true))+(o.n>1?' ×'+o.n:''); }).join(', '):'';
  t.innerHTML='<small>'+r+'ª giornata, '+(m.homeId===tid?'in casa':'in trasferta')+'</small><div class="sx-tm2"><span>'+crest(m.homeId,26)+esc(tname(m.homeId))+'</span><b class="num">'+(p?esc(m.hg):'')+'</b></div><div class="sx-tm2"><span>'+crest(m.awayId,26)+esc(tname(m.awayId))+'</span><b class="num">'+(p?esc(m.ag):'')+'</b></div>'
    +(sc?'<p>'+sc+'</p>':'')+(p&&h?'<p class="k">'+h.pos+'° posto con '+h.pts+' punti</p>':!p?'<p class="k">'+esc(sxLong(m))+'</p>':'');
  var x=c.offsetLeft+c.offsetWidth/2, w=t.offsetWidth, was=s.classList.contains("hov"), tx=x+18+w>pl.clientWidth?x-18-w:x+18;
  if(!was){ cur.style.transition=t.style.transition="opacity .15s"; }
  cur.style.transform="translateX("+x+"px)"; t.style.transform="translate("+Math.max(0,tx)+"px,0)"; if(!was){ t.offsetWidth; cur.style.transition=t.style.transition=""; } s.classList.add("hov");
  Array.prototype.forEach.call(s.querySelectorAll(".sx-c.on"),function(q){ q.classList.remove("on"); }); c.classList.add("on"); }
["pointerover","focusin"].forEach(function(ev){ document.addEventListener(ev,function(e){ var t=e.target; if(!t.closest) return; var c=t.closest(".sx-c[data-view]"); if(c&&!c.classList.contains("on")) sxTip(c); }); });
["pointerout","focusout"].forEach(function(ev){ document.addEventListener(ev,function(e){ var s=e.target.closest&&e.target.closest(".sx-cs"); if(s&&!(e.relatedTarget&&s.contains(e.relatedTarget))){ var w=s.closest(".sx-st"); w.classList.remove("hov"); var o=w.querySelector(".sx-c.on"); if(o) o.classList.remove("on"); } }); });
/* la proiezione arriva dopo qualche istante: si aggiunge alla linea senza ridisegnare la pagina */
prjFill=(function(orig){ return function(){ orig(); Array.prototype.forEach.call(document.querySelectorAll(".sx-st"),function(s){ if(s.querySelector(".pj")||!prjRows()) return; var d=document.createElement("div"); d.innerHTML=dkSeason(s.getAttribute("data-t")); var f=d.querySelector(".pj"), l=d.querySelector(".sx-pp"); if(!f) return;
  s.querySelector("svg").appendChild(f); s.querySelector(".sx-pt").appendChild(l); sxAn(f,[{opacity:0},{opacity:1}],700,200); sxAn(l,[{opacity:0,transform:"translate(12px,-50%)"},{opacity:1,transform:"translate(0,-50%)"}],700,500); }); }; })(prjFill);
/* in Squadre la linea della stagione prende il posto del vecchio grafico */
teamCards=(function(orig){ return function(tid){ var p=posChart; posChart=function(){ return ''; }; try { return orig(tid); } finally { posChart=p; } }; })(teamCards);

vHome=(function(orig){ return function(){ DK_A=null; var base=orig(), X=DK_A, my=me(); if(!X||!(X.next||X.last)) return base; var A=X.A, c=function(k,h){ return h?'<div class="dk-c dk-'+k+'">'+h+'</div>':''; }, cmp='';
  if(X.next){ var hm=hmNext(X.next), i=hm.indexOf('<div class="hm-vsb hx">'); if(i>0) cmp='<section class="card sx-cmp"><div class="card-head"><h2>Testa a testa</h2><span class="meta">'+esc(tname(X.next.homeId))+' contro '+esc(tname(X.next.awayId))+'</span></div>'+hm.slice(i).replace(/<\/div><\/section>$/,'</div></section>')+''; }
  return sxStage(X,my)+c('st',dkSeason(my))+'<div class="dk-home sx-home">'+c('tb',A.tb)+c('cmp',cmp)+c('lr',A.lr)+c('sc',A.sc)+c('rd',A.rd)+'</div>'+syncChip(); }; })(vHome);

/* ---------- conto alla rovescia: le cifre che cambiano scorrono ---------- */
function sxTick(){ var e=document.querySelector(".sx-cd"); if(!e||document.hidden) return; var left=+e.getAttribute("data-ko")-Date.now(); if(left<=0){ if(tab==="home") render(); return; }
  sxParts(left).forEach(function(v,i){ var u=e.children[i], ds=u.querySelectorAll(".sx-dg>i"); if(ds.length!==v.length){ u.querySelector(".sx-dg").outerHTML=sxDig(v); return; }
    v.split("").forEach(function(ch,k){ var d=ds[k], o=d.lastElementChild; if(o.textContent===ch) return; var nw=document.createElement("u"); nw.textContent=ch; if(SX_RM.matches){ d.replaceChildren(nw); return; }
      d.appendChild(nw); sxAn(nw,[{transform:"translateY(-100%)"},{transform:"none"}],420,0,SX_OUT); var a=o.animate?o.animate([{transform:"none"},{transform:"translateY(100%)"}],{duration:420,easing:SX_OUT,fill:"forwards"}):null; if(a) a.onfinish=function(){ o.remove(); }; else o.remove(); }); }); }
setInterval(sxTick,1000);

/* ---------- entrate ---------- */
function sxCount(el,dl){ var fin=el.textContent, m=fin.match(/\d+/); if(!m||SX_RM.matches) return; var to=+m[0], t0=0, D=900; if(to<2) return; el.style.minWidth=el.offsetWidth+"px"; el.textContent=fin.replace(m[0],"0");
  var f=function(t){ if(!el.isConnected) return; if(!t0) t0=t+dl; var k=Math.min(1,Math.max(0,(t-t0)/D)), e=1-Math.pow(1-k,4); el.textContent=k>=1?fin:fin.replace(m[0],String(Math.round(to*e))); if(k<1) requestAnimationFrame(f); else el.style.minWidth=""; }; requestAnimationFrame(f); }
function sxQ(r,s){ return Array.prototype.slice.call(r.querySelectorAll(s)); }
/* che cosa si anima dentro una scheda quando compare */
function sxInside(c,d){ sxQ(c,".hx-bar i").forEach(function(b,i){ var l=b.parentNode.classList.contains("l"); b.style.transformOrigin=l?"100% 50%":"0 50%"; sxAn(b,[{transform:"scaleX(0)"},{transform:"none"}],900,d+120+Math.floor(i/2)*60,SX_SOF); });
  sxQ(c,".dk-tb-r").forEach(function(r,i){ sxAn(r,[{opacity:0,transform:"translateX(-18px)"},{opacity:1,transform:"none"}],520,d+80+i*26); sxAn(r,[{transform:"scaleX(0)"},{transform:"none"}],1000,d+180+i*26,SX_OUT,"::before"); });
  sxQ(c,".dk-sc-r").forEach(function(r,i){ sxAn(r,[{transform:"scaleX(0)"},{transform:"none"}],1000,d+140+i*60,SX_OUT,"::before"); });
  sxQ(c,".hl-s").forEach(function(r){ sxAn(r,[{opacity:0,transform:"scale(1.7)"},{opacity:1,transform:"none"}],620,d+160,SX_BOU); });
  var s=c.querySelector(".sx-pl"); if(s){ sxAn(s.querySelector(".sx-rv"),[{clipPath:"inset(-10% 100% -10% 0)"},{clipPath:"inset(-10% 0% -10% 0)"}],1500,d+150,"cubic-bezier(.6,0,.2,1)");
    var n=sxQ(s,".sx-dt2"); n.forEach(function(x,i){ sxAn(x,[{transform:"translate(-50%,-50%) scale(0)"},{transform:"translate(-50%,-50%) scale(1)"}],520,d+200+i/Math.max(1,n.length)*1250,SX_BOU); });
    sxQ(s,".sx-c>span").forEach(function(x,i){ sxAn(x,[{opacity:0,transform:"translateY(14px)"},{opacity:1,transform:"none"}],480,d+200+Math.floor(i/2)*26); });
    sxAn(s.querySelector(".pj"),[{opacity:0},{opacity:1}],700,d+1500); sxAn(s.querySelector(".sx-pp"),[{opacity:0},{opacity:1}],700,d+1700); }
  sxQ(c,".dk-rc polyline").forEach(function(l){ try { var L=l.getTotalLength(); sxAn(l,[{strokeDasharray:L+" "+L,strokeDashoffset:L},{strokeDasharray:L+" "+L,strokeDashoffset:0}],1500,d+100,"cubic-bezier(.6,0,.2,1)"); } catch(e){} }); }
function sxCard(c,d){ sxAn(c,[{opacity:0,transform:"translateY(34px) scale(.985)"},{opacity:1,transform:"none"}],760,d,SX_OUT); sxInside(c,d); }
function sxEnter(){ var v=document.querySelector("#app .view"); if(!v||SX_RM.matches) return; if(SX_IO) SX_IO.disconnect(); v.style.animation="none";
  var st=v.querySelector(".sx-stage"), base=0;
  if(st){ var q=function(s){ return st.querySelector(s); }; base=420;
    sxAn(q(".sx-h.l"),[{transform:"translateX(-102%)"},{transform:"none"}],820,0,"cubic-bezier(.35,.1,.1,1)"); sxAn(q(".sx-h.r"),[{transform:"translateX(102%)"},{transform:"none"}],820,0,"cubic-bezier(.35,.1,.1,1)");
    sxAn(q(".sx-seam"),[{opacity:0},{opacity:0,offset:.45},{opacity:1,offset:.5},{opacity:1}],1100,0,"linear");
    [["l",-1],["r",1]].forEach(function(x){ var t=q(".sx-tm."+x[0]); if(!t) return; sxAn(t.querySelector(".sx-cr"),[{opacity:0,transform:"translateX("+x[1]*38+"vw) rotate("+x[1]*220+"deg) scale(.6)"},{opacity:1,offset:.25},{opacity:1,transform:"none"}],1250,180,SX_LIN?sxSpr(.72,10):SX_OUT);
      sxAn(t.querySelector(".sx-nm>span"),[{transform:"translateY(110%)"},{transform:"none"}],800,560); sxAn(t.querySelector(".sx-sb>span"),[{transform:"translateY(110%)"},{transform:"none"}],700,700); });
    sxAn(q(".sx-pn"),[{opacity:0,transform:"scale(.8)"},{opacity:1,transform:"none"}],800,420,SX_SOF);
    sxQ(st,".sx-pn .sx-dg>i>u").forEach(function(d,i){ sxAn(d,[{transform:"translateY(-110%)"},{transform:"none"}],700,560+i*45); });
    sxQ(st,".sx-bt>*").forEach(function(b,i){ sxAn(b,[{opacity:0,transform:"translateY(16px)"},{opacity:1,transform:"none"}],600,1000+i*70); });
    sxAn(q(".sx-bd"),[{transform:"translateY(100%)"},{transform:"none"}],800,480); sxQ(st,"[data-cu]").forEach(function(e,i){ sxCount(e,640+i*50); }); sxQ(st,".sx-fo i").forEach(function(e,i){ sxAn(e,[{transform:"scale(0)"},{transform:"none"}],560,1200+i*70,SX_BOU); }); }
  else { sxQ(v,".dk-ph h1").forEach(function(h){ sxAn(h,[{clipPath:"inset(0 0 100% 0)",transform:"translateY(40%)"},{clipPath:"inset(0 0 -20% 0)",transform:"none"}],700,0); }); }
  /* le schede visibili entrano subito, le altre quando ci si arriva scorrendo */
  var cs=sxQ(v,".card,.dk-rail,.team-hero").filter(function(c){ return !c.parentNode.closest(".card")&&!c.closest(".rc-slot")||c.id==="roundCard"; }), k=0, io=window.IntersectionObserver?new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; io.unobserve(e.target); e.target.style.opacity=""; sxCard(e.target,0); }); },{threshold:.08}):null; SX_IO=io;
  cs.forEach(function(c){ var t=c.getBoundingClientRect().top; if(t<innerHeight*.94||!io){ sxCard(c,base+Math.min(k++,8)*60); } else { c.style.opacity="0"; io.observe(c); } }); }

/* ---------- menu in alto: la pillola scivola sulla voce aperta ---------- */
function sxNav(){ var nav=document.querySelector("nav.tabs"), a=nav&&nav.querySelector('#tabs>[aria-current="page"]'); if(!a) return; var i=nav.querySelector(".sx-ind"), nw=!i; if(nw){ i=document.createElement("span"); i.className="sx-ind"; nav.insertBefore(i,nav.firstChild); }
  if(nw) i.style.transition="none"; var ar=a.getBoundingClientRect(), nr=nav.getBoundingClientRect(); i.style.width=Math.round(ar.width)+"px"; i.style.transform="translateX("+Math.round(ar.left-nr.left)+"px)"; if(nw){ i.offsetWidth; i.style.transition=""; }
  document.documentElement.classList.toggle("sx-sub",!!nav.querySelector(".dk-sub")); sxOver(); }
function sxOver(){ var r=document.documentElement; r.classList.toggle("sx-over",tab==="home"&&!!document.querySelector(".sx-stage")&&(window.scrollY||0)<24); }
addEventListener("scroll",sxOver,{passive:true}); addEventListener("resize",sxNav);
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(sxNav,50); });

render=(function(orig){ return function(){ var r=orig.apply(this,arguments); if(mode==="loading") return r; sxNav(); if(tab==="partite"&&$("dkCal")) dkFitCal(); if(tab==="classifica") dkFitCls();
  var key=[tab,tab==="classifica"?clsView:"",tab==="rosa"?curRosaTeam()+rosaTab:"",me(),G].join("|"), sp=$("splash");
  if(key!==SX_KEY){ SX_KEY=key; if(sp&&!sp.classList.contains("out")){ var o=new MutationObserver(function(){ if(sp.classList.contains("out")){ o.disconnect(); sxEnter(); } }); o.observe(sp,{attributes:true}); } else sxEnter(); }
  return r; }; })(render);

/* ---------- evidenziatore che insegue il mouse tra le righe ---------- */
document.addEventListener("pointerover",function(e){ if(e.pointerType==="touch"||!e.target.closest) return; var r=e.target.closest(".dk-tb .list>button,.dk-sc>button,.dk-rd .list>button,.dk-mk .list>button,.dk-lg .list>button"); if(!r) return;
  var l=r.parentNode, h=l.querySelector(":scope>.sx-hl"), nw=!h; if(nw){ h=document.createElement("span"); h.className="sx-hl"; h.setAttribute("aria-hidden","true"); l.classList.add("sx-mag"); l.appendChild(h); l.addEventListener("pointerleave",function(){ h.classList.remove("on"); }); }
  var on=h.classList.contains("on"); if(!on) h.style.transition="opacity .15s"; h.style.height=r.offsetHeight+"px"; h.style.width=r.offsetWidth+"px"; h.style.transform="translate("+r.offsetLeft+"px,"+r.offsetTop+"px)"; if(!on){ h.offsetWidth; h.style.transition=""; } h.classList.add("on"); });

/* ---------- profondità: stemmi e strisce seguono piano il mouse ---------- */
var SX_P={x:0,y:0,tx:0,ty:0,on:false};
function sxPar(){ var s=document.querySelector(".sx-stage"); if(!s){ SX_P.on=false; return; } SX_P.x+=(SX_P.tx-SX_P.x)*.08; SX_P.y+=(SX_P.ty-SX_P.y)*.08; s.style.setProperty("--mx",SX_P.x.toFixed(4)); s.style.setProperty("--my",SX_P.y.toFixed(4));
  if(Math.abs(SX_P.tx-SX_P.x)+Math.abs(SX_P.ty-SX_P.y)>.002) requestAnimationFrame(sxPar); else SX_P.on=false; }
document.addEventListener("pointermove",function(e){ if(SX_RM.matches||e.pointerType==="touch"||tab!=="home") return; var s=e.target.closest&&e.target.closest(".sx-stage"); SX_P.tx=s?e.clientX/innerWidth*2-1:0; SX_P.ty=s?e.clientY/innerHeight*2-1:0; if(!SX_P.on&&(s||SX_P.x||SX_P.y)){ SX_P.on=true; requestAnimationFrame(sxPar); } },{passive:true});
