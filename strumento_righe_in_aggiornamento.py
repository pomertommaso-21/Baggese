# Righe lette da Tuttocampo (M/S/C) -> aggiornamenti per aggiorna_dati.py, uno per giornata.
# Uso da solo: python3 strumento_righe_in_aggiornamento.py righe.txt <codice> <cartella> [--adesso 2026-12-13T19:05]
# (di solito lo usa strumento_aggiorna.py applica)
import sys, json, re
import datetime as dt
from zoneinfo import ZoneInfo

ROMA = ZoneInfo('Europe/Rome')
MESI = {'GENNAIO': 1, 'FEBBRAIO': 2, 'MARZO': 3, 'APRILE': 4, 'MAGGIO': 5, 'GIUGNO': 6, 'LUGLIO': 7, 'AGOSTO': 8, 'SETTEMBRE': 9, 'OTTOBRE': 10, 'NOVEMBRE': 11, 'DICEMBRE': 12}


def data(s):
    m = re.match(r'(\d+)\s+([A-Z]+)', s or '')
    if not m: return None
    mo = MESI[m.group(2)]; y = 2026 if mo >= 8 else 2027
    return f'{y}-{mo:02d}-{int(m.group(1)):02d}'


def adesso(argv=()):
    argv = list(argv)
    return (dt.datetime.fromisoformat(argv[argv.index('--adesso') + 1]).replace(tzinfo=ROMA)
            if '--adesso' in argv else dt.datetime.now(ROMA))


def in_corso(p, ora_attuale):
    """Le partite iniziate da meno di 2 ore potrebbero essere ancora in corso."""
    return bool(p.get('data') and p.get('ora')) and \
        dt.datetime.fromisoformat(p['data'] + 'T' + p['ora']).replace(tzinfo=ROMA) + dt.timedelta(hours=2) > ora_attuale


def riga_partita(l):
    """M|giornata|data|ora|casa gol|gol ospite|chiave -> (giornata, partita, gol casa, gol ospite, chiave)"""
    _, r, d, ora, c, o, k = l.split('|')
    c = re.sub(r'\s+-\s+(RINVIATA|SOSPESA|ANNULLATA)$', ' -', c, flags=re.I)   # partita rinviata: nessun risultato
    mh = re.match(r'(.*?)\s+(\d+|-)$', c); ma = re.match(r'^(\d+|-)\s+(.*)$', o)
    p = {'casa': mh.group(1), 'ospite': ma.group(2)}
    if data(d): p['data'] = data(d)
    if re.match(r'^\d{1,2}:\d{2}$', ora): p['ora'] = ora
    return int(r), p, mh.group(2), ma.group(1), k


def costruisci(righe, code, ora_attuale=None):
    """Torna (aggiornamenti, partite in corso). La classifica va con la giornata giocata più recente; se una partita
    è forse ancora in corso non si carica né lei né la classifica (che la conterebbe già): la prende il ricontrollo dopo."""
    ora_attuale = ora_attuale or adesso()
    L = [l.strip() for l in righe if l.strip()]
    S = {l.split('|')[1]: l.split('|', 2)[2] for l in L if l.startswith('S|')}
    byr, corso = {}, []
    for l in L:
        if not l.startswith('M|'): continue
        r, p, gh, gv, k = riga_partita(l)
        if gh != '-' and gv != '-' and in_corso(p, ora_attuale):
            corso.append(f"{p['casa']} {gh}-{gv} {p['ospite']} (iniziata alle {p['ora']})"); gh = gv = '-'
        if gh != '-' and gv != '-':
            p['gol_casa'] = int(gh); p['gol_ospite'] = int(gv)
            if S.get(k): p['marcatori'] = re.sub(r'\.\s+Da segnalare.*$', '.', S[k])
        byr.setdefault(r, []).append(p)
    C = []
    for i, l in enumerate([l for l in L if l.startswith('C|')]):
        c = l.split('|')[1:]
        # celle: pos | (vuota) | squadra | pt | g | v | n | p | gf | gs | dr
        name = re.sub(r'\s*\(-\d+\)\s*$', '', c[2]); nums = c[3:10]
        C.append({'squadra': name, 'pos': i + 1, 'pt': int(nums[0]), 'g': int(nums[1]), 'v': int(nums[2]), 'n': int(nums[3]), 'p': int(nums[4]), 'gf': int(nums[5]), 'gs': int(nums[6])})
    if corso: C = []
    giocate = [r for r in byr if any('gol_casa' in p for p in byr[r])]
    out = []
    for r in sorted(byr):
        up = {'girone': code, 'giornata': r, 'partite': byr[r]}
        if C and giocate and r == max(giocate): up['classifica'] = C
        out.append(up)
    return out, corso


if __name__ == '__main__':
    src, code, outdir = sys.argv[1], sys.argv[2], sys.argv[3]
    ups, corso = costruisci(open(src, encoding='utf-8').read().splitlines(), code, adesso(sys.argv))
    if corso:
        print('ATTENZIONE, forse ancora in corso (non caricate, e niente classifica):\n  ' + '\n  '.join(corso))
    for up in ups:
        r = up['giornata']
        json.dump(up, open(f'{outdir}/agg-{code}-{r}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(f'{outdir}/agg-{code}-{r}.json', len(up['partite']), 'partite,', sum(1 for p in up['partite'] if 'gol_casa' in p), 'giocate')
