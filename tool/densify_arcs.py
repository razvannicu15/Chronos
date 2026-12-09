#!/usr/bin/env python3
"""Adaugă vertexuri pe laturile lungi (> 1°) din fișierele topojson: harta le desenează ca arce de cerc mare,
iar o latură pe o paralelă s-ar umfla spre pol și ar intra în mare. Idempotent."""
import glob, json, math, sys
STEP = 1.0  # grade
def run(fn):
    t = json.load(open(fn)); sx, sy = t["transform"]["scale"]; add = 0
    for ai, a in enumerate(t["arcs"]):
        out = []; x = y = 0; px = py = None
        for dx, dy in a:
            x += dx; y += dy
            if px is None: out.append([x, y])
            else:
                n = max(math.ceil(abs(x - px) * sx / STEP), math.ceil(abs(y - py) * sy / STEP))
                for k in range(1, n):
                    out.append([round(px + (x - px) * k / n), round(py + (y - py) * k / n)]); add += 1
                out.append([x, y])
            px, py = x, y
        # înapoi în delta
        res = []; cx = cy = 0
        for X, Y in out: res.append([X - cx, Y - cy]); cx, cy = X, Y
        t["arcs"][ai] = res
    json.dump(t, open(fn, "w"), separators=(",", ":"))
    return add
for fn in (sys.argv[1:] or sorted(glob.glob("atlas/maps/clio/c*.json")) ):
    print(fn, run(fn))
