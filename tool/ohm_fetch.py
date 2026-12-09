#!/usr/bin/env python3
"""Descarcă din OpenHistoricalMap (CC0) statele Africii (1000–1913) cu geometrie -> /tmp/ohm/ohm_africa.json"""
import json, subprocess, sys, time, urllib.request, urllib.parse
API = "https://overpass-api.openhistoricalmap.org/api/interpreter"
def q(txt, t=90):
    req = urllib.request.Request(API, data=urllib.parse.urlencode({"data": txt}).encode(), headers={"User-Agent": "ChronosAtlas/1.0 (https://github.com/razvannicu15/Chronos)"})
    return json.load(urllib.request.urlopen(req, timeout=t))
def yr(s):
    try:
        s = str(s).strip(); neg = s.startswith("-"); p = s.lstrip("-").split("-")[0]; return -int(p) if neg else int(p)
    except Exception:
        return None
meta = q('[out:json][timeout:180];relation["boundary"="administrative"]["admin_level"~"^[1-3]$"]["start_date"](-35,-18,38,52);out tags center bb;')["elements"]
keep = []
for e in meta:
    t = e["tags"]; a = yr(t.get("start_date")); b = yr(t["end_date"]) if t.get("end_date") else 9999
    c = e.get("center", {})
    bb = e.get("bounds") or {}
    if bb and (bb["maxlon"] - bb["minlon"] > 70 or bb["maxlat"] - bb["minlat"] > 60): continue
    if a is None or b is None or not (-18 < c.get("lon", 0) < 52 and -35 < c.get("lat", 0) < 33): continue
    if a <= 1913 and b >= 1000:
        keep.append({"id": e["id"], "a": a, "b": b, "name": t.get("name:en") or t.get("name"), "lvl": int(t.get("admin_level", 2)), "wd": t.get("wikidata"), "tags": {k: v for k, v in t.items() if k in ("name", "name:en", "wikipedia")}})
print(len(keep), "relații", file=sys.stderr)
import os
os.makedirs("/tmp/ohm/parts", exist_ok=True)
out = []
for i in range(0, len(keep), 8):
    pf = f"/tmp/ohm/parts/{i}.json"
    if os.path.exists(pf):
        out += json.load(open(pf)); continue
    got = []
    ids = ",".join(str(k["id"]) for k in keep[i:i + 8])
    d = []
    for tries in range(2):
        try:
            d = q(f'[out:json][timeout:80];relation(id:{ids});out geom;')["elements"]; break
        except Exception as ex:
            print("retry", i, ex, file=sys.stderr); time.sleep(3)
    byid = {e["id"]: e for e in d}
    for k in keep[i:i + 8]:
        e = byid.get(k["id"])
        if e: k["members"] = [{"role": m.get("role"), "geom": [[p["lon"], p["lat"]] for p in m["geometry"] if p]} for m in e.get("members", []) if m.get("type") == "way" and m.get("geometry")]; got.append(k)
    json.dump(got, open(pf, "w"), separators=(",", ":")); out += got
    print(i, len(out), file=sys.stderr)
json.dump(out, open("/tmp/ohm/ohm_africa.json", "w"), separators=(",", ":"))
