"""Wikidata import rules, checked offline with values copied from Wikidata's RDF export."""
import io
import json
import re
import runpy
import sys
import urllib.parse
import urllib.request
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tool"))
import build_data
import wd_rules as wd

JUL, GREG = "http://www.wikidata.org/entity/Q1985786", "http://www.wikidata.org/entity/Q1985727"
WD = "http://www.wikidata.org/entity/"
D = lambda t, p, c=GREG: wd.parse(t + "T00:00:00Z", p, c)


@pytest.mark.parametrize("raw,prec,cal,want", [
    ("1066-10-20", 11, JUL, (1066, 10, 14)),       # Hastings, shifted by the RDF export
    ("-0043-03-13", 11, JUL, (-44, 3, 15)),        # Ides of March
    ("1571-10-17", 11, JUL, (1571, 10, 7)),        # Lepanto
    ("1815-06-18", 11, GREG, (1815, 6, 18)),
    ("1709-07-08", 11, JUL, (1709, 7, 8)),         # Poltava keeps its New Style date
    ("2023-06-01", 10, GREG, (2023, 6, 0)),        # month known, day unknown
    ("1900-01-01", 11, GREG, (1900, 1, 1)),        # a real 1 January
    ("1900-01-01", 9, GREG, (1900, 0, 0)),
    ("-7000-01-01", 6, GREG, (-7000, 0, 0)),       # Athens: millennia are not shifted
    ("-0050-01-01", 9, GREG, (-51, 0, 0)),
    ("0000-01-01", 9, GREG, (-1, 0, 0)),
])
def test_parse(raw, prec, cal, want):
    assert D(raw, prec, cal)[:3] == want


def test_event_prefers_exact_start_over_decade():
    claims = {"P585": [(D("2010-01-01", 8), False)], "P580": [(D("2013-11-21", 11), False)],
              "P582": [(D("2014-02-22", 11), False)]}
    start, end = wd.event_dates(claims)
    assert start[:3] == (2013, 11, 21) and end == 2014
    # An end before the start is dropped.
    uranus = {"P580": [(D("1943-02-02", 11), False)], "P582": [(D("1942-11-23", 11), False)]}
    assert wd.event_dates(uranus)[1] is None
    assert wd.event_dates({}) == (None, None)


def test_treaties_use_the_signing_date():
    versailles = {"P585": [(D("1919-06-28", 11), False)], "P580": [(D("1920-01-10", 11), False)]}
    assert wd.event_dates(versailles, signed=True)[0][:3] == (1919, 6, 28)
    assert wd.event_dates(versailles)[0][:3] == (1920, 1, 10)     # a battle keeps its start
    assert wd.event_dates({"P580": versailles["P580"]}, signed=True)[0][:3] == (1920, 1, 10)
    assert build_data.TREATIES <= set(build_data.EVENT_CLASSES)


def test_a_vague_date_does_not_hide_a_precise_one():
    year, month, day = (D("2002-01-01", 9), False), (D("2002-10-01", 10), False), (D("2002-10-12", 11), False)
    assert wd.event_dates({"P585": [year, day]})[0][:3] == (2002, 10, 12)
    assert wd.event_dates({"P580": [year], "P585": [day]})[0][:3] == (2002, 10, 12)
    assert wd.event_dates({"P580": [month], "P585": [day]})[0][:3] == (2002, 10, 12)
    later = (D("2002-12-05", 11), False)        # another month does not refine October
    assert wd.event_dates({"P580": [month], "P585": [later]})[0][:3] == (2002, 10, 0)
    assert wd.event_dates({"P580": [year], "P585": [(D("2003-02-01", 11), False)]})[0][:3] == (2002, 0, 0)


def test_known_year_beats_preferred_millennium():
    # Attila: the preferred birth is "1st millennium", the other claims are years.
    birth = wd.pick([(D("0395-01-01", 9), False), (D("0400-01-01", 9), False), (D("0500-01-01", 6), True)])
    assert wd.life(birth, D("0453-01-01", 9)) == (395, 453, False)


@pytest.mark.parametrize("birth,death,want", [
    (("1200-01-01", 7), ("1187-10-20", 11), (1150, 1187, True)),   # Urban III, "12th century"
    (("1000-01-01", 6), ("0453-01-01", 9), (393, 453, True)),
    (("-0500-01-01", 7), None, (-450, None, True)),
    (("1879-03-14", 11), ("1955-04-18", 11), (1879, 1955, False)),
    (None, ("0030-01-01", 9), (-31, 30, True)),
])
def test_life(birth, death, want):
    assert wd.life(birth and D(*birth), death and D(*death)) == want


def test_generic_titles_do_not_prove_a_state():
    juris, sub = {"Q18384454": {"Q70972"}}, {"Q43292": 40}
    ok = lambda pol, pos, s, e, span: wd.term_ok(pol, pos, s, e, juris, sub, span)
    assert ok("Q70972", "Q18384454", 1643, 1715, (990, 1791))
    assert not ok("Q402145", "Q43292", 1351, 1388, (1588, 1743))   # sultan of Delhi, Mataram
    assert not ok("Q402145", "Q43292", 1653, 1669, (1588, 1743))   # same period, still unproven
    assert ok("Q402145", "Qmataram", 1646, 1677, (1588, 1743))
    assert not ok("Q402145", "Qmataram", 1351, 1388, (1588, 1743))
    assert ok("Q218", "", 2014, 2025, (1990, 2024))


def cell(**values):
    return {k: {"value": str(x)} for k, x in values.items()}


def ids_in(q):
    return [int(x) for x in re.findall(r"wd:Q(\d+)", q.split("VALUES ?x {")[1].split("}")[0])]


class FakeWikidata:
    """Answers the light queries of build_data.py. `down` decides which queries fail for good."""
    def __init__(self, people=(171520,), down=lambda q: False):
        self.people, self.down, self.seen = list(people), down, []

    def __call__(self, q, tries=4):
        self.seen.append(q)
        if self.down(q):
            raise RuntimeError("Wikidata nu răspunde")
        rank = "http://wikiba.se/ontology#NormalRank"
        if "SELECT DISTINCT ?x ?links" in q:
            if "wd:Q178561;" in q:
                return [cell(x=WD + "Q83224", links=90)]
            if "wd:Q5." in q:
                low = int(re.search(r"\?links >= (\d+)", q)[1])
                return [cell(x=WD + f"Q{k}", links=low) for k in (self.people if low == 55 else [low])]
            if "wd:Q515;" in q:
                return [cell(x=WD + "Q100188", links=120)]
            return []
        ids = ids_in(q)
        if "psv:P585" in q and 83224 in ids:
            return [cell(x=WD + "Q83224", t="1066-10-20T00:00:00Z", pr=11, cal=JUL, rk=rank),
                    cell(x=WD + "Q83224", t="1060-01-01T00:00:00Z", pr=9, cal=GREG, rk=rank.replace("Normal", "Deprecated"))]
        if "psv:P569" in q:
            return [cell(x=WD + f"Q{k}", t="1200-01-01T00:00:00Z", pr=7, cal=JUL, rk=rank) for k in ids]
        if "psv:P570" in q:
            return [cell(x=WD + f"Q{k}", t="1187-10-27T00:00:00Z", pr=11, cal=JUL, rk=rank) for k in ids]
        if "?ten" in q:
            return [cell(x=WD + f"Q{k}", en=f"Item {k}", c1="Point(0.48 50.91)", bc="Point(9 45)") for k in ids]
        if "wdt:P625 ?c}" in q:
            return [cell(x=WD + f"Q{k}", en="Cluj-Napoca", c="Point(23.59 46.77)") for k in ids]
        if "wdt:P1346" in q:
            return [cell(x=WD + "Q83224", wen="William"), cell(x=WD + "Q83224", wen="William")]
        return []


@pytest.fixture
def importer(monkeypatch, tmp_path):
    monkeypatch.setattr(build_data.time, "sleep", lambda s: None)
    monkeypatch.setattr(build_data, "OUT_WEB", str(tmp_path / "web"))
    monkeypatch.setattr(build_data, "OUT_PACKS", str(tmp_path / "packs"))

    def use(fake):
        monkeypatch.setattr(build_data, "sparql", fake)
        return fake
    use.path = tmp_path
    return use


def test_build_data_writes_precise_dates(importer):
    fake = importer(FakeWikidata())
    build_data.main()
    core = json.loads((importer.path / "web/core.json").read_text())
    battle, person = core["events"][0], next(p for p in core["people"] if p[0] == 171520)
    assert battle[:7] == [83224, 1066, 10, 14, "war", 50.91, 0.48] and battle[16] == ["William"]
    assert person[:3] == [171520, 1150, 1187] and person[12] == 1
    assert core["cities"][0][:5] == [100188, 46.77, 23.59, "Cluj-Napoca", "Cluj-Napoca"]
    check_syntax(fake.seen)


def drop_id(kind, k, times=99):
    """A fake whose answers to one kind of query leave out one item, with HTTP 200."""
    class Partial(FakeWikidata):
        left = times

        def __call__(self, q, tries=4):
            rows = super().__call__(q, tries)
            if kind in q and "VALUES ?x {" in q and k in ids_in(q) and self.left:
                self.left -= 1
                return [r for r in rows if not r["x"]["value"].endswith(f"/Q{k}")]
            return rows
    return Partial


@pytest.mark.parametrize("kind,k", [("?ten", 4699), ("?ten", 83224), ("wdt:P625 ?c}", 100188)])
def test_a_partial_answer_is_not_success(importer, kind, k):
    importer(drop_id(kind, k)(range(1000, 4700)))
    with pytest.raises(RuntimeError, match="incomplet"):
        build_data.main()
    assert not (importer.path / "web").exists() and not (importer.path / "packs").exists()


def test_a_partial_answer_is_retried(importer):
    importer(drop_id("?ten", 4699, times=1)(range(1000, 4700)))
    build_data.main()
    assert (importer.path / "web/core.json").exists()


def test_an_empty_people_range_or_missing_dates_stop_the_import(importer):
    class NoTop(FakeWikidata):
        def __call__(self, q, tries=4):
            return [] if "?links >= 110" in q else super().__call__(q, tries)

    class NoDates(FakeWikidata):
        def __call__(self, q, tries=4):
            return [] if "psv:P569" in q or "psv:P570" in q else super().__call__(q, tries)

    for fake in (NoTop(), NoDates()):
        importer(fake)
        with pytest.raises(RuntimeError):
            build_data.main()
    assert not (importer.path / "web").exists()


def test_a_missing_batch_stops_the_import_before_writing(importer):
    people = range(1000, 4600)      # more than the 3500 kept in core, so counts alone look complete
    importer(FakeWikidata(people, down=lambda q: "psv:P569" in q and 4599 in ids_in(q)))
    with pytest.raises(RuntimeError):
        build_data.main()
    assert not (importer.path / "web").exists() and not (importer.path / "packs").exists()


@pytest.mark.parametrize("down", [
    lambda q: "SELECT DISTINCT" in q and "wd:Q44512;" in q,     # one event class
    lambda q: "SELECT DISTINCT" in q and "?links >= 110" in q,  # the best known people
    lambda q: "wdt:P1346" in q,
])
def test_every_part_is_mandatory(importer, down):
    importer(FakeWikidata(down=down))
    with pytest.raises(RuntimeError):
        build_data.main()
    assert not (importer.path / "web").exists()


def test_a_heavy_batch_is_split(importer):
    fake = importer(FakeWikidata(down=lambda q: "?ten" in q and len(ids_in(q)) > 50))
    rows = build_data.details(range(1, 401))
    assert len(rows) == 400 and rows[400]["en"]["value"] == "Item 400"


def test_expired_budget_stops_the_import(monkeypatch):
    monkeypatch.setattr(build_data, "over_budget", lambda: True)
    monkeypatch.setattr(urllib.request, "urlopen", lambda *a, **k: pytest.fail("no request after the budget"))
    with pytest.raises(RuntimeError, match="buget"):
        build_data.sparql("ASK {}")


def check_syntax(queries):
    """Parses the SPARQL when rdflib is installed; the live endpoint is not reachable from tests."""
    try:
        from rdflib.plugins.sparql import prepareQuery
    except ImportError:
        return
    ns = {"wd": WD, "wdt": "http://www.wikidata.org/prop/direct/", "p": "http://www.wikidata.org/prop/",
          "ps": "http://www.wikidata.org/prop/statement/", "psv": "http://www.wikidata.org/prop/statement/value/",
          "pq": "http://www.wikidata.org/prop/qualifier/", "pqv": "http://www.wikidata.org/prop/qualifier/value/",
          "wikibase": "http://wikiba.se/ontology#", "schema": "http://schema.org/",
          "hint": "http://www.bigdata.com/queryHints#", "rdfs": "http://www.w3.org/2000/01/rdf-schema#", "xsd": "http://www.w3.org/2001/XMLSchema#"}
    for q in queries:
        prepareQuery(q, initNs=ns)


@pytest.fixture
def scripts(monkeypatch, tmp_path):
    """Runs an import script in a scratch folder with canned answers."""
    (tmp_path / "atlas/maps/clio").mkdir(parents=True)
    (tmp_path / "atlas/data").mkdir()
    (tmp_path / "tool").mkdir()
    (tmp_path / "atlas/maps/clio/index.json").write_text(json.dumps({"ids": ["Q402145"]}))
    (tmp_path / "atlas/maps/clio/c0.json").write_text(json.dumps({"objects": {"a": {"geometries": [
        {"properties": {"Wikidata": "Q402145", "Name": "Mataram", "FromYear": 1588, "ToYear": 1743}}]}}}))
    (tmp_path / "tool/rulers_manual.json").write_text('{"add":{}}')
    (tmp_path / "atlas/data/rulers_meta.json").write_text('{"cap":{},"img":{}}')
    monkeypatch.chdir(tmp_path)
    monkeypatch.setattr("time.sleep", lambda s: None)

    def run(name, answer):
        seen = []

        def urlopen(req, timeout=0):
            q = urllib.parse.parse_qs(req.data.decode())["query"][0]
            seen.append(q)
            if answer(q) is None:
                raise TimeoutError("down")
            return io.BytesIO(json.dumps({"results": {"bindings": answer(q)}}).encode())

        monkeypatch.setattr(urllib.request, "urlopen", urlopen)
        monkeypatch.setattr(sys, "argv", [name])
        try:
            runpy.run_path(str(ROOT / "tool" / name), run_name="__main__")
        except SystemExit as stop:
            assert not stop.code
        check_syntax(seen)
        return tmp_path / "atlas/data"
    return run


def term(person, pos, start, end, name):
    return cell(pol=WD + "Q402145", pos=WD + pos, p=WD + person, s=start + "-01-01T00:00:00Z", sp=9, sc=GREG,
                e=end + "-01-01T00:00:00Z", ep=9, ec=GREG, en=name)


def test_rulers_script(scripts):
    def answer(q):
        if "?pol ?pos ?p" in q:
            return [term("Q455442", "Q43292", "1351", "1388", "Firuz Shah Tughlaq"),
                    term("Q2270649", "Q900", "1646", "1677", "Amangkurat I")]
        if "P1001 ?j" in q and "?pol ?pos" not in q:
            return [cell(pos=WD + "Q900", j=WD + "Q402145")]
        if "COUNT(DISTINCT ?c)" in q:
            return [cell(pos=WD + "Q43292", n=40)]
        return []
    out = json.loads((scripts("rulers.py", answer) / "rulers.json").read_text())
    assert [r[:4] for r in out["Q402145"]] == [[1646, 1677, "Q2270649", "Amangkurat I"]]


def test_rulers_script_keeps_the_file_when_answers_are_thin(scripts, tmp_path):
    old = {"Q402145": [[1600 + i, 1601 + i, f"Q{i}", f"R{i}", "", ""] for i in range(20)]}
    (tmp_path / "atlas/data/rulers.json").write_text(json.dumps(old))
    out = scripts("rulers.py", lambda q: [])
    assert json.loads((out / "rulers.json").read_text()) == old


def test_a_failed_ruler_batch_keeps_its_states(scripts, tmp_path):
    ids = [f"Q{i}" for i in range(101, 191)]    # three batches
    (tmp_path / "atlas/maps/clio/index.json").write_text(json.dumps({"ids": ids}))
    old = {q: [[1600, 1610, "Q9" + q[1:], "Old " + q, "", ""]] for q in ids}
    (tmp_path / "atlas/data/rulers.json").write_text(json.dumps(old))

    def answer(q):
        if "?pol ?pos ?p" not in q:
            return []
        if "wd:Q131 " in q:
            return None
        return [dict(term("Q9" + x, "", "1700", "1710", "New Q" + x), pol={"value": WD + "Q" + x}, pos={"value": ""})
                for x in re.findall(r"wd:Q(\d+) ", q.split("VALUES ?pol {")[1].split("}")[0])]
    out = json.loads((scripts("rulers.py", answer) / "rulers.json").read_text())
    assert out["Q131"][0][3] == "Old Q131" and out["Q101"][0][3] == "New Q101" and len(out) == 90


@pytest.mark.parametrize("answer", [lambda q: None if "?fen" in q else [], lambda q: []])
def test_titles_survive_failed_or_empty_answers(scripts, tmp_path, answer):
    old = [{"id": i, "en": i, "ro": i, "l": [[1700 + n, None, f"Q{n}", f"R{n}", "", "", "", ""] for n in range(9)]} for i in ("fra", "rome")]
    (tmp_path / "atlas/data/rulers.json").write_text("{}")
    (tmp_path / "atlas/data/offices.json").write_text(json.dumps(old))
    assert sorted(o["id"] for o in json.loads((scripts("explore.py", answer) / "offices.json").read_text())) == ["fra", "rome"]


def test_a_short_title_list_does_not_vanish(scripts, tmp_path):
    names = lambda n: [[1881 + i, None, f"Q{i}", f"R{i}", "", "", "", ""] for i in range(n)]
    old = [{"id": "rou", "en": "", "ro": "", "l": names(5)}, {"id": "rome", "en": "", "ro": "", "l": names(9)}]
    (tmp_path / "atlas/data/rulers.json").write_text("{}")
    (tmp_path / "atlas/data/offices.json").write_text(json.dumps(old))

    def answer(q):      # four valid terms: over 70% of five, under the minimum of five
        if '"King of Romania"@en' in q:
            return [cell(pos=WD + "Qrou", n=9)]
        if "wd:Qrou" in q:
            return [cell(p=WD + f"Q{i}", s=f"{1900 + i}-01-01T00:00:00Z", sp=9, sc=GREG, en=f"N{i}") for i in range(4)]
        return []
    out = {o["id"]: o["l"] for o in json.loads((scripts("explore.py", answer) / "offices.json").read_text())}
    assert out == {"rou": names(5), "rome": names(9)}


def test_titles_script(scripts, tmp_path):
    (tmp_path / "atlas/data/rulers.json").write_text("{}")

    def answer(q):
        if "wd:Q3439798" in q and "?fen" in q:
            return [cell(p=WD + f"Q{i}", s=f"{1600 + i}-05-14T00:00:00Z", sp=11, sc=GREG, en=f"Louis {i}") for i in range(6)]
        if '"Ottoman sultan"@en' in q:
            return [cell(pos=WD + "Qott", n=40)]
        if "wd:Qott" in q:
            return [cell(p=WD + f"Q{i}", s=f"{1917 + i}-01-01T00:00:00Z", sp=9, sc=GREG, en=f"S {i}") for i in range(12)]
        return []
    out = {o["id"]: o["l"] for o in json.loads((scripts("explore.py", answer) / "offices.json").read_text())}
    assert out["fra"][0][:4] == [1600, None, "Q0", "Louis 0"]
    assert "ott" in out and max(r[0] for r in out["ott"]) <= 1922
