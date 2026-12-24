/* ---------- giornate a scorrimento: solo la scheda si muove, la pagina non si ridisegna ---------- */
function roundCardHtml(r,cur){
  var my=me(), rs=rounds(), ri=rs.indexOf(r);
  /* in ordine di orario: prima la data, poi l'ora (senza orario in fondo); a parità prima la propria squadra */
  var tk=function(m){ var t=String(m.time||"").match(/^(\d{1,2})[:.](\d{2})/); return (m.date||"9999-99-99")+" "+(t?("0"+t[1]).slice(-2)+":"+t[2]:"99:99"); };
  var ms=S.matches.filter(function(m){return +m.round===r;}).sort(function(a,b){ var ka=tk(a), kb=tk(b); return ka<kb?-1:ka>kb?1:((involves(b,my)?1:0)-(involves(a,my)?1:0) || tname(a.homeId).localeCompare(tname(b.homeId))); });
  var dt=ms[0]&&ms[0].date;
  return '<section class="card flush rc-card"'+(cur?' id="roundCard"':' aria-hidden="true"')+' data-r="'+r+'"><div class="card-head rc-head"><h2>'+r+'ª giornata<span class="meta">'
      +(r>15?'Ritorno':'Andata')+(dt?' · '+esc(r===simRound()?fmtDate(dt).replace(/^[A-Za-zì]{3}\.?\s+/,''):fmtDate(dt)):'')+'</span></h2><div class="rnav">'+(r===simRound()&&prModel()?'<button class="btn sm sim-ib" type="button" data-sim="1" aria-label="Simula la giornata">'+icon("sim")+'</button>':'')+'<button class="btn sm" type="button" data-rstep="-1" aria-label="Giornata precedente"'
      +(ri<=0?' disabled':'')+'>'+icon("left")+'</button><button class="btn sm" type="button" data-rstep="1" aria-label="Giornata successiva"'+(ri>=rs.length-1?' disabled':'')
      +'>'+icon("right")+'</button></div></div><div class="list">'+ms.map(function(m){ return boardRowSz(m,28); }).join("")+'</div>'+(roundBrief(r)||roundBriefOff(r))+'</section>';
}
var RC={busy:false,tok:0,anim:null};
/* tre "posti" fissi (giornata prima, attuale, dopo): a fine scorrimento cambiano solo i ruoli,
   nessuna scheda viene spostata o ricreata, quindi niente tremolio */
function rcSlot(k){ var vp=$("rcVp"); return vp&&vp.querySelector(".rc-slot."+k); }
function rcFill(slot,r,isCur){ slot.setAttribute("data-r",r); slot.innerHTML=roundCardHtml(r,isCur); }
function rcSides(){ var vp=$("rcVp"); if(!vp) return; var rs=rounds(), i=rs.indexOf(selRound), W=rcW();
  [["p",i-1,-W],["n",i+1,W]].forEach(function(x){ var el=rcSlot(x[0]); var want=(x[1]>=0&&x[1]<rs.length)?rs[x[1]]:null;
    if(want===null){ if(el) el.remove(); return; }
    if(!el){ el=document.createElement("div"); el.className="rc-slot rc-side "+x[0]; el.style.transform="translate3d("+x[2]+"px,0,0)"; vp.appendChild(el); }
    if(+el.getAttribute("data-r")!==want) rcFill(el,want,false); }); }
function rcW(){ var vp=$("rcVp"); return vp?vp.clientWidth:innerWidth; }
function rcSet(off,ms,ease){ var vp=$("rcVp"); if(!vp) return; var W=rcW(), cur=rcSlot("cur"), p=rcSlot("p"), n=rcSlot("n");
  var tr=ms?"transform "+ms+"ms "+(ease||"cubic-bezier(.25,.85,.3,1)"):"none", tk=++RC.tok;
  [[cur,0],[p,-W],[n,W]].forEach(function(x){ if(!x[0]) return; x[0].style.transition=tr; x[0].style.transform="translate3d("+(x[1]+off)+"px,0,0)"; });
  if(off===0&&ms) setTimeout(function(){ if(RC.tok===tk) rcSet(0,0); },ms+40); }
function rcChips(r,noScroll){ if(r==null) r=selRound; var strip=$("roundChips"); if(!strip) return; var on=null;
  strip.querySelectorAll(".rchip").forEach(function(b){ var a=+b.getAttribute("data-round")===r; if(b.getAttribute("aria-pressed")!==String(a)) b.setAttribute("aria-pressed",a?"true":"false"); if(a) on=b; });
  if(on&&!noScroll){ var left=on.offsetLeft-strip.clientWidth/2+on.clientWidth/2; try { strip.scrollTo({left:left,behavior:"smooth"}); } catch(e){ strip.scrollLeft=left; } } }
function rcSwapTo(r){ var vp=$("rcVp"), c=rcSlot("cur"); if(!vp||!c) return; selRound=r; vp.querySelectorAll(".rc-side").forEach(function(e){ e.remove(); });
  rcFill(c,r,true); rcChips();
  setTimeout(function(){ rcLater(function(){ if(!RC.busy&&selRound===r){ rcSides(); rcSet(0,0); } }); },500); }
function rcPromote(dir,r){ var vp=$("rcVp"); if(!vp) return; var inc=rcSlot(dir>0?"n":"p"), oc=rcSlot("cur"), far=rcSlot(dir>0?"p":"n");
  if(!inc||!oc){ rcSwapTo(r); return; }
  selRound=r;
  oc.className="rc-slot rc-side "+(dir>0?"p":"n"); var os=oc.firstElementChild; if(os){ os.removeAttribute("id"); os.setAttribute("aria-hidden","true"); }
  inc.className="rc-slot cur"; var is=inc.firstElementChild; if(is){ is.id="roundCard"; is.removeAttribute("aria-hidden"); }
  if(far){ far.className="rc-slot rc-side "+(dir>0?"n":"p"); far.setAttribute("data-r",""); }
  rcChips(r,true); rcSet(0,0);
  rcLater(function(){ if(!RC.busy) rcSides(); }); }
/* le giornate vicine si preparano a movimento finito: farlo prima, sul telefono, inceppava il cambio di pagina a metà. Chi scorre subito le trova comunque (rcGo) */
function rcVicine(){ var f=function(){ rcLater(function(){ if(!RC.busy&&$("rcVp")){ rcSides(); rcSet(0,0); } }); }; clearTimeout(rcVicine.t); if(typeof mvSu==="function"&&mvSu()) rcVicine.t=setTimeout(f,MV_T+140); else f(); }
function rcLater(fn){ if(window.requestIdleCallback) requestIdleCallback(fn,{timeout:400}); else setTimeout(fn,120); }
function rcEase(v,dist,ms){ var x1=.28, s=dist>1?Math.abs(v)*ms/dist:0, y1=Math.max(x1*1.15,Math.min(1,x1*s)); return "cubic-bezier("+x1+","+y1.toFixed(3)+",.22,1)"; }
/* un secondo scorrimento mentre il primo è in corso: il primo si chiude lì dov'è e si riparte da quel punto */
function rcFinishNow(){ var t=RC.anim; RC.anim=null; RC.busy=false; if(!t) return 0; t.done=true;
  var inc=rcSlot(t.dir>0?"n":"p"), x=0;
  if(inc){ var m=getComputedStyle(inc).transform, mm=m&&m.match(/matrix(3d)?\(([^)]+)\)/); if(mm){ var v=mm[2].split(","); x=parseFloat(mm[1]?v[12]:v[4])||0; } }
  rcPromote(t.dir,t.r); rcSides(); rcSet(x,0); return x; }
function rcGo(dir,ms,ease){
  var rs=rounds(); if(RC.busy) rcFinishNow();
  var i=rs.indexOf(selRound)+dir; if(i<0||i>=rs.length){ rcSet(0,460); return; }
  RC.busy=true; rcChips(rs[i]); rcSides(); var W=rcW(); ms=ms||520;
  var t={dir:dir,r:rs[i],started:false,done:false}; RC.anim=t;
  requestAnimationFrame(function(){ if(t.done) return; t.started=true; rcSet(-dir*W,ms,ease); haptic();
    var wr=rcSlot(dir>0?"n":"p"), fin=function(e){ if(t.done||(e&&e.target!==wr)) return; t.done=true; if(wr) wr.removeEventListener("transitionend",fin); RC.anim=null; rcPromote(dir,rs[i]); RC.busy=false; };
    if(wr) wr.addEventListener("transitionend",fin); setTimeout(fin,ms+120); });
}
function rcJump(r){ if(r===selRound) return; var rs=rounds(), d=rs.indexOf(r)-rs.indexOf(selRound); if(Math.abs(d)===1){ rcGo(d); return; }
  if(RC.busy) rcFinishNow(); var vp=$("rcVp"); if(!vp){ selRound=r; render(); return; } var c=$("roundCard"); c.style.transition="opacity .2s ease"; c.style.opacity="0";
  setTimeout(function(){ rcSwapTo(r);
    var n=$("roundCard");
    n.style.opacity="0";
    n.style.transform="translate3d("+(d>0?24:-24)+"px,0,0)";
    requestAnimationFrame(function(){ n.style.transition="opacity .3s ease, transform .45s cubic-bezier(.25,.85,.3,1)";
    n.style.opacity="1";
    n.style.transform="none"; }); },200); }
(function(){ var x0=null,y0=0,dx=0,base=0,lock=null,smp=[],raf=0;
  var apply=function(){ raf=0; rcSet(dx,0); };
  var rubber=function(x,W){ var a=Math.abs(x), r=(1-1/(a*.55/W+1))*W; return x<0?-r:r; };
  var velocity=function(){ var n=smp.length; if(n<2) return 0; var last=smp[n-1], k=n-1; while(k>0&&last.t-smp[k-1].t<90) k--; var f=smp[k]; var dt=last.t-f.t; return dt>0?(last.x-f.x)/dt:0; };
  document.addEventListener("touchstart",function(e){ var c=e.target.closest&&e.target.closest("#rcVp"); if(!c){ x0=null; return; }
    base=RC.busy?rcFinishNow():0; x0=e.touches[0].clientX; y0=e.touches[0].clientY; dx=base; lock=null; smp=[{x:x0-0,t:e.timeStamp}]; },{passive:true});
  document.addEventListener("touchmove",function(e){ if(x0===null) return; var x=e.touches[0].clientX, ddx=x-x0, ddy=e.touches[0].clientY-y0;
    if(lock===null&&(Math.abs(ddx)>6||Math.abs(ddy)>6)){ lock=Math.abs(ddx)>Math.abs(ddy)*1.1?"x":"y"; if(lock==="x"){ rcSides(); x0=x-(ddx>0?1:-1); ddx=x-x0; } else if(base){ rcSet(0,320); base=0; } }
    if(lock!=="x") return; if(e.cancelable) e.preventDefault();
    smp.push({x:x,t:e.timeStamp}); if(smp.length>12) smp.shift();
    var rs=rounds(), i=rs.indexOf(selRound), W=rcW(), raw=base+ddx; dx=((raw>0&&i<=0)||(raw<0&&i>=rs.length-1))?rubber(raw,W):raw;
    if(!raf) raf=requestAnimationFrame(apply); },{passive:false});
  var end=function(){ if(x0===null) return; x0=null; if(raf){ cancelAnimationFrame(raf); raf=0; rcSet(dx,0); }
    if(lock!=="x"){ if(base) rcSet(0,320); base=0; return; } var W=rcW(), v=velocity(), sp=base?dx-base:dx; base=0;   /* ripartendo a metà di uno scorrimento conta quanto si è mosso il dito, non dov'è la scheda */
    /* conta prima la direzione del gesto (anche quando si riparte a metà di uno scorrimento), poi quanto si è trascinato */
    var dir=v<-.3?1:v>.3?-1:sp<-W*.2?1:sp>W*.2?-1:0; if(dir===1&&v>.2) dir=0; if(dir===-1&&v<-.2) dir=0;
    var rs=rounds(), i=rs.indexOf(selRound); if(dir&&(i+dir<0||i+dir>=rs.length)) dir=0;
    if(!dir){ var back=Math.abs(dx), msb=Math.round(Math.max(320,Math.min(480,back*1.4))); rcSet(0,msb,rcEase(v,back,msb)); return; }
    var left=Math.abs(-dir*W-dx), ms=Math.round(Math.max(380,Math.min(560, left/Math.max(.7,Math.abs(v))*1.9)));
    rcGo(dir,ms,rcEase(v,left,ms)); };
  document.addEventListener("touchend",end); document.addEventListener("touchcancel",end);
})();


