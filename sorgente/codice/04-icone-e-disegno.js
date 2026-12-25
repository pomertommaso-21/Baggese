/* ---------- icons ---------- */
var IC={
 home:'<path d="M3 10.5 12 3l9 7.5V21h-6v-6H9v6H3z"/>',
 card:'<rect x="9.5" y="3" width="10" height="14" rx="2"/><path d="M6.5 7.2 5.8 7.4a2 2 0 0 0-1.4 2.5l2.6 9.4a2 2 0 0 0 2.5 1.4l3.6-1"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 table:'<path d="M8 6h13M8 12h13M8 18h13M3 6h1M3 12h1M3 18h1"/>',
 team:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14.8c1.8.7 3 2.4 3.5 5.2"/>',
 edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>', x:'<path d="M6 6l12 12M18 6 6 18"/>',
 ball:'<circle cx="12" cy="12" r="9"/><path d="M12 7.5l3.6 2.6-1.4 4.2H9.8L8.4 10.1z"/>',
 left:'<path d="M15 5l-7 7 7 7"/>', swap:'<path d="M7 4v13M3.5 13.5L7 17l3.5-3.5M17 20V7M13.5 10.5L17 7l3.5 3.5"/>', check:'<path d="M5 12.5l4.5 4.5L19 7"/>', chev:'<path d="M7 10l5 5 5-5"/>', clock:'<circle cx="12" cy="12" r="8.2"/><path d="M12 7.6V12l3 2"/>', updn:'<path d="M12 4.5l4 5H8z" stroke-linejoin="round"/><path d="M12 19.5l-4-5h8z" stroke-linejoin="round"/>', star:'<path d="M12 3.8l2.5 5.1 5.6.8-4.05 3.95.96 5.6L12 16.6l-5 2.65.96-5.6L3.9 9.7l5.6-.8z" stroke-linejoin="round"/>', calplus:'<rect x="3.5" y="5" width="17" height="15.5" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>', filter:'<path d="M4 5h16l-6 7.5V19l-4-2v-4.5z"/>', right:'<path d="M9 5l7 7-7 7"/>', sim:'<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01" stroke-width="2.6" stroke-linecap="round"/>',
 chart:'<path d="M3.5 19.5h17"/><path d="M5 15.5l4.5-5 3.5 3 6-7"/><path d="M15.5 6.5H19V10"/>', flash:'<path d="M13.5 3 5.5 13.5h6L10.5 21l8-10.5h-6z" stroke-linejoin="round"/>', trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5v1.2A3.3 3.3 0 0 0 8.3 10.5M16 6h3v1.2a3.3 3.3 0 0 1-3.3 3.3M12 13v4M8.5 20h7M10 17h4"/>', share:'<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M7 11H5.5v9h13v-9H17"/>',
 alert:'<path d="M12 3.5 2.5 20h19z"/><path d="M12 10v4.5M12 17.5v.01"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
 paste:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>'
};
function icon(k){ return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">'+IC[k]+'</svg>'; }

/* ---------- render ---------- */
var clsSort = "pts", MVR = null, partView = (document.documentElement.classList.contains("dk")?"mine":"round"), calSide = "all", selRound = null, calJump = false, autoUntil = 0;

/* stemmi: stessa cornice tonda per tutti; logo caricato o scudetto generato con i colori sociali */
var KITS={t_baggese:["#C8202A","#FFFFFF","stripes"],t_ardor:["#1A1A1A","#F08A24","sleeves"],t_artemide:["#F2D21B","#111111","sleeves"],t_bonola:["#178F4A","#F2D43A","sleeves"],t_cesano:["#2A1FA8","#F2E21B","sleeves"],t_concept:["#4B5563","#FFFFFF","sleeves"],t_corsico:["#5A1430","#FFFFFF","sleeves"],t_novella:["#C81E2B","#1A1A1A","sleeves"],t_trezzano:["#A77BC0","#FFFFFF","sleeves"],t_seguro:["#5AA9D6","#FFFFFF","sleeves"],t_triestina:["#D52B32","#FFFFFF","sleeves"],t_velasca:["#D9161B","#FFFFFF","sleeves"],t_vercellese:["#D9262B","#23439A","halves"],t_vige:["#1F2A5C","#D62B35","sleeves"],t_villapizzone:["#F7D90A","#5E1C78","sleeves"],t_viscontini:["#0E4A78","#F2D43A","sleeves"],"pb_schiaffino":["#E02020","#FFFFFF","sleeves"],"pb_briantea":["#111111","#C8A26A","sleeves"],"pb_cassina":["#1F2366","#F2D21B","sleeves"],"pb_cantu":["#F5DC0A","#0B3D63","sleeves"],"pb_zeta":["#111111","#D9201E","sleeves"],"pb_giussano":["#FFFFFF","#E01E1E","halves"],"pb_itala":["#FFFFFF","#111111","sleeves"],"pb_dominante":["#111111","#2E7DC0","stripes"],"pb_leoteam":["#FFFFFF","#E01E1E","sleeves"],"pb_lomazzo":["#FFFFFF","#2060C0","sleeves"],"pb_luisago":["#F5D90A","#111111","sleeves"],"pb_montesolaro":["#9CC3EF","#1F5F9F","sleeves"],"pb_cadorago":["#1C1F45","#F5D90A","sleeves"],"pb_lissone":["#0B2463","#FFFFFF","sleeves"],"pb_triuggese":["#E01E1E","#FFFFFF","sleeves"],"pb_cermenate":["#FFFFFF","#111111","sleeves"],"pa_ausonia1931":["#111111", "#1E7A3E", "stripes"],"pa_buccinasco":["#D2232A", "#1F3F8F", "sleeves"],"pa_centroschuster":["#1E8F4E", "#111111", "quarters"],"pa_frogmilano":["#F2D21B", "#1E7A3E", "sleeves"],"pa_garibaldina193":["#D2232A", "#1E8F4E", "halves"],"pa_iris1914":["#FFFFFF", "#111111", "halves"],"pa_leonexiiisport":["#FFFFFF", "#C8A23C", "sleeves"],"pa_nevadacalcio":["#FFFFFF", "#111111", "sleeves"],"pa_orpas":["#2E9E3E", "#F2D21B", "sleeves"],"pa_partizanbonola":["#111111", "#FFFFFF", "sleeves"],"pa_polisportivadi":["#F26A1B", "#FFFFFF", "sleeves"],"pa_propeschierabo":["#7A1F2B", "#3A8FD0", "sleeves"],"pa_quintoromano":["#1E8F4E", "#FFFFFF", "sleeves"],"pa_sangiulianocvs":["#1F3F8F", "#D2232A", "sleeves"],"pa_settimomilanes":["#D2232A", "#FFFFFF", "stripes"],"pa_villa":["#FFFFFF", "#111111", "sleeves"],"pg_albuzzano":["#7A1F2B", "#FFFFFF", "sleeves"],"pg_asvarzi":["#FFFFFF", "#7A1F2B", "stripes"],"pg_casorateprimo":["#2A6FD0", "#F2D21B", "sleeves"],"pg_cassolese":["#5AA9D6", "#FFFFFF", "stripes"],"pg_castelnovetto":["#7EC8E3", "#0F1E3D", "sleeves"],"pg_gropellosangio":["#FFFFFF", "#6A3FA0", "halves"],"pg_nizzacalcio":["#E01E1E", "#F2D21B", "sleeves"],"pg_oratoriostrade":["#F2D21B", "#111111", "stripes"],"pg_psabressana191":["#1E8F4E", "#FFFFFF", "stripes"],"pg_realcertosa":["#7A1F2B", "#FFFFFF", "sleeves"],"pg_realtrezzano":["#111111", "#F2D21B", "sleeves"],"pg_rondine1924":["#D2232A", "#FFFFFF", "sleeves"],"pg_rozzanocalcio":["#2E9E3E", "#F2D21B", "sleeves"],"pg_valversa":["#1E7A3E", "#FFFFFF", "sleeves"],"pg_virtusbinasco":["#1F3F8F", "#D2232A", "halves"],"pg_zibidosangiaco":["#D2232A", "#F2D21B", "stripes"],"tc_alzaiamilano":["#6A3FA0", "#FFFFFF", "sleeves"],"tc_cavallinobianc":["#FFFFFF", "#C8202A", "sleeves"],"tc_corvettofc":["#7A1F2B", "#111111", "sleeves"],"tc_enotria1908":["#C8202A", "#1F3F8F", "stripes"],"tc_futuracalciope":["#1F3F8F", "#D2232A", "stripes"],"tc_labomba":["#E8308A", "#FFFFFF", "sleeves"],"tc_liscatecalcio":["#D2232A", "#FFFFFF", "sleeves"],"tc_nuovabolgiano":["#FFFFFF", "#2A4FB0", "sleeves"],"tc_pioltellese196":["#1F3F8F", "#F2D21B", "stripes"],"tc_polisportivaom":["#1A2F6B", "#FFFFFF", "sleeves"],"tc_realcrescenzag":["#FFFFFF", "#C8202A", "sleeves"],"tc_unionmulazzano":["#F2D21B", "#D2232A", "sleeves"],"tc_unionotg":["#1A2F6B", "#E0B020", "sleeves"],"tc_vllaznialelite":["#C8202A", "#1F3F8F", "stripes"],"tc_yousport":["#E8492A", "#1F4E5A", "sleeves"],"sp_agape":["#8A6AA8", "#111111", "sleeves"],"sp_cassinanuova":["#8E1F2E", "#FFFFFF", "sleeves"],"sp_circologiovani":["#FFFFFF", "#1E9A4A", "sleeves"],"sp_cittadicinisel":["#7FB8E6", "#FFFFFF", "stripes"],"sp_cologno":["#1E6B3A", "#F2C21B", "sleeves"],"sp_cusunimib":["#111111", "#FFFFFF", "sleeves"],"sp_fcatleticobico":["#D2232A", "#111111", "stripes"],"sp_jcusano1913":["#FFFFFF", "#111111", "sleeves"],"sp_niguardacalcio":["#D2232A", "#1F3F8F", "stripes"],"sp_pero":["#FFFFFF", "#1F5F8F", "halves"],"sp_pioxisperanza":["#2E9A3A", "#F2D21B", "sleeves"],"sp_pronovate":["#FFFFFF", "#D2232A", "sleeves"],"sp_rondinella":["#1F4FA0", "#F2A01B", "sleeves"],"sp_sangiorgio1980":["#FFFFFF", "#C8202A", "sleeves"],"sp_solese":["#F2D21B", "#1E7A3A", "stripes"],"sp_vigorfc":["#1F4FA0", "#FFFFFF", "sleeves"]};
var SHORT={t_baggese:"BAG",t_ardor:"ARD",t_artemide:"ART",t_bonola:"BON",t_cesano:"CES",t_concept:"CON",t_corsico:"COR",t_novella:"NOV",t_trezzano:"TRE",t_seguro:"SEG",t_triestina:"TRI",t_velasca:"VEL",t_vercellese:"VER",t_vige:"VIG",t_villapizzone:"VIL",t_viscontini:"VIS","pb_schiaffino":"SCH","pb_briantea":"BRI","pb_cassina":"CAS","pb_cantu":"CAN","pb_zeta":"ZET","pb_giussano":"GIU","pb_itala":"ITA","pb_dominante":"DOM","pb_leoteam":"LEO","pb_lomazzo":"LOM","pb_luisago":"LUI","pb_montesolaro":"MON","pb_cadorago":"CAD","pb_lissone":"LIS","pb_triuggese":"TRI","pb_cermenate":"CER","pa_ausonia1931":"AUS","pa_buccinasco":"BUC","pa_centroschuster":"SCH","pa_frogmilano":"FRO","pa_garibaldina193":"GAR","pa_iris1914":"IRI","pa_leonexiiisport":"LEO","pa_nevadacalcio":"NEV","pa_orpas":"ORP","pa_partizanbonola":"PAR","pa_polisportivadi":"NOV","pa_propeschierabo":"PES","pa_quintoromano":"QUI","pa_sangiulianocvs":"SAN","pa_settimomilanes":"SET","pa_villa":"VIL","pg_albuzzano":"ALB","pg_asvarzi":"VAR","pg_casorateprimo":"CAS","pg_cassolese":"CSS","pg_castelnovetto":"CTN","pg_gropellosangio":"GRO","pg_nizzacalcio":"NIZ","pg_oratoriostrade":"STR","pg_psabressana191":"BRE","pg_realcertosa":"CER","pg_realtrezzano":"RTR","pg_rondine1924":"RON","pg_rozzanocalcio":"ROZ","pg_valversa":"VVE","pg_virtusbinasco":"BIN","pg_zibidosangiaco":"ZIB","tc_alzaiamilano":"AZM","tc_cavallinobianc":"CAV","tc_corvettofc":"CRV","tc_enotria1908":"ENO","tc_futuracalciope":"FUT","tc_labomba":"LAB","tc_liscatecalcio":"LIS","tc_nuovabolgiano":"BOL","tc_pioltellese196":"PIO","tc_polisportivaom":"OMR","tc_realcrescenzag":"CRE","tc_unionmulazzano":"MUL","tc_unionotg":"OTG","tc_vllaznialelite":"VLL","tc_yousport":"YOU","sp_agape":"AGA","sp_cassinanuova":"CAS","sp_circologiovani":"BRE","sp_cittadicinisel":"CIN","sp_cologno":"COL","sp_cusunimib":"UNI","sp_fcatleticobico":"BIC","sp_jcusano1913":"JCU","sp_niguardacalcio":"NIG","sp_pero":"PER","sp_pioxisperanza":"PIO","sp_pronovate":"NOV","sp_rondinella":"RON","sp_sangiorgio1980":"SGI","sp_solese":"SOL","sp_vigorfc":"VIG"};
var PATS=[["sleeves","Maniche colorate"],["stripes","Strisce verticali"],["hoops","Strisce orizzontali"],["halves","Metà e metà"],["sash","Banda diagonale"],["quarters","Quarti"],["solid","Tinta unita"]];
var LOGOS={}, crestN=0;
function hex(c,d){ return /^#[0-9a-f]{6}$/i.test(c||"")?c:d; }
function autoKit(id){ var pal=[["#1E4FC2","#FFFFFF"],["#C8102E","#FFFFFF"],["#0B8A4B","#FFFFFF"],["#111827","#E5E7EB"],["#E36414","#1F2A44"],["#6B2FB3","#F2C230"],["#0369A1","#F59E0B"]], h=0;
  String(id).split("").forEach(function(c){h=(h*31+c.charCodeAt(0))>>>0;});
  var p=pal[h%pal.length];
  return [p[0],p[1],PATS[h%PATS.length][0]]; }
function kit(id){ var t=team(id), k=(t&&t.kit)||{}, d=KITS[id]||autoKit(id); return {c1:hex(k.c1,d[0]), c2:hex(k.c2,d[1]), pat:(PATS.some(function(p){return p[0]===k.pat;})?k.pat:d[2])}; }
function shortName(id){ var t=team(id); if(t&&t.short) return String(t.short).slice(0,3).toUpperCase(); if(SHORT[id]) return SHORT[id]; var n=norm(t?t.name:"").replace(/ /g,""); return (n.slice(0,3)||"?").toUpperCase(); }
function crestSvg(id){
  var k=kit(id), c1=k.c1, c2=k.c2, n="cr"+(++crestN), body;
  var shield="M4 3H36V22C36 34 28.5 41 20 45.5C11.5 41 4 34 4 22Z";
  switch(k.pat){
    case "stripes": body='<rect width="40" height="48" fill="'+c1+'"/><rect x="8" width="6" height="48" fill="'+c2+'"/><rect x="20" width="6" height="48" fill="'+c2+'"/><rect x="32" width="6" height="48" fill="'+c2+'"/>'; break;
    case "hoops": body='<rect width="40" height="48" fill="'+c1+'"/><rect y="7" width="40" height="5" fill="'+c2+'"/><rect y="33" width="40" height="5" fill="'+c2+'"/><rect y="42" width="40" height="5" fill="'+c2+'"/>'; break;
    case "halves": body='<rect width="20" height="48" fill="'+c1+'"/><rect x="20" width="20" height="48" fill="'+c2+'"/>'; break;
    case "sash": body='<rect width="40" height="48" fill="'+c1+'"/><path d="M-6 8 L8 -6 L48 40 L34 54 Z" fill="'+c2+'"/>'; break;
    case "quarters": body='<rect width="40" height="48" fill="'+c1+'"/><rect x="20" width="20" height="23" fill="'+c2+'"/><rect y="23" width="20" height="25" fill="'+c2+'"/>'; break;
    default: body='<rect width="40" height="48" fill="'+c1+'"/><rect y="3" width="40" height="5" fill="'+c2+'"/>';
  }
  return '<svg viewBox="0 0 40 48" aria-hidden="true"><defs><clipPath id="'+n+'"><path d="'+shield+'"/></clipPath></defs><g clip-path="url(#'+n+')">'+body+'<rect y="17.5" width="40" height="11.5" fill="#0D1524" opacity=".92"/></g><path d="'
      +shield+'" fill="none" stroke="#0D1524" stroke-opacity=".35" stroke-width="1.2"/><text x="20" y="26.6" text-anchor="middle" font-family="Big Shoulders Display, Arial Narrow, sans-serif" font-weight="800" font-size="9.4" letter-spacing=".5" fill="#FFFFFF">'
      +esc(shortName(id))+'</text></svg>';
}
var shirtN=0;
function shirtSvg(id){
  var k=kit(id), c1=k.c1, c2=k.c2, n="sh"+(++shirtN), b;
  var P="M11 4 L6 6 L2 11 L5.5 15 L8 13.5 L8 28 L24 28 L24 13.5 L26.5 15 L30 11 L26 6 L21 4 Q16 8 11 4 Z";
  switch(k.pat){
    case "stripes": b='<rect width="32" height="32" fill="'+c1+'"/><rect x="9.6" width="2.6" height="32" fill="'+c2+'"/><rect x="14.7" width="2.6" height="32" fill="'+c2+'"/><rect x="19.8" width="2.6" height="32" fill="'+c2+'"/>'; break;
    case "hoops": b='<rect width="32" height="32" fill="'+c1+'"/><rect y="12" width="32" height="3" fill="'+c2+'"/><rect y="18" width="32" height="3" fill="'+c2+'"/><rect y="24" width="32" height="3" fill="'+c2+'"/>'; break;
    case "halves": b='<rect width="16" height="32" fill="'+c1+'"/><rect x="16" width="16" height="32" fill="'+c2+'"/>'; break;
    case "sash": b='<rect width="32" height="32" fill="'+c1+'"/><path d="M6 4 L11 4 L27 28 L22 28 Z" fill="'+c2+'"/>'; break;
    case "quarters": b='<rect width="32" height="32" fill="'+c1+'"/><rect x="16" width="16" height="16" fill="'+c2+'"/><rect y="16" width="16" height="16" fill="'+c2+'"/>'; break;
    case "sleeves": b='<rect width="32" height="32" fill="'+c1+'"/><path d="M0 0 L8 0 L8 32 L0 32 Z M24 0 L32 0 L32 32 L24 32 Z" fill="'+c2+'"/><path d="M11 4 Q16 8 21 4" fill="none" stroke="'+c2+'" stroke-width="2.4"/>'; break;
    default: b='<rect width="32" height="32" fill="'+c1+'"/><path d="M11 4 Q16 8 21 4" fill="none" stroke="'+c2+'" stroke-width="2.4"/>';
  }
  return '<svg class="shirt" viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="'+n+'"><path d="'+P+'"/></clipPath></defs><g clip-path="url(#'+n+')">'+b+'</g><path d="'+P+'" fill="none" stroke="rgba(0,0,0,.22)" stroke-width="1" stroke-linejoin="round"/></svg>';
}
/* nuovo aspetto: la testata colorata in cima alla pagina arriva a metà del primo riquadro */
function nvBand(){ if(!document.documentElement.classList.contains("nv")||innerWidth>=960) return; var v=document.querySelector("#app>.view"); if(!v) return;
  var hd=v.firstElementChild; while(hd&&(hd.classList.contains("navback")||hd.classList.contains("ric-b")||hd.classList.contains("set-b"))) hd=hd.nextElementSibling; if(!hd) return; var nx=hd.nextElementSibling; while(nx&&!nx.offsetHeight) nx=nx.nextElementSibling;
  if(nx&&nx.classList.contains("home-grid")) nx=nx.firstElementChild; if(!nx) return;
  var th=v.querySelector(":scope>.team-hero.oth"); if(th){ v.classList.add("oth"); ["--tbL","--tbdL","--tbD","--tbdD"].forEach(function(k){ v.style.setProperty(k,th.style.getPropertyValue(k)); }); }
  var vt=v.getBoundingClientRect().top, r=nx.getBoundingClientRect(); v.style.setProperty("--band",Math.round(r.top-vt+Math.min(58,r.height/2))+"px");
  /* barra di stato del telefono e barra in alto quando si scorre: stesso colore della fascia, così in cima non resta il grigio */
  var col=(getComputedStyle(th||document.documentElement).getPropertyValue(th?"--tbd":"--brand-deep")||"").trim();
  if(/^#[0-9a-f]{6}$/i.test(col)){ document.documentElement.style.setProperty("--nvbar",col);
    var ms=document.querySelectorAll('meta[name="theme-color"]'); for(var i=0;i<ms.length;i++){ if(ms[i].dataset.undim) ms[i].dataset.undim=col; else ms[i].setAttribute("content",col); } } }
addEventListener("resize",function(){ nvBand(); }); try { document.fonts.ready.then(function(){ nvBand(); }); } catch(e){}
/* stemma che non arriva (rete lenta all'apertura, copia rovinata sul telefono): si riprova una volta
   direttamente dalla rete, saltando la copia salvata; solo se fallisce ancora si disegna lo scudetto */
window.crestErr=function(im){ var s=im.getAttribute("src")||"";
  if(!im.dataset.rt && s && !/^data:/.test(s)){ im.dataset.rt="1"; setTimeout(function(){ im.src=s+(s.indexOf("?")<0?"?":"&")+"v="+Date.now(); },600); return; }
  im.style.display="none"; if(im.nextSibling) im.nextSibling.style.display="contents"; };
/* stemmi subito pronti: ogni stemma si carica una volta sola e resta in memoria, dentro una regola di stile.
   Le pagine nuove usano quella regola, così lo stemma c'è già al primo fotogramma invece di ripassare ogni volta dal caricamento.
   Finché uno stemma non è pronto (o se manca) vale il modo di sempre, con l'immagine */
var CRP={}, CRV="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==", crFoglio=null, crTieni=null;
function crPronto(id,src){ var o=CRP[id]; if(o&&o.src===src) return; if(!/^[\w-]+$/.test(id)||typeof fetch!=="function") return; o=CRP[id]={src:src,ok:false};
  var metti=function(dati){ var im=new Image(); im.onload=function(){ if(CRP[id]!==o||im.naturalWidth<8) return;
      if(!crFoglio){ var s=document.createElement("style"); document.head.appendChild(s); crFoglio=s.sheet; crTieni=document.createElement("div"); crTieni.className="ci-tieni"; crTieni.setAttribute("aria-hidden","true"); document.body.appendChild(crTieni); }
      crFoglio.insertRule(".ci-"+id+'{background-image:url("'+dati+'")}',crFoglio.cssRules.length);
      if(!crTieni.querySelector(".ci-"+id)){ var t=document.createElement("i"); t.className="ci ci-"+id; crTieni.appendChild(t); }   /* sempre in pagina, fuori vista: il telefono lo tiene decodificato */
      setTimeout(function(){ o.ok=true; },80); }; im.src=dati; };
  if(/^data:/.test(src)){ metti(src); return; }
  /* prima la copia già salvata sul telefono, senza rete */
  (window.caches?caches.match(src,{ignoreSearch:true}).catch(function(){}):Promise.resolve()).then(function(r){ return r||fetch(src,{cache:"force-cache"}); }).then(function(r){ if(!r.ok) throw 0; return r.blob(); }).then(function(b){ var f=new FileReader(); f.onload=function(){ metti(String(f.result).replace(/^data:[^;,]*/,"data:image/"+(/\.svg/.test(src)?"svg+xml":"png"))); }; f.readAsDataURL(b); }).catch(function(){ if(CRP[id]===o) delete CRP[id]; }); }
/* prepara tutti gli stemmi del girone appena si apre */
function crGirone(){ S.teams.forEach(function(t){ var src=shrCrestSrc(t.id); if(src&&(!/^https?:/.test(src)||src.indexOf(location.origin)===0)) crPronto(t.id,src); }); }
function crest(id,size,extra){ var src=LOGOS[id], rem=!src&&IDX[id]&&IDX[id].logo;
  if(rem) src=IDX[id].logo;
  if(!src&&LOCALCREST&&IDX[id]){ src=id+".png";
  rem=true; }
  if(src&&CRP[id]&&CRP[id].ok&&CRP[id].src===src) return '<span class="crest'+(extra?' '+extra:'')+'" style="--s:'+(size||32)+'px"><img class="ci ci-'+id+'" src="'+CRV+'" alt=""></span>';
  return '<span class="crest'+(extra?' '+extra:'')+'" style="--s:'+(size||32)+'px">'+(src?'<img src="'+esc(src)+'" alt="" decoding="sync"'+(rem?' referrerpolicy="no-referrer" onerror="crestErr(this)"':'')+'>'+(rem?'<span style="display:none">'+crestSvg(id)+'</span>':''):crestSvg(id))+'</span>'; }

/* helpers */
var TABS=[["home","Home","home"],["partite","Partite","cal"],["classifica","Classifica","table"],["rosa","Squadre","team"],["gestione","Gestione","gear"]];
function byName(a,b){ return a.name.localeCompare(b.name); }
function pTeam(p){ return p.teamId||me(); }
function curRosaTeam(){ return (rosaTeam && team(rosaTeam)) ? rosaTeam : me(); }
function tableRow(id){ var r=null; currentTable().rows.forEach(function(x){ if(x.id===id) r=x; }); return r; }
function formOf(id,n){ return S.matches.filter(function(m){return involves(m,id)&&played(m);}).sort(sortMatches).slice(-(n||5)); }
function daysTo(d){ if(!d) return null; var p=d.split("-"); if(p.length!==3) return null; var t=new Date(+p[0],+p[1]-1,+p[2]), n=new Date(); n.setHours(0,0,0,0); return Math.round((t-n)/864e5); }
function whenLabel(d){ var x=daysTo(d); if(x===null||x<0) return ""; if(x===0) return "Oggi"; if(x===1) return "Domani"; if(x<8) return "Tra "+x+" giorni"; return ""; }
function nextRound(){ var r=null; S.matches.forEach(function(m){ if(!played(m)&&m.round&&(r===null||+m.round<r)) r=+m.round; }); if(r===null) S.matches.forEach(function(m){ if(m.round&&(r===null||+m.round>r)) r=+m.round; }); return r||1; }
function rounds(){ var o={}; S.matches.forEach(function(m){ if(m.round) o[+m.round]=1; }); return Object.keys(o).map(Number).sort(function(a,b){return a-b;}); }
function resLabel(r){ return {V:"Vittoria",N:"Pareggio",P:"Sconfitta"}[r]; }
function syncChip(){ if(!S.updatedAt) return ""; var d=new Date(S.updatedAt); return '<span class="chip"><i></i>Aggiornato il '+d.toLocaleDateString("it-IT",{day:"numeric",month:"short"}).replace(".","")+(mode==="local"&&!mvOn()?" · salvati su questo dispositivo":"")+'</span>'; }
function girSel(){ return '<span class="gline"><button type="button" class="gsel" data-act="pickGirone" aria-label="Cambia girone">'+esc(girLabel(G))+icon("chev")+'</button>'+(G!==MYG?'<button type="button" class="linkbtn gback" data-gir="'+MYG+'">Il tuo girone</button>':'')+'</span>'; }
function header(title,sub,right){ if(sub===1) return '<div class="row between" style="align-items:flex-end;flex-wrap:wrap"><div class="col" style="gap:4px">'+girSel()+'<h1>'+esc(title)+'</h1></div>'+(right||'')+'</div>';
  return '<div class="row between" style="align-items:flex-end;flex-wrap:wrap"><div class="col" style="gap:6px">'+(sub?'<span class="eyebrow muted">'+esc(sub)+'</span>':'')+'<h1>'+esc(title)+'</h1></div>'+(right||'')+'</div>'; }

/* "Indietro": quando si apre una squadra (o la proiezione) da un'altra pagina, si ricorda da dove si veniva */
var NAVBACK=null, TABLAB={home:"Home",partite:"Giornate",classifica:"Classifica",rosa:"Squadre",gestione:"Impostazioni"};
function navPush(to){ NAVBACK={to:to,tab:tab,y:window.scrollY||0,clsView:clsView,clsSort:clsSort,clsScope:clsScope,partView:partView,selRound:selRound,rosaTeam:rosaTeam,rosaTab:rosaTab}; }
function navLabel(){ if(!NAVBACK) return ''; return NAVBACK.tab==="rosa"?tname(NAVBACK.rosaTeam||curRosaTeam()):TABLAB[NAVBACK.tab]; }
function navBack(){ var nb=NAVBACK; if(!nb) return; NAVBACK=null; haptic();
  document.documentElement.dataset.vt="back"; clearTimeout(smooth.vt); smooth.vt=setTimeout(function(){ delete document.documentElement.dataset.vt; },700);
  smooth(function(){ tab=nb.tab; clsView=nb.clsView; clsSort=nb.clsSort; clsScope=nb.clsScope; partView=nb.partView; selRound=nb.selRound; rosaTeam=nb.rosaTeam; rosaTab=nb.rosaTab; render(); window.scrollTo(0,nb.y); }); }
/* Partite: arrivando sul calendario la pagina salta alla prossima partita; la barra Baggese / Per giornata resta visibile
   (attaccata sotto quella in alto) finché non si scorre in giù, poi si comporta come sempre */
function segShow(){ var sf=$("segfloat"), seg=document.querySelector('#app .seg[aria-label="Vista partite"]'); if(!sf||!seg) return; var tb=$("topbar"), lim=tb?tb.offsetHeight:50;
  if(seg.getBoundingClientRect().bottom>=lim) return; var sdf=seg.nextElementSibling;
  if(!document.body.classList.contains("segup")){ Object.keys(SEGPOS).forEach(function(k){ if(/\(in alto\)/.test(k)) delete SEGPOS[k]; }); }   /* la pillola della barra in alto parte già al suo posto */
  sf.innerHTML=seg.outerHTML.replace(/ aria-label="Vista partite"/,' aria-label="Vista partite (in alto)"')+(sdf&&sdf.classList.contains("sdf")?sdf.outerHTML.replace(/ aria-label="Casa o trasferta"/,' aria-label="Casa o trasferta (in alto)"'):"");
  document.body.classList.add("segup"); }
/* animazione del cambio di sezione (uguale in tutta l'app): si muovono i blocchi veri (anche dentro i contenitori "invisibili"
   con display:contents, che da soli non si spostano), e solo quelli a schermo; il vecchio esce, il nuovo entra di lato */
var SW_IN=420, SW_OUT=170, SW_EASE="cubic-bezier(.22,.8,.24,1)";
function swBoxes(nodes){ var out=[], H=innerHeight;
  (function walk(list){ Array.prototype.forEach.call(list,function(n){ if(n.nodeType!==1) return; var d=getComputedStyle(n).display; if(d==="contents"){ walk(n.children); return; } if(d==="none") return;
    var r=n.getBoundingClientRect(); if(r.bottom>-80&&r.top<H+80) out.push(n); }); })(nodes);
  return out; }
function swReduce(){ return window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches; }
function swOut(nodes,dir,cb){ var bx=swBoxes(nodes); if(swReduce()||!bx.length||!bx[0].animate){ cb(); return; }
  bx.forEach(function(n){ n.animate([{transform:"none",opacity:1},{transform:"translate3d("+(dir>0?-26:26)+"px,0,0)",opacity:.12}],{duration:SW_OUT,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"}); });
  setTimeout(cb,SW_OUT); }
/* Classifica: le tre viste scorrono come pagine, senza dissolvenza: quella vecchia esce tutta di lato, la nuova entra dall'altro */
var CS_OUT=170, CS_IN=360;
function csOut(nodes,dir,cb,from){ var bx=swBoxes(nodes); if(swReduce()||!bx.length||!bx[0].animate){ cb(); return; } var W=innerWidth;
  bx.forEach(function(n){ n.animate([{transform:"translate3d("+(from||0)+"px,0,0)"},{transform:"translate3d("+(dir>0?-W:W)+"px,0,0)"}],{duration:CS_OUT,easing:"cubic-bezier(.45,0,1,.6)",fill:"forwards"}); });
  setTimeout(cb,CS_OUT); }
function csIn(nodes,dir){ if(swReduce()) return; var W=innerWidth; swBoxes(nodes).forEach(function(n){ if(n.animate) n.animate([{transform:"translate3d("+(dir>0?W:-W)+"px,0,0)"},{transform:"none"}],{duration:CS_IN,easing:"cubic-bezier(.15,.75,.25,1)"}); }); }
function swIn(nodes,dir){ if(swReduce()) return; swBoxes(nodes).forEach(function(n){ if(n.animate) n.animate([{transform:"translate3d("+(dir>0?40:-40)+"px,0,0)",opacity:.12},{opacity:1,offset:.5},{transform:"none",opacity:1}],{duration:SW_IN,easing:SW_EASE}); }); }
function swPill(sg,on,done){ var ind=sg.querySelector(".seg-ind"); if(!ind||!on) return; var g=[on.offsetLeft,on.offsetTop,on.offsetWidth,on.offsetHeight];
  if(!done){ ind.style.transition="transform "+(SW_OUT+SW_IN-120)+"ms "+SW_EASE+",width "+(SW_OUT+SW_IN-120)+"ms "+SW_EASE; ind.style.transform="translate("+g[0]+"px,"+g[1]+"px)"; ind.style.width=g[2]+"px"; }
  ind.dataset.p=g.join(","); SEGPOS[(sg.getAttribute("aria-label")||"seg")+"|"+sg.querySelectorAll("button").length]=g; }
/* calendario della Baggese: salto alla prossima partita, con la barra Baggese / Per giornata visibile sopra */
function calJumpNow(){ var el=document.getElementById("calNext"); if(!(el && tab==="partite" && partView==="mine")) return;
  autoUntil=Date.now()+600; window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top+(window.scrollY||0)-76)); segShow();
  if(document.body.classList.contains("segup")){ var tb2=$("topbar"), sf2=$("segfloat"); window.scrollTo(0, Math.max(0, el.getBoundingClientRect().top+(window.scrollY||0)-((tb2?tb2.offsetHeight:50)+(sf2?sf2.offsetHeight:0)+10))); } }
/* Partite: Baggese <-> Per giornata come le altre sezioni: la pagina resta ferma, la pillola scorre, il contenuto nuovo entra
   scivolando dal lato giusto (niente dissolvenza) */
function partSwitch(pv,dir,pillDone){
  var v=document.querySelector("#app .view"), sg=v&&v.querySelector('.seg[aria-label="Vista partite"]'); if(!sg||pv===partView||partSwitch.busy) return;
  var old=[], head=[], seen=false; Array.prototype.forEach.call(v.children,function(c){ if(seen) old.push(c); else if(!(c===sg||c.contains(sg))) head.push(c); if(c===sg||c.contains(sg)) seen=true; });
  var press=function(seg){ var on=null; seg.querySelectorAll("button[data-pv]").forEach(function(b){ var y=b.getAttribute("data-pv")===pv; b.setAttribute("aria-pressed",String(y)); if(y) on=b; }); return on; };
  var on=press(sg); swPill(sg,on,pillDone); partSwitch.busy=true;
  /* se c'è la barra attaccata in alto, la pillola scorre anche lì (è quella che si sta guardando) */
  var sf=$("segfloat"), up=document.body.classList.contains("segup"), sfSeg=up&&sf?sf.querySelector(".seg"):null;
  if(sfSeg){ swPill(sfSeg,press(sfSeg),false); var sfx=sf.querySelector(".sdf"); if(sfx&&sfx.animate&&!swReduce()) sfx.animate([{opacity:1},{opacity:0}],{duration:SW_OUT,fill:"forwards"}); }
  var jumpTop=pv==="round"&&(window.scrollY||0)>4;
  var swap=function(){ partView=pv; var tmp=document.createElement("div"); tmp.innerHTML=vPartite();
    var nsg=tmp.querySelector('.seg[aria-label="Vista partite"]'), fresh=[], s2=false; if(!nsg){ partSwitch.busy=false; render(); return; }
    Array.prototype.slice.call(tmp.children).forEach(function(c){ if(s2) fresh.push(c); if(c===nsg||c.contains(nsg)) s2=true; });
    /* passaggio di mano: la barra attaccata in alto sparisce senza animazione e quella della pagina parte esattamente da lì */
    var fromTop=sfSeg?sfSeg.getBoundingClientRect().top:null;
    old.forEach(function(n){ n.remove(); }); var frag=document.createDocumentFragment(); fresh.forEach(function(n){ frag.appendChild(n); }); v.insertBefore(frag,sg.nextSibling);
    if(pv==="mine") sideApply();
    else { document.body.classList.add("notr"); document.body.classList.remove("segup"); window.scrollTo(0,0); requestAnimationFrame(function(){ requestAnimationFrame(function(){ document.body.classList.remove("notr"); }); });
      if($("rcVp")){ rkAuto(); rcVicine(); } var rc=document.querySelector('#roundChips .rchip[aria-pressed="true"]'), strip=$("roundChips"); if(rc&&strip) strip.scrollLeft=rc.offsetLeft-strip.clientWidth/2+rc.clientWidth/2; }
    fitNames(); segInd(v); swIn(fresh,dir);
    if(jumpTop&&!swReduce()){ var d=fromTop!=null?fromTop-sg.getBoundingClientRect().top:-30;
      if(sg.animate) sg.animate([{transform:"translateY("+d.toFixed(1)+"px)"},{transform:"none"}],{duration:SW_IN,easing:SW_EASE});
      head.forEach(function(n){ if(n.animate) n.animate([{opacity:0,transform:"translateY("+(d*.5).toFixed(1)+"px)"},{opacity:1,transform:"none"}],{duration:SW_IN,easing:SW_EASE}); }); }
    /* sul calendario si scivola fino alla prossima partita e la barra si aggancia in alto quando ci arriva */
    if(pv==="mine") setTimeout(calGlide,mvSu()?MV_T+40:140);
    partSwitch.busy=false; };
  if(pillDone) swap(); else swOut(old,dir,swap);
}
function calGlide(){ var el=document.getElementById("calNext"); if(!(el&&tab==="partite"&&partView==="mine")) return;
  var sf=$("segfloat"), seg=document.querySelector('#app .seg[aria-label="Vista partite"]'), tb=$("topbar"), tbh=tb?tb.offsetHeight:50;
  /* si prepara la barra in alto (ancora nascosta) per sapere quanto è alta */
  Object.keys(SEGPOS).forEach(function(k){ if(/\(in alto\)/.test(k)) delete SEGPOS[k]; });
  if(sf&&seg){ var sdf=seg.nextElementSibling; sf.innerHTML=seg.outerHTML.replace(/ aria-label="Vista partite"/,' aria-label="Vista partite (in alto)"')+(sdf&&sdf.classList.contains("sdf")?sdf.outerHTML.replace(/ aria-label="Casa o trasferta"/,' aria-label="Casa o trasferta (in alto)"'):""); }
  var y0=window.scrollY||0, target=Math.max(0, el.getBoundingClientRect().top+y0-(tbh+(sf?sf.offsetHeight:0)+10)), dist=target-y0;
  if(swReduce()||Math.abs(dist)<4){ window.scrollTo(0,target); segShow(); return; }
  /* scorrimento nostro, morbido (accelera e rallenta), più lento se la strada è lunga */
  var D=Math.max(520,Math.min(900,420+Math.abs(dist)*.4)), t0=performance.now(), pinned=document.body.classList.contains("segup"), lim=tbh+8;
  autoUntil=Date.now()+D+500;
  (function step(){ var t=Math.min(1,(performance.now()-t0)/D), e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2; window.scrollTo(0,y0+dist*e);
    if(!pinned&&seg&&seg.getBoundingClientRect().top<=lim){ pinned=true; document.body.classList.add("notr"); document.body.classList.add("segup"); requestAnimationFrame(function(){ requestAnimationFrame(function(){ document.body.classList.remove("notr"); }); }); }
    if(t<1) requestAnimationFrame(step); else if(!pinned) segShow(); })(); }
function render(){
  if(mode==="loading"){ $("tabs").innerHTML=""; return; }
  crestN=0; shirtN=0; HIST=null; CLS_CACHE={}; setAccent(); crGirone(); clsPrepSoon();
  var spl=$("splash");
  if(spl&&!spl.dataset.going){ spl.dataset.going="1";
    var fr=(document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();
    /* telefono: si parte appena e' tutto pronto (caratteri e stemmi in vista), senza tempi morti; al computer resta il tempo di prima */
    var wait=Math.max(MV.op?160:0,(MV.op?600:1400)-(performance.now?performance.now():0)), st=MV.op?Promise.race([new Promise(function(r){ setTimeout(r,500); }),new Promise(function(r){ requestAnimationFrame(function(){ Promise.all([].map.call(document.querySelectorAll("#app .crest img"),function(x){ return x.getBoundingClientRect().top<innerHeight&&x.decode?x.decode().catch(function(){}):0; })).then(r); }); })]):0;
    Promise.all([Promise.race([fr,new Promise(function(r){ setTimeout(r,1500); })]),new Promise(function(r){ setTimeout(r,wait); }),st]).then(function(){ requestAnimationFrame(function(){ document.documentElement.classList.remove("boot");
    applyTheme(getTheme());
    if(MV.op){ MV.op=0; if(mvOpen(spl)) return; }   /* telefono: il colore scende dall'alto e lo stemma va al suo posto */
    MV.bar=1; nvBand(); spl.classList.add("out");
    setTimeout(function(){ if(spl.parentNode) spl.parentNode.removeChild(spl); },850); }); }); }
  document.body.classList.toggle("other",G!==MYG);
  if(!askedTeam && S.teams.length>1 && mode!=="loading"){ askedTeam=true; var seen=null; try { seen=localStorage.getItem("baggese-myteam"); } catch(e){ seen="x"; } if(!seen) setTimeout(function(){ openTeamPicker(true); },1500); }
  if(calJump){ calJump=false; requestAnimationFrame(function(){ requestAnimationFrame(calJumpNow); }); }
  /* NB: non "data-tab", che è il segnale dei pulsanti delle schede in basso */ document.documentElement.setAttribute("data-curtab",tab);
  var TB=document.documentElement.classList.contains("dk")?TABS:TABS.filter(function(t){ return t[0]!=="gestione"; }).map(function(t){ return t[0]==="partite"?["partite","Giornate","cal"]:t; });   /* telefono: 4 schede, Impostazioni dall'ingranaggio in Home */
  $("tabs").innerHTML=TB.map(function(t){ return '<button type="button" data-tab="'+t[0]+'"'+(tab===t[0]?' aria-current="page"':'')+'><span>'+icon(t[2])+'</span>'+t[1]+'</button>'; }).join("");
  $("brand").innerHTML=crest(me(),36)+'<b class="ellipsis" style="min-width:0">'+esc(tname(me()))+'<br><span class="tiny muted" style="font-family:var(--body);font-weight:600;text-transform:none">'+esc(S.settings.season)+'</span></b>';
  var v={home:vHome,partite:vPartite,classifica:vClassifica,rosa:vRosa,gestione:vGestione}[tab];
  if(NAVBACK&&NAVBACK.to!==tab) NAVBACK=null;
  $("app").innerHTML='<div class="view">'+(NAVBACK?'<button type="button" class="navback" data-navback="1">'+icon("left")+'<span>'+esc(navLabel())+'</span></button>':'')+v()+'</div>';
  if(tab==="partite" && partView==="mine") sideApply();
  document.body.classList.remove("navhide");
  var tt={home:[me(),tname(me())],partite:[null,document.documentElement.classList.contains("dk")?"Partite":"Giornate"],classifica:[null,"Classifica"],rosa:[curRosaTeam(),tname(curRosaTeam())],gestione:[null,"Impostazioni"]}[tab];
  $("topbar").innerHTML=(tt[0]?crest(tt[0],26):'')+'<span class="ellipsis">'+esc(tt[1])+'</span>'; document.body.classList.remove("segup");
  /* la barra che compare risalendo si attacca sotto quella in alto: la misura va presa adesso (con o senza stemma l'altezza cambierebbe) */
  document.documentElement.style.setProperty("--tbh",$("topbar").offsetHeight+"px");
  var cc=document.querySelector('#clsChips .rchip[aria-pressed="true"]'), cs=$("clsChips"); if(cc&&cs) cs.scrollLeft=cc.offsetLeft-cs.clientWidth/2+cc.clientWidth/2;
  if(typeof segInd==="function"){ segInd(document); tabInd(); } nvBand(); if(tab==="rosa") rtFillIdle();
  var rc=document.querySelector('#roundChips .rchip[aria-pressed="true"]'), strip=$("roundChips");
  if(rc&&strip) strip.scrollLeft=rc.offsetLeft-strip.clientWidth/2+rc.clientWidth/2;
  if($("rcVp")){ rkAuto(); rcVicine(); }
}

