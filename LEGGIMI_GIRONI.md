# Aggiungere gironi all'app

Stato al 14/12/2026
- Nell'app: Seconda Milano Gironi O e P (data.json, seconda-p.json), Prima Lombardia Gironi A, B, G (prima-a/b/g.json), Terza Milano Girone C (terza-c.json).
- Seconda Categoria lombarda, altri 23 gironi (A–Z tranne O): lettura avviata e poi fermata. Tuttocampo rallenta se si chiedono troppe pagine di fila (circa 2.600 pagine in tutto). Nessun girone ancora salvato.

Come si fa
1. Lettura: strumento_leggi_seconda.js nel Chrome dell'utente (una pagina alla volta, con pause). I dati restano in localStorage come sl_<Girone>, uniti in seconda-lombardia.txt con un'intestazione "### <Girone>" per ognuno.
2. Costruzione: python3 strumento_build_seconda.py seconda-lombardia.txt crea seconda-<lettera>.json (codici SA…SZ, squadre sa_…sz_) e gironi.json per la costante GIRONI dell'app.
3. Stemmi: workflow GitHub temporaneo (vedi commit 1dad7bf) con gli id Tuttocampo delle squadre.
4. App: aggiungere i gironi a GIRONI in sorgente/codice/01-avvio-versione-gironi.js (poi node strumento_componi.js) e i codici in aggiorna_dati.py.

Aggiornamenti (dopo ogni giornata): un solo giro per tutto
- strumento_leggi_giornata.js (da incollare nella scheda su tuttocampo.it/robots.txt): RIGHE, LEGGI, FORMAZIONI ed ESEGUI, che fa una lista di lavori uno dopo l'altro e alla fine mette tutte le righe in un <pre id="out">. Una pagina alla volta con 3 s di pausa; ogni pagina letta resta salvata (si riprende se si ferma); i timer girano in un worker, così la lettura non rallenta quando la scheda non è in primo piano.
- strumento_aggiorna.py, tre passi:
  1. `inizio`: lavori per leggere la pagina della giornata appena giocata, di quella prima e degli eventuali recuperi (circa 2 pagine a girone).
  2. `piano righe.txt`: confronta con i dati e prepara la lettura vera: pagine partita con marcatori nuovi o mancanti e risultati corretti, formazioni mancanti (anche quelle pubblicate tardi, della giornata prima), orari della giornata dopo e classifica. Salta le partite iniziate da meno di 2 ore (potrebbero essere in corso).
  3. `applica letto.txt [--scrivi]`: risultati, marcatori, orari, classifica (con il controllo), formazioni, presenze e cartellini. I giocatori che non si trovano in rosa vengono solo elencati (stesso cognome ma iniziale diversa = un altro giocatore; se più giocatori sono possibili non si indovina).
- Gli strumenti dei singoli passi (aggiorna_dati.py, strumento_righe_in_aggiornamento.py, strumento_formazioni_in_dati.py) si possono ancora usare da soli.
- Le rose (presenze, gol, cartellini dei giocatori) solo una volta al mese.
- aggiorna_dati.py confronta la classifica calcolata dai risultati con quella di Tuttocampo e lo scrive nel resoconto; l'app mostra "Uguale alla classifica di Tuttocampo" oppure un avviso con le differenze.
- Gironi nuovi: uno per sera, con strumento_leggi_seconda.js (ora salva ogni pagina letta).

Pubblicare (dal 12/11/2026)
- Non caricare su main: carica sul ramo "prova" (git push origin HEAD:prova). Il workflow "Collaudo e pubblicazione" prova l'app con collaudo.js (ogni girone, ogni scheda, iPhone piccolo e grande, chiaro e scuro, computer) e solo se va tutto bene la porta su main, che va online.
- Stemmi: 192 px, dalla fonte Tuttocampo da 500 px (workflow temporaneo, vedi commit "Stemmi in alta risoluzione").

## Rigori parati e sbagliati

Tuttocampo li scrive solo nella "Cronaca partita" (es. "🧤 Rigore parato (FC Corsico)", "❌ Rigore sbagliato da Fornari (Velasca)").

1. Nel Chrome dell'utente apri `https://www.tuttocampo.it/robots.txt`, incolla `strumento_leggi_rigori.js` e lancia `RIGORI("<girone>", 1, <ultima giornata>)`. Una pagina alla volta con pausa; se si ferma, rilancialo e riparte.
2. Scarica `__lr.out` in un file di righe e prova: `python3 strumento_rigori_in_dati.py righe.txt <file del girone>.json`.
3. Se torna, aggiungi `--scrivi`. I rigori presi da Tuttocampo sono segnati `src:"tc"` e vengono sostituiti a ogni nuova lettura; quelli inseriti a mano dall'app restano.

Per "Rigore parato (SQUADRA)" Tuttocampo indica solo la squadra che ha tirato: il portiere è quello dell'altra squadra, preso dalla formazione della partita (riga K), o in mancanza il portiere con più presenze; il tiratore resta "non indicato". Se il portiere è sbagliato, aggiungi a mano una riga K|chiave partita|SQUADRA|Nome.
