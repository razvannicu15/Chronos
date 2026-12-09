"""Curăță atlas/data/rulers.json de zgomotul din Wikidata (rulează după rulers.py / explore.py).
- scoate consoartele (soții de monarhi) și funcțiile colective/neclare
- scoate domniile imposibile (sfârșit înainte de început, durată prea mare)
Cu acces la WDQS verifică și consoartele după gen + P26 (soț/soție în aceeași listă)."""
import json, re, sys, time, urllib.parse, urllib.request
P = "atlas/data/rulers.json"
# entități cu liste colective sau amestecate (consilii, căpitani-regenți, funcționari imperiali etc.)
DROP_POL = {"Q39", "Q901974", "Q12548", "Q238"}
KEEP_LONG = {"Q379576", "Q7742"}       # Sobhuza II, Ludovic XIV – domnii reale de peste 80 de ani
CONSORT = re.compile(r"^(Queen|Empress|Princess|Duchess|Archduchess|Prince consort|King consort)\b")
NUM = re.compile(r"\b(I|II|III|IV|V|VI|VII|VIII|IX|X|XI|XII|XIII|XIV|XV|XVI)\b")


FEM = re.compile(r"^(Maria|Mary|Irene|Bertha|Catherine|Eudokia|Eudoxia|Euphrosyne|Agnes|Anna|Anne|Helena|Sophia|Sophie|Elizabeth|Isabella|Eleanor|Margaret|Margarita|Constance|Adelaide|Matilda|Judith|Richilde|Gisela|Kunigunde|Beatrice|Blanche|Berengaria|Joan of|Joan, |Jeanne|Louise|Charlotte|Caroline|Augusta|Amalie|Alexandra|Olga|Eudocia|Zoe|Theodora|Empress|Queen|Princess|Duchess)\b")
REAL_F = re.compile(r"^(Elizabeth I|Elizabeth II|Victoria|Mary I|Mary II|Mary, Queen|Anne,|Anne of Great|Isabella I|Isabella II|Maria Theresa|Maria I|Maria II|Catherine II|Catherine the Great|Catherine I|Anna Ivanovna|Anna of Russia|Elizabeth of Russia|Elizabeth Petrovna|Joanna|Joan I|Jadwiga|Theodora|Zoe|Cleopatra|Hatshepsut|Wu Zetian|Margaret I|Matilda,|Empress Matilda|Christina|Eleonora|Ulrika|Wilhelmina|Juliana|Beatrix|Margrethe|Tamar|Jeanne III|Joan of Navarre|Blanche of Castile|Zenobia|Nzinga|Ranavalona|Liliuokalani|Salote|Pomare|Emma|Maria Christina)")


def wdqs(q):
    try:
        req = urllib.request.Request("https://query.wikidata.org/sparql",
            data=urllib.parse.urlencode({"query": q, "format": "json"}).encode(),
            headers={"User-Agent": "Chronos/1.0 (https://noraz.ro/apps)", "Accept": "application/sparql-results+json"})
        return json.load(urllib.request.urlopen(req, timeout=60))["results"]["bindings"]
    except Exception as e:
        print("  WDQS indisponibil:", str(e)[:100]); return None


def main(online=True):
    D = json.load(open(P, encoding="utf-8"))
    n0 = sum(len(v) for v in D.values())
    for q in DROP_POL:
        D.pop(q, None)
    spouse = {}
    if online:
        ps = sorted({x[2] for L in D.values() for x in L})
        for i in range(0, len(ps), 300):
            rows = wdqs("SELECT ?p ?sp WHERE { VALUES ?p { " + " ".join("wd:" + x for x in ps[i:i + 300]) +
                        " } ?p wdt:P21 wd:Q6581072; wdt:P26 ?sp }")
            if rows is None:
                break
            for r in rows:
                spouse.setdefault(r["p"]["value"].rsplit("/", 1)[1], set()).add(r["sp"]["value"].rsplit("/", 1)[1])
    out = {}
    for pol, L in D.items():
        ids = {x[2]: x for x in L}
        keep = []
        gone = []
        for x in L:
            s, e, p, en = x[0], x[1], x[2], x[3]
            if e is not None and (e < s or (e - s > 80 and p not in KEEP_LONG)):
                continue
            if s > 2026:
                continue
            if CONSORT.match(en or "") and any(y is not x and y[2] != p and y[0] <= (e if e is not None else 9999) and (y[1] is None or y[1] >= s) for y in L):
                gone.append(x); continue
            # soție a unui conducător din aceeași listă, fără număr de domnie în nume => consoartă
            sp = spouse.get(p)
            if sp and not NUM.search(en or ""):
                if any(h in ids and ids[h][0] <= (e if e is not None else 9999) and (ids[h][1] is None or ids[h][1] >= s) for h in sp):
                    gone.append(x); continue
            if FEM.match(en or "") and not REAL_F.match(en or "") and e is not None and any(
                    y is not x and y[2] != p and not FEM.match(y[3] or "") and y[0] <= s + (e - s) * .3 and (y[1] is None or y[1] >= e - (e - s) * .3) for y in L):
                gone.append(x); continue
            keep.append(x)
        # „sfârșit = începutul următorului” fusese calculat și din consoarte: prelungim monarhul până unde se termina consoarta
        for g in gone:
            for y in keep:
                if y[1] == g[0] and y[0] < g[0] and not any(z is not y and z[0] >= y[1] for z in keep):
                    y[1] = g[1]
        # intrare „de anul curent” apărută doar ca început al următorului (ex. un rege mort de mult): o scoatem și prelungim predecesorul
        keep.sort(key=lambda x: (x[0], x[2]))
        for x in list(keep):
            if x[0] >= 2026 and x[1] is None:
                pr = [y for y in keep if y is not x and y[1] == x[0]]
                if pr:
                    keep.remove(x)
                    for y in pr:
                        y[1] = None
        if keep:
            out[pol] = keep
    # completări manuale pentru goluri din Wikidata (Evul Mediu): tool/rulers_manual.json
    man = json.load(open(P.replace("atlas/data/rulers.json", "tool/rulers_manual.json"), encoding="utf-8"))
    for pol, names in man.get("drop_names", {}).items():
        out[pol] = [x for x in out.get(pol, []) if x[3] not in names]
    for pol, names in man.get("drop", {}).items():
        out[pol] = [x for x in out.get(pol, []) if x[3] not in names]
    for pol, d in man.get("end", {}).items():
        for x in out.get(pol, []):
            if x[3] in d and (x[1] is None or x[1] > d[x[3]]):
                x[1] = d[x[3]]
    for pol, L in man["add"].items():
        if L:
            have = {(x[3], x[0]) for x in out.get(pol, [])}
            out[pol] = sorted(out.get(pol, []) + [x for x in L if (x[3], x[0]) not in have or pol == "Q12548"], key=lambda x: (x[0], x[2]))
    json.dump(out, open(P, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    MP = P.replace("rulers.json", "rulers_meta.json")
    try:
        meta = json.load(open(MP, encoding="utf-8"))
        for pol, ll in man.get("cap", {}).items():
            if not meta["cap"].get(pol):
                meta["cap"][pol] = [[ll[0], ll[1], None, None]]
        json.dump(meta, open(MP, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    except Exception as e:
        print("meta:", e)
    print("curățare conducători:", n0, "→", sum(len(v) for v in out.values()))


if __name__ == "__main__":
    main(online="--offline" not in sys.argv)
