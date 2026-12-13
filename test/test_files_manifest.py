"""Run with python -m unittest discover -s test -p test_files_manifest.py from the root."""
import hashlib
import json
import os
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from tool.files_manifest import generate, served_html


class ManifestTests(unittest.TestCase):
    def test_published_bytes(self):
        # Recorded from the Android HTTP response at bb8518c9. Preserve coverage
        # of CRLF and non-ASCII text without pinning future changes to the body.
        page = Path("atlas/index.html").read_bytes()
        block = served_html(page)[page.index(b"</head>"):][:1405]
        self.assertEqual(hashlib.sha256(block).hexdigest(),
                         "9923f422c9758884782ef14a255ed07e05392b1429e367ebf6d416466a0c5eda")
        self.assertTrue(block.endswith(b"<!-- NORAZ_META_END -->\r\n"))
        self.assertEqual(served_html(page).replace(block, b""), page)

    def test_only_hosted_index_differs(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            html = Path("atlas/index.html").read_bytes()
            (root / "index.html").write_bytes(html)
            (root / "app.js").write_bytes(b"test")
            for name in ("data/core.json", "data/manifest.json", "data/polity_ro.json",
                         "packs/part.json", ".htaccess", "sw.js", "version.txt", "data/nested/test.json"):
                file = root / name
                file.parent.mkdir(exist_ok=True, parents=True)
                file.write_bytes(b"{}")

            def manifest(workflow):
                with patch.dict(os.environ, GITHUB_WORKFLOW_REF=workflow):
                    generate(root)
                result = json.loads((root / "files.json").read_text())
                self.assertIsInstance(result["t"], int)
                self.assertEqual((root / "index.html").read_bytes(), html)
                return result["files"]

            local = manifest("")
            self.assertEqual(set(local), {"app.js", "index.html", "data/nested/test.json"})
            self.assertEqual(local["index.html"], hashlib.md5(html).hexdigest())
            prefix = "razvannicu15/Chronos/.github/workflows/"
            self.assertEqual(local, manifest(prefix + "build.yml@refs/heads/main"))
            self.assertEqual(local, manifest(prefix + "web.yml@refs/heads/test"))
            web = manifest(prefix + "web.yml@refs/heads/main")
            self.assertEqual(web, {**local, "index.html": hashlib.md5(served_html(html)).hexdigest()})
            self.assertNotEqual(web["index.html"], local["index.html"])

    def test_unknown_head_fails_closed(self):
        for html in (b"<body>", b"</head></head>", b"<!-- NORAZ_META_START --></head>",
                     b'<title>Atlas</title><meta name="description" content="Atlas">'
                     b'<meta property="og:title" content="Existing"></head>'):
            with self.assertRaises(ValueError):
                served_html(html)
