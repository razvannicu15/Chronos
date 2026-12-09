#!/usr/bin/env python3
"""Adaugă în atlas/maps/clio/c*.json statele din OpenHistoricalMap (CC0) doar acolo unde Cliopatria are goluri.
Intrare: /tmp/ohm/ohm_africa.json (tool/ohm_fetch.py). Idempotent: ștergem întâi intrările MemberOf=="OHM"."""
import json, sys
from shapely.geometry import Polygon, MultiPolygon, LineString
from shapely.ops import unary_union, polygonize, linemerge
from shapely.geometry.polygon import orient
sys.path.insert(0, "/tmp")
CL = "atlas/maps/clio/"
def load(fn):
    t = json.load(open(fn)); sc, tr = t["transform"]["scale"], t["transform"]["translate"]
    arcs = []
    for a in t["arcs"]:
        x = y = 0; p = []
        for dx, dy in a:
            x += dx; y += dy; p.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        arcs.append(p)
    def ring(idx):
        r = []
        for i in idx:
            a = arcs[i] if i >= 0 else arcs[~i][::-1]
            r += a if not r else a[1:]
        return r
    out = []
    for g in list(t["objects"].values())[0]["geometries"]:
        if (g.get("properties") or {}).get("MemberOf") == "OHM": continue
        ps = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"] if g["type"] == "MultiPolygon" else []
        polys = []
        for pa in ps:
            try: polys.append(Polygon(ring(pa[0]), [ring(h) for h in pa[1:]]).buffer(0))
            except Exception: pass
        out.append((g["properties"], unary_union(polys) if polys else Polygon()))
    return t, out
def build(rel):
    def lines(role): return [LineString(m["geom"]) for m in rel["members"] if m["role"] == role and len(m["geom"]) > 1]
    o = lines("outer") or lines("")
    if not o: return None
    try:
        outer = unary_union(list(polygonize(unary_union(o))))
        inner = unary_union(list(polygonize(unary_union(lines("inner"))))) if lines("inner") else None
        g = outer.difference(inner) if inner is not None and not inner.is_empty else outer
        g = g.buffer(0)
        return g if not g.is_empty and g.area > 0.05 else None
    except Exception: return None
import glob, gc
feats = []; seen = set(); tot = 0
for fn in sorted(glob.glob("/tmp/ohm/ohm_*.json")):
    for r in json.load(open(fn)):
        tot += 1
        if r["id"] in seen: continue
        seen.add(r["id"]); g = build(r); r.pop("members", None)
        if g is not None: feats.append({**r, "g": g.simplify(0.01)})
    gc.collect()
print(len(feats), "poligoane valide din", tot)
feats.sort(key=lambda f: (f["lvl"], -f["g"].area))
cache = {}
def cu(y):
    c = y // 100
    if c not in cache: cache[c] = load(f"{CL}c{c}.json")[1]
    return unary_union([g for p, g in cache[c] if p["FromYear"] <= y <= p["ToYear"] and not g.is_empty])
accepted = []; CU = {}
for f in feats:
    a, b = max(f["a"], -3400), min(f["b"], 1913)
    if a > b: continue
    st = 25 if a >= 1000 else 50
    ys = sorted(set(list(range(a - a % st + (st if a % st else 0), b + 1, st)) + [a, b]))
    ok = []
    for y in ys:
        if y not in CU: CU[y] = cu(y)
        cov = f["g"].intersection(CU[y]).area / f["g"].area
        if cov < .35:
            oth = unary_union([x["g"] for x in accepted if x["from"] <= y <= x["to"]]) if accepted else None
            if oth is not None and not oth.is_empty and f["g"].intersection(oth).area / f["g"].area >= .35: cov = 1
        ok.append(cov < .35)
    best = (0, 0, 0); i = 0
    while i < len(ys):
        if ok[i]:
            j = i
            while j + 1 < len(ys) and ok[j + 1]: j += 1
            if j - i + 1 > best[0]: best = (j - i + 1, i, j)
            i = j + 1
        else: i += 1
    if best[0] == 0: continue
    f["from"] = f["a"] if best[1] == 0 else ys[best[1]]
    f["to"] = f["b"] if best[2] == len(ys) - 1 and f["b"] <= 1913 else ys[best[2]]
    if f["b"] > 1913 and best[2] == len(ys) - 1: f["to"] = 1913
    accepted.append(f)
print(len(accepted), "state acceptate")
# scriem în chunk-uri
import os
for c in range(-34, 20):
    if not os.path.exists(f"{CL}c{c}.json"): continue
    t, _ = load(f"{CL}c{c}.json")
    obj = list(t["objects"].values())[0]
    obj["geometries"] = [g for g in obj["geometries"] if (g.get("properties") or {}).get("MemberOf") != "OHM"]
    # arcurile vechi rămân (nefolosite) – dar tăiem cele adăugate anterior: marcăm numărul original
    base = t.get("ohmBase", len(t["arcs"])); t["arcs"] = t["arcs"][:base]; t["ohmBase"] = base
    sc, tr = t["transform"]["scale"], t["transform"]["translate"]
    n = 0
    for f in accepted:
        if f["to"] < c * 100 or f["from"] > c * 100 + 99: continue
        pg = f["g"]; pg = [pg] if isinstance(pg, Polygon) else list(pg.geoms)
        polys = []
        for p in pg:
            if not isinstance(p, Polygon) or p.is_empty: continue
            p = orient(p, sign=-1.0); rings = []
            for r in [p.exterior] + list(p.interiors):
                q = []; px = py = 0
                for x, y in r.coords:
                    ix, iy = round((x - tr[0]) / sc[0]), round((y - tr[1]) / sc[1]); q.append([ix - px, iy - py]); px, py = ix, iy
                t["arcs"].append(q); rings.append([len(t["arcs"]) - 1])
            polys.append(rings)
        if not polys: continue
        wd = f.get("wd") or ""
        pr = {"Name": f["name"] or "", "FromYear": f["from"], "ToYear": f["to"], "Wikipedia": (f["tags"].get("wikipedia", "").split(":", 1)[-1] if f["tags"].get("wikipedia") else ""), "Wikidata": wd, "MemberOf": "OHM"}
        obj["geometries"].append({"type": "Polygon", "arcs": polys[0], "properties": pr} if len(polys) == 1 else {"type": "MultiPolygon", "arcs": polys, "properties": pr}); n += 1
    json.dump(t, open(f"{CL}c{c}.json", "w"), separators=(",", ":"))
    print("c", c, "+", n)
