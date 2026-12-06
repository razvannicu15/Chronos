"""Lipește statele Cliopatria de coasta reală. Poligoanele lor au o coastă proprie, grosieră, care pe alocuri nu
ajunge la țărm. Pentru fiecare entitate adăugăm doar golul din fâșia de coastă (uscat la cel mult 8 km de țărm)
aflat la cel mult ~7 km de ea și neocupat de altă entitate din aceeași perioadă. Granițele existente nu se mișcă
(rămân comune cu vecinii); marginea dinspre mare e tăiată apoi exact pe coasta Natural Earth.
Folosire: clio_coast.py intrare.geojson fasie_coasta.geojson iesire.geojson"""
import json, math, sys
from shapely.geometry import shape, mapping
from shapely.strtree import STRtree
from shapely import affinity, make_valid
from shapely.ops import unary_union
src, band_f, out = sys.argv[1:4]
D = 7 / 111.0
bj = json.load(open(band_f))
geoms = [f["geometry"] for f in bj["features"]] if "features" in bj else bj.get("geometries", [bj])
band = []
for gg in geoms:
    g = make_valid(shape(gg)); band += list(getattr(g, "geoms", [g]))
band = [b for b in band if b.area > 0]
btree = STRtree(band)
d = json.load(open(src))
F = [f for f in d["features"] if f["geometry"]]
G = [make_valid(shape(f["geometry"])) for f in F]
T = [(f["properties"]["FromYear"], f["properties"]["ToYear"]) for f in F]
# corecturi de date: entități care lipsesc din Cliopatria într-un interval (teritoriul lor a fost pus în alt stat)
PATCH = [("Czechoslovakia", 1953, 1991)]  # Cehoslovacia lipsește 1969–1991 (apare în URSS)
for name, frm, to in PATCH:
    for i, f in enumerate(F):
        p = f["properties"]
        if p["Name"] == name and p["FromYear"] == frm:
            p["ToYear"] = to; T[i] = (frm, to)
            for j, h in enumerate(F):
                if j == i or not (T[j][0] <= to and frm <= T[j][1]): continue
                if G[j].intersects(G[i]) and G[j].intersection(G[i]).area > .3 * G[i].area:
                    G[j] = make_valid(G[j].difference(G[i])); h["geometry"] = mapping(G[j])
                    print("corectat:", h["properties"]["Name"], T[j], "fără", name)
tree = STRtree(G)
added = 0
for i, f in enumerate(F):
    g = G[i]; lat = g.centroid.y; k = max(math.cos(math.radians(lat)), .25)
    gb = affinity.scale(affinity.scale(g, xfact=k, origin=(0, 0)).buffer(D, 2), xfact=1 / k, origin=(0, 0))
    parts = [band[j] for j in btree.query(gb, predicate="intersects")]
    if not parts: continue
    ext = gb.intersection(unary_union(parts)).difference(g)
    if ext.is_empty: continue
    a, b = T[i]
    others = [G[j] for j in tree.query(ext, predicate="intersects") if j != i and T[j][0] <= b and a <= T[j][1]]
    if others: ext = ext.difference(unary_union(others))
    ext = make_valid(ext)
    keep = [p for p in getattr(ext, "geoms", [ext]) if p.geom_type == "Polygon" and p.area > 1e-5 and p.touches(g) or (p.geom_type == "Polygon" and p.area > 1e-5 and p.intersects(g.buffer(1e-6)))]
    if not keep: continue
    u = make_valid(unary_union([g] + keep))
    polys = [p for p in getattr(u, "geoms", [u]) if p.geom_type in ("Polygon", "MultiPolygon")]
    if polys:
        G[i] = unary_union(polys); f["geometry"] = mapping(G[i]); added += 1
    if i % 2000 == 0: print(i, "/", len(F), flush=True)
print(added, "entități lipite de coastă")
json.dump(d, open(out, "w"))
