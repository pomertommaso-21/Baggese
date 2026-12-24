# Baggese 2026/27

App personale per seguire il Girone O di Seconda Categoria Milano: risultati, calendario, classifica, rose e marcatori di tutte le squadre.

È una pagina web statica: nessun server, nessuna installazione.

## File

I file dell'app pubblicata stanno nella cartella principale del repository. L'app però si modifica a pezzi nella cartella `sorgente/` (vedi `sorgente/LEGGIMI.md`).

| File | Cosa contiene |
|---|---|
| `index.html` | L'app (si compone da sola dai pezzi in `sorgente/` con `node strumento_componi.js`: non va modificata a mano) |
| `desktop.html` | La versione per computer, composta insieme a `index.html` aggiungendo i file della cartella `desktop/` (`desk` base, `stadio` menu, `stoffa` e `scorri` Home, `pagine` le altre pagine) |
| `sorgente/` | L'app divisa in pezzi, uno per argomento: si modifica qui |
| `data.json` | I dati della stagione: squadre, 30 giornate, rose, classifica, marcatori |
| `prima-b.json` | Prima Categoria Lombardia, Girone B (FC Zeta Milano): stessi dati, caricati solo quando apri quel girone |
| `prima-a.json`, `prima-g.json` | Prima Categoria Lombardia, Girone A (Quinto Romano) e Girone G (Real Trezzano) |
| `pa_*.png`, `pb_*.png`, `pg_*.png` | Stemmi delle squadre di Prima Categoria |
| `sw.js` | Tiene una copia dell'app sul telefono: si apre subito, anche senza rete |
| `startup-*.jpg` | Schermata d'avvio dell'iPhone (pallone su fondo rosso), una per ogni misura di schermo |
| `t_baggese.png`, `t_corsico.png`… (16 file `t_*.png`) | Gli stemmi delle squadre, ritagliati e centrati tutti allo stesso modo |
| `Archivo.woff2` | Il carattere del telefono, uno solo per tutta l'app (licenza libera SIL OFL, in `LICENSE-fonts.txt`) |
| `Inter-*.woff2`, `InterDisplay-*.woff2`, `Titoli-*.woff`, `Tabellone-*.woff` | I caratteri della versione per computer (stessa licenza) |
| `baggese.ics` | Il calendario di tutte le partite della Baggese: da **Partite → Aggiungi tutte al calendario** l'iPhone si iscrive e lo tiene aggiornato da solo |
| `icon.svg`, `icon-180.png`, `icon-192.png`, `icon-512.png`, `favicon-32.png`, `manifest.webmanifest` | L'icona dell'app per browser, iPhone e Android |

Per cambiare uno stemma basta sostituire il file `t_<squadra>.png` con un PNG quadrato a sfondo trasparente.

## Pubblicarla con GitHub Pages

1. Crea un repository su GitHub e carica questi file nella cartella principale.
2. Vai in **Settings → Pages**, alla voce *Source* scegli **Deploy from a branch**, branch `main`, cartella `/ (root)`, e salva.
3. Dopo un minuto l'app è online su `https://<tuo-utente>.github.io/<nome-repository>/`.

Sull'iPhone apri l'indirizzo in Safari, tocca **Condividi → Aggiungi alla schermata Home** e l'app si apre a tutto schermo come un'app vera.

Attenzione: con un repository pubblico (o GitHub Pages gratuito) chiunque abbia il link vede l'app e i nomi dei giocatori presenti in `data.json`.

## Dove finiscono le modifiche

- Al primo avvio l'app carica `data.json`.
- A ogni apertura controlla se sul sito c'è un `data.json` più recente dei dati del telefono e, se c'è, lo usa. Controlla anche se `index.html` è cambiato e, in quel caso, si ricarica da sola.
- Le modifiche che fai nell'app (risultati inseriti, giocatori, testo incollato) restano salvate **nel browser di quel dispositivo**. Non si sincronizzano tra telefono e computer.
- **Gestione → Ricarica data.json** sostituisce i dati del dispositivo con quelli del file sul sito. Le modifiche fatte solo nel browser vanno perse.
- **Gestione → Scarica copia** salva i dati attuali in un file `data.json`.

## Caricare una nuova versione

1. Su GitHub apri il repository e scegli *Add file → Upload files*.
2. Seleziona tutti i file dello zip e trascinali insieme. Finiscono nella cartella principale, accanto a quelli della versione precedente.
3. Conferma con *Commit changes* e aspetta 1–2 minuti che GitHub Pages pubblichi (scheda *Actions*, il pallino diventa verde).
4. Sull'iPhone chiudi l'app del tutto (scorri via dal multitasking) e riaprila.
5. In **Gestione**, in fondo, controlla la scritta *Versione app*: deve essere quella nuova.

## Aggiornare i dati per tutti i dispositivi

1. Aggiorna l'app su un dispositivo (inserisci i risultati o incolla il testo di Tuttocampo o del comunicato in **Gestione**).
2. **Gestione → Scarica copia** per ottenere il nuovo `data.json`.
3. Su GitHub sostituisci `data.json` con quello scaricato (*Add file → Upload files*).
4. Sugli altri dispositivi tocca **Ricarica data.json**.

## Aggiornare i dati con Claude

In una chat con Claude scrivi **"aggiorna la Baggese"**. Claude legge risultati, marcatori e classifica da Tuttocampo (con Chrome sul tuo computer acceso), aggiorna `data.json` e `baggese.ics` e li carica qui. Per l'altro girone scrivi **"aggiorna il girone della Zeta"**: aggiorna `prima-b.json`. L'app sul telefono si aggiorna da sola alla prossima apertura.

Il lavoro sui dati lo fa `aggiorna_dati.py`: riceve un file con quello che è stato letto da Tuttocampo, mostra prima cosa cambierebbe e poi salva (`python3 aggiorna_dati.py aggiornamento.json --scrivi`).

## Fonti dei dati

Risultati, calendario, classifica e rose da Tuttocampo (aggiornati al 9 novembre 2026, dopo la 9ª giornata). Le presenze sulle schede Tuttocampo non sono sempre complete.
