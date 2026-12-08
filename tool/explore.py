"""Date pentru fila „Explorează”: mitologie (panteoane), religii și lista de state cu conducători.
Scrie atlas/data/myth.json, atlas/data/religions.json, atlas/data/rulers_names.json (din Wikidata + hărțile Cliopatria)."""
import glob, json, os, sys, time, urllib.parse, urllib.request
UA = "Chronos/1.0 (https://noraz.ro/apps; history atlas)"


def run(q):
    for t in range(3):
        try:
            req = urllib.request.Request("https://query.wikidata.org/sparql",
                data=urllib.parse.urlencode({"query": q, "format": "json"}).encode(),
                headers={"User-Agent": UA, "Accept": "application/sparql-results+json"})
            return json.load(urllib.request.urlopen(req, timeout=100))["results"]["bindings"]
        except Exception as e:
            print("  încercare", t + 1, str(e)[:100], flush=True); time.sleep(8)
    return None


def v(r, k):
    return r.get(k, {}).get("value", "")


def qid(u):
    return u.rsplit("/", 1)[1] if u else ""


def wiki(u):
    return urllib.parse.unquote(u.rsplit("/wiki/", 1)[1]).replace("_", " ") if u else ""


def img(u):
    return urllib.parse.unquote(u.rsplit("/", 1)[1]) if u else ""


def year(s):
    if not s:
        return None
    neg = s.startswith("-")
    try:
        y = int((s[1:] if neg else s).split("-", 1)[0])
    except ValueError:
        return None
    return (-y - 1 if y else -1) if neg else (y or -1)


INFO = ("OPTIONAL{?d rdfs:label ?en FILTER(LANG(?en)='en')} OPTIONAL{?d rdfs:label ?ro FILTER(LANG(?ro)='ro')} "
        "OPTIONAL{?d wdt:P18 ?img} OPTIONAL{?aen schema:about ?d; schema:isPartOf <https://en.wikipedia.org/>} "
        "OPTIONAL{?aro schema:about ?d; schema:isPartOf <https://ro.wikipedia.org/>} ")

# (id, nume en, nume ro, culoare, condiție SPARQL pentru ?d, număr maxim zei)
EGYPT = '?d wdt:P140 ?rel. ?rel rdfs:label "ancient Egyptian religion"@en. ?d wdt:P31/wdt:P279* wd:Q178885.'
def cls(*qs): return "VALUES ?c { " + " ".join("wd:" + x for x in qs) + " } ?d wdt:P31 ?c."
CULT = [
    ("greek", "Greek", "Mitologia greacă", "#3F6FB5", cls("Q22989102")),
    ("roman", "Roman", "Mitologia romană", "#B5483F", cls("Q11688446")),
    ("norse", "Norse", "Mitologia nordică", "#4F7F9A", cls("Q16513881", "Q128601973")),
    ("egypt", "Egyptian", "Mitologia egipteană", "#C79A2B", cls("Q146083")),
    ("hindu", "Hindu", "Mitologia hindusă", "#D9772B", cls("Q979507")),
    ("japan", "Japanese (kami)", "Mitologia japoneză (kami)", "#C23B5E", cls("Q524158")),
    ("aztec", "Aztec", "Mitologia aztecă", "#2E8B6E", cls("Q32066628")),
    ("celtic", "Celtic", "Mitologia celtică", "#5B8C3A", cls("Q465434")),
    ("mesop", "Mesopotamian", "Mitologia mesopotamiană", "#8A6A3B", cls("Q61961377")),
    ("slavic", "Slavic", "Mitologia slavă", "#7B5EA7", cls("Q4436935")),
]
MAXN = 48


def node(r):
    return [qid(v(r, "d")), v(r, "en"), v(r, "ro"), img(v(r, "img")), wiki(v(r, "aen")), wiki(v(r, "aro")), int(v(r, "sl") or 0)]


myth = []
for cid, en, ro, col, cond in CULT:
    rows = run("SELECT ?d ?en ?ro ?img ?aen ?aro ?sl WHERE { " + cond + " ?d wikibase:sitelinks ?sl FILTER(?sl>=5) " + INFO + "} ORDER BY DESC(?sl) LIMIT 600")
    if not rows:
        print(cid, "fără rezultate"); continue
    nodes = {}
    for r in rows:
        k = qid(v(r, "d"))
        if k not in nodes and v(r, "en"):
            nodes[k] = node(r)
    top = dict(list(nodes.items())[:MAXN])
    ids = " ".join("wd:" + k for k in top)
    er = run("SELECT ?d ?p ?t WHERE { VALUES ?d { " + ids + " } { ?d wdt:P22 ?p. BIND('f' AS ?t) } UNION { ?d wdt:P25 ?p. BIND('m' AS ?t) } UNION { ?d wdt:P26 ?p. BIND('s' AS ?t) } }") or []
    edges = {(qid(v(r, "d")), qid(v(r, "p")), v(r, "t")) for r in er}
    extra = {p for _, p, _ in edges if p not in top}
    if extra:
        xr = run("SELECT ?d ?en ?ro ?img ?aen ?aro ?sl WHERE { VALUES ?d { " + " ".join("wd:" + k for k in extra) + " } ?d wikibase:sitelinks ?sl. " + INFO + "}") or []
        for r in xr:
            k = qid(v(r, "d"))
            if k not in top and v(r, "en") and int(v(r, "sl") or 0) >= 10:
                top[k] = node(r)
    edges = [list(e) for e in sorted(edges) if e[0] in top and e[1] in top]
    myth.append({"id": cid, "en": en, "ro": ro, "c": col, "n": list(top.values()), "e": edges})
    print(cid, len(top), "zei,", len(edges), "legături", flush=True)
if myth:
    json.dump(myth, open("atlas/data/myth.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

# ---------- religii ----------
RNAMES = ["Christianity", "Islam", "Buddhism", "Hinduism", "Judaism", "Sikhism", "Shinto", "Taoism", "Zoroastrianism", "Jainism", "Baháʼí Faith"]
rr0 = run("SELECT ?d ?l ?sl WHERE { VALUES ?l { " + " ".join('"%s"@en' % n for n in RNAMES) + " } ?d rdfs:label ?l. ?d wdt:P31/wdt:P279* wd:Q9174. ?d wikibase:sitelinks ?sl }") or []
best = {}
for r in rr0:
    if int(v(r, "sl") or 0) > best.get(v(r, "l"), ("", 0))[1]:
        best[v(r, "l")] = (qid(v(r, "d")), int(v(r, "sl")))
ROOTS = [best[n][0] for n in RNAMES if n in best]
print("religii găsite:", len(ROOTS), "din", len(RNAMES), flush=True)
rel = []
for root in ROOTS:
    rr = run("SELECT ?d ?en ?ro ?img ?aen ?aro ?sl ?inc ?de WHERE { VALUES ?d { wd:" + root + " } ?d wikibase:sitelinks ?sl. " + INFO +
             "OPTIONAL{?d wdt:P571 ?inc} OPTIONAL{?d schema:description ?de FILTER(LANG(?de)='en')} }")
    if not rr:
        print(root, "lipsă"); continue
    r0 = rr[0]
    kids = run("SELECT ?d ?p ?en ?ro ?img ?aen ?aro ?sl ?inc WHERE { ?d wdt:P279+ wd:" + root + ". ?d wikibase:sitelinks ?sl FILTER(?sl>=18) " + INFO +
               "OPTIONAL{?d wdt:P571 ?inc} OPTIONAL{?d wdt:P279 ?p} } ORDER BY DESC(?sl) LIMIT 900") or []
    nodes, par = {}, {}
    for r in kids:
        k = qid(v(r, "d"))
        if v(r, "en"):
            nodes.setdefault(k, node(r) + [year(v(r, "inc"))])
            if v(r, "p"):
                par.setdefault(k, []).append(qid(v(r, "p")))
    keep = dict(list(nodes.items())[:110])
    out = []
    for k, n in keep.items():
        p = next((x for x in par.get(k, []) if x in keep or x == root), root)
        out.append([n[0], p, n[1], n[2], n[4], n[5], n[7], n[6]])  # q, părinte, en, ro, wiki_en, wiki_ro, început, sitelinks
    rel.append({"q": root, "en": v(r0, "en"), "ro": v(r0, "ro"), "de": v(r0, "de"), "inc": year(v(r0, "inc")), "a": wiki(v(r0, "aen")),
                "ar": wiki(v(r0, "aro")), "img": img(v(r0, "img")), "n": out})
    print(root, v(r0, "en"), len(out), "ramuri", flush=True)
if rel:
    json.dump(rel, open("atlas/data/religions.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

# ---------- state cu conducători ----------
try:
    R = json.load(open("atlas/data/rulers.json"))
    nm = {}
    for f in glob.glob("atlas/maps/clio/c*.json"):
        t = json.load(open(f))
        for o in t["objects"].values():
            for g in o["geometries"]:
                p = g.get("properties", {}); q = p.get("Wikidata")
                if q in R:
                    a = nm.setdefault(q, [p.get("Name"), p.get("FromYear"), p.get("ToYear")])
                    a[1] = min(a[1], p.get("FromYear")); a[2] = max(a[2], p.get("ToYear"))
    out = {q: nm[q] + [len(R[q])] for q in R if q in nm}
    json.dump(out, open("atlas/data/rulers_names.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print("state cu conducători:", len(out))
except Exception as e:
    print("rulers_names:", e)
