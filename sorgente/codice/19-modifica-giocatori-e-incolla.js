/* ---------- player editor ---------- */
function openPlayer(id){
  var p = id==="new" ? {id:null,num:"",name:"",role:"Centrocampista"} : S.players.filter(function(x){return x.id===id;})[0];
  if(!p) return;
  openPlayer.cur=p;
  var roles=["Portiere","Difensore","Centrocampista","Attaccante"], tpl=p.id?tcItem("players",p.id):null;
  $("dlgBody").innerHTML='<div class="row between"><h2>'+(p.id?'Giocatore':'Nuovo giocatore')+'</h2><button class="btn" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>'
      +(tpl&&tcDiffers(tpl,p,[])?'<div class="tc-note"><span>Hai modificato questo giocatore · su Tuttocampo <b>'+esc(tpl.name)+'</b>'+(tpl.role?' · '+esc(tpl.role):'')+'</span><button class="btn sm" type="button" data-act="tcRestoreP">Usa il dato di Tuttocampo</button></div>':'')
      +'<form id="playerForm" style="display:flex;flex-direction:column;gap:12px"><div class="row"><label class="f" style="width:90px;flex:none">Numero<input id="pNum" type="number" min="1" max="99" inputmode="numeric" value="'
      +esc(p.num)+'"></label><label class="f grow">Nome e cognome<input id="pName" required value="'+esc(p.name)+'"></label></div><label class="f">Ruolo<select id="pRole">'
      +roles.map(function(r){return '<option'+(r===p.role?' selected':'')+'>'+r+'</option>';}).join("")+'</select></label><button class="btn primary" type="submit">Salva</button></form>'
      +(p.id?'<div id="pDelZone"><button class="btn danger" type="button" data-act="askDelPlayer" style="width:100%">Elimina giocatore</button></div>':'');
  showDlg();
  setTimeout(function(){ var n=$("pName"); if(n&&!p.id) n.focus(); },30);
}

/* ---------- paste parser ---------- */
function tokenize(text){
  var toks=[], lines=String(text).replace(/\r/g,"").split("\n");
  lines.forEach(function(raw){
    var line=raw.replace(/ /g," ").trim(); if(!line) return;
    var m=line.match(/(\d{1,2})\s*[°ªº^a]?\s*giornata/i)||line.match(/giornata\s*(?:n\.?\s*)?(\d{1,2})\b/i);
    var gm=line.match(/^GIRONE\s+([A-Z]{1,2})\b/i);
    if(gm && line.length<60){ toks.push({t:"GIRONE",v:gm[1].toUpperCase()}); if(m) toks.push({t:"ROUND",v:+m[1]}); return; }
    if(line.length<70 && /CATEGORIA|COPPA|JUNIORES|ALLIEVI|GIOVANISSIMI|ESORDIENTI|PULCINI|FEMMINILE|CALCIO A 5|UNDER\s*\d+/i.test(line) && !/\d\s*[-–]\s*\d/.test(line)){ toks.push({t:"CAT",v:line.toUpperCase()}); return; }
    if(m && line.length<60){ toks.push({t:"ROUND",v:+m[1]}); return; }
    var dm=line.match(/(\d{1,2})[\/.](\d{1,2})[\/.](\d{2,4})/);
    if(dm){
      var y=+dm[3]; if(y<100) y+=2000;
      toks.push({t:"DATE",v:y+"-"+("0"+dm[2]).slice(-2)+"-"+("0"+dm[1]).slice(-2)});
      line=line.replace(dm[0]," ");
      var tm=line.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/);
      if(tm){ toks.push({t:"TIME",v:("0"+tm[1]).slice(-2)+":"+tm[2]}); line=line.replace(tm[0]," "); }
      line=line.replace(/\b(lun|mar|mer|gio|ven|sab|dom)[a-zì]*\.?\b/ig," ").replace(/\bore\b/ig," ").replace(/\s+/g," ").trim();
      if(!line || line.length<3) return;
    }
    var r1=line.match(/^(.*?(?:[A-Za-zÀ-ÿ.)']|\s\d{4}))\s+(\d{1,2})\s*[-–:]\s*(\d{1,2})\s+([A-Za-zÀ-ÿ].*)$/);
    if(r1){ toks.push({t:"RESULT",h:r1[1].trim(),a:r1[4].trim(),hg:+r1[2],ag:+r1[3]}); return; }
    var r2=line.match(/^([A-Za-zÀ-ÿ].*?)\s+[-–]\s+([A-Za-zÀ-ÿ].*?)\s+(\d{1,2})\s*[-–:]\s*(\d{1,2})$/);
    if(r2){ toks.push({t:"RESULT",h:r2[1].trim(),a:r2[2].trim(),hg:+r2[3],ag:+r2[4]}); return; }
    var r3=line.match(/^([A-Za-zÀ-ÿ][^\t]*?)\s+[-–]\s+([A-Za-zÀ-ÿ][^\t]*)$/);
    if(r3){ toks.push({t:"PAIR",h:r3[1].trim(),a:r3[2].trim()}); return; }
    line.split(/\t+|\s{3,}/).forEach(function(cell){
      var c=cell.trim(); if(!c) return;
      if(/^[-–]$/.test(c)){ toks.push({t:"DASH"}); return; }
      if(/^\d{1,2}\s*[-–:]\s*\d{1,2}$/.test(c)){ var sp=c.split(/\s*[-–:]\s*/); toks.push({t:"SCORE",hg:+sp[0],ag:+sp[1]}); return; }
      if(/^[-+]?\d+$/.test(c)){ toks.push({t:"NUM",v:+c}); return; }
      if(/^[-+]?\d+(\s+[-+]?\d+)+$/.test(c)){ c.split(/\s+/).forEach(function(n){toks.push({t:"NUM",v:+n});}); return; }
      var lead=c.match(/^(\d{1,2})[.)°]?\s+([A-Za-zÀ-ÿ].*)$/);
      if(lead){ toks.push({t:"NUM",v:+lead[1]}); c=lead[2]; }
      var tr=c.match(/^(.*?[A-Za-zÀ-ÿ.)'](?:\s+\d{4})?)((?:\s+[-+]?\d{1,3})+)$/);
      if(tr){ toks.push({t:"TEXT",v:tr[1].trim()}); tr[2].trim().split(/\s+/).forEach(function(n){toks.push({t:"NUM",v:+n});}); return; }
      toks.push({t:"TEXT",v:c});
    });
  });
  return toks;
}
function solveRow(a){
  for(var j=0;j+3<a.length;j++){
    var g=a[j],v=a[j+1],n=a[j+2],p=a[j+3];
    if(g<0||v<0||n<0||p<0||g>40||v+n+p!==g) continue;
    var target=3*v+n;
    for(var k=0;k<a.length;k++){
      if(k>=j&&k<=j+3) continue;
      if(a[k]===target || (a[k]<target && a[k]>=target-6 && k<j)){
        var rest=a.filter(function(_,i){return i!==k&&(i<j||i>j+3);});
        var gf=rest.length>=2?rest[0]:0, gs=rest.length>=2?rest[1]:0;
        if (k>j+3){ var after=a.slice(j+4).filter(function(_,i){return (j+4+i)!==k;}); if(after.length>=2){gf=after[0];gs=after[1];} }
        else { var aft=a.slice(j+4); if(aft.length>=2){gf=aft[0];gs=aft[1];} }
        return {pts:a[k],g:g,v:v,n:n,p:p,gf:Math.max(0,gf),gs:Math.max(0,gs)};
      }
    }
  }
  return null;
}
function isTeamText(s){ return s && /[A-Za-zÀ-ÿ]{3}/.test(s) && s.length<=45 && !/^(classifica|risultati|calendario|giornata|squadra|punti|pt|tutte|casa|fuori|andata|ritorno|marcatori|totale|partite|news|home)$/i.test(s.trim()); }
function parsePaste(text, modeSel, roundFallback){
  var toks=tokenize(text), res=[], pairs=[], rows=[];
  var ctx={round:null,date:null,time:null,gir:null,cat:null};
  var tg=(String(S.settings.girone||"").match(/girone\s+([A-Z]{1,2})\b/i)||[])[1];
  var tc=/terza/i.test(S.settings.girone)?"TERZA":/prima/i.test(S.settings.girone)?"PRIMA":/seconda/i.test(S.settings.girone)?"SECONDA":null;
  var sawGir=false;
  function ok(){ if(ctx.cat && tc && ctx.cat.indexOf(tc)<0) return false; if(ctx.cat && /COPPA/.test(ctx.cat)) return false; if(tg && ctx.gir && ctx.gir!==tg.toUpperCase()) return false; return true; }
  for(var i=0;i<toks.length;i++){
    var t=toks[i];
    if(t.t==="GIRONE"){ ctx.gir=t.v; sawGir=true; ctx.round=null; continue; }
    if(t.t==="CAT"){ ctx.cat=t.v; ctx.gir=null; continue; }
    if(t.t==="ROUND"){ ctx.round=t.v; continue; }
    if(!ok()) continue;
    if(t.t==="DATE"){ ctx.date=t.v; ctx.time=null; continue; }
    if(t.t==="TIME"){ ctx.time=t.v; continue; }
    if(t.t==="RESULT"){ res.push({h:t.h,a:t.a,hg:t.hg,ag:t.ag,round:ctx.round,date:ctx.date,time:ctx.time}); continue; }
    if(t.t==="PAIR"){ pairs.push({h:t.h,a:t.a,round:ctx.round,date:ctx.date,time:ctx.time}); continue; }
    if(t.t==="NUM" && toks[i+1] && toks[i+1].t==="TEXT" && isTeamText(toks[i+1].v)){
      var nums=[], k=i+2; while(toks[k] && toks[k].t==="NUM" && !(toks[k+1] && toks[k+1].t==="TEXT" && isTeamText(toks[k+1].v) && nums.length>=5)){ nums.push(toks[k].v); k++; }
      if(nums.length>=5 && t.v>=1 && t.v<=40){ var sv=solveRow(nums); if(sv){ sv.pos=t.v; sv.name=toks[i+1].v; rows.push(sv); i=k-1; continue; } }
    }
    if(t.t==="TEXT" && isTeamText(t.v) && toks[i+1] && toks[i+1].t==="NUM"){
      var nn=[], q=i+1; while(toks[q] && toks[q].t==="NUM"){ nn.push(toks[q].v); q++; }
      if(nn.length>=7){ var sv2=solveRow(nn); if(sv2){ sv2.pos=rows.length+1; sv2.name=t.v; rows.push(sv2); i=q-1; continue; } }
    }
    if(t.t==="TEXT" && isTeamText(t.v)){
      var n1=toks[i+1], n2=toks[i+2], n3=toks[i+3], n4=toks[i+4];
      if(n1&&n1.t==="SCORE"&&n2&&n2.t==="TEXT"&&isTeamText(n2.v)){ res.push({h:t.v,a:n2.v,hg:n1.hg,ag:n1.ag,round:ctx.round,date:ctx.date,time:ctx.time}); i+=2; continue; }
      if(n1&&n1.t==="NUM"&&n1.v<=30&&n2&&n2.t==="DASH"&&n3&&n3.t==="NUM"&&n3.v<=30&&n4&&n4.t==="TEXT"&&isTeamText(n4.v)){ res.push({h:t.v,a:n4.v,hg:n1.v,ag:n3.v,round:ctx.round,date:ctx.date,time:ctx.time}); i+=4; continue; }
      if(n1&&n1.t==="NUM"&&n1.v<=30&&n2&&n2.t==="NUM"&&n2.v<=30&&n3&&n3.t==="TEXT"&&isTeamText(n3.v)&&!(n4&&n4.t==="NUM")){ res.push({h:t.v,a:n3.v,hg:n1.v,ag:n2.v,round:ctx.round,date:ctx.date,time:ctx.time}); i+=3; continue; }
      if(n1&&n1.t==="DASH"&&n2&&n2.t==="TEXT"&&isTeamText(n2.v)){ pairs.push({h:t.v,a:n2.v,round:ctx.round,date:ctx.date,time:ctx.time}); i+=2; continue; }
    }
  }
  if(modeSel==="tab"){ res=[]; pairs=[]; }
  if(modeSel==="res"){ rows=[]; }
  if(modeSel==="auto" && rows.length>=4 && !res.length){ pairs=[]; }
  else if(modeSel==="auto" && rows.length<4){ rows=[]; }
  var newTeams=[];
  function resolve(name){
    var t=findTeam(name,newTeams); if(t) return t;
    t={id:uid("t"),name:name.replace(/\s+/g," ").trim(),isNew:true}; newTeams.push(t); return t;
  }
  rows.forEach(function(r){ r.team=resolve(r.name); });
  res.forEach(function(r){ r.home=resolve(r.h); r.away=resolve(r.a); r.round=r.round||roundFallback||null; });
  var manyPairs=pairs.length>=3;
  pairs=pairs.filter(function(p){ return (findTeam(p.h,newTeams)&&findTeam(p.a,newTeams)) || (manyPairs && isTeamText(p.h) && isTeamText(p.a)); });
  pairs.forEach(function(p){ p.home=resolve(p.h); p.away=resolve(p.a); p.round=p.round||roundFallback||null; });
  var items=[];
  res.forEach(function(r){ var ex=findMatch(r.home.id,r.away.id); items.push({kind:"res",on:true,home:r.home,away:r.away,hg:r.hg,ag:r.ag,round:r.round,date:r.date,time:r.time,exists:!!ex}); });
  pairs.forEach(function(p){ var ex=findMatch(p.home.id,p.away.id); items.push({kind:"fix",on:!(ex&&played(ex)),home:p.home,away:p.away,round:p.round,date:p.date,time:p.time,exists:!!ex}); });
  return {items:items, rows:rows, newTeams:newTeams};
}
function findMatch(h,a){ for(var i=0;i<S.matches.length;i++){ var m=S.matches[i]; if(m.homeId===h&&m.awayId===a) return m; } return null; }
function drawPreview(){
  var el=$("preview"); if(!el) return;
  if(!parsed){ el.innerHTML=""; return; }
  var p=parsed, h="";
  if(!p.items.length && !p.rows.length){ el.innerHTML='<div class="note">Non ho trovato risultati, partite o righe di classifica in questo testo. Prova a scegliere cosa contiene nel menu qui sopra, oppure copia di nuovo la pagina intera.</div>'; return; }
  if(p.newTeams.length) h+='<div class="note">Squadre nuove che verranno aggiunte: '+p.newTeams.map(function(t){return '<strong>'+esc(t.name)+'</strong>';}).join(", ")+'. Se qualcuna è un doppione con nome diverso, potrai rinominarla o eliminarla in Squadre del girone.</div>';
  if(p.rows.length){
    h+='<span class="small" style="font-weight:600">Classifica: '+p.rows.length+' squadre</span><div class="tbl"><table><thead><tr><th>#</th><th class="name">Squadra</th><th>G</th><th>V</th><th>N</th><th>P</th><th>GF</th><th>GS</th><th>Pt</th></tr></thead><tbody>'
        +p.rows.map(function(r){return '<tr><td>'+r.pos+'</td><td class="name">'+esc(r.team.name)+(r.team.isNew?' <span class="pill new">nuova</span>':'')+'</td><td>'+r.g+'</td><td>'+r.v+'</td><td>'+r.n
        +'</td><td>'+r.p+'</td><td>'+r.gf+'</td><td>'+r.gs+'</td><td class="pts">'+r.pts+'</td></tr>';}).join("")
        +'</tbody></table></div>';
  }
  if(p.items.length){
    h+='<span class="small" style="font-weight:600">Partite trovate: '+p.items.length+'</span><div class="list">'+p.items.map(function(it,i){ return '<label class="row" style="padding:10px 0;gap:12px;cursor:pointer"><input type="checkbox" data-pi="'+i+'"'+(it.on?' checked':'')+' style="width:22px;min-height:22px;flex:none"><span class="grow small" style="display:flex;flex-direction:column"><span style="font-weight:600;overflow-wrap:normal;hyphens:none">'
        +esc(it.home.name)+' – '+esc(it.away.name)+'</span><span class="tiny muted">'+(it.round?it.round+'ª giornata':'giornata ?')+(it.date?' · '+esc(fmtDate(it.date,it.time)):'')
        +' · '+(it.exists?'aggiorna':'nuova')+'</span></span><span class="score" style="font-size:20px">'+(it.kind==="res"?it.hg+'–'+it.ag:'<span class="tiny muted" style="font-family:var(--body)">da giocare</span>')
        +'</span></label>'; }).join("")
        +'</div>';
  }
  h+='<button class="btn primary" type="button" data-act="applyPaste">Importa</button>';
  el.innerHTML=h;
}
function applyPaste(){
  var p=parsed; if(!p) return;
  var used={}, nT=0, nM=0, nU=0;
  function real(t){ if(t.isNew && !used[t.id]){ used[t.id]=1; S.teams.push({id:t.id,name:t.name}); nT++; } return t.id; }
  if(p.rows.length){
    S.imported={at:new Date().toISOString(), rows:p.rows.map(function(r){ return {teamId:real(r.team),pos:r.pos,pts:r.pts,g:r.g,v:r.v,n:r.n,p:r.p,gf:r.gf,gs:r.gs}; })};
    tableSrc=null;
  }
  p.items.forEach(function(it){
    if(!it.on) return;
    var h=real(it.home), a=real(it.away), m=findMatch(h,a);
    if(!m){ m={id:uid("m"),homeId:h,awayId:a,round:it.round||"",date:it.date||"",time:it.time||"",hg:"",ag:"",scorers:[],cards:[]}; S.matches.push(m); nM++; } else nU++;
    if(it.round && !m.round) m.round=it.round;
    if(it.date) m.date=it.date; if(it.time) m.time=it.time;
    if(it.kind==="res"){ m.hg=it.hg; m.ag=it.ag; }
  });
  parsed=null; var box=$("pasteBox"); if(box) box.value="";
  save();
  var parts=[]; if(p.rows.length) parts.push("classifica aggiornata"); if(nM) parts.push(nM+" partite nuove"); if(nU) parts.push(nU+" aggiornate"); if(nT) parts.push(nT+" squadre aggiunte");
  toast(parts.length? "Fatto: "+parts.join(", ") : "Niente da importare");
}

