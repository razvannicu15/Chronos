#!/usr/bin/env python3
"""Netezește granițele „poligonale” din hărțile istorice (TopoJSON).

Sursa desenează multe granițe din linii drepte lungi. Aplicăm Chaikin doar pe
porțiunile cu segmente lungi; coasta (segmente scurte, din Natural Earth) rămâne
neatinsă, deci granițele se potrivesc în continuare cu linia de coastă.
Capetele arcelor nu se mută, așa că topologia (vecinii) rămâne corectă.

  python3 tool/smooth_maps.py atlas/maps/*.json
"""
import json, math, sys

LONG_DEG = 0.45   # segmente mai lungi de ~50 km sunt considerate „trasate cu rigla”
ITER = 2


def chaikin(pts, it):
    for _ in range(it):
        out = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            out.append((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25))
            out.append((a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))
        out.append(pts[-1])
        pts = out
    return pts


def smooth_arc(pts, long_q):
    """pts: puncte absolute (float). Netezește secvențele de segmente lungi."""
    n = len(pts)
    if n < 3:
        return pts
    longseg = [math.dist(pts[i], pts[i + 1]) > long_q for i in range(n - 1)]
    out = [pts[0]]
    i = 0
    while i < n - 1:
        if not longseg[i]:
            out.append(pts[i + 1])
            i += 1
            continue
        j = i
        while j < n - 1 and longseg[j]:
            j += 1
        run = pts[i:j + 1]
        if len(run) >= 3:
            sm = chaikin(run, ITER)
            out.extend(sm[1:])
        else:
            # un singur segment lung: îl împărțim, ca vecinii să se poată netezi
            out.extend(run[1:])
        i = j
    return out


def process(path):
    t = json.load(open(path))
    tr = t.get("transform")
    if not tr:
        return
    sx, sy = tr["scale"]
    long_q = LONG_DEG / max(sx, sy)
    new_arcs = []
    before = after = 0
    for arc in t["arcs"]:
        x = y = 0
        pts = []
        for dx, dy in arc:
            x += dx
            y += dy
            pts.append((float(x), float(y)))
        before += len(pts)
        sm = smooth_arc(pts, long_q)
        q = [(round(p[0]), round(p[1])) for p in sm]
        q[0] = (int(pts[0][0]), int(pts[0][1]))
        q[-1] = (int(pts[-1][0]), int(pts[-1][1]))
        dedup = [q[0]]
        for p in q[1:]:
            if p != dedup[-1]:
                dedup.append(p)
        if len(dedup) < 2:
            dedup = [q[0], q[-1]]
        after += len(dedup)
        enc, px, py = [], 0, 0
        for p in dedup:
            enc.append([p[0] - px, p[1] - py])
            px, py = p
        new_arcs.append(enc)
    t["arcs"] = new_arcs
    json.dump(t, open(path, "w"), separators=(",", ":"))
    print(f"{path}: {before} → {after} puncte")


if __name__ == "__main__":
    for p in sys.argv[1:]:
        if not p.endswith("land.json"):
            process(p)
