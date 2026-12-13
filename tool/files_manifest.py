#!/usr/bin/env python3
"""Generează atlas/files.json pentru pachetul local sau pentru serverul noraz.ro."""
import hashlib
import json
import os
from pathlib import Path
import re
import time

ROOT = Path("atlas")
SKIP = {"sw.js", ".htaccess", "files.json", "version.txt", "data/core.json",
        "data/manifest.json", "data/polity_ro.json"}
WEB_REF = "razvannicu15/Chronos/.github/workflows/web.yml@refs/heads/main"


def served_html(source):
    """Model the host's CRLF block locally. Never trust a downloaded page as a hash oracle."""
    if source.count(b"</head>") != 1 or b"NORAZ_META_" in source:
        raise ValueError("Expected one explicit head end and no generated metadata")
    head = source.split(b"</head>", 1)[0].decode("utf-8")
    titles = re.findall(r'<title>([^<>"&]+)</title>', head)
    descriptions = re.findall(r'<meta name="description" content="([^<>"&]+)">', head)
    if len(titles) != 1 or len(descriptions) != 1 or re.search(
            r'<(?:link[^>]+canonical|meta[^>]+(?:og:|twitter:))', head, re.I):
        raise ValueError("Check noraz.ro metadata handling after changing the HTML head")
    title, description = titles[0], descriptions[0]
    page = "https://noraz.ro/historyoftheworld/"
    image = "https://noraz.ro/assets/meta/og-default.jpg"
    metadata = f"""
<!-- NORAZ_META_START -->
<link rel="canonical" href="{page}">

<meta property="og:type" content="website">
<meta property="og:site_name" content="norAz">
<meta property="og:locale" content="ro_RO">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{page}">

<meta property="og:image" content="{image}">
<meta property="og:image:secure_url" content="{image}">
<meta property="og:image:width" content="1731">
<meta property="og:image:height" content="909">
<meta property="og:image:type" content="image/png">
<meta property="og:image:alt" content="{title} - norAz">

<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{title}">
<meta name="twitter:description" content="{description}">
<meta name="twitter:image" content="{image}">
<meta name="twitter:image:alt" content="{title} - norAz">
<!-- NORAZ_META_END -->
"""
    block = metadata.replace("\n", "\r\n").encode("utf-8")
    return source.replace(b"</head>", block + b"</head>")


def generate(root=ROOT):
    # The APK must retain the hash of its actual bundled index.html.
    hosted = os.environ.get("GITHUB_WORKFLOW_REF") == WEB_REF
    files = {}
    for path in root.rglob("*"):
        name = path.relative_to(root).as_posix()
        if not path.is_file() or name in SKIP or name.startswith("packs/"):
            continue
        data = path.read_bytes()
        if hosted and name == "index.html":
            data = served_html(data)
        files[name] = hashlib.md5(data).hexdigest()
    if hosted and "index.html" not in files:
        raise ValueError("Missing web index.html")
    with (root / "files.json").open("w", encoding="utf-8") as out:
        json.dump({"t": int(time.time()), "files": dict(sorted(files.items()))},
                  out, separators=(",", ":"))
    print(len(files), "fișiere", "web" if hosted else "APK")


if __name__ == "__main__":
    generate()
