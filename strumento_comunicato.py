"""Squalificati e diffidati dai comunicati ufficiali: Delegazione di Milano (gironi O e P di Seconda e C di Terza) e regionali, CRL (Prima A, B e G).
Uso: python3 strumento_comunicato.py righe.txt [--scrivi]
Il file è quello dato da RIGHECU() di strumento_leggi_comunicati.js:
  @28 2026-12-23                       numero e data del comunicato
  S 2026-12-20 S3: NOME(SQUADRA); ...  campionato (S Seconda, T Terza, PA PB PG Prima), data della gara, provvedimento
I comunicati regionali hanno "CRL" in fondo alla prima riga (@64 2026-12-23 CRL): la numerazione è diversa da quella di Milano.
Provvedimenti: S3 squalifica per 3 gare; R1 una gara per somma di ammonizioni; F2027-03-18 squalifica fino a quel giorno; D ammonizione con diffida.
Nei dati del girone finiscono in
  disciplina = {"letti": [numeri], "n": ultimo, "data": "...", "v": [{"p": giocatore, "t": squadra, "cu": numero, "d": data gara,
                "k": "sq"|"dif", "n": gare | "al": data di fine, "rec": 1 se per somma di ammonizioni}]}
Rileggere un comunicato sostituisce le sue righe: non si conta due volte. Le gare che restano le conta l'app dalle partite giocate.
Le squadre degli altri gironi (Terza A e B) si saltano. I ricorsi accolti vanno guardati a mano (CORTECU)."""
import json, re, sys
import aggiorna_dati as A
from aggiorna_dati import norm

CAT = {"S": ("O", "SP"), "T": ("TC",), "PA": ("PA",), "PB": ("PB",), "PG": ("PG",)}
MILANO, CRL = ("O", "SP", "TC"), ("PA", "PB", "PG")


# stesso giocatore, scritto diverso nella rosa di Tuttocampo (controllati a mano)
ALIAS = {"ABDELGHANY AHMED MOHAMED M": "Abdelghany momo", "DEODATO SILVA PERE HIARLEY": "Deotado Pereira Hiarley",
         "BEL MAGTOUF AIMEN": "Bel Magtof Aimen", "KALLEY ALIEU": "Kelly Alieu",
         "TRAORE MAMOUDOU": "Traore Mamadou", "MARIENI SIMONE": "Mariani Simone", "AWOGNI KAKOUTCHI JAURE": "Awogni Falco Jaure"}


def giocatore(d, tid, nome):
    """Il comunicato scrive tutti i nomi (e taglia i più lunghi): basta che quelli della rosa ci siano tutti, o viceversa."""
    w = norm(ALIAS.get(nome, nome)).split(); L = [(p, norm(p["name"]).split()) for p in d["players"] if p["teamId"] == tid]
    for prova in (lambda q: set(q) == set(w), lambda q: set(q) <= set(w) or set(w) <= set(q),
                  lambda q: all(any(x.startswith(y) or y.startswith(x) for y in w if len(y) > 3) for x in q),
                  lambda q: "".join(sorted(q)) == "".join(sorted(w)) or "".join(q) == "".join(w)):
        c = [p for p, q in L if q and prova(q)]
        if len(c) == 1: return c[0]["id"]
        if c: return None
    return None


VUOTE = set("calcio football club sport sporting citta polisportiva pol asd ssd usd aics fcd acd gsd arl societa sportiva dilettantistica milano".split())


def parole(nome):
    s = re.sub(r"\b(?:[A-Z]\.){2,}[A-Z]?\b\.?", lambda m: m[0].replace(".", ""), nome.upper()).lower()
    return {w for w in re.sub(r"[^a-z0-9à-ý]+", " ", s).split() if len(w) >= 3}


def squadra(D, codici, nome):
    """(girone, squadra) con più parole in comune: le parole che dicono qualcosa valgono, quelle di tutti (calcio, milano...) contano poco."""
    if "MARIA REGINA" in nome: nome = "POLISPORTIVA OMR"
    if "OR.PA.S" in nome: nome = "ORPAS"
    w = parole(nome); voti = []
    for c in codici:
        for t in D[c]["teams"]:
            q = parole(t["name"]); com = w & q; forti = {x for x in com if x not in VUOTE and not x.isdigit()}
            if forti: voti.append((len(forti) * 10 + len(com) - len((w ^ q) - VUOTE) * 2, c, t["id"]))
    voti.sort(reverse=True)
    if not voti or (len(voti) > 1 and voti[0][0] == voti[1][0]): return None, None
    return voti[0][1], voti[0][2]


def applica(D, testo):
    persi, rep = [], {}
    for blocco in re.split(r"(?m)^(?=@)", testo):
        m = re.match(r"@(\d+) (\S+)( CRL)?", blocco)
        if not m: continue
        n, data = int(m[1]), m[2]
        for d in (D[c] for c in (CRL if m[3] else MILANO) if c in D):
            x = d.setdefault("disciplina", {"letti": [], "v": []}); x["v"] = [v for v in x["v"] if v["cu"] != n]; x["letti"] = sorted(set(x["letti"]) | {n})
            if n >= x.get("n", 0): x.update(n=n, data=data)
        for l in blocco.splitlines()[1:]:
            m = re.match(r"(S|T|P[ABG]) (\S+) (?:([SR])(\d+)|F(\S+)|(D)): (.*)", l)
            if not m: persi.append("riga non capita: " + l); continue
            v = {"k": "dif"} if m[6] else {"k": "sq", "al": m[5]} if m[5] else {"k": "sq", "n": int(m[4]), **({"rec": 1} if m[3] == "R" else {})}
            for nome, sq in re.findall(r"([^;()]+)\(([^()]+)\)", m[7]):
                c, t = squadra(D, [c for c in CAT[m[1]] if c in D], sq); nome = nome.strip()
                if not c:
                    if m[1] != "T": persi.append(f"squadra non trovata: {nome} ({sq})")
                    continue
                pid = giocatore(D[c], t, nome)
                if not pid: persi.append(f"{n}, {c}: non in rosa {nome} ({sq}) {m[2]} {m[3] or ''}{m[4] or m[5] or m[6]}")
                D[c]["disciplina"]["v"].append({**({"p": pid} if pid else {"nome": nome.title()}), "t": t, "cu": n, "d": m[2], **v}); rep[c] = rep.get(c, 0) + 1
    for d in D.values():
        if "disciplina" in d: d["disciplina"]["v"].sort(key=lambda v: (v["d"], v["cu"]))
    return rep, persi


if __name__ == "__main__":
    a = [x for x in sys.argv[1:] if not x.startswith("--")]
    if not a: raise SystemExit(__doc__)
    D = {c: json.load(open(A.GIRONI[c], encoding="utf-8")) for c in MILANO + CRL}
    rep, persi = applica(D, "\n".join(open(f, encoding="utf-8").read() for f in a))
    print("Provvedimenti: " + ", ".join(f"{c} {k}" for c, k in rep.items())); print("\n".join(persi))
    if "--scrivi" in sys.argv:
        import datetime as dt
        for c, d in D.items():
            if not rep.get(c): continue
            d["updatedAt"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
            json.dump(d, open(A.GIRONI[c], "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
        print("Scritto.")
