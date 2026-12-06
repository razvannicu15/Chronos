"""Împarte poligoanele Cliopatria în felii de 100 de ani și scrie indexul (secole, ani de schimbare, Wikidata)."""
import json, math, os, sys, collections
src, outdir, index = sys.argv[1:4]
B = 100
os.makedirs(outdir, exist_ok=True)
d = json.load(open(src))
ch = collections.defaultdict(list); chg = set(); ids = set()
for f in d["features"]:
    p = f["properties"]
    if not f["geometry"]: continue
    # entitățile între paranteze sunt „umbrele” (imperii compuse) peste membrii lor: nu le desenăm,
    # dar membrii păstrează numele umbrelei în MemberOf
    if p["Name"].startswith("("): continue
    p["MemberOf"] = (p.get("MemberOf") or "").strip("()")
    a, b = p["FromYear"], p["ToYear"]
    chg.add(a); chg.add(b + 1); ids.add(p["Wikidata"])
    if p["Wikipedia"] == p["Name"]: p["Wikipedia"] = ""     # economisim: gol = același cu Name
    for c in range(math.floor(a / B), math.floor(b / B) + 1):
        ch[c].append(f)
for c, fs in ch.items():
    json.dump({"type": "FeatureCollection", "features": fs}, open(f"{outdir}/c{c}.geojson", "w"))
json.dump({"step": B, "chunks": sorted(ch), "changes": sorted(chg), "ids": sorted(ids),
           "source": "Cliopatria (Seshat Global History Databank), CC BY 4.0"}, open(index, "w"), separators=(",", ":"))
print(len(ch), "felii,", len(chg), "ani de schimbare,", len(ids), "entități")
