/* ---------- scheda della partita ---------- */
/* campo della partita: quello di casa della squadra che gioca in casa */
function matchField(m){ var c=campoOf(m.homeId); if(!c) return '';
  var city=c.city.replace(/\s*\(.*\)$/,''), info=[c.addr, c.ea?'erba sintetica':''].filter(Boolean).join(' · ');
  return '<a class="mx-fld" href="'+mapsUrl(c)+'" target="_blank" rel="noopener" aria-label="'+esc((played(m)?'Si è giocata a ':'Si gioca a ')+c.name+', '+c.addr+', '+c.city+'. Apri le indicazioni con Google Maps')+'">'
    +'<span class="mx-fld-ic">'+PIN+'</span><span class="mx-fld-tx"><b>'+esc(c.main)+' · '+esc(city)+'</b><span>'+esc(info)+'</span></span><span class="mx-fld-go">'+NAVI+'</span></a>'; }
/* confronto prima della partita: niente righe doppie, il valore migliore in evidenza */
function vsBlock(m){ var H=m.homeId, A=m.awayId, my=me(), rh=tableRow(H), ra=tableRow(A), g=function(r,k){ return r&&r.g?r[k]:null; };
  var row=function(k,l,r,better){ var lc='',rc=''; if(better&&l!=null&&r!=null&&+l!==+r){ var lw=better==="high"?+l>+r:+l<+r; if(lw) rc=' lo'; else lc=' lo'; }
    return '<div class="mx-r"><span class="mx-v num'+lc+'">'+(l==null?'–':l)+'</span><span class="mx-k">'+k+'</span><span class="mx-v r num'+rc+'">'+(r==null?'–':r)+'</span></div>'; };
  var who=function(t){ var top=topScorers(t,2); return top.length?top.map(function(o){ return '<button type="button" class="plink" data-player="'+o.p.id+'">'+esc(sName({playerId:o.p.id},true))+' <span class="muted">'+o.g+'</span></button>'; }).join(''):'<span class="muted">–</span>'; };
  var opp=H===my?A:H, and=null;
  if(+m.round>15) and=S.matches.filter(function(x){ return +x.round===+m.round-15 && involves(x,H) && involves(x,A) && played(x); })[0];
  var note=and?'<button type="button" class="mx-and" data-view="'+and.id+'"><span>Andata</span>'+crest(and.homeId,18)+'<b class="num">'+esc(ptsDi(and))+'</b>'+crest(and.awayId,18)+icon("right")+'</button>'
    :(+m.round<=15?'<span class="mx-note">Primo confronto · ritorno alla '+(+m.round+15)+'ª</span>':'');
  return '<div class="mx-sec"><div class="mx-sec-h"><h3>Verso la partita</h3>'+note+'</div>'
    +'<div class="mx-tab">'+row('Punti',g(rh,'pts'),g(ra,'pts'),'high')+row('Gol fatti',g(rh,'gf'),g(ra,'gf'),'high')+row('Gol subiti',g(rh,'gs'),g(ra,'gs'),'low')
    +'<div class="mx-r"><span class="mx-v">'+fdots(H)+'</span><span class="mx-k">Forma</span><span class="mx-v r">'+fdots(A)+'</span></div>'
    +'<div class="mx-r mx-who"><span class="mx-v">'+who(H)+'</span><span class="mx-k">Bomber</span><span class="mx-v r">'+who(A)+'</span></div></div>'+mxPron(m)+'</div>'; }
/* pronostico della partita (stesso modello della simulazione) */
function mxPron(m){ var mod=!played(m)&&prModel(), o=mod&&simOdds(mod,m.homeId,m.awayId); if(!o) return '';
  var pc=function(l,x,on){ return '<span'+(on?' class="on"':'')+'><small>'+l+'</small><b class="num">'+pct(x)+'</b></span>'; };
  return '<div class="mx-prn"><span class="col" style="gap:6px"><span class="eyebrow muted">Pronostico</span><span class="mx-pp">'+pc('Casa',o.p1,o.fav==="1")+pc('Pari',o.px,o.fav==="X")+pc('Fuori',o.p2,o.fav==="2")+'</span></span>'
    +'<span class="mx-prs"><b class="num">'+o.s[0]+'–'+o.s[1]+'</b><span>più probabile</span></span>'+(+m.round===simRound()?'<button type="button" class="btn sm" data-sim="1">'+icon("sim")+'Simula</button>':'')+'</div>'; }
function openMatchView(id){
  var m=S.matches.filter(function(x){return x.id===id;})[0]; if(!m) return;
  var pl=played(m), sc=(m.scorers||[]).slice(), my=me();
  var hasMin=sc.length && sc.every(function(x){return minKey(x)<999;});
  var side=function(t){ var r=tableRow(t); return '<div class="mh-side'+(t===my?' me':'')+'">'+crest(t,60)+'<strong>'+esc(tname(t))+'</strong>'+(!pl&&r&&r.g?'<span class="mh-pos">'+r.pos+'° · '+r.pts+' pt</span>':'')+'</div>'; };
  var when=whenLabel(m.date), dt=fmtDate(m.date,m.time);
  var h='<div class="sh-band'+(involves(m,my)?' mine':'')+'"><div class="row between" style="align-items:center"><span class="eyebrow muted">'+(m.round?m.round+'ª giornata · '+(+m.round>15?'Ritorno':'Andata'):'Partita')+'</span><span class="mx-hd"><button class="mx-ib" type="button" data-shr="m:'
      +m.id+'" aria-label="Condividi">'+icon("share")+'</button><button class="mx-ib" type="button" data-edit="'+m.id+'" aria-label="'+(pl?'Modifica risultato':'Inserisci risultato')
      +'">'+icon(pl?"edit":"plus")+'</button><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></span></div>';
  h+='<div class="mh">'+side(m.homeId)+'<div class="mh-mid">'
    +(m.tav?'<span class="mh-time sm">A tavolino</span><span class="mh-st">Persa da entrambe</span>'+(m.date?'<span class="mh-dt">'+esc(fmtDate(m.date))+'</span>':''):pl?'<span class="mh-score num">'+esc(m.hg)+'<i>–</i>'+esc(m.ag)+'</span><span class="mh-st">Finale</span>'+(m.date?'<span class="mh-dt">'+esc(fmtDate(m.date))+'</span>':'')
       :(m.time?'<span class="mh-time num">'+esc(m.time)+'</span><span class="mh-dt">'+esc(m.date?fmtDate(m.date):'Data da definire')+'</span>':'<span class="mh-time sm">'+esc(m.date?fmtDate(m.date):'Da definire')+'</span><span class="mh-dt">orario da definire</span>')+(when?'<span class="mh-when">'+esc(when)+'</span>':''))
    +'</div>'+side(m.awayId)+'</div></div>';
  if(pl){
    if(m.tav) h+='<div class="mv-empty mv-tav"><b>0–3 per tutte e due, zero punti</b><span>'+esc('Decisione del giudice sportivo'+(m.tav.cu?' ('+m.tav.cu+')':'')+'. '+(m.tav.nota||'')+(m.tav.hg!=null?' In campo era '+m.tav.hg+'–'+m.tav.ag+': i gol non contano, i cartellini sì.':''))+'</span></div>';
    else if(!sc.length){ h+='<div class="mv-empty">'+(+m.hg+ +m.ag===0?'Nessun gol, finita 0–0.':'Marcatori non disponibili per questa partita.')+'</div>'; }
    else if(hasMin){
      sc.sort(function(a,b){return minKey(a)-minKey(b);});
      var hh=0, aa=0;
      h+='<div class="tl" role="list" aria-label="Gol in ordine di tempo">'+sc.map(function(x){ var home=sTeam(x)===m.homeId;
        if(home) hh++; else aa++;
        var who='<span class="tl-who">'+pname(x)+(x.pen?' <span class="tag">rigore</span>':'')+(x.og?' <span class="tag">autogol</span>':'')+'</span>';
        return '<div class="tl-row '+(home?'h':'a')+'" role="listitem"><span class="tl-min num">'+minLabel(x)+'</span>'+who+'<span class="tl-score num">'+hh+'–'+aa+'</span></div>'; }).join("")+'</div>';
    } else {
      var col=function(team){ var g=groupScorers(sc.filter(function(x){return sTeam(x)===team;}));
        return g.length? g.map(function(o){ return '<li><span class="ball" aria-hidden="true">'+icon("ball")+'</span><span>'+pname(o.s)+(o.n>1?' <span class="tag">×'+o.n+'</span>':'')+(o.pen?' <span class="tag">'+(o.pen>1?o.pen+' rig.':'rigore')+'</span>':'')+(o.s.og?' <span class="tag">autogol</span>':'')+'</span></li>'; }).join("") : '<li class="muted">Nessun gol</li>'; };
      h+='<div class="mv-cols"><ul>'+col(m.homeId)+'</ul><ul class="r">'+col(m.awayId)+'</ul></div>';
    }
  }
  if(pl&&(m.pens||[]).length){
    var pn=function(id){ var p=S.players.filter(function(x){return x.id===id;})[0]; return p?'<button type="button" class="plink" data-player="'+p.id+'">'+esc(sName({playerId:p.id}))+'</button>':''; };
    var pcol=function(team){ var L=m.pens.filter(function(r){ return penTeam(r)===team; });
      return L.map(function(r){ return '<li><span class="pen-x" aria-hidden="true">'+icon("x")+'</span><span>'+(r.min?'<span class="num muted">'+esc(r.min)+'’</span> ':'')+(r.playerId?pn(r.playerId):'<span class="muted">Tiratore non indicato</span>')
          +' <span class="tag">'+(r.how==="fuori"?'fuori':r.how==="palo"?'palo':r.how==="sbagliato"?'sbagliato':'parato')+'</span>'+(r.keeperId?'<span class="pen-by">parato da '+pn(r.keeperId)+'</span>':'')
          +'</span></li>'; }).join(""); };
    h+='<span class="eyebrow muted" style="margin-top:2px">Rigori sbagliati</span><div class="mv-cols mv-pens"><ul>'+pcol(m.homeId)+'</ul><ul class="r">'+pcol(m.awayId)+'</ul></div>';
  }
  if(pl&&(m.cards||[]).length){
    var cpl={}; S.players.forEach(function(p){ cpl[p.id]=p; });
    var ccol=function(team){ var by={}, ord=[];
      m.cards.forEach(function(c){ var p=cpl[c.playerId]; if(!p||p.teamId!==team) return; if(!by[p.id]){ by[p.id]={y:0,r:0}; ord.push(p.id); } by[p.id][c.type==="r"?"r":"y"]++; });
      return ord.map(function(id){ var o=by[id], ic=''; for(var i=0;i<o.y;i++) ic+='<i class="y"></i>'; for(var j=0;j<o.r;j++) ic+='<i class="r"></i>';
        return '<li><span class="cd" aria-label="'+(o.r?'espulso':'ammonito')+'">'+ic+'</span><button type="button" class="plink" data-player="'+id+'">'+esc(sName({playerId:id}))+'</button></li>'; }).join(""); };
    var ch=ccol(m.homeId), ca=ccol(m.awayId);
    if(ch||ca) h+='<span class="eyebrow muted" style="margin-top:2px">Cartellini</span><div class="mv-cols mv-cds"><ul>'+ch+'</ul><ul class="r">'+ca+'</ul></div>';
  }
  h+=matchField(m);
  if(!pl) h+=dsPartita(m)+vsBlock(m);
  $("dlgBody").innerHTML=h;
  showDlg();
}

