/* ---------- squalificati e diffidati ---------- */
/* Dai comunicati ufficiali (S.disciplina, vedi strumento_comunicato.py). Una squalifica a giornate si sconta nelle partite
   che la squadra gioca dopo quella del provvedimento; una a tempo finisce alla sua data.
   In diffida: ultimo provvedimento "ammonizione con diffida", non ancora seguito dalla squalifica per somma di gialli. */
function disc(){ var D=S.disciplina, o={sq:{},df:{},n:0}; if(!D||!D.v) return o; o.n=D.n; o.data=D.data;
  var fatte=function(t,da,a){ return S.matches.filter(function(m){ return played(m)&&involves(m,t)&&m.date>da&&(!a||m.date<=a); }).length; };
  D.v.forEach(function(v,i){ var id=v.p||'x'+v.t+v.nome, q=o.sq[id], base={id:v.p,nome:v.p?null:v.nome,t:v.t};
    if(v.k==="dif"){ o.df[id]=base; return; }
    if(v.rec) delete o.df[id];
    if(!q) q=o.sq[id]=base, q.n=0; else if(q.d) q.n=Math.max(0,q.n-fatte(v.t,q.d,v.d));   /* due squalifiche di fila si scontano una dopo l'altra */
    q.d=v.d; if(v.al){ if(!q.al||v.al>q.al) q.al=v.al; } else q.n+=v.n; });
  var g=new Date(), iso=g.getFullYear()+'-'+pad2(g.getMonth()+1)+'-'+pad2(g.getDate());
  Object.keys(o.sq).forEach(function(k){ var q=o.sq[k]; q.n=Math.max(0,q.n-fatte(q.t,q.d)); if(q.al&&q.al<iso) q.al=null; if(!q.al&&!q.n) delete o.sq[k]; });
  return o; }
function dsNome(x){ return x.id?sName({playerId:x.id},true):x.nome; }
function dsQuanto(x){ if(x.al){ var p=x.al.split("-"); return 'fino al '+(+p[2])+' '+["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"][+p[1]-1]; } return x.n+(x.n===1?' giornata':' giornate'); }
function dsLista(m,tid){ return Object.keys(m).map(function(k){ return m[k]; }).filter(function(x){ return x.t===tid; }).sort(function(a,b){ return dsNome(a).localeCompare(dsNome(b)); }); }
function dsBtn(x,sub){ var c='<span class="ds-n">'+esc(dsNome(x))+'</span>'+(sub?'<small>'+sub+'</small>':''); return x.id?'<button type="button" class="ds-p" data-player="'+x.id+'">'+c+'</button>':'<span class="ds-p">'+c+'</span>'; }
/* nella scheda di una partita: solo se è la prossima di quella squadra */
function dsPartita(m){ var o=disc(); if(!o.n||played(m)) return '';
  var pr=function(t){ var x=S.matches.filter(function(q){ return !played(q)&&involves(q,t); }).sort(sortMatches)[0]; return x&&x.id===m.id; };
  if(!pr(m.homeId)||!pr(m.awayId)) return '';
  var trovati=0, riga=function(k,lab,cl,f){ var a=dsLista(o[k],m.homeId).filter(f), b=dsLista(o[k],m.awayId).filter(f); if(!a.length&&!b.length&&k!=="sq") return ''; trovati+=a.length+b.length;
    var col=function(L){ return L.length?L.map(function(x){ return dsBtn(x,k==="sq"?dsQuanto(x):''); }).join(''):'<span class="muted">nessuno</span>'; };
    return '<div class="ds-r"><span class="ds-h '+cl+'"><i></i>'+lab+'</span><div class="ds-c"><div>'+col(a)+'</div><div class="r">'+col(b)+'</div></div></div>'; };
  var h=riga("sq","Squalificati","sq",function(x){ return !x.al||!m.date||x.al>=m.date; })+riga("df","In diffida","df",function(x){ return !o.sq[x.id]; });
  return trovati?'<div class="mx-sec"><div class="mx-sec-h"><h3>Chi manca</h3></div><div class="ds-box">'+h+'</div></div>':''; }
/* nella rosa: un'etichetta sotto il nome */
function dsTag(id,o){ var q=o.sq[id]; return q?'<span class="ds-t sq">Fermo '+dsQuanto(q)+'</span>':o.df[id]?'<span class="ds-t df">In diffida</span>':''; }
/* nelle statistiche del girone: tutte le squadre, la tua per prima */
function dsGirone(){ var o=disc(); if(!o.n) return ''; var my=me(), nq=0, nd=0;
  var T=S.teams.map(function(t){ var a=dsLista(o.sq,t.id), b=dsLista(o.df,t.id).filter(function(x){ return !o.sq[x.id]; }); nq+=a.length; nd+=b.length; return {id:t.id,a:a,b:b}; }).filter(function(x){ return x.a.length||x.b.length; })
    .sort(function(x,y){ return (y.id===my)-(x.id===my)||tname(x.id).localeCompare(tname(y.id)); });
  if(!T.length) return '';
  var p=String(o.data||'').split("-"), qd=p.length===3?' del '+(+p[2])+'/'+(+p[1]):'';
  return foldCard("dis","card","Squalificati e diffidati",nd+(nd===1?' giocatore':' giocatori')+' in diffida','<div class="ds-l">'+T.map(function(x){
      return '<div class="ds-sq'+(x.id===my?' me':'')+'"><span class="ds-sn">'+crest(x.id,22)+'<b>'+esc(tname(x.id))+'</b></span>'
        +(x.a.length?'<div class="ds-g"><span class="ds-h sq"><i></i>Fermi</span><div>'+x.a.map(function(q){ return dsBtn(q,dsQuanto(q)); }).join('')+'</div></div>':'')
        +(x.b.length?'<div class="ds-g"><span class="ds-h df"><i></i>In diffida</span><div>'+x.b.map(function(q){ return dsBtn(q); }).join('')+'</div></div>':'')+'</div>'; }).join('')
    +'</div><span class="tiny muted">Dal comunicato ufficiale n. '+o.n+qd+'. In diffida: al prossimo giallo salta una partita.</span>',[nq,nq===1?'squalificato':'squalificati']); }
