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
 "writing/cherokee-syllbary.htm"),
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
MAN = {
 "s_han": {"ro": ["unu", "doi", "trei", "om", "mare", "cer", "pământ", "apă", "foc", "munte"], "en": ["one", "two", "three", "person", "big", "sky", "earth", "water", "fire", "mountain"]},
 "s_egy": {"ro": ["om", "ochiul lui Horus", "leu", "scarabeu", "soare", "oraș", "ankh (viață)", "t (pâine)"], "en": ["man", "eye of Horus", "lion", "scarab", "sun", "town", "ankh (life)", "t (loaf)"]},
}


def label(ch):
    nm = unicodedata.name(ch, "")
    rem = nm
    for k in ("LETTER ", "SYLLABLE ", "SYLLABICS ", "SIGN "):
        if k in nm:
            rem = nm.split(k, 1)[1]; break
    t = rem.split()
    if t and re.match(r"^B\d+$", t[0]):
        t = t[1:]
    return (" ".join(t[:2]) if t and t[0] in ("LONG", "SHORT", "HARD", "SOFT", "GLOTTAL") else t[0] if t else "").title()


def font(name, chars, out):
    opt = subset.Options(); opt.flavor = "woff"; opt.layout_features = []; opt.notdef_outline = False
    f = TTFont(os.path.join(FD, "%s.ttf" % name))
    cm = f.getBestCmap()
    keep = [c for c in chars if ord(c) in cm]
    s = subset.Subsetter(opt); s.populate(text="".join(keep)); s.subset(f)
    f.flavor = "woff"; f.save(out)
    return "".join(keep)


def regions(D):
    """atlas/maps/scr.json: poligoanele fiecărei regiuni (țara tăiată la dreptunghi, simplificată) – mai puțin de desenat pe hartă."""
    from shapely.geometry import Polygon, MultiPolygon, box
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
                b = g[4]; geo = geo.intersection(box(b[0], b[1], b[2], b[3]))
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
    for t in A:
        i, fn, ro, en, s0, s1, smp, rtl, regs, ir, ie, om = t
        smp = font(fn, smp, "atlas/fonts/ab_%s.woff" % i)
        h = (n * 0.381966) % 1; n += 1
        c = "#%02x%02x%02x" % tuple(int(255 * v) for v in colorsys.hls_to_rgb(h, .42, .55))
        if i not in have:
            D["s"].append({"id": i, "c": c, "en": en, "ro": ro, "s": s0, "e": s1})
        x = [y for y in D["s"] if y["id"] == i][0]
        x.update({"a": smp, "r": rtl, "f": "ab_" + i, "n": [label(c) for c in smp]})
        D["g"] = [g for g in D["g"] if not (g[0] == i)]
        for r in regs:
            D["g"].append([i, r[0], r[1], r[2]] + ([r[3]] if len(r) > 3 else []))
        f = lambda tp, o: {**dict(zip("wfxtd", tp)), "o": o}
        I[i] = {"ro": f(ir, om), "en": f(ie, om)}
    json.dump(D, open("atlas/data/scripts.json", "w"), ensure_ascii=False, separators=(",", ":"))
    regions(D)
    json.dump(I, open("atlas/data/rel_info.json", "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(D["s"]), "alfabete,", len(D["g"]), "regiuni")


main()
