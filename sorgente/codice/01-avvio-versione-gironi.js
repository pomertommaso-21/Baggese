(function(){
"use strict";
function getTheme(){ try { return localStorage.getItem("baggese-theme")||"auto"; } catch(e){ return "auto"; } }
(function(){ var stop=function(e){ e.preventDefault(); };
  document.addEventListener("gesturestart",stop,{passive:false});
  document.addEventListener("gesturechange",stop,{passive:false});
  document.addEventListener("touchmove",function(e){ if(e.scale!==undefined && e.scale!==1) e.preventDefault(); },{passive:false}); })();
/* barra di stato scurita insieme allo sfondo dei fogli */
(function(){ if(!window.HTMLDialogElement) return; var sm=HTMLDialogElement.prototype.showModal;
  function dim(on){ var dark=document.documentElement.getAttribute("data-theme")==="dark" || (document.documentElement.getAttribute("data-theme")!=="light" && matchMedia("(prefers-color-scheme: dark)").matches);
    var ms=document.querySelectorAll('meta[name="theme-color"]');
    for(var i=0;i<ms.length;i++){ if(on){ if(!ms[i].dataset.undim) ms[i].dataset.undim=ms[i].getAttribute("content");
      ms[i].setAttribute("content",dark?"#070A11":"#63666D"); } else if(ms[i].dataset.undim){ ms[i].setAttribute("content",ms[i].dataset.undim);
      delete ms[i].dataset.undim; } } }
  HTMLDialogElement.prototype.showModal=function(){ var r=sm.apply(this,arguments); dim(true); return r; };
  document.addEventListener("close",function(){ setTimeout(function(){ if(!document.querySelector("dialog[open]")) dim(false); },0); },true);
  new MutationObserver(function(ms){ ms.forEach(function(m){ if(m.target.classList&&m.target.classList.contains("closing")&&!document.querySelector("dialog[open]:not(.closing)")) dim(false); }); }).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["class"]});
})();
function applyTheme(v){ var r=document.documentElement;
  if(v==="light"||v==="dark") r.setAttribute("data-theme",v); else r.removeAttribute("data-theme");
  var ms=document.querySelectorAll('meta[name="theme-color"]');
  for(var i=0;i<ms.length;i++){ if(!ms[i].dataset.orig) ms[i].dataset.orig=ms[i].getAttribute("content");
  ms[i].setAttribute("content", v==="light"?"#F1F1F3":v==="dark"?"#0B0B0D":ms[i].dataset.orig); } nvBand(); }
applyTheme(getTheme());
/* versione dell'app: nuova (classe n3) o classica (nv), solo sul telefono; si cambia in Gestione › Aspetto */
var LOOK_C=["g1","g2","g3","g4","g5","g6","nv"], LOOK_N=["n3","g4","g5"];
function N3(){ return document.documentElement.classList.contains("n3"); }
function hasLook(){ var c=document.documentElement.classList; return c.contains("n3")||c.contains("nv"); }
function setLook(v){ var c=document.documentElement.classList; try { localStorage.setItem("baggese-look",v); } catch(e){}
  LOOK_C.concat(LOOK_N).forEach(function(k){ c.remove(k); }); (v==="classica"?LOOK_C:LOOK_N).forEach(function(k){ c.add(k); });
  document.documentElement.style.removeProperty("--band"); }
var APP_VERSION="2026-12-14.48";
var DOC_PATH = "stagioni/s2026-27";
var LS_KEY = "baggese-2026-27";
/* gironi: uno per file, caricato solo quando serve */
var GIRONI = [{"id":"O","cat":"Seconda","area":"Milano","name":"Girone O","file":"data.json","teams":[["t_ardor","Ardor Bollate"],["t_artemide","Artemide Football Club"],["t_baggese","Baggese Calcio"],["t_bonola","Calcio Bonola"],["t_cesano","Cesano Boscone Idrostar"],["t_concept","Concept Football Club"],["t_corsico","Corsico"],["t_novella","Novella Calcio"],["t_trezzano","Nuova Trezzano"],["t_seguro","Seguro"],["t_vercellese","Sport Club Vercellese"],["t_triestina","Triestina 1946"],["t_velasca","Velasca"],["t_vige","Vige Milano"],["t_villapizzone","Villapizzone C.D.A."],["t_viscontini","Viscontini"]]},{"id":"SP","cat":"Seconda","area":"Milano","name":"Girone P","file":"seconda-p.json","teams":[["sp_agape","Agape"],["sp_cassinanuova","Cassina Nuova"],["sp_circologiovani","Circolo Giovanile Bresso"],["sp_cittadicinisel","Città Di Cinisello"],["sp_cologno","Cologno"],["sp_cusunimib","Cus UniMiB"],["sp_fcatleticobico","FC Atletico Bicocca"],["sp_jcusano1913","J. Cusano 1913"],["sp_niguardacalcio","Niguarda Calcio"],["sp_pero","Pero"],["sp_pioxisperanza","Pio XI Speranza"],["sp_pronovate","Pro Novate"],["sp_rondinella","Rondinella"],["sp_sangiorgio1980","San Giorgio 1980"],["sp_solese","Solese"],["sp_vigorfc","Vigor FC"]]},{"id":"PA","cat":"Prima","area":"Lombardia","name":"Girone A","file":"prima-a.json","teams":[["pa_ausonia1931","Ausonia 1931"],["pa_buccinasco","Buccinasco"],["pa_centroschuster","Centro Schuster"],["pa_frogmilano","Frog Milano"],["pa_garibaldina193","Garibaldina 1932"],["pa_iris1914","Iris 1914"],["pa_leonexiiisport","Leone XIII Sport"],["pa_nevadacalcio","Nevada Calcio"],["pa_orpas","Orpas"],["pa_partizanbonola","Partizan Bonola"],["pa_polisportivadi","Polisportiva di Nova"],["pa_propeschierabo","Pro Peschiera Borromeo"],["pa_quintoromano","Quinto Romano"],["pa_sangiulianocvs","Sangiuliano CVS"],["pa_settimomilanes","Settimo Milanese"],["pa_villa","Villa"]]},{"id":"PB","cat":"Prima","area":"Lombardia","name":"Girone B","file":"prima-b.json","teams":[["pb_schiaffino","Atletico Schiaffino"],["pb_briantea","Briantea Calcio"],["pb_cassina","Cassina Rizzardi"],["pb_cantu","Castello Città di Cantù"],["pb_zeta","FC Zeta Milano"],["pb_giussano","Giussano Calcio"],["pb_itala","Itala"],["pb_dominante","La Dominante"],["pb_leoteam","Leo Team"],["pb_lomazzo","Lomazzo Calcio"],["pb_luisago","Luisago Grandate"],["pb_montesolaro","Montesolaro"],["pb_cadorago","Olimpia Calcio Cadorago"],["pb_lissone","Pro Lissone"],["pb_triuggese","Triuggese"],["pb_cermenate","Virtus Calcio Cermenate"]]},{"id":"PG","cat":"Prima","area":"Lombardia","name":"Girone G","file":"prima-g.json","teams":[["pg_asvarzi","AS Varzi"],["pg_albuzzano","Albuzzano"],["pg_casorateprimo","Casorate Primo"],["pg_cassolese","Cassolese"],["pg_castelnovetto","Castelnovetto"],["pg_gropellosangio","Gropello San Giorgio"],["pg_nizzacalcio","Nizza Calcio"],["pg_oratoriostrade","Oratorio Stradella"],["pg_psabressana191","PSA Bressana 1918"],["pg_realcertosa","Real Certosa"],["pg_realtrezzano","Real Trezzano"],["pg_rondine1924","Rondine 1924"],["pg_rozzanocalcio","Rozzano Calcio"],["pg_valversa","Val Versa"],["pg_virtusbinasco","Virtus Binasco"],["pg_zibidosangiaco","Zibido San Giacomo"]]},{"id":"TC","cat":"Terza","area":"Milano","name":"Girone C","file":"terza-c.json","teams":[["tc_alzaiamilano","Alzaia Milano"],["tc_cavallinobianc","Cavallino Bianco"],["tc_corvettofc","Corvetto FC"],["tc_enotria1908","Enotria 1908"],["tc_futuracalciope","Futura Calcio Peschiera"],["tc_labomba","La Bomba"],["tc_liscatecalcio","Liscate Calcio"],["tc_nuovabolgiano","Nuova Bolgiano"],["tc_pioltellese196","Pioltellese 1967"],["tc_polisportivaom","Polisportiva OMR"],["tc_realcrescenzag","Real Crescenzago"],["tc_unionmulazzano","Union Mulazzano"],["tc_unionotg","Union OTG"],["tc_vllaznialelite","Vllaznia Lelite 2025"],["tc_yousport","Yousport"]]}];
var IDX={}; GIRONI.forEach(function(g){ g.teams.forEach(function(t){ IDX[t[0]]={name:t[1],g:g.id,logo:t[2]||""}; }); });
var LOCALCREST=!window.claude && /^https?:$/.test(location.protocol);
function gir(id){ for(var i=0;i<GIRONI.length;i++) if(GIRONI[i].id===id) return GIRONI[i]; return GIRONI[0]; }
function girLabel(id){ var g=gir(id); return g.cat+" · "+g.name; }
var MYG="O"; try { MYG=localStorage.getItem("baggese-mygirone")||"O"; } catch(e){}
var FOL=[]; try { FOL=JSON.parse(localStorage.getItem("baggese-follow")||"[]").filter(function(id,i,a){ return !!IDX[id] && a.indexOf(id)===i; }); } catch(e){ FOL=[]; }
function saveFol(){ try { localStorage.setItem("baggese-follow",JSON.stringify(FOL)); } catch(e){} }
(function(){ var m=null; try { m=localStorage.getItem("baggese-myteam"); } catch(e){} if(m&&IDX[m]&&FOL.indexOf(m)<0){ FOL.unshift(m); saveFol(); } })();
if(!GIRONI.some(function(g){return g.id===MYG;})) MYG="O";
var G=MYG;
function lsKey(){ return G==="O"?LS_KEY:LS_KEY+"-"+G; }
function docPath(){ return G==="O"?DOC_PATH:DOC_PATH+"-"+G.toLowerCase(); }
function gFile(){ return gir(G).file; }
var S = blank();
var db = null, docRef = null, downloads = null, mode = "loading";
var tab = "home", tableSrc = null, rosaTeam = null, clsView = "squadre", chartMode = "pos", clsF = {from:0,to:0,side:"all"}, ZOFF = false, parsed = null, saveTimer = null, pendingWrite = false;

function blank(){ return {settings:{season:"2026/27", girone:"Seconda Categoria Milano", myTeamId:null, tcLink:""}, teams:[], matches:[], players:[], imported:null, updatedAt:null}; }
function uid(p){ return (p||"x") + Math.random().toString(36).slice(2,9); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;","\"":"&quot;","'":"&#39;"}[c];}); }
function $(id){ return document.getElementById(id); }
function team(id){ for (var i=0;i<S.teams.length;i++) if (S.teams[i].id===id) return S.teams[i]; return null; }
/* nomi brevi e uniformi (il nome completo resta nei dati e nella ricerca) */
var SN={"t_baggese":"Baggese","t_ardor":"Ardor Bollate","t_artemide":"Artemide","t_bonola":"Bonola","t_cesano":"Cesano Boscone","t_concept":"Concept","t_corsico":"Corsico","t_novella":"Novella","t_trezzano":"Nuova Trezzano","t_seguro":"Seguro","t_vercellese":"Vercellese","t_triestina":"Triestina","t_velasca":"Velasca","t_vige":"Vige Milano","t_villapizzone":"Villapizzone","t_viscontini":"Viscontini","pb_schiaffino":"Schiaffino","pb_briantea":"Briantea","pb_cassina":"Cassina Rizzardi","pb_cantu":"Castello Cantù","pb_zeta":"Zeta Milano","pb_giussano":"Giussano","pb_itala":"Itala","pb_dominante":"La Dominante","pb_leoteam":"Leo Team","pb_lomazzo":"Lomazzo","pb_luisago":"Luisago","pb_montesolaro":"Montesolaro","pb_cadorago":"Cadorago","pb_lissone":"Pro Lissone","pb_triuggese":"Triuggese","pb_cermenate":"Cermenate","pa_ausonia1931":"Ausonia","pa_buccinasco":"Buccinasco","pa_centroschuster":"Centro Schuster","pa_frogmilano":"Frog Milano","pa_garibaldina193":"Garibaldina","pa_iris1914":"Iris","pa_leonexiiisport":"Leone XIII","pa_nevadacalcio":"Nevada","pa_orpas":"Orpas","pa_partizanbonola":"Partizan Bonola","pa_polisportivadi":"Nova","pa_propeschierabo":"Pro Peschiera","pa_quintoromano":"Quinto Romano","pa_sangiulianocvs":"Sangiuliano","pa_settimomilanes":"Settimo","pa_villa":"Villa","pg_albuzzano":"Albuzzano","pg_asvarzi":"Varzi","pg_casorateprimo":"Casorate","pg_cassolese":"Cassolese","pg_castelnovetto":"Castelnovetto","pg_gropellosangio":"Gropello","pg_nizzacalcio":"Nizza","pg_oratoriostrade":"Stradella","pg_psabressana191":"Bressana","pg_realcertosa":"Real Certosa","pg_realtrezzano":"Real Trezzano","pg_rondine1924":"Rondine","pg_rozzanocalcio":"Rozzano","pg_valversa":"Val Versa","pg_virtusbinasco":"Binasco","pg_zibidosangiaco":"Zibido","tc_alzaiamilano":"Alzaia Milano","tc_cavallinobianc":"Cavallino Bianco","tc_corvettofc":"Corvetto","tc_enotria1908":"Enotria","tc_futuracalciope":"Futura Peschiera","tc_labomba":"La Bomba","tc_liscatecalcio":"Liscate","tc_nuovabolgiano":"Bolgiano","tc_pioltellese196":"Pioltellese","tc_polisportivaom":"Polisportiva OMR","tc_realcrescenzag":"Real Crescenzago","tc_unionmulazzano":"Mulazzano","tc_unionotg":"Union OTG","tc_vllaznialelite":"Vllaznia","tc_yousport":"YouSport","sp_agape":"Agape","sp_cassinanuova":"Cassina Nuova","sp_circologiovani":"Bresso","sp_cittadicinisel":"Cinisello","sp_cologno":"Cologno","sp_cusunimib":"Cus UniMiB","sp_fcatleticobico":"Atletico Bicocca","sp_jcusano1913":"Cusano","sp_niguardacalcio":"Niguarda","sp_pero":"Pero","sp_pioxisperanza":"Pio XI Speranza","sp_pronovate":"Pro Novate","sp_rondinella":"Rondinella","sp_sangiorgio1980":"San Giorgio","sp_solese":"Solese","sp_vigorfc":"Vigor"};
function tname(id){ if(SN[id]) return SN[id]; var t=team(id); return t? t.name : (IDX[id]?IDX[id].name:"?"); }
function initials(name){ var w=String(name||"?").replace(/[^A-Za-zÀ-ÿ0-9 ]/g," ").trim().split(/\s+/).filter(function(x){return x.length>1 && !/^(asd|ssd|us|usd|ac|fc|ss|pol|calcio)$/i.test(x);}); if(!w.length) w=[name||"?"]; return (w.length>1? w[0][0]+w[1][0] : w[0].slice(0,2)).toUpperCase(); }
var MYT=null; try { MYT=localStorage.getItem("baggese-myteam"); } catch(e){}
function me(){ return (MYT && team(MYT)) ? MYT : S.settings.myTeamId; }
/* colore dell'app preso dalla squadra preferita */
var ACC={t_baggese:"#C8202A",t_ardor:"#C0620E",t_artemide:"#8C6D00",t_bonola:"#157F42",t_cesano:"#2A1FA8",t_concept:"#4B5563",t_corsico:"#6B1838",t_novella:"#B8182A",t_trezzano:"#7C4FA0",t_seguro:"#2C78A8",t_triestina:"#C62630",t_velasca:"#C8161C",t_vercellese:"#23439A",t_vige:"#1F2A5C",t_villapizzone:"#5E1C78",t_viscontini:"#0E4A78","pb_schiaffino":"#D21F26","pb_briantea":"#9A7438","pb_cassina":"#1F2366","pb_cantu":"#0B3D63","pb_zeta":"#D9201E","pb_giussano":"#E01E1E","pb_itala":"#222222","pb_dominante":"#1F5FA0","pb_leoteam":"#E01E1E","pb_lomazzo":"#2060C0","pb_luisago":"#B08C00","pb_montesolaro":"#2A6FB0","pb_cadorago":"#1C1F45","pb_lissone":"#0B2463","pb_triuggese":"#D01C1C","pb_cermenate":"#1F7A3E","pa_ausonia1931":"#1E7A3E","pa_buccinasco":"#D2232A","pa_centroschuster":"#1E8F4E","pa_frogmilano":"#1E7A3E","pa_garibaldina193":"#D2232A","pa_iris1914":"#222222","pa_leonexiiisport":"#A8832A","pa_nevadacalcio":"#8C6D00","pa_orpas":"#2E9E3E","pa_partizanbonola":"#222222","pa_polisportivadi":"#E2580F","pa_propeschierabo":"#7A1F2B","pa_quintoromano":"#1E7A3E","pa_sangiulianocvs":"#1F3F8F","pa_settimomilanes":"#D2232A","pa_villa":"#222222","pg_albuzzano":"#7A1F2B","pg_asvarzi":"#7A1F2B","pg_casorateprimo":"#2A5FB0","pg_cassolese":"#2C78A8","pg_castelnovetto":"#1F5F8F","pg_gropellosangio":"#6A3FA0","pg_nizzacalcio":"#D01C1C","pg_oratoriostrade":"#8C6D00","pg_psabressana191":"#1E7A3E","pg_realcertosa":"#7A1F2B","pg_realtrezzano":"#B08C00","pg_rondine1924":"#D2232A","pg_rozzanocalcio":"#2E7D32","pg_valversa":"#1E7A3E","pg_virtusbinasco":"#1F3F8F","pg_zibidosangiaco":"#D2232A","tc_alzaiamilano":"#6A3FA0","tc_cavallinobianc":"#C8202A","tc_corvettofc":"#7A1F2B","tc_enotria1908":"#B8182A","tc_futuracalciope":"#1F3F8F","tc_labomba":"#D02078","tc_liscatecalcio":"#D2232A","tc_nuovabolgiano":"#2A4FB0","tc_pioltellese196":"#1F3F8F","tc_polisportivaom":"#1A2F6B","tc_realcrescenzag":"#B01C2A","tc_unionmulazzano":"#C8202A","tc_unionotg":"#1A2F6B","tc_vllaznialelite":"#C8202A","tc_yousport":"#D9401F","sp_agape":"#7A5A98","sp_cassinanuova":"#8E1F2E","sp_circologiovani":"#1E9A4A","sp_cittadicinisel":"#3D86C6","sp_cologno":"#1E6B3A","sp_cusunimib":"#2A2A2E","sp_fcatleticobico":"#C21E26","sp_jcusano1913":"#3A3A40","sp_niguardacalcio":"#1F3F8F","sp_pero":"#1F5F8F","sp_pioxisperanza":"#2E8A3A","sp_pronovate":"#C21E26","sp_rondinella":"#1F4FA0","sp_sangiorgio1980":"#B01C2A","sp_solese":"#2E7D32","sp_vigorfc":"#1F4FA0"};
function rgbOf(h){ h=h.replace("#",""); return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]; }
function hexOf(c){ return "#"+c.map(function(v){ v=Math.max(0,Math.min(255,Math.round(v))); return (v<16?"0":"")+v.toString(16); }).join("").toUpperCase(); }
function mixC(a,b,t){ return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]; }
function lumC(c){ var v=c.map(function(x){ x/=255; return x<=.03928?x/12.92:Math.pow((x+.055)/1.055,2.4); }); return .2126*v[0]+.7152*v[1]+.0722*v[2]; }
function toHsl(c){ var r=c[0]/255,g=c[1]/255,b=c[2]/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),h=0,s=0,l=(mx+mn)/2; if(mx!==mn){ var d=mx-mn; s=l>.5?d/(2-mx-mn):d/(mx+mn); h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4; h/=6; } return [h,s,l]; }
function fromHsl(h,s,l){ function f(p,q,t){ if(t<0)t+=1; if(t>1)t-=1; if(t<1/6) return p+(q-p)*6*t; if(t<1/2) return q; if(t<2/3) return p+(q-p)*(2/3-t)*6; return p; } if(!s) return [l*255,l*255,l*255]; var q=l<.5?l*(1+s):l+s-l*s, p=2*l-q; return [f(p,q,h+1/3)*255,f(p,q,h)*255,f(p,q,h-1/3)*255]; }
function fitL(c,lo,hi){ var x=toHsl(c), i=0; while(lumC(c)>hi && i<60){ x[2]-=.01; c=fromHsl(x[0],x[1],x[2]); i++; } while(lumC(c)<lo && i<120){ x[2]+=.01; x[1]=Math.max(0,x[1]-.006); c=fromHsl(x[0],x[1],x[2]); i++; } return c; }
/* colori di una squadra qualsiasi (come quelli dell'app per la squadra preferita): chiaro, scuro, e le versioni per il tema scuro */
function accOf(id){ var base=ACC[id]||kit(id).c1||"#C8202A", c=rgbOf(hex(base,"#C8202A")), L=fitL(c,0,.18), D=fitL(c,.125,.18);
  return {l:hexOf(L),ld:hexOf(mixC(L,[0,0,0],.25)),d:hexOf(D),dd:hexOf(mixC(D,[0,0,0],.2))}; }
function setAccent(){
  var id=(MYT&&ACC[MYT])?MYT:me(), base=ACC[id]||kit(id).c1||"#C8202A", c=rgbOf(hex(base,"#C8202A")), r=document.documentElement.style;
  var L=fitL(c,0,.18), D=fitL(c,.125,.18);
  r.setProperty("--a-brand",hexOf(L)); try { localStorage.setItem("baggese-acc",hexOf(L)); } catch(e){} r.setProperty("--a-deep",hexOf(mixC(L,[0,0,0],.25))); r.setProperty("--a-mine",hexOf(mixC(L,[255,255,255],.9))); r.setProperty("--a-ink",hexOf(mixC(L,[0,0,0],.3)));
  r.setProperty("--a-brand-d",hexOf(D)); r.setProperty("--a-deep-d",hexOf(mixC(D,[0,0,0],.2))); r.setProperty("--a-mine-d",hexOf(mixC(D,[22,22,24],.74))); r.setProperty("--a-ink-d",hexOf(mixC(D,[255,255,255],.6)));
}
function setMyTeam(id){ MYT=id; MYG=IDX[id]?IDX[id].g:G; if(FOL.indexOf(id)<0){ FOL.push(id); saveFol(); } try { localStorage.setItem("baggese-myteam",id); localStorage.setItem("baggese-mygirone",MYG); } catch(e){} rosaTeam=null; clsF={from:0,to:0,side:"all"}; }
var askedTeam=false;
function openTeamPicker(first){
  var g=gir(IDX[me()]?IDX[me()].g:G); openTeamPicker.first=first; openTeamPicker.cat=g.cat; openTeamPicker.g=g.id; openTeamPicker.q="";
  drawPicker(); showDlg(); try { $("tpTitle").focus({preventScroll:true}); } catch(e){}
}
var CATS=["Prima","Seconda","Terza"];
function isFav(id){ return FOL.indexOf(id)>=0; }
function starBtn(id,cls){ var f=isFav(id); return '<button type="button" class="'+cls+'" data-star="'+id+'" aria-pressed="'+f+'" aria-label="'+(f?'Togli dalle preferite ':'Aggiungi alle preferite ')+esc(tname(id))+'">'+icon("star")+'</button>'; }
function tpBtn(id,sub){ return '<div class="tp-w"><button type="button" class="tp'+(isFav(id)?' on':'')+'" data-openteam="'+id+'">'+crest(id,48)+'<span>'+esc(tname(id))+(sub?'<small>'+esc(sub)+'</small>':'')+'</span></button>'+starBtn(id,"tp-star")+'</div>'; }
function haptic(){ try { if(navigator.vibrate){ navigator.vibrate(8);
  return; }
  var l=document.createElement("label");
  l.setAttribute("aria-hidden","true");
  l.style.display="none";
  var i=document.createElement("input");
  i.type="checkbox";
  i.setAttribute("switch","");
  l.appendChild(i);
  document.head.appendChild(l);
  l.click();
  document.head.removeChild(l); } catch(e){} }
function toggleFav(id){ haptic();
  if(isFav(id)){
    if(FOL.length<2){ toast("Serve almeno una squadra preferita"); return; }
    FOL=FOL.filter(function(x){return x!==id;}); saveFol();
    if(id===MYT){ var nf=FOL[0]; MYT=nf; MYG=IDX[nf]?IDX[nf].g:MYG; try { localStorage.setItem("baggese-myteam",MYT); localStorage.setItem("baggese-mygirone",MYG); } catch(e){} }
    toast(tname(id)+" tolta dalle preferite");
  } else {
    FOL.push(id); saveFol(); toast(tname(id)+" tra le preferite");
    if(!MYT||openTeamPicker.first){ openTeamPicker.first=false; closeDlg(); setMyTeam(id); switchGirone(IDX[id].g,function(){ tab="home"; partView="mine"; render(); window.scrollTo(0,0); }); return; }
  }
  if($("tpList")) drawPicker(); else if($("folList")) openFollow();
  if(tab==="home"&&G!==MYG) switchGirone(MYG,render); else render();
}
function pickerList(){
  var q=norm(openTeamPicker.q||"");
  if(q){ var hits=[]; GIRONI.forEach(function(g){ g.teams.forEach(function(t){ if(norm(t[1]).indexOf(q)>=0||norm(SN[t[0]]||"").indexOf(q)>=0) hits.push(tpBtn(t[0],g.cat+" · "+g.name)); }); });
    return hits.length?'<div class="tpick">'+hits.join("")+'</div>':'<p class="small muted" style="margin:8px 0">Nessuna squadra trovata.</p>'; }
  var cats=CATS.filter(function(c){ return GIRONI.some(function(g){return g.cat===c;}); }), gs=GIRONI.filter(function(g){return g.cat===openTeamPicker.cat;});
  return '<div class="tpsteps">'+(cats.length>1?'<div class="seg sm" role="group" aria-label="Categoria">'+cats.map(function(c){ return '<button type="button" data-pcat="'+c+'" aria-pressed="'+(c===openTeamPicker.cat)+'">'+c+'</button>'; }).join("")
      +'</div>':'')
      +'<div class="gchips" role="group" aria-label="Girone">'+gs.map(function(g){ return '<button type="button" data-pg="'+g.id+'" aria-pressed="'+(g.id===openTeamPicker.g)+'">'+esc(g.name)+' <span>'+esc(g.area)+'</span></button>'; }).join("")
      +'</div></div><div class="tpick">'+gir(openTeamPicker.g).teams.slice().sort(function(a,b){ return tname(a[0]).localeCompare(tname(b[0]),"it"); }).map(function(t){ return tpBtn(t[0]); }).join("")
      +'</div>';
}
function drawPicker(){
  var first=openTeamPicker.first, box=$("tpList");
  if(box){ box.innerHTML=pickerList(); return; }
  $("dlgBody").innerHTML='<div class="row between"><h2 id="tpTitle" tabindex="-1" style="outline:none">'+(first?'Qual è la tua squadra?':'Squadre')+'</h2>'+(first?'':'<button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button>')
      +'</div><p class="small muted" style="margin:0 0 10px">'+(first?'Tocca la stellina della tua squadra.':'Tocca una squadra per aprirla, la stellina per metterla tra le preferite.')
      +'</p><input id="tpSearch" type="search" placeholder="Cerca squadra" autocomplete="off" aria-label="Cerca squadra"><div id="tpList">'+pickerList()+'</div>';
}
function openFollow(){
  var cur=MYT||me(); if(FOL.indexOf(cur)<0 && IDX[cur]){ FOL.unshift(cur); saveFol(); }
  $("dlgBody").innerHTML='<div class="row between"><h2 id="tpTitle" tabindex="-1" style="outline:none">Le tue squadre</h2><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div><p class="small muted" style="margin:0">Tocca una squadra per vederla in Home. La stellina la toglie dalle preferite.</p><div class="list fol" id="folList">'+FOL.map(function(id){ var g=gir(IDX[id].g);
    return '<div class="fol-row'+(id===cur?' on':'')+'"><button type="button" class="fol-main" data-myteam="'+id+'">'+crest(id,40)+'<span><b>'+esc(tname(id))+'</b><span class="meta">'
        +esc(g.cat+' · '+g.name)+'</span></span>'+(id===cur?icon("check"):'')+'</button>'+starBtn(id,"tp-star fol-star")+'</div>'; }).join("")+'</div><button class="btn" type="button" data-act="addFollow">'+icon("plus")+'Cerca squadre</button>';
  showDlg(); try { $("tpTitle").focus({preventScroll:true}); } catch(e){}
}
function openGironi(){
  var cats=CATS.filter(function(c){ return GIRONI.some(function(g){return g.cat===c;}); });
  $("dlgBody").innerHTML='<div class="row between"><h2>Gironi</h2><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>'+cats.map(function(c){ return '<div class="gcat"><span class="eyebrow muted">'+c+' Categoria</span><div class="list">'+GIRONI.filter(function(g){return g.cat===c;}).map(function(g){ return '<button type="button" class="grow-btn'+(g.id===G?' on':'')+'" data-gir="'+g.id+'"><span><b>'+esc(g.name)+'</b><span class="meta">'+esc(g.area)+(g.id===MYG?' · il tuo girone':'')
      +'</span></span>'+(g.id===G?icon("check"):'')+'</button>'; }).join("")
      +'</div></div>'; }).join("");
  showDlg();
}

function played(m){ return m.hg!=null && m.ag!=null && m.hg!=="" && m.ag!==""; }
function involves(m,id){ return m.homeId===id || m.awayId===id; }
function fmtDate(d,t){ if(!d) return t||"";
  var p=d.split("-");
  if(p.length!==3) return d;
  var dt=new Date(+p[0],+p[1]-1,+p[2]);
  var gg=["Dom","Lun","Mar","Mer","Gio","Ven","Sab"][dt.getDay()];
  var mm=["gen","feb","mar","apr","mag","giu","lug","ago","set","ott","nov","dic"][+p[1]-1];
  return gg+" "+(+p[2])+" "+mm+(t? " · "+t : ""); }
function sortMatches(a,b){ var ra=a.round||999, rb=b.round||999; if(ra!==rb) return ra-rb; return String(a.date||"9").localeCompare(String(b.date||"9")); }
function resultFor(m,id){ if(!played(m)) return null; var g1=+(m.homeId===id? m.hg:m.ag), g2=+(m.homeId===id? m.ag:m.hg); return g1>g2?"V":g1<g2?"P":"N"; }
var BK_KEYS=["baggese-follow","baggese-myteam","baggese-mygirone","baggese-theme","baggese-arrows","baggese-goal","baggese-acc","baggese-rk","baggese-look"];
function bkCode(){ var o={}; BK_KEYS.forEach(function(k){ try { var v=localStorage.getItem(k); if(v!=null) o[k.slice(8)]=v; } catch(e){} });
  if(!o.follow&&FOL.length) o.follow=JSON.stringify(FOL); if(!o.myteam&&MYT) o.myteam=MYT; if(!o.mygirone&&MYG) o.mygirone=MYG;
  return "BAGGESE-"+btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/,""); }
function bkApply(code){ var m=String(code||"").replace(/\s+/g,"").match(/BAGGESE-([A-Za-z0-9+\/]+)/); if(!m) return false; var o;
  try { var b=m[1]; while(b.length%4) b+="="; o=JSON.parse(decodeURIComponent(escape(atob(b)))); } catch(e){ return false; }
  if(!o||typeof o!=="object") return false; var n=0;
  BK_KEYS.forEach(function(k){ var v=o[k.slice(8)]; if(typeof v==="string"){ try { localStorage.setItem(k,v); n++; } catch(e){} } });
  return n>0; }
function openBackup(restore){
  var code=bkCode();
  $("dlgBody").innerHTML='<div class="row between"><h2>'+(restore?'Ripristina impostazioni':'Copia delle impostazioni')+'</h2><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>'+
    (restore?'<p class="small muted" style="margin:0 0 10px">Incolla qui il codice che avevi salvato (inizia con BAGGESE-).</p><textarea id="bkIn" class="bk-code" rows="4" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="BAGGESE-…"></textarea><div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" type="button" data-act="bkApply">Ripristina</button></div>'
    :'<p class="small muted" style="margin:0 0 10px">Ecco il tuo codice. Salvalo in Note o mandalo a te stesso: ti servirà per ripristinare tutto.</p><textarea id="bkOut" class="bk-code" rows="4" readonly>'
        +esc(code)+'</textarea><div class="row" style="justify-content:flex-end;gap:8px;margin-top:12px">'+(navigator.share?'<button class="btn" type="button" data-act="bkShare">Condividi</button>':'')
        +'<button class="btn primary" type="button" data-act="bkCopy2">Copia</button></div>');
  showDlg();
}
function bkCopyText(){ var code=bkCode(), done=function(){ toast("Codice copiato"); };
  if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(code).then(done,function(){ var t=$("bkOut"); if(t){ t.select(); try{ document.execCommand("copy"); done(); }catch(e){} } });
  else { var t=$("bkOut"); if(t){ t.select(); try{ document.execCommand("copy"); done(); }catch(e){} } } }
function toast(msg){ var t=$("toast"); t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(function(){t.hidden=true;},2400); }

