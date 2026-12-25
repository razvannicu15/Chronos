#!/usr/bin/env python3
"""Chronos – construiește datele din Wikidata.

Ieșiri:
  atlas/data/core.json        – inclus în APK (evenimente majore, războaie, state, epoci, oameni, orașe)
  atlas/data/manifest.json    – lista pachetelor descărcabile (inclusă în APK, ca aplicația să știe ce există)
  dist/packs/<id>.json.gz   – pachete regiune × epocă, publicate în release-ul GitHub „data”
  dist/packs/manifest.json

Rulează în CI (GitHub Actions are acces la query.wikidata.org). Dacă Wikidata nu răspunde,
scriptul iese cu cod 1 și build-ul folosește core.json existent din repo.
"""
import gzip, json, os, sys, time, urllib.parse, urllib.request
from collections import defaultdict

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wd_rules as wd

EP = "https://query.wikidata.org/sparql"
UA = "ChronosAtlas/1.0 (https://github.com/razvannicu15/Chronos; noraz.ro)"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_WEB = os.path.join(ROOT, "atlas", "data")
OUT_PACKS = os.path.join(ROOT, "dist", "packs")
BASE_URL = os.environ.get("PACKS_BASE", "https://github.com/razvannicu15/Chronos/releases/download/data/")

PACK_MIN = 7        # sitelinks minim pentru a intra într-un pachet
CORE_EVENTS = 4000  # câte evenimente intră în core (cele mai cunoscute)
CORE_MIN = 18

EVENT_CLASSES = {
    # război
    "Q178561": "war", "Q188055": "war", "Q1261499": "war", "Q645883": "war", "Q467011": "war",
    "Q2223653": "war", "Q3199915": "war", "Q831663": "war",
    # politică
    "Q131569": "pol", "Q625298": "pol", "Q10931": "pol", "Q124734": "pol", "Q45382": "pol",
    "Q3882219": "pol", "Q209715": "pol", "Q1464916": "pol", "Q175331": "pol",
    # natură / dezastre
    "Q7944": "nat", "Q7692360": "nat", "Q8070": "nat", "Q44512": "nat", "Q12184": "nat",
    "Q168983": "nat", "Q852190": "nat", "Q744913": "nat", "Q8068": "nat", "Q3839081": "nat",
    # explorări / știință
    "Q2401485": "expl",
    # cultură
    "Q159821": "cult", "Q82414": "cult", "Q172754": "cult",
    # religie
    "Q51041800": "rel", "Q191992": "rel",
}
WAR_CLASSES = ["Q198", "Q8465", "Q103495"]
STATE_CLASSES = ["Q3024240", "Q48349", "Q12759805", "Q28171280"]
PERIOD_CLASSES = ["Q11514315", "Q6428674"]
CITY_CLASSES = ["Q515", "Q1549591", "Q200250", "Q15661340", "Q5119", "Q1637706"]
LATIN_LANGS = {"ro", "en", "de", "hu", "tr", "it", "fr", "pl", "es", "pt", "nl", "cs", "hr", "sq", "sk", "sl"}


T0 = time.time()
BUDGET = float(os.environ.get("DATA_BUDGET_MIN", "70")) * 60  # după buget, pașii opționali se sar


def over_budget():
    return time.time() - T0 > BUDGET


def sparql(q, tries=3):
    data = urllib.parse.urlencode({"query": q, "format": "json"}).encode()
    for i in range(tries):
        try:
            t = time.time()
            req = urllib.request.Request(EP, data=data, headers={"User-Agent": UA, "Accept": "application/sparql-results+json"})
            with urllib.request.urlopen(req, timeout=70) as r:
                rows = json.load(r)["results"]["bindings"]
            print(f"    ({len(rows)} rânduri, {time.time() - t:.0f}s)", flush=True)
            return rows
        except Exception as e:  # 429 / 5xx / timeout
            wait = 6 * (i + 1)
            print(f"  ! {type(e).__name__}: {e} – reîncerc în {wait}s", file=sys.stderr)
            time.sleep(wait)
    raise RuntimeError("Wikidata nu răspunde")


def v(row, k):
    x = row.get(k)
    return x["value"] if x else None


def qid(uri):
    return int(uri.rsplit("Q", 1)[1])


def claims(where, props):
    """Datele elementelor alese de `where`, cu precizie, calendar și rang: {qid: {P: [(Date, preferată)]}}."""
    parts = " UNION ".join(
        f"{{ ?x p:{p} ?st. ?st psv:{p} ?tv; wikibase:rank ?rk. BIND('{p}' AS ?k) }}" for p in props)
    q = f"""SELECT DISTINCT ?x ?k ?t ?pr ?cal ?rk WHERE {{ {where} {parts}
      ?tv wikibase:timeValue ?t; wikibase:timePrecision ?pr; wikibase:timeCalendarModel ?cal. }}"""
    out = defaultdict(lambda: defaultdict(list))
    for r in sparql(q):
        rank = (v(r, "rk") or "").rsplit("#", 1)[-1]
        if rank == "DeprecatedRank":
            continue
        d = wd.parse(v(r, "t"), v(r, "pr"), v(r, "cal") or "")
        if d:
            out[qid(v(r, "x"))][v(r, "k")].append((d, rank == "PreferredRank"))
    return out


def point(s):
    if not s or not s.startswith("Point("):
        return None
    try:
        lon, lat = s[6:-1].split()
        return round(float(lat), 3), round(float(lon), 3)
    except ValueError:
        return None


def img(s):
    if not s:
        return ""
    return urllib.parse.unquote(s.rsplit("/", 1)[1])


def short(s, n=170):
    if not s:
        return ""
    return s if len(s) <= n else s[: n - 1].rsplit(" ", 1)[0] + "…"


LABELS = """
OPTIONAL{?x rdfs:label ?en FILTER(LANG(?en)='en')}
OPTIONAL{?x rdfs:label ?ro FILTER(LANG(?ro)='ro')}
OPTIONAL{?x schema:description ?den FILTER(LANG(?den)='en')}
OPTIONAL{?x schema:description ?dro FILTER(LANG(?dro)='ro')}
OPTIONAL{?ar schema:about ?x; schema:isPartOf <https://ro.wikipedia.org/>; schema:name ?tro}
OPTIONAL{?ae schema:about ?x; schema:isPartOf <https://en.wikipedia.org/>; schema:name ?ten}
OPTIONAL{?x wdt:P18 ?img}
"""


def texts(r):
    en = v(r, "en") or v(r, "ten") or ""
    ro = v(r, "ro") or v(r, "tro") or en
    return ro, en, short(v(r, "dro")), short(v(r, "den")), v(r, "tro") or "", v(r, "ten") or "", img(v(r, "img"))


def region(lat, lon):
    if lat is None:
        return None
    if lon < -30 or lon > 170:
        return "am" if lon < -30 and lon > -170 else "oc"
    if lat < -11 and lon > 105:
        return "oc"
    if lat >= 42 and lon <= 60:
        return "eu"
    if lat >= 36 and lon <= 26:
        return "eu"
    if lat >= 12 and lon <= 63:
        return "me"
    if lat < 12 and lon <= 52:
        return "af"
    return "as"


def era(y):
    return "ant" if y < 500 else "med" if y < 1500 else "emod" if y < 1800 else "mod" if y < 1914 else "cont"


REGIONS = {"eu": "Europa", "me": "Orientul Mijlociu & Africa de Nord", "af": "Africa subsahariană", "as": "Asia", "am": "Americile", "oc": "Oceania"}
ERAS = {"ant": "Antichitate", "med": "Evul Mediu", "emod": "Epoca modernă timpurie", "mod": "Secolul XIX", "cont": "Epoca contemporană"}


def events():
    out = {}
    for cls, cat in EVENT_CLASSES.items():
        where = f"?x wdt:P31 wd:{cls}; wikibase:sitelinks ?links. FILTER(?links >= {PACK_MIN})"
        q = f"""SELECT ?x ?links ?c1 ?c2 ?en ?ro ?den ?dro ?tro ?ten ?img WHERE {{ {where}
          OPTIONAL{{?x wdt:P625 ?c1}} OPTIONAL{{?x wdt:P276/wdt:P625 ?c2}} {LABELS} }}"""
        try:
            dates = claims(where, ("P585", "P580", "P582"))
            rows = sparql(q)
        except RuntimeError:
            print(f"  ! {cls} sărit", file=sys.stderr)
            continue
        n0 = len(out)
        for r in rows:
            k = qid(v(r, "x"))
            if k in out:
                continue
            d, end = wd.event_dates(dates.get(k, {}))
            if not d:
                continue
            c = point(v(r, "c1")) or point(v(r, "c2"))
            ro, en, dro, den, tro, ten, im = texts(r)
            if not en and not ro:
                continue
            out[k] = [k, d.y, d.m, d.d, cat, c[0] if c else None, c[1] if c else None, ro, en, dro, den, tro, ten, im,
                      int(v(r, "links")), end]
        print(f"  {cls} ({cat}): +{len(out) - n0}", flush=True)
        time.sleep(1)
    # învingătorii bătăliilor (P1346)
    for cls in ("Q178561", "Q188055", "Q1261499"):
        q = f"""SELECT ?x ?w ?wro ?wen WHERE {{ ?x wdt:P31 wd:{cls}; wikibase:sitelinks ?l. FILTER(?l >= {PACK_MIN})
          ?x wdt:P1346 ?w. OPTIONAL{{?w rdfs:label ?wro FILTER(LANG(?wro)='ro')}} OPTIONAL{{?w rdfs:label ?wen FILTER(LANG(?wen)='en')}} }}"""
        try:
            rows = sparql(q)
        except RuntimeError:
            continue
        for r in rows:
            k = qid(v(r, "x"))
            name = v(r, "wro") or v(r, "wen")
            if k in out and name:
                rec = out[k]
                while len(rec) < 17:
                    rec.append(None)
                rec[16] = (rec[16] or []) + ([name] if name not in (rec[16] or []) else [])
        time.sleep(1)
    return list(out.values())


def spans(classes, grp, cat, minl):
    out = {}
    for cls in classes:
        where = f"?x wdt:P31 wd:{cls}; wikibase:sitelinks ?links. FILTER(?links >= {minl})"
        q = f"""SELECT ?x ?links ?en ?ro ?den ?dro ?tro ?ten ?img WHERE {{ {where} {LABELS} }}"""
        try:
            dates = claims(where, ("P580", "P582", "P571", "P576"))
            rows = sparql(q)
        except RuntimeError:
            print(f"  ! {cls} sărit", file=sys.stderr)
            continue
        for r in rows:
            k = qid(v(r, "x"))
            if k in out:
                continue
            t = dates.get(k, {})
            s = wd.first_known(wd.pick(t.get("P580", [])), wd.pick(t.get("P571", [])))
            e = wd.first_known(wd.pick(t.get("P582", []), last=True), wd.pick(t.get("P576", []), last=True))
            if not s or not e or e.y < s.y or e.y - s.y > 3500:
                continue
            ro, en, dro, den, tro, ten, im = texts(r)
            out[k] = [k, s.y, e.y, grp, cat, ro, en, dro or den, tro, ten, int(v(r, "links")), im]
        print(f"  {cls} ({grp}): {len(out)}")
        time.sleep(1)
    return list(out.values())


def people(minl):
    out = {}
    ranges = [(y, y + 100) for y in range(-800, 1700, 100)] + [(y, y + 10) for y in range(1700, 2010, 10)]
    for a, b in ranges:
        if over_budget():
            print("  ! buget de timp depășit – opresc oamenii aici", file=sys.stderr)
            break
        def lit(y):
            return f'"{"-" if y < 0 else ""}{abs(y):04d}-01-01T00:00:00Z"^^xsd:dateTime'
        where = f"""?x wdt:P569 ?b. FILTER(?b >= {lit(a)} && ?b < {lit(b)})
          ?x wikibase:sitelinks ?links. FILTER(?links >= {minl}) ?x wdt:P31 wd:Q5."""
        q = f"""SELECT ?x ?links ?bc ?en ?ro ?den ?dro ?tro ?ten ?img WHERE {{ {where}
          OPTIONAL{{?x wdt:P19/wdt:P625 ?bc}} {LABELS} }}"""
        try:
            dates = claims(where, ("P569", "P570"))
            rows = sparql(q, tries=3)
        except RuntimeError:
            print(f"  ! oameni {a}–{b} sărit", file=sys.stderr)
            continue
        for r in rows:
            k = qid(v(r, "x"))
            if k in out:
                continue
            t = dates.get(k, {})
            years = wd.life(wd.pick(t.get("P569", [])), wd.pick(t.get("P570", [])))
            if not years:
                continue
            c = point(v(r, "bc"))
            ro, en, dro, den, tro, ten, im = texts(r)
            out[k] = [k, years[0], years[1], ro, en, dro or den, tro, ten, im, int(v(r, "links")),
                      c[0] if c else None, c[1] if c else None]
            if years[2]:
                out[k].append(1)  # an estimat: aplicația îl arată cu „≈”
        print(f"  oameni {a}–{b}: {len(out)}")
        time.sleep(1)
    return list(out.values())


def cities(minl):
    vals = " ".join("wd:" + c for c in CITY_CLASSES)
    where = f"VALUES ?cls {{ {vals} }} ?x wdt:P31 ?cls; wikibase:sitelinks ?links. FILTER(?links >= {minl})"
    q = f"""SELECT ?x ?links ?c ?en ?ro WHERE {{ {where} ?x wdt:P625 ?c.
      OPTIONAL{{?x rdfs:label ?en FILTER(LANG(?en)='en')}} OPTIONAL{{?x rdfs:label ?ro FILTER(LANG(?ro)='ro')}} }}"""
    out = {}
    try:
        dates = claims(where, ("P571", "P576"))
        rows = sparql(q)
    except RuntimeError:
        return []
    for r in rows:
        k = qid(v(r, "x"))
        if k in out:
            continue
        c = point(v(r, "c"))
        if not c:
            continue
        t = dates.get(k, {})
        inc, dis = wd.pick(t.get("P571", [])), wd.pick(t.get("P576", []), last=True)
        en = v(r, "en") or ""
        out[k] = [k, c[0], c[1], v(r, "ro") or en, en, int(v(r, "links")), inc.y if inc else None, dis.y if dis else None, []]
    q2 = f"""SELECT ?x ?nm ?e WHERE {{
      VALUES ?cls {{ {vals} }} ?x wdt:P31 ?cls; wikibase:sitelinks ?links. FILTER(?links >= {minl})
      ?x p:P1448 ?st. ?st ps:P1448 ?nm; pq:P582 ?e. }}"""
    try:
        for r in sparql(q2, tries=3):
            k = qid(v(r, "x"))
            nm = r.get("nm", {})
            if k in out and nm.get("xml:lang", "") in LATIN_LANGS:
                e = wd.parse(v(r, "e"))
                if e and [nm["value"], e.y] not in out[k][8]:
                    out[k][8].append([nm["value"], e.y])
    except RuntimeError:
        pass
    for c in out.values():
        c[8].sort(key=lambda x: x[1])
    print(f"  orașe: {len(out)}")
    return list(out.values())


def main():
    print("Evenimente…")
    ev = events()
    print("Războaie / state / epoci…")
    sp = spans(WAR_CLASSES, "war", "war", 25) + spans(STATE_CLASSES, "pol", "pol", 35) + spans(PERIOD_CLASSES, "idea", "cult", 30)
    print("Oameni…")
    pp = people(55)
    print("Orașe…")
    ct = cities(45)

    ev.sort(key=lambda e: -e[14])
    core = [e for e in ev if e[14] >= CORE_MIN][:CORE_EVENTS]
    core_ids = {e[0] for e in core}
    pp.sort(key=lambda p: -p[9])
    core_pp = pp[:3500]

    packs = defaultdict(list)
    for e in ev:
        if e[0] in core_ids or e[5] is None:
            continue
        packs[f"{region(e[5], e[6])}-{era(e[1])}"].append(e)
    for p in pp[3500:]:
        if p[10] is None or p[9] < 25:
            continue
        packs[f"{region(p[10], p[11])}-{era(p[1])}"].append(["P"] + p)

    os.makedirs(OUT_WEB, exist_ok=True)
    os.makedirs(OUT_PACKS, exist_ok=True)
    gen = time.strftime("%Y-%m-%d")
    with open(os.path.join(OUT_WEB, "core.json"), "w", encoding="utf-8") as f:
        json.dump({"v": 2, "gen": gen, "events": core, "spans": sp, "people": core_pp, "cities": ct}, f, ensure_ascii=False, separators=(",", ":"))
    man = {"v": 2, "gen": gen, "base": BASE_URL, "regions": REGIONS, "eras": ERAS, "packs": []}
    for pid, items in sorted(packs.items()):
        r, e = pid.split("-")
        raw = json.dumps({"id": pid, "gen": gen, "items": items}, ensure_ascii=False, separators=(",", ":")).encode()
        gz = gzip.compress(raw, 9)
        with open(os.path.join(OUT_PACKS, pid + ".json.gz"), "wb") as f:
            f.write(gz)
        man["packs"].append({"id": pid, "r": r, "e": e, "n": len(items), "bytes": len(gz)})
    for path in (os.path.join(OUT_WEB, "manifest.json"), os.path.join(OUT_PACKS, "manifest.json")):
        with open(path, "w", encoding="utf-8") as f:
            json.dump(man, f, ensure_ascii=False, separators=(",", ":"))
    tot = sum(p["bytes"] for p in man["packs"])
    print(f"core: {len(core)} evenimente, {len(sp)} perioade, {len(core_pp)} oameni, {len(ct)} orașe")
    print(f"pachete: {len(man['packs'])}, {sum(p['n'] for p in man['packs'])} elemente, {tot/1e6:.1f} MB")


if __name__ == "__main__":
    try:
        main()
    except RuntimeError as e:
        print(f"EȘEC: {e}", file=sys.stderr)
        sys.exit(1)
