# Chronos – atlas istoric

Atlas al istoriei lumii pentru Android, fără reclame: granițele, orașele și evenimentele se schimbă pe măsură ce derulezi timpul.

- **Hartă** plană sau glob 3D, granițe pentru 43 de momente din 3000 î.Hr. până azi, râuri, lacuri, mări, orașe cu numele din epocă.
- **Timeline** cu zoom de la milenii la zile, play, ⏮ ⏭ între evenimente, roată de dată.
- **Detalii** din Wikipedia (RO, apoi EN), salvate, recente, căutare.
- **Offline**: datele majore sunt incluse în APK; pachetele regiune × epocă se descarcă la cerere sau automat pe Wi-Fi.
- Teme: Lumină, Întuneric, Pergament, Auto. Limbă: română / engleză.

## Cum e construit

| Parte | Unde |
|---|---|
| Atlasul (UI) | `atlas/` – HTML/JS (d3), rulează în WebView |
| Aplicația | `lib/` – Flutter: WebView + server local 127.0.0.1 (assets, pachete, cache Wikipedia/imagini) |
| Date | `tool/build_data.py` – Wikidata → `atlas/data/core.json` + pachete în release-ul `data` |
| Build | `.github/workflows/build.yml` (APK în release-ul `latest`), `data.yml` (date, săptămânal) |

APK-ul: **Releases › latest › Chronos-android.apk**.

Surse: Wikidata (CC0), Wikipedia (CC BY-SA), [Cliopatria](https://github.com/Seshat-Global-History-Databank/cliopatria) – Seshat Global History Databank (CC BY 4.0; granițe an cu an, 3400 î.Hr.–2024), Natural Earth (domeniu public).
