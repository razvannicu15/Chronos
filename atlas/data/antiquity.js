// Lower Danube editorial supplement. This file is outside the automated imports.
// The ranges below are display windows, not reigns, foundation dates or ethnic borders.
// Points for people and events locate a region of activity, not a birth or find spot.
// Sources: Herodotus IV.93–96, Thucydides II.95–101, Strabo VII.3, Jordanes Getica XI.
// https://www.cambridge.org/core/books/abs/cambridge-ancient-history/thracians-and-scythians/A04D9C771DBD8467CDDD4F8EEE37471E
// https://www.man.es/man/dam/jcr%3A1b23be3c-39f9-458d-8c9b-7c5b61bff713/2022-tar-en-digital-lrv10.pdf
// https://cetati-dacice.ro/ro/situri  https://whc.unesco.org/en/list/906/  https://whc.unesco.org/en/list/359/
// https://www.cambridge.org/core/journals/classical-quarterly/article/abs/evolving-ethnographies-in-pliny-the-elders-transdanubian-exegesis-hn-4801/5E64C8838B78CEF8D2872E8F12859A60
// https://link.springer.com/article/10.1007/s12520-023-01920-3
// https://pmc.ncbi.nlm.nih.gov/articles/PMC9032604/
window.antiquity=(()=>{
 const entries=[];
 // Hand-drawn areas of reference. Dotted contours can overlap.
 function area(id,ro,en,start,end,year,ll,ring,description,english,aliases=[],kind="people"){
  entries.push({id,ro,en,start,end,year,ll,ring,description,english,aliases,kind});
 }
 area("get","Geți","Getae",-550,100,-300,[26.15,44.5],
 [[23.4,44],[24.6,45.1],[26.5,45.5],[28.8,45.2],[28.5,43.8],[27.2,43.3],[25,43.55]],
 "Herodot îi amintește pe geți în relatarea expediției lui Darius. Comunitățile de la Dunărea de Jos trăiau pe ambele maluri și aveau legături cu cetățile grecești de la Pont.",
 "Herodotus mentions the Getae in his account of Darius’ expedition. Communities on both banks of the Lower Danube traded with Greek towns on the Black Sea.",["geții","geti","geție","geto-daci","getic"]);
 area("dac","Daci","Dacians",-200,271,-50,[23.55,46.15],
 [[21.75,45.3],[22.5,46.95],[24.4,47.55],[25.7,47],[26.3,45.7],[24.1,44.65],[22.6,44.7]],
 "Strabon îi apropie pe daci și pe geți prin limbă. În Munții Orăștiei, cetățile și sanctuarele au format centrul regatului. Cucerirea romană a inclus doar o parte din teritoriile locuite de daci.",
 "Strabo links the Dacians and Getae by language. The forts and sanctuaries of the Orăștie Mountains formed the kingdom’s core. Rome annexed only part of the lands inhabited by Dacians.",["dacii","geto-daci","dacică"]);
 area("thr","Traci","Thracians",-700,100,-430,[25.1,42.4],
 [[22.9,42],[23.25,43.4],[25.8,43.8],[27.7,43],[28.3,41.45],[26.4,40.9],[24.3,41]],
 "Autorii greci foloseau un nume comun pentru numeroase comunități balcanice. Regii odrisi au unit o parte dintre ele. Tracia istorică se întindea între Dunăre, Marea Egee și Marea Neagră.",
 "Greek writers used a collective name for many Balkan communities. Odrysian kings united some of them. Historical Thrace lay between the Danube, Aegean and Black Sea.",["tracia","tracii","thrace","traci sudici","trac"]);
 area("scy","Sciți","Scythians",-700,-100,-513,[32.7,47.8],[[27.5,46.1],[29,48.1],[34,49.8],[39,48.9],[38,47],[33,46.45],[30,46.7]],
 "Populații ale stepelor nord-pontice. Mobilitatea pastorală și schimburile cu porturile grecești legau stepa de litoral.","Peoples of the northern Black Sea steppe. Mobile pastoralism and trade with Greek ports linked the steppe to the coast.",["sciția","scythia"]);
 area("aga","Agatârși","Agathyrsi",-600,-400,-460,[24.3,46.5],[[22.9,46],[23.4,47.3],[25.4,47.1],[25.3,46],[23.9,45.7]],
 "Herodot îi asociază cu râul Maris, identificat frecvent cu Mureșul. Localizarea și legătura cu descoperirile arheologice rămân discutate.","Herodotus associates them with the Maris, often identified as the Mureș. Their location and the attribution of archaeological finds remain debated.");
 area("cel","Celți","Celts",-350,-100,-250,[21.9,47.4],[[17.8,47],[19,48.8],[22,48.6],[25,47.4],[24.5,46.1],[22,46.5],[20.6,45.2],[18.3,45.6]],
 "Comunitățile celtice din bazinul carpatic au lăsat așezări și necropole de tip La Tène. Zona arată numai prezența lor regională.","Celtic communities in the Carpathian Basin left settlements and La Tène cemeteries. Only their regional presence is shown.");
 area("bas","Bastarni","Bastarnae",-200,250,-100,[27.3,47.7],[[25.6,47.6],[26.2,49],[29,48.3],[29.5,46.1],[27.2,46]],
 "Izvoarele îi plasează la est de Carpați și spre Dunărea de Jos. Originea și limba grupurilor numite bastarni sunt discutate.","Sources place them east of the Carpathians and towards the Lower Danube. Their origins and language remain debated.");
 area("sar","Sarmați","Sarmatians",-200,375,100,[35.4,48.4],[[29.7,47.4],[32,49.6],[39,50.7],[41,48],[38,46.8],[34,46.5],[31,46.8]],
 "Nume colectiv folosit pentru grupuri de stepă, între care iazigii și roxolanii. Deplasările lor au legat nordul Mării Negre de bazinul carpatic.","A collective name for steppe groups including the Iazyges and Roxolani. Their movements linked the northern Black Sea and Carpathian Basin.");
 area("iaz","Iazigi","Iazyges",30,375,170,[19.75,46.6],[[19,45.4],[19.1,47.7],[20.8,48],[21,46.5],[20.3,45.3]],
 "Grup sarmatic stabilit în câmpia dintre Dunăre și Tisa, la frontiera provinciilor romane.","A Sarmatian group settled in the plain between the Danube and Tisza along the Roman frontier.");
 area("rox","Roxolani","Roxolani",-100,250,101,[29.5,46.35],[[27.3,45.4],[28.2,47.1],[31.8,47.7],[33,46.65],[29.4,45.75]],
 "Grup sarmatic cunoscut din stepa nord-pontică și din conflictele de la Dunărea de Jos.","A Sarmatian group known from the Pontic steppe and conflicts along the Lower Danube.");
 area("tri","Tribali","Triballi",-500,-250,-335,[22.1,43.55],[[20.7,43.1],[21,44.4],[22.9,44.1],[23.4,43.2],[22,42.7]],
 "Populație balcanică din zona Moravei și a Dunării. Alexandru a luptat cu tribalii în campania din 335 î.Hr.","A Balkan people near the Morava and Danube. Alexander fought them during his campaign of 335 BC.");
 area("bes","Bessi","Bessi",-450,46,-100,[24.35,41.85],[[23.3,41.8],[24,42.4],[25.6,42.1],[25,41.4],[23.8,41.35]],
 "Comunități trace asociate cu zona montană a Rodopilor. Numele are sensuri diferite în izvoarele antice.","Thracian communities associated with the Rhodope Mountains. Ancient authors used the name in different ways.",["besi"]);
 area("odr","Odrisi","Odrysians",-480,-300,-430,[26.1,42.05],[[24.8,42.5],[26.4,43],[27.5,42.1],[26.5,41.25],[25,41.6]],
 "Dinastia odrisă a legat mai multe comunități trace prin alianțe și tribut. Centrul ei regional nu acoperă întreaga întindere a regatului.","The Odrysian dynasty linked Thracian communities through alliances and tribute. Its regional core was smaller than the realm.",["odrysi"]);
 area("car","Carpi","Carpi",130,300,245,[26.9,46.65],[[26,46.4],[26.4,47.8],[27.8,47.5],[28.2,46.2],[26.6,45.8]],
 "Grupuri de la est de Carpați, menționate în conflictele cu Roma din secolul al III-lea. Identificarea lor cu o singură cultură arheologică este nesigură.","Groups east of the Carpathians recorded in third-century conflicts with Rome. Linking them to one archaeological culture is uncertain.");
 area("cos","Costoboci","Costoboci",100,200,170,[25.6,48.25],[[23.6,48],[24.2,49],[26.9,49.1],[27.3,47.8],[25.2,47.5]],
 "Localizați aproximativ în nordul Carpaților. În jurul anului 170, incursiunile lor au ajuns până în Grecia.","Usually placed near the northern Carpathians. Around 170 their raids reached Greece.");
 area("free","Daci liberi","Free Dacians",106,271,150,[22.75,47.6],[[21.4,46.9],[21.8,47.9],[23.5,48.2],[24.2,47.5],[22.6,47.1]],
 "Denumire modernă pentru comunități dacice din afara provinciei romane. Este indicat un exemplu din nord-vest, fără a presupune o conducere unică.","A modern term for Dacian communities outside the Roman province. One northwestern example is shown, without implying a single ruler.");
 area("got","Goți","Goths",230,375,275,[30.4,48],[[26.5,47.5],[28,49.6],[34.7,49.7],[34,47.2],[29.5,46.1],[27,45.5]],
 "În secolul al III-lea, grupuri gotice apar în izvoare la nord de Marea Neagră și la Dunăre. Regiunea era locuită de comunități diverse.","Third-century sources record Gothic groups north of the Black Sea and on the Danube. The region had a diverse population.");
 area("gep","Gepizi","Gepids",454,567,500,[21,46.5],[[19.9,45.5],[20,47.8],[22.1,48],[24.9,46.7],[23.3,45.65],[21.1,45.1]],
 "După destrămarea puterii hunice, gepizii au controlat părți din bazinul Tisei și Transilvania. Apar aici în Antichitatea târzie.","After Hunnic power collapsed, the Gepids controlled parts of the Tisza basin and Transylvania in Late Antiquity.");
 area("rom","Dacia romană","Roman Dacia",106,271,150,[23.4,45.9],[[21.7,45.1],[22.6,46.3],[23.1,47.2],[24.3,47.2],[25.4,46.7],[25.8,45.7],[24.4,45.25],[24.3,43.9],[23,44.1],[22.5,44.65]],
 "După cucerirea din 106, Roma a organizat o provincie la nord de Dunăre. Organizarea și limitele s-au schimbat. Aurelian a retras administrația în anii 270.","After the conquest of 106, Rome organised a province north of the Danube. Its divisions and limits changed. Aurelian withdrew the administration in the 270s.",["dacia traiană","dacia romana"],"province");
 area("moe","Moesia","Moesia",15,284,100,[24.7,43.65],[[21,44.6],[22.1,44.6],[23,44.05],[25,43.7],[27,44.15],[28.6,45.2],[28.5,43.3],[25,43.05],[22,43.4],[21,43.2]],
 "Frontieră romană la sudul Dunării. În 86, Moesia a fost împărțită în Moesia Superior și Moesia Inferior. Conturul le reprezintă împreună.","A Roman frontier south of the Danube. In 86 Moesia was divided into Upper and Lower Moesia. The sketch combines the two.",["mesia","moesia inferior","moesia superior","lower moesia","upper moesia"],"province");
 area("thrrom","Tracia romană","Roman Thrace",46,284,100,[25.9,42.25],[[23.3,42.1],[23.8,43],[26.9,43.1],[27.8,42.25],[28.4,41.3],[26,40.9],[24.2,41.3]],
 "În anul 46, Claudius a transformat regatul clientelar în provincie romană. Orașele și drumurile au legat interiorul de Marea Egee și de Pont.","In AD 46 Claudius turned the client kingdom into a Roman province. Towns and roads connected the interior to the Aegean and Black Sea.",["thracia","provincia tracia"],"province");
 function site(id,ro,en,ll,start,end,year,description,english,aliases=[]){
  entries.push({kind:"site",id,ro,en:en||ro,ll,start,end,year,description,english,aliases});
 }
 site("regia","Sarmizegetusa Regia","",[23.31,45.622],-50,106,100,"Centrul politic și religios al regatului dac, la Grădiștea de Munte. Sanctuarele se află pe terase amenajate în munte.","Political and religious centre of the Dacian kingdom at Grădiștea de Munte. The sanctuaries stand on mountain terraces.",["Sarmisegetusa","Grădiștea de Munte"]);
 site("costesti","Costești-Cetățuie","",[23.15,45.68],-80,106,100,"Fortificație cu turnuri-locuință care domina accesul pe Valea Apei Grădiștii.","A hill fort with residential towers overlooking the Grădiștea valley.");
 site("blidaru","Costești-Blidaru","",[23.16,45.67],-50,106,100,"Cetate cu două incinte fortificate, ridicată deasupra văii.","A stronghold with two fortified enclosures above the valley.");
 site("rosie","Piatra Roșie","",[23.147,45.6],-50,106,100,"Fortificația de la Luncani ocupa un pinten de calcar cu acces dificil.","The fort at Luncani occupied a steep limestone spur.",["Luncani"]);
 site("banita","Bănița","",[23.264,45.486],-50,106,100,"Cetatea de pe Dealul Bolii controla una dintre căile sudice de acces spre zona capitalei.","The hill fort guarded a southern approach to the capital region.");
 site("capalna","Căpâlna","",[23.59,45.81],-50,106,100,"Cetate dacică situată pe Valea Sebeșului, la est de ansamblul de la Costești.","Dacian fort overlooking the Sebeș valley east of Costești.");
 site("pop","Popești","",[25.974,44.328],-200,-10,-80,"Așezare getică pe Argeș, cu urme de locuire și meșteșuguri. Identificarea cu Argedava este discutată.","Getic settlement by the Argeș with evidence of craftsmanship. Its identification with Argedava is disputed.",["Argedava"]);
 site("zim","Zimnicea","",[25.35,43.65],-400,-100,-300,"Așezare și necropolă getică pe terasa Dunării, în contact cu lumea balcanică.","Getic settlement and cemetery on a Danube terrace with links to the Balkans.");
 site("pis","Piscu Crăsani","",[26.89,44.59],-200,-50,-100,"Centru getic fortificat pe valea Ialomiței, legat de schimburile cu lumea elenistică.","Fortified Getic centre in the Ialomița valley linked to Hellenistic trade.");
 site("sbo","Sborianovo","Sboryanovo",[26.77,43.74],-400,-200,-300,"Complex cu așezare fortificată, sanctuare și necropole. Asocierea cu Helis rămâne o ipoteză.","Complex of a fortified settlement, sanctuaries and cemeteries. Its identification with Helis remains hypothetical.",["Sboryanovo","Helis"]);
 site("sve","Sveștari","Sveshtari",[26.766,43.745],-300,-200,-275,"Mormânt din secolul al III-lea î.Hr., renumit pentru figurile feminine sculptate în camera funerară.","Third-century BC tomb noted for the sculpted female figures in its burial chamber.",["Sveshtari"]);
 site("his","Histria","Histria",[28.774,44.548],-630,600,-450,"Colonie întemeiată de greci din Milet pe țărmul antic al Pontului, azi lângă lacul Sinoe.","Colony founded by Greeks from Miletus on the ancient coast, now beside Lake Sinoe.",["Istros","Istria"]);
 site("tom","Tomis","",[28.658,44.173],-500,600,10,"Orașul antic de sub Constanța de astăzi. Ovidiu și-a petrecut aici ultimii ani în exil.","The ancient city beneath modern Constanța, where Ovid spent his final years in exile.",["Constanța","Tomi","Ovidiu"]);
 site("cal","Callatis","",[28.585,43.81],-450,600,-250,"Cetate greacă de origine doriană pe locul Mangaliei actuale.","Greek city of Dorian origin at modern Mangalia.",["Mangalia","Kallatis"]);
 site("ulp","Ulpia Traiana Sarmizegetusa","",[22.785,45.515],110,271,150,"Colonie și capitală a provinciei romane, în Țara Hațegului. Sarmizegetusa Regia se află mai la est, în munți.","Roman colonial capital in the Hațeg region. Sarmizegetusa Regia lies farther east in the mountains.",["Sarmizegetusa romană"]);
 site("ap","Apulum","",[23.57,46.067],106,271,150,"Centru militar și urban pe Mureș, la Alba Iulia de astăzi. Aici a staționat legiunea XIII Gemina.","Military and urban centre at modern Alba Iulia on the Mureș, home to Legio XIII Gemina.",["Alba Iulia"]);
 site("nap","Napoca","",[23.59,46.77],110,271,150,"Oraș roman de pe Someșul Mic, în centrul actualului Cluj-Napoca. A primit statut de municipiu sub Hadrian.","Roman town on the Someșul Mic beneath central Cluj-Napoca. Hadrian granted it municipal status.",["Cluj","Cluj-Napoca"]);
 site("por","Porolissum","",[23.16,47.18],106,271,150,"Castre și așezare civilă la limita nordică a provinciei, în apropiere de Moigrad.","Forts and civilian settlement on the northern frontier near Moigrad.");
 site("seu","Seuthopolis","",[25.31,42.62],-325,-250,-300,"Oraș legat de Seuthes al III-lea, în valea râului Tonzos. Ruinele sunt sub lacul de acumulare Koprinka.","City associated with Seuthes III in the Tonzos valley. Its ruins lie under the Koprinka reservoir.");
 // A representative year centres the map. Only the textual dating is shown as evidence.
 function record(id,parent,ro,en,year,period,periodEn,description,english,aliases=[],kind="person"){
  const anchor=entries.find(x=>x.id===parent);
  entries.push({id,parent,kind,ro,en:en||ro,ll:anchor.ll,year,period,periodEn,description,english,aliases});
 }
 record("teres","odr","Teres I","",-455,"sec. V î.Hr.","5th c. BC","Rege trac considerat întemeietorul puterii odrise. Fiul său Sitalces a extins alianțele regatului.","Thracian king credited with establishing Odrysian power. His son Sitalces extended the kingdom’s alliances.");
 record("sital","odr","Sitalces","",-429,"sec. V î.Hr.","5th c. BC","Aliat al Atenei în războiul peloponesiac. Tucidide descrie campania sa în Macedonia în 429 î.Hr.","An ally of Athens in the Peloponnesian War. Thucydides describes his campaign in Macedonia in 429 BC.",["Sitalkes"]);
 record("seu1","odr","Seuthes I","",-420,"sec. V î.Hr.","5th c. BC","Succesor al lui Sitalces, cunoscut din relatarea lui Tucidide despre tributul regatului odris.","Successor to Sitalces, known from Thucydides’ account of Odrysian tribute.");
 record("cot","odr","Cotys I","",-370,"sec. IV î.Hr.","4th c. BC","Rege odris care a disputat Atenei controlul asupra Chersonesului trac.","Odrysian king who contested Athenian control of the Thracian Chersonese.",["Kotys"]);
 record("seu3","seu","Seuthes III","Seuthes III",-305,"sfârșitul sec. IV î.Hr.","late 4th c. BC","Conducător trac din epoca succesorilor lui Alexandru. Numele lui este legat de Seuthopolis.","Thracian ruler in the age of Alexander’s successors, associated with Seuthopolis.",["Seuthes al III-lea"]);
 record("spa","thr","Spartacus","",-73,"73–71 î.Hr.","73–71 BC","Gladiator de origine tracă. A condus în Italia o mare revoltă a sclavilor împotriva Romei. Harta indică regiunea de origine.","Gladiator of Thracian origin who led a large slave revolt in Italy. The map indicates his region of origin.");
 record("dro","get","Dromihete","Dromichaetes",-295,"sec. IV–III î.Hr.","4th–3rd c. BC","Rege get care s-a confruntat cu Lisimah. Poziția reședinței sale, Helis, rămâne incertă.","Getic king who fought Lysimachus. The location of his seat at Helis remains uncertain.",["Dromichaites","Dromichaetes","Dromichet"]);
 record("zal","get","Zalmoxis","Zalmoxis",-450,"tradiție relatată de Herodot","tradition recorded by Herodotus","Herodot prezintă mai multe tradiții despre Zalmoxis și credințele geților privind nemurirea. Anul indică epoca izvorului.","Herodotus recounts traditions about Zalmoxis and Getic beliefs in immortality. The map shows the period of the source.",["Zamolxe","Zamolxis","Salmoxis"],"belief");
 record("dec","dac","Deceneu","Decaeneus",-50,"sec. I î.Hr.","1st c. BC","Preot și sfetnic al lui Burebista, menționat de Strabon. Tradiția târzie îi atribuie și un rol politic.","Priest and adviser to Burebista mentioned by Strabo. Later tradition also attributes political authority to him.",["Dicineus"]);
 record("com","dac","Comosicus","",-25,"după Burebista","after Burebista","Iordanes îl prezintă drept rege și preot după Deceneu. Cronologia exactă este nesigură.","Jordanes describes him as king and priest after Decaeneus. Exact dates are uncertain.",["Comosic"]);
 record("sco","dac","Scorilo","",50,"sec. I d.Hr.","1st c. AD","Conducător dac cunoscut din izvoare și discutat în legătură cu inscripția de la Sarmizegetusa. Cronologia este disputată.","Dacian ruler discussed in connection with an inscription at Sarmizegetusa. His chronology is debated.",["Coryllus"]);
 record("cotiso","dac","Cotiso","", -30,"sec. I î.Hr.","1st c. BC","Rege dac amintit de autorii latini în epoca lui Augustus. Întinderea stăpânirii sale este necunoscută.","Dacian king mentioned by Latin authors in the age of Augustus. The extent of his power is unknown.",["Cotison"]);
 record("dic","get","Dicomes","",-31,"sec. I î.Hr.","1st c. BC","Rege menționat de Plutarh în contextul alianțelor lui Marcus Antonius înainte de Actium. Teritoriul său este incert.","King mentioned by Plutarch among Mark Antony’s allies before Actium. His territory is uncertain.");
 record("dur","dac","Duras","",85,"sec. I d.Hr.","1st c. AD","Rege dac despre care Cassius Dio relatează că i-a cedat conducerea lui Decebal.","Dacian king who, according to Cassius Dio, yielded power to Decebalus.");
 const event=(id,parent,ro,en,year,period,periodEn,description,english,aliases)=>record(id,parent,ro,en,year,period,periodEn,description,english,aliases,"event");
 event("dar","get","Expediția lui Darius I","Campaign of Darius I",-513,"cca 513 î.Hr.","c. 513 BC","În drum spre sciți, perșii au întâmpinat rezistența geților înainte de a trece Dunărea, potrivit lui Herodot.","According to Herodotus the Persians met Getic resistance before crossing the Danube on their way to Scythia.",["Darius","perși"]);
 event("ale","get","Alexandru la Dunăre","Alexander on the Danube",-335,"335 î.Hr.","335 BC","După luptele cu tribalii, Alexandru a trecut Dunărea și a atacat o așezare getică. Locul exact este discutat.","After fighting the Triballi, Alexander crossed the Danube and attacked a Getic settlement. The exact site is debated.",["Alexandru cel Mare","Macedonia"]);
 event("lis","get","Dromihete și Lisimah","Dromichaetes and Lysimachus",-292,"în jurul anului 292 î.Hr.","around 292 BC","Sursele elenistice descriu înfrângerea și captivitatea lui Lisimah. Relatările diferă în privința detaliilor.","Hellenistic accounts describe the defeat and captivity of Lysimachus. Details differ between accounts.",["Lysimachos"]);
 event("pont","his","Burebista și cetățile pontice","Burebista and the Greek cities",-55,"sec. I î.Hr.","1st c. BC","Campaniile lui Burebista au extins influența regatului asupra orașelor grecești de pe coasta vestică a Pontului.","Burebista’s campaigns extended the kingdom’s influence over Greek cities on the western Black Sea coast.");
 event("dom","dac","Dacii și Domițian","Dacians and Domitian",87,"85–89","85–89","Raidurile în Moesia și expedițiile romane la nord de Dunăre au fost urmate de pacea din 89.","Raids in Moesia and Roman campaigns north of the Danube were followed by peace in 89.");
 event("tr1","dac","Primul război daco-roman al lui Traian","Trajan’s first Dacian war",101,"101–102","101–102","Traian a înaintat spre centrul regatului. Pacea din 102 i-a impus lui Decebal condiții grele.","Trajan advanced towards the heart of the kingdom. The peace of 102 imposed harsh terms on Decebalus.");
 event("tr2","regia","Cucerirea Sarmizegetusei","Capture of Sarmizegetusa",106,"105–106","105–106","Al doilea război al lui Traian a dus la căderea capitalei și la sfârșitul regatului lui Decebal.","Trajan’s second war led to the fall of the capital and the end of Decebalus’ kingdom.",["al doilea război daco-roman","Traian"]);
 event("aur","rom","Retragerea aureliană","Aurelian’s withdrawal",271,"anii 270","270s","Aurelian a retras armata și administrația la sud de Dunăre. Acolo a organizat o nouă provincie numită Dacia.","Aurelian withdrew the army and administration south of the Danube, where a new province named Dacia was organised.",["Aurelian"]);
 area("odris","Regatul Odris","Odrysian Kingdom",-450,-338,-430,[25.7,42.6],null,
 "Regii odrisi au unit prin tribut și alianțe mai multe comunități trace. Harta redă faza documentată aici înaintea dominației macedonene. Dinastia a avut și ramuri ulterioare.",
 "The Odrysian kings united Thracian communities through tribute and alliances. This map shows the phase before Macedonian rule. Later branches of the dynasty survived.",["Regatul Odrisilor","Odris","Tracia"],"realm");
 area("client","Regatul Trac","Thracian Kingdom",-87,45,10,[25.65,42.45],null,
 "Regatul trac târziu a intrat treptat în sfera de influență romană. În 46, Claudius a transformat regatul clientelar în provincie.",
 "The later Thracian kingdom gradually came under Roman influence. In AD 46 Claudius made the client kingdom a province.",["Tracia","regatul clientelar"],"realm");
 // Early medieval reference areas.
 // https://academic.oup.com/reference/62399/reference-article-abstract/571721214
 // https://www.cambridge.org/core/books/abs/cambridge-history-of-war/slavs-avars-and-hungarians/11EA9AFFD45898310D9023AC3C886633
 // F. Curta, The Making of the Slavs, Cambridge, 2001, chapters 2 and 6.
 // https://www.nature.com/articles/s41586-024-07312-4
 // https://tourism.government.bg/bg/tourist-destinations/2804/5505
 // https://www.mek.oszk.hu/09100/09132/09132.pdf
 // https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CP%5CE%5CPechenegs.htm
 area("hun","Huni","Huns",410,454,445,[20.1,47.2],[[17.8,46],[18,47.8],[21,48.5],[22.8,47.5],[21.5,45],[19.1,45]],
 "În secolul al V-lea, câmpia dintre Dunăre și Tisa a devenit un centru al puterii hunilor. După moartea lui Attila în 453, alianța de popoare condusă de el s-a destrămat.",
 "In the fifth century the plain between the Danube and Tisza became a centre of Hunnic power. The confederation broke up after Attila died in 453.",["hunii","huni în Panonia"]);
 area("slav","Slavi","Slavs",520,700,580,[26,44.9],[[23,44.4],[24.6,45.6],[27.5,46],[28.6,45.2],[27,44],[24.5,43.8]],
 "Autorii bizantini din secolul al VI-lea folosesc numele de sclavini și anți pentru grupuri de la nord de Dunăre. Unele comunități s-au stabilit la sud de fluviu. Numele din izvoare nu identifică precis fiecare așezare.",
 "Sixth-century Byzantine writers used the names Sclaveni and Antes for groups north of the Danube. Some communities settled south of the river. These names cannot be assigned securely to individual settlements.",["Slavi la Dunărea de Jos","slavii","sclavini","sclaveni","anți","antes","Slavs on the Lower Danube"]);
 area("avar","Avari","Avars",568,805,650,[19.6,46.6],[[16.8,46],[17.7,48],[20.7,48.2],[22.4,47.3],[21.3,45.1],[18.7,45.3]],
 "După înfrângerea gepizilor și plecarea longobarzilor în Italia, avarii și-au stabilit centrul puterii în bazinul carpatic. În cimitirele din câmpia Tisei, arheologii au identificat familii care au trăit acolo timp de mai multe generații.",
 "After the defeat of the Gepids and the departure of the Lombards for Italy, the Avars established their power in the Carpathian Basin. Burials on the Tisza plain reveal families who lived there for generations.",["avarii","avari panonici"]);
 area("bul","Protobulgari","Danubian Bulgars",680,865,700,[27.3,43.5],[[25.3,43.2],[26,44.1],[28.2,44.9],[28.6,43.7],[27.7,43],[26.5,42.9]],
 "Grupurile conduse de Asparuh au trecut Dunărea și s-au stabilit în nord-estul Bulgariei de astăzi. Alături de comunitățile slave din regiune, au format nucleul primului stat bulgar.",
 "Groups led by Asparuh crossed the Danube and settled in what is now northeastern Bulgaria. Together with local Slavic communities they formed the core of the first Bulgarian state.",["bulgari","bulgari dunăreni","bulgars","Asparuh","Asparukh"]);
 area("mag","Maghiari","Magyars",895,1000,925,[19.9,47.2],[[17.2,46.4],[17.5,47.8],[21,48.3],[22.7,47.5],[21.3,45.6],[18.4,45.7]],
 "În jurul anului 895, grupuri maghiare s-au stabilit în bazinul carpatic. Câmpiile Tisei și Dunării au devenit centrul unei formațiuni politice conduse de dinastia lui Árpád.",
 "Around 895, Magyar groups settled in the Carpathian Basin. The plains of the Tisza and Danube became the heartland of a polity ruled by the Árpád dynasty.",["unguri","maghiarii","Hungarians","Árpád"]);
 area("pec","Pecenegi","Pechenegs",900,1000,950,[30.6,47.4],[[27.8,46.5],[29,48.3],[33,48.8],[35.5,47.5],[33,46.6],[30,46.4]],
 "În secolul al X-lea, grupuri de pecenegi se deplasau prin stepele nord-pontice. Controlul trecerilor peste râuri le dădea un rol important în relațiile dintre Kiev și Imperiul Bizantin.",
 "In the tenth century Pecheneg groups moved through the steppes north of the Black Sea. Control of river crossings gave them an important role in relations between Kyiv and Byzantium.",["pecenegii","Patzinaks"]);
 site("pliska","Pliska","",[27.12,43.39],800,1000,850,"În centrul fortificat de la Pliska se aflau palate și curți interioare. După creștinarea lui Boris I, aici s-a ridicat Marea Bazilică.","The fortified centre of Pliska contained palaces and courtyards. The Great Basilica was built here after the conversion of Boris I.");
 site("preslav","Preslav","",[26.81,43.15],893,1000,920,"În vremea lui Simeon I, Preslav a devenit capitală și centru de cultură scrisă slavonă. Orașul este cunoscut și pentru ceramica pictată.","Under Simeon I, Preslav became a capital and a centre of Slavonic writing. The city is also known for its painted ceramics.",["Veliki Preslav","Preslavul Mare"]);
 event("arrival","avar","Avarii în bazinul carpatic","Avars in the Carpathian Basin",568,"567–568","567–568","În 567, avarii și longobarzii i-au învins pe gepizi. În anul următor, longobarzii au plecat spre Italia, iar avarii au preluat controlul unei mari părți din câmpie.","In 567 the Avars and Lombards defeated the Gepids. The following year the Lombards left for Italy and the Avars took control of much of the plain.");
 event("aspar","bul","Asparuh și Bizanțul","Asparuh and Byzantium",681,"681","681","După înfrângerea armatei bizantine la Ongal, împăratul Constantin al IV-lea a încheiat pace cu Asparuh și a acceptat plata unui tribut.","Following the Byzantine defeat at Ongal, Emperor Constantine IV made peace with Asparuh and agreed to pay tribute.");
 event("boris","pliska","Botezul lui Boris I","Baptism of Boris I",864,"864–865","864–865","Boris I a primit botezul și numele creștin Mihail. Creștinarea a schimbat legăturile Bulgariei cu Roma și Constantinopolul.","Boris I was baptised and took the Christian name Michael. Conversion reshaped Bulgaria’s relations with Rome and Constantinople.",["Boris I","creștinarea Bulgariei"]);
 event("simeon","preslav","Preslav sub Simeon I","Preslav under Simeon I",893,"893–927","893–927","Odată cu venirea lui Simeon la domnie, centrul puterii s-a mutat de la Pliska la Preslav. Cărturarii de aici au tradus texte grecești în slavonă.","With Simeon’s accession the centre of power moved from Pliska to Preslav. Scholars there translated Greek works into Slavonic.",["Simeon I"]);
 event("hon","mag","Stabilirea maghiarilor în bazinul carpatic","Magyar settlement of the Carpathian Basin",895,"cca 895–896","c. 895–896","Sub presiunea pecenegilor, grupuri maghiare au trecut din stepa nord-pontică în bazinul carpatic. Ocuparea regiunii s-a desfășurat în mai multe etape.","Under Pecheneg pressure, Magyar groups moved from the Pontic steppe into the Carpathian Basin. Settlement took place in several stages.",["honfoglalás","venirea maghiarilor"]);
 // Medieval Lower Danube and Carpathians. Regional anchors do not locate disputed battlefields.
 // https://gerhardus.ro/episcopie/istoria/
 // https://mek.oszk.hu/03400/03407/html/115.html
 // https://mek.oszk.hu/01800/01810/01810.pdf (Treaty of Speyer)
 // https://historia.ro/sectiune/general/diploma-cavalerilor-ioaniti-1247-izvoare-581970.html
 // https://historia.ro/sectiune/general/anul-1330-macelul-de-la-posada-582345.html
 // https://historia.ro/sectiune/general/cum-a-pierdut-ungaria-tara-moldovei-576680.html
 // https://muzeulbucovinei.ro/pagina/24618
 // https://muzeulbucovinei.ro/mb/anuare2/1997-1998.pdf
 // https://www.patrimoniu.ro/ro/profiles/curtea-domneasca-din-targoviste-db
 // https://historia.ro/sectiune/general/razboaiele-lui-mircea-cel-batran-574664.html
 // https://agerpres.ro/documentare/2019/07/02/documentar-515-ani-de-la-moartea-lui-stefan-cel-mare-si-sfant-domn-al-moldovei-1457-1504--334804
 area("cumans","Cumani","Cumans",1070,1241,1200,[27.3,46.1],[[25.6,45.3],[27,47.5],[30.4,48.3],[32.5,47.5],[29.5,46],[27,44.7]],
 "Grupuri de cumani se deplasau cu turmele între stepa nord-pontică și regiunile din afara Carpaților. În secolul al XIII-lea, misionarii dominicani au înființat aici o episcopie. Invazia mongolă din 1241 a schimbat raporturile de putere.",
 "Cuman groups moved their herds between the Pontic steppe and the outer Carpathians. Dominican missionaries established a bishopric in the region in the thirteenth century. The Mongol invasion of 1241 changed the balance of power.",["Cumania","kipchaks","cumanii","episcopia cumanilor"]);
 area("sax","Sași","Transylvanian Saxons",1150,1500,1224,[24.42,45.89],[[23.55,45.69],[23.97,46.06],[24.85,46.25],[25.36,46.04],[24.89,45.7]],
 "Regii Ungariei au încurajat așezarea coloniștilor de limbă germană în Transilvania. În 1224, Andrei al II-lea a confirmat prin Andreanum privilegiile comunităților din zona Sibiului. Conturul indică doar acest nucleu sudic.",
 "Hungarian kings encouraged German-speaking settlers to move to Transylvania. In 1224 Andrew II confirmed the privileges of communities in the Sibiu region through the Andreanum. Only this southern core is shown.",["sașii","sași transilvăneni","saxons","Andreanum","Diploma Andreană"]);
 area("szek","Secui","Székelys",1200,1500,1400,[25.55,46.36],[[24.94,46.29],[25.21,46.82],[25.83,46.76],[26.24,46.02],[25.71,45.85]],
 "În estul Transilvaniei, comunitățile secuiești îndeplineau obligații militare în slujba regelui Ungariei. Scaunele secuiești aveau propriile instituții administrative și judecătorești.",
 "In eastern Transylvania, Székely communities owed military service to the Hungarian king. Their territorial districts, known as seats, had their own administrative and judicial institutions.",["secuii","szekely","Szeklers","scaune secuiești"]);
 site("cenad","Cenad","Cenad",[20.59,46.13],1030,1500,1030,"În 1030, Gerard a fost consacrat episcop. Sediul de la Cenad, pe Mureș, a devenit un centru al organizării bisericești a Regatului Ungariei în Banat.","Gerard was consecrated bishop in 1030. His see at Cenad on the Mureș became a centre of church organisation in the Banat within the Kingdom of Hungary.",["Csanád","Gerard de Cenad","Banat"]);
 site("alba","Alba Iulia medievală","Medieval Alba Iulia",[23.57,46.067],1100,1500,1200,"Sediul episcopiei Transilvaniei se afla în incinta vechii cetăți. Catedrala Sfântul Mihail păstrează elemente romanice și gotice.","The seat of the bishopric of Transylvania lay inside the old fortress. St Michael’s Cathedral preserves both Romanesque and Gothic features.",["Alba Iulia","Gyulafehérvár"]);
 site("severin","Cetatea Severinului","Severin Fortress",[22.66,44.623],1230,1500,1247,"La ieșirea Dunării din defileu, cetatea controla drumul de pe malul nordic. Banatul de Severin a fost o regiune de frontieră disputată de regii Ungariei și de domnii Țării Românești.","At the exit of the Danube gorge the fortress controlled the northern bank road. Hungarian kings and Wallachian princes contested the frontier region of Severin.",["Banatul de Severin","Turnu Severin"]);
 site("arges","Curtea de Argeș","Curtea de Argeș",[24.68,45.14],1300,1500,1359,"Una dintre primele reședințe ale Basarabilor. Lângă curtea domnească se află Biserica Sfântul Nicolae, cu picturi murale din secolul al XIV-lea.","An early residence of the Basarab dynasty. St Nicholas Church beside the princely court preserves fourteenth-century murals.",["Argeș","Curtea domnească din Argeș"]);
 site("targ","Curtea din Târgoviște","Court of Târgoviște",[25.46,44.93],1400,1500,1462,"Târgoviște a devenit una dintre reședințele domnilor munteni. În 1462, în apropierea orașului, Vlad Țepeș a atacat noaptea tabăra sultanului Mehmed al II-lea.","Târgoviște became a residence of the Wallachian princes. In 1462 Vlad the Impaler attacked the camp of Sultan Mehmed II near the town at night.",["Târgoviște","Vlad Țepeș","Vlad Dracula"]);
 site("siret","Siret","Siret",[26.07,47.95],1350,1500,1371,"Siret a fost o reședință a primilor domni ai Moldovei. În timpul lui Lațcu, aici s-a înființat o episcopie catolică, în 1371.","Siret was a residence of the early Moldavian princes. A Catholic bishopric was established here in 1371 under Lațcu.",["Lațcu"]);
 site("suceava","Cetatea de Scaun a Sucevei","Suceava Fortress",[26.27,47.645],1388,1500,1388,"Un act emis de Petru Mușat în 1388 atestă cetatea. Din reședința sa de la Suceava, domnul întreținea legături diplomatice și comerciale cu Polonia.","A charter issued by Petru Mușat in 1388 records the fortress. From his residence at Suceava the prince maintained diplomatic and commercial ties with Poland.",["Suceava","Petru Mușat","Petru I Mușat"]);
 site("baia","Baia Moldovei","Baia in Moldavia",[26.22,47.42],1350,1500,1467,"Târgul de pe râul Moldova era un centru comercial cu meșteșugari și negustori de origini diferite. Aici s-au confruntat în 1467 Ștefan cel Mare și Matia Corvin.","The market town on the Moldova River drew craftsmen and traders from different backgrounds. Stephen the Great and Matthias Corvinus fought here in 1467.",["Baia","Bătălia de la Baia","Moldvabánya"]);
 site("kali","Cetatea Caliacra","Kaliakra Fortress",[28.466,43.366],1300,1500,1370,"Pe promontoriul de la Marea Neagră, zidurile apărau accesul dinspre uscat. Caliacra a fost centrul puterii lui Dobrotici, despot în Dobrogea secolului al XIV-lea.","On a headland in the Black Sea, walls guarded the approach from land. Kaliakra was the seat of Dobrotitsa, a fourteenth-century despot in Dobruja.",["Kaliakra","Caliacra","Dobrotici"]);
 site("halych","Halici","Halych",[24.73,49.09],1100,1500,1199,"În 1199, Roman de Volînia a preluat Haliciul, reunind cele două principate. La nord de Moldova, drumurile comerciale legau această regiune de valea Nistrului.","In 1199 Roman of Volhynia took Halych, joining the two principalities. North of Moldavia trade routes connected the region to the Dniester valley.",["Galiția-Volînia","Halici-Volînia","Galicia-Volhynia"]);
 event("voiv","alba","Voievodatul Transilvaniei","Voivodeship of Transylvania",1176,"sec. XII–XV","12th–15th c.","Leustachius este atestat ca voievod în 1176. Voievodul, numit de regele Ungariei, avea atribuții militare și judecătorești în comitate. Sașii și secuii aveau organizări aparte. Principatul Transilvaniei aparține unei epoci ulterioare.","Leustachius is recorded as voivode in 1176. Appointed by the Hungarian king, the voivode exercised military and judicial authority in the counties. Saxons and Székelys had separate institutions. The principality belongs to a later period.",["Transilvania","Ardeal","Transylvania","Leustachius"]);
 event("ioaniti","severin","Diploma cavalerilor ioaniți","Charter of the Knights Hospitaller",1247,"1247","1247","În actul prin care Béla al IV-lea acorda Ordinului Ioaniților drepturi în regiunea Severinului apar cnezatele lui Ioan și Farcaș și voievodatele lui Litovoi și Seneslau. Documentul arată cum era împărțită puterea la sud de Carpați înaintea Basarabilor.","Béla IV’s grant to the Hospitallers in the Severin region names the knezates of Ioan and Farcaș and the voivodeships of Litovoi and Seneslau. It reveals how authority was divided south of the Carpathians before the Basarabs.",["Litovoi","Seneslau","Farcaș","Ioaniți","cnezate","voievodate"]);
 event("wall","arges","Formarea Țării Românești","Formation of Wallachia",1330,"sec. XIII–XIV","13th–14th c.","Basarab I apare în 1324 într-un act al regelui Ungariei ca voievod de la sud de Carpați. În 1330, victoria asupra lui Carol Robert la Posada i-a consolidat autonomia. Locul exact al confruntării rămâne discutat. Pe hartă este indicat Argeșul, reședință domnească.","A Hungarian royal charter mentions Basarab I as voivode south of the Carpathians in 1324. His victory over Charles Robert at Posada in 1330 secured greater autonomy. The battlefield’s location is debated. The marker shows the princely seat at Argeș.",["Țara Românească","Valahia","Muntenia","Wallachia","Basarab I","Basarab Întemeietorul","întemeierea Țării Românești"]);
 event("mitro","arges","Mitropolia Ungrovlahiei","Metropolis of Ungro-Wallachia",1359,"1359","1359","La cererea lui Nicolae Alexandru, Patriarhia de Constantinopol a recunoscut Mitropolia Țării Românești. Iachint de la Vicina a devenit primul ei mitropolit.","At the request of Nicolae Alexandru the Patriarchate of Constantinople recognised the metropolitan see of Wallachia. Hyacinth of Vicina became its first metropolitan.",["Nicolae Alexandru","Iachint","Ungrovlahia"]);
 event("mold","siret","Formarea Moldovei","Formation of Moldavia",1365,"mijlocul sec. XIV","mid-14th c.","Tradiția îl leagă pe Dragoș de organizarea unei mărci de apărare a regatului ungar la est de Carpați. Bogdan din Maramureș a înlăturat urmașii lui Dragoș. Un act regal din 1365 consemnează confiscarea domeniilor lui Bogdan din Maramureș. Data trecerii sale în Moldova este discutată.","Tradition links Dragoș to a Hungarian frontier district east of the Carpathians. Bogdan of Maramureș displaced his successors. A royal charter of 1365 records the confiscation of Bogdan’s estates in Maramureș. The date of his crossing into Moldavia remains disputed.",["Moldova","Moldavia","Dragoș","Bogdan I","Bogdan din Cuhea","descălecat","întemeierea Moldovei","Maramureș"]);
 event("dob","kali","Despotatul Dobrogei","Despotate of Dobruja",1370,"sec. XIV","14th c.","Între Dunăre și mare, Balica, apoi Dobrotici și Ivanco au condus o formațiune politică legată de porturile pontice. Spre sfârșitul secolului, Mircea cel Bătrân și-a extins stăpânirea în Dobrogea.","Between the Danube and the sea, Balik, Dobrotitsa and Ivanko ruled a polity linked to Black Sea ports. Towards the end of the century Mircea the Elder extended his authority into Dobruja.",["Dobrogea","Dobruja","Balica","Ivanco"]);
 event("mircea","arges","Mircea cel Bătrân la Dunăre","Mircea the Elder on the Danube",1395,"1386–1418","1386–1418","Mircea a urmărit să controleze cetățile și vadurile Dunării. S-a confruntat cu Baiazid I la Rovine, în 1394 sau 1395, iar în 1396 a participat la expediția de la Nicopole.","Mircea sought to control the Danube fortresses and crossings. He faced Bayezid I at Rovine in 1394 or 1395 and took part in the Nicopolis expedition in 1396.",["Mircea cel Bătrân","Rovine","Mircea the Elder"]);
 event("liov","suceava","Privilegiul negustorilor din Liov","Charter for Lviv merchants",1408,"1408","1408","Alexandru cel Bun a stabilit taxele pentru negustorii din Liov. Lista vămilor și a mărfurilor descrie drumurile comerciale prin Moldova spre Marea Neagră.","Alexander the Good set customs duties for merchants from Lviv. The list of toll stations and goods traces the trade routes through Moldavia towards the Black Sea.",["Alexandru cel Bun","Liov","Lviv","Alexander the Good"]);
 event("iancu","alba","Iancu de Hunedoara în Transilvania","John Hunyadi in Transylvania",1441,"1441–1456","1441–1456","Iancu a devenit voievod al Transilvaniei în 1441. A organizat campanii la sud de Dunăre, iar în 1456 a contribuit decisiv la apărarea Belgradului împotriva lui Mehmed al II-lea.","John Hunyadi became voivode of Transylvania in 1441. He led campaigns south of the Danube and played a decisive role in defending Belgrade against Mehmed II in 1456.",["Iancu de Hunedoara","Ioan de Hunedoara","Hunyadi János","John Hunyadi"]);
 event("stefan","suceava","Moldova lui Ștefan cel Mare","Moldavia under Stephen the Great",1475,"1457–1504","1457–1504","Din cetatea Sucevei, Ștefan a condus o țară aflată între regatele Ungariei și Poloniei și Imperiul Otoman. A învins armata otomană la Vaslui în 1475. În anul următor a pierdut bătălia de la Valea Albă, dar și-a păstrat domnia.","From Suceava, Stephen governed a land between Hungary, Poland and the Ottoman Empire. He defeated an Ottoman army at Vaslui in 1475. He lost the battle of Valea Albă the next year but retained his throne.",["Ștefan cel Mare","Stephen the Great","Războieni","Valea Albă"]);
 // https://historia.ro/sectiune/general/documentul-prin-care-regele-andrei-al-ii-lea-al-2528683.html
 // https://historia.ro/sectiune/actualitate/documente-inedite-emise-de-iancu-de-hunedorara-566612.html
 // https://www.encyclopediaofukraine.com/display.asp?linkpath=pages%5CHI%5CHistoryofUkraine.htm
 site("bars","Țara Bârsei","Burzenland",[25.53,45.72],1211,1500,1211,"În 1211, Andrei al II-lea i-a așezat pe cavalerii teutoni în Țara Bârsei, pentru apărarea frontierei dinspre cumani. În 1225, regele i-a alungat.","In 1211 Andrew II settled the Teutonic Knights in Burzenland to defend the frontier facing the Cumans. He expelled the order in 1225.",["Cavalerii teutoni","Teutonic Knights","Bârsa"]);
 event("cosmin","suceava","Codrii Cosminului","Battle of the Cosmin Forest",1497,"26 octombrie 1497","26 October 1497","După asediul nereușit al Sucevei, oastea regelui polon Ioan Albert s-a retras spre nord. Ștefan cel Mare a atacat-o în Codrii Cosminului. Reperul de pe hartă este cetatea de unde a început retragerea.","After failing to take Suceava, the army of the Polish king John Albert withdrew north. Stephen the Great attacked it in the Cosmin Forest. The marker shows the fortress where the retreat began.",["Bătălia de la Codrii Cosminului","Ioan Albert"]);
 const links={
  cumans:["pec","bars","ioaniti"],sax:["voiv","szek","bars"],szek:["voiv","sax"],
  cenad:["voiv","severin"],alba:["voiv","iancu"],severin:["ioaniti","wall"],
  arges:["wall","mitro","mircea","targ"],targ:["wall","mircea","iancu"],
  siret:["mold","suceava"],suceava:["mold","liov","stefan","cosmin"],baia:["mold","stefan"],
  kali:["dob","mircea"],halych:["mold","liov"],bars:["cumans","sax","voiv"],
  voiv:["cenad","alba","sax","szek","bars","iancu","ioaniti","wall","mold"],
  ioaniti:["wall","severin","cumans"],wall:["ioaniti","arges","mitro","mircea","targ","mold","voiv","dob"],
  mitro:["arges","wall"],mold:["siret","baia","suceava","liov","stefan","wall","voiv","halych"],
  dob:["kali","mircea","wall"],mircea:["wall","dob","arges","targ"],liov:["mold","suceava","halych"],
  iancu:["voiv","alba","targ"],stefan:["mold","suceava","baia","cosmin"],cosmin:["stefan","suceava"],
  got:["hun","gep"],hun:["got","gep"],gep:["hun","arrival","avar"],slav:["avar","bul"],
  avar:["arrival","gep","slav","mag"],arrival:["gep","avar"],
  bul:["aspar","slav","pliska","preslav"],aspar:["bul","pliska"],
  pliska:["boris","preslav","bul"],preslav:["simeon","pliska"],boris:["pliska","simeon"],
  mag:["hon","pec","avar","cenad"],pec:["hon","mag","cumans"],hon:["mag","pec"],
  tr1:["regia","tr2"],tr2:["regia","rom","ulp"],aur:["rom","got"],
  get:["dro","zal","dar","ale","lis","pop","zim","pis","sbo","sve","his","tom","cal"],
  thr:["odris","client","odr","bes","tri","spa","thrrom"],odris:["teres","sital","seu1","cot","seu3","seu"],
  client:["thrrom","moe"],odr:["odris","seu"],dac:["regia","tr1","tr2","rom","dec","com","sco","cotiso","dic","dur","pont","dom"],
  regia:["costesti","blidaru","rosie","banita","capalna","tr2","ulp"],rom:["ulp","ap","nap","por","aur","free","moe","thrrom"],
  sbo:["sve","dro"],sve:["sbo"],sar:["iaz","rox"],moe:["his","tom","cal","thrrom"],thrrom:["client","moe"]
 };
 for(const a of entries)a.related=links[a.id]||(a.parent?[a.parent]:[]);
// Editorial data kept outside the regenerated Wikidata files. Traditional dates:
// https://whc.unesco.org/document/263#page=94 and https://cetati-dacice.ro/ro/unesco
// Original schematic outlines of the Carpathian core, clockwise for d3.geoContains.
// No claim of fixed frontiers or uninterrupted political unity. Rome starts in 106.
const DACIA="Q173082";
const dacKings=[[-82,-44,"Q309869","Burebista","Burebista","Burebista"],
                [87,106,"Q28928","Decebalus","Decebal","Decebalus"]];
const dacAreas=[
 [-82,-44,[[21.7,45.1],[21.5,45.5],[21.6,46.1],[22.1,46.2],[22.25,46.7],[22.8,47.05],[23.15,47.5],[23.8,47.4],[24.55,47.65],[25.2,47.45],[25.3,47.1],[25.9,46.9],[26.25,46.5],[26.2,46.2],[26.75,45.9],[26.55,45.45],[26.1,45.2],[25.3,45.15],[24.8,44.9],[24.3,44.95],[23.8,44.6],[23.3,44.55],[22.65,44.8],[22.2,44.75]]],
 [-43,86,[[22.5,45.6],[23,46.1],[23.7,46.3],[24.5,46.1],[24.8,45.7],[24.2,45.4],[23.6,45.15],[22.9,45.3]]],
 [87,105,[[22,45.1],[21.9,45.55],[22.15,45.95],[22.7,46.02],[22.55,46.6],[23.1,46.8],[23.5,47.15],[24.05,47.1],[24.75,47.35],[25.12,47.05],[25.6,46.8],[25.65,46.3],[26.15,45.96],[26.05,45.65],[25.5,45.4],[25.1,45.18],[24.55,45.2],[24.3,44.8],[23.5,44.6],[23.05,44.85],[22.6,44.75]]]
].map(([from,to,ring])=>({type:"Feature",properties:{NAME:"Dacia",qid:DACIA,wp:"Dacia",from,to},
 geometry:{type:"Polygon",coordinates:[[...ring,ring[0]]]}}));
 return {entries,dacKings,dacAreas};

})();
