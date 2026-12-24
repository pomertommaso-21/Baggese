/* ---------- giornata in breve ---------- */
function posAfter(id,r){ var h=history(), a=h.by[id]; if(!a||r<1||r>h.L) return null; var x=a[r-1]; return x&&x.r===r?x.pos:null; }
/* giornata da giocare (o non ancora completa): "La giornata in breve" e la Top 11 ci sono già, in grigio, con scritto che si compilano dopo */
function roundBriefOff(r){ var ms=S.matches.filter(function(m){return +m.round===r;}); if(!ms.length) return '';
  var head='<span class="fold-ic">'+icon("flash")+'</span><b class="gbt">La giornata<br>in breve</b><span class="fold-chev">'+icon("chev")+'</span><span class="fold-sub">si compila a fine giornata</span>';
  var cols=[[0,0],[0,0,0,0],[0,0,0,0],[0]];
  var t11='<div class="t11-tz"><span class="t11-tz-tx"><span class="t11-tz-ey">Top 11</span><b>–</b><span class="t11-tz-mvp"><span>da compilare</span></span></span><span class="t11-mini">'+cols.map(function(l){ return '<span class="t11-mc">'+l.map(function(){ return '<span class="t11-md"><span class="t11-blank" style="--s:13px"></span></span>'; }).join("")+'</span>'; }).join("")+'</span></div>';
  return '<div class="gb fold duo gb-off" aria-hidden="true"><div class="gb-duo"><div class="fold-head">'+head+'</div>'+t11+'</div></div>'; }
function roundBrief(r){
  var ms=S.matches.filter(function(m){return +m.round===r;}), pl=ms.filter(played);
  if(!pl.length || pl.length<ms.length-2 || r>lastPlayedRound()) return '';
  var out=[], goals=0, all=S.matches.filter(giocata), tg=0, tz=[]; pl=pl.filter(giocata); if(!pl.length) return '';
  pl.forEach(function(m){ goals+= +m.hg + +m.ag; }); all.forEach(function(m){ tg+= +m.hg + +m.ag; });
  out.push(['Gol','<b>'+goals+'</b> in '+pl.length+' partite, '+dec(goals/pl.length)+' a partita <span class="muted">· media del girone '+dec(tg/all.length)+'</span>']);
  if(r>1){
    var best=null;
    pl.forEach(function(m){ var d=+m.hg - +m.ag; if(!d) return; var w=d>0?m.homeId:m.awayId, l=d>0?m.awayId:m.homeId, pw=posAfter(w,r-1), pll=posAfter(l,r-1); if(pw==null||pll==null) return; var gap=pw-pll; if(gap>=4&&(!best||gap>best.gap)) best={m:m,w:w,l:l,pw:pw,pl:pll,gap:gap}; });
    if(best) tz.push('sorpresa '+esc(tname(best.w)));
    if(best) out.push(['Sorpresa','<b>'+esc(tname(best.w))+'</b> ('+best.pw+'°) batte '+esc(tname(best.l))+' ('+best.pl+'°) <span class="num">'+(best.w===best.m.homeId?best.m.hg+'–'+best.m.ag:best.m.ag+'–'+best.m.hg)+'</span>']);
    var cl=null;
    S.teams.forEach(function(t){ var a=posAfter(t.id,r-1), b=posAfter(t.id,r); if(a==null||b==null) return; var d=a-b; if(d>=2&&(!cl||d>cl.d)) cl={id:t.id,d:d,from:a,to:b}; });
    if(cl) out.push(['Scalata','<b>'+esc(tname(cl.id))+'</b> sale di '+cl.d+' posizioni, dal '+cl.from+'° al '+cl.to+'°']);
  }
  var sc={};
  pl.forEach(function(m){ (m.scorers||[]).forEach(function(s){ if(s.og) return; var k=s.playerId||(sTeam(s)+"|"+s.name); (sc[k]=sc[k]||{s:s,n:0}).n++; }); });
  var top=Object.keys(sc).map(function(k){return sc[k];}).sort(function(a,b){return b.n-a.n;});
  if(top.length&&top[0].n>=2){ var tops=top.filter(function(x){return x.n>=2;}).slice(0,4);
    out.push([tops.length>1?'Più gol':'Più gol', tops.map(function(x){ return '<b>'+esc(sName(x.s,true))+'</b> '+(x.n===2?'doppietta':x.n===3?'tripletta':x.n+' gol')+' <span class="muted">('+esc(tname(sTeam(x.s)))+')</span>'; }).join(', ')]); }
  tz.unshift(goals+' gol');
  var op=foldOpen("gb"), t11=pl.length>=2?t11Teaser(r):'';
  var head=t11?'<span class="fold-ic">'+icon("flash")+'</span><b class="gbt">La giornata<br>in breve</b><span class="fold-chev">'+icon("chev")+'</span><span class="fold-sub">'+tz.join(' · ')+'</span>'
    :'<span class="fold-ic">'+icon("flash")+'</span><span class="fold-tx"><b>La giornata in breve</b><span class="fold-sub">'+tz.join(' · ')+'</span></span><span class="fold-chev">'+icon("chev")+'</span>';
  return '<div class="gb fold'+(t11?' duo':'')+(op?' open':'')+'">'+(t11?'<div class="gb-duo">':'')+'<button type="button" class="fold-head" data-fold="gb" aria-expanded="'
      +op+'">'+head+'</button>'+(t11?t11+'</div>':'')+'<div class="fold-body"><div class="fold-in">'+out.map(function(o,i){ return '<div class="gb-row" style="--i:'+i+'"><span class="gb-lab">'+o[0]+'</span><span class="gb-txt">'+o[1]+'</span></div>'; }).join('')
      +'</div></div></div>';
}

/* ---------- record e curiosità ---------- */
function seasonRecords(){
  var ms=S.matches.filter(played).sort(sortMatches); if(ms.length<6) return '';
  var per={}, my=''; /* statistiche del girone: nessuna squadra evidenziata */
  ms.forEach(function(m){ [[m.homeId].concat(gSub(m,m.homeId)),[m.awayId].concat(gSub(m,m.awayId))].forEach(function(x){ (per[x[0]]=per[x[0]]||[]).push({m:m,gf:x[1],gs:x[2]}); }); });
  function streak(test){
    var c=[];
    Object.keys(per).forEach(function(id){ var cur=0, st=null, bestT={n:0}; per[id].forEach(function(g,i){ if(test(g)){ if(!cur) st=g.m.round; cur++; if(cur>=bestT.n) bestT={n:cur,id:id,from:st,to:g.m.round,live:i===per[id].length-1}; } else cur=0; }); if(bestT.n) c.push(bestT); });
    c.sort(function(a,b){ return b.n-a.n || (b.live?1:0)-(a.live?1:0) || (b.id===my?1:0)-(a.id===my?1:0); });
    if(c.length) c[0].tie=c.filter(function(x){return x.n===c[0].n;}).length-1; return c;
  }
  function span(x){ return x.from===x.to?x.from+'ª giornata':'dalla '+x.from+'ª alla '+x.to+'ª'; }
  /* classifica della statistica: posizione (a pari valore stessa posizione), nome, dettaglio, valore */
  function rank(list,val,row){ var out=[], pos=0, prev=null; list.slice(0,6).forEach(function(x,i){ var v=val(x); if(v!==prev){ pos=i+1; prev=v; } out.push(row(x,pos,v).replace(/^<(\w+)/,'<$1 style="--i:'+i+'"')); }); return out.join(''); }
  function tRow(id,pos,v,sub,mid){ var tag=mid?'button type="button" data-view="'+mid+'"':'div';
    return '<'+tag+' class="rx-r'+(id===my?' me':'')+'"><span class="rx-p'+(pos===1?' first':'')+'">'+pos+'</span>'+crest(id,24)+'<span class="rx-n"><span class="ellipsis">'+esc(tname(id))+'</span><span class="rx-s">'+sub+'</span></span><b class="num">'+v+'</b></'+(mid?'button':'div')+'>'; }
  function mRow(m,pos,v){ return '<button type="button" data-view="'+m.id+'" class="rx-r rx-m'+(involves(m,my)?' me':'')+'"><span class="rx-p'+(pos===1?' first':'')+'">'+pos+'</span>'+crestPair(m,22)
      +'<span class="rx-n"><span class="ellipsis">'+esc(tname(m.homeId))+' <span class="num">'+m.hg+'–'+m.ag+'</span> '+esc(tname(m.awayId))+'</span><span class="rx-s">'
      +m.round+'ª giornata</span></span><b class="num">'+v+'</b></button>'; }
  function stItem(lab,c,unit){ if(!c.length||c[0].n<2) return ''; var w=c[0];
    var rk=rank(c.filter(function(x){return x.n>=2;}),function(x){return x.n;},function(x,pos,v){ return tRow(x.id,pos,v,span(x)+(x.live?' · in corso':'')); });
    return recRow(crest(w.id,30),lab,esc(tname(w.id)),span(w)+(w.from!==w.to?' giornata':'')+(w.live?' · <b class="rec-live">in corso</b>':'')+(w.tie?' · a pari con '+(w.tie===1?'un’altra squadra':'altre '+w.tie):''),w.n,unit,w.id===my,rk); }
  var h='', tz=[], sw=streak(function(g){return g.gf>g.gs;});
  if(sw.length&&sw[0].n>=2) tz.push(esc(tname(sw[0].id))+' '+sw[0].n+' vittorie di fila');
  h+=stItem('Vittorie di fila',sw,'vittorie');
  h+=stItem('Senza perdere',streak(function(g){return g.gf>=g.gs;}),'partite');
  h+=stItem('Porta inviolata',streak(function(g){return g.gs===0;}),'partite');
  var byG=ms.slice().sort(function(a,b){ return (+b.hg + +b.ag)-(+a.hg + +a.ag) || +b.round - +a.round; }), mg=byG[0];
  h+=recRow(crestPair(mg),'Partita con più gol',esc(tname(mg.homeId))+' <span class="num">'+mg.hg+'–'+mg.ag+'</span> '+esc(tname(mg.awayId)),mg.round+'ª giornata',(+mg.hg + +mg.ag),'gol',involves(mg,my),rank(byG,function(m){return +m.hg + +m.ag;},mRow));
  tz.push('partita con più gol: '+mg.hg+'–'+mg.ag);
  var byM=ms.slice().sort(function(a,b){ return Math.abs(b.hg-b.ag)-Math.abs(a.hg-a.ag) || Math.max(+b.hg,+b.ag)-Math.max(+a.hg,+a.ag) || +b.round - +a.round; }), bw=byM[0];
  if(Math.abs(bw.hg-bw.ag)>=3){ var bwin=+bw.hg>+bw.ag?bw.homeId:bw.awayId;
    h+=recRow(crestPair(bw),'Vittoria più larga',esc(tname(bw.homeId))+' <span class="num">'+bw.hg+'–'+bw.ag+'</span> '+esc(tname(bw.awayId)),bw.round+'ª giornata · '+(bwin===bw.homeId?'in casa':'in trasferta'),'+'+Math.abs(bw.hg-bw.ag),'di scarto',involves(bw,my),rank(byM,function(m){return Math.abs(m.hg-m.ag);},function(m,pos,v){ return mRow(m,pos,'+'+v); })); }
  var pp={}; ms.forEach(function(m){ var seen={}; (m.scorers||[]).forEach(function(s){ if(s.og) return; var k=s.playerId||(sTeam(s)+"|"+s.name); if(!pp[k]) pp[k]={s:s,n:0,g:0}; pp[k].g++; if(seen[k]) return; seen[k]=1; pp[k].n++; }); });
  var pl=Object.keys(pp).map(function(k){return pp[k];}).sort(function(a,b){ return b.n-a.n || b.g-a.g; }), cs=pl[0];
  if(cs&&cs.n>=3){ var ct=sTeam(cs.s), tg=(per[ct]||[]).length;
    var prk=rank(pl,function(x){return x.n;},function(x,pos,v){ var t=sTeam(x.s);
      return '<div class="rx-r'+(t===my?' me':'')+'"><span class="rx-p'+(pos===1?' first':'')+'">'+pos+'</span>'+crest(t,24)+'<span class="rx-n"><span class="ellipsis">'+esc(sName(x.s,true))+'</span><span class="rx-s">'+x.g+' gol</span></span><b class="num">'+v+'</b></div>'; });
    h+=recRow(crest(ct,30),'Marcatore più costante',esc(sName(cs.s))+' <span class="muted">· '+esc(tname(ct))+'</span>','in gol in '+cs.n+' partite su '+tg+', '+cs.g+' gol in tutto',cs.n,'partite',ct===my,prk); }
  var t11s=top11Season(), tl=Object.keys(t11s).map(function(k){return t11s[k];}).sort(function(a,b){ return b.n-a.n || b.mvp-a.mvp || (b.tid===my?1:0)-(a.tid===my?1:0); }), tw=tl[0];
  if(tw&&tw.n>=2){ var ttie=tl.filter(function(x){return x.n===tw.n;}).length-1;
    var trk=rank(tl,function(x){return x.n;},function(x,pos,v){ return '<button type="button" data-player="'+x.p.id+'" class="rx-r'+(x.tid===my?' me':'')+'"><span class="rx-p'+(pos===1?' first':'')+'">'+pos+'</span>'+crest(x.tid,24)
        +'<span class="rx-n"><span class="ellipsis">'+esc(x.p.name)+'</span><span class="rx-s rx-wrap">'+esc(tname(x.tid))+(x.mvp?' · <span class="rx-star">'+icon("star")+'</span> '+(x.mvp===1?'1&nbsp;volta':x.mvp+'&nbsp;volte')+' migliore in&nbsp;campo':'')
        +'</span></span><b class="num">'+v+'</b></button>'; });
    h+=recRow(crest(tw.tid,30),'Più volte in Top 11',esc(tw.p.name)+' <span class="muted">· '+esc(tname(tw.tid))+'</span>',(tw.rs.length<=6?'giornate '+t11List(tw.rs):'in '+tw.n+' giornate su '+lastPlayedRound())+(ttie?' · a pari con '+(ttie===1?'un altro':'altri '+ttie):''),tw.n,'volte',tw.tid===my,trk); }
  var f1=h.match(/<span class="rec-lab">([^<]*)<\/span><span class="rec-main">([\s\S]*?)<\/span><span class="rec-sub">[\s\S]*?<span class="rec-val"><b class="num">([^<]*)<\/b><span>([^<]*)<\/span>/);
  var rsub=f1?f1[2].replace(/<span class="muted">[\s\S]*?<\/span>/g,'').trim()+' · '+f1[1].toLowerCase():tz[0];
  return foldCard("rec","trophy","Record e curiosità",rsub,'<div class="list rec">'+h+'</div><span class="tiny muted">Fino alla '+lastPlayedRound()+'ª giornata. Tocca un record per vedere la classifica.</span>',f1?[f1[3],f1[4]]:null);
}
function foldOpen(k){ try { return localStorage.getItem("baggese-fold-"+k)==="1"; } catch(e){ return false; } }
function foldCard(k,ic,title,sub,body,val){ var op=foldOpen(k);
  return '<section class="card fold'+(val?' fvx':'')+(op?' open':'')+'"><button type="button" class="fold-head" data-fold="'+k+'" aria-expanded="'+op+'"><span class="fold-ic">'
      +icon(ic)+'</span><span class="fold-tx"><b>'+title+'</b><span class="fold-sub">'+sub+'</span></span>'+(val?'<span class="fval"><b class="num">'+val[0]+'</b><span>'+val[1]+'</span></span>':'')
      +'<span class="fold-chev">'+icon("chev")+'</span></button><div class="fold-body"><div class="fold-in">'+body+'</div></div></section>'; }
/* tendina aperta? (contando anche quella che si sta muovendo) */
function mvAp(it){ return it._su===undefined?it.classList.contains("open"):it._su; }
/* Aprire e chiudere senza animare l'altezza (su iPhone va a scatti): il blocco cambia misura in un colpo,
   tutto quello che sta sotto scivola al suo posto con un transform (lo muove la scheda grafica) e il contenuto entra in dissolvenza */
function flipFollow(el,fn){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){ fn(); return; }
  var root=document.querySelector("#app .view"), fl=[], n, p=el;
  while(p&&p!==document.body){ n=p.nextElementSibling; while(n){ if(n.nodeType===1&&getComputedStyle(n).display!=="contents") fl.push(n); n=n.nextElementSibling; } if(p===root) break; p=p.parentElement; }
  fl.forEach(function(e){ if(e._flp){ e.style.transition="none"; e.style.transform=""; } });
  var vh=innerHeight, y0=fl.map(function(e){ return e.getBoundingClientRect().top; });
  fn();
  var mv=[]; fl.forEach(function(e,i){ var y1=e.getBoundingClientRect().top, d=y0[i]-y1; if(Math.abs(d)<1) return; if((y0[i]>vh+60&&y1>vh+60)||(y0[i]+e.offsetHeight<-60&&y1+e.offsetHeight<-60)) return; mv.push([e,d]); });
  if(!mv.length) return;
  mv.forEach(function(x){ x[0]._flp=1; x[0].style.transition="none"; x[0].style.transform="translate3d(0,"+x[1].toFixed(1)+"px,0)"; });
  void document.body.offsetHeight;
  mv.forEach(function(x){ x[0].style.transition="transform .38s cubic-bezier(.22,.8,.24,1)"; x[0].style.transform=""; });
  clearTimeout(el._fl); el._fl=setTimeout(function(){ mv.forEach(function(x){ x[0]._flp=0; x[0].style.transition=""; }); },420);
}
function foldAnim(f,op){ var bd=f.querySelector(".fold-body"), altre=[];
  /* telefono, Statistiche: resta aperta una tendina sola */
  if(op&&mvOn()&&!f.closest("dialog")) altre=Array.prototype.filter.call(f.parentNode.children,function(o){ return o!==f&&o.matches(".fold.open:not(.gb)")&&o.querySelector(".fold-body"); });
  altre.forEach(function(o){ var h=o.querySelector(".fold-head"); h.setAttribute("aria-expanded","false"); try { localStorage.setItem("baggese-fold-"+h.getAttribute("data-fold"),"0"); } catch(e){} });
  if(!bd||mvTendina([{it:f,b:bd,on:op}].concat(altre.map(function(o){ return {it:o,b:o.querySelector(".fold-body"),on:false}; })))) return; altre.forEach(function(o){ o.classList.remove("open"); });
  flipFollow(f,function(){ f.classList.toggle("open",op); });
  if(op){ f.classList.add("fin"); clearTimeout(f._fi); f._fi=setTimeout(function(){ f.classList.remove("fin"); },420); } }
function toggleFold(btn,now){ var k=btn.getAttribute("data-fold"), f=btn.closest(".fold"), op=!mvAp(f);
  var all=k==="gb"?document.querySelectorAll(".gb.fold"):[f];
  /* chiudendo: la pagina risale dolcemente fino in cima con il riepilogo ancora visibile;
     si chiude solo quando è uscito dallo schermo (o si è arrivati in cima), così non si vede mai uno spazio vuoto */
  if(k==="gb"&&!op&&!now){ if(f.classList.contains("gb-out")) return;
    var body=f.querySelector(".fold-body"), bh=body?body.getBoundingClientRect().height:0;
    if((window.scrollY||0)<2){ toggleFold(btn,true); return; }
    f.classList.add("gb-out"); window.scrollTo({top:0,behavior:"smooth"});
    var t0=Date.now(), done=false, fin=function(){ if(done) return; done=true; var r=f.getBoundingClientRect(), vis=r.top<innerHeight&&r.bottom>0;
      var close=function(){ f.classList.remove("gb-out","gb-fade"); toggleFold(btn,true); };
      if(vis){ f.classList.add("gb-fade"); setTimeout(close,150); } else close(); };
    (function watch(){ if(done) return; var y=window.scrollY||0, maxAfter=document.documentElement.scrollHeight-bh-innerHeight, top=f.getBoundingClientRect().top;
      if((top>innerHeight&&y<=maxAfter)||y<1||Date.now()-t0>1200) fin(); else requestAnimationFrame(watch); })();
    return; }
  /* la giornata in breve sta nella scheda che scorre: lì l'altezza non si anima (su iPhone farebbe tremare la scheda),
     cambia in un colpo solo e sono le righe a entrare morbide */
  if(k==="gb"&&op){ f.classList.add("gb-in"); clearTimeout(f._g); f._g=setTimeout(function(){ f.classList.remove("gb-in"); },700); }
  Array.prototype.forEach.call(all,function(x){ if(x===f&&k!=="gb") foldAnim(x,op); else x.classList.toggle("open",op); var h=x.querySelector(".fold-head"); if(h) h.setAttribute("aria-expanded",String(op)); });
  try { localStorage.setItem("baggese-fold-"+k,op?"1":"0"); } catch(e){}
  var dl=f.closest("dialog"); if(op&&dl){ setTimeout(function(){ var r=f.getBoundingClientRect(), vh=innerHeight-24; if(r.bottom>vh) dl.scrollBy({top:r.bottom-vh,behavior:"smooth"}); },MV_TD+40); }
  else if(op) setTimeout(function(){ var r=f.getBoundingClientRect(), vh=innerHeight-90; if(r.bottom>vh) window.scrollBy({top:Math.min(r.bottom-vh,r.top-80),behavior:"smooth"}); },k==="gb"?90:MV_TD+40);
}
function crestPair(m,sz){ return '<span class="cpair">'+crest(m.homeId,sz||24)+crest(m.awayId,sz||24)+'</span>'; }
function recRow(cr,lab,main,sub,val,unit,mine,rk){
  if(mvOn()&&sub){ rk='<p class="rx-det">'+sub+'</p>'+rk; }   /* telefono: il dettaglio sta nella tendina, la riga resta alta uguale */
  return '<div class="rx'+(mine?' me':'')+'"><button type="button" class="rec-row" data-rx="1" aria-expanded="false">'+cr+'<span class="rec-mid"><span class="rec-lab">'+lab
      +'</span><span class="rec-main">'+main+'</span><span class="rec-sub">'+sub+'</span></span><span class="rec-val"><b class="num">'+val+'</b><span>'+unit+'</span></span><span class="rx-chev">'
      +icon("chev")+'</span></button><div class="rx-body"><div class="rx-list">'+rk+'</div></div></div>';
}
/* Serie in corso in tutto il girone, nello stile di Record e curiosità */
function liveStreaks(){
  var ms=S.matches.filter(played).sort(sortMatches); if(ms.length<6) return '';
  var per={}, my=''; /* statistiche del girone: nessuna squadra evidenziata */
  ms.forEach(function(m){ [[m.homeId].concat(gSub(m,m.homeId)),[m.awayId].concat(gSub(m,m.awayId))].forEach(function(x){ (per[x[0]]=per[x[0]]||[]).push({m:m,gf:x[1],gs:x[2]}); }); });
  function cur(test){ var c=[];
    Object.keys(per).forEach(function(id){ var li=per[id], n=0, from=null; for(var i=li.length-1;i>=0;i--){ if(test(li[i])){ n++; from=li[i].m.round; } else break; } if(n) c.push({id:id,n:n,from:from,all:n===li.length}); });
    c.sort(function(a,b){ return b.n-a.n || (b.id===my?1:0)-(a.id===my?1:0) || tname(a.id).localeCompare(tname(b.id)); });
    if(c.length) c[0].tie=c.filter(function(x){return x.n===c[0].n;}).length-1; return c; }
  function since(x){ return x.all?'da inizio campionato':'dalla '+x.from+'ª giornata'; }
  function rank(list){ var out=[], pos=0, prev=null;
    list.slice(0,6).forEach(function(x,i){ if(x.n!==prev){ pos=i+1;
    prev=x.n; }
    out.push('<button type="button" data-team="'+x.id+'" style="--i:'+i+'" class="rx-r'+(x.id===my?' me':'')+'"><span class="rx-p'+(pos===1?' first':'')+'">'+pos+'</span>'+crest(x.id,24)+'<span class="rx-n"><span class="ellipsis">'+esc(tname(x.id))+'</span><span class="rx-s">'+since(x)+'</span></span><b class="num">'+x.n+'</b></button>'); });
    return out.join(''); }
  var h='', tz=[];
  function item(lab,test,min,unit,bad){ var c=cur(test).filter(function(x){return x.n>=min;}); if(!c.length) return; var w=c[0];
    if(!bad&&(!tz.length||w.n>tz[1])) tz=[esc(tname(w.id))+' · '+lab.toLowerCase(),w.n,unit];
    h+=recRow(crest(w.id,30),lab,esc(tname(w.id)),since(w)+(w.tie?' · a pari con '+(w.tie===1?'un’altra squadra':'altre '+w.tie):''),w.n,unit,w.id===my,rank(c)).replace('class="rx','class="rx'+(bad?' rx-bad':'')); }
  item('Vittorie di fila',function(g){return g.gf>g.gs;},2,'vittorie');
  item('Senza perdere',function(g){return g.gf>=g.gs;},3,'partite');
  item('In gol di fila',function(g){return g.gf>0;},3,'partite');
  item('Porta inviolata',function(g){return g.gs===0;},2,'partite');
  item('Sconfitte di fila',function(g){return g.gf<g.gs;},2,'sconfitte',1);
  item('Senza vincere',function(g){return g.gf<=g.gs;},3,'partite',1);
  item('Senza segnare',function(g){return g.gf===0;},2,'partite',1);
  if(!h) return '';
  return foldCard("live","flash","Serie in corso",tz[0]||'Le serie aperte del girone','<div class="list rec">'+h+'</div><span class="tiny muted">Dopo la '+lastPlayedRound()+'ª giornata. Tocca una serie per vedere tutte le squadre.</span>',tz.length?[tz[1],tz[2]]:null);
}
/* riga di una classifica dentro un blocco di Statistiche */
function rxRow(i,pos,cr,name,sub,val,attr,mine){ return '<'+(attr?'button type="button" '+attr:'div')+' style="--i:'+i+'" class="rx-r'+(mine?' me':'')+'"><span class="rx-p'+(pos===1?' first':'')+'">'+pos+'</span>'+cr+'<span class="rx-n"><span class="ellipsis">'+name+'</span><span class="rx-s">'+sub+'</span></span><b class="num">'+val+'</b></'+(attr?'button':'div')+'>'; }
function rxRank(list,val,row){ var out=[], pos=0, prev=null; list.slice(0,6).forEach(function(x,i){ var v=val(x); if(v!==prev){ pos=i+1; prev=v; } out.push(row(x,pos,i)); }); return out.join(''); }
function hmChips(cs){ return '<div class="hm-chips st-chips" style="--n:'+cs.length+'">'+cs.map(function(c){ return '<span class="c"><span class="hm-lab">'+c[0]+'</span><span class="pair num">'+c[1]+(c[2]?'<small>'+c[2]+'</small>':'')+'</span></span>'; }).join('')+'</div>'; }
/* Fattore campo: quanto conta giocare in casa nel girone */
function homeFactor(){
  var ms=S.matches.filter(played); if(ms.length<6) return '';
  var my='', hw=0, dr=0, aw=0, nT=0, T={};
  var add=function(id,side,f,a){ var t=T[id]=T[id]||{h:{g:0,v:0,n:0,p:0,pts:0,gd:0},a:{g:0,v:0,n:0,p:0,pts:0,gd:0}}, o=t[side]; o.g++; o.gd+=f-a; if(f>a){o.v++;o.pts+=3;} else if(f<a) o.p++; else {o.n++;o.pts++;} };
  ms.forEach(function(m){ if(m.tav){ nT++; add(m.homeId,'h',0,3); add(m.awayId,'a',0,3); return; } var h=+m.hg, a=+m.ag; if(h>a) hw++; else if(h<a) aw++; else dr++; add(m.homeId,'h',h,a); add(m.awayId,'a',a,h); });
  var N=ms.length-nT, pc=function(x){ return Math.round(x*100/N)+'%'; };
  var side=function(k,lab,where){ var L=Object.keys(T).map(function(id){ return {id:id,o:T[id][k]}; }).filter(function(x){return x.o.g;}).sort(function(a,b){ return b.o.pts-a.o.pts || b.o.gd-a.o.gd || a.o.g-b.o.g; }); if(!L.length) return ''; var w=L[0];
    var vnp=function(o){ return o.g+' '+(o.g===1?'partita':'partite')+' · '+o.v+'V '+o.n+'N '+o.p+'P'; };
    return recRow(crest(w.id,30),lab,esc(tname(w.id)),vnp(w.o),w.o.pts,'punti',w.id===my,rxRank(L,function(x){return x.o.pts;},function(x,pos,i){ return rxRow(i,pos,crest(x.id,24),esc(tname(x.id)),vnp(x.o),x.o.pts,'data-team="'+x.id+'"',x.id===my); })); };
  var h=hmChips([['Casa',pc(hw)],['Pareggio',pc(dr)],['Trasferta',pc(aw)]]);
  h+='<div class="list rec">'+side('h','Più forte in casa')+side('a','Più forte in trasferta')+'</div>';
  return foldCard("fca","home","Fattore campo",'Pari '+pc(dr)+' · vince chi è fuori '+pc(aw),h+'<span class="tiny muted">Su '+N+' partite giocate. Tocca una riga per vedere la classifica in casa o in trasferta.</span>',[pc(hw),'vince la casa']);
}
/* Gol nel girone */
function goalsLeague(){
  var ms=S.matches.filter(giocata).sort(sortMatches); if(ms.length<6) return '';
  var my='', tot=0, big=0, zz=[], R={};
  ms.forEach(function(m){ var g=+m.hg + +m.ag; tot+=g; if(g>=3) big++; if(!g) zz.push(m); var r=R[m.round]=R[m.round]||{r:+m.round,g:0,n:0}; r.g+=g; r.n++; });
  var N=ms.length, full=Math.floor(S.teams.length/2), rs=Object.keys(R).map(function(k){return R[k];}).filter(function(r){ return r.n>=Math.max(1,full); });
  var rd=function(r,sz){ return '<span class="rx-rd'+(sz?' sm':'')+' num">'+r.r+'ª</span>'; };
  var rsub=function(r){ return 'media '+dec(r.g/r.n)+' a partita'; };
  var rRow=function(lab,list){ if(!list.length) return ''; var w=list[0];
    return recRow(rd(w),lab,w.r+'ª giornata',rsub(w),w.g,'gol',false,rxRank(list,function(x){return x.g;},function(x,pos,i){ return rxRow(i,pos,rd(x,1),x.r+'ª giornata',rsub(x),x.g,'',false); })); };
  var h=hmChips([['Gol totali',tot],['Con 3+ gol',Math.round(big*100/N)+'%'],['Finite 0–0',zz.length]]);
  h+='<div class="list rec">'+rRow('Giornata con più gol',rs.slice().sort(function(a,b){ return b.g-a.g || b.r-a.r; }))+rRow('Giornata con meno gol',rs.slice().sort(function(a,b){ return a.g-b.g || b.r-a.r; }));
  if(zz.length){ var z=zz[zz.length-1];
    h+=recRow(crestPair(z),'Partite senza gol',esc(tname(z.homeId))+' <span class="num">0–0</span> '+esc(tname(z.awayId)),'l’ultima, alla '+z.round+'ª giornata',zz.length,zz.length===1?'partita':'partite',involves(z,my),zz.slice().reverse().slice(0,6).map(function(m,i){ return rxRow(i,i+1,crestPair(m,22),esc(tname(m.homeId))+' <span class="num">0–0</span> '+esc(tname(m.awayId)),m.round+'ª giornata','','data-view="'+m.id+'"',involves(m,my)); }).join('')); }
  h+='</div>';
  return foldCard("gol","ball","Gol nel girone",tot+' gol in '+N+' partite',h+'<span class="tiny muted">Fino alla '+lastPlayedRound()+'ª giornata. Le giornate con partite rinviate non contano per più e meno gol.</span>',[dec(tot/N),'gol a partita']);
}
/* Sorprese: vittorie di chi stava molto più in basso in classifica */
function upsets(){
  var ms=S.matches.filter(function(m){ return played(m)&&+m.round>=3&&+m.hg!==+m.ag; }); if(!ms.length) return '';
  var h0=history(), my='';
  var before=function(id,r){ var a=h0.by[id]||[], o=null; a.forEach(function(x){ if(x.r===r-1) o=x; }); return o?o.pos:null; };
  var L=[]; ms.forEach(function(m){ var w=+m.hg>+m.ag?m.homeId:m.awayId, l=w===m.homeId?m.awayId:m.homeId, pw=before(w,+m.round), pl=before(l,+m.round); if(pw==null||pl==null) return; var gap=pw-pl; if(gap>=4) L.push({m:m,w:w,l:l,pw:pw,pl:pl,gap:gap}); });
  if(!L.length) return '';
  L.sort(function(a,b){ return b.gap-a.gap || +b.m.round - +a.m.round; });
  var f=L[0], line=function(x){ return esc(tname(x.m.homeId))+' <span class="num">'+x.m.hg+'–'+x.m.ag+'</span> '+esc(tname(x.m.awayId)); };
  var sub=function(x){ return x.m.round+'ª giornata · il '+x.pw+'° batte il '+x.pl+'°'; };
  var h='<div class="list rec rx-plain">'+L.slice(0,8).map(function(x,i){ return rxRow(i,i+1,crestPair(x.m,22),line(x),sub(x),'+'+x.gap,'data-view="'+x.m.id+'"',involves(x.m,my)); }).join('')+'</div>';
  return foldCard("sor","star","Sorprese",esc(tname(f.w))+' ('+f.pw+'°) batte '+esc(tname(f.l))+' ('+f.pl+'°)',h+'<span class="tiny muted">Vittorie di una squadra che prima della partita era almeno 4 posti sotto l’avversaria. Il numero è la differenza di posizioni.</span>',[L.length,L.length===1?'sorpresa':'sorprese']);
}
/* apre la classifica di un record; ne resta aperta una sola */
function hAnim(it,b,op){ if(mvTendina([{it:it,b:b,on:op}])) return; flipFollow(it,function(){ it.classList.toggle("open",op); });
  if(op){ it.classList.add("fin"); clearTimeout(it._fi); it._fi=setTimeout(function(){ it.classList.remove("fin"); },420); } }
function toggleRx(btn){ var it=btn.closest(".rx"), op=!mvAp(it);
  var others=Array.prototype.filter.call(it.parentNode.querySelectorAll(".rx.open"),function(o){ return o!==it; }), first=others.concat([it]).sort(function(a,b){ return a.compareDocumentPosition(b)&2?1:-1; })[0];
  others.forEach(function(o){ o.querySelector(".rec-row").setAttribute("aria-expanded","false"); });
  if(!mvTendina([it].concat(others).map(function(o){ return {it:o,b:o.querySelector(".rx-body"),on:o===it&&op}; }))){ flipFollow(first,function(){ others.forEach(function(o){ o.classList.remove("open"); }); it.classList.toggle("open",op); });
  if(op){ it.classList.add("fin"); clearTimeout(it._fi); it._fi=setTimeout(function(){ it.classList.remove("fin"); },420); } }
  btn.setAttribute("aria-expanded",String(op));
  if(op) setTimeout(function(){ var r=it.getBoundingClientRect(), vh=innerHeight-96; if(r.bottom>vh) window.scrollBy({top:Math.min(r.bottom-vh,r.top-80),behavior:"smooth"}); },MV_TD+40); }

/* ---------- calendario che resta ---------- */
function calData(){
  var tb=currentTable(), n=tb.rows.length; if(n<6) return null;
  var pos={}; tb.rows.forEach(function(r){ pos[r.id]=r.pos; });
  var half=n/2;
  var L=tb.rows.map(function(r){
    var fut=S.matches.filter(function(m){return involves(m,r.id)&&!played(m);}).sort(sortMatches).slice(0,6);
    var opp=fut.map(function(m){ var o=m.homeId===r.id?m.awayId:m.homeId; return {id:o,home:m.homeId===r.id,pos:pos[o]||Math.round(half),m:m}; });
    var avg=opp.length?opp.reduce(function(s,o){return s+o.pos;},0)/opp.length:null;
    return {id:r.id,pos:r.pos,opp:opp,avg:avg,d:avg==null?0:avg-(n+1)/2};
  }).filter(function(x){return x.avg!=null;});
  if(!L.length) return null;
  var srt=L.slice().sort(function(a,b){ return b.avg-a.avg || a.pos-b.pos; });
  return {L:L,srt:srt,n:n,half:half};
}
function calLab(d){ return d>=1.5?'facile':d<=-1.5?'difficile':'nella media'; }
/* Classifica › Statistiche: il calendario di tutte le squadre */
function restCalendar(){
  var c=calData(); if(!c) return '';
  var my='', srt=c.srt, top=srt[0];
  var h='<div class="rcal-list"><div class="rcal-cap"><span>Tutte, dalla più facile</span><span>media</span></div>'+srt.map(function(x,i){ return '<button type="button" class="st-row'+(x.id===my?' me':'')+'" data-team="'+x.id+'"><span class="posn">'+(i+1)+'</span>'+crest(x.id,28)+'<span class="st-nm"><span class="ellipsis">'
      +esc(tname(x.id))+'</span><span class="st-sub">'+x.pos+'° in classifica · '+calLab(x.d)+'</span></span><b class="num">'+dec(x.avg)+'°</b></button>'; }).join('')
      +'</div>';
  return foldCard("cal","cal","Calendario in arrivo",esc(tname(top.id))+' · il più facile',h+'<span class="tiny muted">La media è la posizione in classifica di oggi delle prossime 6 avversarie: più è alta, più il calendario è facile. Il calendario di ogni squadra è anche nella sua pagina, in Squadre.</span>',[dec(top.avg)+'°','media avv.']);
}
/* Squadre › Panoramica: il calendario in arrivo della squadra aperta */
function teamCalCard(tid){
  var c=calData(); if(!c) return '';
  var x=c.L.filter(function(q){return q.id===tid;})[0]; if(!x) return '';
  var rk=0; c.srt.forEach(function(q,i){ if(q.id===tid) rk=i+1; });
  var nx=x.opp.slice(0,6), low=nx.filter(function(o){return o.pos>c.half;}).length, lb=calLab(x.d);
  return '<section class="card"><div class="card-head"><h2>Calendario in arrivo</h2><span class="cal-tag cal-'+(x.d>=1.5?'e':x.d<=-1.5?'h':'m')+'">'+lb.charAt(0).toUpperCase()+lb.slice(1)+'</span></div>'
    +'<div class="rcal-next">'+nx.map(function(o){ return '<button type="button" class="rcal-o" data-view="'+o.m.id+'">'+crest(o.id,34)+'<b class="num">'+o.pos+'°</b><span>'+(o.home?'casa':'fuori')+'</span></button>'; }).join('')+'</div>'
    +'<p class="rcal-say small muted">'+(nx.length>1?(low===nx.length?'Tutte le prossime '+nx.length+' avversarie sono':low+' delle prossime '+nx.length+' avversarie sono')+' nella metà bassa della classifica. ':'')+'Media avversarie '+dec(x.avg)+'°, '+rk+'° calendario più facile su '+c.srt.length+'.</p></section>';
}
