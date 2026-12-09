#!/usr/bin/env python3
"""Repară banda 65–69°N lipsă (Scandinavia, nordul Rusiei, Siberia) din atlas/maps/clio/c*.json.
Cauză: decuparea la uscat cu world-atlas land-50m (poligonul Eurasia e invalid) tăia banda; build_cliopatria.sh
folosește acum Natural Earth GeoJSON. Pentru hărțile deja generate: pentru fiecare entitate se ia forma originală
din Cliopatria (felii din build_cliopatria.sh), decupată la uscatul corect, în banda 64,5–69,5°N, și se unește
cu forma existentă. Rulează DUPĂ ohm_merge.py (acesta taie arcurile adăugate aici). Idempotent.
Folosire: python3 tool/fix_north_band.py /tmp/clio/chunks /tmp/dbg/ne50.geojson"""
import json, glob, os, sys
from shapely.geometry import shape, Polygon, MultiPolygon, box
from shapely.ops import unary_union
from shapely.geometry.polygon import orient
from shapely.prepared import prep
CH, LAND = sys.argv[1:3]
CL = "atlas/maps/clio/"
land = unary_union([shape(f["geometry"]) for f in json.load(open(LAND))["features"]])
BAND = box(-180, 64.5, 180, 69.5)
landb = land.intersection(BAND)
def polys(g):
    if g is None or g.is_empty: return []
    return [g] if isinstance(g, Polygon) else [p for x in getattr(g, "geoms", []) for p in polys(x)]
tot = 0
for fn in sorted(glob.glob(CL + "c*.json")):
    c = os.path.basename(fn)[1:-5]
    cf = f"{CH}/c{c}.geojson"
    if not os.path.exists(cf): continue
    orig = {}
    for f in json.load(open(cf))["features"]:
        p = f["properties"]
        if f["geometry"]: orig[(p["Name"], p["FromYear"])] = shape(f["geometry"]).buffer(0)
    t = json.load(open(fn)); sc, tr = t["transform"]["scale"], t["transform"]["translate"]
    arcs = []
    for a in t["arcs"]:
        x = y = 0; q = []
        for dx, dy in a: x += dx; y += dy; q.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        arcs.append(q)
    def ring(idx):
        r = []
        for i in idx:
            a = arcs[i] if i >= 0 else arcs[~i][::-1]
            r += a if not r else a[1:]
        return r
    obj = list(t["objects"].values())[0]; n = 0
    for g in obj["geometries"]:
        pr = g.get("properties") or {}
        if pr.get("MemberOf") == "OHM" or g["type"] not in ("Polygon", "MultiPolygon"): continue
        o = orig.get((pr["Name"], pr["FromYear"]))
        if o is None or not o.intersects(BAND): continue
        add = o.intersection(landb)
        if add.is_empty or add.area < 1e-4: continue
        ps = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"]
        cur = unary_union([Polygon(ring(pa[0]), [ring(h) for h in pa[1:]]).buffer(0) for pa in ps])
        # deja complet acoperit? (idempotență)
        if add.difference(cur.buffer(.02)).area < 1e-3: continue
        new = unary_union([cur, add]).buffer(.004, join_style=2).buffer(-.004, join_style=2).simplify(.0015)
        out = []
        for p in polys(new):
            if p.area < 1e-5: continue
            p = orient(p, sign=-1.0); rings = []
            for r in [p.exterior] + list(p.interiors):
                q = []; px = py = 0
                for x, y in r.coords:
                    ix, iy = round((x - tr[0]) / sc[0]), round((y - tr[1]) / sc[1]); q.append([ix - px, iy - py]); px, py = ix, iy
                t["arcs"].append(q); rings.append([len(t["arcs"]) - 1])
            out.append(rings)
        if not out: continue
        g["type"], g["arcs"] = ("Polygon", out[0]) if len(out) == 1 else ("MultiPolygon", out); n += 1
    if n:
        # elimină arcurile rămase nefolosite (altfel fișierele se dublează) și renumerotează
        used = set()
        def walk(x):
            if isinstance(x, list):
                for y in x: walk(y)
            else: used.add(x if x >= 0 else ~x)
        for g in obj["geometries"]:
            if g.get("arcs") is not None: walk(g["arcs"])
        mp = {}; na = []
        for i, a in enumerate(t["arcs"]):
            if i in used: mp[i] = len(na); na.append(a)
        def re(x):
            return [re(y) for y in x] if isinstance(x, list) else (mp[x] if x >= 0 else ~mp[~x])
        for g in obj["geometries"]:
            if g.get("arcs") is not None: g["arcs"] = re(g["arcs"])
        if "ohmBase" in t: t["ohmBase"] = sum(1 for i in range(min(t["ohmBase"], len(t["arcs"]))) if i in used)
        t["arcs"] = na
        json.dump(t, open(fn, "w"), separators=(",", ":")); tot += n; print("c" + c, "reparate:", n)
print("total", tot)
