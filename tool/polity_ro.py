"""Etichete românești pentru entitățile Cliopatria (Wikidata), rulat în CI înainte de build.
Scrie atlas/data/polity_ro.json: {Qid: [eticheta_ro, titlu_wiki_ro]}. Dacă WDQS nu răspunde, păstrează fișierul existent."""
import json, sys, time, urllib.parse, urllib.request
idx = json.load(open("atlas/maps/clio/index.json"))
ids = idx["ids"]; out = {}
UA = "Chronos/1.0 (https://noraz.ro/apps; history atlas)"
for i in range(0, len(ids), 400):
    part = ids[i:i + 400]
    q = ("SELECT ?i ?l ?a WHERE { VALUES ?i { " + " ".join("wd:" + x for x in part) + " } "
         "OPTIONAL{?i rdfs:label ?l FILTER(lang(?l)='ro')} "
         "OPTIONAL{?a schema:about ?i; schema:isPartOf <https://ro.wikipedia.org/>} }")
    for t in range(3):
        try:
            req = urllib.request.Request("https://query.wikidata.org/sparql",
                data=urllib.parse.urlencode({"query": q, "format": "json"}).encode(),
                headers={"User-Agent": UA, "Accept": "application/sparql-results+json"})
            rows = json.load(urllib.request.urlopen(req, timeout=60))["results"]["bindings"]
            break
        except Exception as e:
            print("încercare", t + 1, e); time.sleep(5)
    else:
        print("WDQS indisponibil – păstrez polity_ro.json existent"); sys.exit(0)
    for r in rows:
        q_ = r["i"]["value"].rsplit("/", 1)[1]
        l = r.get("l", {}).get("value", "")
        a = urllib.parse.unquote(r["a"]["value"].rsplit("/wiki/", 1)[1]).replace("_", " ") if "a" in r else ""
        if l or a: out[q_] = [l, a]
json.dump(out, open("atlas/data/polity_ro.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print(len(out), "etichete RO din", len(ids))
