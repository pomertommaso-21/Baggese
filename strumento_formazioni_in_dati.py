"""Aggiunge presenze e cartellini dalle formazioni lette con strumento_leggi_formazioni.js.
Uso: python3 strumento_formazioni_in_dati.py righe-formazioni.txt <file del girone .json> [--scrivi]
- Formazione: in matches[].lineup = {"h": [id...], "a": [id...], "src": "tc"} (titolari + entrati dalla panchina).
- Presenze: +1 nei totali del giocatore (players[].tc.pres) per ogni partita giocata. Le partite già contate sono
  in "lineupPres" del file (per squadra: "m13_4:h", "m13_4:a"), così rilanciare non conta due volte e, se una
  squadra pubblica la formazione più tardi, rileggendo la partita si contano solo le sue presenze. Quando si rileggono le rose (totali di Tuttocampo)
  i totali vengono sostituiti e il conteggio riparte da lì.
- Cartellini: AMMONITI ed ESPULSI del tabellino in matches[].cards (i totali dell'app li contano dalle partite).
I nomi del tabellino sono "N. Cognome": si cercano tra i giocatori della squadra per cognome e iniziale.
Chi non si trova (giocatore nuovo, nome scritto diverso) viene elencato e non contato."""
import json, sys
from aggiorna_dati import Book, norm

def main():
    righe, fn = sys.argv[1], sys.argv[2]; scrivi = "--scrivi" in sys.argv
    d = json.load(open(fn)); book = Book(d)
    T, F, C = {}, {}, {}
    for ln in open(righe, encoding="utf-8"):
        f = ln.rstrip("\n").split("|")
        if f[0] == "T": T[f[2]] = f
        elif f[0] == "F": F.setdefault(f[1], []).append(f)
        elif f[0] in ("Y", "X"): C.setdefault(f[1], []).append(f)
    def team(nm):
        try: return book.team(nm)
        except SystemExit: return None
    def find(tid, nm):
        n = norm(nm).replace(".", ". ").split(); n = [w for w in n if w]
        ini = n[0][0] if len(n) > 1 and len(n[0].rstrip(".")) == 1 else None
        sur = " ".join(n[1:] if ini else n).replace(". ", " ").strip()
        c = [p for p in d["players"] if p["teamId"] == tid and (" " + norm(p["name"]) + " ").find(" " + sur + " ") >= 0]
        if ini and len(c) > 1: c = [p for p in c if any(w.startswith(ini) for w in norm(p["name"]).split() if w not in sur.split())]
        if not c and ini and len(sur.split()) > 1 and len(sur.split()[0]) > 3:   # "A. Llamas Acuna" -> Llamas Andrés
            c = [p for p in d["players"] if p["teamId"] == tid and norm(p["name"]).split()[0] == sur.split()[0]
                 and any(w.startswith(ini) for w in norm(p["name"]).split()[1:])]
        return c[0]["id"] if len(c) == 1 else None
    done = set(d.get("lineupPres", [])); P = {p["id"]: p for p in d["players"]}
    pres_add, nuovi, mancanti, cart = 0, [], [], 0
    for key, t in T.items():
        N, h, a = t[1], t[3], t[4]; th, ta = team(h), team(a)
        m = next((x for x in d["matches"] if str(x.get("round")) == str(N) and {x["homeId"], x["awayId"]} == {th, ta}), None)
        if not m: mancanti.append(f"{N}ª {h}–{a}: partita non trovata"); continue
        if m.get("hg") in ("", None): continue
        if key not in F: mancanti.append(f"{N}ª {h}–{a}: formazioni non pubblicate")
        lu = {"h": [], "a": [], "src": "tc"}; lett = {}
        for f in F.get(key, []):
            tid = team(f[3])
            if tid not in (m["homeId"], m["awayId"]): mancanti.append(f"{N}ª {h}–{a}: squadra del tabellino non riconosciuta «{f[3]}»"); continue
            side = "h" if tid == m["homeId"] else "a"; lett.setdefault(norm(f[3])[:1].upper(), set()).add(tid)
            for nm in [x for x in (f[4].split(";") + f[5].split(";")) if x.strip()]:
                pid = find(tid, nm)
                if pid and pid not in lu[side]: lu[side].append(pid)
                else: nuovi.append(f"{tname(d, tid)}: {nm}")
        if key in F: m["lineup"] = lu
        cards = []
        for c in C.get(key, []):
            tids = lett.get(c[4][:1].upper(), set()); pid = None
            for tid in tids: pid = pid or find(tid, c[3])
            if not pid:
                for tid in (m["homeId"], m["awayId"]): pid = pid or find(tid, c[3])
            if pid: cards.append({"playerId": pid, "type": "r" if c[0] == "X" else "y", "src": "tc"})
            else: nuovi.append(f"cartellino non abbinato: {c[3]} ({c[4]})")
        m["cards"] = [x for x in (m.get("cards") or []) if x.get("src") != "tc"] + cards; cart += len(cards)
        if key in F and m["id"] not in done:   # "m13_4" = partita già contata per intero (vecchio modo)
            for side in ("h", "a"):            # "m13_4:h" = contata solo la squadra di casa: l'altra si conta quando pubblica la formazione
                if not lu[side] or f"{m['id']}:{side}" in done: continue
                for pid in set(lu[side]):
                    t2 = P[pid].setdefault("tc", {}); t2["pres"] = (t2.get("pres") or 0) + 1; pres_add += 1
                done.add(f"{m['id']}:{side}")
    d["lineupPres"] = sorted(done)
    print(f"presenze aggiunte: {pres_add} · cartellini: {cart}")
    if mancanti: print("mancano:\n  " + "\n  ".join(mancanti))
    if nuovi: print(f"nomi non trovati in rosa ({len(nuovi)}):\n  " + "\n  ".join(nuovi))
    if scrivi:
        from datetime import datetime, timezone
        d["updatedAt"] = datetime.now(timezone.utc).isoformat()
        json.dump(d, open(fn, "w"), ensure_ascii=False, indent=1); print("salvato", fn)
    else: print("Prova: nessun file modificato. Aggiungi --scrivi per salvare.")

def tname(d, tid): return next((t["name"] for t in d["teams"] if t["id"] == tid), tid)

if __name__ == "__main__": main()
