# Aggiungere gironi all'app

Stato al 12/11/2026
- Nell'app: Seconda Milano Girone O (data.json), Prima Lombardia Gironi A, B, G (prima-a/b/g.json), Terza Milano Girone C (terza-c.json).
- Seconda Categoria lombarda, altri 23 gironi (A–Z tranne O): lettura avviata e poi fermata. Tuttocampo rallenta se si chiedono troppe pagine di fila (circa 2.600 pagine in tutto). Nessun girone ancora salvato.

Come si fa
1. Lettura: strumento_leggi_seconda.js nel Chrome dell'utente (una pagina alla volta, con pause). I dati restano in localStorage come sl_<Girone>, uniti in seconda-lombardia.txt con un'intestazione "### <Girone>" per ognuno.
2. Costruzione: python3 strumento_build_seconda.py seconda-lombardia.txt crea seconda-<lettera>.json (codici SA…SZ, squadre sa_…sz_) e gironi.json per la costante GIRONI dell'app.
3. Stemmi: workflow GitHub temporaneo (vedi commit 1dad7bf) con gli id Tuttocampo delle squadre.
4. App: aggiungere i gironi a GIRONI in sorgente/codice/01-avvio-versione-gironi.js (poi node strumento_componi.js) e i codici in aggiorna_dati.py.

Aggiornamenti leggeri (dopo ogni giornata)
- strumento_leggi_giornata.js: per un girone legge solo la giornata giocata, le partite con gol, la giornata dopo (orari) e la classifica, una pagina alla volta e salvando ogni pagina (si riprende se si ferma). Circa 10 pagine a girone invece di un centinaio.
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
