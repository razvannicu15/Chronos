"""Reguli comune pentru datele Wikidata: precizie, calendar, alegerea datei și a funcției. Fără rețea.

În RDF (WDQS), o dată are valoare, precizie și calendar:
- zilele iuliene sunt mutate în calendarul gregorian proleptic (Hastings = 1066-10-20);
- anii î.Hr. sunt mutați cu 1 (-0043 = 44 î.Hr.) doar de la precizia „an” în sus;
  la deceniu, secol și mileniu rămân neatinși (Atena: -7000, precizie 6)."""
from collections import namedtuple

MILLENNIUM, CENTURY, DECADE, YEAR, MONTH, DAY = 6, 7, 8, 9, 10, 11
JULIAN = "Q1985786"
Date = namedtuple("Date", "y m d prec")   # an istoric fără anul 0; m = d = 0 dacă nu se cunosc


def _to_julian(y, m, d):
    """Gregorian proleptic -> iulian; y astronomic (0 = 1 î.Hr.)."""
    a = (14 - m) // 12
    yy, mm = y + 4800 - a, m + 12 * a - 3
    c = d + (153 * mm + 2) // 5 + 365 * yy + yy // 4 - yy // 100 + yy // 400 - 32045 + 32082
    n = (4 * c + 3) // 1461
    e = c - 1461 * n // 4
    k = (5 * e + 2) // 153
    return n - 4800 + k // 10, k + 3 - 12 * (k // 10), e - (153 * k + 2) // 5 + 1


def parse(value, prec=None, cal=""):
    """Data din RDF -> Date. Fără precizie presupunem doar anul."""
    if not value:
        return None
    neg = value.startswith("-")
    try:
        y, m, rest = value.lstrip("+-").split("-", 2)
        y, m, d = int(y), int(m), int(rest[:2])
    except ValueError:
        return None
    prec = YEAR if prec in (None, "") else int(prec)
    if prec < YEAR:
        return Date(-y if neg else y, 0, 0, prec) if y else None
    y = -y if neg else y
    if prec < DAY:
        return Date(y - 1 if y <= 0 else y, m if prec == MONTH else 0, 0, prec)
    # Datele rusești de după reforma din 1582 rămân pe stil nou.
    if cal.endswith(JULIAN) and (y, m, d) < (1582, 10, 15):
        y, m, d = _to_julian(y, m, d)
    return Date(y - 1 if y <= 0 else y, m, d, prec)


def pick(claims, last=False):
    """Cea mai bună dintre valorile (Date, preferată): întâi cele cunoscute măcar la nivel de an,
    apoi rangul preferat, apoi prima dată cronologic (sau ultima)."""
    claims = [c for c in claims if c[0]]
    if not claims:
        return None
    top = max((c[0].prec >= YEAR, bool(c[1])) for c in claims)
    dates = [c[0] for c in claims if (c[0].prec >= YEAR, bool(c[1])) == top]
    return (max if last else min)(dates, key=lambda x: (x.y, x.m, x.d))


def first_known(*dates):
    """Prima dată precisă; dacă nu există, prima aproximativă."""
    dates = [d for d in dates if d]
    return next((d for d in dates if d.prec >= YEAR), dates[0] if dates else None)


def event_dates(claims, signed=False):
    """{P585, P580, P582: [(Date, preferată)]} -> (început, an de sfârșit | None).
    signed: la tratate P585 e semnarea, iar P580 doar intrarea în vigoare."""
    start = first_known(*(pick(claims.get(p, [])) for p in (("P585", "P580") if signed else ("P580", "P585"))))
    if start and start.prec >= YEAR:    # „2002” nu ascunde „12 octombrie 2002”
        same = [d for p in ("P580", "P585") for d, _ in claims.get(p, [])
                if d and d.prec > start.prec and d.y == start.y and start.m in (0, d.m)]
        start = min(same, key=lambda d: (-d.prec, d.m, d.d), default=start)
    end = pick(claims.get("P582", []), last=True)
    if not start:
        return None, None
    return start, end.y if end and end.prec >= YEAR and end.y > start.y else None


def _middle(date):
    """An de reper pentru o dată aproximativă: mijlocul deceniului sau al secolului."""
    if date.prec == DECADE:
        return date.y + 5 if date.y > 0 else date.y - 5
    c = (abs(date.y) + 99) // 100
    return (c * 100 - 50) if date.y > 0 else -(c * 100 - 50)


def life(birth, death):
    """(naștere, deces, estimat) sau None. Datele mai vagi decât secolul nu spun nimic util."""
    b = birth if birth and birth.prec >= CENTURY else None
    d = death if death and death.prec >= CENTURY else None
    guess = bool((b and b.prec < YEAR) or (d and d.prec < YEAR))
    by = None if not b else b.y if b.prec >= YEAR else _middle(b)
    dy = None if not d else d.y if d.prec >= YEAR else _middle(d)
    if dy is not None and (by is None or (b.prec < YEAR and by > dy - 20)):
        by, guess = dy - 60, True       # doar decesul e cunoscut
        by = by - 1 if by <= 0 < dy else by
    if by is None:
        return None
    if dy is not None and dy < by:
        dy = None                       # date contradictorii: nu inventăm decesul
    return by, dy, guess


def term_ok(pol, pos, start, end, juris, subclasses, span):
    """Aparține mandatul acestui stat? pos lipsește la afirmațiile făcute direct pe stat (P35)."""
    if not pos:
        return True
    j = juris.get(pos, ())
    if pol in j:
        return True
    if not j and subclasses.get(pos, 0) >= 3:
        return False                    # titlu generic: „sultan”, „rege”, „han”
    return bool(span) and start <= span[1] and (end is None or end >= span[0]) and start >= span[0] - 1
