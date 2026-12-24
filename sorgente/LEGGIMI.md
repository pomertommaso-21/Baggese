# Sorgente dell'app

L'app pubblicata è **un file solo** (`index.html`, e `desktop.html` per il computer): così sul telefono si aggiorna tutta insieme e non può mai trovarsi a metà tra una versione e l'altra.
Per lavorarci però è divisa in pezzi, uno per argomento. **Non si modifica `index.html`**: si modifica il pezzo giusto qui sotto e poi si compone.

```
node strumento_componi.js             # crea index.html e desktop.html dai pezzi
node strumento_componi.js --controlla # dice solo se sono aggiornati
```

Le prove (`node test/prove.js`, anche nel collaudo online) controllano che `index.html` e `desktop.html` siano proprio quelli composti dai pezzi: se si modifica uno dei due a mano, la pubblicazione si ferma.

## I pezzi

`pagina.html` è lo scheletro: intestazione, schermata d'avvio, parti fisse della pagina. Ogni riga `@@percorso@@` viene sostituita dal pezzo indicato; le righe `@@telefono percorso@@` entrano solo in `index.html`, le righe `@@computer percorso@@` solo in `desktop.html`.

I pezzi restano commentati e leggibili: i due file composti escono già alleggeriti (senza commenti né spazi inutili, e senza gli stili dell'altra versione).

**Aspetto** (`stile/`)
| Pezzo | Cosa c'è |
|---|---|
| `01-avvio-e-fogli.css` | schermata d'avvio, schede che si aprono dal basso, giornata, pronostici, campo di casa |
| `02-base.css` | colori, superfici, stemmi, testate, Home, Partite, Classifica, Squadre, controlli |
| `03-telefono.css` | barra in alto e in basso, titolo compatto, calendario per mese, passaggi tra sezioni, riquadro della giornata |
| `04-interfaccia-leggera.css` | ritocchi "meno rosso", forma, leader |
| `05-home-statistiche-schede.css` | Home ridisegnata, Statistiche, Record, rigori, interruttori |
| `06-nuovo-aspetto.css` | il nuovo aspetto del telefono (testata colorata, titoli e numeri sportivi) |
| `07-carattere.css` | solo telefono: il carattere unico (Archivo), la fascia rossa, i movimenti |
| `08-blocchi.css` | solo telefono: i blocchi della Home e le tendine |

**Funzionamento** (`codice/`, nell'ordine in cui si compongono)
| Pezzo | Cosa c'è |
|---|---|
| `01-avvio-versione-gironi.js` | versione dell'app (`APP_VERSION`), elenco dei gironi (`GIRONI`), squadre seguite, colori |
| `02-salvataggio-e-modifiche.js` | dati sul telefono, "le mie modifiche vincono" |
| `03-calcoli-classifica.js` | nomi, classifica, andamento, zone, statistiche dei giocatori |
| `04-icone-e-disegno.js` | icone, disegno delle pagine, passaggi tra le viste |
| `05-home.js` … `16-gestione-e-loghi.js` | una sezione o una funzione per pezzo (Home, scheda partita, pronostici, statistiche del girone, condividi, Top 11, simulazione, campi, Partite, Classifica, Squadre, Impostazioni) |
| `17-modifica-partite.js`, `19-modifica-giocatori-e-incolla.js` | modifica a mano e incolla dati |
| `18-giornate-a-scorrimento.js` | lo scorrimento delle giornate in Partite › Per giornata (**da non rompere**) |
| `20-tocchi-e-comandi.js` | tutti i tocchi e i comandi, gesti, tocchi mentre la pagina scorre |
| `21-ricerca.js` | la ricerca di squadre e giocatori |
| `22-movimenti.js` | solo telefono: apertura, cambio di pagina, tendine (`mvTendina`), partita che si apre dalla riga |
| `22-senza-movimenti.js` | solo computer: le stesse funzioni che rispondono "niente movimento" |
| `23-blocchi.js` | solo telefono: la Home pulita, blocco per blocco |

Tutti i pezzi di `codice/` stanno dentro la stessa funzione (si apre all'inizio di `01-…` e si chiude in `pagina.html`, dopo l'ultimo pezzo): una funzione definita in un pezzo si usa da tutti gli altri.

La versione per computer aggiunge `desktop/desk.css` e `desktop/desk.js` (si aggiorna quando lo chiede l'utente).
