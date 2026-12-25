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
import gzip, json, os, sys, time, urllib.error, urllib.parse, urllib.request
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
TREATIES = {"Q131569", "Q625298"}
WAR_CLASSES = ["Q198", "Q8465", "Q103495", "Q864113"]  # Q864113 = război prin interpuși (Vietnam)
STATE_CLASSES = ["Q3024240", "Q48349", "Q12759805", "Q28171280"]
PERIOD_CLASSES = ["Q11514315", "Q6428674"]
CITY_CLASSES = ["Q515", "Q1549591", "Q200250", "Q15661340", "Q5119", "Q1637706"]
LATIN_LANGS = {"ro", "en", "de", "hu", "tr", "it", "fr", "pl", "es", "pt", "nl", "cs", "hr", "sq", "sk", "sl"}


T0 = time.time()
BUDGET = float(os.environ.get("DATA_BUDGET_MIN", "70")) * 60  # după buget importul se oprește, fără să scrie nimic


def over_budget():
    return time.time() - T0 > BUDGET


def sparql(q, tries=4):
    """Răspunsul WDQS sau RuntimeError. Un import incomplet nu are voie să ajungă la scriere."""
    data = urllib.parse.urlencode({"query": q, "format": "json"}).encode()
    for i in range(tries):
        if over_budget():
            raise RuntimeError("buget de timp depășit")
        wait = 6 * (i + 1)
        try:
            t = time.time()
            req = urllib.request.Request(EP, data=data, headers={"User-Agent": UA, "Accept": "application/sparql-results+json"})
            with urllib.request.urlopen(req, timeout=70) as r:
                rows = json.load(r)["results"]["bindings"]
            print(f"    ({len(rows)} rânduri, {time.time() - t:.0f}s)", flush=True)
            time.sleep(.5)
            return rows
        except urllib.error.HTTPError as e:
            error = e
            if e.code == 429:   # limita de utilizare: așteptăm cât cere serverul
                wait = max(wait, min(120, int(e.headers.get("Retry-After") or 60)))
        except Exception as e:  # 5xx / timeout / răspuns tăiat
            error = e
        print(f"  ! {type(error).__name__}: {error} – reîncerc în {wait}s", file=sys.stderr, flush=True)
        time.sleep(wait)
    raise RuntimeError("Wikidata nu răspunde")


def v(row, k):
    x = row.get(k)
    return x["value"] if x else None


def qid(uri):
    return int(uri.rsplit("Q", 1)[1])


def batches(ids, query, size=200, smallest=10):
    """Rulează query(valori) pe loturi de ID-uri. Un lot care nu merge se împarte; cel mai mic care eșuează oprește importul."""
    ids = list(ids)
    for i in range(0, len(ids), size):
        part = ids[i:i + size]
        try:
            rows = sparql(query(" ".join(f"wd:Q{k}" for k in part)), tries=3)
        except RuntimeError:
            if len(part) <= smallest or over_budget():
                raise
            rows = batches(part, query, max(smallest, len(part) // 4), smallest)
        yield from rows


def listed(where):
    """ID-urile și numărul de articole pentru elementele alese de `where`. Interogare ușoară, fără etichete."""
    rows = sparql(f"SELECT DISTINCT ?x ?links WHERE {{ {where} }}", tries=6)
    return {qid(v(r, "x")): int(v(r, "links")) for r in rows}


def complete(ids, query):
    """{qid: primul rând} pentru interogări în care tot ce urmează după VALUES e OPTIONAL.
    Fiecare ID cerut trebuie să apară; un răspuns 200 gol sau tăiat se reîncearcă, apoi oprește importul."""
    out, missing = {}, list(ids)
    for _ in range(3):
        for r in batches(missing, query):
            out.setdefault(qid(v(r, "x")), r)
        missing = [k for k in missing if k not in out]
        if not missing:
            return out
        print(f"  ! lipsesc {len(missing)} elemente din răspuns", file=sys.stderr, flush=True)
    raise RuntimeError(f"răspuns incomplet: lipsesc {len(missing)} elemente")


def details(ids, select="", where=""):
    """Etichete, descrieri, articole și imagine. `where` conține doar OPTIONAL."""
    return complete(ids, lambda vals: f"SELECT ?x {select} ?en ?ro ?den ?dro ?tro ?ten ?img WHERE {{ "
                                      f"VALUES ?x {{ {vals} }} {where} {LABELS} }}")


def claims(ids, props):
    """Datele, cu precizie, calendar și rang: {qid: {P: [(Date, preferată)]}}."""
    out = defaultdict(lambda: defaultdict(list))
    for p in props:
        for r in batches(ids, lambda vals: f"""SELECT ?x ?t ?pr ?cal ?rk WHERE {{ VALUES ?x {{ {vals} }}
              ?x p:{p} ?st. ?st psv:{p} ?tv; wikibase:rank ?rk.
              ?tv wikibase:timeValue ?t; wikibase:timePrecision ?pr; wikibase:timeCalendarModel ?cal. }}"""):
            rank = (v(r, "rk") or "").rsplit("#", 1)[-1]
            d = wd.parse(v(r, "t"), v(r, "pr"), v(r, "cal") or "")
            if d and rank != "DeprecatedRank":
                out[qid(v(r, "x"))][p].append((d, rank == "PreferredRank"))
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
    kind = {}
    for cls, cat in EVENT_CLASSES.items():
        found = listed(f"?x wdt:P31 wd:{cls}; wikibase:sitelinks ?links. FILTER(?links >= {PACK_MIN})")
        new = {k: (n, cat, cls) for k, n in found.items() if k not in kind}
        kind.update(new)
        print(f"  {cls} ({cat}): +{len(new)}", flush=True)
    dates = claims(kind, ("P585", "P580", "P582"))
    rows = details(dates, "?c1 ?c2", "OPTIONAL{?x wdt:P625 ?c1} OPTIONAL{?x wdt:P276/wdt:P625 ?c2}")
    out = {}
    for k, (links, cat, cls) in kind.items():
        d, end = wd.event_dates(dates.get(k, {}), signed=cls in TREATIES)
        r = rows.get(k)
        if not d or not r:
            continue
        c = point(v(r, "c1")) or point(v(r, "c2"))
        ro, en, dro, den, tro, ten, im = texts(r)
        if not en and not ro:
            continue
        out[k] = [k, d.y, d.m, d.d, cat, c[0] if c else None, c[1] if c else None, ro, en, dro, den, tro, ten, im, links, end]
    # învingătorii bătăliilor (P1346)
    fights = [k for k in out if kind[k][2] in ("Q178561", "Q188055", "Q1261499")]
    for r in batches(fights, lambda vals: f"""SELECT ?x ?wro ?wen WHERE {{ VALUES ?x {{ {vals} }} ?x wdt:P1346 ?w.
          OPTIONAL{{?w rdfs:label ?wro FILTER(LANG(?wro)='ro')}} OPTIONAL{{?w rdfs:label ?wen FILTER(LANG(?wen)='en')}} }}"""):
        name = v(r, "wro") or v(r, "wen")
        rec = out[qid(v(r, "x"))]
        if name:
            if len(rec) < 17:
                rec.append([])
            if name not in rec[16]:
                rec[16].append(name)
    return list(out.values())


def spans(classes, grp, cat, minl):
    links = {}
    for cls in classes:
        for k, n in listed(f"?x wdt:P31 wd:{cls}; wikibase:sitelinks ?links. FILTER(?links >= {minl})").items():
            links.setdefault(k, n)
    dates = claims(links, ("P580", "P582", "P571", "P576"))
    rows = details(dates)
    out = []
    for k, n in links.items():
        t, r = dates.get(k, {}), rows.get(k)
        s = wd.first_known(wd.pick(t.get("P580", [])), wd.pick(t.get("P571", [])))
        e = wd.first_known(wd.pick(t.get("P582", []), last=True), wd.pick(t.get("P576", []), last=True))
        if not r or not s or not e or e.y < s.y or e.y - s.y > 3500:
            continue
        ro, en, dro, den, tro, ten, im = texts(r)
        out.append([k, s.y, e.y, grp, cat, ro, en, dro or den, tro, ten, n, im])
    print(f"  {grp}: {len(out)}")
    return out


def people(minl):
    # Pornim de la numărul de articole (rangeSafe folosește indexul): puține elemente, apoi doar oamenii dintre ele.
    links = {}
    for a, b in ((minl, 65), (65, 80), (80, 110), (110, 1000)):
        found = listed(f"hint:Query hint:optimizer \"None\". ?x wikibase:sitelinks ?links. hint:Prior hint:rangeSafe true. "
                            f"FILTER(?links >= {a} && ?links < {b}) ?x wdt:P31 wd:Q5.")
        if not found:
            raise RuntimeError(f"niciun om cu {a}–{b} articole")
        links.update(found)
    dates = claims(links, ("P569", "P570"))
    rows = details(dates, "?bc", "OPTIONAL{?x wdt:P19/wdt:P625 ?bc}")
    out = []
    for k, n in links.items():
        t, r = dates.get(k, {}), rows.get(k)
        years = wd.life(wd.pick(t.get("P569", [])), wd.pick(t.get("P570", [])))
        if not r or not years:
            continue
        c = point(v(r, "bc"))
        ro, en, dro, den, tro, ten, im = texts(r)
        out.append([k, years[0], years[1], ro, en, dro or den, tro, ten, im, n, c[0] if c else None, c[1] if c else None])
        if years[2]:
            out[-1].append(1)  # an estimat: aplicația îl arată cu „≈”
    print(f"  oameni: {len(out)} din {len(links)}")
    if len(out) < .9 * len(links):  # aproape toți oamenii atât de cunoscuți au o dată
        raise RuntimeError("prea mulți oameni fără nicio dată")
    return out


def cities(minl):
    links = {}
    for cls in CITY_CLASSES:
        links.update(listed(f"?x wdt:P31 wd:{cls}; wikibase:sitelinks ?links. FILTER(?links >= {minl})"))
    dates = claims(links, ("P571", "P576"))
    out = {}
    rows = complete(links, lambda vals: f"""SELECT ?x ?c ?en ?ro WHERE {{ VALUES ?x {{ {vals} }} OPTIONAL{{?x wdt:P625 ?c}}
          OPTIONAL{{?x rdfs:label ?en FILTER(LANG(?en)='en')}} OPTIONAL{{?x rdfs:label ?ro FILTER(LANG(?ro)='ro')}} }}""")
    for k, r in rows.items():
        c = point(v(r, "c"))
        if not c:
            continue
        t = dates.get(k, {})
        inc, dis = wd.pick(t.get("P571", [])), wd.pick(t.get("P576", []), last=True)
        en = v(r, "en") or ""
        out[k] = [k, c[0], c[1], v(r, "ro") or en, en, links[k], inc.y if inc else None, dis.y if dis else None, []]
    for r in batches(out, lambda vals: f"""SELECT ?x ?nm ?e WHERE {{ VALUES ?x {{ {vals} }}
          ?x p:P1448 ?st. ?st ps:P1448 ?nm; pq:P582 ?e. }}"""):
        k, nm, e = qid(v(r, "x")), r.get("nm", {}), wd.parse(v(r, "e"))
        if e and nm.get("xml:lang", "") in LATIN_LANGS and [nm["value"], e.y] not in out[k][8]:
            out[k][8].append([nm["value"], e.y])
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
