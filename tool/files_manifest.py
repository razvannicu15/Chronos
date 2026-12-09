#!/usr/bin/env python3
"""atlas/files.json: lista fișierelor interfeței (md5), ca APK-ul să se actualizeze singur de pe site."""
import hashlib, json, os, time
ROOT = "atlas"
SKIP = {"sw.js", ".htaccess", "files.json", "version.txt", "data/core.json", "data/manifest.json", "data/polity_ro.json"}
files = {}
for d, _, fs in os.walk(ROOT):
    for f in fs:
        p = os.path.relpath(os.path.join(d, f), ROOT).replace(os.sep, "/")
        if p in SKIP or p.startswith("packs/"):
            continue
        files[p] = hashlib.md5(open(os.path.join(d, f), "rb").read()).hexdigest()
json.dump({"t": int(time.time()), "files": dict(sorted(files.items()))}, open(os.path.join(ROOT, "files.json"), "w"), separators=(",", ":"))
print(len(files), "fișiere")
