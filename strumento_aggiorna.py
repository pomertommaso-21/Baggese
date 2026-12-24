"""Aggiornamento di tutti i gironi in tre passi (risultati, marcatori, orari, classifica, formazioni, giocatori nuovi).

1) python3 strumento_aggiorna.py inizio [--gironi O,PB]
   Stampa i lavori da incollare nella scheda di Tuttocampo (dopo strumento_leggi_giornata.js): per ogni girone
   la pagina della giornata appena giocata, di quella prima e degli eventuali recuperi. Poche pagine.
   Si scaricano le righe del <pre id="out"> in un file (es. righe.txt).
2) python3 strumento_aggiorna.py piano righe.txt
   Confronta con i dati salvati e stampa i lavori della lettura vera: le pagine partita con marcatori nuovi o mancanti,
   i risultati corretti, le formazioni mancanti (anche quelle pubblicate tardi, della giornata prima), gli orari della
   giornata dopo e la classifica. Le partite iniziate da meno di 2 ore si saltano: potrebbero essere in corso.
   Si scaricano di nuovo le righe del <pre id="out"> (es. letto.txt).
3) python3 strumento_aggiorna.py applica letto.txt [--scrivi]
   Applica tutto e stampa il resoconto (senza --scrivi è solo una prova). I giocatori che non sono in rosa
   vengono solo elencati (le rose si aggiornano con le schede giocatore, una volta al mese).
Per provare con un'altra ora: --adesso 2026-12-13T19:05"""
import json, re, sys
import datetime as dt
import aggiorna_dati as A
from strumento_righe_in_aggiornamento import costruisci, riga_partita, in_corso, adesso
from strumento_formazioni_in_dati import applica_formazioni

TC = {"O": "SecondaCategoria/GironeOMilano", "SP": "SecondaCategoria/GironePMilano", "PA": "PrimaCategoria/GironeA",
      "PB": "PrimaCategoria/GironeB", "PG": "PrimaCategoria/GironeG", "TC": "TerzaCategoria/GironeCMilano"}
ORDINE = ["O", "SP", "PA", "PB", "PG", "TC"]


def carica(code):
    return json.load(open(A.GIRONI[code], encoding="utf-8"))


def sezioni(fn):
    txt = open(fn, encoding="utf-8").read()
    return {c: b.splitlines() for c, b in re.findall(r"###(\w+)\n(.*?)(?=\n###|\Z)", txt, re.S) if c in A.GIRONI}


def js(lavori, opz=None):
    return "ESEGUI(" + json.dumps(lavori, ensure_ascii=False) + (", " + json.dumps(opz) if opz else "") + ")"


def inizio(ora, solo=None):
    oggi = ora.date().isoformat(); lavori = []
    for c in [x for x in ORDINE if not solo or x in solo]:
        d = carica(c); ms = [m for m in d["matches"] if m.get("date") and m["date"] <= oggi]
        if not ms: continue
        N = max(m["round"] for m in ms)
        recuperi = {m["round"] for m in ms if m["round"] < N - 1 and m.get("hg") in ("", None)
                    and m["date"] >= (ora.date() - dt.timedelta(days=30)).isoformat()}
        for r in sorted({N, N - 1} | recuperi):
            if r >= 1: lavori.append({"c": c, "gp": TC[c], "tipo": "righe", "N": r})
    print(f"{len(lavori)} pagine da leggere. Incolla nella scheda di Tuttocampo:\n")
    print(js(lavori))


def piano(fn, ora):
    lavori, righe_rep = [], []
    for c, L in sezioni(fn).items():
        d = carica(c); book = A.Book(d)
        solo, form, note, giornate = {}, {}, [], set()
        for l in L:
            if not l.startswith("M|"): continue
            r, p, gh, gv, k = riga_partita(l); giornate.add(r)
            if gh == "-" or gv == "-": continue
            if in_corso(p, ora): note.append(f"forse in corso, la salto: {p['casa']} {gh}-{gv} {p['ospite']}"); continue
            gh, gv = int(gh), int(gv)
            try: h, a = book.team(p["casa"]), book.team(p["ospite"])
            except SystemExit: note.append(f"squadra non riconosciuta: {p['casa']} – {p['ospite']}"); continue
            m = next((m for m in d["matches"] if m["round"] == r and {m["homeId"], m["awayId"]} == {h, a}), None)
            if not m: note.append(f"partita non trovata: {r}ª {p['casa']} – {p['ospite']}"); continue
            if m.get("tav"): continue   # persa a tavolino da tutte e due: non si rilegge
            nuovo = (gh, gv) if m["homeId"] == h else (gv, gh)
            vecchio = None if m.get("hg") in ("", None) else (int(m["hg"]), int(m["ag"]))
            tit = f"{r}ª {p['casa']} {gh}–{gv} {p['ospite']}"
            if vecchio is None: note.append(f"nuova: {tit}")
            elif vecchio != nuovo: note.append(f"risultato corretto: {tit} (era {vecchio[0]}–{vecchio[1]})")
            if gh + gv and (vecchio != nuovo or len(m.get("scorers") or []) < gh + gv):
                solo.setdefault(r, []).append(k)
                if vecchio == nuovo: note.append(f"marcatori da completare: {tit}")
            lu = m.get("lineup") or {}
            if vecchio is None or not lu.get("h") or not lu.get("a"):
                form.setdefault(r, []).append(k)
        if not giornate: continue
        N = max(giornate)
        for r in sorted(giornate):
            if r == N: lavori.append({"c": c, "gp": TC[c], "tipo": "leggi", "N": r, "solo": solo.get(r, []), "dopo": True, "classifica": True})
            elif solo.get(r): lavori.append({"c": c, "gp": TC[c], "tipo": "leggi", "N": r, "solo": solo[r], "dopo": False, "classifica": False})
            if form.get(r): lavori.append({"c": c, "gp": TC[c], "tipo": "formazioni", "N": r, "chiavi": form[r]})
        pag = sum(len(v) for v in solo.values()) + sum(len(v) for v in form.values()) + 2
        righe_rep.append(f"{c}: giornata {N}, circa {pag} pagine" + "".join("\n   " + n for n in note))
    print("\n".join(righe_rep))
    print(f"\n{len(lavori)} lavori. Incolla nella scheda di Tuttocampo:\n")
    print(js(lavori, {"pulisci": True}))


def applica(fn, ora, scrivi):
    for c, L in sezioni(fn).items():
        d = carica(c); book = A.Book(d); rep = []
        visti, ML = set(), []
        for l in L:                                   # la stessa giornata può essere arrivata due volte
            if l.startswith(("M|", "S|", "C|")) and l not in visti: visti.add(l); ML.append(l)
        ups, corso = costruisci(ML, c, ora)
        try:
            for up in ups:
                rep += [x for x in A.applica(d, up, book) if not x.endswith("nessuna modifica")]
        except SystemExit as e:
            print(f"=== {c}: FERMO, niente salvato per questo girone: {e}"); continue
        n = A.collega_marcatori(d, book)
        if n: rep.append(f"Marcatori collegati alla rosa: {n}")
        if any(l.startswith(("T|", "F|")) for l in L):
            rep += applica_formazioni(d, [l for l in L if l[:2] in ("T|", "F|", "Y|", "X|", "N|")], book)
        if corso: rep.append("Forse ancora in corso, non caricate (e classifica non aggiornata): " + "; ".join(corso))
        my = d["settings"].get("myTeamId"); riga = next((x for x in (d.get("imported") or {}).get("rows", []) if x["teamId"] == my), None)
        if riga: rep.append(f"{book.tname(my)}: {riga['pos']}ª con {riga['pts']} punti (dopo la {d['imported']['round']}ª)")
        print(f"=== {c} ({A.GIRONI[c]})\n" + "\n".join(rep))
        if scrivi:
            d["updatedAt"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
            A.scrivi(d, A.GIRONI[c])
    print("\nScritto." if scrivi else "\nProva: nessun file modificato. Aggiungi --scrivi per salvare.")


if __name__ == "__main__":
    a = sys.argv[1:]; ora = adesso(a)
    if not a: raise SystemExit(__doc__)
    if a[0] == "inizio": inizio(ora, a[a.index("--gironi") + 1].upper().split(",") if "--gironi" in a else None)
    elif a[0] == "piano": piano(a[1], ora)
    elif a[0] == "applica": applica(a[1], ora, "--scrivi" in a)
    else: raise SystemExit(__doc__)
