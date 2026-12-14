"""Formazioni, presenze e cartellini dai tabellini letti con FORMAZIONI (strumento_leggi_giornata.js).
Uso da solo: python3 strumento_formazioni_in_dati.py righe-formazioni.txt <file del girone .json> [--scrivi]
(di solito lo usa strumento_aggiorna.py applica).
- Formazione: in matches[].lineup = {"h": [id...], "a": [id...], "src": "tc"} (titolari + entrati dalla panchina).
- Presenze: +1 nei totali del giocatore (players[].tc.pres) per ogni partita giocata. Le partite già contate sono
  in "lineupPres" del file (per squadra: "m13_4:h", "m13_4:a"), così rilanciare non conta due volte e, se una
  squadra pubblica la formazione più tardi, rileggendo la partita si contano solo le sue presenze. Quando si
  rileggono le rose (totali di Tuttocampo) i totali vengono sostituiti e il conteggio riparte da lì.
- Cartellini: AMMONITI ed ESPULSI del tabellino in matches[].cards (i totali dell'app li contano dalle partite).
- I nomi del tabellino sono "N. Cognome": si cercano tra i giocatori della squadra per cognome e iniziale (stesso
  cognome ma iniziale diversa = un altro giocatore). Chi non si trova (giocatore nuovo, nome scritto diverso, più
  giocatori possibili) viene elencato e non contato."""
import json, sys
from aggiorna_dati import Book, norm, pulito


def cerca(d, tid, nm):
    """Torna (id, quanti col cognome): id se il giocatore è uno solo, None se nessuno o più d'uno."""
    n = norm(nm).replace(".", ". ").split(); n = [w for w in n if w]
    ini = n[0][0] if len(n) > 1 and len(n[0].rstrip(".")) == 1 else None
    sur = " ".join(n[1:] if ini else n).replace(". ", " ").strip()
    c = [p for p in d["players"] if p["teamId"] == tid and (" " + norm(p["name"]) + " ").find(" " + sur + " ") >= 0]
    tot = len(c)
    if ini and c:
        altre = lambda p: [w for w in norm(p["name"]).split() if w not in sur.split()]
        giusti = [p for p in c if not altre(p) or any(w.startswith(ini) for w in altre(p))]
        if not giusti: return None, 0        # stesso cognome ma iniziale diversa ("G. Mingrone" e Mingrone Antonio): è un altro
        c = giusti
    if not c and ini and len(sur.split()) > 1 and len(sur.split()[0]) > 3:   # "A. Llamas Acuna" -> Llamas Andrés
        c = [p for p in d["players"] if p["teamId"] == tid and norm(p["name"]).split()[0] == sur.split()[0]
             and any(w.startswith(ini) for w in norm(p["name"]).split()[1:])]
        tot = max(tot, len(c))
    return (c[0]["id"] if len(c) == 1 else None), tot


def applica_formazioni(d, righe, book=None):
    """righe: le righe T/F/Y/X/N lette. Modifica d; torna le righe del resoconto."""
    book = book or Book(d)
    T, F, C = {}, {}, {}
    for ln in righe:
        f = ln.rstrip("\n").split("|")
        if f[0] == "T": T[f[2]] = f
        elif f[0] == "F": F.setdefault(f[1], []).append(f)
        elif f[0] in ("Y", "X"): C.setdefault(f[1], []).append(f)
    def team(nm):
        try: return book.team(nm)
        except SystemExit: return None
    def trova(tid, nm):
        pid, tot = cerca(d, tid, nm)
        return pid or (None if tot else book.player(tid, pulito(nm)))
    done = set(d.get("lineupPres", [])); pres_add, dubbi, mancanti, cart = 0, [], [], 0
    for key, t in T.items():
        N, h, a = t[1], t[3], t[4]; th, ta = team(h), team(a)
        m = next((x for x in d["matches"] if str(x.get("round")) == str(N) and {x["homeId"], x["awayId"]} == {th, ta}), None)
        if not m: mancanti.append(f"{N}ª {h}–{a}: partita non trovata"); continue
        if m.get("hg") in ("", None): continue
        lu = {"h": [], "a": [], "src": "tc"}; lett = {}
        for f in F.get(key, []):
            tid = team(f[3])
            if tid not in (m["homeId"], m["awayId"]): mancanti.append(f"{N}ª {h}–{a}: squadra del tabellino non riconosciuta «{f[3]}»"); continue
            side = "h" if tid == m["homeId"] else "a"; lett.setdefault(norm(f[3])[:1].upper(), set()).add(tid)
            for nm in [x for x in (f[4].split(";") + f[5].split(";")) if x.strip()]:
                pid = trova(tid, nm)
                if not pid: dubbi.append(f"{book.tname(tid)}: {nm}")
                elif pid not in lu[side]: lu[side].append(pid)
        vecchia = m.get("lineup") or {}
        for side in ("h", "a"):              # una squadra che non ha (più) la formazione sul tabellino tiene quella di prima
            if not lu[side] and vecchia.get(side): lu[side] = vecchia[side]
        for side, tid in (("h", m["homeId"]), ("a", m["awayId"])):
            if not lu[side]: mancanti.append(f"{N}ª {book.tname(m['homeId'])}–{book.tname(m['awayId'])}: manca la formazione di {book.tname(tid)}")
        if lu["h"] or lu["a"]: m["lineup"] = lu
        cards = []
        for c in C.get(key, []):
            tids = lett.get(c[4][:1].upper(), set()); pid = None
            for tid in tids: pid = pid or trova(tid, c[3])
            if not pid:
                for tid in (m["homeId"], m["awayId"]): pid = pid or trova(tid, c[3])
            if pid: cards.append({"playerId": pid, "type": "r" if c[0] == "X" else "y", "src": "tc"})
            else: dubbi.append(f"cartellino non abbinato: {c[3]} ({c[4]})")
        if C.get(key) or F.get(key):
            m["cards"] = [x for x in (m.get("cards") or []) if x.get("src") != "tc"] + cards; cart += len(cards)
        if m["id"] not in done:   # "m13_4" = partita già contata per intero (vecchio modo)
            P = {p["id"]: p for p in d["players"]}
            for side in ("h", "a"):            # "m13_4:h" = contata solo la squadra di casa: l'altra si conta quando pubblica la formazione
                if not lu[side]: continue
                if f"{m['id']}:{side}" in done: continue
                for pid in set(lu[side]):
                    t2 = P[pid].setdefault("tc", {}); t2["pres"] = (t2.get("pres") or 0) + 1; pres_add += 1
                done.add(f"{m['id']}:{side}")
    d["lineupPres"] = sorted(done)
    rep = [f"Formazioni: presenze aggiunte {pres_add} · cartellini {cart}"]
    if mancanti: rep.append("Formazioni che mancano ancora:\n  " + "\n  ".join(mancanti))
    if dubbi: rep.append(f"Nomi non trovati in rosa, non contati ({len(dubbi)}):\n  " + "\n  ".join(dubbi))
    return rep


def main():
    righe, fn = sys.argv[1], sys.argv[2]; scrivi = "--scrivi" in sys.argv
    d = json.load(open(fn, encoding="utf-8")); book = Book(d)
    rep = applica_formazioni(d, open(righe, encoding="utf-8").read().splitlines(), book)
    print("\n".join(rep))
    if scrivi:
        from aggiorna_dati import scrivi as salva
        from datetime import datetime, timezone
        d["updatedAt"] = datetime.now(timezone.utc).isoformat(timespec="seconds")
        salva(d, fn); print("salvato", fn)
    else: print("Prova: nessun file modificato. Aggiungi --scrivi per salvare.")


if __name__ == "__main__": main()
