"""Verifică fiecare poligon față de suprafața din Cliopatria și repară bucățile pierdute la decupare
(decupând entitatea singură și înlocuind-o în felia ei). Rulat de build_cliopatria.sh."""
import json, os, subprocess, sys, tempfile
src, s1, land, outdir = sys.argv[1:5]
MS = ["node", "--max-old-space-size=8000", os.path.join(subprocess.check_output(["npm", "root"], text=True).strip(), ".bin/mapshaper")]
area = {}
for f in json.load(open(src))["features"]:
    p = f["properties"]
    if p["Type"] == "POLITY": area[(p["Name"], p["FromYear"])] = p["Area"]
tmp = tempfile.mkdtemp()
fixed = 0
for fn in sorted(os.listdir(outdir)):
    if not fn.startswith("c"): continue
    path = os.path.join(outdir, fn)
    out = subprocess.run(MS + ["-i", path, "-each", "A=this.area/1e6", "-filter-fields", "Name,FromYear,A", "-o", "-", "format=json"], capture_output=True, text=True).stdout
    bad = [x for x in json.loads(out or "[]") if area.get((x["Name"], x["FromYear"]), 0) > 50000 and x["A"] < .6 * area[(x["Name"], x["FromYear"])]]
    for b in bad:
        q = "Name===%s&&FromYear===%d" % (json.dumps(b["Name"]), b["FromYear"])
        one = os.path.join(tmp, "one.geojson")
        subprocess.run(MS + ["-i", s1, "-filter", q, "-clip", land, "-o", one, "format=geojson"], capture_output=True)
        lay = list(json.load(open(path))["objects"])[0]
        subprocess.run(MS + ["-i", path, one, "combine-files", "-filter", "!(" + q + ")", "target=" + lay,
                             "-merge-layers", "target=*", "force", "name=" + lay,
                             "-o", path, "format=topojson", "quantization=150000", "force"], capture_output=True)
        fixed += 1
        print("reparat:", b["Name"], b["FromYear"], "în", fn)
print(fixed, "poligoane reparate")
