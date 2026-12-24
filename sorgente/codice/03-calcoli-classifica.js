/* ---------- names ---------- */
var STOP=/^(a|s|d|asd|ssd|ssdarl|us|usd|u|ac|fc|ss|pol|polisportiva|calcio|sc|gs|cs|as|ad|arl|srl|c)$/;
function norm(n){ return String(n||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().split(" ").filter(function(w){return w && !STOP.test(w);}).join(" "); }
function findTeam(name, extra){
  var n=norm(name); if(!n) return null;
  var pool=S.teams.concat(extra||[]), i;
  for (i=0;i<pool.length;i++) if (norm(pool[i].name)===n) return pool[i];
  for (i=0;i<pool.length;i++){ var o=norm(pool[i].name); if (o.length>=4 && n.length>=4 && (o.indexOf(n)>=0 || n.indexOf(o)>=0)) return pool[i]; }
  return null;
}

/* ---------- standings ---------- */
function standings(upTo){
  var rows={}, ms=S.matches.filter(function(m){ return played(m) && (!upTo || (m.round && +m.round<=upTo)); });
  S.teams.forEach(function(t){ rows[t.id]={id:t.id,g:0,v:0,n:0,p:0,gf:0,gs:0,pts:0,form:[]}; });
  ms.slice().sort(sortMatches).forEach(function(m){
    var h=rows[m.homeId], a=rows[m.awayId]; if(!h||!a) return;
    if(m.tav){ [h,a].forEach(function(r){ r.g++; r.gs+=3; r.p++; r.form.push("P"); }); return; }
    var hg=+m.hg, ag=+m.ag;
    h.g++; a.g++; h.gf+=hg; h.gs+=ag; a.gf+=ag; a.gs+=hg;
    if (hg>ag){ h.v++; a.p++; h.pts+=3; h.form.push("V"); a.form.push("P"); }
    else if (hg<ag){ a.v++; h.p++; a.pts+=3; a.form.push("V"); h.form.push("P"); }
    else { h.n++; a.n++; h.pts++; a.pts++; h.form.push("N"); a.form.push("N"); }
  });
  var list=Object.keys(rows).map(function(k){return rows[k];});
  list.sort(function(x,y){ return y.pts-x.pts || (y.gf-y.gs)-(x.gf-x.gs) || y.gf-x.gf || tname(x.id).localeCompare(tname(y.id)); });
  list.forEach(function(r,i){ r.pos=i+1; });
  return list;
}
function importedRows(){ if(!S.imported||!S.imported.rows) return []; return S.imported.rows.filter(function(r){return team(r.teamId);}).map(function(r){ return {id:r.teamId,pos:r.pos,g:r.g,v:r.v,n:r.n,p:r.p,gf:r.gf,gs:r.gs,pts:r.pts}; }).sort(function(a,b){return a.pos-b.pos;}); }
function currentTable(){
  var calc=standings(), imp=importedRows();
  var gCalc=calc.reduce(function(s,r){return s+r.g;},0), gImp=imp.reduce(function(s,r){return s+(+r.g||0);},0);
  var src = tableSrc || (imp.length && gImp>gCalc ? "imp" : "calc");
  if (src==="imp" && !imp.length) src="calc";
  return {src:src, rows: src==="imp"? imp : calc, hasImp: imp.length>0, calcPlayed:gCalc};
}

/* ---------- andamento e zone ---------- */
function filteredTable(from,to,side){
  var list=S.teams.map(function(t){
    var r={id:t.id,g:0,v:0,n:0,p:0,gf:0,gs:0,pts:0,form:[]};
    S.matches.filter(function(m){ return played(m) && involves(m,t.id) && +m.round>=from && +m.round<=to && (side==="all" || (side==="home"?m.homeId===t.id:m.awayId===t.id)); }).sort(sortMatches).forEach(function(m){
      var x=gSub(m,t.id), f=x[0], a=x[1];
      r.g++; r.gf+=f; r.gs+=a;
      if(f>a){ r.v++; r.pts+=3; r.form.push("V"); } else if(f<a){ r.p++; r.form.push("P"); } else { r.n++; r.pts++; r.form.push("N"); }
    });
    return r;
  });
  list.sort(function(x,y){ return y.pts-x.pts || (y.gf-y.gs)-(x.gf-x.gs) || y.gf-x.gf || tname(x.id).localeCompare(tname(y.id)); });
  list.forEach(function(r,i){ r.pos=i+1; });
  return list;
}
var SIDE_LAB={all:"tutte le partite",home:"solo in casa",away:"solo in trasferta"};
function clsRange(){ var lp=lastPlayedRound()||1, f=clsF.from||1, t=clsF.to||lp; f=Math.max(1,Math.min(f,lp)); t=Math.max(f,Math.min(t,lp)); return {lp:lp,from:f,to:t,side:clsF.side||"all",active:(f>1||t<lp||(clsF.side&&clsF.side!=="all"))}; }
function openClsFilter(){
  var c=clsRange(), opts=function(sel){ var o=''; for(var r=1;r<=c.lp;r++) o+='<option value="'+r+'"'+(r===sel?' selected':'')+'>'+r+'ª giornata</option>'; return o; };
  openClsFilter.side=c.side;
  var h='<div class="row between"><h2>Filtra la classifica</h2><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>';
  h+='<p class="small muted" style="margin:0">La classifica viene ricalcolata contando solo le partite che scegli.</p>';
  h+='<span class="eyebrow muted">Scorciatoie</span><div class="row" style="flex-wrap:wrap;gap:8px">'+[3,5].filter(function(n){return n<c.lp;}).map(function(n){ return '<button class="btn sm" type="button" data-fpre="'+n+'">Ultime '+n+' giornate</button>'; }).join("")+'<button class="btn sm" type="button" data-fpre="and">Solo andata</button></div>';
  h+='<span class="eyebrow muted">Giornate</span><div class="grid2"><label class="f">Dalla<select id="fFrom">'+opts(c.from)+'</select></label><label class="f">Alla<select id="fTo">'+opts(c.to)+'</select></label></div>';
  h+='<span class="eyebrow muted">Partite</span><div class="seg" role="group" aria-label="Partite da contare">'+["all","home","away"].map(function(k){ return '<button type="button" data-fside="'+k+'" aria-pressed="'+(c.side===k)+'">'+{all:"Tutte",home:"In casa",away:"In trasferta"}[k]+'</button>'; }).join("")+'</div>';
  h+='<div class="grid2"><button class="btn" type="button" data-act="clsReset">Azzera</button><button class="btn primary" type="button" data-act="clsApply">Mostra classifica</button></div>';
  $("dlgBody").innerHTML=h; showDlg();
}
function lastPlayedRound(){ var r=0; S.matches.forEach(function(m){ if(played(m)&&+m.round>r) r=+m.round; }); return r; }
var HIST=null;
function history(){ if(HIST) return HIST; var L=lastPlayedRound(), o={}; for(var r=1;r<=L;r++) standings(r).forEach(function(x){ (o[x.id]=o[x.id]||[]).push({r:r,pos:x.pos,pts:x.pts}); }); HIST={L:L,by:o}; return HIST; }
function prevPos(id){ var h=history(), L=MVR||h.L; if(L<2) return null; var a=h.by[id]; return a&&a[L-2]?a[L-2].pos:null; }
function noDown(){ return gir(G).cat==="Terza"; }
function zoneOf(pos){ var n=S.teams.length; if(n<8||!pos) return null; var z=zRanges(); if(pos===1) return "promo"; if(pos<=z.po[1]) return "po"; if(!z.pl) return null; if(pos===n) return "rel"; if(pos>=z.pl[0]&&pos<=z.pl[1]) return "pl"; return null; }
function zAttr(pos){ if(ZOFF) return ''; var z=zoneOf(pos); return z?' data-z="'+z+'" style="--zc:var(--z-'+z+')"':''; }
/* Forbici: se oggi un distacco è oltre (o a un passo da) quello che fa saltare playoff o playout, una nota in fondo alla classifica lo dice.
   Playoff: si giocano solo entro 9 punti dalla 2ª. Playout: non si giocano se tra le due squadre ci sono più di 6 punti.
   "Vicina" = il distacco è a 2 punti o meno dal limite (7–9 per i playoff, 4–6 per i playout) */
function forbNotes(rows){ var n=rows.length, c=gir(G).cat; if(n<8||c==="Terza") return ''; var P={}, T={}; rows.forEach(function(r){ P[r.pos]=+r.pts; T[r.pos]=r.id; }); if(P[2]==null) return '';
  var nm=function(k){ return esc(tname(T[k])); }, out=[];
  /* playoff: la squadra più in alto oltre i 9 punti dalla 2ª fa saltare lei e chi sta sotto; "vicina" = 7, 8 o 9 punti */
  var ex=0; [3,4,5].some(function(k){ if(P[k]!=null&&P[2]-P[k]>9){ ex=k; return true; } return false; });
  if(ex===3) out.push(['po',1,'Forbice playoff superata','La 2ª '+nm(2)+' ha '+(P[2]-P[3])+' punti sulla 3ª: se finisse così, niente playoff nel girone e la 2ª passerebbe direttamente al turno dopo.']);
  else if(ex===4) out.push(['po',1,'Forbice playoff superata','La 4ª '+nm(4)+' è a '+(P[2]-P[4])+' punti dalla 2ª: se finisse così, playoff solo tra 2ª e 3ª.']);
  else if(ex===5) out.push(['po',1,'Forbice playoff superata','La 5ª '+nm(5)+' è a '+(P[2]-P[5])+' punti dalla 2ª: se finisse così resterebbe fuori, playoff solo tra 3ª e 4ª e la vincente con la 2ª.']);
  [3,4,5].some(function(k){ if(ex&&k>=ex) return true; var gp=P[2]-P[k]; if(P[k]!=null&&gp>=7&&gp<=9){ out.push(['po',0,'Forbice playoff vicina','La '+k+'ª '+nm(k)+' è a '+gp+' punti dalla 2ª '+nm(2)+': con più di 9 di distacco resterebbe fuori dai playoff.']); return true; } return false; });
  var pairs=c==="Prima"?[[n-4,n-1],[n-3,n-2]]:[[n-2,n-1]];
  pairs.forEach(function(q){ var hi=q[0], lo=q[1], gp=P[hi]-P[lo]; if(P[hi]==null||P[lo]==null) return;
    var who='Tra '+hi+'ª '+nm(hi)+' e '+lo+'ª '+nm(lo)+' ci sono '+gp+(gp===1?' punto':' punti');
    if(gp>6) out.push(['pl',1,'Forbice playout superata',who+': se finisse così il playout non si giocherebbe, la '+lo+'ª retrocederebbe e la '+hi+'ª sarebbe salva.']);
    else if(gp>=4) out.push(['pl',0,'Forbice playout vicina',who+': con più di 6 il playout non si giocherebbe (la '+lo+'ª retrocederebbe, la '+hi+'ª salva).']); });
  if(!out.length) return '';
  var dots=out.map(function(o){ return '<i class="'+(o[1]?'over':'')+'" style="--zc:var(--z-'+o[0]+')"></i>'; }).join("");
  return '<details class="forb"><summary><span class="forb-dots">'+dots+'</span>Forbice playoff e playout'+icon("chev")+'</summary><div class="forb-in">'+out.map(function(o){ return '<p class="forb-r'+(o[1]?' over':'')+'" style="--zc:var(--z-'+o[0]+')"><i></i><span><b>'+o[2]+'.</b> '+o[3]+'</span></p>'; }).join("")+'</div></details>'; }
function zLegend(extra){ var n=S.teams.length;
  return '<div class="zleg"><span title="1°"><i style="background:var(--z-promo)"></i>Promozione</span><span title="2°–'+zRanges().po[1]+'°"><i style="background:var(--z-po)"></i>Playoff</span>'
      +(noDown()?'':'<span title="'+zRanges().pl[0]+'°–'+zRanges().pl[1]+'°"><i style="background:var(--z-pl)"></i>Playout</span><span title="'+n+'°"><i style="background:var(--z-rel)"></i>Retrocessione</span>')
      +(extra||'')+'</div>'; }
function showArrows(){ try { return localStorage.getItem("baggese-arrows")!=="0"; } catch(e){ return true; } }
function mvHtml(id,pos){ if(ZOFF||!showArrows()) return '';
  var p=prevPos(id);
  if(p==null||!pos) return '';
  var d=p-pos;
  if(d>0) return '<span class="mv up" title="Sale di '+d+' rispetto alla giornata prima">▲'+d+'</span>';
  if(d<0) return '<span class="mv dn" title="Scende di '+(-d)+' rispetto alla giornata prima">▼'+(-d)+'</span>';
  return ''; }
function prevLabel(id,pos){ if(ZOFF) return ''; var p=prevPos(id), h=history(); if(p==null||!pos) return ''; return '<span class="box">Dopo la '+((MVR||h.L)-1)+'ª: '+p+'°</span>'; }
function posChart(id,half,fw){  /* fw: larghezza fissa del disegno (scheda stretta del computer) */
  var h=history(), a=h.by[id]; if(!a||a.length<2) return '<p class="meta" style="margin:0">Il grafico compare dopo la seconda giornata.</p>';
  var n=Math.max(2,S.teams.length), vw=window.innerWidth||390, cw=vw>=960?Math.min(vw-232,1120)-70:vw-70; if(half&&vw>=720) cw=(cw-16)/2; var W=fw||Math.round(Math.max(280,Math.min(cw,900))), H=W<480?190:220, L=36, R=40, T=16, B=28, iw=W-L-R, ih=H-T-B, step=ih/(n-1);
  function x(r){ return L+(h.L===1?iw/2:(r-1)/(h.L-1)*iw); }
  function y(p){ return T+(p-1)*step; }
  var col=id===me()?'var(--brand)':'var(--fg)', g='';
  var zr=zRanges(); [["promo",1,1],["po",2,zr.po[1]]].concat(zr.pl?[["pl",zr.pl[0],zr.pl[1]],["rel",n,n]]:[]).forEach(function(z){ g+='<rect x="'+L+'" y="'+(y(z[1])-step/2).toFixed(1)+'" width="'+iw+'" height="'+((z[2]-z[1]+1)*step).toFixed(1)+'" fill="var(--z-'+z[0]+')" opacity=".09"/>'; });
  [1,5,10,n].forEach(function(p){ g+='<line class="grid" x1="'+L+'" x2="'+(L+iw)+'" y1="'+y(p).toFixed(1)+'" y2="'+y(p).toFixed(1)+'"/><text class="ax" x="'+(L-8)+'" y="'+(y(p)+4).toFixed(1)+'" text-anchor="end">'+p+'°</text>'; });
  a.forEach(function(o){ g+='<text class="ax" x="'+x(o.r).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+o.r+'</text>'; });
  g+='<line class="xh" x1="0" x2="0" y1="'+T+'" y2="'+(T+ih)+'"/>';
  if(fw){ var gid='pcg'+(++crestN); g+='<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:'+col+';stop-opacity:.28"/><stop offset="1" style="stop-color:'+col+';stop-opacity:0"/></linearGradient></defs>'
    +'<path d="'+a.map(function(o,i){ return (i?'L':'M')+x(o.r).toFixed(1)+' '+y(o.pos).toFixed(1); }).join(' ')+' L'+x(a[a.length-1].r).toFixed(1)+' '+(T+ih)+' L'+x(a[0].r).toFixed(1)+' '+(T+ih)+'Z" fill="url(#'+gid+')"/>'; }
  g+='<path d="'+a.map(function(o,i){ return (i?'L':'M')+x(o.r).toFixed(1)+' '+y(o.pos).toFixed(1); }).join(' ')+'" fill="none" stroke="'+col+'" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>';
  a.forEach(function(o,i){ g+='<circle cx="'+x(o.r).toFixed(1)+'" cy="'+y(o.pos).toFixed(1)+'" r="'+(i===a.length-1?5.5:4)+'" fill="'+col+'" stroke="var(--surface)" stroke-width="2"/>'; });
  var last=a[a.length-1];
  g+='<text x="'+(x(last.r)+11).toFixed(1)+'" y="'+(y(last.pos)+5).toFixed(1)+'" style="font-family:var(--display);font-weight:800;font-size:16px;letter-spacing:-.02em;fill:var(--fg)">'+last.pos+'°</text>';
  var pts=a.map(function(o){ return [o.r,o.pos,o.pts,+(x(o.r)/W).toFixed(4),+(y(o.pos)/H).toFixed(4)]; });
  return '<div class="pchart" data-w="'+W+'" data-pc="'+esc(JSON.stringify(pts))+'"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc('Posizione in classifica di '+tname(id)+', giornata per giornata: '+a.map(function(o){return o.r+'ª '+o.pos+'°';}).join(', '))+'">'+g+'</svg><div class="ptip" aria-hidden="true"></div></div>';
}
function chartMove(e){
  var c=e.target&&e.target.closest?e.target.closest(".pchart"):null;
  document.querySelectorAll(".pchart.on").forEach(function(o){ if(o!==c) o.classList.remove("on"); });
  if(!c) return;
  var r=c.getBoundingClientRect(), fx=(e.clientX-r.left)/r.width, cw0=+c.dataset.w||600;
  if(c.dataset.tips){ var tp=JSON.parse(c.dataset.tips), bt=tp[0];
    tp.forEach(function(p){ if(Math.abs(p[0]-fx)<Math.abs(bt[0]-fx)) bt=p; });
    var xh0=c.querySelector(".xh");
    xh0.setAttribute("x1",bt[0]*cw0);
    xh0.setAttribute("x2",bt[0]*cw0);
    var tp0=c.querySelector(".ptip");
    tp0.innerHTML=bt[2];
    tp0.style.left=Math.min(70,Math.max(30,bt[0]*100))+'%';
    tp0.style.top='38px';
    c.classList.add("on");
    return; }
  var pts=JSON.parse(c.dataset.pc), best=pts[0];
  pts.forEach(function(p){ if(Math.abs(p[3]-fx)<Math.abs(best[3]-fx)) best=p; });
  var xh=c.querySelector(".xh"); var cwid=+c.dataset.w||600; xh.setAttribute("x1",best[3]*cwid); xh.setAttribute("x2",best[3]*cwid);
  var tip=c.querySelector(".ptip"); tip.innerHTML='<b>'+best[1]+'°</b>'+best[0]+'ª giornata · '+best[2]+' pt';
  tip.style.left=Math.min(84,Math.max(16,best[3]*100))+'%'; tip.style.top=(best[4]*r.height-8)+'px';
  c.classList.add("on");
}
function goalsList(){ var n=S.teams.length||16; return [
  {k:"title",lab:"Vittoria del campionato",short:"Vittoria",pos:1,col:"var(--z-promo)",desc:"1° posto, promozione diretta",line:"promozione"},
  {k:"playoff",lab:"Playoff",short:"Playoff",pos:zRanges().po[1],col:"var(--z-po)",desc:"Dal 2° al "+zRanges().po[1]+"° posto",line:"playoff"},
  {k:"half",lab:"Prima metà",short:"Prima metà",pos:Math.floor(n/2),col:"var(--draw)",desc:"Almeno "+Math.floor(n/2)+"° posto",line:"metà classifica"},
  {k:"safe",lab:"Salvezza diretta",short:"Salvezza",pos:Math.max(1,(zRanges().pl?zRanges().pl[0]:n)-1),col:"var(--z-pl)",desc:"Almeno "+Math.max(1,(zRanges().pl?zRanges().pl[0]:n)-1)+"°, senza passare dai playout",line:"salvezza"}
].filter(function(g){ return !(noDown()&&g.k==="safe"); }); }
function getGoal(){ var k="playoff"; try { k=localStorage.getItem("baggese-goal")||k; } catch(e){} var gl=goalsList(); return gl.filter(function(g){return g.k===k;})[0]||gl[1]; }
function dec(x){ return (Math.round(x*10)/10).toFixed(1).replace(".",","); }
function openGoal(){
  var cur=getGoal().k;
  var h='<div class="row between"><h2>Obiettivo della stagione</h2><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div><p class="small muted" style="margin:0">In Home vedi quanto manca al traguardo, o quanto margine hai.</p><div class="goal-opts">'
      +goalsList().map(function(g){ return '<button type="button" class="gopt'+(g.k===cur?' on':'')+'" data-goal="'+g.k+'" style="--gc:'+g.col+'" aria-pressed="'+(g.k===cur)+'"><i></i><span class="col" style="gap:2px"><b>'
      +esc(g.lab)+'</b><span class="meta">'+esc(g.desc)+'</span></span>'+(g.k===cur?icon("check"):'<span></span>')+'</button>'; }).join('')
      +'</div>';
  $("dlgBody").innerHTML=h; showDlg();
}
function ptsChart(id){
  var h=history(); if(h.L<2) return '<p class="meta" style="margin:0">Il grafico compare dopo la seconda giornata.</p>';
  var tb=standings(), ser=[];
  function add(t,col,lab,dash){ if(t && !ser.some(function(x){return x.id===t;})) ser.push({id:t,col:col,lab:lab,dash:dash,a:h.by[t]||[]}); }
  function nm(t){ var w=tname(t).split(/\s+/).filter(function(x){ return !/^(calcio|fc|ac|us|asd|a\.s\.d\.|sport|club|football|polisportiva|nuova|\d+)$/i.test(x); }); return w[0]||tname(t); }
  add(id,'var(--brand)',nm(id)); if(tb[0]) add(tb[0].id,'var(--fg)','1° '+nm(tb[0].id)); if(tb[4]) add(tb[4].id,'var(--z-po)','5° '+nm(tb[4].id),true);
  var vw=window.innerWidth||390, cw=vw>=960?Math.min(vw-232,1120)-70:vw-70, W=Math.round(Math.max(280,Math.min(cw,900))), H=W<480?210:240, L=26, R=30, T=44, B=24, iw=W-L-R, ih=H-T-B;
  var mx=10; ser.forEach(function(x){ x.a.forEach(function(o){ if(o.pts>mx) mx=o.pts; }); }); mx=Math.ceil(mx/10)*10;
  function X(r){ return L+(r-1)/(h.L-1)*iw; } function Y(v){ return T+ih-v/mx*ih; }
  var g='';
  for(var v=0;v<=mx;v+=10){ g+='<line class="grid" x1="'+L+'" x2="'+(L+iw)+'" y1="'+Y(v).toFixed(1)+'" y2="'+Y(v).toFixed(1)+'"/>'; if(true) g+='<text class="ax" x="'+(L-7)+'" y="'+(Y(v)+4).toFixed(1)+'" text-anchor="end">'+v+'</text>'; }
  for(var r=1;r<=h.L;r++) if(r===1||r===h.L||(h.L>10?r%5===0:false)) g+='<text class="ax" x="'+X(r).toFixed(1)+'" y="'+(H-8)+'" text-anchor="middle">'+r+'</text>';
  g+='<line class="xh" x1="0" x2="0" y1="'+T+'" y2="'+(T+ih)+'"/>';
  var ends=[];
  ser.slice().reverse().forEach(function(x){
    if(!x.a.length) return;
    g+='<path d="'+x.a.map(function(o,i){ return (i?'L':'M')+X(o.r).toFixed(1)+' '+Y(o.pts).toFixed(1); }).join(' ')+'" fill="none" stroke="'+x.col+'" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"'+(x.dash?' stroke-dasharray="5 5"':'')+'/>';
    var lo=x.a[x.a.length-1]; g+='<circle cx="'+X(lo.r).toFixed(1)+'" cy="'+Y(lo.pts).toFixed(1)+'" r="4" fill="'+x.col+'" stroke="var(--surface)" stroke-width="2"/>';
    ends.push({y:Y(lo.pts),t:String(lo.pts),x:X(lo.r)});
  });
  ends.sort(function(a,b){return a.y-b.y;}); for(var i=1;i<ends.length;i++) if(ends[i].y-ends[i-1].y<15) ends[i].y=ends[i-1].y+15;
  ends.forEach(function(e){ g+='<text x="'+(e.x+9).toFixed(1)+'" y="'+(e.y+4).toFixed(1)+'" style="font-size:12px;font-weight:600;fill:var(--muted)">'+esc(e.t)+'</text>'; });
  var tips=[]; for(var r2=1;r2<=h.L;r2++) tips.push([+(X(r2)/W).toFixed(4), 0, '<b>'+r2+'ª</b>'+ser.map(function(x){ var o=x.a[r2-1]; return esc(x.lab)+' '+(o?o.pts:'–'); }).join(' · ')]);
  var leg='<div class="zleg mini">'+ser.map(function(x){ return '<span><i style="background:'+x.col+'"></i>'+esc(x.lab)+'</span>'; }).join('')+'</div>';
  return leg+'<div class="pchart" data-w="'+W+'" data-tips="'+esc(JSON.stringify(tips))+'"><svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+esc('Punti giornata per giornata: '+ser.map(function(x){ return x.lab+' '+x.a.map(function(o){return o.pts;}).join(', '); }).join('; '))+'">'+g+'</svg><div class="ptip" aria-hidden="true"></div></div>';
}
function goalMap(tid){
  var L=lastPlayedRound(); if(!L) return '';
  var per={}, tot={};
  S.matches.forEach(function(m){ if(!played(m)||!involves(m,tid)) return; (m.scorers||[]).forEach(function(x){ if(x.playerId && !x.og && sTeam(x)===tid){ per[x.playerId]=per[x.playerId]||{}; per[x.playerId][m.round]=(per[x.playerId][m.round]||0)+1; tot[x.playerId]=(tot[x.playerId]||0)+1; } }); });
  var ids=Object.keys(per).sort(function(a,b){ return tot[b]-tot[a] || sName({playerId:a}).localeCompare(sName({playerId:b})); }).slice(0,10);
  if(!ids.length) return '';
  var parts=[[1,Math.min(15,L)]]; if(L>15) parts.push([16,L]);
  var html=parts.map(function(pr){
    var n=pr[1]-pr[0]+1, g='<div class="gmap" style="--n:'+n+'"><span></span>';
    for(var r=pr[0];r<=pr[1];r++) g+='<span class="h">'+r+'</span>';
    g+='<span class="h">Tot</span>';
    ids.forEach(function(id){
      var t=0; g+='<button type="button" class="plink nm" data-player="'+id+'">'+esc(sName({playerId:id},true))+'</button>';
      for(var r=pr[0];r<=pr[1];r++){ var v=per[id][r]||0; t+=v; g+='<i class="'+(v?'g'+Math.min(v,3):'')+'"'+(v?' title="'+v+(v>1?' gol':' gol')+'"':'')+'>'+(v>1?'<span>'+v+'</span>':'')+'</i>'; }
      g+='<b class="tot">'+t+'</b>';
    });
    return (parts.length>1?'<span class="eyebrow muted">'+(pr[0]===1?'Andata':'Ritorno')+'</span>':'')+g+'</div>';
  }).join('');
  return '<section class="card wide"><div class="card-head"><h2>Gol per giornata</h2></div>'+html+'</section>';
}
/* serie in corso: le serie aperte della squadra, ognuna con le partite che la compongono */
function teamStreaks(tid){
  var all=S.matches.filter(function(m){ return played(m)&&involves(m,tid); }).sort(sortMatches).map(function(m){ var h=m.homeId===tid, x=gSub(m,tid), f=x[0], a=x[1]; return {h:h, f:f, a:a, r:f>a?"V":f<a?"P":"N"}; });
  if(all.length<3) return [];
  var run=function(list,test){ var n=0; for(var i=list.length-1;i>=0;i--){ if(test(list[i])) n++; else break; } return n; };
  var W=function(g){return g.f>g.a;}, NL=function(g){return g.f>=g.a;}, L=function(g){return g.f<g.a;}, NW=function(g){return g.f<=g.a;}, SC=function(g){return g.f>0;}, NS=function(g){return g.f===0;}, CS=function(g){return g.a===0;};
  var out=[], add=function(list,n,title,sub,ctx,tone,w){ out.push({n:n,title:title,sub:sub,ctx:ctx,tone:tone,w:w,games:list.slice(-n)}); };
  var w=run(all,W), u=run(all,NL), l=run(all,L), nw=run(all,NW), sc=run(all,SC), ns=run(all,NS), cs=run(all,CS), unb=u===all.length;
  if(unb) add(all,u,'Imbattuta','da inizio campionato','','good',3);
  if(w>=2) add(all,w,'Vittorie di fila','','','good',3); else if(u>=3&&!unb) add(all,u,'Senza sconfitte','partite di fila','','good',2);
  if(l>=2) add(all,l,'Sconfitte di fila','','','bad',3); else if(nw>=3) add(all,nw,'Senza vittorie','partite di fila','','bad',2);
  if(sc===all.length&&sc>=4) add(all,sc,'Sempre in gol','da inizio campionato','','good',2); else if(sc>=4) add(all,sc,'In gol','partite di fila','','good',1);
  if(ns>=2) add(all,ns,'Senza segnare','partite di fila','','bad',2);
  if(cs>=2) add(all,cs,'Porta inviolata','partite di fila','','good',2);
  [["In casa",all.filter(function(g){return g.h;})],["In trasferta",all.filter(function(g){return !g.h;})]].forEach(function(x){ var lab=x[0], li=x[1]; if(li.length<3) return;
    var hw=run(li,W), hu=run(li,NL), hl=run(li,L), hnw=run(li,NW), hsc=run(li,SC);
    /* niente serie di casa/trasferta che dicono già quello che dice la serie generale */
    if(l>=2&&hl>=1) hl=0; if(w>=2&&hw<li.length) hw=0; if(nw>=3||l>=2) hnw=0; if(unb) hu=0; if(sc===all.length) hsc=0;
    if(hw&&hw===li.length) add(li,hw,'Sempre vittoriosa',hw+' su '+hw,lab,'good',2.5);
    else if(hu&&hu===li.length) add(li,hu,'Mai sconfitta','da inizio campionato',lab,'good',2);
    else if(hw>=2) add(li,hw,'Vittorie di fila','',lab,'good',1.5);
    else if(hl>=2) add(li,hl,'Sconfitte di fila','',lab,'bad',1.5);
    else if(hnw>=3) add(li,hnw,'Senza vittorie','partite di fila',lab,'bad',1.5);
    if(hsc&&hsc===li.length&&hsc>=3) add(li,hsc,'Sempre in gol','da inizio campionato',lab,'good',1); });
  out.sort(function(a,b){ return b.n*b.w-a.n*a.w; });
  return out;
}
function stkDots(x){ var g=x.games, more=g.length>9?g.length-8:0, shown=more?g.slice(-8):g; return '<span class="stk-dots" aria-hidden="true">'+(more?'<span class="stk-more">+'+more+'</span>':'')+shown.map(function(q){ return '<i class="d-'+q.r+'"></i>'; }).join("")+'</span>'; }
function stkLabel(x){ return (x.title+(x.sub==="da inizio campionato"?' da inizio campionato':x.sub==="partite di fila"?' di fila':x.sub?' ('+x.sub+')':'')).replace("di fila di fila","di fila"); }
var stkTone="good";
function streakCard(tid){
  var all=teamStreaks(tid); if(!all.length) return '';
  var good=all.filter(function(x){return x.tone==="good";}).slice(0,4), bad=all.filter(function(x){return x.tone==="bad";}).slice(0,4);
  var tone=stkTone==="bad"&&bad.length?"bad":good.length?"good":"bad";
  var row=function(x){
    var sub=[x.ctx?x.ctx.toLowerCase():"", /^(Sempre|Mai)/.test(x.title)&&x.sub==="da inizio campionato"?"":x.sub==="partite di fila"?"di fila":x.sub].filter(Boolean).join(" · ");
    return '<div class="stk stk-'+x.tone+'"><b class="num">'+x.n+'</b><span class="stk-t"><span class="stk-l">'+esc(x.title)+'</span>'+(sub?'<span class="stk-c">'+esc(sub)+'</span>':'')+'</span>'+stkDots(x)+'</div>'; };
  var list=function(k,a){ return '<div class="stk-list" data-stklist="'+k+'"'+(tone===k?'':' hidden')+'>'+(a.length?a.map(row).join(""):'<p class="stk-none">'+(k==="good"?'Nessuna serie positiva in corso.':'Nessuna serie negativa in corso.')+'</p>')+'</div>'; };
  return '<section class="card stk-card"><div class="card-head"><h2>Serie in corso</h2><div class="seg sm stk-seg" role="group" aria-label="Serie"><button type="button" data-stk="good" aria-pressed="'
      +(tone==="good")+'">Positive'+(good.length?' <span class="stk-n">'+good.length+'</span>':'')+'</button><button type="button" data-stk="bad" aria-pressed="'+(tone==="bad")
      +'">Negative'+(bad.length?' <span class="stk-n">'+bad.length+'</span>':'')+'</button></div></div>'+list("good",good)+list("bad",bad)+'</section>';
}
/* Home: una riga sola con le due serie più forti */
function streakLine(tid){
  var sk=teamStreaks(tid).slice(0,2); if(!sk.length) return '';
  return '<p class="stk-line">'+sk.map(function(x){ return '<span class="stk-'+x.tone+'"><i></i><b class="num">'+x.n+'</b> '+esc(stkLabel(x).toLowerCase())+(x.ctx?' '+esc(x.ctx.toLowerCase()):'')+'</span>'; }).join("")+'</p>';
}
function formCard(tid,title){
  var fm=formOf(tid,5); if(!fm.length) return '';

  return '<section class="card"><div class="card-head"><h2>'+esc(title||'Forma')+'</h2><span class="meta">ultime '+fm.length+' partite</span></div><div class="form-row">'+fm.map(function(m){ var rr=resultFor(m,tid), opp=m.homeId===tid?m.awayId:m.homeId;
    return '<button type="button" class="form-item" data-view="'+m.id+'" aria-label="'+esc(resLabel(rr)+' contro '+tname(opp)+' '+(m.tav?'a tavolino':m.hg+' a '+m.ag))+'">'+crest(opp,34)+'<span class="res-dot r-'+rr+'">'+rr+'</span><span class="meta num fm-sc" data-r="'+rr+'" style="font-weight:700">'+esc(ptsDi(m,tid))+'</span></button>'; }).join("")+'</div></section>';
}
/* dati incompleti di una squadra. Presenze: in ogni partita giocano almeno in 11, se il totale è più basso ne mancano di sicuro.
   Cartellini: meno di un giallo a partita di media, quasi certamente non sono stati inseriti tutti. */
function parziali(tid,st){ var g=S.matches.filter(function(m){ return played(m)&&involves(m,tid); }).length, pr=0, y=0; if(g<4) return {};
  S.players.forEach(function(p){ if(pTeam(p)===tid){ pr+=st[p.id].pres; y+=st[p.id].y; } }); return {pres:pr<g*11,cart:y<g}; }
function topScorers(tid,n){ var st=playerStats(); return S.players.filter(function(p){return pTeam(p)===tid && st[p.id].gol>0;}).sort(function(a,b){return st[b.id].gol-st[a.id].gol || a.name.localeCompare(b.name);}).slice(0,n||4).map(function(p){ return {p:p,g:st[p.id].gol}; }); }
function fdots(tid){ return '<span class="fdots">'+formOf(tid,5).map(function(m){ var f=resultFor(m,tid); return '<span class="r-'+f+'">'+f+'</span>'; }).join("")+'</span>'; }



/* ---------- player stats ---------- */
/* gol, cartellini e presenze di ogni giocatore. Fino alla giornata delle schede (tcRound) valgono i totali delle schede di Tuttocampo.
   Se una scheda è rimasta indietro e dai marcatori delle partite risultano più gol, vale quel numero: ma solo se alla squadra
   mancano davvero quei gol per arrivare a quelli segnati (se no lo stesso gol finirebbe a due giocatori). Mai la somma dei due. */
function playerStats(){
  var st={}, vis={}, Q={}, cut=(S.tcRound!=null?+S.tcRound:((S.imported&&S.imported.round)||0));
  var sq=function(t){ return Q[t]||(Q[t]={manca:0,piu:0}); };
  S.players.forEach(function(p){ var t=p.tc||{}; st[p.id]={gol:+t.gol||0,y:+t.y||0,r:+t.r||0,pres:+t.pres||0}; sq(pTeam(p)).manca-=st[p.id].gol; });
  S.matches.forEach(function(m){
    if(cut && m.round && +m.round<=cut){
      if(played(m)) [m.homeId,m.awayId].forEach(function(t){ sq(t).manca+=gSub(m,t)[0]; });
      (m.scorers||[]).forEach(function(s){ if(s.og) sq(s.teamId).manca--; else if(st[s.playerId]) vis[s.playerId]=(vis[s.playerId]||0)+1; }); return; }
    (m.scorers||[]).forEach(function(s){ if(!s.og&&st[s.playerId]) st[s.playerId].dopo=(st[s.playerId].dopo||0)+1; });
    (m.cards||[]).forEach(function(c){ if(st[c.playerId]) st[c.playerId][c.type==="r"?"r":"y"]++; });
  });
  S.players.forEach(function(p){ sq(pTeam(p)).piu+=Math.max(0,(vis[p.id]||0)-st[p.id].gol); });
  S.players.forEach(function(p){ var x=st[p.id], q=sq(pTeam(p)); if(q.piu<=q.manca) x.gol=Math.max(x.gol,vis[p.id]||0); x.gol+=x.dopo||0; });
  return st;
}

