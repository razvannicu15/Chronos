#!/usr/bin/env python3
"""Adaugă alfabetele vechi și neobișnuite în atlas/data/scripts.json + rel_info.json,
și creează fonturile Noto (OFL) reduse doar la literele-eșantion, în atlas/fonts/ab_*.woff.
Rulare: python3 tool/build_alphabets.py <director cu NotoSans*.ttf descărcate> (din repo-ul rădăcină)."""
import json, os, sys, colorsys
from fontTools import subset
from fontTools.ttLib import TTFont

FD = sys.argv[1] if len(sys.argv) > 1 else "/tmp/fn"
R = lambda a, b, step=1: "".join(chr(c) for c in range(a, b + 1, step))

# id, font, ro, en, an început, an sfârșit, eșantion, rtl, [regiuni], info ro, info en, omniglot
A = [
("a_phn", "Phoenician", "Alfabetul fenician", "Phoenician alphabet", -1050, -300, R(0x10900, 0x10915), 1,
 [(-1050, -300, ["Lebanon"]), (-814, -146, ["Tunisia"], [8, 35, 12, 38])],
 ("c. 1050 î.Hr.", "Fenicia (Libanul de azi) și Cartagina", "Dispărut spre sec. I î.Hr.", "Abjad: 22 de consoane, de la dreapta la stânga",
  "Strămoșul aproape tuturor alfabetelor din Europa și Orientul Mijlociu: greaca, latina, ebraica și araba îi datorează literele. Vocalele nu se scriau."),
 ("c. 1050 BC", "Phoenicia (today's Lebanon) and Carthage", "Died out around the 1st century BC", "Abjad: 22 consonants, right to left",
  "Ancestor of almost every alphabet of Europe and the Middle East: Greek, Latin, Hebrew and Arabic all owe it their letters. Vowels were not written."),
 "writing/phoenician.htm"),
("a_ugr", "Ugaritic", "Alfabetul ugaritic", "Ugaritic alphabet", -1400, -1190, R(0x10380, 0x1039D), 0,
 [(-1400, -1190, ["Syria"], [35.5, 34.5, 37, 36.5])],
 ("c. 1400 î.Hr.", "Ugarit (coasta Siriei de azi)", "Dispărut odată cu orașul, c. 1190 î.Hr.", "Abjad cuneiform cu doar 30 de semne",
  "Un alfabet scris ca cuneiforma, imprimat în lut, dar cu 30 de semne în loc de sute. Tăblițele au fost găsite la Ras Shamra în 1929."),
 ("c. 1400 BC", "Ugarit (today's Syrian coast)", "Gone with the city, c. 1190 BC", "Cuneiform abjad with just 30 signs",
  "An alphabet written like cuneiform, pressed into clay, but with 30 signs instead of hundreds. Tablets were found at Ras Shamra in 1929."),
 "writing/ugaritic.htm"),
("a_opr", "OldPersian", "Cuneiforma persană veche", "Old Persian cuneiform", -520, -330, R(0x103A0, 0x103C3), 0,
 [(-520, -330, ["Iran"], [47, 27, 57, 35])],
 ("c. 520 î.Hr.", "Persia, în vremea lui Darius I", "Ieșit din uz după 330 î.Hr.", "Semisilabar, 36 de semne în formă de cuneiform",
  "Arată ca cuneiforma, dar e un sistem mult mai simplu, făcut pentru inscripțiile regilor persani (Behistun)."),
 ("c. 520 BC", "Persia, under Darius I", "Out of use after 330 BC", "Semi-syllabic, 36 wedge-shaped signs",
  "Looks like cuneiform but is a far simpler system, made for the inscriptions of Persian kings (Behistun)."),
 "writing/opcuneiform.htm"),
("a_lnb", "LinearB", "Linear B", "Linear B", -1450, -1200, R(0x10000, 0x1002F), 0,
 [(-1450, -1200, ["Greece"], [21, 34.5, 27, 38.5])],
 ("c. 1450 î.Hr.", "Cnossos și Pylos (Grecia miceniană)", "Dispărut c. 1200 î.Hr.; descifrat în 1952", "Silabar cu aproape 90 de semne",
  "Cea mai veche scriere a limbii grecești. Tăblițele sunt liste de contabilitate. A fost descifrată de Michael Ventris în 1952."),
 ("c. 1450 BC", "Knossos and Pylos (Mycenaean Greece)", "Gone c. 1200 BC; deciphered in 1952", "Syllabary of nearly 90 signs",
  "The oldest writing of the Greek language. The tablets are accounting lists. Michael Ventris deciphered it in 1952."),
 "writing/linearb.htm"),
("a_etr", "OldItalic", "Alfabetul etrusc", "Etruscan alphabet", -700, -100, R(0x10300, 0x1031E), 1,
 [(-700, -100, ["Italy"], [9.5, 41.5, 13, 44.5])],
 ("sec. VII î.Hr.", "Etruria (Toscana de azi)", "Dispărut în sec. I d.Hr.", "Alfabet, adesea de la dreapta la stânga",
  "Luat de la greci, a dat naștere alfabetului latin. Literele se citesc ușor, dar limba etruscă rămâne în mare parte neînțeleasă."),
 ("7th century BC", "Etruria (today's Tuscany)", "Died out in the 1st century AD", "Alphabet, often right to left",
  "Taken from the Greeks, it gave birth to the Latin alphabet. The letters are easy to read, but the Etruscan language is still largely not understood."),
 "writing/etruscan.htm"),
("a_run", "Runic", "Runele (futhark vechi)", "Runes (Elder Futhark)", 150, 1100, "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ", 0,
 [(150, 1000, ["Denmark", "Norway", "Iceland"]), (150, 1100, ["Sweden"])],
 ("sec. II d.Hr.", "Scandinavia și triburile germanice", "Dispărute din uz în Evul Mediu; în unele sate, până în sec. XIX", "Alfabet de 24 de litere, cu linii drepte",
  "Linii drepte, ușor de tăiat în lemn sau piatră. Numele „futhark” vine de la primele șase litere (ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ)."),
 ("2nd century AD", "Scandinavia and the Germanic tribes", "Out of use in the Middle Ages; in some villages until the 19th century", "Alphabet of 24 letters, made of straight lines",
  "Straight lines, easy to cut into wood or stone. The name “futhark” comes from the first six letters (ᚠ ᚢ ᚦ ᚨ ᚱ ᚲ)."),
 "writing/runic.htm"),
("a_ogm", "Ogham", "Ogham", "Ogham", 300, 900, R(0x1681, 0x1694), 0,
 [(300, 900, ["Ireland"]), (300, 700, ["United Kingdom"], [-6, 50, -2, 53])],
 ("sec. IV d.Hr.", "Irlanda (și vestul Marii Britanii)", "Ieșit din uz în sec. IX", "Alfabet de linii și crestături",
  "Literele sunt linii scurte trase de-a lungul muchiei unei pietre, de jos în sus. Se păstrează circa 400 de pietre cu inscripții."),
 ("4th century AD", "Ireland (and western Britain)", "Out of use by the 9th century", "Alphabet of strokes and notches",
  "The letters are short strokes along the edge of a standing stone, read bottom to top. About 400 inscribed stones survive."),
 "writing/ogham.htm"),
("a_got", "Gothic", "Alfabetul got", "Gothic alphabet", 340, 700, R(0x10330, 0x10349), 0,
 [(340, 470, ["Romania", "Ukraine", "Bulgaria"]), (490, 553, ["Italy"], [11, 43, 14, 46])],
 ("c. 350 d.Hr.", "Moesia și țările goților", "Dispărut în sec. VIII", "Alfabet de 27 de litere",
  "Creat de episcopul Wulfila pentru a traduce Biblia în limba goților. „Biblia de argint” (Codex Argenteus) e scrisă cu litere de argint pe pergament purpuriu."),
 ("c. 350 AD", "Moesia and the Gothic lands", "Died out in the 8th century", "Alphabet of 27 letters",
  "Made by Bishop Wulfila to translate the Bible into Gothic. The “Silver Bible” (Codex Argenteus) is written in silver letters on purple parchment."),
 "writing/gothic.htm"),
("a_gla", "Glagolitic", "Alfabetul glagolitic", "Glagolitic alphabet", 862, 1900, R(0x2C00, 0x2C1F), 0,
 [(862, 1000, ["Bulgaria", "Macedonia"]), (900, 1900, ["Croatia"], [13, 42.3, 16, 45.5])],
 ("862–863 d.Hr.", "Moravia Mare, apoi Bulgaria și Croația", "În Croația, folosit la slujbă până în sec. XIX", "Alfabet cu litere rotunjite și buclate",
  "Cel mai vechi alfabet slav, atribuit lui Chiril. Literele sunt rotunjite și complicate. Chirilica a venit după el și l-a înlocuit."),
 ("862–863 AD", "Great Moravia, then Bulgaria and Croatia", "In Croatia used in church services until the 19th century", "Alphabet of rounded, looped letters",
  "The oldest Slavic alphabet, attributed to Cyril. The letters are rounded and intricate. Cyrillic came after it and replaced it."),
 "writing/glagolitic.htm"),
("a_cop", "Coptic", "Alfabetul copt", "Coptic alphabet", 200, 650, R(0x2C80, 0x2CAF, 2), 0,
 [(200, 650, ["Egypt"])],
 ("sec. II–III d.Hr.", "Egipt", "Limba liturgică a Bisericii copte și azi", "Alfabet: litere grecești plus câteva egiptene",
  "Egipteana târzie scrisă cu litere grecești și șapte semne luate din scrierea egipteană. Biserica coptă o folosește și azi la slujbă."),
 ("2nd–3rd century AD", "Egypt", "Still the liturgical language of the Coptic Church", "Alphabet: Greek letters plus a few Egyptian ones",
  "Late Egyptian written in Greek letters and some signs borrowed from Egyptian writing. The Coptic Church still uses it in services."),
 "writing/coptic.htm"),
("a_arm", "Armenian", "Alfabetul armean", "Armenian alphabet", 405, 2100, R(0x531, 0x556), 0,
 [(405, 2100, ["Armenia"])],
 ("405 d.Hr.", "Armenia", "Vie azi", "Alfabet, creat de un singur om",
  "Inventat de Mesrop Maștoț ca să poată fi tradusă Biblia. Avea 36 de litere; azi are 39."),
 ("405 AD", "Armenia", "Alive today", "Alphabet, made by a single man",
  "Invented by Mesrop Mashtots so the Bible could be translated. It had 36 letters; today it has 39."),
 "writing/armenian.htm"),
("a_geo", "Georgian", "Alfabetul georgian", "Georgian alphabet", 430, 2100, R(0x10D0, 0x10F0), 0,
 [(430, 2100, ["Georgia"])],
 ("sec. V d.Hr.", "Georgia", "Vie azi", "Alfabet cu trei forme istorice",
  "Are trei alfabete în istorie. Cel de azi, mkhedruli, nu are litere mari și mici."),
 ("5th century AD", "Georgia", "Alive today", "Alphabet with three historical forms",
  "It has had three alphabets in history. Today's, Mkhedruli, has no capital and small letters."),
 "writing/mkhedruli.htm"),
("a_eth", "Ethiopic", "Scrierea ge'ez (etiopiană)", "Ge'ez (Ethiopic) script", 350, 2100, R(0x1200, 0x1206) + R(0x1208, 0x120E) + R(0x1210, 0x1216), 0,
 [(350, 2100, ["Ethiopia", "Eritrea"])],
 ("sec. IV d.Hr.", "Regatul Aksum (Etiopia și Eritreea)", "Vie azi", "Abugida: fiecare semn e consoană plus vocală",
  "Fiecare consoană are 7 forme, după vocala care o urmează. Scrie amharica și tigrinya; ge'ez e limba liturgică."),
 ("4th century AD", "Kingdom of Aksum (Ethiopia and Eritrea)", "Alive today", "Abugida: each sign is a consonant plus a vowel",
  "Each consonant has 7 forms, depending on the vowel after it. It writes Amharic and Tigrinya; Ge'ez is the liturgical language."),
 "writing/ethiopic.htm"),
("a_tfn", "Tifinagh", "Tifinagh", "Tifinagh", -200, 2100, R(0x2D30, 0x2D50), 0,
 [(-200, 2100, ["Algeria"], [0, 20, 12, 28]), (-200, 2100, ["Mali"], [-5, 15, 5, 25]), (-200, 2100, ["Niger"], [5, 15, 15, 23]), (-200, 2100, ["Libya"], [10, 24, 16, 30]), (2003, 2100, ["Morocco"])],
 ("antică (libico-berberă, sec. III î.Hr.)", "Africa de Nord și Sahara (tuaregii)", "Vie; în Maroc o variantă e folosită în școli din 2003", "Abjad din semne geometrice",
  "Scrisă de tuaregi cu puncte, linii și cercuri, în orice direcție. Una dintre cele mai vechi scrieri africane încă folosite."),
 ("ancient (Libyco-Berber, 3rd century BC)", "North Africa and the Sahara (the Tuareg)", "Alive; in Morocco a form has been taught in schools since 2003", "Abjad of geometric signs",
  "Written by the Tuareg with dots, lines and circles, in any direction. One of the oldest African scripts still in use."),
 "writing/tifinagh.htm"),
("a_trk", "OldTurkic", "Scrierea turcă veche (Orhon)", "Old Turkic (Orkhon) script", 600, 900, R(0x10C00, 0x10C26), 1,
 [(600, 900, ["Mongolia"]), (700, 900, ["Kazakhstan", "Kyrgyzstan"])],
 ("sec. VII–VIII d.Hr.", "Mongolia și Asia Centrală", "Ieșită din uz în sec. X", "Alfabet de semne ca niște rune",
  "Inscripțiile de la Orhon (732–735 d.Hr.) sunt cele mai vechi texte turcice. A fost descifrată în 1893 de danezul Vilhelm Thomsen."),
 ("7th–8th century AD", "Mongolia and Central Asia", "Out of use by the 10th century", "Alphabet of rune-like signs",
  "The Orkhon inscriptions (732–735 AD) are the oldest Turkic texts. The Dane Vilhelm Thomsen deciphered the script in 1893."),
 "writing/orkhon.htm"),
("a_chr", "Cherokee", "Silabarul cherokee", "Cherokee syllabary", 1821, 2100, R(0x13A0, 0x13BF), 0,
 [(1821, 2100, ["United States"], [-86, 34, -78, 37]), (1838, 2100, ["United States"], [-98, 34, -94, 37])],
 ("1821", "Sud-estul SUA, apoi Oklahoma", "Vie azi", "Silabar cu 85 de semne",
  "Creat de Sequoyah, care nu știa să citească. În câțiva ani mulți cherokee au învățat să scrie. În 1828 a apărut primul ziar al unui trib indian, Cherokee Phoenix."),
 ("1821", "Southeastern USA, then Oklahoma", "Alive today", "Syllabary of 85 signs",
  "Made by Sequoyah, who could not read. Within a few years many Cherokee were literate. In 1828 the first Native American newspaper appeared, the Cherokee Phoenix."),
 "writing/cherokee-syllabary.htm"),
("a_cre", "CanadianAboriginal", "Silabarul aborigen canadian", "Canadian Aboriginal syllabics", 1840, 2100, "ᐁᐃᐅᐊᐯᐱᐳᐸᑌᑎᑐᑕᑭᑯᑲᒣᒥᒧᒪᓀᓂᓄᓇᓯᓱᓴᔦᔨᔪᔭ", 0,
 [(1840, 2100, ["Canada"], [-125, 50, -60, 62])],
 ("1840", "Canada (cree, apoi inuiți)", "Vie azi", "Abugida: direcția semnului arată vocala",
  "Misionarul James Evans a adaptat-o pentru limba cree. Același sistem scrie azi și inuktitut și ojibwe."),
 ("1840", "Canada (Cree, then Inuit)", "Alive today", "Abugida: the direction of the sign shows the vowel",
  "The missionary James Evans adapted it for the Cree language. The same system now writes Inuktitut and Ojibwe too."),
 "writing/cree.htm"),
("a_bra", "Brahmi", "Brahmi", "Brahmi", -300, 400, R(0x11005, 0x11020), 0,
 [(-300, 400, ["India"])],
 ("sec. III î.Hr.", "India", "Ieșită din uz; descifrată în 1837", "Abugida",
  "Edictele regelui Ashoka sunt scrise în Brahmi. Aproape toate scrierile Indiei și ale Asiei de Sud-Est descind din ea. James Prinsep a descifrat-o în 1837."),
 ("3rd century BC", "India", "Out of use; deciphered in 1837", "Abugida",
  "King Ashoka's edicts are written in Brahmi. Nearly every script of India and Southeast Asia descends from it. James Prinsep deciphered it in 1837."),
 "writing/brahmi.htm"),
("a_nko", "NKo", "N'Ko", "N'Ko", 1949, 2100, R(0x7CA, 0x7EA), 1,
 [(1949, 2100, ["Guinea"], [-10, 8, -7, 11.5]), (1949, 2100, ["Mali"], [-9, 10, -4, 14]), (1949, 2100, ["Ivory Coast"], [-8, 7, -4, 10.5])],
 ("1949", "Guineea, apoi Mali și Coasta de Fildeș", "Vie azi", "Alfabet de la dreapta la stânga, pentru limbile mande",
  "Inventat de Solomana Kanté ca să scrie manding cu un alfabet al lor. „N'ko” înseamnă „eu spun” în toate limbile mande."),
 ("1949", "Guinea, then Mali and Ivory Coast", "Alive today", "Right-to-left alphabet for the Manding languages",
  "Invented by Solomana Kanté so Manding could be written in an alphabet of its own. “N'ko” means “I say” in all Manding languages."),
 "writing/nko.htm"),
("a_olc", "OlChiki", "Ol Chiki", "Ol Chiki", 1925, 2100, R(0x1C5A, 0x1C77), 0,
 [(1925, 2100, ["India"], [85, 21, 88.5, 24.5])],
 ("1925", "India de est (poporul santal)", "Vie azi", "Alfabet creat pentru limba santali",
  "Creat de Raghunath Murmu. Formele literelor sunt inspirate de lucruri din natură."),
 ("1925", "Eastern India (the Santal people)", "Alive today", "Alphabet made for the Santali language",
  "Made by Raghunath Murmu. The shapes of the letters are inspired by things in nature."),
 "writing/olchiki.htm"),
("a_adl", "Adlam", "Adlam", "Adlam", 1989, 2100, R(0x1E900, 0x1E921), 1,
 [(1989, 2100, ["Guinea"], [-14, 10, -11, 12.5])],
 ("c. 1989", "Guineea (poporul fulani)", "Vie azi", "Alfabet de la dreapta la stânga pentru limba fula",
  "Inventat de doi frați adolescenți, Ibrahima și Abdoulaye Barry. Numele vine de la inițialele unei urări în fula."),
 ("c. 1989", "Guinea (the Fulani people)", "Alive today", "Right-to-left alphabet for the Fula language",
  "Invented by two teenage brothers, Ibrahima and Abdoulaye Barry. The name comes from the initials of a Fula phrase."),
 "writing/adlam.htm"),
("a_des", "Deseret", "Alfabetul Deseret", "Deseret alphabet", 1854, 1877, R(0x10400, 0x10425), 0,
 [(1854, 1877, ["United States"], [-114, 37, -109, 42])],
 ("1854", "Utah (mormonii)", "Ieșit din uz în jurul lui 1877", "Alfabet fonetic de 38 de litere",
  "Făcut ca engleza să se scrie exact cum se pronunță. S-au tipărit cărți, dar nu s-a impus. Cartea lui Mormon a apărut în el în 1869."),
 ("1854", "Utah (the Mormons)", "Out of use around 1877", "Phonetic alphabet of 38 letters",
  "Made so English could be written exactly as it sounds. Books were printed, but it did not catch on. The Book of Mormon was printed in it in 1869."),
 "writing/deseret.htm"),
("a_mer", "Meroitic", "Scrierea meroitică", "Meroitic script", -300, 400, R(0x10980, 0x1099F), 0,
 [(-300, 400, ["Sudan"], [30, 12, 36, 20])],
 ("sec. III î.Hr.", "Regatul Kush (Sudanul de azi)", "Dispărută în sec. IV d.Hr.", "Alfabet-silabar, în două forme: hieroglifică și cursivă",
  "Literele pot fi citite, dar limba meroitică aproape că nu se înțelege. A fost una dintre primele scrieri africane inventate."),
 ("3rd century BC", "Kingdom of Kush (today's Sudan)", "Died out in the 4th century AD", "Alphabet-syllabary in two forms: hieroglyphic and cursive",
  "The letters can be read, but the Meroitic language is hardly understood. It was one of the first African scripts made."),
 "writing/meroitic.htm"),
("a_osa", "OldSouthArabian", "Scrierea sud-arabică veche", "Old South Arabian script", -800, 550, R(0x10A60, 0x10A7C), 1,
 [(-800, 550, ["Yemen"])],
 ("sec. IX î.Hr.", "Yemen (regatul Saba)", "Dispărută în sec. VI d.Hr.", "Abjad cu litere pătrate",
  "Scrisă în piatră, pe temple și monumente. Scrierea etiopiană ge'ez descinde din ea."),
 ("9th century BC", "Yemen (the kingdom of Saba)", "Died out in the 6th century AD", "Abjad of square letters",
  "Carved in stone, on temples and monuments. The Ethiopian Ge'ez script descends from it."),
 "writing/southarabian.htm"),
]


# a doua serie: mai multe scrieri vechi (Orientul Apropiat, Asia, Africa, America). Opțional: ultimul element = {"nolab":1} fără nume de litere, sau font None = fără eșantion.
B = [
("a_lna", "LinearA", "Linear A", "Linear A", -1800, -1450, R(0x10600, 0x1061F), 0,
 [(-1800, -1450, ["Greece"], [23, 34.5, 27, 36])],
 ("c. 1800 î.Hr.", "Creta minoică", "Dispărută c. 1450 î.Hr.; nedescifrată", "Silabar cu circa 90 de semne",
  "Scrierea minoicilor, pe tăblițe de lut. Semnele se pot citi ca sunete (prin comparație cu Linear B), dar limba rămâne necunoscută."),
 ("c. 1800 BC", "Minoan Crete", "Gone c. 1450 BC; undeciphered", "Syllabary of about 90 signs",
  "The writing of the Minoans, on clay tablets. The signs can be sounded out (by comparison with Linear B), but the language is unknown."),
 "writing/lineara.htm", {"nolab": 1}),
("a_cyp", "Cypriot", "Silabarul cipriot", "Cypriot syllabary", -1100, -200, R(0x10800, 0x10815), 0,
 [(-1100, -200, ["Cyprus"])],
 ("c. 1100 î.Hr.", "Cipru", "Ieșit din uz în sec. III î.Hr.", "Silabar cu 56 de semne, de la dreapta la stânga",
  "Servea pentru a scrie greaca veche în Cipru, deși alfabetul grec exista deja. Unul dintre ultimele silabare ale Mediteranei antice."),
 ("c. 1100 BC", "Cyprus", "Out of use by the 3rd century BC", "Syllabary of 56 signs, right to left",
  "It wrote Ancient Greek on Cyprus even though the Greek alphabet already existed. One of the last syllabaries of the ancient Mediterranean."),
 "writing/cypriot.htm", {}),
("a_ana", "AnatolianHieroglyphs", "Hieroglifele anatoliene", "Anatolian hieroglyphs", -1400, -700, R(0x14400, 0x1441F), 0,
 [(-1400, -700, ["Turkey"], [30, 36, 40, 39]), (-1200, -700, ["Syria"], [36, 35.5, 39, 37.5])],
 ("c. 1400 î.Hr.", "Anatolia și nordul Siriei (hitiți, luwieni)", "Dispărute în jurul lui 700 î.Hr.", "Hieroglife-silabe",
  "Scrierea pe monumente de piatră a hitiților și luwienilor, deosebită de cuneiforma hitită. A fost descifrată abia în a doua jumătate a secolului XX."),
 ("c. 1400 BC", "Anatolia and northern Syria (Hittites, Luwians)", "Gone around 700 BC", "Hieroglyphic syllabary",
  "The monument script of the Hittites and Luwians, distinct from Hittite cuneiform. It was only deciphered in the second half of the 20th century."),
 "writing/luwian.htm", {"nolab": 1}),
("a_lyc", "Lycian", "Alfabetul lician", "Lycian alphabet", -500, -300, R(0x10280, 0x1029C), 0,
 [(-500, -300, ["Turkey"], [28, 36, 31, 37.5])],
 ("sec. V î.Hr.", "Licia (sud-vestul Turciei)", "Dispărut spre 300 î.Hr.", "Alfabet derivat din greacă",
  "Limba licienilor, înrudită cu hitita, scrisă pe morminte tăiate în stâncă și pe stele de piatră."),
 ("5th century BC", "Lycia (south-west Turkey)", "Gone by 300 BC", "Alphabet derived from Greek",
  "The language of the Lycians, related to Hittite, written on rock-cut tombs and stone stelae."),
 "writing/lycian.php", {}),
("a_car", "Carian", "Alfabetul carian", "Carian alphabet", -700, -200, R(0x102A0, 0x102BD), 0,
 [(-700, -200, ["Turkey"], [27, 36.5, 29.5, 38])],
 ("sec. VII î.Hr.", "Caria (sud-vestul Turciei) și Egipt, unde au fost mercenari cari", "Dispărut în sec. III î.Hr.", "Alfabet derivat din greacă",
  "A fost descifrat doar în anii 1980–1990. Multe inscripții au fost găsite în Egipt, lăsate de mercenari cari."),
 ("7th century BC", "Caria (south-west Turkey) and Egypt, where Carian mercenaries served", "Gone in the 3rd century BC", "Alphabet derived from Greek",
  "Deciphered only in the 1980s–90s. Many inscriptions were found in Egypt, left by Carian mercenaries."),
 "writing/carian.php", {}),
("a_lyd", "Lydian", "Alfabetul lidian", "Lydian alphabet", -700, -300, R(0x10920, 0x10939), 1,
 [(-700, -300, ["Turkey"], [26, 37.5, 29, 39.5])],
 ("sec. VII î.Hr.", "Lidia (vestul Turciei, regatul lui Cresus)", "Dispărut spre 300 î.Hr.", "Alfabet, de obicei de la dreapta la stânga",
  "Lidienii au bătut cele dintâi monede din istorie. Inscripțiile lor sunt puține, dar se pot citi."),
 ("7th century BC", "Lydia (western Turkey, the kingdom of Croesus)", "Gone by 300 BC", "Alphabet, usually right to left",
  "The Lydians struck the first coins in history. Their inscriptions are few, but readable."),
 "writing/lydian.php", {}),
("a_sam", "Samaritan", "Alfabetul samaritean", "Samaritan alphabet", -100, 2100, R(0x800, 0x815), 1,
 [(-100, 2100, ["Israel"], [34.8, 31.8, 35.6, 32.6])],
 ("sec. II î.Hr.", "Samaria (Nablus și Muntele Garizim)", "Vie azi, la cca 800 de samariteni", "Abjad, de la dreapta la stânga",
  "Păstrează forma veche a scrierii ebraice (paleo-ebraica). Samaritenii o folosesc la Tora lor, cu o mică comunitate la Garizim."),
 ("2nd century BC", "Samaria (Nablus and Mount Gerizim)", "Alive today, among about 800 Samaritans", "Abjad, right to left",
  "It keeps the old form of Hebrew writing (Paleo-Hebrew). The Samaritans use it for their Torah, in a small community at Gerizim."),
 "writing/samaritan.htm", {}),
("a_arc", "ImperialAramaic", "Aramaica imperială", "Imperial Aramaic", -700, -300, R(0x10840, 0x10855), 1,
 [(-700, -300, ["Iraq", "Syria", "Lebanon", "Jordan"])],
 ("sec. VIII î.Hr.", "Asiria, apoi imperiul persan", "Ieșită din uz după 300 î.Hr.; urmașele trăiesc", "Abjad, de la dreapta la stânga",
  "Limba și scrierea administrației din Asiria și Persia, de la Egipt la India. Din ea au ieșit scrierea ebraică pătrată, araba, siriaca și multe altele."),
 ("8th century BC", "Assyria, then the Persian empire", "Out of use after 300 BC; descendants alive", "Abjad, right to left",
  "The language and script of administration in Assyria and Persia, from Egypt to India. Square Hebrew, Arabic, Syriac and many others descend from it."),
 "writing/aramaic.htm", {}),
("a_syr", "Syriac", "Scrierea siriacă", "Syriac script", 200, 2100, R(0x710, 0x72C), 1,
 [(200, 2100, ["Syria"], [37, 35, 42, 37.5]), (200, 2100, ["Iraq"], [41, 35, 45, 37.5]), (200, 2100, ["Turkey"], [40, 37, 42, 38])],
 ("sec. I d.Hr.", "Edessa (Urfa), Mesopotamia de nord", "Vie azi, în Bisericile siriace", "Abjad cursiv, de la dreapta la stânga",
  "Scrierea creștinilor din Orient. A dus creștinismul până în India și China și a stat la baza scrierilor mongole și manciuriene, prin intermediul sogdianei."),
 ("1st century AD", "Edessa (Urfa), northern Mesopotamia", "Alive today in the Syriac Churches", "Cursive abjad, right to left",
  "The script of Eastern Christians. It carried Christianity as far as India and China and, through Sogdian, led to the Mongol and Manchu scripts."),
 "writing/syriac.htm", {}),
("a_nab", "Nabataean", "Scrierea nabateeană", "Nabataean script", -200, 400, R(0x10880, 0x1089E), 1,
 [(-200, 400, ["Jordan"]), (-200, 400, ["Saudi Arabia"], [36, 26, 40, 29]), (-200, 400, ["Israel"], [34, 29.5, 35.5, 31.3])],
 ("sec. II î.Hr.", "Petra și deșertul Negev", "Dispărută după sec. IV d.Hr.", "Abjad cursiv",
  "Scrierea negustorilor din Petra. Din ea a ieșit alfabetul arab."),
 ("2nd century BC", "Petra and the Negev desert", "Gone after the 4th century AD", "Cursive abjad",
  "The script of the merchants of Petra. The Arabic alphabet grew out of it."),
 "writing/nabataean.htm", {}),
("a_pal", "Palmyrene", "Scrierea palmirenă", "Palmyrene script", -100, 300, R(0x10860, 0x10876), 1,
 [(-100, 300, ["Syria"], [36, 33.5, 40.5, 36])],
 ("sec. I î.Hr.", "Palmira (Siria)", "Dispărută după 273 d.Hr., odată cu căderea orașului", "Abjad, de la dreapta la stânga",
  "Scrierea orașului-oază Palmira, pe temple, morminte și taxe de caravană. A cunoscut-o regina Zenobia."),
 ("1st century BC", "Palmyra (Syria)", "Gone after AD 273, with the city's fall", "Abjad, right to left",
  "The script of the oasis city of Palmyra, on temples, tombs and caravan tariffs. Queen Zenobia ruled a city that wrote in it."),
 "writing/palmyrene.htm", {}),
("a_ave", "Avestan", "Alfabetul avestic", "Avestan alphabet", 400, 900, R(0x10B00, 0x10B35), 1,
 [(400, 900, ["Iran"], [52, 29, 62, 38])],
 ("sec. IV–VI d.Hr.", "Iranul sasanid", "Folosit pentru texte zoroastriene", "Alfabet complet, cu vocale, de la dreapta la stânga",
  "A fost făcut ca să noteze exact sunetele cărților zoroastriene, transmise înainte doar pe cale orală. Are litere pentru vocale, rare printre scrierile din regiune."),
 ("4th–6th century AD", "Sasanian Iran", "Used for Zoroastrian texts", "Full alphabet with vowels, right to left",
  "It was made to record the exact sounds of the Zoroastrian scriptures, passed down orally until then. It has vowel letters, rare among the scripts of the region."),
 "writing/avestan.htm", {}),
("a_sog", "Sogdian", "Scrierea sogdiană", "Sogdian script", 300, 1000, R(0x10F30, 0x10F59), 1,
 [(300, 1000, ["Uzbekistan", "Tajikistan"])],
 ("sec. IV d.Hr.", "Samarkand și Sogdiana (Asia Centrală)", "Ieșită din uz în sec. XI", "Abjad cursiv, de la dreapta la stânga",
  "Scrierea negustorilor de pe Drumul Mătăsii. Din ea au venit scrierile uigură și mongolă."),
 ("4th century AD", "Samarkand and Sogdiana (Central Asia)", "Out of use by the 11th century", "Cursive abjad, right to left",
  "The script of the Silk Road merchants. The Uyghur and Mongolian scripts came from it."),
 "writing/sogdian.htm", {}),
("a_mni", "Manichaean", "Scrierea maniheică", "Manichaean script", 250, 1300, R(0x10AC0, 0x10AE4), 1,
 [(250, 700, ["Iraq", "Iran"]), (700, 1300, ["China"], [75, 38, 95, 45])],
 ("sec. III d.Hr.", "Mesopotamia și Persia, apoi oazele din Turfan", "Ieșită din uz în sec. XIII", "Abjad cursiv",
  "Mani, întemeietorul maniheismului, a creat-o ca să-și scrie cărțile. Textele s-au păstrat mai ales în Asia Centrală."),
 ("3rd century AD", "Mesopotamia and Persia, then the Turfan oases", "Out of use by the 13th century", "Cursive abjad",
  "Mani, the founder of Manichaeism, made it to write his books. The texts survive mostly from Central Asia."),
 "writing/manichaean.php", {}),
("a_kha", "Kharoshthi", "Scrierea kharosthi", "Kharosthi script", -300, 400, R(0x10A00, 0x10A33), 1,
 [(-300, 400, ["Pakistan", "Afghanistan"])],
 ("sec. IV–III î.Hr.", "Gandhara (Pakistan și Afganistan)", "Dispărută în sec. IV d.Hr.", "Abugida, de la dreapta la stânga",
  "Cea mai veche dintre scrierile Indiei care se scriu de la dreapta la stânga. A fost uitată și redescoperită abia în sec. XIX."),
 ("4th–3rd century BC", "Gandhara (Pakistan and Afghanistan)", "Gone by the 4th century AD", "Abugida, right to left",
  "An Indian-region script written right to left. It was forgotten and rediscovered only in the 19th century."),
 "writing/kharosthi.htm", {}),
("a_ohu", "OldHungarian", "Rovașul maghiar", "Old Hungarian (rovás)", 900, 1850, R(0x10C80, 0x10CB2), 1,
 [(900, 1100, ["Hungary"]), (1000, 1850, ["Romania"], [23, 45.5, 26.5, 47.5])],
 ("sec. X d.Hr.", "Ungaria, apoi secuii din Transilvania", "Cu reînnoire modernă azi", "Alfabet de la dreapta la stânga, tăiat în lemn",
  "Seamănă cu runele și se scria prin crestare. Secuii l-au păstrat până în sec. XIX, iar azi e folosit din nou cu rol simbolic."),
 ("10th century AD", "Hungary, then the Székelys of Transylvania", "Revived symbolically today", "Alphabet, right to left, cut into wood",
  "It resembles runes and was carved. The Székelys kept it until the 19th century, and it is used again today for symbolic purposes."),
 "writing/hungarian_runes.htm", {}),
("a_prm", "OldPermic", "Alfabetul permic vechi", "Old Permic alphabet", 1372, 1500, R(0x10350, 0x10375), 0,
 [(1372, 1500, ["Russia"], [45, 58, 60, 66])],
 ("1372", "Perm, nordul Rusiei (poporul komi)", "Înlocuit de chirilică în sec. XV–XVI", "Alfabet creat pentru limba komi",
  "A fost făcut de misionarul Ștefan de Perm, ca să-i învețe pe komi Biblia în limba lor. Literele combină forme slave și semne komi vechi."),
 ("1372", "Perm, northern Russia (the Komi people)", "Replaced by Cyrillic in the 15th–16th century", "Alphabet made for the Komi language",
  "Made by the missionary Stephen of Perm, to teach the Komi the Bible in their own language. The letters mix Slavic shapes and old Komi signs."),
 "writing/oldpermic.htm", {}),
("a_cau", "CaucasianAlbanian", "Alfabetul albanez caucazian", "Caucasian Albanian alphabet", 400, 800, R(0x10530, 0x1054F), 0,
 [(400, 800, ["Azerbaijan"], [46, 40.5, 49.5, 42])],
 ("sec. V d.Hr.", "Albania caucaziană (Azerbaidjanul de azi)", "Dispărut în sec. VIII", "Alfabet de 52 de litere",
  "Nu are nicio legătură cu Albania din Balcani. A fost redescoperit în 1975, într-un manuscris de la mănăstirea Sfânta Ecaterina din Sinai."),
 ("5th century AD", "Caucasian Albania (today's Azerbaijan)", "Gone in the 8th century", "Alphabet of 52 letters",
  "It has nothing to do with Albania in the Balkans. It was rediscovered in 1975, in a manuscript from St Catherine's Monastery in Sinai."),
 "writing/caucasianalbanian.htm", {}),
("a_elb", "Elbasan", "Scrierea din Elbasan", "Elbasan script", 1750, 1800, R(0x10500, 0x10527), 0,
 [(1750, 1800, ["Albania"], [19.3, 40.5, 20.6, 41.6])],
 ("1761", "Elbasan, Albania", "Folosit doar într-un manuscris", "Alfabet de circa 40 de litere",
  "Un alfabet misterios, cunoscut doar din Evanghelia din Elbasan (1761). Nu se știe cine l-a creat."),
 ("1761", "Elbasan, Albania", "Known from a single manuscript", "Alphabet of about 40 letters",
  "A mysterious alphabet known only from the Elbasan Gospel Manuscript (1761). Nobody knows who made it."),
 "writing/elbasan.htm", {}),
("a_tan", "SerifTangut", "Scrierea tangută", "Tangut script", 1036, 1500, "𗀀𗀁𗀂𗀃𗀄𗀅𗀆𗀇", 0,
 [(1036, 1227, ["China"], [95, 35, 112, 42]), (1227, 1500, ["China"], [100, 36, 108, 41])],
 ("1036", "Xia de Vest (nord-vestul Chinei)", "Dispărută în sec. XVI", "Logografică, cu circa 6000 de caractere",
  "Împăratul Xia de Vest a poruncit crearea ei, ca să fie deosebită de chineză. Seamănă cu hanzi, dar are semne complet diferite. Se citește greu."),
 ("1036", "Western Xia (north-west China)", "Gone in the 16th century", "Logographic, about 6000 characters",
  "The Western Xia emperor ordered it made, to set it apart from Chinese. It looks like hanzi but the signs are completely different. It is hard to read."),
 "writing/tangut.htm", {"nolab": 1}),
("a_pha", "PhagsPa", "Scrierea phags-pa", "Phags-pa script", 1269, 1368, R(0xA840, 0xA85D), 0,
 [(1269, 1368, ["China"]), (1269, 1368, ["Mongolia"])],
 ("1269", "Imperiul mongol (dinastia Yuan)", "Ieșită din uz după 1368", "Abugida în coloane verticale",
  "Kublai Han a poruncit o scriere comună pentru toate limbile imperiului. Preotul tibetan Phags-pa a făcut-o. Nu s-a impus, dar a influențat hangul."),
 ("1269", "Mongol empire (Yuan dynasty)", "Out of use after 1368", "Abugida in vertical columns",
  "Kublai Khan ordered one script for all languages of the empire. The Tibetan monk Phags-pa made it. It did not catch on, but may have influenced Hangul."),
 "writing/phagspa.htm", {}),
("a_may", "MayanNumerals", "Scrierea maya", "Maya script", -300, 1697, R(0x1D2E0, 0x1D2F3), 0,
 [(-300, 1697, ["Mexico"], [-94, 16, -86.5, 22]), (-300, 1697, ["Guatemala"]), (-300, 1697, ["Belize"]), (-300, 1697, ["Honduras"], [-89.5, 14.2, -88, 15.9])],
 ("sec. III î.Hr.", "Sudul Mexicului, Guatemala, Belize", "Ultimul stat maya liber a căzut în 1697; descendenții vorbesc și azi limbile maya", "Logo-silabică: semne pentru cuvinte și pentru silabe",
  "Singura scriere a Americii precolumbiene care notează o limbă întreagă. Sunt aproape 800 de semne. Descifrată în mare parte în a doua jumătate a sec. XX. Aici sunt arătate cifrele (puncte și bare), pentru că glifele nu există în Unicode."),
 ("3rd century BC", "Southern Mexico, Guatemala, Belize", "The last free Maya state fell in 1697; descendants still speak Maya languages", "Logo-syllabic: signs for words and for syllables",
  "The only pre-Columbian American script that writes a full language. There are nearly 800 signs. Largely deciphered in the second half of the 20th century. The sample shows the numerals (dots and bars), because the glyphs themselves are not in Unicode."),
 "writing/mayan.htm", {}),
("a_olm", None, "Scrierea olmecă (Cascajal)", "Olmec script (Cascajal)", -900, -400, "", 0,
 [(-900, -400, ["Mexico"], [-96, 17, -94, 19])],
 ("c. 900 î.Hr.", "Veracruz, Mexic (olmecii)", "Nedescifrată", "Șiruri de semne pe o placă de piatră",
  "Placa Cascajal, găsită în 1999, are 62 de semne și e socotită de unii cea mai veche scriere a Americii. Specialiștii nu sunt de acord că e scriere."),
 ("c. 900 BC", "Veracruz, Mexico (the Olmecs)", "Undeciphered", "Rows of signs on a stone slab",
  "The Cascajal Block, found in 1999, has 62 signs and some call it the oldest writing in the Americas. Specialists disagree that it is writing."),
 None, {}),
("a_zap", None, "Scrierea zapotecă", "Zapotec script", -600, 900, "", 0,
 [(-600, 900, ["Mexico"], [-98, 16, -95.3, 18])],
 ("c. 600 î.Hr.", "Valea Oaxaca, Monte Albán (Mexic)", "Ieșită din uz în jurul lui 900 d.Hr.; nedescifrată în mare parte", "Glife care notează nume și date",
  "Una dintre cele mai vechi scrieri ale Mesoamericii. Textele sunt scurte: nume de conducători, locuri și date din calendarul ritual."),
 ("c. 600 BC", "Oaxaca Valley, Monte Albán (Mexico)", "Out of use around AD 900; largely undeciphered", "Glyphs recording names and dates",
  "One of the oldest scripts of Mesoamerica. The texts are short: names of rulers, places and dates from the ritual calendar."),
 None, {}),
("a_azt", None, "Pictografia aztecă", "Aztec pictographs", 1300, 1600, "", 0,
 [(1300, 1600, ["Mexico"], [-102, 17, -96.5, 21.5])],
 ("sec. XIV d.Hr.", "Valea Mexicului (aztecii)", "Distrusă de cuceritori; urmașii au continuat în coduri până în sec. XVI–XVII", "Imagini și semne care redau sunete (rebus)",
  "Cărțile (codexuri) se scriau pe hârtie de scoarță. Numele se scriau ca imagini, de exemplu un deal cu dinți pentru „Coatepec”. După cucerirea spaniolă s-a folosit alfabetul latin pentru nahuatl."),
 ("14th century AD", "Valley of Mexico (the Aztecs)", "Destroyed by the conquerors; descendants continued in codices until the 16th–17th century", "Pictures and signs that stand for sounds (rebus)",
  "Books (codices) were written on bark paper. Names were written as pictures, for example a hill with teeth for “Coatepec”. After the Spanish conquest the Latin alphabet was used for Nahuatl."),
 None, {}),
("a_qui", None, "Quipu (nodurile incașilor)", "Quipu (Inca knotted cords)", 1200, 1572, "", 0,
 [(1200, 1572, ["Peru"]), (1438, 1572, ["Ecuador"], [-80, -5, -77, 0]), (1438, 1572, ["Bolivia"], [-70, -18, -63, -9])],
 ("c. 1200 d.Hr. (Wari mai devreme)", "Anzii Peruani, imperiul Inca", "Ultimele folosiri în perioada colonială", "Fire cu noduri, nu o scriere propriu-zisă",
  "Incașii nu aveau scriere. Țineau socoteli și poate povești pe fire cu noduri de culori diferite. Cineva care știa să le citească le păstra, iar cheia s-a pierdut aproape complet."),
 ("c. 1200 AD (Wari earlier)", "Peruvian Andes, the Inca empire", "Last used in colonial times", "Knotted cords, not writing proper",
  "The Incas had no writing. They kept accounts and perhaps stories on cords with knots of different colours. Specialists read them, and the key has been almost entirely lost."),
 None, {}),
("a_osg", "Osage", "Alfabetul osage", "Osage alphabet", 2006, 2100, R(0x104B0, 0x104D3), 0,
 [(2006, 2100, ["United States"], [-98, 35.5, -95.5, 37.2])],
 ("2006", "Oklahoma (națiunea Osage)", "Vie azi", "Alfabet pentru limba osage",
  "Creat în 2006 ca să se predea limba osage. Un exemplu de alfabet nou, făcut azi pentru o limbă în pericol."),
 ("2006", "Oklahoma (the Osage Nation)", "Alive today", "Alphabet for the Osage language",
  "Made in 2006 to teach the Osage language. An example of a new alphabet made today for an endangered language."),
 "writing/osage.php", {}),
("a_vai", "Vai", "Silabarul vai", "Vai syllabary", 1833, 2100, R(0xA500, 0xA51D), 0,
 [(1833, 2100, ["Liberia"], [-12, 6.8, -10.3, 8.2]), (1833, 2100, ["Sierra Leone"], [-12.6, 7.2, -11, 8.5])],
 ("c. 1833", "Liberia și Sierra Leone (poporul vai)", "Vie azi", "Silabar cu circa 200 de semne",
  "Una dintre puținele scrieri africane inventate în epoca modernă. Tradiția spune că Momolu Duwalu Bukele a visat-o. Se folosește și azi pentru scrisori și socoteli."),
 ("c. 1833", "Liberia and Sierra Leone (the Vai people)", "Alive today", "Syllabary of about 200 signs",
  "One of the few African scripts invented in modern times. Tradition says Momolu Duwalu Bukele dreamed it. It is still used for letters and accounts."),
 "writing/vaisyllabary.htm", {}),
("a_bam", "Bamum", "Scrierea bamum", "Bamum script", 1896, 2100, R(0xA6A0, 0xA6BD), 0,
 [(1896, 2100, ["Cameroon"], [10, 5, 12, 7])],
 ("c. 1896", "Foumban, Camerun (regatul Bamum)", "Vie ca patrimoniu; folosită azi în școli", "Silabar, ajuns de la imagini la litere",
  "Regele Njoya a făcut-o într-un deceniu și a rescris-o de șase ori, de la sute de semne-imagini la un silabar de 80 de semne. A tipărit cărți și a deschis școli."),
 ("c. 1896", "Foumban, Cameroon (the Bamum kingdom)", "Alive as heritage; used in schools today", "Syllabary, reduced from pictures to letters",
  "King Njoya made it within a decade and revised it six times, from hundreds of picture signs to a syllabary of 80. He printed books and opened schools."),
 "writing/bamumsyllabary.htm", {}),
("a_osm", "Osmanya", "Alfabetul osmanya", "Osmanya alphabet", 1920, 1972, R(0x10480, 0x1049D), 0,
 [(1920, 1972, ["Somalia"])],
 ("c. 1920", "Somalia", "Înlocuit de alfabetul latin în 1972", "Alfabet pentru limba somaleză",
  "Creat de Osman Yusuf Kenadid, fiu de sultan. Între 1920 și 1972 s-a folosit în Somalia, până când limba somaleză a primit scriere oficială cu litere latine."),
 ("c. 1920", "Somalia", "Replaced by the Latin alphabet in 1972", "Alphabet for the Somali language",
  "Made by Osman Yusuf Kenadid, a sultan's son. It was used in Somalia from the 1920s until 1972, when Somali got an official Latin-letter script."),
 "writing/osmanya.htm", {}),
("a_bas", "BassaVah", "Scrierea bassa vah", "Bassa Vah script", 1900, 2100, R(0x16AD0, 0x16AED), 0,
 [(1900, 2100, ["Liberia"], [-10.6, 5.2, -8.6, 7])],
 ("sec. XX", "Liberia (poporul bassa)", "Redescoperită; folosită în școli", "Alfabet cu tonuri marcate",
  "Un doctor bassa, Thomas Flo Lewis, a adus-o din Brazilia în 1920, unde a învățat-o de la foști sclavi. Notează și tonurile limbii."),
 ("20th century", "Liberia (the Bassa people)", "Rediscovered; used in schools", "Alphabet with tone marks",
  "A Bassa doctor, Thomas Flo Lewis, brought it from Brazil around 1920, where he learned it from former slaves. It also marks the tones of the language."),
 "writing/bassavah.htm", {}),
("a_mnk", "Mende", "Scrierea mende kikakui", "Mende Kikakui script", 1917, 2100, R(0x1E800, 0x1E82F), 1,
 [(1917, 2100, ["Sierra Leone"], [-12.5, 7, -10.5, 9])],
 ("1917", "Sierra Leone (poporul mende)", "Vie la cîteva sute de cărturari", "Silabar de la dreapta la stânga",
  "Inventată de Mohammed Turay (Kisimi Kamara) pentru limba mende. Se citește în coloane."),
 ("1917", "Sierra Leone (the Mende people)", "Alive among a few hundred writers", "Syllabary, right to left",
  "Invented by Kisimi Kamara for the Mende language. It is read in rows with long syllable signs."),
 "writing/mende.htm", {}),
("a_mdf", "Medefaidrin", "Scrierea medefaidrin", "Medefaidrin script", 1930, 2100, R(0x16E40, 0x16E5F), 0,
 [(1930, 2100, ["Nigeria"], [7.2, 5, 9.2, 6.8])],
 ("c. 1930", "Sudul Nigeriei (comunitatea Oberi Okaime)", "Rar folosită; descrisă în 2010", "Alfabet cu limbă secretă proprie",
  "A fost creată de o comunitate religioasă și avea propria ei limbă. Nu era cunoscută în afara satului până în anii 2000."),
 ("c. 1930", "Southern Nigeria (the Oberi Okaime community)", "Rarely used; documented in 2010", "Alphabet with its own invented language",
  "Made by a religious community with a language of its own. It was not known outside the village until the 2000s."),
 "writing/medefaidrin.htm", {}),
("a_tib", "Tibetan", "Scrierea tibetană", "Tibetan script", 650, 2100, "ཀཁགངཅཆཇཉཏཐདནཔཕབམཙཚཛཝཞཟའཡརལཤསཧཨ", 0,
 [(650, 2100, ["Bhutan"]), (650, 2100, ["China"], [78, 27, 100, 37])],
 ("sec. VII", "Tibet, în vremea regelui Songtsen Gampo", "Folosită și azi pentru tibetană și dzongkha (Bhutan)", "Abugida cu 30 de consoane; vocalele sunt semne deasupra și dedesubt",
  "Creată în secolul al VII-lea, după tradiție de Thonmi Sambhota, pe baza unei scrieri indiene. Ortografia a rămas aproape neschimbată din secolul al IX-lea, deși pronunția s-a schimbat mult."),
 ("7th century", "Tibet, under King Songtsen Gampo", "Still used for Tibetan and Dzongkha (Bhutan)", "Abugida with 30 consonants; vowels are marks above and below",
  "Created in the 7th century, by tradition by Thonmi Sambhota, from an Indian script. Its spelling has barely changed since the 9th century, even though pronunciation has changed a lot."),
 "writing/tibetan.htm", {}),
("a_tha", "Thai", "Scrierea thailandeză", "Thai script", 1283, 2100, R(0x0E01, 0x0E2E), 0,
 [(1283, 2100, ["Thailand"])],
 ("1283 (după stela lui Ramkhamhaeng)", "Regatul Sukhothai", "Folosită azi de aproximativ 70 de milioane de oameni", "Abugida cu 44 de consoane",
  "Cea mai veche inscripție cunoscută e din jurul anului 1292; stela regelui Ramkhamhaeng atribuie crearea literelor anului 1283. Derivă din scrierea khmeră veche. Tonurile se notează cu semne speciale deasupra literelor."),
 ("1283 (per the Ramkhamhaeng stele)", "Sukhothai Kingdom", "Used today by about 70 million people", "Abugida with 44 consonants",
  "The oldest known inscription dates from around 1292; the stele of King Ramkhamhaeng credits the creation of the letters to 1283. It derives from the Old Khmer script. Tones are marked with special signs above the letters."),
 "writing/thai.htm", {"nolab": True}),
("a_khm", "Khmer", "Scrierea khmeră", "Khmer script", 611, 2100, R(0x1780, 0x17A2), 0,
 [(611, 2100, ["Cambodia"])],
 ("611 d.Hr.", "Cambodgia (Angkor Borei, apoi Angkor)", "Folosită și azi în Cambodgia", "Abugida cu 33 de consoane",
  "Cea mai veche inscripție datată are anul 611. Derivă dintr-o scriere indiană (Pallava) și a stat la baza scrierilor thailandeză și laoțiană."),
 ("611 AD", "Cambodia (Angkor Borei, then Angkor)", "Still used in Cambodia", "Abugida with 33 consonants",
  "The oldest dated inscription is from the year 611. It descends from an Indian script (Pallava) and fed into the Thai and Lao scripts."),
 "writing/khmer.htm", {}),
("a_bur", "Myanmar", "Scrierea birmană", "Burmese script", 1100, 2100, R(0x1000, 0x1021), 0,
 [(1100, 2100, ["Burma"])],
 ("sec. XI-XII", "Regatul Pagan (Myanmarul de azi)", "Folosită și azi în Myanmar", "Abugida cu 33 de consoane, litere rotunde",
  "Cea mai veche inscripție în limba birmană datată e din 1112 (stela Myazedi). Se spune că literele sunt rotunde pentru că se scria pe frunze de palmier."),
 ("11th-12th century", "Pagan Kingdom (today's Myanmar)", "Still used in Myanmar", "Abugida with 33 consonants and round letters",
  "The oldest dated inscription in Burmese is from 1112 (the Myazedi stele). The letters are said to be round because they were written on palm leaves."),
 "writing/burmese.htm", {}),
("a_mon", "Mongolian", "Scrierea mongolă veche", "Traditional Mongolian script", 1204, 2100, R(0x1820, 0x1842), 0,
 [(1204, 1940, ["Mongolia"]), (1204, 2100, ["China"], [100, 40, 122, 50])],
 ("1204", "Imperiul Mongol, la porunca lui Genghis Han", "Folosită azi în Mongolia Interioară (China)", "Alfabet scris pe verticală, de sus în jos",
  "Genghis Han a pus un cărturar uigur să adapteze scrierea uigură pentru limba mongolă. Coloanele se citesc de la stânga la dreapta, iar în Mongolia a fost înlocuită de chirilică în 1941."),
 ("1204", "Mongol Empire, by order of Genghis Khan", "Used today in Inner Mongolia (China)", "Alphabet written vertically, top to bottom",
  "Genghis Khan had a Uyghur scribe adapt the Uyghur script to Mongolian. Columns run left to right, and in Mongolia it was replaced by Cyrillic in 1941."),
 "writing/mongolian.htm", {}),
("a_tam", "Tamil", "Scrierea tamilă", "Tamil script", -300, 2100, R(0x0B85, 0x0BB9), 0,
 [(-300, 2100, ["India"], [76, 8, 80.6, 13.6])],
 ("sec. III î.Hr.", "Sudul Indiei (Tamil Nadu)", "Folosită și azi în India, Sri Lanka și Singapore", "Abugida cu 18 consoane de bază",
  "Cele mai vechi inscripții sunt în Tamil-Brahmi, din secolul al III-lea î.Hr., iar descoperiri recente le împing și mai devreme. Forma de azi s-a stabilizat treptat și are mai puține litere decât alte scrieri indiene."),
 ("3rd century BC", "South India (Tamil Nadu)", "Still used in India, Sri Lanka and Singapore", "Abugida with 18 base consonants",
  "The oldest inscriptions are in Tamil-Brahmi, from the 3rd century BC, and recent finds push them earlier still. The modern form settled gradually and has fewer letters than other Indian scripts."),
 "writing/tamil.htm", {}),
]

# eșantioane pentru scrierile deja existente (fonturile sistemului acoperă aceste scrieri; cuneiforma și hieroglifele au font propriu)
OLD = {
 "s_cun": ("Cuneiform", R(0x12000, 0x12014), 0), "s_egy": ("EgyptianHieroglyphs", "𓀀𓂀𓃭𓆣𓇳𓊖𓋹𓏏", 0),
 "s_han": (None, "一二三人大天地水火山", 0), "s_ind": (None, "अआइईउऊएओकखगघचजटडतदनपबमयरलवशसह", 0),
 "s_heb": (None, "אבגדהוזחטיכלמנסעפצקרשת", 1), "s_grk": (None, "ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ", 0),
 "s_lat": (None, "ABCDEFGHIJKLMNOPQRSTUVWXYZ", 0), "s_arb": (None, "ابتثجحخدذرزسشصضطظعغفقكلمنهوي", 1),
 "s_jpn": (None, "あいうえおかきくけこアイウエオ漢字", 0), "s_cyr": (None, "АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ", 0),
 "s_kor": (None, "ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣ", 0),
}


import re, unicodedata
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from alphabets_more import MORE
B = B + MORE
MAN = {
 "s_han": {"ro": ["unu", "doi", "trei", "om", "mare", "cer", "pământ", "apă", "foc", "munte"], "en": ["one", "two", "three", "person", "big", "sky", "earth", "water", "fire", "mountain"]},
 "s_egy": {"ro": ["om", "ochiul lui Horus", "leu", "scarabeu", "soare", "oraș", "ankh (viață)", "t (pâine)"], "en": ["man", "eye of Horus", "lion", "scarab", "sun", "town", "ankh (life)", "t (loaf)"]},
}


def label(ch):
    nm = unicodedata.name(ch, "")
    rem = nm
    for k in ("LETTER ", "CHARACTER ", "SYLLABLE ", "SYLLABICS ", "SIGN ", "NUMERAL "):
        if k in nm:
            rem = nm.split(k, 1)[1]; break
    t = rem.split()
    if t and re.match(r"^[BM]\d+$", t[0]):
        t = t[1:]
    return (" ".join(t[:2]) if t and t[0] in ("LONG", "SHORT", "HARD", "SOFT", "GLOTTAL") else t[0] if t else "").title()



# Corecție istorică: țările mari nu se colorează întregi de la început, ci pe etape (zona reală, apoi tot statul de azi).
PH_DEL = [("s_han", ["China", "Taiwan", "Hong Kong"]), ("s_ind", ["India", "Indonesia"]), ("a_bra", ["India"]),
          ("s_lat", ["Canada", "United States", "Brazil", "Argentina", "Mexico", "Australia", "Algeria", "Libya", "Zaire", "Congo", "Tanzania, United Republic of", "Kenya", "Uganda", "Nigeria", "Ghana", "Cameroon", "Angola", "Mozambique", "Zambia", "Zimbabwe", "Malawi", "Namibia", "Botswana", "South Africa", "Madagascar", "Senegal", "Guinea", "Ivory Coast", "Togo", "Benin", "Burkina Faso", "Rwanda", "Burundi", "Lesotho", "Swaziland", "Sierra Leone", "Liberia", "Gambia, The", "Equatorial Guinea", "Central African Republic", "Guinea-Bissau", "Gabon"]),
          ("s_arb", ["Sudan", "Algeria", "Kazakhstan", "Indonesia", "Libya"]), ("s_cyr", ["Russia"]), ("a_trk", ["Kazakhstan"]), ("a_mni", ["Iran"]), ("a_pha", ["China"])]
AFR = ["Zaire", "Congo", "Tanzania, United Republic of", "Kenya", "Uganda", "Nigeria", "Ghana", "Cameroon", "Angola", "Mozambique", "Zambia", "Zimbabwe", "Malawi", "Namibia", "Botswana", "Madagascar", "Senegal", "Guinea", "Ivory Coast", "Togo", "Benin", "Burkina Faso", "Rwanda", "Burundi", "Lesotho", "Swaziland", "Sierra Leone", "Liberia", "Gambia, The", "Equatorial Guinea", "Central African Republic", "Guinea-Bissau", "Gabon"]
PH_ADD = [
 # chineza: de pe Râul Galben spre toată China
 ("s_han", -1200, -771, ["China"], [106, 33, 121, 41]), ("s_han", -770, -222, ["China"], [102, 27, 122, 41.5]), ("s_han", -221, 600, ["China"], [96, 20, 123, 43.5]),
 ("s_han", 601, 1750, ["China"], [96, 18, 124, 46]), ("s_han", 1751, 2100, ["China"]), ("s_han", -214, 2100, ["Hong Kong"]), ("s_han", 1662, 2100, ["Taiwan"]),
 # Brahmi și scrierile indiene: nordul subcontinentului, apoi tot
 ("s_ind", 401, 2100, ["India"]), ("s_ind", -300, -100, ["India"], [70, 14, 88, 31]), ("s_ind", -99, 400, ["India"], [68, 8, 92, 32]), ("s_ind", 400, 1900, ["Indonesia"], [95, -9, 116, 6]),
 ("a_bra", -300, -100, ["India"], [70, 14, 88, 31]), ("a_bra", -99, 400, ["India"]),
 # latina în colonii: coastă, apoi interior, apoi tot statul
 ("s_lat", 1521, 1700, ["Mexico"], [-106, 14, -88, 25]), ("s_lat", 1701, 2100, ["Mexico"]),
 ("s_lat", 1500, 1700, ["Brazil"], [-55, -30, -34, -2]), ("s_lat", 1701, 1850, ["Brazil"], [-60, -33, -34, 5]), ("s_lat", 1851, 2100, ["Brazil"]),
 ("s_lat", 1565, 1750, ["United States"], [-85, 25, -65, 45]), ("s_lat", 1751, 1850, ["United States"], [-100, 25, -65, 50]), ("s_lat", 1851, 2100, ["United States"]),
 ("s_lat", 1534, 1760, ["Canada"], [-80, 43, -52, 52]), ("s_lat", 1761, 1870, ["Canada"], [-95, 42, -52, 56]), ("s_lat", 1871, 2100, ["Canada"]),
 ("s_lat", 1536, 1880, ["Argentina"], [-70, -40, -55, -25]), ("s_lat", 1881, 2100, ["Argentina"]),
 ("s_lat", 1788, 1850, ["Australia"], [138, -39, 154, -26]), ("s_lat", 1851, 1900, ["Australia"], [114, -39, 154, -20]), ("s_lat", 1901, 2100, ["Australia"]),
 ("s_lat", -27, 500, ["Algeria"], [-2, 34, 9, 37.5]), ("s_lat", -27, 500, ["Libya"], [9, 30, 18, 33]),
 # greaca în estul roman/elenistic: Siria, Liban, Iordania, toată Anatolia, Cirenaica, coasta Egiptului, Tracia
 ("s_grk", -330, 640, ["Syria", "Lebanon", "Jordan"]), ("s_grk", -305, -30, ["Egypt"]), ("s_grk", -330, -130, ["Iraq", "Israel", "Iran", "Afghanistan", "Turkmenistan"]), ("s_grk", -100, 640, ["Turkey"]), ("s_grk", -630, 640, ["Libya"], [18, 30, 26, 33.5]),
 ("s_grk", -330, 640, ["Egypt"], [28, 29, 33, 32]), ("s_grk", -330, 640, ["Bulgaria"], [22, 41, 29, 43.5]), ("s_grk", -330, 640, ["Albania", "North Macedonia", "Macedonia"]),
 ("s_lat", 1652, 1884, ["South Africa"], [16, -35, 28, -28]), ("s_lat", 1885, 2100, ["South Africa"]), ("s_lat", 1885, 2100, AFR),
 # araba
 ("s_arb", 1300, 1899, ["Sudan"], [22, 11, 38, 22]), ("s_arb", 1900, 2100, ["Sudan"]),
 ("s_arb", 700, 1899, ["Algeria"], [-2, 30, 9, 37.5]), ("s_arb", 1900, 2100, ["Algeria"]), ("s_arb", 640, 1899, ["Libya"], [9, 29, 25, 33]), ("s_arb", 1900, 2100, ["Libya"]),
 ("s_arb", 1000, 1499, ["Kazakhstan"], [58, 40, 80, 48]), ("s_arb", 1500, 1930, ["Kazakhstan"]), ("s_arb", 1300, 1900, ["Indonesia"], [95, -9, 116, 6]),
 # chirilica în Rusia: Rusia Kieveană, Moscova, apoi Siberia
 ("s_cyr", 988, 1239, ["Russia"], [24, 44, 42, 60]), ("s_cyr", 1240, 1599, ["Russia"], [30, 50, 60, 65]), ("s_cyr", 1600, 1638, ["Russia"], [27, 41, 90, 65]), ("s_cyr", 1639, 2100, ["Russia"]),
 ("a_trk", 700, 900, ["Kazakhstan"], [66, 41, 85, 50]), ("a_mni", 250, 700, ["Iran"], [44, 29, 49, 35]), ("a_pha", 1269, 1368, ["China"], [97, 20, 125, 48]),
]


def trim(D):
    """scrierile proprii (thailandeză, khmeră, birmană, tibetană) preiau zonele pe care înainte le acoperea scrierea indică generică"""
    out = []
    for g in D["g"]:
        if g[0] == "s_lat" and "Chile" in g[3]: g[1] = 1535
        if g[0] == "s_ind":
            if g[3] == ["Thailand"]: g[2] = 1282
            elif g[3] == ["Cambodia", "Laos"]: g[3] = ["Laos"]
            elif g[3] == ["Burma"]: g[2] = 1099
            elif g[3] == ["China"]: continue
            elif g[3] == ["Philippines"]: g[2] = 1299
            elif g[3] == ["Sri Lanka"]: g[2] = 799
            elif g[3] == ["Laos"]: g[2] = 1349
            elif g[3] == ["Nepal", "Bangladesh"]:
                g[3] = ["Nepal"]; out.append(["s_ind", 400, 999, ["Bangladesh"]])
        out.append(g)
    D["g"] = out


def patch(D):
    out = []
    for g in D["g"]:
        names = list(g[3])
        for k, ns in PH_DEL:
            if g[0] == k:
                names = [n for n in names if n not in ns]
        if names:
            out.append(g[:3] + [names] + g[4:])
    D["g"] = [list(p[:4]) + ([p[4]] if len(p) > 4 else []) for p in PH_ADD] + out


def font(name, chars, out):
    opt = subset.Options(); opt.flavor = "woff"; opt.layout_features = []; opt.notdef_outline = False
    f = TTFont(os.path.join(FD, "%s.ttf" % name))
    cm = f.getBestCmap()
    keep = [c for c in chars if ord(c) in cm and unicodedata.category(c)[0] in "LN" and not any(k in unicodedata.name(c, "") for k in ("FINAL", "SUPERSCRIPT"))][:40]
    s = subset.Subsetter(opt); s.populate(text="".join(keep)); s.subset(f)
    f.flavor = "woff"; f.save(out)
    return "".join(keep)


def regions(D):
    """atlas/maps/scr.json: poligoanele fiecărei regiuni (țara tăiată la dreptunghi, simplificată) – mai puțin de desenat pe hartă."""
    from shapely.geometry import Polygon, MultiPolygon, box, Point
    from shapely.geometry.polygon import orient
    from shapely.ops import unary_union
    T = json.load(open("atlas/maps/2010.json")); sc, tr, arcs = T["transform"]["scale"], T["transform"]["translate"], T["arcs"]
    def dec(i):
        x = y = 0; out = []
        for dx, dy in arcs[i if i >= 0 else ~i]:
            x += dx; y += dy; out.append((x * sc[0] + tr[0], y * sc[1] + tr[1]))
        return out[::-1] if i < 0 else out
    def ring(r):
        pts = []
        for i in r:
            pts += dec(i)
        return pts
    C = {}
    for g in list(T["objects"].values())[0]["geometries"]:
        n = g["properties"].get("NAME")
        if "arcs" not in g:
            continue
        polys = [g["arcs"]] if g["type"] == "Polygon" else g["arcs"]
        for p in polys:
            P = Polygon(ring(p[0]), [ring(h) for h in p[1:]]).buffer(0)
            C.setdefault(n, []).append(P)
    C = {n: unary_union(v) for n, v in C.items()}
    feats = []
    for i, g in enumerate(D["g"]):
        parts = []
        for n in g[3]:
            if n not in C:
                print("fără geometrie:", n); continue
            geo = C[n]
            if len(g) > 4:
                b = g[4]; from shapely import affinity
                cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
                el = affinity.scale(Point(cx, cy).buffer(1, 32), (b[2] - b[0]) / 2 * 1.15, (b[3] - b[1]) / 2 * 1.15)
                geo = geo.intersection(el)
            if not geo.is_empty:
                parts.append(geo)
        if not parts:
            feats.append({"type": "Feature", "properties": {"i": i}, "geometry": {"type": "MultiPolygon", "coordinates": []}}); continue
        geo = unary_union(parts).simplify(0.01, preserve_topology=True)
        polys = [geo] if geo.geom_type == "Polygon" else [p for p in getattr(geo, "geoms", []) if p.geom_type == "Polygon"]
        co = [[[[round(x, 3), round(y, 3)] for x, y in orient(p, -1).exterior.coords]] + [[[round(x, 3), round(y, 3)] for x, y in h.coords] for h in orient(p, -1).interiors] for p in polys]
        feats.append({"type": "Feature", "properties": {"i": i}, "geometry": {"type": "MultiPolygon", "coordinates": co}})
    json.dump({"type": "FeatureCollection", "features": feats}, open("atlas/maps/scr.json", "w"), separators=(",", ":"))


def main():
    os.makedirs("atlas/fonts", exist_ok=True)
    D = json.load(open("atlas/data/scripts.json"))
    I = json.load(open("atlas/data/rel_info.json"))
    have = {x["id"] for x in D["s"]}
    n = 0
    for x in D["s"]:
        if x["id"] in OLD:
            fn, smp, rtl = OLD[x["id"]]
            if fn:
                smp = font(fn, smp, "atlas/fonts/ab_%s.woff" % x["id"]); x["f"] = "ab_" + x["id"]
            x["a"] = smp; x["r"] = rtl; x["n"] = MAN.get(x["id"]) or [label(c) for c in smp]
    for t in A + B:
        i, fn, ro, en, s0, s1, smp, rtl, regs, ir, ie, om = t[:12]
        opt = t[12] if len(t) > 12 else {}
        smp = font(fn, smp, "atlas/fonts/ab_%s.woff" % i) if fn else ""
        h = (n * 0.381966) % 1; n += 1
        c = "#%02x%02x%02x" % tuple(int(255 * v) for v in colorsys.hls_to_rgb(h, .42, .55))
        if i not in have:
            D["s"].append({"id": i, "c": c, "en": en, "ro": ro, "s": s0, "e": s1})
        x = [y for y in D["s"] if y["id"] == i][0]
        x.update({"a": smp, "r": rtl})
        if fn:
            x["f"] = "ab_" + i; x["n"] = [] if opt.get("nolab") else [label(c) for c in smp]
        D["g"] = [g for g in D["g"] if not (g[0] == i)]
        for r in regs:
            D["g"].append([i, r[0], r[1], r[2]] + ([r[3]] if len(r) > 3 else []))
        f = lambda tp, o: {**dict(zip("wfxtd", tp)), "o": o}
        I[i] = {"ro": f(ir, om), "en": f(ie, om)}
    trim(D)
    json.dump(D, open("atlas/data/scripts.json", "w"), ensure_ascii=False, separators=(",", ":"))
    patch(D)
    json.dump(D, open("atlas/data/scripts.json", "w"), ensure_ascii=False, separators=(",", ":"))
    regions(D)
    json.dump(I, open("atlas/data/rel_info.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(D["s"]), "alfabete,", len(D["g"]), "regiuni")


main()
