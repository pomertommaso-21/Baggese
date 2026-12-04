/* ---------- scelta della squadra: griglia con tutti gli stemmi del girone ---------- */
function openTeamGrid(){ var cur=curRosaTeam(), my=me(), tb=currentTable(), pos={}, pts={}; tb.rows.forEach(function(r){ pos[r.id]=r.pos; pts[r.id]=r.pts; });
  var list=S.teams.slice().sort(function(a,b){ return (pos[a.id]||99)-(pos[b.id]||99) || tname(a.id).localeCompare(tname(b.id),"it"); });
  $("dlgBody").innerHTML='<div class="row between"><div class="col" style="gap:2px"><span class="eyebrow muted">'+esc(girLabel(G))+'</span><h2 style="margin:0">Scegli la squadra</h2></div><button class="btn sm" type="button" data-act="close" aria-label="Chiudi">'+icon("x")+'</button></div>'
    +'<div class="tg-grid">'+list.map(function(t){ var z=zoneOf(pos[t.id]); return '<button type="button" class="tg'+(t.id===cur?' on':'')+(t.id===my?' my':'')+'" data-rteam="'+t.id+'" aria-pressed="'+(t.id===cur)+'" aria-label="'+esc(tname(t.id))+(pos[t.id]?', '+pos[t.id]+'°':'')+'">'
      +'<span class="tg-c">'+crest(t.id,48)+(isFav(t.id)&&t.id!==my?'<span class="tg-f">'+icon("star")+'</span>':'')+'</span>'
      +'<span class="tg-n">'+esc(tname(t.id))+'</span><span class="tg-m">'+(pos[t.id]?'<span class="pp'+(z?' z-'+z:'')+'">'+pos[t.id]+'°</span>'+pts[t.id]+' pt':'')+'</span></button>'; }).join('')+'</div>'
    +'<span class="tiny muted" style="text-align:center">In ordine di classifica · <span class="tg-legend">la tua squadra in rosso</span></span>';
  showDlg(); }

/* ---------- campo di casa di ogni squadra (dai programmi gare del Comitato Regionale Lombardo, stagione 2026/27) ---------- */
var CAMPI={
 /* Seconda Categoria Milano · Girone O */
 t_baggese:["C.S. Quinto Romano, campo 1","Via Vittorio De Sica 14","Milano",1], t_ardor:["C.S. Oratoriale Mons. G. Sala","Via Repubblica 6","Bollate"],
 t_artemide:["C.S. Calvairate","Via Vismara 3","Milano",1], t_bonola:["C.S. San Romano, campo 1","Via Armando Picchi 1","Milano",1],
 t_cesano:["Comunale, campo 1","Via IV Novembre 9","Cusago"], t_concept:["C.S. Comunale La Spezia","Via Famagosta 79","Milano",1],
 t_corsico:["Comunale n. 1","Via Roma angolo Via Verdi","Assago",1], t_novella:["C.S. S. Pertini, campo 2","Via dello Sport 70","Cornaredo"],
 t_trezzano:["Comunale L. Fabbri, campo 1","Viale Europa","Trezzano sul Naviglio"], t_seguro:["C.S. Comunale","Via Sandro Pertini 13","Settimo Milanese (Seguro)",1],
 t_triestina:["Campo U.S. Triestina 1946, n. 1","Via Fleming 13","Milano",1], t_velasca:["Campo U.S. Triestina 1946, n. 1","Via Fleming 13","Milano",1],
 t_vercellese:["C.S. Vercellese, campo 1","Via Caldera 85","Milano"], t_vige:["C.S. Carassai, campo 2","Via Sant'Abbondio 4","Milano"],
 t_villapizzone:["C.S. Villapizzone","Via Perin del Vaga 11","Milano",1], t_viscontini:["C.S. P. e L. Pernigotti","Via F. Giorgi 10","Milano",1],
 /* Seconda Categoria Milano · Girone P */
 sp_agape:["C.S. San Romano, campo 1","Via Armando Picchi 1","Milano",1], sp_cassinanuova:["C.S. Comunale","Via Oglio 1/3","Bollate (Cassina Nuova)"],
 sp_circologiovani:["C.S. Comunale G","Via G. Deledda","Bresso",1], sp_cittadicinisel:["Comunale D. Crippa, campo 1","Via dei Lavoratori 27","Cinisello Balsamo"],
 sp_cologno:["Comunale Vittorio Brusa, campo 2","Via Perego 25","Cologno Monzese"], sp_cusunimib:["C.S. Bicocca Stadium","Viale Sarca 205","Milano"],
 sp_fcatleticobico:["C.S. Comunale G. Mauro","Via Ussi 18","Milano",1], sp_jcusano1913:["C.S. Comunale Seveso","Via Caveto 24","Cusano Milanino",1],
 sp_niguardacalcio:["C.S. Comunale Enrico Cucchi","Via Arezzo 13","Milano"], sp_pero:["Comunale G. Brera, campo 1","Via Giovanni XXIII 6","Pero",1],
 sp_pioxisperanza:["Comunale D. Crippa, campo 1","Via dei Lavoratori 27","Cinisello Balsamo"], sp_pronovate:["C.S. Comunale V. Torriani, campo 2","Via V. Torriani 6","Novate Milanese"],
 sp_rondinella:["Comunale D. Crippa, campo 1","Via dei Lavoratori 27","Cinisello Balsamo"], sp_sangiorgio1980:["C.S. Comunale Manin, campo A","Via Manin 110","Sesto San Giovanni"],
 sp_solese:["C.S. Comunale Cascina del Sole","Via Ospitaletto","Bollate (Cascina del Sole)"], sp_vigorfc:["C.S. Comunale Vigorello","Via San Michele del Carso 55","Paderno Dugnano"],
 /* Prima Categoria Lombardia · Girone A */
 pa_ausonia1931:["C.S. Ausonia 1931","Via Bonfadini 18 angolo Via Varsavia","Milano",1], pa_buccinasco:["C.S. Gaetano Scirea, campo 1","Via Gramsci","Buccinasco",1],
 pa_centroschuster:["Centro Schuster, campo A","Via Padre Lodovico Morell 2","Milano"], pa_frogmilano:["C.S. Comunale, campo 1","Via Teresa Noce 5","Milano"],
 pa_garibaldina193:["Campo G. Massola, n. 1","Via Don Minzoni 4","Milano"], pa_iris1914:["Comunale Franco Bettinelli","Via Faraday 15","Milano"],
 pa_leonexiiisport:["C.S. Leone XIII, campo 1","Via Rossetti 4","Milano",1], pa_nevadacalcio:["C.S. Gaetano Scirea, campo 1","Via Gramsci","Buccinasco",1],
 pa_orpas:["C.S. Bovisasca, campo 1","Via Assietta 48","Milano",1], pa_partizanbonola:["C.S. Comunale La Spezia","Via Famagosta 79","Milano",1],
 pa_polisportivadi:["C.S. Comunale, campo 1","Via Giacomo Brodolini 4","Nova Milanese"], pa_propeschierabo:["Campo Comunale di Linate","Via Pascoli","Peschiera Borromeo (Linate)"],
 pa_quintoromano:["C.S. Quinto Romano, campo 1","Via Vittorio De Sica 14","Milano",1], pa_sangiulianocvs:["C.S. Comunale n. 1","Via Toscana 1","San Giuliano Milanese (Sesto Ulteriano)"],
 pa_settimomilanes:["C.S. S. Pertini, campo 1","Via dello Sport 1","Cornaredo"], pa_villa:["C.S. Comunale G. Mauro","Via Ussi 18","Milano",1],
 /* Prima Categoria Lombardia · Girone B */
 pb_schiaffino:["Comunale C. Schiaffino","Via Sondrio 36","Paderno Dugnano (Calderara)",1], pb_briantea:["C.S. Comunale Mario Vaghi","Via Po 55","Cesano Maderno (Molinello)"],
 pb_cassina:["Centro Sportivo Comunale","Via Vittorio Veneto","Cassina Rizzardi"], pb_cantu:["Comunale Totò Caimi","Via San Giuseppe 31","Cantù (Vighizzolo)",1],
 pb_zeta:["Stadio La Rocca, campo 1","Via Rocca 19","Trezzo sull'Adda"], pb_giussano:["C.S. Stefano Borgonovo, campo 1","Largo Donatori di Sangue 3","Giussano"],
 pb_itala:["C.S. Comunale, campo 1","Via Leonardo da Vinci 26","Lurate Caccivio"], pb_dominante:["C.S. La Dominante, campo 1","Via Ramazzotti 19","Monza"],
 pb_leoteam:["Stadio Parco, campo 2","Via Parco 51","Biassono",1], pb_lomazzo:["C.S. Comunale, campo 1","Via del Filagno 2","Lomazzo"],
 pb_luisago:["C.S. Comunale, campo 1","Via S. Pos 6","Grandate"], pb_montesolaro:["C.S. Parrocchiale","Via delle Muselle 1","Carimate (Montesolaro)",1],
 pb_cadorago:["C.S. Comunale Elio Zampiero","Via Dante Alighieri","Cadorago",1], pb_lissone:["C.S. Comunale","Via Santa Caterina da Siena 1","Sovico",1],
 pb_triuggese:["C.S. Comunale","Via Alcide De Gasperi 9","Triuggio",1], pb_cermenate:["C.S. Comunale, campo 1","Via del Filagno 2","Lomazzo"],
 /* Prima Categoria Lombardia · Girone G */
 pg_albuzzano:["C.S. Comunale Elios","Via Don C. Prelini 17","Albuzzano"], pg_asvarzi:["Stadio Comunale Carlo Chiappano","Via Oreste Maretti 8","Varzi"],
 pg_casorateprimo:["Comunale B. Chiodini","Via Magnaghi 40","Casorate Primo"], pg_cassolese:["Campo Sportivo Comunale n. 1","Via Genova","Cassolnovo"],
 pg_castelnovetto:["C.S. Comunale Asilo Gambarana","Via San Rocco 1","Castelnovetto"], pg_gropellosangio:["Comunale Mascherpa","Via Vittorio Veneto 27","Gropello Cairoli"],
 pg_nizzacalcio:["C.S. Comunale Corrado Scabini","Via della Stazione 4","Ponte Nizza"], pg_oratoriostrade:["Stadio Comunale Gaetano Scirea","Via I Maggio","Stradella"],
 pg_psabressana191:["Oratorio S. Alessandro","Via Alessandria","Pavia"], pg_realcertosa:["C.S. Comunale","Via Aldo Moro","Certosa di Pavia"],
 pg_realtrezzano:["C.S. Real Camp, campo 1","Via Don Casaleggi 4","Trezzano sul Naviglio",1], pg_rondine1924:["Centro Sportivo Comunale","Piazzale Sanguigni","Belgioioso"],
 pg_rozzanocalcio:["C.S. Comunale Valleambrosia, campo 1","Via Monte Amiata 34","Rozzano"], pg_valversa:["C.S. Comunale A. Rescigno","Via Pianella 18","Santa Maria della Versa"],
 pg_virtusbinasco:["C.S. Comunale Giampiero Pazzi","Via Filippo Turati","Binasco"], pg_zibidosangiaco:["C.S. Comunale","Via Lenin 3 angolo Via Risorgimento","Zibido San Giacomo",1],
 /* Terza Categoria Milano · Girone C */
 tc_alzaiamilano:["C.S. Comunale La Spezia","Via Famagosta 79","Milano",1], tc_cavallinobianc:["C.S. Comunale G.P. Squeri","Via Maritano","San Donato Milanese"],
 tc_corvettofc:["C.S. Calvairate","Via Vismara 3","Milano",1], tc_enotria1908:["C.S. Enotria B","Via C. Cazzaniga 26","Milano",1],
 tc_futuracalciope:["Comunale Diego Stefanacci","Via Trieste","Peschiera Borromeo (San Bovio)"], tc_labomba:["C.S. Forza e Coraggio","Via Gallura 8","Milano"],
 tc_liscatecalcio:["Centro Sportivo Comunale","Via Dante Alighieri","Liscate"], tc_nuovabolgiano:["Comunale A. Fortunato","Via Gramsci","San Donato Milanese"],
 tc_pioltellese196:["C.S. Comunale Stadio","Via Piemonte 23","Pioltello"], tc_polisportivaom:["C.S. Comunale Mozart","Via Wolfgang A. Mozart 9","Pioltello"],
 tc_realcrescenzag:["Comunale A.C. Crescenzago","Via Trasimeno 25","Milano",1], tc_unionmulazzano:["Campo Sportivo Comunale","Cassino d'Alberi, SP 158 di Villavesco","Mulazzano"],
 tc_unionotg:["C.S. Cambini-Fossati","Via Palmanova 47","Milano",1], tc_vllaznialelite:["Piccolo Stadio Scarioni, campo 2","Via Tucidide 10","Milano",1],
 tc_yousport:["Piccolo Stadio Scarioni, campo 2","Via Tucidide 10","Milano",1]};
function campoOf(id){ var c=CAMPI[id]; if(!c) return null; var p=c[0].split(", "), sub=p.slice(1).join(", ").replace(/^n\. ?(\d+)$/i,"campo $1"); return {name:c[0],main:p[0],sub:sub,addr:c[1],city:c[2],ea:!!c[3]}; }
/* Google Maps: con l'app installata si apre lì, altrimenti nel browser; percorso in auto fino al campo */
function mapsUrl(c){ return 'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(c.main+', '+c.addr+', '+c.city.replace(/\s*\(.*\)$/,'')+', Italia')+'&travelmode=driving'; }
var PIN='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0C18.5 15.4 12 21 12 21z"/><circle cx="12" cy="10" r="2.3"/></svg>';
var NAVI='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 3.5 3.8 10.6c-.6.3-.5 1.1.1 1.3l6.6 1.9 1.9 6.6c.2.6 1 .7 1.3.1z" fill="currentColor" stroke="none"/></svg>';
var COPY='<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="8.5" y="8.5" width="11" height="11" rx="2.5"/><path d="M15.5 8.5V6.5a2 2 0 0 0-2-2h-7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h2"/></svg>';
function campoCard(tid){ var c=campoOf(tid); if(!c) return '';
  var shared=S.teams.filter(function(t){ var o=campoOf(t.id); return t.id!==tid&&o&&o.addr===c.addr&&o.city===c.city; });
  var info=[c.sub?c.sub.charAt(0).toUpperCase()+c.sub.slice(1):'', c.ea?'erba sintetica':''].filter(Boolean).join(' · ');
  return '<section class="card fld"><div class="card-head"><h2>Campo di casa</h2><a class="fld-go" href="'+mapsUrl(c)+'" target="_blank" rel="noopener" aria-label="Indicazioni con Google Maps">'+NAVI+'<span>Google Maps</span></a></div>'
    +'<div class="fld-row"><span class="fld-ic">'+PIN+'</span><div class="fld-tx"><b>'+esc(c.main)+'</b>'+(info?'<span>'+esc(info)+'</span>':'')
    +'<button type="button" class="fld-ad" data-copyaddr="'+esc(c.name+' · '+c.addr+', '+c.city)+'" aria-label="Copia indirizzo"><span>'+esc(c.addr)+', '+esc(c.city)+'</span>'+COPY+'</button>'
    +(shared.length?'<span class="fld-sh">Ci gioca anche '+shared.map(function(t){ return esc(tname(t.id)); }).join(', ')+'</span>':'')+'</div></div></section>'; }

