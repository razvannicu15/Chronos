"""Date pentru fila „Explorează”: mitologie (panteoane), religii și lista de state cu conducători.
Scrie atlas/data/myth.json, atlas/data/religions.json, atlas/data/rulers_names.json (din Wikidata + hărțile Cliopatria)."""
import glob, json, os, sys, time, urllib.parse, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wd_rules as wd

UA = "Chronos/1.0 (https://noraz.ro/apps; history atlas)"


def run(q, tries=2):
    for t in range(tries):
        try:
            req = urllib.request.Request("https://query.wikidata.org/sparql",
                data=urllib.parse.urlencode({"query": q, "format": "json"}).encode(),
                headers={"User-Agent": UA, "Accept": "application/sparql-results+json"})
            return json.load(urllib.request.urlopen(req, timeout=60))["results"]["bindings"]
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


def year(s, prec=None, cal=""):
    d = wd.parse(s, prec, cal)
    return d.y if d and d.prec >= wd.DECADE else None


INFO = ("OPTIONAL{?d rdfs:label ?en FILTER(LANG(?en)='en')} OPTIONAL{?d rdfs:label ?ro FILTER(LANG(?ro)='ro')} "
        "OPTIONAL{?d schema:description ?den FILTER(LANG(?den)='en')} OPTIONAL{?d schema:description ?dro FILTER(LANG(?dro)='ro')} "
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
EXTRA = {
 "slavic": [("Dazhbog","Svarog","f"),("Svarozhich|Svarožič","Svarog","f"),("Perun","Mokosh|Mokoš","s"),("Jarilo|Yarilo","Perun","f"),("Morana|Marzanna","Perun","f"),("Jarilo|Yarilo","Morana|Marzanna","s"),("Dodola","Perun","s"),("Veles","Perun","b")],
 "celtic": [("Brigid","Dagda","f"),("Aengus","Dagda","f"),("Aengus","Boann","m"),("Dagda","Boann","s"),("Dagda","Morrígan","s"),("Dagda","Elatha","f"),("Ogma","Elatha","f"),("Bres","Elatha","f"),("Bres","Ériu","m"),
            ("Lugh","Cian","f"),("Lugh","Ethniu","m"),("Ethniu","Balor","f"),("Cian","Dian Cecht","f"),("Miach","Dian Cecht","f"),("Airmed","Dian Cecht","f"),("Manannán mac Lir","Lir","f"),("Dagda","Ogma","b")],
 "aztec": [("Huitzilopochtli","Coatlicue","m"),("Coyolxauhqui","Coatlicue","m"),("Centzon Huītznāhua|Centzon Huitznahua","Coatlicue","m"),("Quetzalcoatl","Tonacatecuhtli","f"),("Quetzalcoatl","Tonacacihuatl","m"),
           ("Tezcatlipoca","Tonacatecuhtli","f"),("Xipe Totec","Tonacatecuhtli","f"),("Huitzilopochtli","Tonacatecuhtli","f"),("Tonacatecuhtli","Tonacacihuatl","s"),("Ometecuhtli","Omecihuatl","s"),("Tlaloc","Chalchiuhtlicue","s"),
           ("Mictlantecuhtli","Mictecacihuatl","s"),("Xochipilli","Xochiquetzal","b"),("Cinteotl|Centeotl","Tlazolteotl","m")],
 "mesop": [("Anu","Antu","s"),("Enlil","Anu","f"),("Enki|Ea","Anu","f"),("Enki|Ea","Nammu","m"),("Nanna|Sin","Enlil","f"),("Nanna|Sin","Ninlil","m"),("Enlil","Ninlil","s"),("Inanna|Ishtar","Nanna|Sin","f"),("Inanna|Ishtar","Ningal","m"),
           ("Utu|Shamash","Nanna|Sin","f"),("Utu|Shamash","Ningal","m"),("Nanna|Sin","Ningal","s"),("Ereshkigal","Nanna|Sin","f"),("Marduk","Enki|Ea","f"),("Marduk","Damkina","m"),("Enki|Ea","Damkina","s"),("Nabu","Marduk","f"),
           ("Marduk","Zarpanit|Sarpanit","s"),("Ninurta","Enlil","f"),("Nergal","Enlil","f"),("Nergal","Ereshkigal","s"),("Inanna|Ishtar","Dumuzid","s")],
}


def node(r):
    return [qid(v(r, "d")), v(r, "en"), v(r, "ro"), img(v(r, "img")), wiki(v(r, "aen")), wiki(v(r, "aro")), int(v(r, "sl") or 0), v(r, "den"), v(r, "dro")]


myth = []
for cid, en, ro, col, cond in CULT:
    rows = run("SELECT ?d ?en ?ro ?den ?dro ?img ?aen ?aro ?sl WHERE { " + cond + " ?d wikibase:sitelinks ?sl FILTER(?sl>=5) " + INFO + "} ORDER BY DESC(?sl) LIMIT 600")
    if not rows:
        print(cid, "fără rezultate"); continue
    nodes = {}
    for r in rows:
        k = qid(v(r, "d"))
        if k not in nodes and v(r, "en"):
            nodes[k] = node(r)
    top = dict(list(nodes.items())[:MAXN])
    ids = " ".join("wd:" + k for k in top)
    er = run("SELECT ?d ?p ?t WHERE { VALUES ?d { " + ids + " } { ?d wdt:P22 ?p. BIND('f' AS ?t) } UNION { ?d wdt:P25 ?p. BIND('m' AS ?t) } UNION { ?d wdt:P26 ?p. BIND('s' AS ?t) } UNION { ?d wdt:P3373 ?p. BIND('b' AS ?t) } }") or []
    edges = {(qid(v(r, "d")), qid(v(r, "p")), v(r, "t")) for r in er}
    # relații bine cunoscute care lipsesc din Wikidata (după etichetele în engleză)
    lab = {}
    for k, n in nodes.items():
        for nm_ in (n[1], n[1].removeprefix("The ")):
            lab.setdefault(nm_.lower(), k)
    def fq(name):
        for nm_ in name.split("|"):
            if nm_.lower() in lab: return lab[nm_.lower()]
    for a, b_, t_ in EXTRA.get(cid, []):
        qa, qb = fq(a), fq(b_)
        if qa and qb and qa != qb:
            edges.add((qa, qb, t_))
            for q_ in (qa, qb):
                if q_ not in top: top[q_] = nodes[q_]
    extra = {p for _, p, _ in edges if p not in top}
    if extra:
        xr = run("SELECT ?d ?en ?ro ?den ?dro ?img ?aen ?aro ?sl WHERE { VALUES ?d { " + " ".join("wd:" + k for k in extra) + " } ?d wikibase:sitelinks ?sl. " + INFO + "}") or []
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
            nodes.setdefault(k, node(r)[:7] + [year(v(r, "inc"))])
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

# ---------- titluri (faraoni, regi, împărați...) ----------
OFF = [
    ("pharaoh", "Pharaohs of Egypt", "Faraonii Egiptului", ["pharaoh"]),
    ("rome", "Roman emperors", "Împărații romani", ["Roman emperor"]),
    ("byz", "Byzantine emperors", "Împărații bizantini", ["Byzantine emperor"]),
    ("hre", "Holy Roman Emperors", "Împărații Sfântului Imperiu Roman", ["Holy Roman Emperor"]),
    ("fra", "Kings of France", "Regii Franței", ["King of France", "monarch of France", "King of the French", "Q3439798"]),
    ("eng", "Kings of England", "Regii Angliei", ["Q18810062"]),
    ("uk", "Monarchs of the United Kingdom", "Monarhii Regatului Unit", ["monarch of the United Kingdom", "British monarch", "Monarch of the United Kingdom", "Q111722535"]),
    ("sco", "Kings of Scotland", "Regii Scoției", ["monarch of Scotland", "King of Scots", "King of Scotland"]),
    ("esp", "Kings of Spain", "Regii Spaniei", ["Q3847454"]),
    ("por", "Kings of Portugal", "Regii Portugaliei", ["monarch of Portugal", "King of Portugal"]),
    ("hun", "Kings of Hungary", "Regii Ungariei", ["Q6412254", "King of Hungary"]),
    ("pol", "Kings of Poland", "Regii Poloniei", ["King of Poland", "monarch of Poland"]),
    ("boh", "Kings of Bohemia", "Regii Boemiei", ["King of Bohemia"]),
    ("rus", "Tsars and emperors of Russia", "Țarii Rusiei", ["Q2618625", "Tsar of all Russia", "Tsar of Russia"]),
    ("ott", "Ottoman sultans", "Sultanii otomani", ["Sultan of the Ottoman Empire", "Ottoman sultan", "Padishah of the Ottoman Empire", "sultan of the Ottoman Empire"]),
    ("wal", "Princes of Wallachia", "Domnii Țării Românești", ["Prince of Wallachia", "Voivode of Wallachia", "ruler of Wallachia", "List of rulers of Wallachia"]),
    ("mol", "Princes of Moldavia", "Domnii Moldovei", ["Prince of Moldavia", "Voivode of Moldavia", "ruler of Moldavia"]),
    ("trs", "Princes of Transylvania", "Principii Transilvaniei", ["Prince of Transylvania", "Voivode of Transylvania"]),
    ("rou", "Rulers of Romania", "Conducătorii României", ["King of Romania", "Domnitor of Romania", "President of Romania", "Prince of Romania"]),
    ("pope", "Popes", "Papii", ["pope", "Pope"]),
    ("cal", "Caliphs", "Califii", ["caliph", "Caliph", "Q28541943"]),
    ("chn", "Emperors of China", "Împărații Chinei", ["Emperor of China"]),
    ("jpn", "Emperors of Japan", "Împărații Japoniei", ["Emperor of Japan"]),
    ("mug", "Mughal emperors", "Împărații moguli", ["Mughal emperor"]),
    ("per", "Shahs of Persia", "Șahii Persiei", ["Shah of Iran", "Shah of Persia", "Shahanshah"]),
    ("ven", "Doges of Venice", "Dogii Veneției", ["Doge of Venice"]),
]
# titluri care s-au încheiat: pretendenții de mai târziu nu sunt titulari
ENDED = {"ott": 1922, "cal": 1924}
OFFICES = "atlas/data/offices.json"
try:
    kept = {o["id"]: o for o in json.load(open(OFFICES, encoding="utf-8"))}
except (OSError, ValueError):
    kept = {}
offices = []


def keep_old(oid, why):
    """O interogare eșuată sau un rezultat mult mai sărac nu șterge lista bună de dinainte."""
    print(oid, why, "– păstrez lista anterioară" if oid in kept else "", flush=True)
    if oid in kept:
        offices.append(kept[oid])


for oid, en, ro, labels in OFF:
    direct = [l for l in labels if l[:1] == "Q" and l[1:].isdigit()]
    labels = [l for l in labels if l not in direct]
    pr = run("SELECT ?pos (COUNT(DISTINCT ?p) AS ?n) WHERE { VALUES ?l { " + " ".join('"%s"@en' % l for l in labels) + " } ?pos rdfs:label ?l. ?p wdt:P39 ?pos } GROUP BY ?pos") if labels else []
    if pr is None:
        keep_old(oid, "fără răspuns"); continue
    poss = direct + [qid(v(r, "pos")) for r in (pr or []) if int(v(r, "n") or 0) >= 3]
    if not poss:
        keep_old(oid, "fără funcție"); continue
    hr = run("SELECT ?p ?s ?sp ?sc ?e ?ep ?ec ?dd ?en ?ro ?a ?fen ?fro WHERE { VALUES ?pos { " + " ".join("wd:" + x for x in poss) + " } ?p p:P39 ?st. ?st ps:P39 ?pos. "
             "OPTIONAL{?st pqv:P580 ?sv. ?sv wikibase:timeValue ?s; wikibase:timePrecision ?sp; wikibase:timeCalendarModel ?sc} "
             "OPTIONAL{?st pqv:P582 ?ev. ?ev wikibase:timeValue ?e; wikibase:timePrecision ?ep; wikibase:timeCalendarModel ?ec} "
             "OPTIONAL{?p wdt:P570 ?dd} OPTIONAL{?p wdt:P53 ?fam. ?fam rdfs:label ?fen FILTER(LANG(?fen)='en') OPTIONAL{?fam rdfs:label ?fro FILTER(LANG(?fro)='ro')}} "
             "OPTIONAL{?p rdfs:label ?en FILTER(LANG(?en)='en')} OPTIONAL{?p rdfs:label ?ro FILTER(LANG(?ro)='ro')} "
             "OPTIONAL{?a schema:about ?p; schema:isPartOf <https://en.wikipedia.org/>} }")
    if hr is None:
        keep_old(oid, "fără răspuns"); continue
    seen, L = {}, []
    for r in hr:
        p = qid(v(r, "p")); s = year(v(r, "s"), v(r, "sp"), v(r, "sc")); e = year(v(r, "e"), v(r, "ep"), v(r, "ec"))
        if s is None:  # fără dată de început: folosim sfârșitul domniei sau anul morții
            s = e or year(v(r, "dd"))
        if not v(r, "en") or s is None:
            continue
        if s > ENDED.get(oid, 9999):
            continue
        k = (p, s)
        if k in seen:
            continue
        seen[k] = 1
        L.append([s, e, p, v(r, "en"), v(r, "ro"), wiki(v(r, "a")), v(r, "fen"), v(r, "fro")])
    L.sort(key=lambda x: (x[0], x[2]))
    if oid in kept and (len(L) < 5 or len(L) < .7 * sum(x[0] <= ENDED.get(oid, 9999) for x in kept[oid]["l"])):
        keep_old(oid, f"doar {len(L)} titulari")
    elif len(L) >= 5:
        offices.append({"id": oid, "en": en, "ro": ro, "l": L})
    print(oid, len(L), "titulari", flush=True)
if offices:
    json.dump(offices, open(OFFICES, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))

# ---------- religia statelor (pentru harta religiilor) ----------
RL = [("Q9592", "cat"), ("Q1841", "cat"), ("Q49377", "ort"), ("Q35032", "ort"), ("Q23540", "pro"), ("Q483654", "sun"), ("Q9585", "shi"), ("Q432", "isl"), ("Q5043", "chr"),
      ("Q748", "bud"), ("Q9089", "hin"), ("Q9268", "jud"), ("Q9601", "zor"), ("Q9581", "con"), ("Q812767", "shi2"), ("Q9598", "tao"), ("Q9232", "jai")]
ids = json.load(open("atlas/maps/clio/index.json"))["ids"]
pol, vals = {}, set()
for i in range(0, len(ids), 150):
    part = ids[i:i + 150]
    rr = run("SELECT ?pol ?r ?o WHERE { VALUES ?pol { " + " ".join("wd:" + x for x in part) + " } { ?pol wdt:P3075 ?r BIND(1 AS ?o) } UNION { ?pol wdt:P140 ?r BIND(0 AS ?o) } }") or []
    for r in rr:
        k = qid(v(r, "pol")); o = v(r, "o") == "1"
        cur = pol.setdefault(k, [False, set()])
        if o and not cur[0]:
            cur[0], cur[1] = True, set()
        if o == cur[0]:
            cur[1].add(qid(v(r, "r")))
        vals.add(qid(v(r, "r")))
print("valori religie:", len(vals), flush=True)
anc = {}
vl = sorted(vals)
for i in range(0, len(vl), 6):
    rr = run("SELECT ?r ?root WHERE { VALUES ?r { " + " ".join("wd:" + x for x in vl[i:i + 6]) + " } VALUES ?root { " + " ".join("wd:" + q for q, _ in RL) +
             " } ?r (wdt:P279|wdt:P361)* ?root }", 3) or []
    if not rr: print("  lot religie gol", vl[i:i + 6], flush=True)
    for r in rr:
        anc.setdefault(qid(v(r, "r")), set()).add(qid(v(r, "root")))
code = dict((q, c) for q, c in reversed(RL))
FAM = {"cat": "chr", "ort": "chr", "pro": "chr", "chr": "chr", "sun": "isl", "shi": "isl", "isl": "isl"}
out = {}
for k, (_, vs) in pol.items():
    picks = set()
    for x in vs:
        a = anc.get(x, set())
        c = next((code[q] for q, _ in RL if q in a), None)
        if c: picks.add(c)
    if not picks: continue
    fams = {FAM.get(c, c) for c in picks}
    if len(fams) > 1: continue  # religie mixtă: nu ghicim
    specific = [c for c in picks if c not in ("chr", "isl")]
    out[k] = specific[0] if len(specific) == 1 else (next(iter(fams)) if len(specific) != 1 else specific[0])
if out:
    json.dump(out, open("atlas/data/polity_rel.json", "w", encoding="utf-8"), separators=(",", ":"))
print("state cu religie:", len(out))

# ---------- capitale (pentru cardurile conducătorilor) și portretele conducătorilor ----------
meta = {"cap": {}, "img": {}}
for i in range(0, len(ids), 150):
    rr = run("SELECT ?pol ?c ?s ?e WHERE { VALUES ?pol { " + " ".join("wd:" + x for x in ids[i:i + 150]) + " } ?pol p:P36 ?st. ?st ps:P36 ?cap. ?cap wdt:P625 ?c. OPTIONAL{?st pq:P580 ?s} OPTIONAL{?st pq:P582 ?e} }") or []
    for r in rr:
        k = qid(v(r, "pol")); c = v(r, "c")
        if c.startswith("Point("):
            lo, la = c[6:-1].split()
            e = [round(float(lo), 3), round(float(la), 3), year(v(r, "s")), year(v(r, "e"))]
            L_ = meta["cap"].setdefault(k, [])
            if e not in L_: L_.append(e)
try:
    RR = json.load(open("atlas/data/rulers.json"))
    pq = sorted({r[2] for L in RR.values() for r in L})
    for i in range(0, len(pq), 250):
        rr = run("SELECT ?p ?img WHERE { VALUES ?p { " + " ".join("wd:" + x for x in pq[i:i + 250]) + " } ?p wdt:P18 ?img }") or []
        for r in rr:
            meta["img"].setdefault(qid(v(r, "p")), img(v(r, "img")))
except Exception as e:
    print("portrete:", e)
json.dump(meta, open("atlas/data/rulers_meta.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("capitale:", len(meta["cap"]), "portrete:", len(meta["img"]))
