# Acoperirea atlasului la 14 decembrie 2026

Baza verificată este commitul 421dc31d, împreună cu core.json din release-ul data, generat la 10 decembrie 2026. Am verificat separat stratul editorial. Rezultatele de mai jos descriu sursele, înainte de completările și corecțiile din interfață.

## Harta politică

Cele 55 de fișiere Cliopatria conțin 1.833 de denumiri distincte cu geometrie. Unele sunt variante ale aceluiași nume. Am selectat din fișierul fiecărui secol toate geometriile al căror interval include anul, cu ambele capete incluse.

| An | Geometrii | Cu listă de conducători | Fără etichetă RO identificată | Perechi suprapuse |
|---|---:|---:|---:|---:|
| 500 î.Hr. | 52 | 2 | 23 | 0 |
| 50 î.Hr. | 54 | 5 | 9 | 1 |
| 100 | 50 | 5 | 9 | 1 |
| 500 | 64 | 10 | 12 | 1 |
| 700 | 79 | 12 | 12 | 2 |
| 900 | 126 | 24 | 17 | 0 |
| 1000 | 142 | 31 | 16 | 1 |
| 1200 | 154 | 45 | 19 | 2 |
| 1500 | 166 | 43 | 23 | 2 |
| 1800 | 183 | 49 | 36 | 3 |
| 1900 | 107 | 53 | 17 | 1 |

„Cu listă” înseamnă că identificatorul are cel puțin o intrare în rulers.json, indiferent de an. Interfața poate folosi și funcții politice sau date editoriale. Pentru română am verificat RO_STATES, RO_POL, roState și polity_ro. Un nume propriu poate fi corect și fără o traducere dedicată.

Pentru perechi cu nume diferite am căutat intersecții care acoperă peste 50% din geometria mai mică, în planul longitudine-latitudine, după repararea geometriilor cu Shapely buffer(0). Verificarea este orientativă. Enclavele, vasalitatea și reprezentările la scări diferite pot justifica suprapuneri.

- Teotihuacán și Teotihuacan folosesc același Q172613 în cele patru eșantioane dintre 50 î.Hr. și 700. Înainte de unificare trebuie comparate orașul și teritoriul reprezentat.
- De verificat separat Chimu și Chimu Empire în 1200, Kingdom of Imerina și Merina Kingdom în 1800, Bahrain și protectoratul în 1900.
- Într-un sondaj al denumirilor englezești din hărți și din spans, am găsit Indus, Kush, Axum/Aksum, Ghana, Maurya și Srivijaya. Pentru Nok, Caral/Norte Chico, Chavín și Cahokia/Mississippi nu am găsit corespondent direct. Merită verificate aliasurile și siturile înainte de completare.

## Evenimente

Release-ul are 2.785 de evenimente în nucleu. Regiunea de control este dreptunghiul 19–32° E și 42–49° N, care include o parte din bazinul carpatic, Dunărea de Jos și vestul Pontului. Numărătoarea folosește anul și coordonatele evenimentului. Pachetele opționale, perioadele și fișele editoriale sunt excluse.

| Interval | Global | Regiune |
|---|---:|---:|
| 700–1 î.Hr. | 148 | 0 |
| 1–300 | 20 | 2 |
| 301–600 | 36 | 2 |
| 601–800 | 62 | 2 |
| 801–1000 | 35 | 4 |
| 1001–1200 | 69 | 2 |
| 1201–1500 | 173 | 15 |
| 1501–1800 | 364 | 24 |
| 1801–2000 | 1331 | 48 |

Cele opt evenimente regionale din 301–1000 sunt legate acum din fișe. Completările acoperă și așezări, creștinarea Bulgariei și comunități. Limita la anul 1000 indică sfârșitul perioadei analizate. Contururile culturale sunt aproximative.

## Verificări la actualizare

Rulați `node test/atlas_history.js /cale/către/core.json` pe un import nou. Fără argument se verifică datele incluse în proiect. Testul verifică geometria și legăturile interne, regii și perioadele Daciei, precum și 17 identificatori din import. Testul `python test/atlas_browser.py` verifică navigarea și cazul unui import gol. Aceste teste nu modifică fluxul de publicare.
