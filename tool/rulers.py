"""Conducătorii entităților Cliopatria din Wikidata (șef de stat: P35, P39 pe funcții de șef de stat/monarh).
Scrie atlas/data/rulers.json: {Qid_entitate: [[început, sfârșit|null, Qid_persoană, nume_en, nume_ro, titlu_wiki_en], ...]}
Anii sunt cei istorici (fără anul 0, î.Hr. negativ). Dacă WDQS nu răspunde deloc, păstrează fișierul existent."""
import json, os, sys, time, urllib.parse, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wd_rules as wd

UA = "Chronos/1.0 (https://noraz.ro/apps; history atlas)"
ids = json.load(open("atlas/maps/clio/index.json"))["ids"]
OUT = "atlas/data/rulers.json"


def year(r, k):
    """Anul unui calificativ, cu precizie și calendar; secolul sau mileniul nu ajută la o domnie."""
    d = wd.parse(v(r, k), v(r, k + "p"), v(r, k + "c"))
    return d.y if d and d.prec >= wd.DECADE else None


def run(q):
    for t in range(3):
        try:
            req = urllib.request.Request("https://query.wikidata.org/sparql",
                data=urllib.parse.urlencode({"query": q, "format": "json"}).encode(),
                headers={"User-Agent": UA, "Accept": "application/sparql-results+json"})
            return json.load(urllib.request.urlopen(req, timeout=100))["results"]["bindings"]
        except Exception as e:
            print("  încercare", t + 1, str(e)[:120]); time.sleep(8)
    return None


def v(r, k):
    return r.get(k, {}).get("value", "")


STM = " ".join("OPTIONAL{?st pqv:%s ?%sv. ?%sv wikibase:timeValue ?%s; wikibase:timePrecision ?%sp; wikibase:timeCalendarModel ?%sc}"
               % (p, k, k, k, k, k) for p, k in (("P580", "s"), ("P582", "e")))
data, bad, lost = {}, 0, []
rows_all = []
N = 30
for i in range(0, len(ids), N):
    part = ids[i:i + N]
    q = ("SELECT ?pol ?pos ?p ?s ?sp ?sc ?e ?ep ?ec ?en ?ro ?mu ?a WHERE { VALUES ?pol { " + " ".join("wd:" + x for x in part) + " } "
         "{ ?pol p:P35 ?st. ?st ps:P35 ?p. " + STM + " } UNION "
         "{ ?pol wdt:P1906 ?pos. ?p p:P39 ?st. ?st ps:P39 ?pos. " + STM + " } UNION "
         "{ ?pos wdt:P1001 ?pol. ?pos wdt:P279* ?c. VALUES ?c { wd:Q116 wd:Q48352 } ?p p:P39 ?st. ?st ps:P39 ?pos. " + STM + " } "
         "?p wdt:P31 wd:Q5. OPTIONAL{?p rdfs:label ?en FILTER(lang(?en)='en')} OPTIONAL{?p rdfs:label ?ro FILTER(lang(?ro)='ro')} OPTIONAL{?p rdfs:label ?mu FILTER(lang(?mu)='mul')} "
         "OPTIONAL{?a schema:about ?p; schema:isPartOf <https://en.wikipedia.org/>} }")
    rows = run(q)
    if rows is None:
        bad += 1; lost += part; print("lot", i // N, "eșuat"); continue
    rows_all += rows
    print(i + len(part), "/", len(ids), "rânduri:", len(rows_all), flush=True)

# funcții generice („rege”, „împărat”) sunt legate greșit de mai multe state: le scoatem
pos_pol = {}
for r in rows_all:
    if v(r, "pos"):
        pos_pol.setdefault(v(r, "pos"), set()).add(v(r, "pol"))
# intervalele de existență ale entităților (din hărțile Cliopatria), ca să atribuim o funcție legată de câteva entități
# (ex. „Președinte al Mexicului” legat de mai multe state mexicane) doar entității active în timpul mandatului
import glob
RNG = {}
for f in glob.glob("atlas/maps/clio/c*.json"):
    t = json.load(open(f))
    for o in t["objects"].values():
        for g in o.get("geometries", []):
            pr = g.get("properties", {}); q = pr.get("Wikidata")
            if q:
                a_ = RNG.setdefault(q, [9999, -9999]); a_[0] = min(a_[0], pr.get("FromYear", 9999)); a_[1] = max(a_[1], pr.get("ToYear", -9999))
# jurisdicția (P1001) și subclasele fiecărei funcții: „sultan” sau „han” nu au jurisdicție și nu dovedesc un stat anume
juris, subclasses = {}, {}
plist = sorted(p.rsplit("/", 1)[1] for p in pos_pol)
for i in range(0, len(plist), 200):
    vals = " ".join("wd:" + x for x in plist[i:i + 200])
    for q in ("SELECT ?pos ?j WHERE { VALUES ?pos { " + vals + " } ?pos wdt:P1001 ?j }",
              "SELECT ?pos (COUNT(DISTINCT ?c) AS ?n) WHERE { VALUES ?pos { " + vals + " } ?c wdt:P279 ?pos } GROUP BY ?pos"):
        info = run(q)
        if info is None:
            print("funcțiile nu pot fi verificate – păstrez fișierul existent"); sys.exit(0)
        for r in info:
            k = v(r, "pos").rsplit("/", 1)[1]
            if v(r, "j"):
                juris.setdefault(k, set()).add(v(r, "j").rsplit("/", 1)[1])
            else:
                subclasses[k] = int(v(r, "n") or 0)
generic = {p for p, s_ in pos_pol.items() if len(s_) > 4}
multi = {p for p, s_ in pos_pol.items() if 1 < len(s_) <= 4}
print("funcții generice scoase:", len(generic), "; legate de 2-4 entități:", len(multi))
seen, wrong = set(), 0
for r in rows_all:
    if v(r, "pos") in generic:
        continue
    pol = v(r, "pol").rsplit("/", 1)[1]; p = v(r, "p").rsplit("/", 1)[1]
    s, e = year(r, "s"), year(r, "e")
    nm_en = v(r, "en") or v(r, "mu")   # din 2025 numele proprii pot fi doar în eticheta „mul”
    if s is None or not nm_en:
        continue
    rg = RNG.get(pol)
    if v(r, "pos") in multi and (not rg or s > rg[1] or (e is not None and e < rg[0]) or s < rg[0] - 1):
        continue
    if not wd.term_ok(pol, v(r, "pos").rsplit("/", 1)[-1], s, e, juris, subclasses, rg):
        wrong += 1
        continue
    k = (pol, p, s)
    if k in seen:
        continue
    seen.add(k)
    a = urllib.parse.unquote(v(r, "a").rsplit("/wiki/", 1)[1]).replace("_", " ") if v(r, "a") else ""
    data.setdefault(pol, []).append([s, e, p, nm_en, v(r, "ro") or (v(r, "mu") if not v(r, "en") else ""), a])

print("mandate din alte state scoase:", wrong)
if os.path.exists(OUT):
    before = json.load(open(OUT, encoding="utf-8"))
    for q in lost:      # lot fără răspuns: statele lui păstrează lista anterioară
        if q in before:
            data[q] = before[q]
    if bad > len(ids) // N // 2:
        print("prea multe loturi eșuate – păstrez fișierul existent"); sys.exit(0)
    old = sum(len(x) for x in before.values())
    if sum(len(x) for x in data.values()) < .7 * old:
        print("prea puține domnii față de", old, "– păstrez fișierul existent"); sys.exit(0)

for pol, L in data.items():
    L.sort(key=lambda x: (x[0], x[2]))
    # sfârșit lipsă = începutul următorului (dacă e după început)
    for j, x in enumerate(L):
        if x[1] is None:
            nxt = next((y[0] for y in L[j + 1:] if y[0] > x[0]), None)
            x[1] = nxt
    data[pol] = L[:1500]
json.dump(data, open(OUT, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(data), "entități,", sum(len(x) for x in data.values()), "domnii,", os.path.getsize(OUT) // 1024, "KB")

try:
    import clean_rulers
    clean_rulers.main(online=True)
except Exception as e:
    print('curățare omisă:', e)
