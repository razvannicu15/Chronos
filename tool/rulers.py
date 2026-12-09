"""Conducătorii entităților Cliopatria din Wikidata (șef de stat: P35, P39 pe funcții de șef de stat/monarh).
Scrie atlas/data/rulers.json: {Qid_entitate: [[început, sfârșit|null, Qid_persoană, nume_en, nume_ro, titlu_wiki_en], ...]}
Anii sunt cei istorici (fără anul 0, î.Hr. negativ). Dacă WDQS nu răspunde deloc, păstrează fișierul existent."""
import json, os, sys, time, urllib.parse, urllib.request
UA = "Chronos/1.0 (https://noraz.ro/apps; history atlas)"
ids = json.load(open("atlas/maps/clio/index.json"))["ids"]
OUT = "atlas/data/rulers.json"


def year(s):
    if not s:
        return None
    neg = s.startswith("-")
    t = s[1:] if neg else s
    try:
        y = int(t.split("-", 1)[0])
    except ValueError:
        return None
    if neg:
        return -y - 1 if y else -1
    return y if y else -1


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


STM = "OPTIONAL{?st pq:P580 ?s} OPTIONAL{?st pq:P582 ?e}"
data, bad = {}, 0
rows_all = []
N = 30
for i in range(0, len(ids), N):
    part = ids[i:i + N]
    q = ("SELECT ?pol ?pos ?p ?s ?e ?en ?ro ?a WHERE { VALUES ?pol { " + " ".join("wd:" + x for x in part) + " } "
         "{ ?pol p:P35 ?st. ?st ps:P35 ?p. " + STM + " } UNION "
         "{ ?pol wdt:P1906 ?pos. ?p p:P39 ?st. ?st ps:P39 ?pos. " + STM + " } UNION "
         "{ ?pos wdt:P1001 ?pol. ?pos wdt:P279* ?c. VALUES ?c { wd:Q116 wd:Q48352 } ?p p:P39 ?st. ?st ps:P39 ?pos. " + STM + " } "
         "OPTIONAL{?p rdfs:label ?en FILTER(lang(?en)='en')} OPTIONAL{?p rdfs:label ?ro FILTER(lang(?ro)='ro')} "
         "OPTIONAL{?a schema:about ?p; schema:isPartOf <https://en.wikipedia.org/>} }")
    rows = run(q)
    if rows is None:
        bad += 1; print("lot", i // N, "eșuat"); continue
    rows_all += rows
    print(i + len(part), "/", len(ids), "rânduri:", len(rows_all), flush=True)

# funcții generice („rege”, „împărat”) sunt legate greșit de mai multe state: le scoatem
pos_pol = {}
for r in rows_all:
    if v(r, "pos"):
        pos_pol.setdefault(v(r, "pos"), set()).add(v(r, "pol"))
generic = {p for p, s_ in pos_pol.items() if len(s_) > 1}
print("funcții generice scoase:", len(generic))
seen = set()
for r in rows_all:
    if v(r, "pos") in generic:
        continue
    pol = v(r, "pol").rsplit("/", 1)[1]; p = v(r, "p").rsplit("/", 1)[1]
    s = year(v(r, "s"))
    if s is None or not v(r, "en"):
        continue
    k = (pol, p, s)
    if k in seen:
        continue
    seen.add(k)
    a = urllib.parse.unquote(v(r, "a").rsplit("/wiki/", 1)[1]).replace("_", " ") if v(r, "a") else ""
    data.setdefault(pol, []).append([s, year(v(r, "e")), p, v(r, "en"), v(r, "ro"), a])

if bad > len(ids) // N // 2 and os.path.exists(OUT):
    print("prea multe loturi eșuate – păstrez fișierul existent"); sys.exit(0)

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
