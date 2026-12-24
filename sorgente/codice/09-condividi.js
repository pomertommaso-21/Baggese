/* ---------- condividi come immagine ---------- */
var SHR={url:null,file:null};
function shrCrestSrc(id){ var src=LOGOS[id]||(IDX[id]&&IDX[id].logo); if(!src&&LOCALCREST&&IDX[id]) src=id+".png"; return src||null; }
function shrImg(src){ return new Promise(function(res){ if(!src) return res(null); var im=new Image(); if(/^https?:/.test(src)&&src.indexOf(location.origin)!==0) im.crossOrigin="anonymous"; im.onload=function(){res(im);}; im.onerror=function(){res(null);}; im.src=src; }); }
function shrCrest(id){ return shrImg(shrCrestSrc(id)).then(function(im){ if(im) return im; var svg=crestSvg(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="200" height="240" '); return shrImg('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)); }); }
function shrFonts(){ if(!document.fonts||!document.fonts.load) return Promise.resolve();
  return Promise.race([Promise.all(['800 100px "Inter Display"','700 40px "Inter"','600 40px "Inter"','500 40px "Inter"'].map(function(f){return document.fonts.load(f);})),new Promise(function(r){setTimeout(r,1500);})]); }
var SF='"Inter",-apple-system,system-ui,sans-serif', SD='"Inter Display","Inter",-apple-system,system-ui,sans-serif';
function shrBrand(){ var c=getComputedStyle(document.documentElement).getPropertyValue('--brand').trim(); return /^#|^rgb/.test(c)?c:'#C8202A'; }
function shrBg(x,W,H){ x.fillStyle='#0E1014'; x.fillRect(0,0,W,H); var g=x.createRadialGradient(W/2,-120,40,W/2,-120,W*1.05); g.addColorStop(0,shrBrand()); g.addColorStop(1,'rgba(14,16,20,0)'); x.globalAlpha=.55; x.fillStyle=g; x.fillRect(0,0,W,H); x.globalAlpha=1; }
function shrSpaced(x,t,cx,y,sp){ var w=0, i; for(i=0;i<t.length;i++) w+=x.measureText(t[i]).width+(i<t.length-1?sp:0); var px=cx-w/2; x.textAlign='left'; for(i=0;i<t.length;i++){ x.fillText(t[i],px,y); px+=x.measureText(t[i]).width+sp; } x.textAlign='center'; }
function shrWrap(x,t,maxW,maxL){ var w=String(t).split(' '), L=[], cur='';
  w.forEach(function(p){ var tt=cur?cur+' '+p:p;
  if(x.measureText(tt).width>maxW&&cur){ L.push(cur);
  cur=p; } else cur=tt; });
  if(cur) L.push(cur);
  if(L.length>maxL){ L=L.slice(0,maxL);
  var last=L[maxL-1];
  while(x.measureText(last+'…').width>maxW&&last.length>1) last=last.slice(0,-1);
  L[maxL-1]=last+'…'; }
  return L; }
function shrCircleCrest(x,im,cx,cy,r){ x.save(); x.beginPath(); x.arc(cx,cy,r,0,7); x.fillStyle='#FFFFFF'; x.fill(); x.restore(); if(!im) return; var s=r*1.42, iw=im.naturalWidth||im.width||1, ih=im.naturalHeight||im.height||1, k=Math.min(s/iw,s/ih); x.drawImage(im,cx-iw*k/2,cy-ih*k/2,iw*k,ih*k); }
function girLabel(){ var g=gir(G); return g.cat+' Categoria '+g.area+' · '+g.name; }
function shrFooter(x,W,H){ x.font='600 26px '+SF; x.fillStyle='rgba(255,255,255,.42)'; x.textAlign='center'; shrSpaced(x,'BAGGESE · '+String(S.settings.season||'2026/27'),W/2,H-58,3); }
function matchImage(m){
  return Promise.all([shrFonts(),shrCrest(m.homeId),shrCrest(m.awayId)]).then(function(a){
    var W=1080, H=1350, c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d'); shrBg(x,W,H);
    x.textAlign='center'; x.textBaseline='alphabetic';
    x.font='700 27px '+SF; x.fillStyle='rgba(255,255,255,.62)'; shrSpaced(x,girLabel().toUpperCase(),W/2,118,3);
    x.font='700 34px '+SF; x.fillStyle='#FFFFFF'; x.fillText((m.round?m.round+'ª giornata':'Partita')+(m.date?' · '+fmtDate(m.date):''),W/2,168);
    shrCircleCrest(x,a[1],270,380,125); shrCircleCrest(x,a[2],810,380,125);
    x.font='700 42px '+SF; x.fillStyle='#FFFFFF';
    [[m.homeId,270],[m.awayId,810]].forEach(function(s){ shrWrap(x,tname(s[0]),420,2).forEach(function(l,i){ x.fillText(l,s[1],578+i*50); }); });
    var pl=played(m);
    if(m.tav){ x.font='800 110px '+SD; x.fillStyle='#FFFFFF'; x.fillText('A tavolino',W/2,840); x.font='700 34px '+SF; x.fillStyle='rgba(255,255,255,.7)'; x.fillText('0–3 per tutte e due',W/2,912); }
    else if(pl){ x.font='800 230px '+SD;
      var hs=String(m.hg), as=String(m.ag), dw=x.measureText('–').width*.62;
      x.fillStyle='#FFFFFF';
      x.textAlign='right';
      x.fillText(hs,W/2-dw/2-30,860);
      x.textAlign='left';
      x.fillText(as,W/2+dw/2+30,860);
      x.textAlign='center';
      x.fillStyle='rgba(255,255,255,.35)';
      x.fillRect(W/2-dw/2,772,dw,18);
      x.font='700 26px '+SF; x.fillStyle='rgba(255,255,255,.55)'; shrSpaced(x,'FINALE',W/2,912,5);
    } else { x.font='800 150px '+SD; x.fillStyle='rgba(255,255,255,.9)'; x.fillText('VS',W/2,830); x.font='700 38px '+SF; x.fillStyle='#FFFFFF'; x.fillText(m.time?('Ore '+m.time):'Orario da definire',W/2,904); }
    if(pl){
      var sc=(m.scorers||[]).slice(); sc.sort(function(p,q){return minKey(p)-minKey(q);});
      var col=function(team){ return groupScorers(sc.filter(function(s){return sTeam(s)===team;})).map(function(o){ var mins=sc.filter(function(s){ return (o.s.og?s.og:(s.playerId||s.name)===(o.s.playerId||o.s.name)&&!s.og) && sTeam(s)===team; }).map(function(s){return minLabel(s);}).filter(Boolean);
        return sName(o.s,true)+(o.n>1&&!mins.length?' ×'+o.n:'')+(o.s.og?' (aut.)':'')+(o.pen?' (rig.)':'')+(mins.length?'  '+mins.join(', '):''); }); };
      var hl=col(m.homeId), al=col(m.awayId), rows=Math.max(hl.length,al.length);
      if(rows){ x.strokeStyle='rgba(255,255,255,.14)'; x.lineWidth=2; x.beginPath(); x.moveTo(90,980); x.lineTo(W-90,980); x.stroke();
        var fs=rows>5?28:34, lh=fs*1.42; x.font='600 '+fs+'px '+SF; x.fillStyle='rgba(255,255,255,.88)';
        hl.slice(0,7).forEach(function(t,i){ x.textAlign='left'; x.fillText(shrWrap(x,t,430,1)[0],90,1040+i*lh); });
        al.slice(0,7).forEach(function(t,i){ x.textAlign='right'; x.fillText(shrWrap(x,t,430,1)[0],W-90,1040+i*lh); });
        x.textAlign='center';
      } else if(+m.hg + +m.ag>0){ x.font='500 30px '+SF; x.fillStyle='rgba(255,255,255,.5)'; x.fillText('Marcatori non ancora disponibili',W/2,1050); }
    }
    shrFooter(x,W,H);
    return c;
  });
}
function tableImage(){
  var tb=currentTable(), rows=tb.rows, my=me();
  return Promise.all([shrFonts()].concat(rows.map(function(r){return shrCrest(r.id);}))).then(function(a){
    var W=1080, top=250, rh=Math.min(72,Math.max(56,Math.floor(1100/rows.length))), H=top+rows.length*rh+150, c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d'); shrBg(x,W,H);
    x.textAlign='center'; x.font='700 27px '+SF; x.fillStyle='rgba(255,255,255,.62)'; shrSpaced(x,girLabel().toUpperCase(),W/2,104,3);
    x.font='800 64px '+SD; x.fillStyle='#FFFFFF'; x.fillText('Classifica',W/2,176);
    var L=lastPlayedRound(); x.font='600 28px '+SF; x.fillStyle='rgba(255,255,255,.55)'; x.fillText(L?'dopo la '+L+'ª giornata':'',W/2,216);
    var y0=top+12; x.font='700 22px '+SF; x.fillStyle='rgba(255,255,255,.45)'; x.textAlign='right'; x.fillText('G',800,y0); x.fillText('DR',900,y0); x.fillText('PT',1000,y0);
    rows.forEach(function(r,i){ var y=y0+18+i*rh, cy=y+rh/2, me_=r.id===my;
      if(i) { x.strokeStyle='rgba(255,255,255,.08)'; x.lineWidth=1.5; x.beginPath(); x.moveTo(80,y); x.lineTo(1000,y); x.stroke(); }
      x.textAlign='right'; x.font='700 30px '+SF; x.fillStyle=me_?'#FFFFFF':'rgba(255,255,255,.6)'; x.fillText(r.pos,118,cy+11);
      shrCircleCrest(x,a[i+1],170,cy,rh*.36);
      x.textAlign='left'; x.font=(me_?'800 ':'600 ')+'31px '+SF; x.fillStyle='#FFFFFF'; x.fillText(shrWrap(x,tname(r.id),520,1)[0],212,cy+11);
      x.textAlign='right'; x.font='500 29px '+SF; x.fillStyle='rgba(255,255,255,.7)'; x.fillText(r.g,800,cy+11); var dr=(+r.gf||0)-(+r.gs||0); x.fillText((dr>0?'+':dr<0?'−':'')+Math.abs(dr),900,cy+11);
      x.font='800 34px '+SD; x.fillStyle=me_?shrBrand():'#FFFFFF'; if(me_){ x.fillStyle='#FFFFFF'; } x.fillText(r.pts,1000,cy+12);
      if(me_){ x.fillStyle=shrBrand(); x.fillRect(80,y+10,6,rh-20); }
    });
    shrFooter(x,W,H);
    return c;
  });
}
/* marcatori come immagine: podio dei primi tre e i sette dopo, con il filtro scelto (tutti, una squadra, su azione) */
function scorersImage(){
  var st=playerStats(), my=me(), T=MK_F==="team"&&team(MK_T)?MK_T:null, pen={};
  S.matches.forEach(function(m){ if(!played(m)) return; (m.scorers||[]).forEach(function(z){ if(z.pen&&z.playerId&&!z.og) pen[z.playerId]=(pen[z.playerId]||0)+1; }); });
  var val=function(p){ var g=st[p.id].gol; return MK_F==="az"?Math.max(0,g-(pen[p.id]||0)):g; };
  var list=S.players.filter(function(p){ return val(p)>0&&(!T||pTeam(p)===T); }).sort(function(a,b){ return val(b)-val(a)||a.name.localeCompare(b.name); }).slice(0,10);
  var rank=0, prev=null, rk=list.map(function(p,i){ var g=val(p); if(g!==prev){ rank=i+1; prev=g; } return rank; });
  return Promise.all([shrFonts()].concat(list.map(function(p){ return shrCrest(pTeam(p)); }))).then(function(a){
    var W=1080, H=1350, c=document.createElement('canvas'); c.width=W; c.height=H; var x=c.getContext('2d'); shrBg(x,W,H);
    x.textAlign='center'; x.textBaseline='alphabetic';
    x.font='700 27px '+SF; x.fillStyle='rgba(255,255,255,.62)'; shrSpaced(x,girLabel().toUpperCase(),W/2,104,3);
    x.font='800 64px '+SD; x.fillStyle='#FFFFFF'; x.fillText(T?'Marcatori · '+tname(T):'Marcatori',W/2,176);
    var L=lastPlayedRound(); x.font='600 28px '+SF; x.fillStyle='rgba(255,255,255,.55)'; x.fillText((MK_F==="az"?'gol su azione · ':'')+(L?'dopo la '+L+'ª giornata':''),W/2,216);
    var spots=[[0,540,88],[1,270,66],[2,810,66]], base=815, stepH={1:150,2:108,3:76};
    spots.forEach(function(s){ var i=s[0], p=list[i]; if(!p) return; var cx=s[1], r=s[2], R=Math.min(rk[i],3), top=base-stepH[R], me_=pTeam(p)===my&&!T;
      var g=x.createLinearGradient(0,top,0,base); g.addColorStop(0,R===1?shrBrand():R===2?'rgba(205,212,224,.34)':'rgba(201,139,85,.42)'); g.addColorStop(1,R===1?'rgba(200,32,42,.55)':'rgba(255,255,255,.06)');
      x.fillStyle=g; x.beginPath(); if(x.roundRect) x.roundRect(cx-120,top,240,base-top,[18,18,0,0]); else x.rect(cx-120,top,240,base-top); x.fill();
      x.font='800 '+(R===1?52:42)+'px '+SD; x.fillStyle='#FFFFFF'; x.fillText(rk[i]+'°',cx,top+(R===1?62:52));
      var ny=top-34, nm=shrWrap((x.font='700 32px '+SF,x),p.name,250,2);
      x.font='500 25px '+SF; x.fillStyle='rgba(255,255,255,.55)'; x.fillText(shrWrap(x,tname(pTeam(p)),250,1)[0],cx,ny);
      x.font='700 32px '+SF; x.fillStyle=me_?'#FFB4B4':'#FFFFFF'; nm.slice().reverse().forEach(function(l,k){ x.fillText(l,cx,ny-38-k*38); });
      var gy=ny-38-(nm.length-1)*38-48; x.font='800 '+(i?96:124)+'px '+SD; x.fillStyle=i?'#FFFFFF':shrBrand(); if(!i) x.fillStyle='#FFFFFF'; x.fillText(String(val(p)),cx,gy);
      shrCircleCrest(x,a[i+1],cx,gy-(i?96:124)-r+6,r); });
    var y0=860, rh=56;
    list.slice(3,10).forEach(function(p,k){ var i=k+3, y=y0+k*rh, cy=y+rh/2, me_=pTeam(p)===my&&!T;
      if(k){ x.strokeStyle='rgba(255,255,255,.08)'; x.lineWidth=1.5; x.beginPath(); x.moveTo(150,y); x.lineTo(1000,y); x.stroke(); }
      x.textAlign='right'; x.font='700 28px '+SF; x.fillStyle='rgba(255,255,255,.55)'; x.fillText(rk[i],118,cy+10);
      shrCircleCrest(x,a[i+1],170,cy,20);
      x.textAlign='left'; x.font=(me_?'800 ':'600 ')+'29px '+SF; x.fillStyle=me_?'#FFB4B4':'#FFFFFF'; x.fillText(shrWrap(x,p.name,500,1)[0],210,cy+10);
      x.font='500 24px '+SF; x.fillStyle='rgba(255,255,255,.5)'; x.textAlign='right'; x.fillText(shrWrap(x,tname(pTeam(p)),230,1)[0],900,cy+9);
      x.font='800 34px '+SD; x.fillStyle='#FFFFFF'; x.fillText(String(val(p)),1000,cy+12); });
    x.textAlign='center'; shrFooter(x,W,H);
    return c;
  });
}
function openShare(kind,id){
  haptic();
  $("dlgBody").innerHTML='<div class="row between"><span class="eyebrow muted">Condividi come immagine</span><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")
      +'</button></div><div class="shr-prev" id="shrPrev"><span class="muted small">Preparo l’immagine…</span></div><div class="row" style="gap:8px"><button class="btn primary grow" type="button" data-shrgo="1" disabled>'
      +icon("share")+'Condividi</button><button class="btn" type="button" data-shrsave="1" disabled>Salva</button></div>';
  showDlg();
  var m=kind==="match"?S.matches.filter(function(z){return z.id===id;})[0]:null;
  /* l'immagine si disegna dopo che il foglio è salito: così l'animazione non scatta */
  new Promise(function(r){ setTimeout(r,480); }).then(function(){ return kind==="scorers"?scorersImage():m?matchImage(m):tableImage(); }).then(function(c){
    c.toBlob(function(b){ if(!b){ toast("Non riesco a creare l’immagine"); return; }
      if(SHR.url) URL.revokeObjectURL(SHR.url); SHR.url=URL.createObjectURL(b);
      var nm=(m?('baggese-'+tname(m.homeId)+'-'+tname(m.awayId)):kind==="scorers"?('marcatori-'+G):('classifica-'+G)).toLowerCase().replace(/[^a-z0-9]+/g,'-')+'.png';
      SHR.file=new File([b],nm,{type:'image/png'}); SHR.name=nm;
      var p=$("shrPrev"); if(p) p.innerHTML='<img src="'+SHR.url+'" alt="Anteprima dell’immagine da condividere">';
      document.querySelectorAll('[data-shrgo],[data-shrsave]').forEach(function(el){ el.disabled=false; });
    },'image/png');
  });
}
function shareGo(){ var f=SHR.file; if(!f) return; if(navigator.canShare&&navigator.canShare({files:[f]})){ navigator.share({files:[f]}).catch(function(){}); } else shareSave(); }
function shareSave(){ if(!SHR.url) return; var a=document.createElement('a'); a.href=SHR.url; a.download=SHR.name||'baggese.png'; document.body.appendChild(a); a.click(); a.remove(); toast("Immagine salvata"); }

