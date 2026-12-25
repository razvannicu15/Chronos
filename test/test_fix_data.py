"""Checks atlas/data/fix.json against the imported data it corrects."""
import json
import re
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "atlas" / "data"
load = lambda name: json.loads((DATA / name).read_text(encoding="utf-8"))
FIX, CORE = load("fix.json"), load("core.json")
DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]


def test_records_point_at_the_named_item():
    for kind, rows, name in (("ev", "events", 8), ("sp", "spans", 6),
                             ("pp", "people", 4), ("ct", "cities", 4)):
        source = {str(r[0]): r[name] for r in CORE[rows]}
        for qid, value in FIX[kind].items():
            # An item can leave the core import; if present, it must be the one that was reviewed.
            assert source.get(qid, value[-1]) == value[-1], (kind, qid)


def test_dates_are_possible():
    for year, month, day, end, name in FIX["ev"].values():
        assert year != 0 and 0 <= month <= 12, name
        assert 0 <= day <= (DAYS[month - 1] if month else 0), name
        assert end is None or end >= year, name
    for kind in ("sp", "pp"):
        for start, end, *flag, name in FIX[kind].values():
            assert start < end if end is not None else kind == "pp" and start > 1920, name  # null = alive
            assert flag in ([], [0], [1]), name  # 1 = estimated birth or death


def test_sieges_start_before_they_end():
    # The import mixed starts, surrenders and shifted days: these were caught in review.
    assert FIX["ev"]["815177"][:3] == [1147, 0, 0]   # Lisbon, June or July to October
    assert FIX["ev"]["642117"][:3] == [1097, 5, 14]  # Nicaea, surrendered on 19 June


def test_ruler_rows():
    for group in ("rul", "off"):
        for key, fix in FIX[group].items():
            assert set(fix) <= {"clip", "keep", "drop", "set", "add"}, key
            for row in fix.get("add", []):
                assert len(row) == (8 if group == "off" else 6), row
                assert row[1] is None or row[0] <= row[1], row
                assert re.fullmatch(r"Q\d+|m:[a-z0-9-]+", row[2]), row
