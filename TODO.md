# Chronos – de făcut la următorul build

Se adună aici; build-ul se face doar când spune Răzvan.

## Bug-uri
- [x] **Atlas: la Play granițele nu se schimbă în timp real** (la Evenimente merge).
      Cauză găsită: `ensureSnap()` folosește debounce (`clearTimeout` la fiecare `setT`); în timpul animației
      `setT` vine la ~16 ms, deci timer-ul de 30 ms nu apucă să ruleze și harta se schimbă abia la oprire.
      Fix: în timpul Play folosește throttle (încarcă harta când se trece pragul unei noi hărți), nu debounce;
      eventual preîncărcarea următoarelor 2 hărți din direcția de mers.

## Îmbunătățiri
- [x] **Viteza implicită la Play: ½×** (acum 1× e prea rapid ca să apuci să vezi ce se schimbă).
      În `app.js`: `speed:.5` în starea inițială și eticheta butonului „½×” la pornire.
- [x] **Banda „Oameni” din timeline e prea subțire și gri, nu se vede.**
      Barele de oameni să fie ca celelalte (înălțime ~22 px, numele în interiorul barei), cu culoare clară
      (de ex. culoarea de accent, nu gri), contrast bun în toate temele; eventual o mică iconiță de persoană.
- [x] **Când derulezi timeline-ul în sus/jos se deschide din greșeală un eveniment.**
      Cauză: la derularea verticală Android trimite `pointercancel`, iar `upPtr()` îl tratează ca pe o atingere.
      Fix: la `pointercancel` nu deschide nimic; deschide doar dacă degetul s-a mișcat < 8 px pe ambele axe
      și atingerea a durat < 400 ms. Aceeași regulă și pentru bulele/punctele de pe hartă.

## Rezolvat în build-ul curent
- Traducere: modelul de română se descarcă la pornire (pe Wi-Fi), fără descărcarea separată a englezei
  (inclusă în ML Kit, putea opri procesul); cale de rezervă prin `translateText`; eroarea apare în Setări › Traducere.

## Următorul build
- [x] **Traducerea nu pornește: `MissingPluginException … google_mlkit_on_device_translator`.**
      Cauză: în APK-ul de release, componenta nativă ML Kit nu e înregistrată. Cel mai probabil o elimină
      micșorarea codului (R8/minify) la build-ul de release.
      Fix: în `patch_platforms.dart`, pentru `release`: `isMinifyEnabled = false`, `isShrinkResources = false`,
      plus `proguard-rules.pro` cu `-keep class com.google.mlkit.** { *; }` și
      `-keep class com.google_mlkit_translation.** { *; }`, ca rezervă. De verificat în log-ul CI că pluginul apare în
      `GeneratedPluginRegistrant`.
- [ ] **Zone „fără date” (nordul Scandinaviei și al Rusiei, linii drepte).** Vin din setul actual
      (historical-basemaps): poligoane tăiate drept pe latitudine și teritorii neatribuite.
      Pe termen scurt: teritoriul neatribuit desenat distinct (hașurat discret), cu eticheta „teritoriu neorganizat”
      la atingere, ca să nu pară o eroare.
      Pe termen lung (recomandat): trecerea la **Cliopatria** (Seshat, CC BY, v0.2.2 din nov. 2026):
      ~14.000 de poligoane, 3400 î.Hr.–2024, cu intervale de ani **pentru fiecare stat** (hartă pentru orice an,
      nu doar 43 de momente) și ID Wikidata pe fiecare entitate (deci nume în română direct din Wikidata).
      Arhiva are 54 MB; în CI se simplifică și se decupează pe coastă, apoi se împarte pe perioade.

## Gata pentru următorul build (cod făcut, netestat pe telefon)
- [x] Anul din antet (ex. „2560 î.Hr.”) rămâne pe un rând; se micșorează singur la font de sistem mărit. La fel în roata de dată.
- [x] Hașura pentru teritoriu fără stat: mult mai discretă și nu se mai mărește la zoom.
- [x] Atingerea unei țări în Atlas încadrează harta pe țara respectivă, deasupra foii cu detalii.
- [x] Nume de state rămase în engleză (ex. „Lower Egypt”, „Gutian Dynasty”): 905 nume traduse în ro_polities.js; restul (~60) sunt nume proprii (Qin, Wei, Chenla…).
- [x] Aplicația se numește „World History” (nume pe telefon, ecran de pornire, ghid, release-uri). Pachetul rămâne ro.noraz.chronos, ca să se instaleze peste versiunea existentă.
- [x] Despre: „World History”, versiune + data build-ului, „Realizat de Răzvan Nicu”, surse (Cliopatria/Seshat, Wikidata, Wikipedia, Natural Earth, Google ML Kit).
- [x] Harta era goală după 2024 (Cliopatria se oprește în 2024): granițele din 2024 rămân valabile până azi.
- [x] Actualizare automată a datelor fără APK nou: la pornire (pe Wi-Fi), aplicația verifică release-ul „data”; dacă core.json/manifest sunt mai noi, le descarcă în fundal și le folosește în locul celor din APK; reîmprospătează și pachetele deja descărcate care s-au schimbat. Fără internet, rămân datele existente.
- [x] Etichetele statelor pe două rânduri când nu încap; nu mai intră sub butoanele hărții.
- [x] Poligoanele pierdute la decupare (Norvegia 870, Africa Britanică 1885) se repară automat la construirea hărților.
- [x] Contur state ≠ coastă: poligoanele Cliopatria au propria coastă, grosieră (simplificată de autori), deci pe alocuri nu ajung până la țărm (fâșie hașurată între stat și coastă, ex. Crimeea) sau taie colțuri. Fix: la construirea hărților, extindem fiecare poligon spre mare cu ~5–8 km și apoi îl decupăm la uscatul Natural Earth, ca marginea dinspre mare să fie exact linia coastei; granițele dintre state se mută cu cel mult câțiva km (invizibil). Plus simplificare mai fină (2,5 → 1,5 km) pe uscat.
- [x] Atingerea unei bare de pe timeline (stat/imperiu/epocă, ex. „Dinastia Ming”) încadrează harta pe teritoriul ei: căutăm entitatea Cliopatria după același Wikidata (sau după nume) în anul curent / în intervalul barei, mutăm timeline-ul în interval dacă e nevoie, apoi fitFeature + evidențiere. Dacă nu are teritoriu pe hartă (epoci, curente), harta rămâne pe loc.
- [x] Marea Neagră (și alte mări închise) apăreau ca uscat hașurat: stratul de uscat avea inelele inversate; înlocuit cu Natural Earth 50m original.
- [x] Cehoslovacia lipsea din Cliopatria în 1969–1991 (teritoriul ei era pus în URSS): corectat la construirea hărților (tool/clio_coast.py, lista PATCH).
- [x] Vecinii aveau aceeași culoare (ex. Grecia–Bulgaria–Iugoslavia): culorile se aleg acum astfel încât statele vecine să difere, păstrând culoarea unui stat de la un an la altul; scoase nuanțele de albastru apropiate de mare; paleta sepia mai contrastantă.
- [x] Etichetele barelor din timeline nu mai ies din bară peste bara următoare (ex. „Imperiul Otoman” peste „Germania Nazistă”).

## Data viitoare (plan aprobat, 6 dec 2026)
1. [ ] Actualizări de pe serverul propriu (noraz.ro/apps/worldhistory/): interfața + datele se actualizează silențios (doar fișierele schimbate, pachete semnate); APK nou cu o atingere când se schimbă partea nativă; GitHub Actions urcă automat pe server.
2. [ ] Conducători: secțiune în pagina statului (listă cu ani, cel din anul curent evidențiat) + bandă de domnii pe timeline când un stat e selectat (Wikidata P39 cu date).
3. [ ] Categoria „Religie” (apariții, concilii, schisme, reforme, fondatori, sfinți).
4. [ ] Dunga „fără stat” din nord: insule/fâșii mici → cel mai apropiat stat (<50 km); zone polare fără hașură; opțional etichete de popoare (Sami, Neneți…); comutator hașură în Setări.
5. [ ] Compară doi ani; evoluția unui stat; trasee (campanii, călătorii, migrații); mod România; personalități pe hartă (naștere–moarte); Antichitate mai bogată; hărți descărcate pe epoci.
6. [ ] Panteon (zei greci, romani, hinduși…): de decis — modul în World History sau aplicație separată (vezi recomandarea).
7. [ ] Traducere RO mai bună (acum uneori bizară, ex. „Bătălia de la Prague”, „1648 Siege din Praga”): întâi textele RO existente (etichete și articole Wikipedia RO), nume de orașe/locuri în română din Wikidata în titluri, reguli de titlu mai complete, traducerea automată doar ca ultimă variantă și pe propoziții întregi; opțional, traducere online mai bună când e internet; posibilitatea de a semnala o traducere greșită. Plan: traducere online Wikimedia MinT (en→ro, gratuit, fără cheie) ca sursă principală în web ȘI în aplicație (cache), ML Kit doar offline pe telefon; descrierile scurte din date traduse dinainte în CI. Stare 7 dec: pe telefon ML Kit merge dar traduce urât; în web: FĂCUT (MinT cxserver + rezervă translate.wmcloud.org, memorare în localStorage). Rămâne: MinT și în aplicație + descrieri traduse în CI.
8. [ ] Varianta web la noraz.ro/historyoftheworld: aceeași interfață (atlas/) urcată automat de GitHub Actions pe server; în browser fără serverul local: Wikipedia direct (CORS ok), date și pachete de pe server, fără traducere ML Kit (doar texte RO existente / traducere online), setări în localStorage; se poate instala ca aplicație (PWA). Același folder poate servi și actualizările pentru APK (punctul 1). Deploy prin FTP: contul historyoftheworld@noraz.ro deschide direct folderul site-ului (urcare în rădăcina contului); credențialele doar în GitHub Secrets FTP_SERVER / FTP_USERNAME / FTP_PASSWORD (le adaugă utilizatorul).
9. [ ] PWA devine varianta principală (decis 7 dec 2026): service worker pentru offline (interfață, hărți, date, pachete; Wikipedia și poze memorate), descrieri traduse dinainte în CI; APK-ul Flutter rămâne cum e, fără funcții noi (punctul 1, actualizări de pe server, se reduce la PWA).
10. [ ] Play Store (când decide): TWA care deschide noraz.ro/historyoftheworld; nume în magazin „World History Atlas”; pachet nou ro.noraz.worldhistory; assetlinks.json în noraz.ro/.well-known/ (urcat automat); politică de confidențialitate; cont dezvoltator 25 USD; testare închisă (verificat cerința exactă atunci).
6b. Panteon — detalii: arbore genealogic cu portrete (Wikimedia Commons, artă veche), margine colorată pe domeniu, linii căsătorie/copii, punte legendă→istorie (ex. Amaterasu→Ninigi→Jimmu→Japonia pe hartă); culturi: greacă, romană, egipteană, nordică, hindusă, japoneză, chineză, budistă, aztecă, maya, incașă, slavă, celtică, baltică, finlandeză, dacică/tracică, yoruba, polineziană, aborigenă, mesopotamiană, hitită, canaanită, persană.
Nu: quiz, widget, partajare.

- [x] PWA offline: service worker (sw.js) cu cache pentru interfață, hărți, date, pachete, Wikipedia/imagini + buton „Folosește fără internet” în Setări (web). Versiunea cache se pune automat la deploy.

## Setări – retușuri (7 dec 2026)
- [x] Aliniere în Setări: rândul „Folosește fără internet” se suprapune peste cardul „Inclus în aplicație” și peste titlul „Europa”; titlul „HARTĂ” prea lipit de „Orașe”; switch-urile și rândurile cu spații verticale inegale; segmentul de teme („Pergament” strâns) – uniformizat padding/margini, toate rândurile ca același tip de card.
- [x] Tema implicită: Pergament (sepia) în loc de Auto/Lumină.
- [x] Despre: lângă „World History” să apară versiunea + data actualizării aplicației (și pe web: versiunea build-ului).
- [x] Date offline pe regiuni, nu pe fișiere: în loc de lista Europa/Asia… cu fiecare perioadă, un rând per regiune (nume, nr. evenimente, MB total, un singur buton descarcă/șterge toată regiunea); detaliile pe perioade dispar din vedere.

## Observații 8 dec 2026
- [~] **Granițe 2026 ≠ culori** (făcut parțial: linia punctată se ascunde la anii ≥2024; rămâne desenarea din Natural Earth): liniile punctate (granițele actuale, Natural Earth 2010.json) nu se potrivesc cu umplerea statelor (poligoane Cliopatria simplificate); în anul curent ar trebui să coincidă perfect. Soluție: pentru anii ≥ 2024 desenăm statele din Natural Earth (nume/culoare/Wikidata potrivite cu Cliopatria) sau ascundem linia punctată când anul e actual.
- [ ] Unele granițe de state nu sunt „finisate” (margini zimțate, goluri/suprapuneri la coastă) – de revăzut curățarea poligoanelor.
- [x] Mânerul de extindere al foii (expand) nu mai încadrează statul la granițe după extindere – recalculat `fitFeature` la schimbarea înălțimii foii.
- [ ] Tab-urile Atlas și Evenimente arată aproape același timeline (Evenimente doar are mai multe pe ecran) – de unificat sau diferențiat clar.
- [ ] Mitologie și Religie: același aspect și aceeași structură (arbore genealogic cu portrete, pe culturi); de decis un singur loc „Explorează” în care intră Mitologie, Religie și Conducători.
- [ ] Conducători: de decis integrarea logică (acum: listă în pagina statului + bandă pe timeline când un stat e selectat).

- [x] Hartă + Evenimente unite (comutator „Evenimente” în rândul de redare); taburi: Hartă, Cronologie, Explorează.
- [x] Explorează: Mitologie (10 panteoane, arbore genealogic cu portrete), Religie (ramuri), Conducători (state + liste). Date din Wikidata prin explore.yml (lunar).

- [x] Mitologie pe familie (părinți/soți/copii), harta religiilor (culoare după religia oficială, ▶), titluri: faraoni, regi, împărați, papi.
- [ ] Domnii Țării Românești și Moldovei: Wikidata nu are funcțiile cu titulari; de găsit altă sursă.

- [x] Conducători pe dinastii, atingere → hartă în anul domniei cu statul deschis; religii → hartă la apariție; mitologie ca arbore pe familii (părinți, frați, uniuni, copii) + „Pe hartă”.

- [x] Zei: descriere scurtă + căutare (fără pastile). Conducători pe hartă: carduri cu portret la capitala statului (comutator în Setări).

- [x] Hartă cu straturi (State / Religii / Mitologii) + comutatoare Evenimente, Conducători, Granițele de azi; Explorează scos din taburi; mitologii ca carduri pe hartă → arbore.

- [x] Simplificat: taburi Hartă / Cronologie / Mitologie; pe hartă comutator State | Religii; Evenimente ca pastilă; granițele de azi direct din buton; conducătorii (inclusiv faraoni etc. din titluri) automat pe hartă la capitală.

- [x] Viteză redare: 1× = jumătate din vechiul ½×; opțiuni ½×, 1×, 2×, 4×. Religii azi: completate cu religia majoritară a statelor moderne (rel_modern.json, editat manual). Legendă religii compactă.

- [x] Legendă religii verticală, pliabilă; religiile antice (greacă, romană, egipteană, mesopotamiană, nordică, celtică, slavă, aztecă) pe hartă, cu legătură spre Mitologie; Imperiul Persan = zoroastrism. Zona polară (>64°N, <58°S) fără hașură.
- Slavă/celtică/mesopotamiană: puține relații de familie în Wikidata (6/20/18) → completare manuală continuă
- Conducători: buton pill (exclusiv cu Evenimente), carduri compacte, max 3-9 după zoom
- Curățare Wikidata conducători: tool/clean_rulers.py (consoarte, domnii imposibile, liste colective) rulat și din rulers.py; verificarea online a consoartelor după gen+P26 rulează la următorul rulers.yml
