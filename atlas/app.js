{
/* =====================================================================
   Chronos – atlas istoric. Rulează în WebView-ul aplicației (server local
   Dart pe 127.0.0.1) sau în orice browser (fără pachete/cache nativ).
   ===================================================================== */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ls={get(k,d){try{const v=localStorage.getItem("ch_"+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem("ch_"+k,JSON.stringify(v))}catch(e){}}};
const ICO=(p,extra="")=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${extra}>${p}</svg>`;
const IC={pin:'<path d="M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',bm:'<path d="M6 4h12v16l-6-4-6 4z"/>',ext:'<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',ok:'<path d="M5 12l5 5 9-10"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',tr:'<path d="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'};

/* ---------- texte RO / EN ---------- */
const T={
ro:{bc:"î.Hr.",mon:["ian","feb","mar","apr","mai","iun","iul","aug","sep","oct","noi","dec"],monF:["ianuarie","februarie","martie","aprilie","mai","iunie","iulie","august","septembrie","octombrie","noiembrie","decembrie"],
 cat:{war:"Războaie",pol:"Politică",sci:"Știință",cult:"Cultură",expl:"Explorări",rel:"Religie",nat:"Dezastre"},rulP:"Conducători",grp:{rel:"RELIGII ȘI MITOLOGII",rul:"CONDUCĂTORI",war:"RĂZBOAIE",pol:"STATE & IMPERII",idea:"EPOCI",ppl:"OAMENI",ev:"EVENIMENTE"},
 eras:["Antichitatea timpurie","Antichitate","Evul Mediu","Epoca modernă timpurie","Epoca modernă","Epoca contemporană"],
 borders:"Granițe ≈",ents:"entități",loading:"Se încarcă granițele",onMap:"Pe hartă",findGod:"Caută un zeu…",rulMap:"Conducători pe hartă",rulMapS:"Card cu conducătorul, la capitala statului",save:"Salvează",saved:"Salvat",wiki:"Wikipedia",ctx:"În contextul",alive:"Contemporani",near:"În aceeași perioadă",
 person:"Personalitate",years:"ani",goStart:"Mergi la început",during:"Ce s-a întâmplat atunci",none:"Nimic în datele încărcate pentru acest interval.",fromWiki:"Din Wikipedia",fromWikiEn:"Din Wikipedia (în engleză)",offline:"Fără internet: se afișează rezumatul din Wikidata.",
 entity:"Entitate politică",partOf:"Parte din",stateNote:"Teritoriu aproximativ (Cliopatria · Seshat). Mută timeline-ul ca să vezi cum se schimbă granițele.",noState:"Teritoriu fără stat documentat în acest an (triburi, populații nomade sau date lipsă).",search:"Caută evenimente, oameni, state…",savedT:"Salvate",recent:"Văzute recent",noSaved:"Nimic salvat încă. Deschide un eveniment și apasă „Salvează”.",noRes:"Niciun rezultat.",onMapNow:"pe harta",
 settings:"Setări",look:"ASPECT",theme:"Temă",themes:["Lumină","Întuneric","Pergament","Auto"],lang:"Limbă",mapS:"HARTĂ",cities:"Orașe",citiesS:"Cu numele din epoca respectivă, unde se știu",rivers:"Râuri și lacuri",cards:"Bule cu evenimente",cardsS:"Card cu imagine și dată, legat de loc",
 off:"DATE OFFLINE",auto:"Descarcă automat pe Wi-Fi",autoS:"Pachetul zonei pe care o explorezi se ia singur",incl:"Inclus în aplicație",inclS:"evenimente majore, oameni, state și orașe din toată lumea",dlAll:"Descarcă tot",get:"Descarcă",inst:"Instalat",del:"Șterge",used:"Spațiu folosit",cache:"Cache Wikipedia și imagini",clear:"Golește",onlyApp:"Pachetele se descarcă din aplicația Android.",noPacks:"Lista pachetelor apare după primul build de date.",ev:"evenimente",
 about:"DESPRE",ver:"Versiune",data:"Date",src:"Surse: hărți politice Cliopatria – Seshat Global History Databank (CC BY 4.0); evenimente, oameni și orașe din Wikidata (CC0); texte din Wikipedia (CC BY-SA); relief, râuri și coaste Natural Earth (domeniu public); traducere automată Google ML Kit. Granițele sunt aproximative.",made:"Realizat de",dataNew:"Au sosit evenimente noi. Se văd la următoarea deschidere a aplicației.",guide:"Revezi ghidul",
 goTo:"Mergi la data",go:"Mergi",today:"Azi",quick:[["Piramidele",-2560],["Grecia clasică",-450],["Roma lui Augustus",14],["Carol cel Mare",800],["Cruciadele",1150],["Renașterea",1500],["1600",1600],["Revoluțiile",1789],["1918",1918],["Al Doilea Război Mondial",1942],["1989",1989]],
 added:n=>`Am adăugat ${n} evenimente pentru zona aceasta`,dlStart:r=>`Descarc ${r} pe Wi-Fi…`,
 motto:"„Istoria este scrisă de învingători.”",intro:[["Bun venit în World History","Un atlas al istoriei lumii: granițele, orașele și evenimentele se schimbă pe măsură ce derulezi timpul."],["Trei moduri","Atlas – hărțile politice ale fiecărei epoci. Evenimente – ce s-a întâmplat și unde. Cronologie – istoria citită ca o carte, cu harta lângă."],["Trage timeline-ul","Jos e discul timpului. Trage stânga–dreapta, ciupește pentru zoom (până la zile). ⏮ ⏭ sar la evenimentul anterior sau următor."],["Atinge orice","Atinge un eveniment, un stat sau o bară din timeline pentru detalii din Wikipedia. Apasă pe anul mare de sus ca să sari direct la o dată."]],next:"Mai departe",start:"Începe",
 clusterTip:n=>`${n} evenimente – mărește harta`,offT:"Folosește fără internet",offS:"Descarcă hărțile și datele (circa 60 MB), ca aplicația să meargă și offline",offOk:"Descărcat – merge și fără internet",offGet:"Descarcă",offAgain:"Actualizează",offFail:"Descărcarea nu s-a terminat – încearcă din nou",demo:"Date demonstrative",trS:"TRADUCERE",trOn:"Traducere automată în română",trOnS:"Pe telefon, fără internet după prima descărcare (Google ML Kit)",trReady:"Modelul de română e instalat",trBusy:"Se descarcă modelul de română…",trMissing:"Modelul de română (~30 MB) se descarcă singur pe Wi-Fi",trGet:"Descarcă acum",trErr:"Descărcarea n-a reușit:",translating:"Se traduce…",translated:"Tradus automat din engleză",trWait:"Traducerea în română se pregătește (descărcare unică, ~30 MB pe Wi-Fi). Între timp, textul original:",whoT:"CINE A STĂPÂNIT ACEST LOC",rulT:"CONDUCĂTORI",whoBtn:"Arată istoria acestui loc",whoLoad:"Caut prin toate hărțile…",whoNone:"Nimeni (teritoriu neorganizat)",modern:"Granițele de azi",todayT:d=>`AZI, ${d}, ÎN ISTORIE`,winner:"Învingător",hint:{explore:"Explorează: mitologie, religii și conducători.",atlas:"Atlas: atinge o țară ca să afli ce era și cine a mai stăpânit locul. ⏮ ⏭ sar între hărți.",events:"Evenimente: atinge un punct sau o bulă. ⏮ ⏭ sar la evenimentul anterior/următor.",feed:"Cronologie: derulează lista – anul și harta te urmează."},tabs:["Hartă","Cronologie","Religii","Alfabete"],scrTabT:"Tab „Alfabete”",scrTabS:"Alfabete vechi și neobișnuite, pe regiuni, cu litere de probă",scrMap:"Harta alfabetelor",layT:"Ce vezi pe hartă",lay:{state:"State",rel:"Religii",scr:"Alfabete",myth:"Mitologii"},layEv:"Evenimente",layEvS:"Bule și carduri cu evenimente",layRul:"Conducători",layRulS:"Card cu conducătorul, la capitală",layMod:"Granițele de azi",layModS:"Linie punctată peste harta istorică",layList:"Liste de conducători",layListS:"Faraoni, împărați, regi, papi…",mythHint:"Atinge o mitologie ca să vezi arborele zeilor",spouseT:"soț/soție",ev:"Evenimente",xp:{t:"Explorează",myth:"Mitologie",mythS:"Panteoane și arbori genealogici ai zeilor, cu portrete",rel:"Religii",relS:"Marile religii, miturile și zeii lor",noRel:"Aici nu avem o religie dominantă marcată",allL:"Toate",relH:"Religii mondiale",mythH:"Religii străvechi și zeii lor",rul:"Conducători",rulS:"Cine a condus fiecare stat, cu ani",back:"Înapoi",srch:"Caută un stat…",gods:n=>n+" zei",others:"Alți zei din această mitologie",rulN:n=>n+" conducători",note:"Atinge un portret ca să deschizi Wikipedia.",none:"Datele nu sunt încă disponibile. Revino după următoarea actualizare.",par:"Părinți",father:"tată",mother:"mamă",spouse:"Soț / soție",kids:"Copii",all:"Toți zeii",nobody:"—",relMap:"Harta religiilor",relMapS:"Vezi pe hartă cum s-au răspândit religiile; apasă ▶",unk:"Necunoscut",titles:"Titluri",states:"State",relHint:"Apasă ▶ ca să vezi răspândirea religiilor",onMap:"Pe hartă",founded:"apare în",dyn:"Fără dinastie cunoscută",tapMap:"Atinge un conducător ca să vezi pe hartă statul în timpul domniei lui"},prevSnap:"Harta anterioară",nextSnap:"Harta următoare",prevEv:"Evenimentul anterior",nextEv:"Evenimentul următor",cent:c=>c<0?`Secolul ${roman(-c)} î.Hr.`:`Secolul ${roman(c)}`},
en:{bc:"BC",mon:["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],monF:["January","February","March","April","May","June","July","August","September","October","November","December"],
 cat:{war:"Wars",pol:"Politics",sci:"Science",cult:"Culture",expl:"Exploration",rel:"Religion",nat:"Disasters"},rulP:"Rulers",grp:{rel:"RELIGIONS & MYTHOLOGIES",rul:"RULERS",war:"WARS",pol:"STATES & EMPIRES",idea:"ERAS",ppl:"PEOPLE",ev:"EVENTS"},
 eras:["Early antiquity","Antiquity","Middle Ages","Early modern period","Modern era","Contemporary era"],
 borders:"Borders ≈",ents:"entities",loading:"Loading borders",onMap:"On map",save:"Save",saved:"Saved",wiki:"Wikipedia",ctx:"Context",alive:"Contemporaries",near:"Around the same time",
 person:"Person",years:"years",goStart:"Go to start",during:"What happened then",none:"Nothing in the loaded data for this range.",fromWiki:"From Wikipedia",fromWikiEn:"From Wikipedia",offline:"Offline: showing the Wikidata summary.",
 entity:"Political entity",partOf:"Part of",stateNote:"Approximate territory (Cliopatria · Seshat). Move the timeline to watch borders change.",noState:"No documented state here this year (tribes, nomadic peoples or missing data).",search:"Search events, people, states…",savedT:"Saved",recent:"Recently viewed",noSaved:"Nothing saved yet. Open an event and tap “Save”.",noRes:"No results.",onMapNow:"on the map",
 settings:"Settings",look:"APPEARANCE",theme:"Theme",themes:["Light","Dark","Parchment","Auto"],lang:"Language",mapS:"MAP",cities:"Cities",citiesS:"With period names where known",rivers:"Rivers and lakes",cards:"Event callouts",cardsS:"Card with image and date, linked to the place",
 off:"OFFLINE DATA",auto:"Auto-download on Wi-Fi",autoS:"The pack for the area you explore downloads itself",incl:"Included in the app",inclS:"major events, people, states and cities worldwide",dlAll:"Download all",get:"Download",inst:"Installed",del:"Delete",used:"Storage used",cache:"Wikipedia and image cache",clear:"Clear",onlyApp:"Packs download in the Android app.",noPacks:"The pack list appears after the first data build.",ev:"events",
 about:"ABOUT",ver:"Version",data:"Data",src:"Sources: political maps Cliopatria – Seshat Global History Databank (CC BY 4.0); events, people and cities from Wikidata (CC0); texts from Wikipedia (CC BY-SA); coasts, rivers and relief from Natural Earth (public domain); machine translation by Google ML Kit. Borders are approximate.",made:"Made by",dataNew:"New events downloaded. They appear next time you open the app.",guide:"Show the guide again",
 goTo:"Go to date",go:"Go",today:"Today",quick:[["Pyramids",-2560],["Classical Greece",-450],["Augustus",14],["Charlemagne",800],["Crusades",1150],["Renaissance",1500],["1600",1600],["Revolutions",1789],["1918",1918],["World War II",1942],["1989",1989]],
 added:n=>`Added ${n} events for this area`,dlStart:r=>`Downloading ${r} on Wi-Fi…`,
 motto:"“History is written by the victors.”",intro:[["Welcome to World History","An atlas of world history: borders, cities and events change as you scroll through time."],["Three modes","Atlas – the political maps of every era. Events – what happened and where. Chronology – history read like a book, with the map beside it."],["Drag the timeline","The bottom bar is the dial of time. Drag left–right, pinch to zoom (down to days). ⏮ ⏭ jump to the previous or next event."],["Tap anything","Tap an event, a state or a timeline bar for details from Wikipedia. Tap the big year at the top to jump to a date."]],next:"Next",start:"Start",
 clusterTip:n=>`${n} events – zoom in`,offT:"Use offline",offS:"Download maps and data (about 60 MB) so the app works without internet",offOk:"Downloaded – works offline",offGet:"Download",offAgain:"Update",offFail:"Download did not finish – try again",demo:"Demo data",trS:"TRANSLATION",trOn:"Automatic translation",trOnS:"On the phone (Google ML Kit)",trReady:"Model installed",trBusy:"Downloading model…",trMissing:"Model downloads on Wi-Fi",trGet:"Download now",trErr:"Download failed:",translating:"Translating…",translated:"Machine-translated",trWait:"Translation is being prepared. Original text:",whoT:"WHO RULED THIS PLACE",rulT:"RULERS",whoBtn:"Show this place's history",whoLoad:"Searching all maps…",whoNone:"Nobody (unorganised territory)",modern:"Today's borders",todayT:d=>`TODAY, ${d}, IN HISTORY`,winner:"Winner",hint:{explore:"Explore: mythology, religions and rulers.",atlas:"Atlas: tap a country to see what it was and who else ruled the place. ⏮ ⏭ jump between maps.",events:"Events: tap a dot or a callout. ⏮ ⏭ jump to the previous/next event.",feed:"Chronology: scroll the list – the year and the map follow you."},tabs:["Map","Chronology","Religions","Alphabets"],scrTabT:"“Alphabets” tab",scrTabS:"Old and unusual alphabets by region, with sample letters",scrMap:"Map of alphabets",layT:"What the map shows",lay:{state:"States",rel:"Religions",scr:"Alphabets",myth:"Mythologies"},layEv:"Events",layEvS:"Event bubbles and cards",layRul:"Rulers",layRulS:"A card with the ruler, at the capital",layMod:"Today’s borders",layModS:"Dotted line over the historical map",layList:"Lists of rulers",layListS:"Pharaohs, emperors, kings, popes…",mythHint:"Tap a mythology to see the family tree of its gods",spouseT:"spouse",ev:"Events",xp:{t:"Explore",myth:"Mythology",mythS:"Pantheons and family trees of the gods, with portraits",rel:"Religions",relS:"The great religions, myths and their gods",noRel:"No dominant religion marked here",allL:"All",relH:"World religions",mythH:"Ancient religions and their gods",rul:"Rulers",rulS:"Who ruled each state, with years",back:"Back",srch:"Search a state…",gods:n=>n+" gods",others:"Other gods in this mythology",rulN:n=>n+" rulers",note:"Tap a portrait to open Wikipedia.",none:"Data is not available yet. Check back after the next update.",par:"Parents",father:"father",mother:"mother",spouse:"Spouse",kids:"Children",all:"All gods",nobody:"—",relMap:"Map of religions",relMapS:"See on the map how religions spread; press ▶",unk:"Unknown",titles:"Titles",states:"States",relHint:"Press ▶ to watch religions spread",onMap:"On the map",findGod:"Find a god…",rulMap:"Rulers on the map",rulMapS:"A card with the ruler, at the capital",founded:"appears in",dyn:"Unknown dynasty",tapMap:"Tap a ruler to see the state on the map during the reign"},prevSnap:"Previous map",nextSnap:"Next map",prevEv:"Previous event",nextEv:"Next event",cent:c=>{const n=Math.abs(c),sf=n%10===1&&n!==11?"st":n%10===2&&n!==12?"nd":n%10===3&&n!==13?"rd":"th";return `${n}${sf} century${c<0?" BC":""}`}}};
/* anul din antet rămâne pe un rând: micșorăm fontul dacă nu încape (și la font de sistem mărit) */
function fitYear(){const y=$(".yr"),b=$("#bWhen"),top=b.parentElement;if(!y||!top)return;y.style.fontSize="";
 const room=top.clientWidth-[...top.children].filter(e=>e!==b).reduce((s,e)=>s+e.offsetWidth,0)-16;let fs=parseFloat(getComputedStyle(y).fontSize);
 while(y.scrollWidth>room&&fs>18){fs-=2;y.style.fontSize=fs+"px"}}
addEventListener("resize",()=>fitYear());
/* datele se actualizează singure în fundal (serverul local verifică release-ul „data”) */
async function dataCheck(n){try{const j=await (await fetch("/api/data/status",{cache:"no-store"})).json();
 if(j.state==="busy"&&(n||0)<12){setTimeout(()=>dataCheck((n||0)+1),20000);return}
 if(j.state==="updated"&&ls.get("dataGenSeen","")!==j.gen){ls.set("dataGenSeen",j.gen);toast(L.dataNew)}}catch(e){}}
/* zona butoanelor de pe hartă (zoom, straturi, glob), ca etichetele să nu intre sub ele */
function ctlBox(){try{const c=document.querySelector(".mctl").getBoundingClientRect(),m=svg.node().getBoundingClientRect();if(c.width)return [c.left-m.left-6,c.top-m.top-6,W,c.bottom-m.top+6]}catch(e){}return [W-58,0,W,220]}
function roman(n){const m=[[1000,"M"],[900,"CM"],[500,"D"],[400,"CD"],[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]];let r="";for(const [v,c] of m)while(n>=v){r+=c;n-=v}return r}
let L=T.ro;
const CATC={war:"#C24A44",pol:"#3C78C3",sci:"#23968A",cult:"#9558C2",expl:"#D97E26",rel:"#AE8726",nat:"#687890"};
let CHG=[];/* anii în care se schimbă harta politică (Cliopatria) */
const MINT=-3000,MAXT=2027-1e-7;
const PAL={light:["#E8D6B3","#C9DEBE","#D4CAE6","#F0C6B4","#E9D3E2","#E3DDAB","#D7C0D7","#C4DFD3","#E8CBA0","#D0D6BB","#DCCFA0","#E7C1C8"],
 dark:["#4C412F","#2F4735","#3E3652","#58372B","#2C4454","#504B2B","#4C3448","#2D4B43","#5C4527","#404534","#2F3B57","#57313C"],
 sepia:["#DCC59A","#C9A27A","#D9B4A0","#B8A07A","#E6D3A0","#C4AE8C","#D3A78A","#BFAE90","#E0BE86","#CDB79E","#B49A84","#D9C1A8"]};

/* ---------- stare ---------- */
const S={t:ls.get("t",1656.5),ppy:ls.get("ppy",3),mode:ls.get("mode","2d"),themeSel:ls.get("theme","sepia"),theme:"light",lang:ls.get("lang","ro"),
 filt:new Set(ls.get("v",0)<2?Object.keys(CATC):ls.get("filt",Object.keys(CATC))),sel:null,selState:null,saved:new Set(ls.get("saved",[])),recent:ls.get("recent",[]),
 playing:false,speed:1,peoples:ls.get("peoples",false),cities:ls.get("cities",true),rivers:ls.get("rivers",true),cards:ls.get("cards",true),view:ls.get("view","atlas"),scrTab:!!ls.get("scrTab",true),layer:(()=>{const l=ls.get("layer","state");return l==="rel"||(l==="scr"&&ls.get("scrTab",true))?l:"state"})(),rulOn:[1,true].includes(ls.get("rulOn",false)),evOn:ls.get("evOn",ls.get("view","atlas")==="events"?1:0)==1,auto:ls.get("auto",true),tr:ls.get("tr",true),modern:ls.get("modern",false),native:false,ver:""};
if(S.rulOn&&S.evOn)S.evOn=false;
L=T[S.lang]||T.ro;document.documentElement.lang=S.lang;ls.set("v",2);

/* ---------- date ---------- */
let EV=[],SP=[],PP=[],CT=[],BYID=new Map(),QSEEN=new Set(),GEN="";
const nm=o=>S.lang==="ro"?(o.ro||o.en):(o.en||o.ro);
// Gregorian calendar, astronomical numbering for leap years before 1 CE.
function monthDays(y,m){
 const a=y<0?y+1:y;
 return m===2?28+Number(a%4===0&&(a%100!==0||a%400===0)):[4,6,9,11].includes(m)?30:31;
}
const fracT=(y,m,d)=>y+(m?(m-1+(d?(Math.min(d,monthDays(y,m))-1)/monthDays(y,m):.5))/12:.5);
const roFix=(ro,en)=>(!ro||ro===en)&&window.roTitle?window.roTitle(en||ro):ro;
const roIsEn=(ro,en)=>(!ro||ro===en)&&(!window.roTitle||window.roTitle(en||ro)===(en||ro));
/* corecturi verificate, aplicate peste datele importate (data/fix.json); fără fișier rămân datele brute */
const FIX={},FIXP=fetch("data/fix.json").then(r=>r.ok?r.json():{}).then(d=>Object.assign(FIX,d)).catch(()=>FIX);
const fixed=(kind,a,put)=>{const f=FIX[kind]?.[a[0]];if(!f)return a;a=a.slice();put(a,f);return a};
function mergeTerms(rows){const out=[];for(const r of rows){const o=out.find(x=>x[2]===r[2]&&(x[1]==null||r[0]<x[1])&&(r[1]==null||x[0]<r[1]));if(!o)out.push(r.slice());else{o[0]=Math.min(o[0],r[0]);o[1]=o[1]==null||r[1]==null?null:Math.max(o[1],r[1])}}return out}
// toate domniile aceleiași persoane în același stat, ex. Mihai I: 1927 – 1930, 1940 – 1947
function termText(pq,x){const t=RULD[pq].filter(r=>r[2]===x[2]).map(r=>fmtY(r[0])+(r[1]!=null&&r[1]!==r[0]?" – "+fmtY(r[1]):""));return t.slice(0,2).map(v=>v.replace(/ /g,"\u00a0")).join(", ")+(t.length>2?" …":"")}
function fixTerms(rows,f){
 if(f){
  if(f.clip)rows=rows.filter(r=>(r[1]??r[0])>=f.clip[0]&&r[0]<=f.clip[1]);
  if(f.keep)rows=rows.filter(r=>f.keep.includes(r[2]));
  if(f.drop)rows=rows.filter(r=>!f.drop.includes(r[2]));
  rows=rows.map(r=>r.slice());
  for(const [q,at,a,b] of f.set||[]){const r=rows.find(x=>x[2]===q&&x[0]===at);if(r){r[0]=a;r[1]=b}}
  for(const r of f.add||[])if(!rows.some(x=>x[2]===r[2]&&x[0]===r[0]))rows.push(r.slice());
  rows.sort((a,b)=>a[0]-b[0]||(a[1]??1e4)-(b[1]??1e4));
 }
 return mergeTerms(rows)}
function mkEv(a,src){a=fixed("ev",a,(x,f)=>{[x[1],x[2],x[3],x[15]]=f});return{roIsEn:roIsEn(a[7],a[8]),win:a[16]||null,id:"e"+a[0],q:a[0],y:a[1],m:a[2],d:a[3],t:fracT(a[1],a[2],a[3]),cat:a[4],lat:a[5],lon:a[6],ro:roFix(a[7],a[8]),en:a[8],dro:a[9],den:a[10],tro:a[11],ten:a[12],img:a[13],links:a[14],ey:a[15],k:"ev",src}}
function mkSp(a){a=fixed("sp",a,(x,f)=>{[x[1],x[2]]=f});return{roIsEn:roIsEn(a[5],a[6]),id:"s"+a[0],q:a[0],s:a[1],e:a[2],g:a[3],cat:a[4],ro:roFix(a[5],a[6]),en:a[6],desc:a[7],tro:a[8],ten:a[9],links:a[10],img:a[11],k:"sp"}}
function mkPp(a){let ca=!!a[12];a=fixed("pp",a,(x,f)=>{[x[1],x[2]]=f;ca=!!f[2]});return{ca,id:"p"+a[0],q:a[0],s:a[1],e:a[2]==null?(a[1]>1920?2026:a[1]+60):a[2],alive:a[2]==null&&a[1]>1920,ro:a[3],en:a[4],desc:a[5],tro:a[6],ten:a[7],img:a[8],links:a[9],lat:a[10],lon:a[11],g:"ppl",cat:"ppl",k:"pp"}}
function mkCt(a){a=fixed("ct",a,(x,f)=>{x[6]=f[0]});return{q:a[0],lat:a[1],lon:a[2],ro:a[3],en:a[4],links:a[5],inc:a[6],dis:a[7],names:a[8]||[]}}
function addEvents(list){let n=0;for(const e of list){if(QSEEN.has(e.id))continue;QSEEN.add(e.id);EV.push(e);BYID.set(e.id,e);n++}EV.sort((a,b)=>a.t-b.t);return n}
function lowerT(t){let lo=0,hi=EV.length;while(lo<hi){const m=(lo+hi)>>1;if(EV[m].t<t)lo=m+1;else hi=m}return lo}

/* ---------- formatare ---------- */
const yOf=t=>{let y=Math.floor(t);return y===0?1:y};
const fmtY=y=>{y=Math.round(y);return y<0?`${-y} ${L.bc}`:String(y)};
function partsOf(t){const y=yOf(t);const f=t-Math.floor(t);const mi=clamp(Math.floor(f*12+1e-9),0,11),days=monthDays(y,mi+1);const d=clamp(Math.floor((f*12-mi)*days+1e-8)+1,1,days);return{y,mi,d}}
function fmtWhen(o){if(o.k!=="ev")return `${o.ca?"≈ ":""}${fmtY(o.s)} – ${o.alive?"…":fmtY(o.e)}`;let s=fmtY(o.y);if(o.m)s=(o.d?o.d+" ":"")+L.monF[o.m-1]+" "+s;return s}
function fmtShort(o){if(o.k!=="ev")return `${o.ca?"≈ ":""}${fmtY(o.s)}–${o.alive?"":fmtY(o.e)}`;if(o.m&&o.d)return `${o.d} ${L.mon[o.m-1]} ${fmtY(o.y)}`;if(o.m)return `${L.mon[o.m-1]} ${fmtY(o.y)}`;return fmtY(o.y)}
const eraOf=y=>L.eras[y<-800?0:y<476?1:y<1453?2:y<1789?3:y<1914?4:5];

/* ---------- nativ ---------- */
async function api(path,opt){const r=await fetch(path,Object.assign({cache:"no-store"},opt||{}));if(!r.ok)throw new Error(r.status);return r.json()}
function openExt(url){if(S.native)fetch("/api/open?u="+encodeURIComponent(url)).catch(()=>{});else window.open(url,"_blank","noopener")}
const commons=f=>`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f)}?width=${f.toLowerCase().endsWith(".svg")?160:200}`;
const imgURL=u=>S.native?"/img?u="+encodeURIComponent(u):u;
document.addEventListener("click",e=>{const a=e.target.closest("a[data-ext]");if(a){e.preventDefault();openExt(a.href)}});

/* ---------- temă și limbă ---------- */
function resolveTheme(){return S.themeSel==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):S.themeSel}
const css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
function applyTheme(){S.theme=resolveTheme();document.documentElement.dataset.theme=S.theme;const bg=css("--panel");document.querySelector('meta[name=theme-color]').content=bg;
 if(S.native)fetch(`/api/ui?dark=${S.theme==="dark"?1:0}&bg=${encodeURIComponent(bg)}`).catch(()=>{});paint();drawTL()}
matchMedia("(prefers-color-scheme: dark)").addEventListener("change",()=>{if(S.themeSel==="auto")applyTheme()});

/* ---------- toast ---------- */
let toastT=0;function toast(s){const el=$("#toast");el.textContent=s;el.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>el.classList.remove("on"),Math.max(2600,s.length*55))}

/* ---------- filtre ---------- */
function drawChips(){$("#chips").innerHTML=Object.keys(CATC).map(k=>`<button class="chip" data-c="${k}" aria-pressed="${S.filt.has(k)}"><i style="background:${CATC[k]}"></i>${L.cat[k]}</button>`).join("")}
$("#chips").onclick=e=>{const b=e.target.closest(".chip");if(!b)return;const c=b.dataset.c;S.filt.has(c)?S.filt.delete(c):S.filt.add(c);if(!S.filt.size)S.filt=new Set(Object.keys(CATC));ls.set("filt",[...S.filt]);drawChips();if(S.view==="feed")renderFeed();schedule()};

/* =====================================================================
   HARTA
   ===================================================================== */
const stage=$("#stage"),svg=d3.select("#map");
const g=svg.append("g"),gSea=g.append("path"),gGrat=g.append("path"),gLand=g.append("path").attr("class","land"),gPolar=g.append("path").attr("clip-path","url(#polarClip)"),gRB=g.append("g"),gSt=g.append("g"),gLk=g.append("g"),gRv=g.append("g"),gCoast=g.append("path").attr("class","coast"),gModern=g.append("path").attr("class","modern");
const ARAL={type:"Polygon",coordinates:[[[58.2,44.9],[58.3,45.6],[59,46.3],[60,46.8],[61,46.5],[61.8,46],[62,45.2],[61.4,44.4],[60.5,43.9],[59.6,43.6],[58.9,43.9],[58.4,44.3],[58.2,44.9]]]};
const gAral=g.append("path").attr("class","aral").attr("stroke-width",1).style("pointer-events","none");gSt.node().after(gAral.node());const gWat=g.append("path").attr("fill-rule","evenodd").style("pointer-events","none");gSt.node().after(gWat.node());const gRX=g.append("g");gWat.node().after(gRX.node());
function aralVis(){gAral.style("display",S.t<1990?null:"none")}
const polarCP=svg.append("defs").append("clipPath").attr("id","polarClip").append("path");const landCP=svg.select("defs").append("clipPath").attr("id","landClip").append("path");
const POLAR=(()=>{const band=(a,b)=>{const r=[];for(let x=-180;x<=180;x+=5)r.push([x,a]);for(let x=180;x>=-180;x-=5)r.push([x,b]);r.push([-180,a]);let p={type:"Polygon",coordinates:[r]};if(d3.geoArea(p)>2*Math.PI)p={type:"Polygon",coordinates:[r.slice().reverse()]};return p};
 return {type:"MultiPolygon",coordinates:[band(83,89.9).coordinates,band(-89.9,-58).coordinates]}})();
const hp=svg.append("defs").append("pattern").attr("id","hatch").attr("patternUnits","userSpaceOnUse").attr("width",9).attr("height",9).attr("patternTransform","rotate(45)");
const hpBg=hp.append("rect").attr("width",9).attr("height",9),hpLn=hp.append("line").attr("x1",0).attr("y1",0).attr("x2",0).attr("y2",9).attr("stroke-width",.8).attr("stroke-opacity",.28);
gLand.on("click",e=>{e.stopPropagation();if(S.selState){S.selState=null;gSt.selectAll("path").classed("on",false)}if(RT||S.layer!=="state")return;
 const pt=d3.pointer(e,svg.node()),ll=S.mode==="2d"?p2.invert(zt.invert(pt)):pg.invert(pt);
 if(!ll||!ll.every(Number.isFinite))return;
 closeSheet();WHO_LL=ll;
 showSheet(esc(fmtY(yKey())),localText("Istoria locului","Place history"),historyTools());
 beginHistory(ll);
});
const ui=svg.append("g"),gSeaL=ui.append("g"),gStL=ui.append("g"),gCt=ui.append("g"),gLdr=ui.append("g"),gDot=ui.append("g");
const p2=d3.geoNaturalEarth1(),pg=d3.geoOrthographic().clipAngle(90).precision(.4);
let PC=new WeakMap();const path=d3.geoPath(),PS=d=>{if(S.mode!=="2d")return path(d);let v=PC.get(d);if(v===undefined){v=path(d);PC.set(d,v)}return v},grat=d3.geoGraticule10();
let W=0,H=0,baseG=1,zt=d3.zoomIdentity,prevT=d3.zoomIdentity,rot=ls.get("rot",[-20,-38]);
let landLo=null;function loLand(f){const dec=r=>{if(r.length<24)return r;const o=[];for(let i=0;i<r.length;i+=4)o.push(r[i]);o.push(r[r.length-1]);return o};const gs=f.features?f.features.map(x=>x.geometry):[f.geometry||f];const ps=[];for(const gm of gs){if(!gm)continue;if(gm.type==='Polygon')ps.push(gm.coordinates);else if(gm.type==='MultiPolygon')ps.push(...gm.coordinates)}return{type:'MultiPolygon',coordinates:ps.map(p=>p.map(dec))}}
let modernMesh=null,feats=[],land=null,phys=null,rivers=null,lakes=null,snapY=null,mapCache={},labC=[];
const proj=()=>S.mode==="2d"?p2:pg;
const zoom=d3.zoom().scaleExtent([1,60]).on("zoom",onZoom).on("start",()=>{CG.d=true}).on("end",()=>{CG.d=false;commitZ();ls.set("zt",[zt.x/W,zt.y/H,zt.k]);if(S.relMap)relLegend()});
svg.call(zoom).on("dblclick.zoom",null);
function size(){PC=new WeakMap();LB=new WeakMap();const oW=W,oH=H,c0=oW&&oH&&S.mode==="2d"?centerLL():null;W=stage.clientWidth;H=stage.clientHeight;if(!W||!H)return;svg.attr("viewBox",`0 0 ${W} ${H}`);
 p2.fitWidth(W-12,{type:"Sphere"});p2.translate([W/2,H/2]);baseG=Math.min(W,H-40)/2.1;pg.translate([W/2,H/2+18]).scale(baseG*zt.k).rotate(rot);
 if(c0&&(oW!==W||oH!==H)){const p=p2(c0);zt=d3.zoomIdentity.translate(W/2-p[0]*zt.k,H/2-p[1]*zt.k).scale(zt.k);prevT=zt;svg.property("__zoom",zt);g.attr("transform",zt)}
 if(S.mode==="2d"){const b=d3.geoPath(p2).bounds({type:"Sphere"});zoom.translateExtent([[b[0][0]-40,b[0][1]-60],[b[1][0]+40,b[1][1]+60]])}else zoom.translateExtent([[-Infinity,-Infinity],[Infinity,Infinity]]);
 render()}
let CG={on:false,t:null,tm:0,d:false};
function commitZ(){if(!CG.on)return;clearTimeout(CG.tm);const el=svg.node();el.style.transform="";el.style.willChange="";CG.on=false;g.attr("transform",zt);hp.attr("patternTransform",`scale(${1/zt.k}) rotate(45)`);schedule()}
function onZoom(e){const t=e.transform;
 if(S.mode==="2d"){zt=t;g.attr("transform",t);hp.attr("patternTransform",`scale(${1/t.k}) rotate(45)`)}
 else{const k=t.k,sens=75/(baseG*k);if(Math.abs(k-prevT.k)<1e-6)rot=[rot[0]+(t.x-prevT.x)*sens,clamp(rot[1]-(t.y-prevT.y)*sens,-85,85)];zt=t;pg.scale(baseG*k).rotate(rot);
  /* glob: în timpul gestului se redesenează la fiecare cadru doar marea, uscatul și coasta (ieftin); statele, etichetele și râurile revin după gest */
  if(!GR.fast){GR.fast=1;for(const x of [gSt,gRB,gRX,gWat,gLk,gRv,gAral,gModern,gGrat,ui])x.style("display","none")}
  g.attr("transform",null);path.projection(pg);updGC();gSea.attr("d",path({type:"Sphere"}));if(land){const ld=path(landLo||land);gLand.attr("d",ld);gPolar.attr("d",ld);polarCP.attr("d",path(POLAR));gCoast.attr("d",ld)}
  clearTimeout(GR.tm);GR.tm=setTimeout(render,110);prevT=t;return}
 prevT=t;schedule()}
let GR={r:null,k:1,tm:0,fast:0};
/* glob: în timpul gestului imaginea alunecă DOAR în interiorul discului: marea e fixă dedesubt, iar o mască (în culoarea fundalului) acoperă tot ce iese din cerc */
const gB=g.append("circle").style("display","none").style("pointer-events","none"),gM=svg.append("path").style("display","none").style("pointer-events","none");g.node().before(gB.node());g.node().after(gM.node());
function bgCol(){for(let e=stage;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;if(c&&c!=="transparent"&&!/rgba\(.*,\s*0\)$/.test(c))return c}return "#fff"}
function updGC(){if(S.mode==="2d"){gM.style("display","none");gB.style("display","none");return}const r=pg.scale(),cx=W/2,cy=H/2+18;gB.attr("cx",cx).attr("cy",cy).attr("r",r).attr("fill",css("--sea")).style("display",null);gM.attr("d",`M0,0H${W}V${H}H0ZM${cx-r},${cy}a${r},${r} 0 1,0 ${2*r},0a${r},${r} 0 1,0 ${-2*r},0Z`).attr("fill-rule","evenodd").attr("fill",bgCol()).style("display",null)}
function render(){clearTimeout(GR.tm);GR.r=null;if(GR.fast){GR.fast=0;for(const x of [gSt,gRB,gRX,gWat,gLk,gRv,gGrat,ui])x.style("display",null);aralVis()}updGC();if(S.mode!=="2d")g.attr("transform",null);path.projection(proj()).digits(S.mode==="2d"?3:1);
 gSea.attr("d",path({type:"Sphere"})).attr("fill",css("--sea"));
 gGrat.attr("d",path(grat)).attr("fill","none").attr("stroke",css("--line")).attr("stroke-width",.6).attr("vector-effect","non-scaling-stroke").attr("opacity",S.mode==="2d"?.5:.8);
 if(land){const ld=path(land);gLand.attr("d",ld).attr("fill","url(#hatch)");gPolar.attr("d",ld).attr("fill",css("--land"));polarCP.attr("d",path(POLAR));landCP.attr("d",ld);gCoast.attr("d",ld);gWat.attr("d",path({type:"Sphere"})+ld)}
 if(modernMesh&&S.modern)gModern.attr("d",path(modernMesh));gModern.style("display",S.modern&&!(S.view==="atlas"&&yKey()>=2024)?null:"none");
 gAral.attr("d",path(ARAL));gSt.selectAll("path").attr("d",PS);if(RBF){gRB.style("display","none");gRX.style("display","none");clearTimeout(RBT);RBT=setTimeout(()=>{rbPaint();gRB.style("display",null);gRX.style("display",null)},140)}gLk.selectAll("path").attr("d",path);gRv.selectAll("path").attr("d",path);schedule()}
function setMode(m){PC=new WeakMap();LB=new WeakMap();S.mode=m;ls.set("mode",m);if(S.sel&&S.sel.lon!=null)rot=[-S.sel.lon,-S.sel.lat];
 zoom.scaleExtent(m==="2d"?[1,60]:[.75,14]);prevT=d3.zoomIdentity;zt=d3.zoomIdentity;g.attr("transform",null);hp.attr("patternTransform","rotate(45)");svg.call(zoom.transform,d3.zoomIdentity);
 stage.classList.toggle("globe",m==="3d");size()}
$("#bGlobe").onclick=()=>setMode(S.mode==="2d"?"3d":"2d");
async function toggleModern(force){S.modern=force!=null?force:!S.modern;ls.set("modern",S.modern);$("#bModern").setAttribute("aria-pressed",S.modern);
 if(S.modern&&!modernMesh){const r=await fetch("maps/modern_borders.json");modernMesh=await r.json();try{const n=await (await fetch("maps/north_borders.json")).json();modernMesh={type:"GeometryCollection",geometries:[modernMesh,n.geometry]}}catch(e){}}
 render();if(S.modern)toast(L.modern)}
$("#bModern").onclick=()=>toggleModern();
$("#spd").hidden=true;$("#zIn").onclick=()=>svg.transition().duration(260).call(zoom.scaleBy,1.7,[W/2,H/2]);
$("#zOut").onclick=()=>svg.transition().duration(260).call(zoom.scaleBy,1/1.7,[W/2,H/2]);
function scr(ll){const p=proj()(ll);if(!p)return null;
 if(S.mode==="3d"){const c=pg.invert([W/2,H/2+18]);if(!c||d3.geoDistance(ll,c)>1.5)return null;return p}
 return zt.apply(p)}
function centerLL(){if(S.mode==="3d")return pg.invert([W/2,H/2+18]);return p2.invert(zt.invert([W/2,H/2]))}
function flyTo(lon,lat,k){if(lon==null)return;
 if(S.mode==="2d"){const p=p2([lon,lat]);const kk=k||Math.max(zt.k,3.2);const cy=RT?H*.5:window.innerWidth<900&&!$("#sheet").hidden?H*.3:H*.5;svg.transition().duration(750).call(zoom.transform,d3.zoomIdentity.translate(W/2-p[0]*kk,cy-p[1]*kk).scale(kk))}
 else{const it=d3.interpolate(rot.slice(),[-lon,-lat]);d3.transition().duration(850).tween("r",()=>t=>{rot=it(t);pg.rotate(rot);render()}).on("end",()=>ls.set("rot",rot))}}

/* ---------- granițe ---------- */
let CLIO=null,curSig="",lastDraw=0,drawTimer=0,PRO={};const loadedC=new Set();
fetch("data/polity_ro.json").then(r=>r.json()).then(j=>{PRO=j||{};if(feats.length&&S.lang==="ro"){buildLabels();schedule()}}).catch(()=>{});
const DACIA="Q173082";
const {dacAreas=[],dacKings=[]}=window.antiquity||{};
const dacNames=dacKings.length?{[DACIA]:["Dacia",-82,106,dacKings.length]}:{};
// Some historical Wikidata records identify the office instead of its holder.
// Keep named terms independent of regenerated imports, with the same person IDs as Q218.
const roHead=(start,end,id,ro,en=ro)=>[start,end,id,en,ro,en];
const roTerms={
 Q958291:[
  roHead(1859,1866,"Q294832","Alexandru Ioan Cuza"),
  roHead(1866,1881,"Q57146","Carol I al României","Carol I of Romania")
 ],
 Q203493:[
  roHead(1881,1914,"Q57146","Carol I al României","Carol I of Romania"),
  roHead(1914,1927,"Q57165","Ferdinand I al României","Ferdinand I of Romania"),
  roHead(1927,1930,"Q930013","Mihai I al României","Michael I of Romania"),
  roHead(1930,1940,"Q212897","Carol al II-lea al României","Carol II of Romania"),
  roHead(1940,1947,"Q930013","Mihai I al României","Michael I of Romania")
 ],
 Q842794:[
  roHead(1947,1952,"Q612177","Constantin Ion Parhon"),
  roHead(1952,1958,"Q317313","Petru Groza"),
  roHead(1958,1961,"Q362380","Ion Gheorghe Maurer"),
  roHead(1961,1965,"Q294072","Gheorghe Gheorghiu-Dej"),
  roHead(1965,1967,"Q309993","Chivu Stoica"),
  roHead(1967,1974,"Q80504","Nicolae Ceaușescu"),
  roHead(1974,1989,"Q80504","Nicolae Ceaușescu")
 ]
};
// The annual map changes in 1880 and 1948. The monarchy and the socialist
// republic both ended in late December, so keep their final year visible.
const inclusiveTerms=new Set([dacKings[0],roTerms.Q203493.at(-1),roTerms.Q842794.at(-1)]);
const termEnd=r=>r[1]-(inclusiveTerms.has(r)||r[0]===r[1]?0:1);
const roNames={
 Q958291:["United Principalities of Moldavia and Wallachia",1859,1881,roTerms.Q958291.length],
 Q203493:["Kingdom of Romania",1881,1947,roTerms.Q203493.length],
 Q842794:["Socialist Republic of Romania",1948,1989,roTerms.Q842794.length]
};
// The map stays political. Only labels take clicks, so borders remain selectable.
const ancient=window.antiquity?.entries||[];
const byAncient=new Map(ancient.map(a=>[a.id,a]));
const ancientTitles={
 people:["Populații și culturi","Peoples and cultures"],province:["Provincii romane","Roman provinces"],
 site:["Locuri antice","Ancient sites"],person:["Personalități","People"],
 event:["Evenimente","Events"],belief:["Credințe","Beliefs"],realm:["Regate","Kingdoms"]
};
const ancientAreas=g.insert("g",()=>gWat.node()).attr("clip-path","url(#landClip)").attr("pointer-events","none");
const ancientLabels=ui.append("g").attr("class","ant-labels");
for(const a of ancient){
 if(a.ring)a.shape={type:"Polygon",coordinates:[[...a.ring,a.ring[0]]]};
 a.terms=[a.ro,a.en,...a.aliases].map(norm);
}
const isCurrent=(a,y)=>a.start!=null?y>=a.start&&y<=a.end:y===a.year;
const ancientPeriod=a=>a.period?localText(a.period,a.periodEn):a.kind==="realm"?fmtY(a.start)+" – "+fmtY(a.end):"";
const shortMapLabels={
 calug:["Călugăreni","Călugăreni"],selim:["Șelimbăr","Șelimbăr"],miras:["Mirăslău","Mirăslău"],
 gurus:["Guruslău","Guruslău"],turda:["Turda","Turda"],speyer:["Transilvania","Transylvania"],
 horea:["Răscoala din 1784","Revolt of 1784"],bucovina:["Bucovina","Bukovina"],basarabia:["Basarabia","Bessarabia"],
 union1859:["Unirea din 1859","Union of 1859"],
 voiv:["Voievodatul Transilvaniei","Transylvania"],ioaniti:["Diploma ioaniților","Hospitaller charter"],
 stefan:["Ștefan cel Mare","Stephen the Great"],iancu:["Iancu de Hunedoara","John Hunyadi"],
 cosmin:["Codrii Cosminului","Cosmin Forest"],liov:["Privilegiul din 1408","Charter of 1408"],
 mircea:["Mircea cel Bătrân","Mircea the Elder"],suceava:["Cetatea Sucevei","Suceava Fortress"]
};
const ancientLabel=a=>shortMapLabels[a.id]?localText(...shortMapLabels[a.id]):a.kind==="site"||a.kind==="person"||a.kind==="event"||a.kind==="belief"?nm(a):nm(a).toLocaleUpperCase(S.lang);
const ancientRow=a=>`<button class="ri" data-ancient="${a.id}"><span>${esc(nm(a))}</span><em>${esc(ancientPeriod(a))}</em></button>`;
// Cross-links into existing records. An optional import may lack a target.
const atlasLinks={
 speyer:["e178510","s655621","e192303"],branc:["e211395"],cant:["e313349"],bucovina:["e123227"],
 basarabia:["e849286","e122442"],tudor:["e137847"],blaj:["e473716"],cuza:["s958291"],
 cenad:["s171150"],voiv:["s171150","e4301654","e690291"],cumans:["e153702","e705874","s79965"],
 halych:["s1108445","s577867","s49683"],ioaniti:["e4301654","s171150"],
 wall:["e1076246"],mircea:["e2237751","e212220"],targ:["p43715","e2022139"],
 dob:["s420759","s12560"],mold:["e954356","s79965"],liov:["s1649871"],
 iancu:["e32832","e698706","e244980"],stefan:["e1073358"],cosmin:["s1649871"],
 dac:["p1425"],tr1:["p1425"],tr2:["p1425"],rom:["p1425"],got:["s1366196"],
 hun:["p36724","e841211"],gep:["e841211"],avar:["s28411"],slav:["e805050","s193152"],
 bul:["s203817","e903378","e602880"],aspar:["e903378"],pliska:["e403416"],
 preslav:["e658731","e737655","e2292026"],pec:["s1108445","s2090473"],mag:["s171150"]
};
function relatedAncient(id){
 const list=byAncient.get(id)?.related||[];
 const linked=(atlasLinks[id]||[]).map(k=>BYID.get(k)).filter(Boolean);
 const rows=linked.map(relItem).join("")+list.map(k=>ancientRow(byAncient.get(k))).join("");
 return rows?`<div class="rel">${rows}</div>`:"";
}
function drawAncient(y,k,boxes){
 const focus=S.sel?.ancient;
 const enabled=S.layer==="state"&&!RT&&S.view==="atlas"&&y>=-700&&y<=1859;
 const active=enabled?ancient.filter(a=>isCurrent(a,y)&&(a===focus||
  (S.peoples&&k>=2&&(a.shape||(a.kind==="site"&&S.cities&&k>=7)||(a.kind==="event"&&k>=5))))):[];
 active.sort((a,b)=>Number(b===focus)-Number(a===focus)||Number(b.kind==="event")-Number(a.kind==="event"));
 const polygons=active.filter(a=>a.shape);
 ancientAreas.selectAll("path").data(polygons,a=>a.id).join("path")
  .attr("class",a=>a.kind==="province"?"ant-area province":"ant-area")
  .attr("fill-opacity",a=>a===focus?.22:.09)
  .attr("stroke-opacity",a=>a===focus?.9:.55).attr("d",a=>PS(a.shape));
 const labels=[];
 for(const a of active){
  if(k<3&&a!==focus)continue;
  const p=scr(a.ll);if(!p)continue;
  const [x,y0]=p,txt=ancientLabel(a),width=txt.length*(a.shape?8.7:7.3)+10;
  const offsets=a.shape?[0,-17,17]:[-15,15];
  for(const off of offsets){
   const b=[x-width/2,y0+off-11,x+width/2,y0+off+11];
   if(b[0]<2||b[1]<50||b[2]>W-2||b[3]>H-2||hit(b,boxes))continue;
   labels.push({a,x,y:y0,off,txt,width});boxes.push(b);break;
  }
 }
 const group=ancientLabels.selectAll("g").data(labels,d=>d.a.id).join(enter=>{
  const el=enter.append("g").attr("role","button").attr("tabindex",0)
   .on("click",(e,d)=>{e.stopPropagation();openAncient(d.a)})
   .on("keydown",(e,d)=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();openAncient(d.a)}});
  el.append("rect").attr("fill","transparent").attr("height",22);
  el.append("circle");el.append("text").attr("dy",".35em");return el;
 });
 group.attr("transform",d=>"translate("+d.x+","+d.y+")").attr("aria-label",d=>nm(d.a))
  .attr("class",d=>"ant "+d.a.kind).attr("data-ancient",d=>d.a.id);
 group.select("rect").attr("x",d=>-d.width/2).attr("y",d=>d.off-11).attr("width",d=>d.width);
 group.select("circle").attr("r",d=>d.a.shape?0:3.3);
 group.select("text").attr("y",d=>d.off).text(d=>d.txt);
}
async function openAncient(a){
 if(!a)return;
 if(S.playing)play();
 if(S.layer!=="state")await setLayer("state");
 closeSheet();setView("atlas",true);
 const year=isCurrent(a,yKey())?yKey():a.year;
 d3.select(document.documentElement).interrupt("time");
 setT(year+.5);S.sel={ancient:a};WHO_LL=a.ll;
 const head=[a.kind==="site"&&a.year>476?localText("Locuri medievale","Medieval sites"):localText(...ancientTitles[a.kind]),ancientPeriod(a)].filter(Boolean).join(" · ");
 const note=a.shape?localText("Arie aproximativă","Approximate area"):
  a.kind==="person"||a.kind==="belief"||a.kind==="event"?localText("Reper regional","Regional reference"):"";
 showSheet(esc(head),nm(a),`<p class="desc">${esc(localText(a.description,a.english))}</p>
  ${note?`<p class="note">${esc(note)}</p>`:""}
  ${a.kind==="site"?historyTools():""}${relatedAncient(a.id)}`);
 flyTo(...a.ll,a.kind==="site"?32:W<600?16:10);schedule();
}
function ancientResults(q){
 if(q.length<2)return "";
 const ranked=ancient.map(a=>({a,score:Math.max(...a.terms.map(t=>t===q?3:t.startsWith(q)?2:t.includes(" "+q)?1:0))}))
  .filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,8);
 if(!ranked.length)return "";
 const title=ranked.every(x=>x.a.year<=476)?localText("Antichitate","Antiquity"):
  ranked.every(x=>x.a.year>476&&x.a.year<=1500)?localText("Evul Mediu","Middle Ages"):
  ranked.every(x=>x.a.year>1500&&eraOf(x.a.year)===eraOf(ranked[0].a.year))?eraOf(ranked[0].a.year):"Atlas";
 return `<div class="grp">${title}</div>`+
  ranked.map(({a})=>ancientRow(a)).join("");
}
const dacNote=from=>from===-43
 ?localText("După moartea lui Burebista, regatul s-a fragmentat. Conturul aproximativ indică nucleul din Munții Orăștiei.","After Burebista’s death the kingdom fragmented. The outline approximates the core in the Orăștie Mountains.")
 :localText("Cetățile din Munții Orăștiei formau nucleul regatului dac. Conturul reprezintă aproximativ zona centrală a regatului.","The fortresses of the Orăștie Mountains formed the heart of the Dacian kingdom. The outline shows its approximate core.");
function showDacia(king){
 if(S.playing)play();
 closeSheet();
 const year=king?king[0]:(yKey()>=-82&&yKey()<106?yKey():-50);
 const f=dacAreas.find(d=>d.properties.from<=year&&year<=d.properties.to);
 if(!f)return;
 setView("atlas",true);setT(year+.5);
 const center=d3.geoCentroid(f);
 if(king){
  if(!S.rulOn)$("#bRul").click();
  openRulCard(king,f,center);fitFeature(f);
 }else openState(f,center);
}
function clioIdx(){return CLIO||(CLIO=fetch("maps/clio/index.json").then(r=>r.json()).then(j=>{j.set=new Set(j.chunks);CHG=[...new Set([...j.changes,46,1601,1881,...dacAreas.flatMap(f=>[f.properties.from,f.properties.to+1])])].sort((a,b)=>a-b);return j}))}
const chunkOf=y=>Math.floor(y/100),yKey=()=>Math.floor(S.t);
// Some Cliopatria geometries span an official name change. Keep geometry,
// Wikidata identity and the underlying lookup key shared across intervals.
// US Office of the Historian, FRUS 1921 vol. II, note on Yugoslavia;
// Yugoslav Constitution of 1963 and Romanian Constitution of 21 August 1965.
const earlierNames=new Map([
 ["Kingdom of Yugoslavia",[1929,"Regatul Sârbilor, Croaților și Slovenilor","Kingdom of the Serbs, Croats and Slovenes"]],
 ["Socialist Federal Republic of Yugoslavia",[1963,"Republica Populară Federativă Iugoslavia","Federal People's Republic of Yugoslavia"]],
 ["Socialist Republic of Romania",[1965,"Republica Populară Română","Romanian People's Republic"]]
]);
function historicalNames(f){
 const p=f.properties,rule=earlierNames.get(p.NAME);
 // The map assigns the kingdom one year before its proclamation.
 if(p.qid==="Q203493"&&p.from===1880&&p.to>=1881){
  const name="Principality of Romania";
  return [{...f,properties:{...p,to:1880,ToYear:1880,qid:"Q958291",Wikidata:"Q958291",
   NAME:name,Name:name,wp:name,Wikipedia:name,earlier:{ro:"Principatul României",en:name}}},
   {...f,properties:{...p,from:1881,FromYear:1881}}];
 }
 // Cliopatria labels the entire union as Moldavia through 1601.
 // Show summer 1600 only. Approximate 1601 with the next separate outlines.
 if(p.qid==="Q10957559"&&p.from===1600&&p.to===1601){
  const name="Union of 1600";
  return [{...f,properties:{...p,to:1600,ToYear:1600,qid:"union1600",Wikidata:"",
   NAME:name,Name:name,wp:"Michael the Brave",Wikipedia:"Michael the Brave",earlier:{ro:"Unirea din 1600",en:name}}}];
 }
 if(p.from===1602&&["Q389004","Q10957559","Q655621"].includes(p.qid))
  return [{...f,properties:{...p,from:1601,FromYear:1601}}];
 // Cliopatria assigns the Dacia ID to later Gothia (207–382).
 if(p.NAME==="Gothia"&&p.qid===DACIA){p.qid="Gothia";p.wp="Goths";}
 // The source mesh keeps client Thrace until 50. Its annexation was in AD 46.
 if(p.qid==="Q104834466"&&p.NAME==="Thracian Kingdom"&&p.from<46&&p.to>=46){
  const before={...f,properties:{...p,to:45,ToYear:45}};
  const after={...f,properties:{...p,from:46,FromYear:46,Name:"Roman Empire",NAME:"Roman Empire",
   Wikidata:"Q2277",qid:"Q2277",Wikipedia:"Roman Empire",wp:"Roman Empire",MemberOf:""}};
  return [before,after];
 }
 if(!rule||p.from>=rule[0])return [f];
 const [year,ro,en]=rule;
 const before={...f,properties:{...p,to:Math.min(p.to,year-1),earlier:{ro,en}}};
 return p.to<year?[before]:[before,{...f,properties:{...p,from:year}}];
}
function loadMap(c){if(mapCache[c]){if(loadedC.delete(c))loadedC.add(c);return mapCache[c]}
 return mapCache[c]=fetch("maps/clio/c"+c+".json").then(r=>r.json()).then(t=>{return topojson.feature(t,Object.values(t.objects)[0]).features.filter(f=>f.geometry).map(f=>{const p=f.properties;p.NAME=p.Name;p.from=p.FromYear;p.to=p.ToYear>=2024?9999:p.ToYear;p.wp=p.Wikipedia||p.Name;p.qid=p.Wikidata;return f}).flatMap(historicalNames)}).then(fs=>{
  for(const f of dacAreas)if(chunkOf(f.properties.from)<=c&&c<=chunkOf(f.properties.to))fs.push(f);
  loadedC.add(c);
  while(loadedC.size>7){
   const old=[...loadedC].find(k=>k!==chunkOf(yKey()));
   loadedC.delete(old);delete mapCache[old];
  }
  return fs;
 }).catch(()=>{delete mapCache[c];return null})}
/* numele unei entități: eticheta RO din Wikidata (când articolul e chiar entitatea), altfel regulile proprii */
function pName(pr){if(pr.qid==="Q870517")return localText("Regatul Odris","Odrysian Kingdom");if(pr.earlier)return nm(pr.earlier);const n=pr.NAME;if(S.lang!=="ro")return n;const D=window.RO_STATES||{},w=PRO[pr.qid];if(D[n])return D[n];
 if(w&&w[0]&&!pr.Wikipedia)return w[0];const P=window.RO_POL||{};if(P[n])return P[n];const r=window.roState?window.roState(n):n;if(r!==n)return r;return w&&w[0]&&!/^\w+ \(|perioad|period/i.test(w[0])?w[0]:n}
let snapTimer=0;
function clearBorders(){
 clearTimeout(drawTimer);
 gSt.selectAll("g.lay").interrupt("fade").remove();
 feats=[];labC=[];curSig="";snapY=null;S.selState=null;
 schedule();
}
function unavailable(){
 clearBorders();OFF.ok=0;ls.set("offline",0);
 $("#snap").innerHTML=esc(fmtY(yKey()))+" · "+(S.lang==="ro"?"Granițe indisponibile":"Borders unavailable")+' <button id="retryMap">'+(S.lang==="ro"?"Reîncearcă":"Retry")+"</button>";
 $("#retryMap").onclick=()=>{doSnap();if(RT)rtLoad(RT.r.steps[RT.i])};
}
window.addEventListener("online",()=>$("#retryMap")?.click());
async function doSnap(){let ix;
 try{ix=await clioIdx()}catch{CLIO=null;unavailable();return}const y=yKey(),c=chunkOf(y);
 if(!ix.set.has(c)){apply([],y);return}
 if(!loadedC.has(c)){clearBorders();$("#snap").innerHTML=`<span class="spin"></span>${L.loading} · ${esc(fmtY(y))}`}
 const fs=await loadMap(c);if(chunkOf(yKey())!==c)return;if(!fs){unavailable();return}
 const y2=yKey();apply(fs.filter(f=>f.properties.from<=y2&&y2<=f.properties.to),y2);
 [c+1,c-1,c+2].forEach(k=>ix.set.has(k)&&loadMap(k))}
function apply(act,y){snapY=y;gModern.style("display",S.modern&&!(S.view==="atlas"&&y>=2024)?null:"none");const sig=act.map(f=>f.properties.qid+":"+f.properties.from).join(",");if(sig===curSig){snapLabel();return}
 const now=performance.now(),gap=S.playing?240:0;
 if(now-lastDraw<gap){clearTimeout(drawTimer);drawTimer=setTimeout(doSnap,gap-(now-lastDraw)+5);return}
 curSig=sig;feats=act;lastDraw=now;drawStates();snapLabel()}
function ensureSnap(){clearTimeout(snapTimer);if(S.playing){doSnap();return}snapTimer=setTimeout(doSnap,60)}
const curChange=()=>{const y=yKey();let c=null;for(const v of CHG){if(v>y)break;c=v}return c};
function snapLabel(){$("#snap").innerHTML=`${L.borders} <b>${esc(fmtY(snapY))}</b> · ${feats.length} ${L.ents}${GEN==="demo"?" · "+L.demo:""}`}
function drawStates(){const old=gSt.selectAll("g.lay"),dur=S.playing?260:600,first=old.empty();
 const lay=gSt.append("g").attr("class","lay").style("opacity",first?1:0);
 lay.selectAll("path").data(feats).enter().append("path").attr("class","st").classed("on",d=>!!S.selState&&d.properties.NAME===S.selState).on("click",(e,d)=>{e.stopPropagation();const pt=d3.pointer(e,svg.node());const ll=S.mode==="2d"?p2.invert(zt.invert(pt)):pg.invert(pt);openState(d,ll)}).attr("d",PS).classed("on",d=>!!d.properties.NAME&&S.selState===d.properties.NAME);
 assignColors(feats);
 paint();buildLabels();schedule();
 if(!first){lay.transition("fade").duration(dur).ease(d3.easeCubicOut).style("opacity",1);old.transition("fade").duration(dur).ease(d3.easeCubicIn).style("opacity",0).remove()}}
/* culori: vecinii primesc nuanțe diferite (colorare greedy pe vecinătate), iar o entitate își păstrează culoarea
   de la un an la altul cât timp nu se ciocnește cu un vecin */
const COL=new Map();let colFor=new WeakMap();
function assignColors(fs){const n=PAL.light.length,bb=fs.map(f=>{let b=bbC.get(f);if(!b){b=d3.geoBounds(f);bbC.set(f,b)}return b});
 const near=(a,b)=>{const e=.6;return !(a[1][0]+e<b[0][0]||b[1][0]+e<a[0][0]||a[1][1]+e<b[0][1]||b[1][1]+e<a[0][1])||a[0][0]>a[1][0]||b[0][0]>b[1][0]};
 const ord=fs.map((f,i)=>i).sort((i,j)=>(bb[j][1][0]-bb[j][0][0])*(bb[j][1][1]-bb[j][0][1])-(bb[i][1][0]-bb[i][0][0])*(bb[i][1][1]-bb[i][0][1]));
 const got=new Array(fs.length);colFor=new WeakMap();
 for(const i of ord){const nm=fs[i].properties.NAME,used=new Set();for(let j=0;j<fs.length;j++)if(j!==i&&got[j]!=null&&near(bb[i],bb[j]))used.add(got[j]);
  const pref=[COL.get(nm),hash(nm)%n];let c=pref.find(v=>v!=null&&!used.has(v));if(c==null){for(let k=0;k<n;k++){const v=(hash(nm)+k)%n;if(!used.has(v)){c=v;break}}}if(c==null)c=hash(nm)%n;
  got[i]=c;COL.set(nm,c);colFor.set(fs[i],c)}}
const colorIdx=d=>{const c=colFor.get(d);return c!=null?c:hash(d.properties.NAME)};
const RELC={sik:"#2A9D8F",cat:"#D8AE3E",ort:"#7A4FA0",pro:"#4C7FC0",chr:"#D99BC4",sun:"#3E9B5B",shi:"#3E9B5B",isl:"#3E9B5B",bud:"#E3873A",hin:"#D2553A",jud:"#3B5BA9",zor:"#B23A48",con:"#C77A9E",shi2:"#E57373",tao:"#7F8C99",jai:"#A3A04A",trd:"#8A735A"};
const RELN={ro:{sik:"Sikhism",cat:"Catolicism",ort:"Ortodoxie",pro:"Protestantism",chr:"Creștinism",sun:"Islam",shi:"Islam",isl:"Islam",bud:"Budism",hin:"Hinduism",jud:"Iudaism",zor:"Zoroastrism",con:"Confucianism",shi2:"Șintoism",tao:"Taoism",jai:"Jainism",trd:"Religii tradiționale"},en:{sik:"Sikhism",cat:"Catholicism",ort:"Orthodoxy",pro:"Protestantism",chr:"Christianity",sun:"Islam",shi:"Islam",isl:"Islam",bud:"Buddhism",hin:"Hinduism",jud:"Judaism",zor:"Zoroastrianism",con:"Confucianism",shi2:"Shinto",tao:"Taoism",jai:"Jainism",trd:"Traditional religions"}};
let RELP=null,relHi=null;
const MYREL={greek:/Athen|Sparta|Corinth|Macedon|Greek|Hellen|Seleucid|Ptolem|Epirus|Thessal|Achaea\b|Achaean|Aetol|Boeot|Syracus|Mycen|Minoa|Argos|Rhodes|Pergam|Bactria|Bospor|Pontus/i,roman:/Rom[ae]|Roman/i,egypt:/Egypt|Kush|Thebes|Memphis|Hyksos|Nubia|Napata|Mero/i,mesop:/Assyri|Babylon|Akkad|Sumer|\bUr\b|Uruk|Lagash|Elam|Mitanni|Hittit|Kassite|Isin|Larsa|\bMari\b|Eshnunna|Amorit|Chalde|Urartu|Ebla|Umma|Kish/i,norse:/Norse|Viking|Norw|Denmark|Danish|Swed|Svea|Geat|Iceland|Jutes|Frisian|Saxon|Alaman|Thuring|Lombard|Goth|Vandal|Burgund|Franks/i,celtic:/Gaul|Celt|Briton|Belgae|Helvet|Arvern|Aedui|Gallic|Boii|Galat|Ireland|Irish|Picts|Dál|Ulaid|Leinster|Munster|Connacht|Ulster|Brigant|Iceni|Dumnon|Gwynedd|Powys/i,slavic:/Rus\b|Rus'|Slav|Polan|Obotrit|Moravia|Kiev|Novgorod|Veleti|Sorb|Pomeran/i,aztec:/Aztec|Mexica|Tenochtitl|Texcoco|Tlacopan|Tepanec|Tlaxcal|Culhua|Azcapotzal/i};
const MYEND={greek:392,roman:392,egypt:392,mesop:100,norse:1000,celtic:500,slavic:988,aztec:1521};
const MYC={greek:"#5B86C9",roman:"#C9665B",egypt:"#D4A93A",mesop:"#9C7A4A",norse:"#5E8FA8",celtic:"#6E9C4A",slavic:"#8E74B8",aztec:"#3C9A7E",hindu:"#D2553A",japan:"#E57373"};
for(const k in MYC){RELC["m_"+k]=MYC[k]}RELC.x="#9A8F7A";

const RR=[
 [/^(Xu|Yan|Lu|Zhongshan|Wey|Song|Qi|Eastern Zhou|Western Zhou|Zhao|Wei|Qin|Chu|Han|Han Dynasty|Tang Dynasty|Ming Dynasty|Qing Dynasty|Song Dynasty|Northern Song|Southern Song|Sui Dynasty|Jin Dynasty|Xin Dynasty|Yuan Dynasty|Western Xia|Xia|Shang|Zhou|Wu|Shu)$/i,y=>y>=-500?"con":null],
 [/^(Liao Dynasty|Northern Yuan|Tibet|Tibetan Empire|Qocho Kingdom|Ganzhou Kingdom|Kingdom of Khotan|Turk Shahis|Kapisa|Mongolian People's Republic|Kingdom of Luang Phrabang|Kingdom of Champasak|Lan Xang|Lan Na Kingdom|Ayutthaya Kingdom|Rattanakosin Kingdom|Lavo Kingdom|Haripu[ñn]jaya|Kingdom of Mrauk U|Ava Kingdom|Anur[aā]dhapura|Kingdom of Kotte|British Ceylon|Goryeo|Unified Silla|Silla|Baekje|Goguryeo|Balhae|[ĐD]ại Việt|Lê Dynasty|Nguy[ễe]n Dynasty|Tây Sơn Dynasty|French Indochina|Kamarupa Kingdom|Khadga Dynasty|Pala Empire|Sunda Kingdom|Mataram Kingdom|Early Balinese Kingdoms|Balinese Kingdom)$/i,y=>y>=-250?"bud":null],
 [/^(Japan|Asuka Japan|Heian Japan|Kamakura Shogunate|Muromachi Japan|Ashikaga Shogunate|Warring States Japan|Tokugawa Shogunate|Nara Japan|Yamato|Empire of Japan|Kingdom of Japan|Sengoku Japan|Edo Japan)$/i,y=>y>=700?"shi2":null],
 [/^(Maurya Empire)$/i,y=>y>=-268?"bud":"jai"],
 [/^(Kalinga|Early Pandyas|Early Cholas|Chola Empire|Chalukya Dynasty|Karkota Dynasty|Gurjara-Pratihara Dynasty|Paramara Dynasty|Chauhan Dynasty|Chaulukya Dynasty|Chandra Dynasty|Utpala Dynasty|Kashmir|Funan|Ch[aá]mpa|Kingdom of Nepal|Kathmandu|Vijayanagara.*|Maratha.*)$/i,y=>"hin"],
 [/^(Khmer Empire)$/i,y=>y<1200?"hin":"bud"],
 [/^(Sikh Empire|Sikh Confederacy)$/i,y=>"sik"],
 [/(Sultanate|Caliphate|Emirate|Emirates|Beylik|Sharifian|Qajar|Pahlavi|Timurid|Seljuk|Oghuz|Ziyadid|Hamdanid|Tahirid|Hafsid|Zayyanid|Karamanli|Qasimids|Nawab|Funj|Darfur|Bornu|Mali Empire|Demak|Mughal|Ottoman|Bukhara|Barghawata|Sind-|Kingdom of Yemen|Kingdom of Egypt|Second Syrian|Nabhani|Carnatic|Kelantan|Negeri Sembilan|Dutch East Indies|Kedah|Aceh|Terengganu|Selangor|Perak|Kutai|Sukadana|Mempawah|Pontianak|Palembang|Bima|Bone|Surakarta|Kashmiri)/i,y=>y>=610?"isl":null],
 [/^(Dabuyid Dynasty)$/i,y=>y<760?"zor":"isl"],
 [/^(Volga Bulgaria)$/i,y=>y>=922?"isl":null],
 [/^(Golden Horde)$/i,y=>y>=1313?"isl":null],
 [/^(Khazaria)$/i,y=>y>=800&&y<=965?"jud":null],
 [/^(Kingdom of Axum|Ethiopian Empire|Zagwe Dynasty)$/i,y=>y>=330?"ort":null],
 [/^(Kingdom of Kongo)$/i,y=>y>=1491?"cat":null],
 [/^(Kingdom of Kartli|Kingdom of Kakheti|Kingdom of Kartli-Kakheti|Samtskhe-Saatabago|Principality of Guria|Principality of Abkhazia|Principality of Svaneti|Kingdom of Imereti|Kingdom of Lazica|Lazica|Colchis|Caucasian Albania|Ryazan|Novgorod.*|Muscovy)$/i,y=>y>=330?(y>=1054?"ort":"chr"):null],
 [/^(Kingdom of Armenia)$/i,y=>y>=301?"chr":"zor"],
 [/^(Shirvan|Kingdom of Vaspurakan)$/i,y=>y>=1000?"isl":y>=301?"chr":null],
 [/^(Denmark-Norway|Kingdom of Sweden|Kingdom of Great Britain|Electorate of Saxony|Kingdom of Hawa[iï]'?i|Danish India|Danish Gold Coast|Dutch Gold Coast|Greenland)$/i,y=>y>=1530?"pro":y>=1054?"cat":y>=33?"chr":null],
 [/^(Kingdom of Scotland)$/i,y=>y>=1560?"pro":y>=1054?"cat":"chr"],
 [/^(Éire|Second Republic of Austria|Republic of Haiti|French Fourth Republic|French Consulate|Cispadane Republic|Kingdom of Sardinia|Grand Duchy of Tuscany|Crown of Castile|Crown of Aragon|House of .*|Duchy of .*|County of .*|Comtat Venaissin|Principality of Orange|Principality of Capua|Principality of Salerno|Electorate of .*|Teutonic Order|Livonian Conference|Republic of Ragusa|Republic of Amalfi|Kingdom of Bosnia|Giudicato of .*|Kingdom of Arles|Magna Frisia|Bavarians|Carantania|Aquitaine|Kingdom of East Anglia|Kingdom of Gwent|Brythons|Strathclyde|D[aá]l Riata|Kingdom of Alba|Tondo|Namayan|Luzon)$/i,y=>y>=1054?"cat":y>=33?"chr":null],
 [/^(Republic of China)$/i,y=>y>=1912?"bud":null],
 [/^(People's Republic of China)$/i,y=>"con"],
 [/^(Togo|Republic of Trinidad and Tobago|Guyana|Republic of Suriname|Solomon Islands)$/i,y=>y>=1900?"chr":null],
 [/^(Barbados|Saint Kitts|Antigua and Barbuda|Saint Vincent|British Overseas Territories)$/i,y=>y>=1900?"pro":null],
 [/^(Equatorial Guinea|Grenada|S[aã]o Tom[eé] and Pr[ií]ncipe|Commonwealth of Dominica|Saint Lucia|Micronesia|French Fifth Republic|Palau|Sint Maarten|Cura[cç]ao|Aruba)$/i,y=>y>=1900?"cat":null],
 [/^(Republic of Guinea-Bissau|Turkish Republic of Northern Cyprus|Bosnia and Herzegovina|Republic of Sudan|Syrian Mujahideen|Syrian Arab Republic)$/i,y=>y>=1900?"isl":null],
 [/^(Third Hellenic Republic|Russian-occupied territories|State of Eritrea)$/i,y=>y>=1900?"ort":null],

 [/^(Scandinavian minor kingdoms|Jaemtland)$/i,y=>y>=500&&y<=1100?"m_norse":y>1100?"cat":null],
 [/^(People's Republic of Bulgaria|Socialist Republic of Romania)$/i,y=>"ort"],
 [/^(Hungarian People's Republic|German Democratic Republic)$/i,y=>"cat"],
 [/^(People's Socialist Republic of Albania)$/i,y=>"isl"]
];
function relRule(n,y){for(const [re,f] of RR)if(re.test(n)){const k=f(y);if(k)return k}return null}
const RELC_CACHE=new Map();
function relV(k,y){if(!k)return k;if(/^[sa]_/.test(k))return k;if(k.startsWith("m_")){const e=MYERA[k.slice(2)];return e&&y>=e[0]&&y<=e[1]?k:null}if(k==="cat"||k==="ort")return y>=1054?k:y>=33?"chr":null;if(k==="pro")return y>=1517?k:y>=1054?"cat":y>=33?"chr":null;const q=RELQ[k]||(openRelInit(),RELQ[k]);const st=q?RELY[q]:null;return st==null||y>=st?k:k==="con"?"trd":null}
/* corecții istorice pe nume de stat (au prioritate față de datele generale): religia dominantă a statului, nu o etichetă valabilă din 33 încolo */
const OVR=[
[/^(Roman Empire|Western Roman Empire|Eastern Roman Empire)$/,y=>y>=380?"chr":"m_roman"],
[/^Kingdom of England$/,y=>y>=1534?"pro":"cat"],
[/^(Kingdom of Great Britain|United Kingdom|British Empire|English Colonial Empire|Province of Carolina|Colony of the Bahamas|German Empire|Brandenburg-Prussia|Dutch East India Company|Batavian Republic)$/,y=>"pro"],
[/^(Holy Roman Empire|Holy Roman Empire Minor States)$/,y=>y>=800?"cat":null],
[/^Kingdom of Denmark$/,y=>y>=1536?"pro":"cat"],
[/^(Angevin Empire|Austria-Hungary|French Third Republic|Iberian Union|French Colonial Empire|Governorate General of Brazil|Brazil State|State of Maranh[aã]o|Viceroyalty of the Indies|Portuguese Cape Verde|Governorate of Chile|Captaincy General of Chile|Mexico)$/,y=>"cat"],
[/^Icelandic Commonwealth$/,y=>y>=1000?(y>=1550?"pro":"cat"):"m_norse"],
[/^(Aghlabid Dynasty|Rustamid Dynasty)$/,y=>"isl"],
[/^(Gupta Empire|Kamarupa Kingdom)$/,y=>"hin"],
[/^Western Jin$/,y=>"con"],
[/^Kushan Empire$/,y=>y>=78?"bud":"hin"],
[/^(Vandal Kingdom|Ostrogothic Kingdom|West Franks|East Franks|Kingdom of Lower Burgundy|Kingdom of Upper Burgundy|Makuria|Nobatia|Alodia)$/,y=>"chr"],
[/^(Fihrids|Samanid Empire|Germiyanids|Shaybanids|Eastern Moghulistan|Yarubid Dynasty|Sarbadars)$/,y=>"isl"],
[/^Old Kingdom of Norway$/,y=>y>=1030?"cat":"m_norse"],
[/^(Principality of (Chernigov|Halych|Halych-Volhynia|Vladimir-Suzdal|Rostov-Suzdal|Smolensk|Kiev|Polotsk)|Novgorod Republic)$/,y=>y>=988?"ort":null],
[/^(Yadava Dynasty|Kannauj-Varman Dynasty|British Raj)$/,y=>"hin"],
[/^Nguyễn lords$/,y=>"bud"],[/^Korean Empire$/,y=>"con"],
[/^Kamakura Shogunate$/,y=>"shi2"],
[/^(Cai|Cao|Chen|Chu|Jin|Lu|Qi|Qin|Song|Teng|Wey|Wu|Xu|Yan|Yue|Zheng|Zhu|Zhou Dynasty|Eastern Zhou)$/,y=>y>=-500?"con":"trd"],
[/^(Argentine Confederation|Republic of New Granada|Second Federal Republic of Mexico|Second Empire of Haiti|French Saint Croix|New Caledonia|Spanish Pos+essions on the Gulf of Guinea|Portuguese Angola)$/,y=>"cat"],[/^(Barbados|Tahiti Protectorate|Tahuatu Protectorate|Curaçao and Dependencies|Gambia Colony and Protectorate|Protectorate of Niue)$/,y=>"pro"],
[/^(Duchy of Aquitaine|County of Edessa|Norman England|Kingdom of Powys|Kingdom of Navarre|Kingdom of Bohemia|Principality of Achaea)$/,y=>"cat"],[/^Netherlands$/,y=>"pro"],[/^Southern Ming$/,y=>"con"],[/^Kingdom of Germany$/,y=>"chr"],[/^Kingdom of Sweden$/,y=>y>=1530?"pro":y>=1060?"cat":"m_norse"],
[/^(Nanyue|Minyue)$/,y=>"trd"],[/^(Namayan|Tondo)$/,y=>y>=1565?"cat":"trd"],[/^House of Khalifa$/,y=>"isl"],[/^(Early Balinese Kingdoms|Balinese Kingdom|Sunda Kingdom|Galuh Kingdom)$/,y=>"hin"],[/^Goguryeo$/,y=>y>=372?"bud":"trd"],[/^Baekje$/,y=>y>=384?"bud":"trd"],[/^Silla$/,y=>y>=528?"bud":"trd"],[/^Kaya confederacy$/,y=>"trd"],
[/^(Kingdom of Kent)$/,y=>y>=600?"chr":"m_norse"],[/^Kingdom of Essex$/,y=>y>=653?"chr":"m_norse"],[/^Kingdom of Sussex$/,y=>y>=681?"chr":"m_norse"],[/^Wihtgar$/,y=>y>=686?"chr":"m_norse"],[/^Hwicce$/,y=>y>=660?"chr":"m_norse"],[/^Kingdom of Lindsey$/,y=>y>=628?"chr":"m_norse"],[/^(Kingdom of Bernicia|Kingdom of Deira|Kingdom of Northumbria)$/,y=>y>=627?"chr":"m_norse"],[/^Kingdom of East Anglia$/,y=>y>=630?"chr":"m_norse"],[/^Kingdom of Mercia$/,y=>y>=655?"chr":"m_norse"],[/^Kingdom of Wessex$/,y=>y>=640?"chr":"m_norse"],[/^Anglo-Saxon England$/,y=>y>=600?"chr":"m_norse"],
[/^(Kingdom of Rheged|Kingdom of Seisyllwg|Kingdom of Brittany|Kingdom of Asturias|Kingdom of Dumnonia|Kingdom of Dunoting)$/,y=>"chr"],
[/^Kingdom of Thuringia$/,y=>y>=531?"chr":"m_norse"],[/^Kingdom of Alamannia$/,y=>y>=650?"chr":"m_norse"],[/^Magna Frisia$/,y=>y>=785?"chr":"m_norse"],[/^Carantania$/,y=>y>=745?"chr":"m_slavic"],
[/^(Kingdoms of the Lombards|Kingdom of the Lombards|Lombards)$/,y=>y>=580?"chr":"m_norse"],[/^(Burgundian Kingdom|Lower Burgundy|Upper Burgundy|Kingdom of Lower Burgundy|Kingdom of Upper Burgundy)$/,y=>y>=517?"chr":"m_norse"],[/^Ripuarian Franks$/,y=>y>=510?"chr":"m_norse"],[/^Salian Franks$/,y=>y>=496?"chr":"m_norse"],[/^(Vandals|Visigoths)$/,y=>"chr"],
[/^(Gothia|Goths)$/,y=>y>=350?"chr":"m_norse"],
[/^Danelaw$/,y=>y>=954?"cat":"m_norse"],[/^(Viking settlements|Kingdom of the Isles|Kingdom of Mann)$/,y=>y>=1000?"cat":"m_norse"],[/^(Norse Greenland|Eastern Settlement|Isle of Man|Earldom of Desmond|Kingdom of Powys (Fadog|Wenwynwyn))$/,y=>"cat"],
[/^Kievan Rus'$/,y=>y>=988?"ort":"m_slavic"],[/^(Principality of (Polotsky|Peremyshl|Volhynia|Terebovlia|Ryazan|Drutsk|Minsk|Vitebsk|Turov|Pinsk|Jersika|Koknese|Pereyaslavl)|Principality of Turov and Pinsk|Nizhny Novgorod|Sloboda Ukraine|Don Cossacks|Zaporozhian Cossacks)$/,y=>y>=988?"ort":null],
[/^Nitra$/,y=>y>=828?"chr":"m_slavic"],[/^Great Moravia$/,y=>y>=863?"chr":"m_slavic"],[/^Principality of Serbia$/,y=>y>=870?"ort":null],
[/^(Moravian Serbia|Albanian Principalities|Despotate of (Arta|Vidin)|Principality of Valona( and Kanina)?|Commune of the Zealots|Thessaly|Principality of Montenegro|Cretan State|United States of the Ionian Islands|Kingdom of Georgia)$/,y=>"ort"],
[/^(Banate of Bosnia|Kingdom of Syrmia|Duchies of Poland|Margraviate of Moravia|Free County of Burgundy|Dauphiné|Capetian House of Anjou|House of Anjou-Sicily|Catalan Company|Knights Hospitaller|Monastic State of the Order of Malta|Crown Colony of Malta|French Malta|Norman Italy|Hungarian Nationalists|French Second Republic)$/,y=>"cat"],
[/^(Electorate of Brandenburg|Margraviate of Brandenburg|Swiss Confederation|Helvetic Republic|Free City of (Bremen|Frankfurt|Hamburg|Lübeck)|Grand Duchy of (Hesse|Saxe-Weimar-Eisenach)|Saxe-Altenburg|Saxe-Coburg and Gotha|Schwarzburg-Rudolstadt|Principality of (Lippe|Reuss-Gera|Waldeck and Pyrmont)|Kingdom of Saxony|Commonwealth of England)$/,y=>"pro"],
[/^(Taifa of .*|Danishmendids|Uqaylid Dynasty|Zurayid Dynasty|Najahid Dynasty|Idrisids|Jarwanid Dynasty|Usfurids|Injuids|Afsharid Iran|Talpur Dynasty|Hyderabad State|Imamate of Yemen|Imamate of Futa Toro|Massina Empire|Bundu|Zaydi Alid dynasties|Ahi Republic|Muhammad Ali Dynasty|Khanates of the Caucasus|Kingdom of Niani|Sultanate of (Maore|Mwali|Ndzuwani)|Omani Slave Coast|Kingdom of Sarawak|Empire of Kanem|Bornu Empire)$/,y=>"isl"],
[/^(Kanem[–-]Bornu Empire)$/,y=>y>=1085?"isl":"trd"],
[/^Grand Duchy of Lithuania$/,y=>y>=1387?"cat":"trd"],
[/^(Magyars|Principality of Hungary)$/,y=>y>=1000?"cat":"trd"],
[/^Avar Khaganate$/,y=>"trd"],[/^(Hunnic Empire|Huns|Xiongnu|Southern Xiongnu|Xianbei|Rouran Khaganate|Eastern Göktürks|Western Göktürks|Türgesh|Yenisei Kyrgyz|Tuyuhun|Wusun|Yuezhi|Dayuan|Scythia|Xionites|Kidarites|Kimek-Kipchak confederation|Cuman-Kipchak Confederation|Mongol Empire|Uyghur Khaganate|Old Great Bulgaria|Protectorate of the Western Regions|Pechenegs|Etruscans|Thracian Kingdom|Odrysian Kingdom|Tabal Kingdom|Carthage|Phoenicia|Phoenician Colonies|Philistia|Nabataeans|Hadhramaut|Sabaeans|Minaeans|Qataban|Kingdom of Numidia|Mauretania|Colchis)$/,y=>"trd"],
[/^Oghuz Turks$/,y=>y>=985?"isl":"trd"],[/^Volga Bulgaria$/,y=>y>=922?"isl":"trd"],[/^First Bulgarian Empire$/,y=>y>=864?"ort":"trd"],[/^Khazaria$/,y=>y>=800?"jud":"trd"],
[/^(Golden Horde|Blue Horde)$/,y=>y>=1313?"isl":"trd"],[/^Chagatai Khanate$/,y=>y>=1340?"isl":"trd"],[/^Ilkhanate$/,y=>y>=1295?"isl":"trd"],[/^(Four Oirats|Oirat Confederation|Tümed)$/,y=>y>=1578?"bud":"trd"],[/^Khoshut Khanate$/,y=>"bud"],
[/^Himyarite Kingdom$/,y=>y>=525?"chr":y>=380?"jud":"trd"],[/^Lakhmid Kingdom$/,y=>"chr"],[/^Kingdom of Commagene$/,y=>"zor"],[/^Median Kingdom$/,y=>"zor"],
[/^(Kingdom of Lysimachus|Kingdom of Bithynia|Kingdom of Cappadocia|Paphlagonia|Lydia|Phrygia|Cyrenaica|Peloponnesian League)$/,y=>"m_greek"],
[/^Kingdom of Axum$/,y=>y>=330?"ort":"trd"],[/^(Caucasian Iberia|Caucasian Albania|Lazica|Kingdom of Lazica)$/,y=>y>=337?"chr":"trd"],
[/^Kingdom of Kongo$/,y=>y>=1491?"cat":"trd"],
[/(Maya|Olmec|Zapotec|Teotihuac|Toltec|Monte Albán|Inca Empire|Cuzco|Chanka|Lupaca|Chim(u|or)|Moche|^Wari$|Tiahuanaco|Itza|Dzuluinicob|Manche|Uxwitza|Tavasco|Veracruz|Petexb|Mutul|Puebloans|Purépecha|Michoac|Haudenosaunee|Wendat|Beothuk|Comanch|Shoshone|Catawba|Miwok|Ohlone)/,y=>"trd"],[/^(Tetzcoco|Texcoco)$/,y=>y>=1300&&y<=1521?"m_aztec":"trd"],
[/^(Ghana Empire|Bamana Empire|Ashanti Empire|Kingdom of (Dahomey|Mbata|Mpemba|Nsundi|Vungu|Kakongo|Ngoyo|Loango|Matamba|Ndongo|Mapungubwe|Great Zimbabwe|Mutapa|Torwa|Imerina|Rwanda|Burundi|Lunda|Benguela|Baol|Cayor|Jolof|Saloum|Sine|Waalo|Wuli)|Oyo Empire|Jolof Empire|Great Makoko|Dembos|Kisama|Mwene Muji|Okanga|Suku|Nsonso|Bolia|Kuba|Luba|Rozvi|Thovhela|Merina Kingdom|Shilluk Kingdom|Zululand|Kongo|Seven Kingdoms of Kongo dia Nlaza|Maynila|Rajahnate of Cebu|Nanzan|Hokuzan|Chüzan|Ryukyu Kingdom|Shunten Dynasty|Tamna)$/,y=>"trd"],
[/^(Gojoseon|Korean Jin|Byeonhan confederacy|Mahan confederacy|Jinhan|Dong-okjeo|Dongye)$/,y=>y>=372?"con":"trd"],
[/^(Janapada of .*|Magadha - Haryanka Dynasty|Gahadavala Dynasty|Lohara Dynasty|Eastern Ganga Kingdom|Kampili Kingdom|Nayaks of (Madurai|Thanjavur)|Thanjavur Maratha Kingdom|Gorkha Kingdom|Kashmir and Jammu|Tarumanagara|Singhasari|Kingdom of (Janggala|Singapura)|Blambangan Kingdom|Malaya)$/,y=>"hin"],
[/^(Kingdom of (Pinya|Polonnaruwa|Dambadeniya|Gampola)|Sagaing Kingdom|Myinsaing Kingdom|Prome Kingdom|Phayao Kingdom|Lan Na|Ceylon kingdoms|Nanzhao|Early Lý Dynasty|Trịnh lords|Mạc Dynasty|Great Jin|Northern Wei|Later (Liang|Qin|Yan)|Northern Liang|Southern Liang|Western Qin|Southern Qi)$/,y=>"bud"],
[/^(Asuka Japan|Northern Fujiwara)$/,y=>"shi2"],
[/^(Kingdom of Israel|Judea)$/,y=>"jud"],
[/^(French Louisiana|Colony of (French Guiana|Guadelupe|Saint Lucia)|Guadalupe|Company of the American Islands|Dominica|Province of Lower Canada|Captaincy of (Funchal|Machico)|Saint Pierre and Miquelon|Spanish Bay Islands)$/,y=>"cat"],
[/^(Colony of (Anguilla|Antigua|Barbuda|Bermuda|Grenada|Natal|New South Wales|Pennsylvania|Saint Christopher|South Australia|St Vincent and the Grenadines|Surinam|Tobago|Virginia|Western Australia|Berbice|Essequibo|the Turks and Caicos Islands)|Cayman Islands|British (Bay Islands|Colonial Empire|Guiana|Windward Islands|East India Company)|Kolonie .*|Dutch (Cape Colony|Ceylon)|Danish Colonial Empire.*|New Netherland|New Sweden|Massachusetts Bay Colony|Province of (Maine|Massachusetts Bay|Maryland|Upper Canada)|Plymouth Colony|New Hampshire Colony|Somers Isles|Virgin Islands Colony|Swedish Gold Coast|Rupert's Land|North-West Territories|North West Company|Columbia District|United Province of Canada|Netherlands Antilles|Suriname|St Vincent and the Grenadines Territory|Griqualand West|The Republic of Zoutpansberg|Cook Islands|Pitcairn Islands)$/,y=>"pro"],

[/^(Kingdoms? of Burgundy|Burgundians|Kingdom of the Gepids|Gepids|Visigothic Kingdom|Kingdom of the Suebi)$/,y=>y>=500?"chr":null],
[/^(Principality of Transylvania)$/,y=>"pro"],[/^Eastern Hungarian Kingdom$/,y=>"cat"]];
function relOvr(n,y){for(const [re,f] of OVR)if(re.test(n)){let r=f(y);if(y<313&&(r==="chr"||r==="cat"||r==="ort"||r==="pro"))r=null;return relV(r,y)}return undefined}
function relOf(p){if(S.layer==="scr")return null;const y0=yKey();{const ov=relOvr(p.NAME||"",y0);if(ov!==undefined)return ov}const r=RELP&&RELP[p.qid];if(r){if(y0<313&&(r==="chr"||r==="cat"||r==="ort"||r==="pro")){for(const k in MYREL)if(y0<=MYEND[k]&&y0>=MYERA[k][0]&&MYREL[k].test(p.NAME||""))return relV("m_"+k,y0);return null}return relV(r,y0)}const y=yKey(),key=p.qid+"|"+(y<0?Math.floor(y/100):Math.floor(y/50));if(RELC_CACHE.has(key))return RELC_CACHE.get(key);
 let res=null;const n=p.NAME||"";res=relRule(n,y);if(res){}else if(y<651&&/Achaemenid|Parthia|Sasan|Persi/i.test(n))res="zor";else for(const k in MYREL){if(y<=MYEND[k]&&y>=MYERA[k][0]&&MYREL[k].test(n)){res="m_"+k;break}}res=relV(res,y);RELC_CACHE.set(key,res);return res}
function relName(k){const ro=S.lang==="ro";if(/^[sa]_/.test(k)){const c=SCRD&&SCRD.s.find(x=>x.id===k);return c?(ro?c.ro:c.en):k}if(k.startsWith("m_")){const c=MYTHD&&MYTHD.find(x=>x.id===k.slice(2));return c?(ro?c.ro.replace("Mitologia","Religia"):c.en+" religion"):k}return RELN[ro?"ro":"en"][k]}
let relOpen=ls.get("relOpen",innerWidth<600?0:1)==1;
function relLegend(){const b=$("#relLeg");if(!S.relMap){b.hidden=true;return}const c={};let vb=null;if(S.mode==="2d"&&W){const cs=[];for(let i=0;i<=8;i++)for(let j=0;j<=8;j++){const q=[W*i/8,H*j/8],ll=p2.invert(zt.invert(q));if(!ll||!isFinite(ll[0]+ll[1]))continue;const f=p2(ll);if(!f)continue;const b=zt.apply(f);if(Math.hypot(b[0]-q[0],b[1]-q[1])<2)cs.push(ll)}if(cs.length){const lo=cs.map(c=>c[0]),la=cs.map(c=>c[1]);vb=[Math.min(...lo),Math.min(...la),Math.max(...lo),Math.max(...la)]}else vb=[999,999,999,999]}
 gSt.selectAll("g.lay:last-child path").each(d=>{if(vb){let bb=bbC.get(d);if(!bb){bb=d3.geoBounds(d);bbC.set(d,bb)}if(bb[0][0]<=bb[1][0]&&(bb[1][0]<vb[0]||bb[0][0]>vb[2]||bb[1][1]<vb[1]||bb[0][1]>vb[3]))return}const h=S.layer==="scr"?scrAt(d):null,r=S.layer==="scr"?(h||{}).k:relOf(d.properties);if(r)c[r]=(c[r]||0)+1;if(h&&h.x)for(const e of h.x)c[e.k]=(c[e.k]||0)+1});
 for(const d of rbActive()){if(vb){let bb=bbC.get(d.f);if(!bb){bb=d3.geoBounds(d.f);bbC.set(d.f,bb)}if(bb[0][0]<=bb[1][0]&&(bb[1][0]<vb[0]||bb[0][0]>vb[2]||bb[1][1]<vb[1]||bb[0][1]>vb[3]))continue}c[d.k]=(c[d.k]||0)+1}
 const ks=[],seenN=new Set();for(const k of Object.keys(c).sort((a,b)=>c[b]-c[a])){const nn=relName(k);if(seenN.has(nn))continue;seenN.add(nn);ks.push(k)}b.hidden=false;
 b.innerHTML=`<div class="rlh"><button class="rlt" data-rt><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="${relOpen?"M6 15l6-6 6 6":"M6 9l6 6 6-6"}"/></svg><b>${esc(S.layer==="scr"?L.scrMap:L.xp.relMap)}</b></button>${S.layer==="scr"?"":`<button class="rll" data-rl>${esc(L.xp.allL)} ›</button>`}</div>${relOpen?`<div class="rlc">${ks.map(k=>`<div class="rli${relHi&&relHi!==k&&!(relHi.startsWith("fam:")&&(RELF[relHi.slice(4)]||[]).includes(k))?" off":""}"><button data-rk="${k}"><i style="background:${RELC[k]}"></i>${esc(relName(k))}</button><span class="rlg">›</span></div>`).join("")||`<span class="rln">${esc(L.xp.unk)}</span>`}</div>`:`<div class="rld">${ks.slice(0,8).map(k=>`<i style="background:${RELC[k]}"></i>`).join("")}</div>`}`}
const RBG=[
["chr",33,379,["Israel"],[34.8,31.3,35.7,32.4],1],
["chr",250,379,["Turkey","Syria"],[26,32,45,42],1],
["hin",-1500,-500,["India","Pakistan"],[69,24,84,34.5]],
["hin",-500,300,["India","Pakistan","Nepal"],[66,20,90,35]],
["hin",300,600,["India","Pakistan","Nepal","Bangladesh"],[60,14,95,36]],
["hin",600,1900,["India","Nepal","Bangladesh"]],
["hin",600,1000,["Pakistan"]],
["hin",400,1450,["Cambodia"]],["hin",400,1500,["Indonesia"]],
["jud",-1000,135,["Israel"]],["jud",135,2100,["Israel"]],
["zor",-1000,650,["Iran","Afghanistan","Tajikistan","Uzbekistan","Turkmenistan"]],
["m_celtic",-800,500,["France","Belgium","Switzerland","Luxembourg","United Kingdom","Ireland"]],
["m_norse",100,1100,["Norway","Sweden","Denmark","Iceland"]],["m_egypt",-3000,390,["Egypt"]],["m_roman",-750,390,["Italy"]],
["m_slavic",500,966,["Poland"]],["m_slavic",500,988,["Ukraine","Belarus"]],["m_slavic",500,900,["Czechia","Czech Republic","Slovakia"]],["m_slavic",500,880,["Serbia"]],["m_slavic",500,850,["Croatia"]],["m_slavic",500,800,["Slovenia"]],["m_slavic",500,900,["Bosnia and Herzegovina","Montenegro"]],["m_slavic",500,864,["North Macedonia","Macedonia"]],
["chr",380,1313,["Romania"]],
["m_aztec",1300,1521,["Mexico"]],["shi2",-300,2100,["Japan"]],["sik",1500,2100,["Pakistan"]],
["bud",-250,2100,["Sri Lanka"]],["bud",-200,700,["Afghanistan","Pakistan"]],["bud",500,2100,["Myanmar","Thailand"]],["bud",700,2100,["Bhutan"]],["bud",1200,2100,["Cambodia","Laos"]],["con",-500,-100,["China"]],["con",372,1900,["South Korea","North Korea"]],["m_mesop",-3000,250,["Iraq"]]];
let RBF=null;
let RBT=0,SCOV=new Set(),SCX=[],SCN=0;const SCU=new WeakMap();const SCP=new WeakMap();
function scrPts(d){const out=[];try{out.push(d3.geoCentroid(d));const g=d.geometry,P=g.type==="Polygon"?[g.coordinates]:g.coordinates;for(const p of P){const r=p[0],st=Math.max(1,Math.floor(r.length/6));for(let j=0;j<r.length;j+=st)out.push(r[j])}}catch(e){}return out}
// puncte din interiorul teritoriilor mari (≥5% din cel mai mare): granița cade des în țara vecină, iar exclavele mici (Tianjin belgian) nu trebuie să decidă
function scrIn(d){const out=[];try{const g=d.geometry,P=g.type==="Polygon"?[g.coordinates]:g.coordinates,ar=P.map(c=>d3.geoArea({type:"Polygon",coordinates:c})),mx=Math.max(...ar);P.forEach((M,k)=>{if(ar[k]<mx*.05)return;const X=M[0].map(q=>q[0]),Y=M[0].map(q=>q[1]),x0=Math.min(...X),y0=Math.min(...Y),dx=(Math.max(...X)-x0)/9,dy=(Math.max(...Y)-y0)/9;for(let x=0;x<9;x++)for(let y=0;y<9;y++){const q=[x0+(x+.5)*dx,y0+(y+.5)*dy];if(pip([M],q))out.push(q)}})}catch(e){}return out}
function pip(P,p){const x=p[0],y=p[1];for(const poly of P){let ins=false;for(let h=0;h<poly.length;h++){const r=poly[h];let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const a=r[i],b=r[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c=!c}if(c)ins=!ins}if(ins)return true}return false}
let SCA={y:null,l:[],sig:""},SCB=[];
function scrAct(y){if(SCA.y===y&&SCA.rf===SCRF)return SCA;const l=[];for(let i=0;i<SCRD.g.length;i++){const g=SCRD.g[i];if(y<g[1]||y>g[2])continue;const F=SCRF[i];if(!F||!F.geometry.coordinates.length)continue;if(!SCB[i])SCB[i]=d3.geoBounds(F);l.push(i)}SCA={y,rf:SCRF,l,sig:l.join(",")};return SCA}
function scrBig(d,A){try{const bb=d3.geoBounds(d);if(bb[0][0]>bb[1][0])return null;const sx=bb[1][0]-bb[0][0],sy=bb[1][1]-bb[0][1];if(sx<=14&&sy<=9)return null;const P=d.geometry.type==="Polygon"?[d.geometry.coordinates]:d.geometry.coordinates;const n=Math.max(1,Math.round(Math.max(sx,sy)/16)),dx=sx/(Math.ceil(sx/n)),dy=sy/(Math.ceil(sy/n));
 const act=A.l.map(i=>({i,bb:SCB[i],k:SCRD.g[i][0],co:SCRF[i].geometry.coordinates}));let tot=0;const v=new Map();
 for(let x=bb[0][0]+dx/2;x<bb[1][0];x+=dx)for(let y=bb[0][1]+dy/2;y<bb[1][1];y+=dy){const q=[x,y];if(!pip(P,q))continue;tot++;const seen=new Set();for(const r of act){const b=r.bb;if(y<b[0][1]||y>b[1][1]||(b[0][0]<=b[1][0]?(x<b[0][0]||x>b[1][0]):(x<b[0][0]&&x>b[1][0])))continue;if(!pip(r.co,q))continue;let o=v.get(r.k);if(!o){o={k:r.k,n:0,is:new Map(),i:r.i};v.set(r.k,o)}if(!seen.has(r.k)){seen.add(r.k);o.n++}o.is.set(r.i,(o.is.get(r.i)||0)+1)}}
 if(!tot)return null;let best=null;for(const o of v.values())if(!best||o.n>best.n)best=o;if(!best)return null;
 const ex=[...v.values()].filter(o=>o!==best&&o.n>=Math.max(2,.12*tot));return{i:best.i,k:best.k,n:best.n,all:[...best.is.keys()],x:ex.map(o=>({k:o.k,is:[...o.is.keys()]}))}}catch(e){return null}}
function scrAt(d){if(!(SCRD&&SCRF))return null;const A=scrAct(yKey());let pt=SCP.get(d);if(!pt){pt={p:null,c:new Map()};SCP.set(d,pt)}
 if(pt.c.has(A.sig))return pt.c.get(A.sig);
 const bg=scrBig(d,A);if(bg){pt.c.set(A.sig,bg);return bg}
 if(!pt.p)pt.p=[scrIn(d),scrPts(d)];
 const vote=pts=>{const v=new Map();for(const i of A.l){const bb=SCB[i],hit=[];pts.forEach((p,q)=>{if(p[1]<bb[0][1]||p[1]>bb[1][1]||(bb[0][0]<=bb[1][0]?(p[0]<bb[0][0]||p[0]>bb[1][0]):(p[0]<bb[0][0]&&p[0]>bb[1][0])))return;if(pip(SCRF[i].geometry.coordinates,p))hit.push(q)});const n=hit.length;if(n){const k=SCRD.g[i][0];let o=v.get(k);if(!o)v.set(k,o={i,k,n,s:new Set()});else if(n>o.n){o.n=n;o.i=i}for(const q of hit)o.s.add(q)}}return v};
 // graniță: maximul unei regiuni; interior: puncte distincte pe script (regiunile se pot suprapune). Interiorul schimbă alegerea doar dacă o contrazice net
 let best=null,top=null;for(const o of vote(pt.p[1]).values())if(!best||o.n>best.n)best=o;
 const inn=vote(pt.p[0]);for(const o of inn.values())if(!top||o.s.size>top.s.size)top=o;
 if(best&&top&&top.s.size>=pt.p[0].length*.1&&top.s.size>=2*(inn.get(best.k)?.s.size||0))best=top;
 if(best)best={i:best.i,k:best.k,n:best.n};
 pt.c.set(A.sig,best);return best}
function rbActive(){if(!(S.relMap&&RBF))return[];const y=yKey(),out=[];if(S.layer==="scr"){if(SCRD&&SCRF)SCRD.g.forEach(([k,a,b],i)=>{if(y>=a&&y<=b&&!SCOV.has(i)&&SCRF[i]&&SCRF[i].geometry.coordinates.length)out.push({f:SCRF[i],k,id:k+"_"+i,bb:null})});return out.concat(SCX)}for(const [k,a,b,names,bb,ov] of RBG)if(y>=a&&y<=b&&relV(k,y))for(const n of names){const f=RBF.get(n);if(f)out.push({f,k,id:k+n+a,bb:bb?{type:"Polygon",coordinates:[[[bb[0],bb[1]],[bb[0],bb[3]],[bb[2],bb[3]],[bb[2],bb[1]],[bb[0],bb[1]]]]}:null,x:ov})}return out}
function rbPaint(){for(const G of [gRB,gRX]){G.selectAll("path.rbg").attr("d",d=>path(d.f));G.selectAll("clipPath path").attr("d",d=>path(d.bb))}}
function drawRB(){const all=rbActive();for(const [G,data] of [[gRB,all.filter(d=>!d.x)],[gRX,all.filter(d=>d.x)]]){const sel=G.selectAll("g.rbi").data(data,d=>d.id);sel.exit().remove();
 const en=sel.enter().append("g").attr("class","rbi");
 en.each(function(d){const e=d3.select(this);if(d.bb)e.append("clipPath").attr("id","rbc_"+d.id.replace(/\W/g,"_")).append("path");
  e.append("path").attr("class","rbg").style("cursor","pointer").on("click",(ev,dd)=>{ev.stopPropagation();openRel(dd.k)})});
 G.selectAll("g.rbi").each(function(d){d3.select(this).select("path.rbg").datum(d).attr("fill",RELC[d.k]).attr("fill-opacity",S.layer==="scr"?.85:.55).attr("stroke","none").attr("clip-path",d.bb?"url(#rbc_"+d.id.replace(/\W/g,"_")+")":null);d3.select(this).select("clipPath path").datum(d)})}
 rbPaint()}
async function loadRBF(){if(RBF)return;try{const r=await fetch("maps/2010.json"),t=await r.json(),o=Object.values(t.objects)[0];RBF=new Map();for(const f of topojson.feature(t,o).features){const k=f.properties.NAME,p=RBF.get(k);if(!f.geometry)continue;if(!p||!p.geometry){RBF.set(k,f);continue}const a=g=>g.type==="Polygon"?[g.coordinates]:g.coordinates;RBF.set(k,{type:"Feature",properties:p.properties,geometry:{type:"MultiPolygon",coordinates:[...a(p.geometry),...a(f.geometry)]}})}}catch(e){RBF=new Map()}}
function paint(){if(!S.theme)return;const pal=PAL[S.theme];
 if(S.relMap&&RELP){const un=css("--panel2");SCOV=new Set();SCX=[];gSt.selectAll("path").attr("fill",d=>{if(S.layer==="scr"){const h=scrAt(d);if(h){SCOV.add(h.i);if(h.all)h.all.forEach(i=>SCOV.add(i));if(h.x)for(const e of h.x)for(const i of e.is){SCOV.add(i);if(SCRF[i]&&SCRF[i].geometry.coordinates.length)SCX.push({f:SCRF[i],k:e.k,id:e.k+"_"+i+"@"+(SCU.get(d)||(SCU.set(d,++SCN),SCN)),bb:d.geometry,x:1})}}return h?RELC[h.k]:un}const r=relOf(d.properties);return r&&(!relHi||relHi===r||(relHi.startsWith("fam:")&&(RELF[relHi.slice(4)]||[]).includes(r)))?RELC[r]:un})}
 else gSt.selectAll("path").attr("fill",d=>pal[colorIdx(d)%pal.length]);drawRB();relLegend();
 gSea.attr("fill",css("--sea"));gWat.attr("fill",css("--sea"));gAral.attr("fill",css("--sea")).attr("stroke",css("--line"));hpBg.attr("fill",css("--land"));hpLn.attr("stroke",css("--line"));gLand.attr("fill","url(#hatch)");gPolar.attr("fill",css("--land"));gGrat.attr("stroke",css("--line"))}
let LB=new WeakMap();
function buildLabels(){const pa=d3.geoPath(p2);labC=[];
 for(const f of feats){const n=f.properties.NAME;if(!n)continue;{const E=LB.get(f);if(E!==undefined){if(E)labC.push({...E,n:pName(f.properties)});continue}}const geo=f.geometry;const polys=geo.type==="MultiPolygon"?geo.coordinates:[geo.coordinates];let best=null,ba=-1;
  for(const c of polys){const p={type:"Polygon",coordinates:c};const a=d3.geoArea(p);if(a>ba){ba=a;best=p}}
  if(!best){LB.set(f,null);continue}const a=pa.area(best);if(a<3){LB.set(f,null);continue}
  // orientare (PCA pe inelul proiectat)
  const pts=best.coordinates[0].map(c=>p2(c)).filter(Boolean);let mx=0,my=0;pts.forEach(p=>{mx+=p[0];my+=p[1]});mx/=pts.length;my/=pts.length;
  let sxx=0,syy=0,sxy=0;pts.forEach(p=>{const dx=p[0]-mx,dy=p[1]-my;sxx+=dx*dx;syy+=dy*dy;sxy+=dx*dy});
  let ang=.5*Math.atan2(2*sxy,sxx-syy)*180/Math.PI;ang=clamp(ang,-32,32);const elong=Math.sqrt((sxx+syy+Math.sqrt((sxx-syy)**2+4*sxy*sxy))/(sxx+syy-Math.sqrt((sxx-syy)**2+4*sxy*sxy)+1e-9));
  {const o={f,q:f.properties.qid,c:d3.geoCentroid(best),a,ang:elong>1.6?ang:0,len:Math.sqrt(sxx/pts.length+syy/pts.length)*2.2};LB.set(f,o);labC.push({...o,n:pName(f.properties)})}}
 labC.sort((a,b)=>b.a-a.a)}

/* ---------- fizic (râuri, lacuri, mări) ---------- */
function drawPhys(){if(!phys)return;gRv.style("display",S.rivers?null:"none");gLk.style("display",S.rivers?null:"none");
 gLk.selectAll("path").data(lakes.features).join("path").attr("class","lk").attr("d",path);
 gRv.selectAll("path").data(rivers.features).join("path").attr("class","rv").attr("d",path)}

/* ---------- etichete, orașe, evenimente pe hartă ---------- */
let raf=0;function schedule(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;placeUI();drawTL()})}
const hit=(b,arr)=>arr.some(o=>!(b[2]<o[0]||b[0]>o[2]||b[3]<o[1]||b[1]>o[3]));
function win(){const span=(tlw.clientWidth||600)/S.ppy;return Math.max(.04,span*.075)}
const cardEls=new Map();
function placeUI(){if(!W)return;drawRT();
 const k=S.mode==="2d"?zt.k:zt.k*1.25,phone=W<600,evOn=S.view!=="atlas",boxes=[[0,0,W,50],ctlBox(),[0,H-38,Math.min(W,330),H]];
 const y=yOf(S.t),w=win();
 /* 1. evenimente vizibile */
 const vis=[];const i0=lowerT(S.t-w),i1=lowerT(S.t+w);
 for(let i=evOn?i0:i1;i<i1;i++){const e=EV[i];if(e.lat==null||!S.filt.has(e.cat))continue;const p=scr([e.lon,e.lat]);if(!p||p[0]<-20||p[0]>W+20||p[1]<-20||p[1]>H+20)continue;
  vis.push({e,x:p[0],y:p[1],sc:(e===S.sel?1e9:0)+e.links*(1.15-Math.abs(e.t-S.t)/w)})}
 if(S.sel&&S.sel.k==="ev"&&S.sel.lat!=null&&!vis.some(v=>v.e===S.sel)){const p=scr([S.sel.lon,S.sel.lat]);if(p)vis.push({e:S.sel,x:p[0],y:p[1],sc:1e9})}
 vis.sort((a,b)=>b.sc-a.sc);
 /* 2. carduri */
 const maxC=S.cards&&S.view==="events"?(phone?3:9):0,cards=[],CW=phone?176:214,CH=phone?54:60;
 const dirs=[[1,-1],[-1,-1],[1,1],[-1,1],[1,0],[-1,0],[0,-1],[0,1]];
 for(const v of vis){if(cards.length>=maxC)break;if(v.e!==S.sel&&Math.abs(v.e.t-S.t)>w*.6)continue;let placed=null;
  for(const dist of [34,64,96]){for(const [dx,dy] of dirs){const cx=v.x+dx*dist*(dy?0.75:1),cy=v.y+dy*dist*.8;
    const l=dx>0?cx:dx<0?cx-CW:cx-CW/2,t=dy>0?cy:dy<0?cy-CH:cy-CH/2;const b=[l-4,t-4,l+CW+4,t+CH+4];
    if(l<4||t<(S.view==="events"?46:54)||l+CW>W-4||t+CH>H-4)continue;if(hit(b,boxes))continue;placed={l,t,b};break}if(placed)break}
  if(placed){boxes.push(placed.b);boxes.push([v.x-8,v.y-8,v.x+8,v.y+8]);cards.push({...v,...placed})}}
 const cardIds=new Set(cards.map(c=>c.e.id));
 /* 3. puncte + grupuri */
 const rest=vis.filter(v=>!cardIds.has(v.e.id)),cells=new Map(),dots=[];
 for(const v of rest){const key=Math.round(v.x/30)+":"+Math.round(v.y/30);const c=cells.get(key);if(c){c.n++;continue}const o={...v,n:1};cells.set(key,o);dots.push(o)}
 for(const c of cards)boxes.push([c.x-7,c.y-7,c.x+7,c.y+7]);
 /* 5. state */
 // Reserve the selected map label before fitting nearby ruler cards.
 if(S.sel?.ancient)drawAncient(y,k,boxes);
 /* carduri conducători, la capitală */
 const rcards=[];if(S.rulOn&&S.layer==="state"&&RULD&&RMETA&&S.view!=="feed"){const yy=yKey(),kz=Math.max(0,Math.log2(k/1.5)),maxR=Math.min(9,Math.round((phone?3:5)+kz*(phone?1:1.5)));const RW=phone?132:156,RH=phone?38:42;
  const rord=labC.map(Lb=>{const q=scr(Lb.c);const d=q?Math.hypot(q[0]-W/2,q[1]-H/2)/Math.hypot(W/2,H/2):2;return[Lb,Math.sqrt(Lb.a)*Math.max(.05,1.2-d)]}).sort((x,y)=>y[1]-x[1]).map(x=>x[0]);
  for(const Lb of rord){if(rcards.length>=maxR)break;let L0=RULD[Lb.q],cps=RMETA.cap[Lb.q],cp=null;if(L0&&cps&&cps.length)cp=capAt(cps,yy);else if(L0)cp=Lb.c;else{const of=officeFor(Lb.f,yy);if(!of)continue;L0=of.o.l;cp=of.ll}let r=null;for(const x of L0)if(x[0]<=yy&&(x[1]==null?(x===L0[L0.length-1]||x[0]>=yy-1):yy<=termEnd(x)))r=x;if(!r||rcards.some(c=>c.r[2]===r[2]))continue;
   let p=scr(cp);if(p&&(p[0]<0||p[0]>W||p[1]<54||p[1]>H)){const q=scr(Lb.c);if(q&&q[0]>40&&q[0]<W-40&&q[1]>90&&q[1]<H-40){p=q;cp=Lb.c}}if(!p||p[0]<0||p[0]>W||p[1]<54||p[1]>H)continue;let placed=null;
   for(const bx of S.sel?.ancient?[boxes]:[boxes,boxes.slice(0,3).concat(rcards.map(c=>c.b))]){for(const dist of [26,56,90,125]){for(const [dx,dy] of dirs){const cx=p[0]+dx*dist,cy=p[1]+dy*dist*.8;const l=dx>0?cx:dx<0?cx-RW:cx-RW/2,t=dy>0?cy:dy<0?cy-RH:cy-RH/2;const b=[l-4,t-4,l+RW+4,t+RH+4];
     if(l<4||t<54||l+RW>W-4||t+RH>H-4||hit(b,bx))continue;placed={l,t,b};break}if(placed)break}if(placed)break}
   if(placed){boxes.push(placed.b);boxes.push([p[0]-6,p[1]-6,p[0]+6,p[1]+6]);rcards.push({r,Lb,p,p0:cp,...placed})}}}
 const rkeep=new Set(),rbox=$("#cards");
 for(const c of rcards){const id="rc:"+c.Lb.q+":"+c.r[2]+":"+c.r[0];rkeep.add(id);let el=cardEls.get(id);
  if(!el){el=document.createElement("button");el.className="card rcard";const im=RMETA.img[c.r[2]];const full=S.lang==="ro"&&c.r[4]?c.r[4]:c.r[3];
   const nmR=S.lang==="ro"&&full.length>20?full.replace(/ (?:al|a) [^ ]+(?:iei|ului|ei)$/u,""):full;
   el.title=full;el.style.textWrap="balance";
   el.innerHTML=`${im?`<img alt="" loading="lazy" src="${esc("https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(im)+"?width=120")}">`:`<div class="ph"><i></i></div>`}<div><b>♔ ${esc(fmtY(c.r[0])+(c.r[1]!=null&&c.r[1]!==c.r[0]?" – "+fmtY(c.r[1]):""))}</b><span>${esc(nmR)}</span></div><em class="rpin"></em>`;
   const img=el.querySelector("img");if(img)img.onerror=()=>{img.outerHTML=`<div class="ph"><i></i></div>`};
   const f=c.Lb.f,cp=[c.p0[0],c.p0[1]];el.onclick=()=>openRulCard(c.r,f,cp);rbox.appendChild(el);cardEls.set(id,el)}
  el.style.width=(phone?132:156)+"px";el.style.transform=`translate(${c.l}px,${c.t}px)`;const pin=el.querySelector(".rpin");pin.style.left=(c.p[0]-c.l-5)+"px";pin.style.top=(c.p[1]-c.t-5)+"px"}
 for(const [id,el] of cardEls)if(id.startsWith("rc:")&&!rkeep.has(id)){el.remove();cardEls.delete(id)}
 /* carduri mitologii (strat Mitologii) */
 const mkeep=new Set();if(false&&MYTHD&&S.view!=="feed"){const yy=yKey(),mc=[];
  for(const c of MYTHD){const m=MYLL[c.id],era=MYERA[c.id];if(!m)continue;const p=scr([m[1],m[2]]);if(!p||p[0]<0||p[0]>W||p[1]<54||p[1]>H)continue;mc.push({c,p,inE:era&&yy>=era[0]&&yy<=era[1]})}
  mc.sort((a,b)=>b.inE-a.inE);const MW=phone?150:176;
  for(const o of mc){let placed=null;for(const dist of [0,30,60]){for(const [dx,dy] of (dist?dirs:[[0,0]])){const cx=o.p[0]+dx*dist,cy=o.p[1]+dy*dist*.8;const l=cx-MW/2,t=cy-CH/2;const b=[l-3,t-3,l+MW+3,t+CH+3];if(l<4||t<54||l+MW>W-4||t+CH>H-4||hit(b,boxes))continue;placed={l,t,b};break}if(placed)break}
   if(!placed)continue;boxes.push(placed.b);const id="mc:"+o.c.id;mkeep.add(id);let el=cardEls.get(id);
   if(!el){el=document.createElement("button");el.className="card mcard";el.style.setProperty("--mc",o.c.c);const era=MYERA[o.c.id];
    el.innerHTML=`<span class="ms">${o.c.n.filter(n=>n[3]).slice(0,3).map(n=>`<img alt="" loading="lazy" src="${esc(ximg(n[3],80))}" onerror="this.outerHTML='<i></i>'">`).join("")}</span><div><span>${esc((t=>t.charAt(0).toUpperCase()+t.slice(1))(S.lang==="ro"?o.c.ro.replace("Mitologia ",""):o.c.en))}</span><b>${esc(era?fmtY(era[0])+" – "+(era[1]>=2026?(S.lang==="ro"?"azi":"today"):fmtY(era[1])):"")}</b></div>`;
    el.onclick=()=>{XS.page="mythT";XS.arg=o.c.id;XS.from="map";setView("explore")};$("#cards").appendChild(el);cardEls.set(id,el)}
   el.style.width=MW+"px";el.style.transform=`translate(${placed.l}px,${placed.t}px)`;el.classList.toggle("out",!o.inE)}}
 for(const [id,el] of cardEls)if(id.startsWith("mc:")&&!mkeep.has(id)){el.remove();cardEls.delete(id)}
 const stOut=[];for(const Lb of labC){if(stOut.length>(phone?(evOn?28:45):(evOn?60:90)))break;const ap=Lb.a*k*k;if(ap<700)continue;const p=scr(Lb.c);if(!p)continue;
  const fs=clamp(Math.sqrt(ap)*.06,11,phone?19:23),sp=fs*(ap>40000?.36:.16),fitW=Math.max(Lb.len*k*2.5,84);let lines=[Lb.n],wd=Lb.n.length*(fs*.7+sp),hh=fs*1.25;
  if(wd>fitW&&ap<30000){const w=Lb.n.split(" ");if(w.length<2)continue;let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(" "),b=w.slice(i).join(" "),m=Math.max(a.length,b.length);if(!best||m<best[2])best=[a,b,m]}
   const w2=best[2]*(fs*.7+sp);if(w2>fitW)continue;lines=[best[0],best[1]];wd=w2;hh=fs*2.4}const ang=S.mode==="2d"?Lb.ang:0,ra=Math.abs(ang)*Math.PI/180;
  const bw=wd*Math.cos(ra)+hh*Math.sin(ra),bh=wd*Math.sin(ra)+hh*Math.cos(ra);{const nx=clamp(p[0],bw/2+4,W-bw/2-4);if(Math.abs(nx-p[0])<bw*.55)p[0]=nx}const b=[p[0]-bw/2,p[1]-bh/2,p[0]+bw/2,p[1]+bh/2];
  if(b[0]<2||b[2]>W-2||b[1]<52||b[3]>H-2||hit(b,boxes))continue;let rn=null;if(false){const L0=RULD[Lb.q],yy=yKey();if(L0){let best=null;for(const r of L0){if(r[0]<=yy&&(r[1]==null?r[0]>=yy-1:yy<r[1]+(r[1]===r[0]?1:0)))best=r}if(best)rn=S.lang==="ro"&&best[4]?best[4]:best[3]}}
  if(rn){const rb=[p[0]-rn.length*3.3-4,b[3],p[0]+rn.length*3.3+4,b[3]+15];if(!hit(rb,boxes)){boxes.push(rb)}else rn=null}
  boxes.push(b);stOut.push({rn,x:p[0],y:p[1],n:Lb.n,lines,fs,sp,ang:lines.length>1?0:ang})}
 if(!S.sel?.ancient)drawAncient(y,k,boxes);
 /* 4. mări */
 const seaOut=[];if(phys){const lim=k<1.4?0:k<2.4?1:k<4?2:3;for(const s of phys.seas){if(s[4]>lim)continue;const p=scr([s[2],s[3]]);if(!p)continue;const txt=S.lang==="ro"?s[1]:s[0];const fs=s[4]===0?13:11.5,wd=txt.length*fs*.66;const b=[p[0]-wd/2,p[1]-10,p[0]+wd/2,p[1]+8];if(b[0]<0||b[2]>W||b[1]<50||hit(b,boxes))continue;boxes.push(b);seaOut.push({x:p[0],y:p[1],t:txt,fs})}}
 /* 6. orașe */
 const ctOut=[];
 if(cityPin){
  const p=scr([cityPin.lon,cityPin.lat]);
  if(p){ctOut.push({x:p[0],y:p[1],n:nm(cityPin),cap:true,pin:true});boxes.push([p[0]-10,p[1]-14,p[0]+nm(cityPin).length*8+14,p[1]+14])}
 }
 if(S.cities){const lim=Math.round((phone?10:20)*(evOn?1:1.6)*Math.pow(k,1.35));let n=0;
  for(const c of CT){if(c===cityPin)continue;if(n>=lim)break;if(c.inc!=null?c.inc>y:y<1200)continue;if(c.dis!=null&&c.dis<y)continue;n++;const p=scr([c.lon,c.lat]);if(!p||p[0]<0||p[0]>W||p[1]<50||p[1]>H)continue;
   let label=nm(c);for(const h of c.names){if(y<=h[1]&&h[0].split(" ").length<=2){label=h[0];break}}
   const wd=label.length*7.6+12,b=[p[0]-5,p[1]-10,p[0]+wd,p[1]+10];if(hit(b,boxes))continue;boxes.push(b);ctOut.push({x:p[0],y:p[1],n:label,cap:c.links>140})}}
 /* desen */
 gSeaL.selectAll("text").data(seaOut).join("text").attr("class","sea").attr("x",d=>d.x).attr("y",d=>d.y).style("font-size",d=>d.fs+"px").text(d=>d.t);
 gStL.selectAll("text").data(stOut).join("text").attr("class","sl").attr("transform",d=>`translate(${d.x},${d.y}) rotate(${d.ang})`).attr("dy","0.35em").style("font-size",d=>d.fs+"px").style("letter-spacing",d=>d.sp+"px").each(function(d){const t=d3.select(this).text(null);if(d.lines.length<2)t.append("tspan").attr("x",0).text(d.n);else d.lines.forEach((l,i)=>t.append("tspan").attr("x",0).attr("dy",i?"1.15em":"-0.22em").text(l));
  if(d.rn)t.append("tspan").attr("class","rn").attr("x",0).attr("dy",d.lines.length>1?"1.25em":"1.35em").style("font-size",Math.max(11,d.fs*.72)+"px").style("letter-spacing","0").text("♔ "+d.rn)});
 const cg=gCt.selectAll("g").data(ctOut).join(en=>{const x=en.append("g");x.append("circle").attr("r",3.2);x.append("text").attr("x",7).attr("dy","0.35em");return x});
 cg.attr("class",d=>"ct"+(d.pin?" pin":"")+(d.cap?" cap":"")).attr("transform",d=>`translate(${d.x},${d.y})`).select("text").text(d=>d.n);
 gLdr.selectAll("path").data(cards).join("path").attr("class",d=>"ldr"+(d.e===S.sel?" on":"")).attr("d",d=>{const bx=clamp(d.x,d.l+10,d.l+CW-10),by=clamp(d.y,d.t,d.t+CH);return `M${d.x},${d.y}L${bx},${by}`});
 const all=[...cards.map(c=>({...c,n:1,card:1})),...dots];
 const dg=gDot.selectAll("g").data(all,d=>d.e.id).join(en=>{const x=en.append("g").attr("tabindex",0).attr("role","button");x.append("circle").attr("class","pr");x.append("circle").attr("class","d");x.append("text");return x});
 dg.attr("class",d=>d.n>1?"cl":"dot").attr("transform",d=>`translate(${d.x},${d.y})`).attr("aria-label",d=>d.n>1?L.clusterTip(d.n):nm(d.e)+", "+fmtShort(d.e))
  .on("click",(ev,d)=>{ev.stopPropagation();if(d.n>1){if(S.mode==="2d")svg.transition().duration(450).call(zoom.scaleBy,2,[d.x,d.y]);else svg.transition().call(zoom.scaleBy,1.8)}else openItem(d.e,false)})
  .on("keydown",(ev,d)=>{if(ev.key==="Enter")openItem(d.e,false)});
 dg.select("circle.d").attr("r",d=>d.n>1?clamp(10+Math.log2(d.n)*2.5,11,18):d.e===S.sel?8:d.card?6:5.5).attr("fill",d=>d.n>1?css("--panel"):CATC[d.e.cat]).attr("stroke",d=>d.n>1?css("--acc"):css("--panel")).attr("stroke-width",d=>d.n>1?2:2);
 dg.select("circle.pr").attr("class",d=>d.e===S.sel&&d.n===1?"pr pulse":"pr").attr("stroke",d=>CATC[d.e.cat]).attr("r",0);
 dg.select("text").text(d=>d.n>1?d.n:"").attr("dy","0.35em").style("font","700 11px Inter,sans-serif").attr("text-anchor","middle").attr("fill",css("--ink"));
 /* carduri HTML */
 const keep=new Set();const box=$("#cards");
 for(const c of cards){keep.add(c.e.id);queueTr(c.e);let el=cardEls.get(c.e.id);
  if(!el){el=document.createElement("button");el.className="card";el.dataset.id=c.e.id;
   const im=c.e.img&&(S.native||navigator.onLine)?`<img alt="" loading="lazy" src="${esc(imgURL(commons(c.e.img)))}">`:"";
   el.innerHTML=`${im||`<div class="ph"><i style="background:${CATC[c.e.cat]}"></i></div>`}<div><b>${esc(fmtShort(c.e))}</b><span>${esc(nm(c.e))}</span></div>`;
   const img=el.querySelector("img");if(img)img.onerror=()=>{img.outerHTML=`<div class="ph"><i style="background:${CATC[c.e.cat]}"></i></div>`};
   el.onclick=()=>openItem(c.e,false);box.appendChild(el);cardEls.set(c.e.id,el)}
  el.style.width=CW+"px";el.style.transform=`translate(${c.l}px,${c.t}px)`;el.classList.toggle("on",c.e===S.sel)}
 for(const [id,el] of cardEls)if(!id.startsWith("rc:")&&!id.startsWith("mc:")&&!keep.has(id)){el.remove();cardEls.delete(id)}}
svg.on("click",()=>{if(S.selState){S.selState=null;gSt.selectAll("path").classed("on",false)}});

/* =====================================================================
   TIMP
   ===================================================================== */
let tlRaf=0;
function setT(t,o){S.t=clamp(t,MINT,MAXT);aralVis();const p=partsOf(S.t);
 {const yt=fmtY(p.y);if($("#yr").textContent!==yt){$("#yr").textContent=yt;fitYear()}}$("#yrm").textContent=S.ppy>=12*40?(S.ppy>=365*22?`${p.d} ${L.mon[p.mi]}`:L.mon[p.mi]):"";$("#era").textContent=eraOf(p.y);
 schedule();ensureSnap();packsTick();clearTimeout(setT.s);setT.s=setTimeout(()=>ls.set("t",S.t),400)}
function tweenT(to,ms){const from=S.t;if(Math.abs(to-from)<1e-4)return;d3.transition("time").duration(ms||clamp(320+Math.log10(1+Math.abs(to-from))*260,320,1100)).tween("t",()=>x=>setT(from+(to-from)*d3.easeCubicInOut(x)))}
document.addEventListener("pointerdown",e=>{if(S.playing&&e.target.closest("#feed,#xp"))play()},true);
function play(){S.playing=!S.playing;$("#spd").hidden=!S.playing;$("#playIco").innerHTML=S.playing?'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>':'<path d="M8 5l11 7-11 7z"/>';$("#bPlay").setAttribute("aria-label",S.playing?"Pauză":"Pornește animația");
 if(S.playing){if(S.t>=MAXT-.1)setT(MINT);let last=performance.now(),out=S.ppy>17.5; // sub un an pe secundă: axa revine lin la ani
  const step=now=>{if(!S.playing)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(out){S.ppy=Math.max(3,S.ppy*Math.exp(-dt*12));if(S.ppy===3){out=false;ls.set("ppy",3)}}setT(S.t+dt*S.speed*17.5/S.ppy);if(S.t>=MAXT){play();return}requestAnimationFrame(step)};requestAnimationFrame(step)}}
$("#bPlay").onclick=play;
$("#spd").onclick=()=>{S.speed=S.speed===1?2:S.speed===2?4:S.speed===4?.5:1;$("#spd").textContent=(S.speed===.5?"½":S.speed)+"×"};
$("#bToday").onclick=()=>{const d=new Date();tweenT(fracT(d.getFullYear(),d.getMonth()+1,d.getDate()))};
function minLinks(){return S.ppy<1.5?45:S.ppy<6?28:S.ppy<30?14:0}
function stepEvent(dir){if(S.view==="atlas"){const y=yKey(),cur=curChange();const m=dir>0?CHG.find(v=>v>y):[...CHG].reverse().find(v=>cur==null?v<y:v<cur);if(m!=null)tweenT(m+.5);return}const ml=minLinks();let i=dir>0?lowerT(S.t+1e-6):lowerT(S.t-1e-6)-1;
 while(i>=0&&i<EV.length){const e=EV[i];if(S.filt.has(e.cat)&&e.links>=ml&&e!==S.sel){openItem(e,true);return}i+=dir}}
$("#bPrev").onclick=()=>stepEvent(-1);$("#bNext").onclick=()=>stepEvent(1);

/* ---------- timeline ---------- */
const tl=$("#tl"),tlw=$("#tlw");
function ticks(t0,t1){const out=[];const ppy=S.ppy;
 if(ppy>=365*20){const dStep=ppy/372>=60?1:ppy/372>=28?2:5;for(let m=Math.floor(t0*12)-1;m<=Math.ceil(t1*12);m++){const y=Math.floor(m/12),mo=m-y*12;for(let d=1;d<=monthDays(y,mo+1);d+=dStep){const t=fracT(y,mo+1,d);if(t<t0||t>t1)continue;out.push({t,l:d===1?`${d} ${L.mon[mo]} ${y!==yOf(S.t)?fmtY(y):""}`.trim():String(d),maj:d===1})}}return out}
 if(ppy>=12*42){const ms=ppy/12>=60?1:3;for(let m=Math.floor(t0*12);m<=Math.ceil(t1*12);m++){const y=Math.floor(m/12),mo=m-y*12;if(mo%ms)continue;const t=y+mo/12;if(t===0)continue;out.push({t,l:mo===0?fmtY(yOf(t+.01)):L.mon[mo],maj:mo===0})}return out}
 const st=[1,2,5,10,20,50,100,200,500,1000].find(s=>s*ppy>=74)||1000;for(let t=Math.ceil(t0/st)*st;t<=t1;t+=st){if(t===0||t<MINT)continue;out.push({t,l:fmtY(t),maj:t%(st*5)===0})}return out}
function packRows(items,x,Wt,maxR,labelOut){const rows=[];const out=[];
 for(const s of items){const a=x(s.s),b=x(s.e+1),tw=nm(s).length*7.6+16;const inside=b-a>tw;const end=inside?b:Math.min(b+tw+4,a+Math.max(b-a,0)+tw+4);
  let r=rows.findIndex(e=>e<a-3);if(r<0){if(rows.length>=maxR)continue;r=rows.length;rows.push(0)}rows[r]=Math.max(b,labelOut&&!inside?end:b);out.push({s,a,b,r,inside})}
 return{out,n:rows.length}}
function drawTL(){if(!S.theme)return;const Wt=tlw.clientWidth;if(!Wt)return;
 const x=t=>Wt/2+(t-S.t)*S.ppy,t0=S.t-Wt/2/S.ppy,t1=S.t+Wt/2/S.ppy,line=css("--line"),panel=css("--panel");let h="",Y=26;
 for(const k of ticks(t0,t1)){const X=x(k.t);h+=`<line x1="${X}" x2="${X}" y1="${k.maj?0:4}" y2="2000" stroke="${line}" ${k.maj?"":'stroke-dasharray="2 4"'}/><text class="${k.maj?"axm":"ax"}" x="${X+4}" y="15">${esc(k.l)}</text>`}
 if(S.view==="atlas"){const cc=curChange();let lx=-99;for(const m of CHG){if(m<t0||m>t1)continue;const X=x(m+.5),on=m===cc;if(!on&&X-lx<16)continue;lx=X;h+=`<rect x="${X-5}" y="21" width="10" height="10" rx="2" transform="rotate(45 ${X} 26)" fill="${on?css("--acc"):panel}" stroke="${css("--acc")}" stroke-width="1.6"><title>${esc(L.borders+" "+fmtY(m))}</title></rect>`}Y+=14}
 else{h+=`<text class="gl" x="10" y="${Y+12}">${L.grp.ev}</text>`;Y+=18;
 // evenimente: câte unul pe 7px, cel mai cunoscut
 const bk=new Map();const i0=lowerT(t0-1),i1=lowerT(t1+1);for(let i=i0;i<i1;i++){const e=EV[i];if(!S.filt.has(e.cat))continue;const X=x(e.t),c=Math.round(X/7);const o=bk.get(c);if(!o||o.links<e.links)bk.set(c,e)}
 for(const e of bk.values()){const on=e===S.sel;h+=`<circle class="ev" data-id="${e.id}" cx="${x(e.t)}" cy="${Y+8}" r="${on?7:Math.min(6,3.2+e.links/40)}" fill="${CATC[e.cat]}" stroke="${on?css("--acc"):panel}" stroke-width="${on?2.5:1.5}"><title>${esc(nm(e)+" · "+fmtShort(e))}</title></circle>`}
 if(S.sel&&S.sel.k==="ev"&&!bk.has(Math.round(x(S.sel.t)/7))&&S.sel.t>t0&&S.sel.t<t1)h+=`<circle class="ev" data-id="${S.sel.id}" cx="${x(S.sel.t)}" cy="${Y+8}" r="7" fill="${CATC[S.sel.cat]}" stroke="${css("--acc")}" stroke-width="2.5"/>`;
 Y+=26}
 const rl=S.view==="atlas"&&S.selState&&S.selRul&&S.selRul.n===S.selState?[["rul",S.selRul.list,2]]:[];
 const groups=S.view==="atlas"&&(S.layer==="rel"||S.layer==="scr")?[["rel",S.layer==="scr"?SSP:RSP,12]]:S.view==="atlas"?[...rl,["pol",SP,8],["idea",SP,2]]:[["war",SP,4],["pol",SP,4],["idea",SP,2],["ppl",PP,5]];
 for(const [gk,src,maxR] of groups){const items=src.filter(s=>s.g===gk&&s.e>=t0&&s.s<=t1&&(gk!=="ppl"||s.links>=(S.ppy<1?120:S.ppy<4?70:S.ppy<15?45:0))).sort((a,b)=>b.links-a.links);
  if(gk==="pol"&&S.view==="atlas")items.sort((a,b)=>((b.s<=S.t&&b.e>=S.t)-(a.s<=S.t&&a.e>=S.t))||b.links-a.links);
  if(gk==="rel")items.sort((a,b)=>((b.s<=S.t&&b.e>=S.t)-(a.s<=S.t&&a.e>=S.t))||b.links-a.links||a.s-b.s);
  const pk=packRows(items,x,Wt,maxR,true);if(!pk.n&&gk!=="war"&&gk!=="pol")continue;
  h+=`<text class="gl" x="10" y="${Y+12}">${gk==="rel"&&S.layer==="scr"?(S.lang==="ro"?"ALFABETE":"ALPHABETS"):L.grp[gk]}</text>`;Y+=18;
  for(const o of pk.out){if(gk!=="rul"&&gk!=="rel")queueTr(o.s);const s=o.s,c=gk==="rul"?css("--acc"):gk==="rel"?s.c:gk==="ppl"?"#B0782A":CATC[s.cat]||"#888",on=S.sel===s,yy=Y+o.r*(gk==="rel"?20:26),a=Math.max(o.a,-6),b=Math.min(o.b,Wt+6),w=Math.max(5,b-a);
   const op=on?1:S.theme==="dark"?.5:.26;
   h+=`<rect class="bar" data-id="${s.id}" x="${a}" y="${yy}" width="${w}" height="${gk==="rel"?17:22}" rx="${gk==="rel"?6:8}" fill="${c}" fill-opacity="${op}" stroke="${on?css("--acc"):c}" stroke-opacity="${on?1:.55}" stroke-width="${on?2:1}"><title>${esc(nm(s)+" · "+fmtShort(s))}</title></rect>`;
   const tw=nm(s).length*7.6+16;let tx=o.inside?Math.max(a,2)+8:b+5;if(o.inside&&b-tx<tw-8)tx=b-tw+8;if(o.inside&&tx<a+2)continue;if(o.inside||tx<Wt-20)h+=`<text x="${tx}" y="${yy+(gk==="rel"?13:16)}" style="pointer-events:none;font-weight:550;${gk==="rel"?"font-size:12px":""}">${esc(nm(s))}</text>`}
  Y+=Math.max(pk.n,1)*(gk==="rel"?20:26)+8}
 tl.setAttribute("height",Y);tl.innerHTML=h}
/* interacțiune timeline: trage, ciupește, rotiță, atinge */
const ptrs=new Map();let drag=null;
tl.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse"&&e.button!==0)return;ptrs.set(e.pointerId,e.clientX);tl.setPointerCapture(e.pointerId);
 if(ptrs.size===1)drag={x:e.clientX,y:e.clientY,t0:performance.now(),my:0,t:S.t,mv:0,id:e.target.dataset?e.target.dataset.id:null,pd:0,pp:S.ppy,vx:0,lt:performance.now(),lx:e.clientX,vert:false};else if(drag){drag.pd=0;drag.mv=99}});
tl.addEventListener("pointermove",e=>{if(!drag||!ptrs.has(e.pointerId))return;ptrs.set(e.pointerId,e.clientX);
 if(ptrs.size>=2){const [a,b]=[...ptrs.values()];const d=Math.abs(a-b)+1;if(!drag.pd){if(S.playing)play();drag.pd=d;drag.pp=S.ppy}else{S.ppy=clamp(drag.pp*d/drag.pd,.04,365*60);ls.set("ppy",S.ppy);setT(S.t)}return}
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.my=Math.max(drag.my,Math.abs(dy));if(!drag.mv&&Math.abs(dy)>8&&Math.abs(dy)>Math.abs(dx)){drag.vert=true}if(drag.vert)return;
 drag.mv=Math.max(drag.mv,Math.abs(dx));if(drag.mv>5){if(S.playing)play();const now=performance.now();drag.vx=(e.clientX-drag.lx)/Math.max(1,now-drag.lt);drag.lx=e.clientX;drag.lt=now;setT(drag.t-dx/S.ppy)}});
function upPtr(e){ptrs.delete(e.pointerId);if(!drag)return;if(ptrs.size)return;
 const tap=e.type==="pointerup"&&drag.mv<8&&drag.my<8&&!drag.vert&&performance.now()-drag.t0<400;
 if(tap&&drag.id){if(drag.id.startsWith("rs:")){openRel(drag.id.slice(3).startsWith("m_")||/^[sa]_/.test(drag.id.slice(3))?drag.id.slice(3):(RELF[drag.id.slice(3)]||[])[0])}else if(drag.id.startsWith("rl:")){const r=S.selRul&&S.selRul.list[+drag.id.slice(3)];if(r)openRuler(r)}else{const o=BYID.get(drag.id);if(o)openItem(o,true)}}
 else if(drag.mv>5&&Math.abs(drag.vx)>.25&&!drag.vert){let v=drag.vx;const run=()=>{v*=.94;if(Math.abs(v)<.02)return;setT(S.t-v*16/S.ppy);requestAnimationFrame(run)};requestAnimationFrame(run)}
 drag=null}
tl.addEventListener("pointerup",upPtr);tl.addEventListener("pointercancel",upPtr);
tlw.addEventListener("wheel",e=>{if(Math.abs(e.deltaX)>Math.abs(e.deltaY)){e.preventDefault();setT(S.t+e.deltaX/S.ppy);return}
 if(e.shiftKey)return;e.preventDefault();if(S.playing)play();S.ppy=clamp(S.ppy*Math.exp(-e.deltaY*.0018),.04,365*60);ls.set("ppy",S.ppy);setT(S.t)},{passive:false});
document.addEventListener("keydown",e=>{if(!compareBox.hidden){if(e.key==="Escape")closeOv();return}if(e.target.closest("input"))return;
 if(RT){
  if(e.key==="ArrowLeft")$("#rtP").click();
  if(e.key==="ArrowRight")$("#rtF").click();
  if(e.key==="Escape")window.chronosBack();
  return;
 }
 const st=S.ppy>=12*40?1/12:1;
 if(e.key==="ArrowLeft")setT(S.t-(e.shiftKey?10:1)*st);else if(e.key==="ArrowRight")setT(S.t+(e.shiftKey?10:1)*st);else if(e.key==="Escape")window.chronosBack();else if(e.key==="/"){e.preventDefault();openSearch()}else if(e.key===" "){e.preventDefault();play()}});


/* =====================================================================
   TRADUCERE EN → RO (pe telefon, prin serverul nativ)
   ===================================================================== */
const TR={ready:false,busy:false,q:new Map(),t:0,done:new Set()};
const cap=t=>t?t.charAt(0).toUpperCase()+t.slice(1):t;
function canTr(){return S.lang==="ro"&&(S.native?S.tr:true)}
/* în browser (fără ML Kit): traducere online Wikimedia MinT, cu memorare locală */
const MT=new Map();const mtKey=t=>"mt1:"+hash(t)+":"+t.length;
function mtGet(t){if(MT.has(t))return MT.get(t);try{const v=localStorage.getItem(mtKey(t));if(v){MT.set(t,v);return v}}catch(e){}return null}
function mtPut(t,v){MT.set(t,v);try{localStorage.setItem(mtKey(t),v)}catch(e){}}
async function mtOne(t){try{const r=await fetch("https://translate.wmcloud.org/api/translate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({source_language:"en",target_language:"ro",format:"text",content:t})});const j=await r.json();return j.translation||null}catch(e){return null}}
async function mtWeb(texts){const out=texts.map(mtGet),need=[...new Set(texts.filter((t,i)=>out[i]==null&&t))];
 if(need.length){try{const html="<div>"+need.map((t,i)=>`<p id="t${i}">${esc(t)}</p>`).join("")+"</div>";
   const r=await fetch("https://cxserver.wikimedia.org/v2/translate/en/ro/MinT",{method:"POST",body:new URLSearchParams({html})});const j=await r.json();
   const doc=new DOMParser().parseFromString(j.contents||"","text/html");need.forEach((t,i)=>{const el=doc.getElementById("t"+i);const v=el&&el.textContent.trim();if(v)mtPut(t,v)})}catch(e){}
  for(const t of need)if(!MT.has(t)){const v=await mtOne(t);if(v)mtPut(t,v)}}
 return texts.map(t=>t?mtGet(t):null)}
function queueTr(o){if(!canTr()||!o||!o.id||o.trd||TR.q.has(o.id)||TR.done.has(o.id))return;if(!(o.roIsEn||(o.k==="ev"&&!o.dro&&o.den)||(o.k==="sp"&&o.desc&&/^[\x00-\x7F]*$/.test(o.desc))))return;TR.q.set(o.id,o);clearTimeout(TR.t);TR.t=setTimeout(flushTr,250)}
async function flushTr(){const items=[...TR.q.values()].slice(0,25);items.forEach(o=>TR.q.delete(o.id));if(!items.length)return;
 const texts=[],map=[];for(const o of items){if(o.roIsEn&&o.en){map.push([o,"ro",texts.length]);texts.push(o.en)}if(o.k==="ev"&&!o.dro&&o.den){map.push([o,"dro",texts.length]);texts.push(o.den)}if(o.k==="sp"&&o.desc&&/^[\x00-\x7F]*$/.test(o.desc)){map.push([o,"desc",texts.length]);texts.push(o.desc)}}
 items.forEach(o=>TR.done.add(o.id));
 try{const r=S.native?await (await fetch("/api/translate",{method:"POST",body:JSON.stringify({t:texts})})).json():{ready:true,t:await mtWeb(texts)};TR.ready=!!r.ready;TR.busy=!!r.busy;
  if(r.ready){for(const [o,f,i] of map){const v=r.t[i];if(v){if(f==="ro"){o.ro=v;o.roIsEn=false}else o[f]=v}o.trd=true}refreshTexts(items)}
  else{items.forEach(o=>TR.done.delete(o.id));setTimeout(()=>items.forEach(queueTr),15000)}}catch(e){}
 if(TR.q.size)TR.t=setTimeout(flushTr,120)}
function refreshTexts(items){for(const o of items){const el=cardEls.get(o.id);if(el){el.remove();cardEls.delete(o.id)}
 document.querySelectorAll(`.fi[data-id="${o.id}"]`).forEach(b=>{b.querySelector("strong").textContent=nm(o);const p=b.querySelector("p");if(o.dro){if(p)p.textContent=cap(o.dro);else b.querySelector(".ft").insertAdjacentHTML("beforeend",`<p>${esc(cap(o.dro))}</p>`)}});
 document.querySelectorAll(`.ri[data-id="${o.id}"] span`).forEach(sp=>sp.textContent=nm(o));
 if(S.sel===o&&!sheet.hidden)$("#shTitle").textContent=nm(o)}schedule()}
async function trText(text){if(!canTr()||!text)return null;try{const r=S.native?await (await fetch("/api/translate",{method:"POST",body:JSON.stringify({t:[text]})})).json():{ready:true,t:await mtWeb([text])};TR.ready=!!r.ready;TR.busy=!!r.busy;return r.ready?r.t[0]:null}catch(e){return null}}
async function trStatus(){if(!S.native)return;try{const j=await api("/api/translate/status");TR.ready=!!j.ready;TR.busy=!!j.busy;TR.err=j.error||""}catch(e){}}
/* =====================================================================
   DETALII
   ===================================================================== */
const sheet=$("#sheet");
function showSheet(meta,title,body){sheet.classList.toggle("ancient",!!S.sel?.ancient);$("#shMeta").innerHTML=meta;$("#shTitle").textContent=title;$("#shBody").innerHTML=body;sheet.hidden=false;$("#shBody").scrollTop=0}
let shH=0,shT=0;
new ResizeObserver(()=>{const h=sheet.offsetHeight;if(!S.fitF||sheet.hidden||Math.abs(h-shH)<40){shH=h;return}shH=h;clearTimeout(shT);shT=setTimeout(()=>{if(S.fitF&&!sheet.hidden)fitFeature(S.fitF)},250)}).observe(sheet);
async function setRelMap(on){if(on&&!RELP){const [a,b]=await Promise.all([jget("data/rel_modern.json"),jget("data/polity_rel.json")]);RELP={...(a||{}),...(b||{})}}if(on)await loadRBF();S.relMap=on;relHi=null;paint()}
let SCRD=null,SSP=[],SCRF=null;async function loadScr(){if(SCRD)return;let D=await jget("data/scripts.json"),m=await jget("maps/scr.json");if(D&&(!m||m.features.length!==D.g.length)){delete XD["maps/scr.json"];m=await jget("maps/scr.json")}if(!D||!m||m.features.length!==D.g.length){toast(S.lang==="ro"?"Nu s-au putut încărca alfabetele – reîncearcă":"Could not load alphabets – try again");throw new Error("scr")}SCRD=D;{SCRF=m.features}{const st=document.createElement("style");st.textContent=SCRD.s.filter(x=>x.f).map(x=>`@font-face{font-family:${x.f};src:url(fonts/${x.f}.woff) format("woff");font-display:swap}`).join("");document.head.appendChild(st)}for(const x of SCRD.s){RELC[x.id]=x.c;SSP.push({id:"rs:"+x.id,k:"rs",g:"rel",s:x.s,e:x.e,alive:x.e>=2026,ro:x.ro,en:x.en,c:x.c,links:5})}}
/* ---------- TRASEE ---------- */
const RTX={ro:{t:"Trasee istorice",s:"Povești pe hartă, pas cu pas",b:"‹ Înapoi",n:"Înainte ›",d:"Gata",steps:n=>n+" pași",of:(i,n)=>`${i} din ${n}`,wiki:"Wikipedia",appr:"Reconstrucție cartografică aproximativă.",err:"Nu s-a putut încărca traseul – reîncearcă"},en:{t:"Historical routes",s:"Stories on the map, step by step",b:"‹ Back",n:"Next ›",d:"Done",steps:n=>n+" steps",of:(i,n)=>`${i} of ${n}`,wiki:"Wikipedia",appr:"Approximate historical reconstruction.",err:"Could not load the route – try again"}};
const RX=()=>RTX[S.lang]||RTX.ro;
let RT=null;
const yLab=y=>{const f=Math.floor(y);return f<0?`${-f} ${S.lang==="ro"?"î.Hr.":"BCE"}`:`${f}`};
const rtPeriod=(a,b)=>{if(!Number.isFinite(a)||!Number.isFinite(b))return "—";const x=Math.floor(a),y=Math.floor(b);if(x===y)return yLab(x);return x<0&&y<0?`${-x}–${-y} ${S.lang==="ro"?"î.Hr.":"BCE"}`:x>=0&&y>=0?`${x}–${y}`:`${yLab(x)}–${yLab(y)}`};
const rtOrder=(a,b)=>(Number.isFinite(a.y0)?a.y0:Infinity)-(Number.isFinite(b.y0)?b.y0:Infinity)||(Number.isFinite(a.y1)?a.y1:Infinity)-(Number.isFinite(b.y1)?b.y1:Infinity);
const RTC={r:"#B3261E",b:"#1F5FA8",g:"#4F7A2E",o:"#B26A00"};
const rtEll=(e,n=40)=>{const [x,y,rx,ry,rot]=e,t=(rot||0)*Math.PI/180,c=Math.cos(t),s=Math.sin(t),k=Math.cos(y*Math.PI/180)||1,o=[];for(let i=0;i<n;i++){const a=i/n*2*Math.PI,u=rx*Math.cos(a),v=ry*Math.sin(a);o.push([x+(u*c-v*s)/k,y+(u*s+v*c)])}return o};
const RTFC={};
function rtFeat(spec){const [n,y]=spec.split("|"),yy=+y,k=n+"|"+yy;if(k in RTFC)return RTFC[k];return null}
async function rtLoad(st){const need=[];for(const z of st.zn||[])if(z[1]==="f"||z[1]==="fo")need.push(z[2]);
 await Promise.all(need.map(async sp=>{const [n,y]=sp.split("|"),yy=+y,k=n+"|"+yy;if(k in RTFC)return;const fs=await loadMap(Math.floor(yy/100));if(fs)RTFC[k]=fs.find(f=>f.properties.NAME===n&&f.properties.from<=yy&&yy<=f.properties.to)||null}));schedule()}
const rtZPts=z=>z[1]==="e"?rtEll(z[2]):z[1]==="p"?z[2]:[];
function drawRT(){const g=$("#rtg");if(!g)return;if(!RT){if(g.firstChild)g.textContent="";return}
 const st=RT.r.steps[RT.i];let h="",h2="";const ln=d3.line().curve(d3.curveCatmullRom.alpha(.5)),lz=d3.line().curve(d3.curveCatmullRomClosed.alpha(.5)),lp=d3.line();
 const gp=d3.geoPath(proj()),tf=S.mode==="2d"?zt.toString():"";let fz="";
 for(const z of st.zn||[]){if(z[1]!=="f"&&z[1]!=="fo")continue;const f=rtFeat(z[2]);if(!f)continue;const col=RTC[z[0]]||RTC.r,d=gp(f);if(!d)continue;
  fz+=z[1]==="f"?`<path d="${d}" fill="${col}" fill-opacity=".24" stroke="${col}" stroke-width="2" stroke-opacity=".85" vector-effect="non-scaling-stroke"/>`:`<path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="7 5" vector-effect="non-scaling-stroke"/>`;
  if(z[3]){const c=d3.geoCentroid(f),q=scr(c);if(q)h2+=`<text class="rtt rtz" x="${q[0]}" y="${q[1]}" text-anchor="middle" style="fill:${col}">${esc(z[3])}</text>`}}
 if(fz)h+=`<g transform="${tf}">${fz}</g>`;
 for(const z of st.zn||[]){if(z[1]==="f"||z[1]==="fo")continue;const pts=rtZPts(z).map(scr);if(pts.some(q=>!q))continue;const col=RTC[z[0]]||RTC.r;
  h+=`<path d="${lp(pts)}Z" class="${z[4]?"rtpz":""}" fill="${col}" fill-opacity="${z[4]?".3":".2"}" stroke="${col}" stroke-width="${z[4]?3:2}" stroke-opacity=".9"/>`;
  if(z[3]){const xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]);h+=`<text class="rtt rtz" x="${(Math.min(...xs)+Math.max(...xs))/2}" y="${(Math.min(...ys)+Math.max(...ys))/2}" text-anchor="middle" style="fill:${col}">${esc(z[3])}</text>`}}
 for(const f of st.fr||[]){const pts=f[1].map(scr);if(pts.some(q=>!q))continue;const col=RTC[f[0]]||RTC.r,d=ln(pts);
  h+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="7" stroke-opacity=".85" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="1 6"/>`;
  if(f[2]){const m=pts[pts.length>>1];h+=`<text class="rtt" x="${m[0]+8}" y="${m[1]-8}" style="fill:${col}">${esc(f[2])}</text>`}}
 if(RT.go){const el=(performance.now()-RT.t0)/1000;let ai=0;for(const a of st.ar||[]){const pts=a[1].map(scr);if(pts.some(p=>!p))continue;
  const col=RTC[a[0]]||RTC.r,d=ln(pts),dl=ai*.35-el,n=pts.length,p1=pts[n-2],p2_=pts[n-1],ang=Math.atan2(p2_[1]-p1[1],p2_[0]-p1[0]),hs=15;ai++;
  const hd=[[0,0],[-hs,-hs*.55],[-hs*.7,0],[-hs,hs*.55]].map(q=>[p2_[0]+q[0]*Math.cos(ang)-q[1]*Math.sin(ang),p2_[1]+q[0]*Math.sin(ang)+q[1]*Math.cos(ang)].join(",")).join(" ");
  h+=`<path d="${d}" pathLength="1" class="rtg" style="stroke:#fff;stroke-width:9;stroke-opacity:.8;animation-delay:${dl}s"/><path d="${d}" pathLength="1" class="rtg" style="stroke:${col};stroke-width:5;animation-delay:${dl}s"/><polygon points="${hd}" class="rth" fill="${col}" stroke="#fff" stroke-width="1.5" style="animation-delay:${dl+1.35}s"/>`;
  if(a[2]){const m=pts[n>>1],q=n%2?m:[(m[0]+pts[(n>>1)-1][0])/2,(m[1]+pts[(n>>1)-1][1])/2];h2+=`<text class="rtt rth" x="${q[0]+8}" y="${q[1]-10}" style="fill:${col};animation-delay:${dl+.9}s">${esc(a[2])}</text>`}}}
 for(const m of st.mk||[]){const p=scr([m[0],m[1]]);if(!p)continue;const left=m[3]==="left";h+=`<circle class="rtring" cx="${p[0]}" cy="${p[1]}" r="7"/><circle class="rtd" cx="${p[0]}" cy="${p[1]}" r="6"/><text class="rtt" x="${p[0]+(left?-10:10)}" y="${p[1]+4}" text-anchor="${left?"end":"start"}">${esc(m[2]||"")}</text>`}
 g.innerHTML=h+h2;
 if(RT.go&&!CG.d)placeRouteLabels(g);
}
// Keep labels inside the map and clear of other labels and city markers.
function placeRouteLabels(g){
 const occupied=[...g.querySelectorAll(".rtd")].map(el=>{
  const {x,y,width,height}=el.getBBox();return [x-2,y-2,x+width+2,y+height+2];
 });
 const labels=[...g.querySelectorAll("text")].map(el=>[el,el.getBBox()]);
 for(const [el,b] of labels){
  if(!b.width)continue;
  if(b.x>W+12||b.x+b.width< -12||b.y>H||b.y+b.height<0||b.width>W-12){
   el.remove();continue;
  }
  let placed=false;
  const x=clamp(b.x,6,W-b.width-6);
  for(const delta of [0,-19,19,-38,38,-57,57]){
   const y=clamp(b.y+delta,6,H-b.height-6),box=[x-2,y-2,x+b.width+2,y+b.height+2];
   if(hit(box,occupied))continue;
   placed=true;occupied.push(box);el.setAttribute("transform",`translate(${x-b.x},${y-b.y})`);break;
  }
  if(!placed&&el.matches(".rtz,.rth"))el.remove();
 }
}
const RTeras=[["ancient","Antichitate","Antiquity"],["medieval","Evul Mediu","Middle Ages"],["early","Epoca modernă timpurie","Early modern period"],["modern","Epoca modernă","Modern period"],["contemporary","Epoca contemporană","Contemporary period"],["other","Alte trasee","Other routes"]];
const rtEra=y=>!Number.isFinite(y)?"other":y<476?"ancient":y<1500?"medieval":y<1789?"early":y<1914?"modern":"contemporary";
const rtFold=new Map();
const rtCard=(r,R)=>`<button class="xc rtc" data-rt="${esc(r.id)}"><span class="rtyears">${esc(rtPeriod(r.y0,r.y1))}</span><span class="rtname"><b>${esc(S.lang==="ro"?r.ro:r.en)}</b><small>${esc(S.lang==="ro"?r.dro:r.den)} · ${esc(R.steps(r.n))}</small></span></button>`;
function rtResume(idx){
 const last=ls.get("reading",null),r=idx.find(r=>r.id===last?.id);
 if(!r||!Number.isInteger(last.i)||last.i<0||last.i>=r.n)return "";
 return `<button class="resume" data-rt="${esc(r.id)}" data-index="${last.i}">
  <small>${localText("Continuă","Continue")} · ${RX().of(last.i+1,r.n)}</small>
  <b>${esc(nm(r))}</b><span>${esc(last[S.lang]||"")}</span>
  <progress value="${last.i+1}" max="${r.n}"></progress></button>`;
}
function rtSources(r){
 const urls=(r.sources||[]).filter(u=>/^https:\/\/[^/]+\//.test(u));
 if(!urls.length)return "";
 return `<details class="refs"><summary>${localText("Sursele traseului","Route sources")}</summary>`+
 urls.map((u,i)=>{const url=new URL(u);
 return `<a data-ext href="${esc(u)}">${i+1}. ${esc(url.hostname.replace(/^www\./,""))} ↗</a>`}).join("")+"</details>";
}
function rtCatalog(idx,R){const groups=new Map(RTeras.map(([k])=>[k,[]]));for(const r of [...idx].sort(rtOrder))groups.get(rtEra(r.y0)).push(r);
 return RTeras.filter(([k])=>groups.get(k).length).map(([k,ro,en])=>{const rows=groups.get(k),opened=rtFold.has(k)?rtFold.get(k):k==="ancient";return `<details class="rtera" data-era="${k}"${opened?" open":""}><summary><span>${esc(S.lang==="ro"?ro:en)}</span><span class="rtcount">${rows.length}</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></summary><div class="rtitems">${rows.map(r=>rtCard(r,R)).join("")}</div></details>`}).join("")}
async function openRtList(){const R=RX(),idx=await jget("data/trasee/index.json"),body=$("#rtB");$("#rtHT").textContent=R.t;body.querySelectorAll("details[data-era]").forEach(d=>rtFold.set(d.dataset.era,d.open));body.innerHTML=Array.isArray(idx)&&idx.length?rtResume(idx)+rtCatalog(idx,R):`<p class="note">${esc(R.err)}</p>`;openOv("ovRt")}
async function startRoute(id,index=0,resume=false){const R=RX(),r=await jget("data/trasee/"+id+".json");if(!r){toast(R.err);return}
 if(S.layer!=="state")await setLayer("state");
 if(S.playing)play();closeSheet();
 if(S.view!=="atlas")setView("atlas",true);
 RT={r,i:0};document.body.classList.add("rt-on");$("#rtbar").hidden=false;
 if(resume){
  const last=ls.get("reading",null);
  const pos=r.steps.findIndex(st=>last?.w?st.w===last.w:st.ro.t===last?.ro);
  if(pos>=0)index=pos;
 }
 size();rtStep(index)}
function rtFit(st){if(st.fit&&S.mode==="2d"){const bounds=[...st.fit,...(st.mk||[])].map(p=>p2([p[0],p[1]]));
 const [x0,x1]=d3.extent(bounds,p=>p[0]),[y0,y1]=d3.extent(bounds,p=>p[1]),aw=W,ah=H,k=clamp(Math.min(aw*.85/Math.max(x1-x0,1),ah*.85/Math.max(y1-y0,1)),1.2,30),c=p2.invert([(x0+x1)/2,(y0+y1)/2]);return [c[0],c[1],k]}const pts=[];(st.mk||[]).forEach(m=>pts.push([m[0],m[1]]));(st.ar||[]).forEach(a=>a[1].forEach(q=>pts.push(q)));(st.zn||[]).forEach(z=>rtZPts(z).forEach(q=>pts.push(q)));(st.fr||[]).forEach(f=>f[1].forEach(q=>pts.push(q)));if(!pts.length||S.mode!=="2d")return null;
 const ps=pts.map(q=>p2(q)),xs=ps.map(q=>q[0]),ys=ps.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 if(x1-x0<1.5&&y1-y0<1.5)return null;const aw=W,ah=H;
 const k=clamp(Math.min(aw*.7/Math.max(x1-x0,1),ah*.7/Math.max(y1-y0,1)),2,30),c=p2.invert([(x0+x1)/2,(y0+y1)/2]);return [c[0],c[1],k]}
const rtEst=(r,i)=>r.id==="ottoman"&&[0,3].includes(i),rtDate=(r,i)=>(rtEst(r,i)?"≈ ":"")+yLab(r.steps[i].y);
function rtStep(i){if(!RT)return;const R=RX(),r=RT.r,n=r.steps.length;i=clamp(i,0,n-1);RT.i=i;const st=r.steps[i],tx=st[S.lang]||st.ro;
 const estimated=rtEst(r,i);
 const dateLabel=rtDate(r,i);
 ls.set("reading",{id:r.id,i,w:st.w,ro:st.ro.t,en:st.en?.t||st.ro.t});
 $("#rtT").textContent=tx.t;$("#rtN").textContent=`${dateLabel} · ${R.of(i+1,n)}`;$("#rtPg").style.width=((i+1)/n*100)+"%";
 $("#rtP").textContent=R.b;$("#rtP").disabled=i===0;$("#rtF").textContent=i===n-1?R.d:R.n;
 showSheet(`<span style="color:var(--acc)">${esc(S.lang==="ro"?r.ro:r.en)}</span><span style="color:var(--mut)">· ${esc(dateLabel)}</span>`,tx.t,
  `<p class="rtx">${esc(tx.x)}</p><div class="acts"><a class="act" data-ext href="${esc(wikiLink({ten:st.w},st.w))}">${ICO(IC.ext)}${R.wiki}</a></div>${estimated?"":worldContext(Math.floor(st.y),st.ll)}${rtSources(r)}${(st.zn||st.fr||st.ar)?`<p class="note">${esc(R.appr)}</p>`:""}`);
 d3.interrupt(document.documentElement,"time");setT(st.y);
 RT.go=false;rtLoad(st);clearTimeout(RT.timer);
 RT.timer=setTimeout(()=>{if(RT&&RT.i===i){RT.go=true;RT.t0=performance.now();schedule()}},850);
 frameStep(st)}
function frameStep(st){const f=rtFit(st);if(f)flyTo(f[0],f[1],f[2]);else flyTo(st.ll[0],st.ll[1],st.k*2.4);schedule()}
function exitRoute(){if(!RT)return;clearTimeout(RT.timer);RT=null;for(const k of Object.keys(RTFC))delete RTFC[k];svg.interrupt();schedule();document.body.classList.remove("rt-on");$("#rtbar").hidden=true;closeSheet();size()}
$("#bRt").onclick=openRtList;$("#bRt").setAttribute("aria-label",RX().t);$("#rtX").setAttribute("aria-label",S.lang==="ro"?"Ieși din traseu":"Exit route");
$("#rtP").onclick=()=>rtStep(RT.i-1);
$("#rtF").onclick=()=>{if(RT.i>=RT.r.steps.length-1){ls.set("reading",null);exitRoute()}else rtStep(RT.i+1)};
$("#rtX").onclick=exitRoute;
/* navigare pe pași: glisare pe bara de progres + swipe orizontal pe card */
{const hit=$("#rtHit"),bar=$("#rtbar");let drag=null;
 const idxAt=x=>{const b=hit.getBoundingClientRect(),n=RT.r.steps.length;return clamp(Math.floor((x-b.left)/b.width*n),0,n-1)};
 const peek=i=>{$("#rtN").textContent=`${rtDate(RT.r,i)} · ${RX().of(i+1,RT.r.steps.length)}`;$("#rtPg").style.width=((i+1)/RT.r.steps.length*100)+"%"};
 hit.addEventListener("pointerdown",e=>{if(!RT)return;drag=e.pointerId;hit.setPointerCapture(e.pointerId);bar.classList.add("drag");peek(idxAt(e.clientX))});
 hit.addEventListener("pointermove",e=>{if(drag===e.pointerId&&RT)peek(idxAt(e.clientX))});
 const end=e=>{if(drag!==e.pointerId)return;drag=null;bar.classList.remove("drag");if(!RT)return;const i=e.type==="pointercancel"?RT.i:idxAt(e.clientX);if(i!==RT.i)rtStep(i);else peek(RT.i)};
 hit.addEventListener("pointerup",end);hit.addEventListener("pointercancel",end);
 let sw=null;
 sheet.addEventListener("touchstart",e=>{sw=RT&&e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
 sheet.addEventListener("touchcancel",()=>{sw=null},{passive:true});
 sheet.addEventListener("touchend",e=>{if(!sw||!RT)return;const t=e.changedTouches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;sw=null;
  if(String(getSelection()).length)return;
  if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.5)return;
  const i=RT.i+(dx<0?1:-1);if(i>=0&&i<RT.r.steps.length)rtStep(i)},{passive:true})}
$("#rtB").addEventListener("click",e=>{const b=e.target.closest("[data-rt]");if(!b)return;closeOv();startRoute(b.dataset.rt,Number(b.dataset.index)||0,b.hasAttribute("data-index"))});
const mapView=()=>S.evOn&&S.layer==="state"?"events":"atlas";
const LAYI={scr:'<path d="M5 19l5-14 5 14M7 14h6M17 9h3M18.5 9v9"/>',state:'<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',rel:'<path d="M12 3v18M7 8h10"/>',myth:'<circle cx="12" cy="7" r="3"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M12 10v3M12 13l-6 2.5M12 13l6 2.5"/>'};
function renderLay(){$("#layT").textContent=L.layT;const st=S.layer==="state";
 $("#layB").innerHTML=`<div class="lay3">${["state","rel",...(S.scrTab?["scr"]:[])].map(k=>`<button data-ly="${k}" aria-pressed="${S.layer===k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LAYI[k]}</svg>${esc(L.lay[k])}</button>`).join("")}</div>`+
 (st?sw("evOn",S.evOn,L.layEv,L.layEvS):"")+sw("modern",S.modern,L.layMod,L.layModS)+
 `<button class="xc" data-lyr="1" style="margin-top:6px"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19a2 2 0 100-4 2 2 0 000 4zM19 9a2 2 0 100-4 2 2 0 000 4zM7 17c6 0 2-10 8-10h2"/></svg></i><span><b>${esc(RX().t)}</b><small>${esc(RX().s)}</small></span></button>`+
 `<button class="xc" data-lyl="1" style="margin-top:6px"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 17l2-9 4 4 2-6 2 6 4-4 2 9zM4 20h16"/></svg></i><span><b>${esc(L.layList)}</b><small>${esc(L.layListS)}</small></span></button>`}
async function setLayer(l){if(l==="scr"){try{await loadScr()}catch(e){if(S.layer==="scr"){S.layer="state";ls.set("layer","state");await setRelMap(false);setView(mapView())}return}}S.layer=l;tlw.scrollTop=0;ls.set("layer",l);await setRelMap(l!=="state");if(l==="rel")toast(L.xp.relHint);setView(mapView());schedule()}
$("#layB").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.ly){setLayer(b.dataset.ly).then(renderLay)}
 else if(b.dataset.sw){const k=b.dataset.sw;if(k==="modern"){toggleModern();b.setAttribute("aria-checked",S.modern);return}S[k]=!S[k];ls.set(k,S[k]?1:0);b.setAttribute("aria-checked",S[k]);if(k==="rulOn"&&S.rulOn)rulers();if(k==="evOn")setView(mapView());schedule()}
 else if(b.dataset.lyr){openRtList()}
 else if(b.dataset.lyl){closeOv();XS.page="rul";XS.from="map";setView("explore")}});
function closeSheet(){if(RT){exitRoute();return}cityPin=null;S.fitF=null;sheet.hidden=true;S.sel=null;S.selState=null;gSt.selectAll("path").classed("on",false);schedule()}
$("#shClose").onclick=closeSheet;
/* glisare în jos pe telefon */
{let sy=null;$("#grab").parentElement.addEventListener("touchstart",e=>{if(e.target.closest(".shb")&&$("#shBody").scrollTop>0)return;sy=e.touches[0].clientY},{passive:true});
 sheet.addEventListener("touchmove",e=>{if(sy==null)return;const d=e.touches[0].clientY-sy;if(d>0)sheet.style.transform=`translateY(${d}px)`},{passive:true});
 sheet.addEventListener("touchend",e=>{if(sy==null)return;const d=e.changedTouches[0].clientY-sy;sheet.style.transform="";sy=null;if(d>110)closeSheet()})}
const wikiTitle=o=>S.lang==="ro"?(o.tro?["ro",o.tro]:o.ten?["en",o.ten]:null):(o.ten?["en",o.ten]:o.tro?["ro",o.tro]:null);
function wikiLink(o,n){const w=wikiTitle(o);if(w)return `https://${w[0]}.wikipedia.org/wiki/${encodeURIComponent(w[1].replace(/ /g,"_"))}`;return `https://${S.lang}.wikipedia.org/w/index.php?search=${encodeURIComponent(n||nm(o))}`}
const wcache=new Map();
async function wikiSummary(o){const w=wikiTitle(o);if(!w)return null;const key=w.join(":");if(wcache.has(key))return wcache.get(key);
 const enc=encodeURIComponent(w[1].replace(/ /g,"_"));const urls=S.native?[`/wiki/${w[0]}/${enc}`]:[`https://${w[0]}.wikipedia.org/api/rest_v1/page/summary/${enc}`];
 for(const u of urls){try{const r=await fetch(u);if(r.ok){const j=await r.json();const res={lang:w[0],text:j.extract,img:j.thumbnail&&j.thumbnail.source,orig:j.originalimage&&j.originalimage.source};wcache.set(key,res);return res}}catch(e){}}return null}
function relItem(o){return `<button class="ri" data-id="${o.id}"><i style="background:${o.k==="pp"?css("--ink2"):CATC[o.cat]}"></i><span>${esc(nm(o))}</span><em>${esc(fmtShort(o))}</em></button>`}
function actions(o,first){const sv=S.saved.has(o.id);return `<div class="acts">${first}<button class="act ${sv?"on":""}" data-a="save" aria-pressed="${sv}">${ICO(IC.bm)}${sv?L.saved:L.save}</button><a class="act" data-ext href="${esc(wikiLink(o))}">${ICO(IC.ext)}${L.wiki}</a></div>`}
function pushRecent(o){S.recent=[o.id,...S.recent.filter(x=>x!==o.id)].slice(0,30);ls.set("recent",S.recent)}
function openItem(o,fly){o.k==="ev"?openEvent(o,fly):openSpan(o)}
function openEvent(e,fly){cityPin=null;S.sel=e;S.selState=null;pushRecent(e);queueTr(e);
 if(Math.abs(S.t-e.t)>.002)tweenT(e.t);
 const ctx=SP.filter(s=>s.s<=e.y&&s.e>=e.y).sort((a,b)=>b.links-a.links).slice(0,4),alive=PP.filter(p=>p.s<=e.y&&p.e>=e.y).sort((a,b)=>b.links-a.links).slice(0,5);
 const i=lowerT(e.t);const near=[];for(let j=Math.max(0,i-40);j<Math.min(EV.length,i+40);j++){const o=EV[j];if(o!==e&&o.links>=12)near.push(o)}near.sort((a,b)=>Math.abs(a.t-e.t)-Math.abs(b.t-e.t));
 const descTxt=(S.lang==="ro"?(e.dro||e.den):(e.den||e.dro))||"";
 showSheet(`<i style="background:${CATC[e.cat]}"></i><span style="color:${CATC[e.cat]}">${L.cat[e.cat]}</span><span style="color:var(--mut)">· ${esc(fmtWhen(e))}</span>`,nm(e),
  `<div id="wk"><div class="skel" style="height:180px;border-radius:14px"></div><div class="skel"></div><div class="skel" style="width:70%"></div></div>
  ${e.win&&e.win.length?`<div class="win"><span>${L.winner}</span><b>${esc(e.win.map(n=>S.lang==="ro"&&window.roState?window.roState(n):n).join(", "))}</b></div>`:""}
  ${actions(e,`<button class="act" data-a="fly">${ICO(IC.pin)}${L.onMap}</button>`)}
  ${worldContext(e.y,located(e)?[e.lon,e.lat]:null,e.id)}
  ${ctx.length?`<div class="secT">${L.ctx.toUpperCase()}</div><div class="rel">${ctx.map(relItem).join("")}</div>`:""}
  ${alive.length?`<div class="secT">${L.alive.toUpperCase()}</div><div class="rel">${alive.map(relItem).join("")}</div>`:""}
  ${near.length?`<div class="secT">${L.near.toUpperCase()}</div><div class="rel">${near.slice(0,5).map(relItem).join("")}</div>`:""}`);
 fillWiki(e,descTxt);if(fly!==false&&e.lat!=null)flyTo(e.lon,e.lat);schedule()}
async function fillWiki(o,fallback){const box=()=>document.getElementById("wk");queueTr(o);const w=await wikiSummary(o);if(S.sel!==o||!box())return;
 const imgSrc=w&&w.img?imgURL(w.img):o.img&&(S.native||navigator.onLine)?imgURL(commons(o.img)):null;const hero=imgSrc?`<img class="hero" alt="" src="${esc(imgSrc)}" onerror="this.remove()">`:"";
 if(w&&w.text){const en=w.lang==="en"&&S.lang==="ro";
  box().innerHTML=`${hero}<p class="desc" id="wkT">${esc(w.text)}</p><p class="src" id="wkS">${en&&canTr()?L.translating:en?L.fromWikiEn+" · EN":L.fromWiki}</p>`;
  if(en&&canTr()){const t=await trText(w.text);if(S.sel!==o||!document.getElementById("wkT"))return;
   if(t){$("#wkT").textContent=t;$("#wkS").textContent=L.translated+" · Wikipedia EN"}else{$("#wkS").textContent=L.trWait.replace(/:$/,"")+"."}}}
 else box().innerHTML=`${hero}${fallback?`<p class="desc">${esc(cap(fallback))}</p>`:""}<p class="src">${esc(L.offline)}</p>`}
/* bară din timeline (stat, imperiu, dinastie): încadrăm pe hartă teritoriul ei, dacă are unul în Cliopatria */
async function focusSpan(s,y){let ix;try{ix=await clioIdx()}catch{CLIO=null;return}const qid="Q"+s.q,en=(s.en||"").toLowerCase();
 const match=f=>f.properties.qid===qid||(en&&f.properties.NAME.toLowerCase()===en);
 const years=[y];for(let c=chunkOf(s.s);c<=chunkOf(s.e);c++)if(c!==chunkOf(y))years.push(c*100+50);
 for(const yy of years){const c=chunkOf(yy);if(!ix.set.has(c))continue;const fs=await loadMap(c);if(!fs)continue;
  const cand=fs.filter(match);if(!cand.length)continue;
  const at=cand.filter(f=>f.properties.from<=y&&y<=f.properties.to);const f=(at.length?at:cand).sort((a,b)=>Math.abs(a.properties.from-y)-Math.abs(b.properties.from-y))[0];
  if(S.sel!==s)return;S.selState=f.properties.NAME;S.fitF=f;gSt.selectAll("path").classed("on",x=>x.properties.NAME===S.selState);fitFeature(f);return}}
function openSpan(s){S.sel=s;pushRecent(s);queueTr(s);const isP=s.k==="pp";
 const inside=[];const i0=lowerT(s.s),i1=lowerT(s.e+1);for(let i=i0;i<i1;i++){const e=EV[i];if(e.links>=15)inside.push(e)}inside.sort((a,b)=>b.links-a.links);
 const mid=isP?s.s+Math.min(35,(s.e-s.s)/2):s.s+.5;if(S.t<s.s||S.t>s.e+1)tweenT(mid);if(!isP)focusSpan(s,S.t<s.s||S.t>s.e+1?Math.floor(mid):yKey());
 showSheet(`<i style="background:${isP?css("--ink2"):CATC[s.cat]}"></i><span>${isP?L.person:s.g==="war"?L.cat.war:s.g==="pol"?L.cat.pol:L.grp.idea.charAt(0)+L.grp.idea.slice(1).toLowerCase()}</span><span style="color:var(--mut)">· ${esc(fmtWhen(s))}${s.ca?"":` (${(s.alive?2026:s.e)-s.s} ${L.years})`}</span>`,nm(s),
  `<div id="wk"><div class="skel" style="height:160px;border-radius:14px"></div><div class="skel"></div></div>
  ${actions(s,`<button class="act" data-a="start">${ICO(IC.clock)}${esc(fmtY(s.s))}</button>`)}
  <div class="secT">${L.during.toUpperCase()}</div>${inside.length?`<div class="rel">${inside.slice(0,10).sort((a,b)=>a.t-b.t).map(relItem).join("")}</div>`:`<p class="note">${L.none}</p>`}`);
 fillWiki(s,s.desc);if(isP&&s.lat!=null)flyTo(s.lon,s.lat);schedule()}
/* încadrează pe hartă cea mai mare bucată a unei entități (deasupra foii de detalii pe telefon) */
function fitFeature(f){const geo=f.geometry;const polys=geo.type==="MultiPolygon"?geo.coordinates:[geo.coordinates];let best=null,ba=-1;
 for(const c of polys){const p={type:"Polygon",coordinates:c};const a=d3.geoArea(p);if(a>ba){ba=a;best=p}}if(!best)return;
 if(S.mode!=="2d"){const c=d3.geoCentroid(best);flyTo(c[0],c[1]);return}
 const [[x0,y0],[x1,y1]]=d3.geoPath(p2).bounds(best);let vh=H*.85,cy=H*.5;
 try{const m=svg.node().getBoundingClientRect(),sh=document.getElementById("sheet");if(sh&&!sh.hidden&&sh.offsetHeight){const st=Math.max(window.innerHeight-sh.offsetHeight-m.top,110);if(st<H){vh=st-20;cy=st/2}}}catch(e){}
 const k=clamp(Math.min(W*.8/Math.max(x1-x0,1),vh*.8/Math.max(y1-y0,1)),1.2,24);const cx=(x0+x1)/2,cyb=(y0+y1)/2;
 svg.transition().duration(750).call(zoom.transform,d3.zoomIdentity.translate(W/2-cx*k,cy-cyb*k).scale(k))}
function openState(d,ll){cityPin=null;const pr=d.properties,n=pr.NAME;if(!n)return;if(pr.qid==="union1600"&&S.layer==="state")return openAncient(byAncient.get("union1600"));if(S.layer==="scr"){const h=scrAt(d);if(h&&openRel(h.k))return;return}if(S.layer==="rel"&&S.relMap){const k=relOf(pr);if(k&&openRel(k))return;toast(L.xp.noRel);return}const nRo=pName(pr);S.selState=n;S.sel=null;gSt.selectAll("path").classed("on",x=>x.properties.NAME===n);
 const roT=PRO[pr.qid]&&PRO[pr.qid][1]||null,fake={ten:pr.wp,tro:roT,en:n,ro:nRo};
 showSheet(`<i style="background:${css("--acc")}"></i><span>${L.entity}</span><span style="color:var(--mut)">· ${esc(fmtY(pr.from))} – ${pr.to>=9999?L.today:esc(fmtY(pr.to))}</span>`,nRo,
  `${ll?historyTools():""}${pr.qid===DACIA?`<p class="note">${esc(dacNote(pr.from))}</p>`:""}${pr.MemberOf&&pName({NAME:pr.MemberOf})!==nRo&&pr.MemberOf!==n?`<p class="desc">${L.partOf}: <b>${esc(S.lang==="ro"&&window.roState?window.roState(pr.MemberOf):pr.MemberOf)}</b></p>`:""}<div id="wk"><div class="skel"></div><div class="skel" style="width:60%"></div></div>
  <div class="acts"><a class="act" data-ext href="${esc(`https://en.wikipedia.org/wiki/${encodeURIComponent(pr.wp.replace(/ /g,"_"))}`)}">${ICO(IC.ext)}Wikipedia</a><a class="act" data-ext href="${esc(roT?`https://ro.wikipedia.org/wiki/${encodeURIComponent(roT.replace(/ /g,"_"))}`:`https://ro.wikipedia.org/w/index.php?search=${encodeURIComponent(nRo)}`)}">${ICO(IC.ext)}Wiki RO</a><button class="act" data-a="close">${ICO(IC.x)}OK</button></div>

  <div id="rl"></div>${relatedAncient(({Q173082:"dac",Q870517:"odris",Q104834466:"client",Q389004:"wall",Q10957559:"mold",Q542165:"dob"})[pr.qid])}<p class="note">${pr.qid===DACIA?`<a data-ext href="https://cetati-dacice.ro/ro/unesco">${localText("Cetățile dacice din Munții Orăștiei","Dacian Fortresses of the Orăștie Mountains")}</a> · UNESCO`:L.stateNote}</p>`);WHO_LL=ll;S.fitF=d;fitFeature(d);loadRulers(pr);
 S.sel=fake;wikiSummary(fake).then(w=>{const b=document.getElementById("wk");if(!b||S.sel!==fake)return;const en=w&&w.lang==="en"&&S.lang==="ro";b.innerHTML=w&&w.text?`${w.img?`<img class="hero" alt="" src="${esc(imgURL(w.img))}" onerror="this.remove()">`:""}<p class="desc" id="wkT">${esc(w.text)}</p><p class="src" id="wkS">${en?(canTr()?L.translating:L.fromWikiEn+" · EN"):"Wikipedia "+w.lang.toUpperCase()}</p>`:"";if(en&&w.text&&canTr())trText(w.text).then(t=>{if(S.sel!==fake||!document.getElementById("wkT"))return;if(t){$("#wkT").textContent=t;$("#wkS").textContent=L.translated+" · Wikipedia EN"}else $("#wkS").textContent=L.trWait.replace(/:$/,"")+"."})});schedule()}
$("#shBody").onclick=e=>{
 const ancientButton=e.target.closest("[data-ancient]");
 if(ancientButton){openAncient(byAncient.get(ancientButton.dataset.ancient));return}
 const ry=e.target.closest(".ri[data-y]");if(ry&&!e.target.closest("a")){const y=+ry.dataset.y;
  if(ry.closest("#rl")&&S.fitF?.properties.qid===DACIA){showDacia(dacKings.find(k=>k[0]===y));return}
  document.querySelectorAll("#territories .ri").forEach(row=>row.classList.toggle("on",row===ry));
  S.fitF=null;tweenT(y+.5);if(WHO_LL)flyTo(...WHO_LL,Math.max(zt.k,5));return}const r=e.target.closest(".ri");if(r){const o=BYID.get(r.dataset.id);if(o){
  const returnTo=RT?{id:RT.r.id,i:RT.i}:null;
  if(RT)exitRoute();S.fitF=null;cityPin=null;openItem(o,true);
  if(returnTo){
   const back=document.createElement("button");
   back.className="btn2";back.textContent=localText("‹ Înapoi la traseu","‹ Back to route");
   back.onclick=()=>startRoute(returnTo.id,returnTo.i);
   $("#shBody").prepend(back);
  }
 }return}
 const a=e.target.closest("[data-a]");if(!a)return;const A=a.dataset.a,o=S.sel;
 if(A==="compare"){openCompare(yKey(),WHO_LL);return}if(A==="who"){beginHistory(WHO_LL);return}if(A==="rst"&&RULF){openState(RULF,RULL);return}if(A==="fly"&&o)flyTo(o.lon,o.lat,Math.max(zt.k,5));if(A==="start"&&o)tweenT(o.s+.5);if(A==="close")closeSheet();
 if(A==="save"&&o){S.saved.has(o.id)?S.saved.delete(o.id):S.saved.add(o.id);ls.set("saved",[...S.saved]);a.classList.toggle("on");a.innerHTML=ICO(IC.bm)+(S.saved.has(o.id)?L.saved:L.save)}};


/* ---------- conducători (Wikidata) ---------- */
const capAt=(L,y)=>{if(typeof L[0]==="number")return L;let b=L.find(c=>(c[2]==null||c[2]<=y)&&(c[3]==null||y<=c[3])&&(c[2]!=null||c[3]!=null));return b||L.find(c=>c[2]==null&&c[3]==null)||L[0]};
let RUL=null,RULD=null,RMETA=null;fetch("data/rulers_meta.json?v="+encodeURIComponent(document.lastModified)).then(r=>r.ok?r.json():null).then(d=>{RMETA=d;schedule()}).catch(()=>{});
// Normalize the display field once per import. Keep original search terms and Wikipedia slugs.
function localizeRulers(rows){
 for(const r of rows){
  const name=window.roRuler?.(r[3],r[4]);
  if(name&&name!==r[3])r[4]=name;
 }
 return rows;
}
const rulers=()=>RUL||(RUL=fetch("data/rulers.json?v="+encodeURIComponent(document.lastModified)).then(r=>r.ok?r.json():{}).catch(()=>({})).then(async d=>{
 await FIXP;for(const q in d)d[q]=fixTerms(d[q],FIX.rul?.[q]);
 for(const rows of Object.values(d))localizeRulers(rows);
 RULD={...d,...roTerms};
 if(dacKings.length)RULD[DACIA]=dacKings;
 schedule();return RULD;
}));
let PPQ=null;
function rulLine(r){return fmtY(r.s)+(r.e0!=null&&r.e0!==r.s?" – "+fmtY(r.e0):"")}
let OFFD=null;const OFFP=fetch("data/offices.json?v="+encodeURIComponent(document.lastModified)).then(r=>r.ok?r.json():[]).then(async d=>{await FIXP;OFFD=d||[];for(const o of OFFD){o.l=fixTerms(o.l,FIX.off?.[o.id]);localizeRulers(o.l)}schedule();return OFFD}).catch(()=>OFFD=[]);
const OFC=new Map();function officeFor(f,y){if(!OFFD||!f)return null;const k=f.properties.qid+"|"+Math.round(y);if(OFC.has(k))return OFC.get(k);let res=null;
 for(const o of OFFD){const ll=OFFLL[o.id];if(!ll||!d3.geoContains(f,ll))continue;if(o.l.some((r,i,A)=>r[0]<=y&&y<=(r[1]==null?(i===A.length-1?1e4:r[0]+1):r[1]))){res={o,ll};break}}OFC.set(k,res);return res}
async function loadRulers(pr){S.selRul=null;let R=(await rulers())[pr.qid];if((!R||!R.length)&&S.fitF){const of=officeFor(S.fitF,yKey());if(of)R=of.o.l}const key=pr.NAME;
 if(!R||!R.length||S.selState!==key){schedule();drawTL();return}
 const list=R.map((r,i)=>({id:"rl:"+i,g:"rul",links:1e4-i,s:r[0],e:r[1]==null?(i===R.length-1?Math.max(r[0],yKey()):r[0]):Math.max(r[0],termEnd(r)),e0:r[1],q:r[2],en:r[3],ro:r[4]||"",a:r[5],localWiki:dacKings.includes(r)}));
 S.selRul={n:key,list};drawTL();const box=document.getElementById("rl");if(!box)return;const y=yKey();
 box.innerHTML=`<div class="secT">${L.rulT}</div><div class="rls">${list.map(r=>`<div class="ri rl${y>=r.s&&y<=r.e?" on":""}" data-y="${r.s}"><span>${esc(nm(r))}</span><em>${esc(rulLine(r))}</em><a class="rx" data-ext href="${esc(r.a?"https://"+(S.lang==="ro"&&r.localWiki?"ro":"en")+".wikipedia.org/wiki/"+encodeURIComponent((S.lang==="ro"&&r.localWiki?r.ro:r.a).replace(/ /g,"_")):"https://www.wikidata.org/wiki/"+r.q)}" aria-label="Wikipedia">${ICO(IC.ext)}</a></div>`).join("")}</div>`;
 const on=box.querySelector(".ri.on");if(on){const c=on.parentElement;c.scrollTop=on.offsetTop-c.offsetTop-c.clientHeight/2+on.offsetHeight/2}}
let RULF=null,RULL=null;
function openRulCard(r,f,cp){if(!PPQ)PPQ=new Map(PP.map(p=>[p.q,p]));const pp=PPQ.get(+String(r[2]).slice(1));if(pp){openItem(pp,true);return}
 const ro=S.lang==="ro",name=ro&&r[4]?r[4]:r[3],yrs=fmtY(r[0])+(r[1]!=null&&r[1]!==r[0]?" – "+fmtY(r[1]):""),art=r[5]||r[3],fake={ten:art,tro:null,en:r[3],ro:name,ruler:r},im=RMETA&&RMETA.img[r[2]];
 if(f.properties.qid===DACIA)fake.tro=r[4];
 RULF=f;RULL=cp;S.selState=null;S.sel=fake;gSt.selectAll("path").classed("on",false);
 const enL=`https://en.wikipedia.org/wiki/${encodeURIComponent(art.replace(/ /g,"_"))}`,roL=`https://ro.wikipedia.org/w/index.php?search=${encodeURIComponent(name)}`;
 showSheet(`<i style="background:${css("--acc")}"></i><span>♔ ${ro?"Conducător":"Ruler"}</span><span style="color:var(--mut)">· ${esc(yrs)}</span>`,name,
  `${f.properties.qid===DACIA?`<p class="desc">${esc(r[2]==="Q309869"
    ?localText("Burebista a unit comunități geto-dacice și și-a extins stăpânirea până la cetățile grecești de pe țărmul vestic al Mării Negre.","Burebista united Geto-Dacian communities and extended his rule to the Greek cities on the western Black Sea coast.")
    :localText("Decebal a condus regatul dac în războaiele cu Roma. În 106, armata lui Traian a cucerit capitala, Sarmizegetusa Regia.","Decebalus led the Dacian kingdom in its wars with Rome. In 106, Trajan’s army captured the capital, Sarmizegetusa Regia."))}</p>`:""}<div id="wk"><div class="skel"></div><div class="skel" style="width:60%"></div></div>
  <div class="acts"><a class="act" data-ext href="${esc(enL)}">${ICO(IC.ext)}Wikipedia</a><a class="act" data-ext href="${esc(roL)}">${ICO(IC.ext)}Wiki RO</a><button class="act" data-a="close">${ICO(IC.x)}OK</button></div>
  <div class="secT">${ro?"Stat":"State"}</div><button class="btn2" data-a="rst" style="width:100%">${esc(pName(f.properties))}</button>`);
 const intro=ro&&art==="Omurtag of Bulgaria"?"Omurtag a condus Bulgaria între 814 și 831. În timpul domniei sale, capitala Pliska a fost reconstruită după distrugerile din 811.":"";
 wikiSummary(fake).then(w=>{const b=document.getElementById("wk");if(!b||S.sel!==fake)return;const en=!!(!intro&&w&&w.lang==="en"&&S.lang==="ro"),pic=(w&&w.img)||(im?"https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(im)+"?width=640":"");b.innerHTML=`${pic?`<img class="hero pt" alt="" src="${esc(imgURL(pic))}" onerror="this.remove()">`:""}${intro?`<p class="desc">${esc(intro)}</p>`:w&&w.text?`<p class="desc" id="wkT">${esc(w.text)}</p><p class="src" id="wkS">${en?(canTr()?L.translating:L.fromWikiEn+" · EN"):"Wikipedia "+w.lang.toUpperCase()}</p>`:""}`;if(en&&w.text&&canTr())trText(w.text).then(t=>{if(S.sel!==fake||!document.getElementById("wkT"))return;if(t){$("#wkT").textContent=t;$("#wkS").textContent=L.translated+" · Wikipedia EN"}else $("#wkS").textContent=L.trWait.replace(/:$/,"")+"."})})}
function openRuler(r){if(!PPQ)PPQ=new Map(PP.map(p=>[p.q,p]));const p=PPQ.get(+String(r.q).slice(1));if(p)openItem(p,true);else tweenT(r.s+.5)}

/* ---------- cine a stăpânit acest loc ---------- */
let WHO_LL=null;const bbC=new WeakMap();
function featAt(fs,ll){for(const f of fs){let b=bbC.get(f);if(!b){b=d3.geoBounds(f);bbC.set(f,b)}const [[x0,y0],[x1,y1]]=b;if(ll[1]<y0||ll[1]>y1)continue;if(x0<=x1&&(ll[0]<x0||ll[0]>x1))continue;if(d3.geoContains(f,ll))return f}return null}
function featsAt(fs,ll){const out=[];for(const f of fs){let b=bbC.get(f);if(!b){b=d3.geoBounds(f);bbC.set(f,b)}const [[x0,y0],[x1,y1]]=b;if(ll[1]<y0||ll[1]>y1)continue;if(x0<=x1&&(ll[0]<x0||ll[0]>x1))continue;if(d3.geoContains(f,ll))out.push(f)}return out}
async function whoRuled(ll){const box=document.getElementById("territories");if(!box||!ll)return;box.innerHTML=`<p class="note"><span class="spin" style="display:inline-block;vertical-align:middle"></span> ${L.whoLoad}</p>`;
 let ix;try{ix=await clioIdx()}catch{CLIO=null;box.textContent=L.offFail;return}const recs=new Map();const pal=PAL[S.theme];
 const draw=done=>{const b=document.getElementById("territories");if(b!==box)return false;
  const rs=[...recs.values()].sort((a,b)=>a.s-b.s);const rows=[];
  for(const r of rs){const l=rows.find(x=>x.n===r.n&&x.l===r.l&&r.s<=x.e+1&&r.e>=x.s-1);if(l){l.s=Math.min(l.s,r.s);l.e=Math.max(l.e,r.e)}else rows.push({...r})}
  rows.sort((a,b)=>a.s-b.s);const y=yKey();
  b.innerHTML=(rows.length?rows.map(r=>`<button class="ri${y>=r.s&&y<=r.e?" on":""}" data-y="${r.s}"><i style="background:${pal[hash(r.n)%pal.length]}"></i><span>${esc(r.l)}</span><em>${esc(r.s===r.e?fmtY(r.s):rtPeriod(r.s,r.e))}</em></button>`).join(""):done?`<p class="note">${L.whoNone}</p>`:"")+(done?"":`<p class="note"><span class="spin" style="display:inline-block;vertical-align:middle"></span> ${L.whoLoad}</p>`);return true};
 let missing=false;for(const c of ix.chunks){if(c<chunkOf(MINT))continue;const fs=await loadMap(c);if(box!==document.getElementById("territories"))return;if(!fs){missing=true;continue}for(const f of featsAt(fs,ll)){const p=f.properties,k=p.qid+":"+p.from+":"+p.NAME;if(p.to>=MINT&&p.from<=2024&&!recs.has(k))recs.set(k,{n:p.NAME,l:pName(p),s:Math.max(MINT,p.from),e:Math.min(2024,p.to)})}if(!draw(false))return}
 draw(true);
 if(missing&&box===document.getElementById("territories"))box.insertAdjacentHTML("beforeend",`<p class="note">${localText("Istoric incomplet. Unele hărți lipsesc.","Incomplete history. Some maps are unavailable.")}</p>`);
}
/* =====================================================================
   CĂUTARE / SALVATE
   ===================================================================== */
function openOv(id){document.querySelectorAll(".ov").forEach(o=>{if(o.id!==id)o.hidden=true});$("#"+id).hidden=false}
function closeOv(){if(!compareBox.hidden){comparison=null;compareRequest++;cmpMap.querySelectorAll("svg").forEach(s=>s.remove());d3.select(".cmpTouch").on(".zoom",null)}let any=false;document.querySelectorAll(".ov").forEach(o=>{if(!o.hidden){o.hidden=true;any=true}});return any}
document.querySelectorAll(".ov").forEach(o=>o.addEventListener("click",e=>{if(e.target===o||e.target.closest("[data-close]"))closeOv()}));
let sMode="q",searchRoutes=[],cityPin=null;
const localText=(ro,en)=>S.lang==="ro"?ro:en;
function yearQuery(q){
 const m=/^(-?\d{1,4})\s*(i\.?hr\.?|bce?|ad|ce|d\.?hr\.?)?$/.exec(q);
 if(!m)return null;
 const y=/^[ib]/.test(m[2]||"")?-Math.abs(+m[1]):+m[1];
 return y&&y>=MINT&&y<=MAXT?y:null;
}
// Alternative search spellings only. Historical map labels keep their dated intervals.
const cityAliases={
 100188:["Kolozsvár","Klausenburg"],82174:["Kronstadt","Brassó"],
 83324:["Hermannstadt","Nagyszeben"],406:["Constantinopol","Constantinople","Byzantion"]
};
// Two independent historical snapshots share one projected viewport and zoom.
const compareBox=$("#ovCompare"), cmpMap=$("#cmpMap"), cmpInputs=[$("#yearA"),$("#yearB")];
let comparison=null,compareRequest=0;
function compareYears(){
 return cmpInputs.map(el=>yearQuery(norm(el.value.trim())));
}
function compareMode(){
 const side=cmpMap.clientWidth>=760;
 cmpMap.classList.toggle("side",side);
 $("#divider").hidden=side;
 return side;
}
function compareAt(ll){
 if(!comparison)return;
 const names=comparison.layers.map(fs=>[...new Set(featsAt(fs,ll).map(f=>pName(f.properties)))]);
 for(let i=0;i<2;i++){
  const label=names[i].join(" · ")||localText("Fără date aici","No data here");
  const out=$("#cmpName"+i);
  out.textContent=label;out.title=label;
 }
}
function drawComparison(){
 if(!comparison||compareBox.hidden||!cmpMap.clientWidth||!cmpMap.clientHeight)return;
 const side=compareMode(),w=cmpMap.clientWidth/(side?2:1),h=cmpMap.clientHeight;
 const {layers,center,k}=comparison;
 const proj=d3.geoNaturalEarth1().fitWidth(w,{type:"Sphere"}).translate([0,0]);
 const path=d3.geoPath(proj),pal=PAL[S.theme],root=d3.select(cmpMap);
 const maps=root.selectAll("svg").data(layers).join("svg").attr("viewBox","0 0 "+w+" "+h);
 maps.selectAll("*").remove();
 const groups=maps.append("g");
 if(land)groups.append("path").attr("fill","var(--land)").attr("d",path(land));
 const key=f=>f.properties.qid||f.properties.NAME;
 const ids=layers.map(fs=>new Set(fs.map(key)));
 groups.each(function(fs,i){
  const g=d3.select(this);
  g.selectAll(".st").data(fs).join("path").attr("class","st")
   .attr("d",path).attr("fill",f=>pal[hash(String(key(f)))%pal.length])
   .classed("exclusive",f=>!ids[1-i].has(key(f)));
  // Other year's outlines show shifts even if an entity kept its identity.
  g.append("path").attr("class","otherLine").attr("d",path({type:"FeatureCollection",features:layers[1-i]}));
 });
 const labels=maps.append("g").attr("class","compareLabels");
 const anchors=layers.map(fs=>fs.map(f=>{
  const parts=f.geometry.type==="MultiPolygon"?f.geometry.coordinates:[f.geometry.coordinates];
  const polygon=d3.greatest(parts.map(coordinates=>({type:"Polygon",coordinates})),d3.geoArea);
  if(!polygon)return null;
  const ll=d3.geoCentroid(polygon);
  if(!d3.geoContains(polygon,ll))return null;
  return {name:pName(f.properties),p:proj(ll),area:path.area(polygon)};
 }).filter(Boolean).sort((a,b)=>b.area-a.area));
 function labelMaps(t){
  const split=w*Number($("#divider").value)/100;
  labels.each(function(_,i){
   const blocked=[[w/2-9,h/2-9,w/2+9,h/2+9]],shown=[];
   for(const a of anchors[i]){
    const [x,y]=t.apply(a.p),half=a.name.length*3.6+6;
    if(a.area*t.k*t.k<half*14||x<half||x>w-half||y<12||y>h-12)continue;
    const box=[x-half,y-10,x+half,y+10];
    if(!side&&(i===0?box[2]>split-2:box[0]<split+2))continue;
    if(hit(box,blocked))continue;
    blocked.push(box);shown.push({x,y,name:a.name});
   }
   d3.select(this).selectAll("text").data(shown).join("text")
     .attr("x",d=>d.x).attr("y",d=>d.y+4).text(d=>d.name);
  });
 }
 const mid=[w/2,h/2],point=proj(center);
 const changes=layers.map((fs,i)=>new Set(fs.filter(f=>!ids[1-i].has(key(f))).map(f=>pName(f.properties))));
 const showChanges=t=>{
  const diff=anchors.map((a,i)=>[...new Set(a.filter(({name,p})=>{
   const [x,y]=t.apply(p);
   return changes[i].has(name)&&x>=0&&x<=w&&y>=0&&y<=h;
  }).map(v=>v.name))]);
  const box=$("#mapChanges");
  box.hidden=!diff.some(arr=>arr.length);
  $("#diffTitle").textContent=localText("Diferențe în zona vizibilă","Differences in view");
  $("#diffContent").innerHTML=diff.map((names,i)=>names.length?
   `<p><b>${localText("Doar pe harta din ","Only on the map for ")}${esc(fmtY(comparison.years[i]))}</b><br>${names.map(esc).join(" · ")}</p>`:"").join("");
 };
 comparison.relabel=()=>labelMaps(d3.zoomTransform(cmpMap.querySelector(".cmpTouch")));
 const zoomer=d3.zoom().scaleExtent([1,60]).extent([[0,0],[w,h]])
  .translateExtent([[-w/2,-w/4],[w/2,w/4]])
  .on("zoom",({transform:t})=>{groups.attr("transform",t.toString());labelMaps(t)})
  .on("end",({transform:t})=>{
   const ll=proj.invert(t.invert(mid));
   if(!comparison)return;
   if(!ll||!ll.every(Number.isFinite)||Math.abs(ll[1])>90){
    $("#cmpName0").textContent=$("#cmpName1").textContent="";$("#mapChanges").hidden=true;return;
   }
   comparison.center=ll;comparison.k=t.k;compareAt(ll);showChanges(t);
  });
 // A single event surface keeps wheel, drag and pinch synchronized.
 const surface=root.select(".cmpTouch");

 surface.call(zoomer).call(zoomer.transform,d3.zoomIdentity.translate(mid[0]-point[0]*k,mid[1]-point[1]*k).scale(k));
}
async function runCompare(){
 if(comparison)compareOrigin={center:comparison.center,k:comparison.k};
 const seq=++compareRequest,years=compareYears(),msg=$("#cmpStatus");
 comparison=null;$("#mapChanges").hidden=true;$("#mapChanges").open=false;cmpMap.querySelectorAll("svg").forEach(s=>s.remove());
 $("#cmpName0").textContent=$("#cmpName1").textContent="";
 if(years.some(y=>!y||y>2024)||years[0]===years[1]){
  msg.textContent=localText("Alege doi ani diferiți între 3000 î.Hr. și 2024.","Choose two different years from 3000 BCE to 2024.");return;
 }
 msg.textContent=L.loading;
 const layers=await Promise.all(years.map(async y=>{
  const fs=await loadMap(chunkOf(y));
  return fs?.filter(f=>f.properties.from<=y&&y<=f.properties.to);
 }));
 if(seq!==compareRequest||compareBox.hidden)return;
 if(layers.some(fs=>!fs?.length)){
  msg.textContent=localText("Granițe indisponibile pentru anii aleși.","Borders unavailable for the selected years.");return;
 }
 msg.textContent="";
 comparison={layers,years,center:compareOrigin.center,k:compareOrigin.k};
 cmpInputs.forEach((el,i)=>el.value=fmtY(years[i]));
 drawComparison();
}
let compareOrigin;
function openCompare(y,ll){
 if(S.playing)play();
 compareOrigin={center:ll||(S.mode==="2d"?centerLL():[-rot[0],-rot[1]]),k:Math.max(2,zt.k)};
 cmpInputs[0].value=fmtY(Math.min(y,2024));cmpInputs[1].value=fmtY(y===1914?1920:y>=2024?1914:Math.min(y+10||1,2024));
 const title=localText("Compară anii","Compare years");
 $("#cmpTitle").textContent=title;
 $("#cmpGo").textContent=localText("Compară","Compare");
 $("#cmpClose").setAttribute("aria-label",localText("Închide","Close"));
 $("#divider").setAttribute("aria-label",localText("Glisează între hărți","Swipe between maps"));
 $("#cmpLegend").textContent=localText("Contur punctat · granițele din celălalt an","Dashed line · borders in the other year");
 cmpInputs.forEach((el,i)=>el.setAttribute("aria-label",localText("Anul ","Year ")+(i+1)));
 openOv("ovCompare");runCompare();
}
$("#compareDate").onclick=()=>openCompare(WH.y);
$("#cmpForm").onsubmit=e=>{e.preventDefault();document.activeElement?.blur();runCompare()};
$("#divider").oninput=e=>{cmpMap.style.setProperty("--split",e.target.value+"%");comparison?.relabel?.()};
$("#cmpPreset").onclick=()=>{
 comparison=null;cmpInputs[0].value="1914";cmpInputs[1].value="1920";compareOrigin={center:[16,49],k:cmpMap.clientWidth<760?11:7};runCompare();
};
new ResizeObserver(()=>{if(!compareBox.hidden&&comparison)drawComparison()}).observe(cmpMap);
const located=o=>Number.isFinite(o.lat)&&Number.isFinite(o.lon);
const distanceKm=(ll,o)=>6371*d3.geoDistance(ll,[o.lon,o.lat]);
function historyTools(){
 return `<div class="historyTools"><button class="btn2" data-a="who">${ICO(IC.clock)}${localText("Istoria locului","Place history")}</button><button class="btn2" data-a="compare">${localText("Compară anii","Compare years")}</button></div><div id="who"></div>`;
}
function localRecords(ll){
 const closest=list=>list.filter(o=>located(o)&&distanceKm(ll,o)<=25)
  .sort((a,b)=>b.links-a.links).slice(0,6).sort((a,b)=>a.t-b.t||a.s-b.s);
 const events=closest(EV),people=closest(PP);
 const block=(label,items)=>items.length?`<div class="secT">${label}</div><div class="rel">${items.map(relItem).join("")}</div>`:"";
 const aliases=cityPin?[...new Set([...cityPin.names.map(a=>a[0]),...(cityAliases[cityPin.q]||[])])].filter(n=>n!==nm(cityPin)):[];
 return (aliases.length?`<p class="note">${localText("Alte denumiri","Other names")} · ${aliases.map(esc).join(" · ")}</p>`:"")+
 block(localText("Evenimente la cel mult 25 km","Events within 25 km"),events)+
 block(localText("Născuți la cel mult 25 km","Born within 25 km"),people);
}
function worldContext(year,ll,except){
 const pool=EV.filter(o=>o.y===year&&o.id!==except&&located(o)&&(!ll||distanceKm(ll,o)>350))
  .sort((a,b)=>b.links-a.links);
 const picks=[];
 for(const o of pool){
  if(picks.every(p=>distanceKm([p.lon,p.lat],o)>750))picks.push(o);
  if(picks.length===4)break;
 }
 if(!picks.length)return "";
 picks.sort((a,b)=>a.t-b.t);
 return `<details class="refs elsewhere"><summary>${localText("Între timp, în lume","Elsewhere in the world")} · ${esc(fmtY(year))}</summary>
 <div class="rel">${picks.map(relItem).join("")}</div></details>`;
}
function beginHistory(ll){
 if(S.playing)play();
 const root=$("#who");if(!root||!ll)return;
 root.innerHTML=localRecords(ll)+`<div class="secT">${localText("Hărți Cliopatria · control teritorial aproximativ","Cliopatria maps · approximate territorial control")}</div><div id="territories"></div>`;
 whoRuled(ll);
 $("#shBody").scrollTop=0;
}
function showCity(c){
 const ll=[c.lon,c.lat];cityPin=c;WHO_LL=ll;
 showSheet(localText("Oraș","City"),nm(c),
  `<div class="acts"><a class="act" data-ext href="https://www.wikidata.org/wiki/Q${Number(c.q)}">${ICO(IC.ext)}Wikidata</a></div>
  ${historyTools()}`);
 flyTo(...ll,Math.max(zt.k,10));schedule();
}
function openSearch(mode){
 if(mode!=="saved"&&!searchRoutes.length)jget("data/trasee/index.json").then(idx=>{
  if(Array.isArray(idx))searchRoutes=idx;
  if(!$("#ovSearch").hidden&&sMode==="q")renderRes();
 });
sMode=mode||"q";rulers().then(()=>{if(!$("#ovSearch").hidden&&$("#q").value.trim().length>=2)renderRes()});openOv("ovSearch");$("#q").value="";$("#q").placeholder=localText("An, loc, persoană, eveniment sau traseu","Year, place, person, event or route");$("#q").parentElement.style.display=sMode==="q"?"":"none";
 if(sMode==="q")setTimeout(()=>$("#q").focus(),50);renderRes()}
$("#bSearch").onclick=()=>openSearch("q");$("#bSaved").onclick=()=>openSearch("saved");
$("#q").oninput=()=>renderRes();
function renderRes(){const box=$("#res");
 if(sMode==="saved"){const sv=[...S.saved].map(id=>BYID.get(id)).filter(Boolean),rc=S.recent.map(id=>BYID.get(id)).filter(Boolean).slice(0,12);
  box.innerHTML=`<div class="bh" style="padding:0 2px 8px;border:0"><h3>${L.savedT}</h3><button class="ib" data-close aria-label="Închide">${ICO(IC.x)}</button></div>`+(sv.length?sv.map(relItem).join(""):`<p class="note">${L.noSaved}</p>`)+(rc.length?`<div class="grp">${L.recent.toUpperCase()}</div>`+rc.map(relItem).join(""):"");return}
 const q=norm($("#q").value.trim());
 const year=yearQuery(q);
 if(q.length<2&&year===null){const now=new Date(),tm=now.getMonth()+1,td=now.getDate();const today=EV.filter(e=>e.m===tm&&e.d===td).sort((a,b)=>b.links-a.links).slice(0,8);
  const tdh=today.length?`<div class="grp">${esc(L.todayT(td+" "+L.monF[tm-1].toUpperCase()))}</div>`+today.map(relItem).join(""):"";
  const near=[];const i=lowerT(S.t);for(let j=Math.max(0,i-30);j<Math.min(EV.length,i+30);j++)if(EV[j].links>=20)near.push(EV[j]);near.sort((a,b)=>Math.abs(a.t-S.t)-Math.abs(b.t-S.t));
  const rc=S.recent.map(id=>BYID.get(id)).filter(Boolean).slice(0,5);box.innerHTML=tdh+(rc.length?`<div class="grp">${L.recent.toUpperCase()}</div>${rc.map(relItem).join("")}`:"")+`<div class="grp">${esc(fmtY(yOf(S.t)))}</div>`+near.slice(0,8).map(relItem).join("");return}
 // For exact editorial names, avoid unrelated substring and surname hits.
 const exactPlace=ancient.some(a=>(a.kind==="site"||a.kind==="people")&&(norm(a.ro)===q||norm(a.en)===q));
 const score=name=>{const n=norm(name);return n===q?4:exactPlace?(n.startsWith(q+" ")?3:0):n.startsWith(q)?3:n.includes(" "+q)?2:n.includes(q)?1:0};
 const sc=o=>Math.max(score(o.ro),score(o.en));
 const group=(title,html)=>html?`<div class="grp">${esc(title)}</div>${html}`:"";
 const row=(key,id,title,note="")=>`<button class="ri" data-${key}="${esc(String(id))}"><i style="background:var(--acc)"></i><span>${esc(title)}</span><em>${esc(note)}</em></button>`;
 const jump=year===null?"":row("year",year,localText("Mergi la anul ","Go to year ")+fmtY(year));
 const routes=searchRoutes.filter(r=>sc(r)||score(r.id)||score(({genghis:"Gingis Khan",napoleon:"Napoleon Bonaparte"})[r.id]))
  .map(r=>row("route",r.id,nm(r),rtPeriod(r.y0,r.y1))).join("");
 const places=CT.map(c=>{
  const base=sc(c),extra=cityAliases[c.q]?.find(n=>score(n)>base);
  const alias=extra?[extra]:c.names.find(([n])=>score(n)>base);
  return {c,alias,s:alias?score(alias[0]):base};
 }).filter(x=>x.s).sort((a,b)=>b.s-a.s||b.c.links-a.c.links).slice(0,6)
 .map(({c,alias})=>row("city",c.q,nm(c),alias?alias[0]:"")).join("");
 const res=[];for(const o of EV){const s=sc(o);if(s)res.push([s,o])}for(const o of SP){const s=sc(o);if(s||(q==="daci"&&o.q===173082)||(q==="transilvania"&&o.q===655621))res.push([s+.5,o])}for(const o of PP){const s=sc(o);if(s)res.push([s+.4,o])}
 res.sort((a,b)=>b[0]-a[0]||b[1].links-a[1].links);
 const states=new Map();
 for(const {properties:p} of feats){
  if(p.NAME&&(score(p.NAME)||score(pName(p))))states.set(p.NAME,pName(p));
 }
 const matches=k=>{
  const seen=new Set();
  return res.filter(([,o])=>{if(o.k!==k||seen.has(o.q)||(k==="sp"&&o.q===870517&&byAncient.has("odris")))return false;seen.add(o.q);return true})
   .slice(0,k==="ev"?25:10).map(([,o])=>relItem(o)).join("");
 };
 const people=new Set(res.filter(([,o])=>o.k==="pp").slice(0,10).map(([,o])=>"Q"+o.q));
 const rl=[],gd=[];if(RULD){const seenP=new Set(people);for(const [pq,L0] of Object.entries(RULD)){for(const x of L0){if(seenP.has(x[2])||(x[2]==="Q118755"&&byAncient.get("mihai")?.terms.some(t=>t.startsWith(q))))continue;if(score(x[3])||score(x[4])){seenP.add(x[2]);rl.push([pq,x])}}if(rl.length>40)break}rl.sort((a,b)=>(norm(a[1][S.lang==="ro"&&a[1][4]?4:3]).startsWith(q)?0:1)-(norm(b[1][S.lang==="ro"&&b[1][4]?4:3]).startsWith(q)?0:1)||(a[1][4]?0:1)-(b[1][4]?0:1))}
 if(MYTHD)for(const c of MYTHD){for(const n of c.n){if(norm(n[1]).includes(q)||(n[2]&&norm(n[2]).includes(q)))gd.push([c,n])}}
 gd.sort((a,b)=>b[1][6]-a[1][6]);
 const rh=rl.slice(0,5).map(([pq,x])=>`<button class="ri" data-rl="${pq}|${x[0]}|${x[2]}"><i style="background:${css("--acc")}"></i><span>♔ ${esc(S.lang==="ro"&&x[4]?x[4]:x[3])}</span><em>${esc(termText(pq,x))}</em></button>`).join(""),
  gh=gd.slice(0,5).map(([c,n])=>`<button class="ri" data-gd="${c.id}|${n[0]}"><i style="background:${c.c}"></i><span>${esc(S.lang==="ro"&&n[2]?n[2]:n[1])}</span><em>${esc((S.lang==="ro"?c.ro:c.en).replace(/^Mitologia /,""))}</em></button>`).join("");
 const shownStates=new Set(res.filter(([,o])=>o.k==="sp").slice(0,10).map(([,o])=>norm(nm(o))));
 const current=[...states].filter(([id,n])=>!shownStates.has(norm(n))&&
  !(ancient.length&&["Odrysian Kingdom","Thracian Kingdom"].includes(id))).slice(0,5).map(([id,name])=>row("st",id,name,fmtY(snapY))).join("");
 const extra=ancientResults(q),primary=["mihai","mihai viteazul","michael the brave","dacia","burebista","decebal","decebalus"].includes(q);
 box.innerHTML=jump+(primary?"":extra)+group(RX().t,routes)+group(localText("Orașe","Cities"),places)+
  group(localText("Personalități","People"),matches("pp")+rh)+
  group(localText("State și perioade","States and periods"),current+matches("sp"))+
  group(localText("Evenimente","Events"),matches("ev"))+group(localText("Mitologie","Mythology"),gh)+(primary?extra:"")||`<p class="note">${L.noRes}</p>`;
}
$("#res").addEventListener("click",async e=>{
 const r=e.target.closest(".ri");if(!r)return;closeOv();
 if(RT)exitRoute();
 if(cityPin)closeSheet();
 if(r.dataset.route){startRoute(r.dataset.route);return}
 if(r.dataset.ancient){await openAncient(byAncient.get(r.dataset.ancient));return}
 const dacKing=dacKings.find(k=>r.dataset.rl===DACIA+"|"+k[0]+"|"+k[2]);
 if((r.dataset.id==="s173082"&&dacAreas.length)||dacKing){
  if(S.layer!=="state")await setLayer("state");
  showDacia(dacKing);return
 }
 if(r.dataset.year||r.dataset.city||r.dataset.st){
  if(S.playing)play();closeSheet();
  if(S.layer!=="state")await setLayer("state");
  if(S.view!=="atlas")setView("atlas",true);
  if(r.dataset.year){tweenT(+r.dataset.year+.5);return}
  if(r.dataset.city){const c=CT.find(c=>String(c.q)===r.dataset.city);if(c)showCity(c);return}
 }
 if(r.dataset.st){const f=feats.find(x=>x.properties.NAME===r.dataset.st);if(f)openState(f);return}
 if(r.dataset.rl){const [pq,y0]=r.dataset.rl.split("|"),cp=RMETA&&RMETA.cap[pq];if(S.view!=="atlas")setView("atlas");if(!S.rulOn)$("#bRul").click();tweenT(+y0+.5);if(cp&&cp.length){const c0=capAt(cp,+y0);setTimeout(()=>flyTo(c0[0],c0[1],Math.max(zt.k,4)),500)}return}
 if(r.dataset.gd){const [cid,qid]=r.dataset.gd.split("|");XS.page="mythT";XS.arg=cid;XS.foc=XS.foc||{};XS.foc[cid]=qid;XS.from="search";setView("explore");return}
 const o=BYID.get(r.dataset.id);if(o)openItem(o,true)});

/* =====================================================================
   ROATA DE DATĂ
   ===================================================================== */
const WH={y:1656,m:0,d:0};
function wheelCol(min,max,get,set,fmt){const col=document.createElement("div");col.className="col";const RH=46;let off=0,vel=0,dragY=null,lastY=0,lt=0;
 const upper=()=>typeof max==="function"?max():max;
 const draw=()=>{const v=get();let h="";for(let i=-3;i<=3;i++){const val=v+i;if(val<min||val>upper())continue;h+=`<div class="${i===0?"c":""}" style="top:${102+i*RH+off}px">${esc(fmt(val))}</div>`}col.innerHTML=h};
 const settle=()=>{if(Math.abs(off)>RH/2){const s=-Math.sign(off)*Math.round(Math.abs(off)/RH);set(clamp(get()+s,min,upper()));off+=s*RH}};
 col.addEventListener("pointerdown",e=>{dragY=e.clientY;lastY=e.clientY;lt=performance.now();vel=0;col.setPointerCapture(e.pointerId)});
 col.addEventListener("pointermove",e=>{if(dragY==null)return;const dy=e.clientY-lastY;const now=performance.now();vel=dy/Math.max(1,now-lt);lt=now;lastY=e.clientY;off+=dy;settle();draw()});
 const up=()=>{if(dragY==null)return;dragY=null;let v=vel*16;const run=()=>{v*=.92;off+=v;settle();if(Math.abs(v)>.6){draw();requestAnimationFrame(run)}else{off=0;draw()}};requestAnimationFrame(run)};
 col.addEventListener("pointerup",up);col.addEventListener("pointercancel",up);
 col.addEventListener("wheel",e=>{e.preventDefault();set(clamp(get()+Math.sign(e.deltaY)*(e.shiftKey?10:1),min,upper()));draw()},{passive:false});
 col.draw=draw;return col}
function openDate(){const p=partsOf(S.t);WH.y=p.y;WH.m=S.ppy>=12*40?p.mi+1:0;WH.d=S.ppy>=365*22?p.d:0;
 const w=$("#wheel");w.innerHTML="";
 const limit=()=>WH.m?monthDays(WH.y,WH.m):0;
 const adjust=()=>{WH.d=Math.min(WH.d,limit());cd.draw()};
 const cy=wheelCol(MINT,2025,()=>WH.y>0?WH.y-1:WH.y,v=>{WH.y=v>=0?v+1:v;adjust()},v=>fmtY(v>=0?v+1:v));
 const cm=wheelCol(0,12,()=>WH.m,v=>{WH.m=v;adjust()},v=>v?L.mon[v-1]:"—");
 const cd=wheelCol(0,limit,()=>WH.d,v=>{WH.d=WH.m?v:0},v=>v?String(v):"—");
 [cy,cm,cd].forEach(c=>{w.appendChild(c);c.draw()});
 $("#compareDate").textContent=localText("Compară anii","Compare years");$("#dT").textContent=L.goTo;$("#dGo").textContent=L.go;
 $("#quick").innerHTML=L.quick.map(q=>`<button data-y="${q[1]}">${esc(q[0])}</button>`).join("");
 $("#quick").onclick=e=>{const b=e.target.closest("button");if(!b)return;WH.y=+b.dataset.y;WH.m=0;WH.d=0;[cy,cm,cd].forEach(c=>c.draw())};
 openOv("ovDate")}
$("#bWhen").onclick=openDate;
$("#dGo").onclick=()=>{closeOv();if(WH.m&&S.ppy<(WH.d?365*22:12*40)){S.ppy=WH.d?365*25:12*60;ls.set("ppy",S.ppy)}tweenT(fracT(WH.y,WH.m,WH.d))};

/* =====================================================================
   PACHETE OFFLINE
   ===================================================================== */
const PK={man:null,inst:{},prog:{},wifi:false,cache:0,loaded:new Set(),dwell:{id:null,since:0},polling:false};
function regionOf(lat,lon){if(lat==null)return null;if(lon<-30||lon>170)return lon<-30&&lon>-170?"am":"oc";if(lat<-11&&lon>105)return"oc";if(lat>=42&&lon<=60)return"eu";if(lat>=36&&lon<=26)return"eu";if(lat>=12&&lon<=63)return"me";if(lat<12&&lon<=52)return"af";return"as"}
const eraKey=y=>y<500?"ant":y<1500?"med":y<1800?"emod":y<1914?"mod":"cont";
const loc=()=>S.lang==="ro"?"ro-RO":"en-GB";const fmtN=n=>n.toLocaleString(loc());
const mb=b=>(b/1e6).toLocaleString(S.lang==="ro"?"ro-RO":"en-GB",{maximumFractionDigits:1})+" MB";
async function refreshPacks(){if(!S.native)return;try{const j=await api("/api/packs");PK.inst=j.installed||{};PK.prog=j.progress||{};PK.wifi=!!j.wifi;PK.cache=j.cache||0}catch(e){}}
async function loadPack(id){if(PK.loaded.has(id))return 0;PK.loaded.add(id);try{const r=await fetch((S.native?"/packs/":"packs/")+id+".json");const j=await r.json();
 const evs=[],pps=[];for(const it of j.items){if(it[0]==="P"){const p=mkPp(it.slice(1));if(!BYID.has(p.id)){PP.push(p);BYID.set(p.id,p)}}else evs.push(mkEv(it,id))}
 const n=addEvents(evs);schedule();return n}catch(e){if(S.native)PK.loaded.delete(id);return 0}}
async function downloadPack(id,quiet){if(!S.native||PK.inst[id]||PK.prog[id]!=null)return;PK.prog[id]=0;try{await api("/api/packs/download?id="+id,{method:"POST"})}catch(e){delete PK.prog[id];return}
 if(!quiet)renderSet();pollPacks()}
async function pollPacks(){if(PK.polling)return;PK.polling=true;
 while(Object.keys(PK.prog).length){await new Promise(r=>setTimeout(r,700));const before=new Set(Object.keys(PK.inst));await refreshPacks();
  for(const id of Object.keys(PK.inst))if(!before.has(id)){const n=await loadPack(id);if(n)toast(L.added(fmtN(n)))}
  if(!$("#ovSet").hidden)renderSet()}
 PK.polling=false}
function packsTick(){if(!PK.man)return;clearTimeout(packsTick.t);packsTick.t=setTimeout(()=>{const c=centerLL();if(!c)return;const id=regionOf(c[1],c[0])+"-"+eraKey(yOf(S.t));
 if(!PK.man.packs.some(p=>p.id===id))return;if(!S.native||PK.inst[id]){loadPack(id);return}
 if(!S.auto||!PK.wifi)return;if(PK.dwell.id!==id){PK.dwell={id,since:Date.now()};return}
 if(Date.now()-PK.dwell.since>2500&&PK.prog[id]==null){const p=PK.man.packs.find(x=>x.id===id);toast(L.dlStart(`${PK.man.regions[p.r]} · ${PK.man.eras[p.e]}`));downloadPack(id,true)}},600)}
setInterval(()=>packsTick(),3000);

/* =====================================================================
   SETĂRI
   ===================================================================== */
const sw=(id,on,t,s)=>`<div class="row"><div class="t"><b>${t}</b>${s?`<small>${s}</small>`:""}</div><button class="sw" role="switch" data-sw="${id}" aria-checked="${on}" aria-label="${esc(t)}"></button></div>`;
function renderSet(){$("#setT").textContent=L.settings;const ths=["light","dark","sepia","auto"];
 let h=`<div class="grp">${L.look}</div><div class="seg" id="segTh">${ths.map((t,i)=>`<button data-th="${t}" aria-pressed="${S.themeSel===t}">${L.themes[i]}</button>`).join("")}</div>
 <div class="seg" id="segLg" style="margin-top:8px"><button data-lg="ro" aria-pressed="${S.lang==="ro"}">Română</button><button data-lg="en" aria-pressed="${S.lang==="en"}">English</button></div>
 <div class="grp">${L.mapS}</div>${sw("cities",S.cities,L.cities,L.citiesS)}${ancient.length?sw("peoples",S.peoples,localText(...ancientTitles.people)):""}${sw("rivers",S.rivers,L.rivers)}${sw("cards",S.cards,L.cards,L.cardsS)}${sw("scrTab",S.scrTab,L.scrTabT,L.scrTabS)}
 ${S.native?`<div class="grp">${L.trS}</div>${sw("tr",S.tr,L.trOn,L.trOnS)}<div class="row"><div class="t"><small>${TR.ready?L.trReady:TR.busy?L.trBusy:TR.err&&TR.err!=="wifi"?esc(L.trErr+" "+TR.err.slice(0,160)):L.trMissing}</small></div>${!TR.ready&&!TR.busy?`<button class="pkb" data-trdl="1">${ICO(IC.dl)}${L.trGet}</button>`:TR.busy?`<span class="spin"></span>`:`<span class="pkb ok">${ICO(IC.ok)}</span>`}</div>`:""}
 <div class="grp">${L.off}</div>
 <div class="pk"><div class="t"><b>${L.incl}</b><small>${fmtN(EV.filter(e=>!e.src).length)} ${L.ev}, ${L.inclS}</small></div><span class="pkb ok">${ICO(IC.ok)}</span></div>`;
 if(!S.native)h+=`<div class="row"><div class="t"><b>${L.offT}</b><small>${OFF.busy?`${OFF.done}/${OFF.total}`:OFF.ok?L.offOk:L.offS}</small>${OFF.busy?`<div class="bar0"><i style="width:${Math.round(OFF.done/OFF.total*100)}%"></i></div>`:""}</div>${OFF.busy?`<span class="pkb"><span class="spin"></span></span>`:`<button class="pkb${OFF.ok?" ok":""}" data-off="1">${ICO(OFF.ok?IC.ok:IC.dl)}${OFF.ok?L.offAgain:L.offGet}</button>`}</div>`;else h+=sw("auto",S.auto,L.auto,L.autoS);
 if(PK.man&&PK.man.packs.length){const byR={};PK.man.packs.forEach(p=>(byR[p.r]=byR[p.r]||[]).push(p));const order=["ant","med","emod","mod","cont"];
  const missing=PK.man.packs.filter(p=>!PK.inst[p.id]);if(S.native&&missing.length)h+=`<button class="btn2" data-dlall="1">${ICO(IC.dl)} ${L.dlAll} · ${mb(missing.reduce((a,p)=>a+p.bytes,0))}</button>`;
  if(S.native)for(const r of Object.keys(PK.man.regions)){const ps=byR[r];if(!ps)continue;const ins=ps.filter(p=>PK.inst[p.id]),busy=ps.filter(p=>PK.prog[p.id]!=null),all=ins.length===ps.length;
   const tot=ps.reduce((a,p)=>a+p.bytes,0),rest=ps.filter(p=>!PK.inst[p.id]).reduce((a,p)=>a+p.bytes,0),pr=busy.length?Math.round(busy.reduce((a,p)=>a+PK.prog[p.id],0)/busy.length*100):null;
   h+=`<div class="pk"><div class="t"><b>${esc(PK.man.regions[r])}</b><small>${fmtN(ps.reduce((a,p)=>a+p.n,0))} ${L.ev} · ${mb(tot)}</small>${pr!=null?`<div class="bar0"><i style="width:${pr}%"></i></div>`:""}</div>${pr!=null?`<span class="pkb"><span class="spin"></span>${pr}%</span>`:all?`<button class="pkb ok" data-delr="${r}" aria-label="${L.del}">${ICO(IC.ok)}${L.inst}</button>`:`<button class="pkb" data-dlr="${r}">${ICO(IC.dl)}${L.get}${ins.length?" · "+mb(rest):""}</button>`}</div>`}}
 else h+=`<p class="note">${L.noPacks}</p>`;
 if(S.native){const used=Object.values(PK.inst).reduce((a,p)=>a+(p.bytes||0),0);h+=`<div class="row"><div class="t"><b>${L.used}</b><small>${mb(used)} + ${L.cache.toLowerCase()} ${mb(PK.cache)}</small></div><button class="pkb" data-clear="1">${ICO(IC.tr)}${L.clear}</button></div>`}
 h+=`<div class="grp">${L.about}</div><div class="about"><div class="ab"><b>World History</b><em>${L.ver} ${esc(S.ver||"web")}${S.date?" · "+esc(S.date):""}</em></div><span>${L.made} Răzvan Nicu</span></div><p class="note">${L.src}<br>${L.data}: ${esc(GEN)}</p><button class="btn2" data-guide="1">${L.guide}</button>`;
 $("#setB").innerHTML=h}
$("#bMenu").onclick=async()=>{await refreshPacks();await trStatus();renderSet();openOv("ovSet")};
$("#setB").onclick=async e=>{const b=e.target.closest("button");if(!b)return;
 if(b.dataset.th){S.themeSel=b.dataset.th;ls.set("theme",S.themeSel);applyTheme();renderSet()}
 else if(b.dataset.off){offlineAll()}
 else if(b.dataset.lg){S.lang=b.dataset.lg;ls.set("lang",S.lang);L=T[S.lang];document.documentElement.lang=S.lang;relabel();renderSet()}
 else if(b.dataset.sw){const k=b.dataset.sw;S[k]=!S[k];ls.set(k,S[k]);b.setAttribute("aria-checked",S[k]);if(k==="peoples")schedule();if(k==="rivers")drawPhys();if(k==="scrTab"){if(!S.scrTab&&S.layer==="scr")setLayer("state");setView(S.view,true)}if(k==="rulOn"&&S.rulOn)rulers();if(k==="tr"){TR.done.clear();if(S.tr)schedule()}if(k==="auto"&&S.native)fetch("/api/settings?auto="+(S.auto?1:0),{method:"POST"}).catch(()=>{});schedule()}
 else if(b.dataset.dl)downloadPack(b.dataset.dl);
 else if(b.dataset.dlr){for(const p of PK.man.packs)if(p.r===b.dataset.dlr&&!PK.inst[p.id])await downloadPack(p.id,true);renderSet()}
 else if(b.dataset.delr){if(b.dataset.confirm){for(const p of PK.man.packs)if(p.r===b.dataset.delr&&PK.inst[p.id]){await api("/api/packs/delete?id="+p.id,{method:"POST"}).catch(()=>{});PK.loaded.delete(p.id)}await refreshPacks();renderSet()}else{b.dataset.confirm=1;b.classList.remove("ok");b.innerHTML=ICO(IC.tr)+L.del}}
 else if(b.dataset.dlall){for(const p of PK.man.packs)if(!PK.inst[p.id])await downloadPack(p.id,true);renderSet()}
 else if(b.dataset.del){if(b.dataset.confirm){await api("/api/packs/delete?id="+b.dataset.del,{method:"POST"}).catch(()=>{});PK.loaded.delete(b.dataset.del);await refreshPacks();renderSet()}else{b.dataset.confirm=1;b.classList.remove("ok");b.innerHTML=ICO(IC.tr)+L.del}}
 else if(b.dataset.clear){await api("/api/cache/clear",{method:"POST"}).catch(()=>{});await refreshPacks();renderSet()}
 else if(b.dataset.guide){closeOv();showIntro()}
 else if(b.dataset.trdl){await fetch("/api/translate/download?force=1").catch(()=>{});TR.busy=true;renderSet();const iv=setInterval(async()=>{await trStatus();if(!TR.busy){clearInterval(iv);if(!$("#ovSet").hidden)renderSet();if(TR.ready){TR.done.clear();schedule()}}},1500)}};
function relabel(){buildLabels();setView(S.view,true);drawChips();setT(S.t);if(snapY!=null)snapLabel();for(const el of cardEls.values())el.remove();cardEls.clear();schedule();if(!sheet.hidden&&S.sel?.ancient)openAncient(S.sel.ancient);else if(!sheet.hidden&&S.sel?.ruler)openRulCard(S.sel.ruler,RULF,RULL);else if(!sheet.hidden&&S.sel&&S.sel.k)openItem(S.sel,false)}

/* ---------- ghid la prima pornire ---------- */
function showIntro(){let i=0;const draw=()=>{const s=L.intro[i];$("#intro").innerHTML=`<div style="display:flex;gap:6px;margin-bottom:16px">${L.intro.map((_,j)=>`<i style="height:4px;flex:1;border-radius:2px;background:${j<=i?"var(--acc)":"var(--line)"}"></i>`).join("")}</div>
 <h3 style="font:650 26px/1.15 Fraunces,serif;margin:0 0 10px">${esc(s[0])}</h3><p style="font-size:16px;line-height:1.55;margin:0 0 ${i===0?"14px":"20px"};color:var(--ink2)">${esc(s[1])}</p>${i===0?`<p style="font:italic 400 14px/1.4 Fraunces,serif;margin:0 0 20px;color:var(--mut);opacity:.85">${esc(L.motto)}</p>`:""}<button class="btn" id="inN" style="width:100%">${i<L.intro.length-1?L.next:L.start}</button>`;
 $("#inN").onclick=()=>{if(i<L.intro.length-1){i++;draw()}else{closeOv();ls.set("intro",1)}}};draw();openOv("ovIntro")}

/* ---------- butonul Înapoi (Android) ---------- */
window.chronosBack=()=>{if(closeOv())return true;if(RT){exitRoute();return true}if(!sheet.hidden){closeSheet();return true}return false};


/* =====================================================================
   MODURI: Atlas · Evenimente · Cronologie
   ===================================================================== */
const flist=$("#flist");let feedLo=0,feedHi=0,feedCur=null,feedFly=0,feedPause=false;
const feedOk=e=>S.filt.has(e.cat);
function fItem(e,prevC){let h="";
 const desc=(S.lang==="ro"?e.dro:(e.den||e.dro))||"";const im=e.img&&(S.native||navigator.onLine)?`<img alt="" loading="lazy" src="${esc(imgURL(commons(e.img)))}" onerror="this.remove()">`:"";
 const day=e.m?(e.d?e.d+" ":"")+L.mon[e.m-1]:"";
 h+=`<button class="fi${e===S.sel?" on":""}" data-id="${e.id}"><div class="fd"><b>${esc(fmtY(e.y))}</b><small>${esc(day)}</small></div><div class="ft"><span class="fc"><i style="background:${CATC[e.cat]}"></i>${L.cat[e.cat]}</span><strong>${esc(nm(e))}</strong>${desc?`<p>${esc(desc.charAt(0).toUpperCase()+desc.slice(1))}</p>`:""}</div>${im}</button>`;return{h}}
function centOf(y){return y>0?Math.floor((y-1)/100)+1:-Math.floor((-y-1)/100)-1}
function feedHTML(lo,hi){let h="",pc=lo>0?centOf(EV[lo-1].y):null;for(let i=lo;i<hi;i++){const e=EV[i];if(!feedOk(e))continue;const c=centOf(e.y);if(c!==pc)h+=`<div class="fh">${esc(L.cent(c))}</div>`;pc=c;queueTr(e);h+=fItem(e,c).h}return h}
function renderFeed(){const i=lowerT(S.t);feedLo=Math.max(0,i-60);feedHi=Math.min(EV.length,i+120);flist.innerHTML=feedHTML(feedLo,feedHi);
 const first=[...flist.querySelectorAll(".fi")].find(el=>BYID.get(el.dataset.id).t>=S.t-1e-6);feedPause=true;flist.scrollTop=first?first.offsetTop-flist.offsetTop-44:0;setTimeout(()=>feedPause=false,120)}
flist.addEventListener("scroll",()=>{if(feedPause||S.view!=="feed")return;requestAnimationFrame(()=>{
 const top=flist.scrollTop+flist.offsetTop+50;let cur=null;for(const el of flist.querySelectorAll(".fi")){if(el.offsetTop+el.offsetHeight>top){cur=el;break}}
 if(cur){const e=BYID.get(cur.dataset.id);if(e!==feedCur){feedCur=e;flist.querySelectorAll(".fi.on").forEach(x=>x.classList.remove("on"));cur.classList.add("on");S.sel=e;setT(e.t);
  clearTimeout(feedFly);feedFly=setTimeout(()=>{if(e.lat!=null&&S.view==="feed")flyTo(e.lon,e.lat,Math.max(zt.k,3))},380)}}
 if(flist.scrollTop+flist.clientHeight>flist.scrollHeight-500&&feedHi<EV.length){const nh=Math.min(EV.length,feedHi+100);flist.insertAdjacentHTML("beforeend",feedHTML(feedHi,nh));feedHi=nh}
 if(flist.scrollTop<300&&feedLo>0){const nl=Math.max(0,feedLo-80),h0=flist.scrollHeight;flist.insertAdjacentHTML("afterbegin",feedHTML(nl,feedLo));feedLo=nl;feedPause=true;flist.scrollTop+=flist.scrollHeight-h0;setTimeout(()=>feedPause=false,60)}})},{passive:true});
flist.addEventListener("click",e=>{const b=e.target.closest(".fi");if(!b)return;const o=BYID.get(b.dataset.id);if(o)openEvent(o,true)});
function setView(v,init){if(v==="feed"&&S.playing)play();S.view=v;ls.set("view",v);document.body.className="v-"+v;if(!init&&!ls.get("hint_"+v,0)){ls.set("hint_"+v,1);setTimeout(()=>toast(L.hint[v]),400)}
 const ti=v==="feed"?1:(S.layer==="scr"&&v!=="explore")||(v==="explore"&&XS.page==="scrT")?3:v==="explore"||S.layer==="rel"?2:0;$("#bEv").setAttribute("aria-pressed",v==="events");$("#bEv").textContent=L.ev;$("#bEv").hidden=S.layer!=="state";$("#bRul").hidden=S.layer!=="state";$("#bRul").setAttribute("aria-pressed",S.rulOn);$("#bRul").textContent=L.rulP;document.querySelectorAll(".tabs button").forEach((b,i)=>{b.setAttribute("aria-selected",ti===i);b.querySelector("span").textContent=L.tabs[i]});document.body.classList.toggle("l-rel",S.layer==="rel"||S.layer==="scr");{const tb=document.querySelectorAll(".tabs button")[3];if(tb)tb.hidden=!S.scrTab}if(v==="explore")renderXp();
 $("#bPrev").setAttribute("aria-label",v==="atlas"?L.prevSnap:L.prevEv);$("#bNext").setAttribute("aria-label",v==="atlas"?L.nextSnap:L.nextEv);
 if((v==="explore"||v==="feed")&&!init&&!sheet.hidden)closeSheet();if(v!=="feed"&&!init&&S.sel&&sheet.hidden)S.sel=null;
 requestAnimationFrame(()=>{size();if(v==="feed")renderFeed();schedule()})}
document.querySelectorAll(".tabs button").forEach((b,i)=>b.onclick=async()=>{if(i===2){if(S.layer!=="rel"||S.view!=="atlas"){S.evOn=false;ls.set("evOn",0);await setLayer("rel")}else setView("atlas")}else if(i===3){if(S.layer!=="scr"||S.view!=="atlas"){S.evOn=false;ls.set("evOn",0);await setLayer("scr")}else setView("atlas")}else if(i===0){if(S.layer!=="state")await setLayer("state");else setView(mapView())}else setView("feed")});
$("#bEv").onclick=()=>{S.evOn=!S.evOn;if(S.evOn)S.rulOn=false;ls.set("evOn",S.evOn?1:0);ls.set("rulOn",S.rulOn?1:0);setView(mapView())};
$("#bRul").onclick=()=>{S.rulOn=!S.rulOn;if(S.rulOn)S.evOn=false;ls.set("evOn",S.evOn?1:0);ls.set("rulOn",S.rulOn?1:0);if(S.rulOn)rulers();setView(mapView())};

document.addEventListener("click",e=>{const b=e.target.closest("#relLeg button");if(!b)return;if(b.dataset.rt!==undefined){relOpen=!relOpen;ls.set("relOpen",relOpen?1:0);relLegend();return}if(b.dataset.rl!==undefined){XS.page="rel";XS.arg=null;setView("explore");return}if(b.dataset.rm){XS.page="mythT";XS.arg=b.dataset.rm;setView("explore");return}else if(b.dataset.rk){if(!openRel(b.dataset.rk)){relHi=relHi===b.dataset.rk?null:b.dataset.rk;paint()}}});


/* =====================================================================
   EXPLOREAZĂ: mitologie, religii, conducători
   ===================================================================== */
const xp=$("#xp"),XD={},XS={page:"home",arg:null};
const DV="?v="+encodeURIComponent(document.lastModified);
async function fetchResource(u){
 try{
  const r=await fetch(u+DV);
  if(r.status>=500)throw Error("Server unavailable");
  return r.ok?await r.json():null;
 }
 catch{
  try{const cached=await caches.match(u);return cached?await cached.json():null}catch{return null}
 }
}
const jget=u=>XD[u]||(XD[u]=fetchResource(u).then(v=>{if(v==null)delete XD[u];return v}));
const wenc=t=>encodeURIComponent(t.replace(/ /g,"_"));
const xwiki=(a,ar)=>S.lang==="ro"&&ar?"https://ro.wikipedia.org/wiki/"+wenc(ar):a?"https://en.wikipedia.org/wiki/"+wenc(a):ar?"https://ro.wikipedia.org/wiki/"+wenc(ar):"";
const ximg=(f,w)=>f?"https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(f)+"?width="+w:"";
const xext=h=>h?`<a data-ext href="${esc(h)}" aria-label="Wikipedia">${ICO(IC.ext)}</a>`:"";
const xhead=t=>`<div class="xh">${XS.page!=="home"&&XS.page!=="myth"?`<button class="ib" data-xb aria-label="${esc(L.xp.back)}"><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>`:""}<b>${esc(t)}</b></div>`;
const XI={myth:'<circle cx="12" cy="7" r="3"/><circle cx="5.5" cy="18" r="2.5"/><circle cx="18.5" cy="18" r="2.5"/><path d="M12 10v3M12 13l-6 2.5M12 13l6 2.5"/>',rel:'<path d="M12 3v18M7 8h10"/>',rul:'<path d="M4 17l2-9 4 4 2-6 2 6 4-4 2 9zM4 20h16"/>'};
const OFFLL={pharaoh:[31.2,30],rome:[12.5,41.9],byz:[28.97,41.01],hre:[11,50],fra:[2.35,48.85],eng:[-.12,51.5],uk:[-.12,51.5],sco:[-3.2,55.95],esp:[-3.7,40.4],por:[-9.14,38.72],hun:[19.04,47.5],pol:[19.94,50.06],boh:[14.42,50.08],rus:[37.6,55.75],ott:[28.97,41.01],trs:[23.6,46.77],rou:[26.1,44.43],pope:[12.45,41.9],cal:[44.4,33.3],chn:[116.4,39.9],jpn:[135.77,35.01],mug:[77.2,28.6],per:[51.4,35.7],ven:[12.33,45.44]};
const RELQ={};
function openRelInit(){if(!Object.keys(RELQ).length)for(const q in RELF)for(const kk of RELF[q])RELQ[kk]=q}
function openRel(k){XS.from="map";openRelInit();if(/^[sa]_/.test(k)){XS.page="scrT";XS.arg=k}else if(k.startsWith("m_")){XS.page="mythT";XS.arg=k.slice(2)}else if(RELQ[k]){XS.page="relT";XS.arg=RELQ[k]}else return false;setView("explore");return true}
let RSP=[];function mkRSP(R){RSP=[];for(const q in RELF){const r=R&&R.find(x=>x.q===q);if(!r||RELF[q].every(k=>k==="jai"||k==="tao"))continue;RSP.push({id:"rs:"+q,k:"rs",g:"rel",s:RELY[q],e:q==="Q9601"?651:2026,alive:q!=="Q9601",ro:r.ro.charAt(0).toUpperCase()+r.ro.slice(1),en:r.en,c:RELC[RELF[q][0]],links:({Q5043:10,Q432:9,Q9089:8,Q748:7,Q9268:6})[q]||4})}if(MYTHD)for(const c of MYTHD){const e=MYERA[c.id];if(!e||c.id==="hindu"||c.id==="japan")continue;RSP.push({id:"rs:m_"+c.id,k:"rs",g:"rel",s:e[0],e:e[1],alive:e[1]>=2026,ro:c.ro,en:c.en,c:c.c,links:2})}RSP.sort((a,b)=>a.s-b.s)}
let MYTHD=null;const MYERA={greek:[-1600,392],roman:[-750,392],norse:[100,1100],egypt:[-3100,392],hindu:[-1500,2026],japan:[600,2026],aztec:[1300,1521],celtic:[-800,500],mesop:[-3500,250],slavic:[500,1100]};
const MYLL={greek:[-500,22,38.5],roman:[100,12.5,41.9],norse:[900,15,62],egypt:[-1500,31,26],hindu:[300,78,22],japan:[700,137,36],aztec:[1450,-99.1,19.4],celtic:[-200,0,50],mesop:[-1800,44,32.5],slavic:[900,30,52]};
const RELF={Q9581:["con"],Q9316:["sik"],Q5043:["cat","ort","pro","chr"],Q9592:["cat"],Qtrd:["trd"],Q35032:["ort"],Q23540:["pro"],Q432:["isl","sun","shi"],Q748:["bud"],Q9089:["hin"],Q9268:["jud"],Q812767:["shi2"],Q9598:["tao"],Q9601:["zor"],Q9232:["jai"]};
const RELY={Q9581:-500,Q9316:1500,Q5043:33,Q9592:1054,Qtrd:-3000,Q35032:1054,Q23540:1517,Q432:610,Q748:-500,Q9089:-1500,Q9268:-1000,Q812767:-300,Q9598:-400,Q9601:-1000,Q9232:-500};
function goMap(y,lon,lat,k,pick){if(pick&&S.layer!=="state"){S.layer="state";ls.set("layer","state");setRelMap(false)}setView(mapView());if(y!=null){S.t=y+.5;setT(S.t)}if(lon!=null)setTimeout(()=>flyTo(lon,lat,k||4),60);
 if(pick){let n=0;const try_=()=>{const f=feats.find(pick.q?(x=>x.properties.qid===pick.q):(x=>d3.geoContains(x,[lon,lat])));if(f){const ll=lon!=null?[lon,lat]:d3.geoCentroid(f);openState(f,ll);if(lon==null)fitFeature(f)}else if(++n<12)setTimeout(try_,350)};setTimeout(try_,500)}}
function xgo(p,a){if(p==="home"){setView(mapView());return}if(p==="relMap"){S.evOn=false;ls.set("evOn",0);setLayer("rel");return}XS.page=p;XS.arg=a||null;renderXp()}
function xBack(){const p=XS.page;if((p==="mythT"||p==="relT"||p==="scrT")&&XS.from==="map"){XS.from=null;setView(mapView());return}if(p==="rul"||p==="offT"&&XS.from==="map"){XS.from=null;setView(mapView());return}if(p==="mythT")xgo("rel");else if(p==="relT")xgo("rel");else if(p==="rulT"||p==="offT")xgo("rul");else xgo("home")}
xp.addEventListener("click",e=>{const b=e.target.closest("button,[data-xg]");if(!b)return;
 if(b.dataset.xb!==undefined)xBack();else if(b.dataset.xg){const[p,a]=b.dataset.xg.split("|");xgo(p,a)}
 else if(b.dataset.gm){const[y,lo,la,q]=b.dataset.gm.split("|");goMap(+y,lo===""?null:+lo,la===""?null:+la,4,q?{q}:lo!==""&&b.dataset.pick?{}:null)}
 else if(b.dataset.gr){const fam=RELF[b.dataset.gr]||[];setRelMap(true).then(()=>{relHi=fam.length===1?fam[0]:fam.length?"fam:"+b.dataset.gr:null;ls.set("hint_atlas",1);goMap(RELY[b.dataset.gr]!=null?RELY[b.dataset.gr]:+b.dataset.y);paint();toast(L.xp.relHint)})}});
const mythList=(D,X)=>D&&D.length?D.map(c=>`<button class="xr xm" data-xg="mythT|${c.id}"><span class="ms">${c.n.filter(n=>n[3]).slice(0,3).map(n=>`<img src="${esc(ximg(n[3],96))}" alt="" loading="lazy" onerror="this.remove()">`).join("")}</span><span><b><i class="rd" style="display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:7px;background:${MYC[c.id]||"var(--acc)"}"></i>${esc(S.lang==="ro"?c.ro:c.en+" mythology")}</b><small>${esc(c.n.slice().sort((x,y)=>y[6]-x[6]).slice(0,3).map(n=>S.lang==="ro"&&n[2]?n[2]:n[1]).join(" · "))}</small><small>${esc(X.gods(c.n.length))}${MYERA[c.id]?" · "+esc(fmtY(MYERA[c.id][0])+" – "+(MYERA[c.id][1]>=2026?(S.lang==="ro"?"azi":"today"):fmtY(MYERA[c.id][1]))):""}</small></span></button>`).join(""):`<p class="xnote">${esc(X.none)}</p>`;
let RBR=null;
async function relBranches(q){if(!RBR)RBR=await jget("data/rel_branches.json")||{};const L0=RBR[q];if(!L0||!L0.length)return"";const ro=S.lang==="ro",kid={};for(const n of L0)(kid[n.p||""]=kid[n.p||""]||[]).push(n);
 const base=RELF[q]?RELC[RELF[q][0]]:"#9A8F7A",out=[];
 const walk=(p,d,col)=>{for(const n of (kid[p]||[]).sort((a,b)=>a.y-b.y)){const c=n.k&&RELC[n.k]?RELC[n.k]:col;out.push(`<div class="bn" style="--d:${d};--bc:${c}"><i></i><div><div class="bt"><b>${esc(ro?n.ro:n.en)}</b><span>${esc(fmtY(n.y))}</span></div><p>${esc(ro?n.wr:n.we)}</p>${(ro?n.tr:n.te)?`<small>${esc((ro?"Azi: ":"Today: ")+(ro?n.tr:n.te))}</small>`:""}</div></div>`);walk(n.id,Math.min(d+1,3),c)}};
 walk("",0,base);return `<div class="secT">${esc(ro?"Cum s-a ramificat":"How it branched")}</div><div class="btree">${out.join("")}</div>`}
let RINFO=null;
async function relInfoCard(k){if(!RINFO)RINFO=await jget("data/rel_info.json")||{};const i=RINFO[k];if(!i)return"";const o=i[S.lang==="ro"?"ro":"en"],ro=S.lang==="ro";
 const rows=[[ro?"Apariție":"Began",o.w],[ro?"De unde":"Where",o.f],[ro?"Azi":"Today",o.x],[ro?"Tip":"Type",o.t]];
 const bk=(o.b&&o.b.length)?`<p><small>${esc(ro?(o.b.length>1?"Cărți de căpătâi":"Carte de căpătâi"):"Key texts")}</small>${o.b.map(b=>`<b>${esc(b[0])}</b> – ${esc(b[1])}`).join("<br>")}</p>`:"";const om=o.o?`<p><a class="xl" data-ext href="https://omniglot.com/${esc(o.o)}">${esc(ro?"Vezi pe Omniglot ›":"See on Omniglot ›")}</a></p>`:"";const sc=SCRD&&SCRD.s.find(x=>x.id===k),nn=sc&&(Array.isArray(sc.n)?sc.n:sc.n&&sc.n[S.lang])||[],sm=sc&&sc.a?`<div class="smp" dir="${sc.r?"rtl":"ltr"}" aria-label="${esc(ro?"Litere de probă, cu numele sau sensul lor":"Sample letters, with their name or meaning")}">${Array.from(sc.a).map((c,j)=>`<span><b style="font-family:${sc.f?sc.f+",":""}serif">${esc(c)}</b><i>${esc(nn[j]||"")}</i></span>`).join("")}</div>`:"";return `<div class="rinfo">${sm}${rows.map(r=>`<div><small>${esc(r[0])}</small><span>${esc(r[1])}</span></div>`).join("")}<p><small>${esc(ro?"În esență":"In short")}</small>${esc(o.d)}</p>${bk}${om}</div>`}
async function renderXp(){const p=XS.page==="myth"?"rel":XS.page,X=L.xp;let h="",after=null;
 if(p==="mythT"){const D=await jget("data/myth.json"),c=D&&D.find(x=>x.id===XS.arg);if(!c){xgo("myth");return}const m=MYLL[c.id];h=xhead(S.lang==="ro"?c.ro:c.en+" mythology").replace(/<\/div>$/,m?`<button class="pill" data-gm="${m[0]}|${m[1]}|${m[2]}">${esc(X.onMap)}</button></div>`:"</div>")+`<div class="xb" style="--cc:${c.c}">${await relInfoCard("m_"+c.id)}${(()=>{const I=MYI[c.id],e=MYERA[c.id],ro=S.lang==="ro";return I?`<div class="mhero"><p>${esc(I.i[ro?0:1])}</p><div class="mh2">${esc(ro?"Surse: ":"Sources: ")+esc(I.s[ro?0:1])}</div></div>`:""})()}<div class="secT">${S.lang==="ro"?"Cine e cine":"Who's who"}</div><div class="mchips" id="mch"></div><div class="mwho" id="mwho"></div><div class="secT" style="margin-top:14px">${S.lang==="ro"?"Arborele familiei":"Family tree"}</div><div id="xfam"></div></div>`;after=()=>{drawFam(c);drawWho(c)}}
 else if(p==="rel"){const D=await jget("data/religions.json"),M=await jget("data/myth.json");h=xhead(X.rel)+`<div class="xb"><button class="xc" data-xg="relMap"><i><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg></i><span><b>${esc(X.relMap)}</b><small>${esc(X.relMapS)}</small></span></button><div class="secT">${esc(X.relH)}</div>${D&&D.length?D.map(r=>{const y=RELY[r.q]!=null?RELY[r.q]:r.inc;const c=RELF[r.q]||["x"];return `<button class="xr" data-xg="relT|${r.q}"><i class="rd" style="background:${RELC[c[0]]}"></i><span><b>${esc(S.lang==="ro"&&r.ro?r.ro:r.en)}</b><small>${y!=null?esc(X.founded+" "+fmtY(y)):""}</small></span>${xext(xwiki(r.a,r.ar))}</button>`}).join(""):""}<div class="secT">${esc(X.mythH)}</div>${mythList(M,X)}</div>`}
 else if(p==="scrT"){await loadScr();const k=XS.arg,c=SCRD.s.find(x=>x.id===k);if(!c){xgo("rel");return}h=xhead(S.lang==="ro"?c.ro:c.en)+`<div class="xb">${await relInfoCard(k)}</div>`}
 else if(p==="relT"){const D=await jget("data/religions.json"),r=D&&D.find(x=>x.q===XS.arg);if(!r){xgo("rel");return}
  const BR=await relBranches(r.q);
  h=xhead(S.lang==="ro"&&r.ro?r.ro:r.en).replace(/<\/div>$/,`<button class="pill" data-gr="${r.q}" data-y="${RELY[r.q]!=null?RELY[r.q]:r.inc==null?"":r.inc}">${esc(X.onMap)}</button></div>`)+`<div class="xb">${r.img?`<img src="${esc(ximg(r.img,640))}" alt="" loading="lazy" style="width:100%;max-height:200px;object-fit:cover;border-radius:16px" onerror="this.remove()">`:""}${await relInfoCard(r.q)}<div class="xr"><span><b>${esc(S.lang==="ro"&&r.ro?r.ro:r.en)}</b></span>${xext(xwiki(r.a,r.ar))}</div>${r.q==="Q9089"||r.q==="Q812767"?`<button class="xc" data-xg="mythT|${r.q==="Q9089"?"hindu":"japan"}" style="margin-top:10px"><span><b>${esc(S.lang==="ro"?"Mituri și zei":"Myths and gods")}</b><small>${esc(S.lang==="ro"?"Zeii și poveștile acestei religii":"The gods and stories of this religion")}</small></span></button>`:""}${BR}</div>`}
 else if(p==="rul"){const D={...await jget("data/rulers_names.json"),...dacNames,...roNames};const list=D?Object.entries(D).map(([q,a])=>({q,n:pName({NAME:a[0],qid:q}),a})).sort((x,y)=>x.n.localeCompare(y.n,S.lang)):[];
  const O=await OFFP;
  h=xhead(X.rul)+`<div class="xb">${O&&O.length?`<div class="secT">${esc(X.titles)}</div><div>${O.map(o=>`<button class="xr" data-xg="offT|${o.id}"><span><b>${esc(S.lang==="ro"?o.ro:o.en)}</b><small>${esc(fmtY(o.l[0][0]))} – ${esc(fmtY(o.l[o.l.length-1][1]||o.l[o.l.length-1][0]))} · ${esc(L.xp.rulN(o.l.length))}</small></span></button>`).join("")}</div><div class="secT">${esc(X.states)}</div>`:""}<input class="xs" id="xsr" type="search" placeholder="${esc(X.srch)}" autocomplete="off">${list.length?`<div id="xl"></div>`:`<p class="xnote">${esc(X.none)}</p>`}</div>`;
  after=()=>{const box=$("#xl"),inp=$("#xsr");if(!box)return;const draw=()=>{const t=inp.value.trim().toLowerCase();box.innerHTML=list.filter(x=>!t||x.n.toLowerCase().includes(t)).slice(0,300).map(x=>`<button class="xr" data-xg="rulT|${x.q}"><span><b>${esc(x.n)}</b><small>${esc(fmtY(x.a[1]))} – ${esc(fmtY(x.a[2]>=9999?2024:x.a[2]))} · ${esc(L.xp.rulN(RULD?.[x.q]?.length??x.a[3]))}</small></span></button>`).join("")};inp.oninput=draw;draw()}}
 else if(p==="offT"){const O=await OFFP,o=O&&O.find(x=>x.id===XS.arg);if(!o){xgo("rul");return}
  const ll=OFFLL[o.id]||["",""];let last=null,hh="";
  for(const r of localizeRulers(o.l)){const fam=S.lang==="ro"&&r[7]?r[7]:r[6]||"";if(fam!==last){hh+=`<div class="dyn">${esc(fam||X.dyn)}</div>`;last=fam}
   hh+=`<button class="xr" data-pick="1" data-gm="${r[0]}|${ll[0]}|${ll[1]}"><span><b>${esc(S.lang==="ro"&&r[4]?r[4]:r[3])}</b><small>${esc(fmtY(r[0])+(r[1]!=null&&r[1]!==r[0]?" – "+fmtY(r[1]):""))}</small></span>${xext(r[5]?"https://en.wikipedia.org/wiki/"+wenc(r[5]):"https://www.wikidata.org/wiki/"+r[2])}</button>`}
  h=xhead(S.lang==="ro"?o.ro:o.en)+`<div class="xb"><p class="xnote">${esc(X.tapMap)}</p><div>${hh}</div></div>`}
 else if(p==="rulT"){const [R,N]=await Promise.all([rulers(),jget("data/rulers_names.json")]);const q=XS.arg,L0=R&&R[q],nm0=dacNames[q]||roNames[q]||N?.[q];if(!L0){xgo("rul");return}
  h=xhead(pName({NAME:nm0?nm0[0]:"",qid:q}))+`<div class="xb"><div><p class="xnote">${esc(X.tapMap)}</p>${L0.map(r=>`<button class="xr" data-gm="${r[0]}|||${q}"><span><b>${esc(S.lang==="ro"&&r[4]?r[4]:r[3])}</b><small>${esc(fmtY(r[0])+(r[1]!=null&&r[1]!==r[0]?" – "+fmtY(r[1]):""))}</small></span>${xext(r[5]?"https://en.wikipedia.org/wiki/"+wenc(r[5]):"https://www.wikidata.org/wiki/"+r[2])}</button>`).join("")}</div></div>`}
 xp.innerHTML=h;const bd=xp.querySelector(".xb");if(bd)bd.scrollTop=0;if(after)after()}
/* arbore genealogic: generații pe rânduri, părinți deasupra copiilor, soți/soții alături */
const MYI={
greek:{reg:["Grecia și Marea Egee","Greece and the Aegean"],i:["Povești despre zeii Olimpului, eroi și monștri. Zeus și frații lui i-au răsturnat pe Titani și au împărțit lumea: cerul, marea și lumea morților.","Stories of the Olympian gods, heroes and monsters. Zeus and his brothers overthrew the Titans and divided the world: sky, sea and underworld."],s:["Homer, Hesiod","Homer, Hesiod"]},
roman:{reg:["Roma și Imperiul","Rome and its empire"],i:["Romanii au preluat zeii greci sub nume latine (Jupiter, Venus, Marte) și au adăugat zei ai statului și ai casei. Religia însemna ritual și loialitate față de cetate.","The Romans took over Greek gods under Latin names (Jupiter, Venus, Mars) and added gods of the state and the home. Religion meant ritual and loyalty to the city."],s:["Vergiliu, Ovidiu, Livius","Virgil, Ovid, Livy"]},
norse:{reg:["Scandinavia și Islanda","Scandinavia and Iceland"],i:["Zeii trăiesc în Asgard și știu că lumea se va sfârși la Ragnarök. Odin caută înțelepciune, Thor apără oamenii cu ciocanul, Freya conduce o parte din morți.","The gods live in Asgard and know the world will end at Ragnarök. Odin seeks wisdom, Thor defends people with his hammer, Freya takes part of the dead."],s:["Edda în proză, Edda poetică","Prose and Poetic Edda"]},
egypt:{reg:["Valea Nilului","The Nile Valley"],i:["Zeii sunt legați de Nil, soare și viața de apoi. Ra, Osiris, Isis și Horus povestesc lupta dintre ordine (maat) și haos și promisiunea renașterii.","The gods are tied to the Nile, the sun and the afterlife. Ra, Osiris, Isis and Horus tell of the struggle between order (maat) and chaos, and of rebirth."],s:["Textele piramidelor, Cartea Morților","Pyramid Texts, Book of the Dead"]},
hindu:{reg:["Subcontinentul indian","Indian subcontinent"],i:["O tradiție vie de peste trei mii de ani. Brahma creează, Vishnu menține, Shiva transformă, iar Devi e puterea divină. Povești mari: Ramayana și Mahabharata.","A living tradition over three thousand years old. Brahma creates, Vishnu sustains, Shiva transforms, and Devi is divine power. Great stories: Ramayana and Mahabharata."],s:["Vedele, Puranele, epopeile","Vedas, Puranas, epics"]},
japan:{reg:["Japonia","Japan"],i:["Kami sunt spirite ale naturii, locurilor și strămoșilor. Amaterasu, zeița soarelui, e strămoașa familiei imperiale. Șintoismul trăiește și azi în temple și festivaluri.","Kami are spirits of nature, places and ancestors. Amaterasu, the sun goddess, is the ancestor of the imperial line. Shinto lives on today in shrines and festivals."],s:["Kojiki, Nihon Shoki","Kojiki, Nihon Shoki"]},
aztec:{reg:["Valea Mexicului","Valley of Mexico"],i:["Aztecii credeau că zeii s-au sacrificat ca să creeze lumea și că oamenii trebuie să țină soarele pe cer. Huitzilopochtli, Quetzalcoatl și Tlaloc erau centrali.","The Aztecs believed the gods sacrificed themselves to create the world and that people must keep the sun in the sky. Huitzilopochtli, Quetzalcoatl and Tlaloc were central."],s:["Codexuri, cronica lui Sahagún","Codices, Sahagún's chronicle"]},
celtic:{reg:["Galia, Britania, Irlanda","Gaul, Britain, Ireland"],i:["Celții nu au lăsat texte sacre. Zeii îi cunoaștem din inscripții romane și din legende irlandeze și galeze scrise de călugări mai târziu, deci imaginea e fragmentară.","The Celts left no sacred texts. We know the gods from Roman inscriptions and later Irish and Welsh legends written by monks, so the picture is fragmentary."],s:["Inscripții galo-romane, Mabinogion","Gallo-Roman inscriptions, Mabinogion"]},
mesop:{reg:["Mesopotamia","Mesopotamia"],i:["Cele mai vechi povești scrise despre zei: Anu, Enlil, Enki, Inanna și Marduk. Epopeea lui Ghilgameș și Enuma Eliș spun cum au fost create lumea și oamenii.","The oldest written stories of gods: Anu, Enlil, Enki, Inanna and Marduk. The Epic of Gilgamesh and Enuma Elish tell how the world and humans were made."],s:["Tablițe cuneiforme","Cuneiform tablets"]},
slavic:{reg:["Europa de Est","Eastern Europe"],i:["Zeii slavilor sunt reconstituiți din puține surse. Perun (tunetul), Veles (lumea de jos și vitele) și Svarog (focul) apar în cronici și folclor, dar multe detalii rămân incerte.","Slavic gods are reconstructed from few sources. Perun (thunder), Veles (underworld and cattle) and Svarog (fire) appear in chronicles and folklore, but many details remain uncertain."],s:["Cronici medievale, folclor","Medieval chronicles, folklore"]}};
const MTAG=[["sky",/sky|thunder|storm|lightning|weather|rain|wind/i,"Cer și furtună","Sky & storm"],["sea",/\bsea|ocean|water|river/i,"Mare și ape","Sea & waters"],["war",/war|battle|combat|conquer|military|victory/i,"Război","War"],["love",/love|beauty|desire|marriage|fertility|childbirth|sex/i,"Iubire și fertilitate","Love & fertility"],["death",/death|underworld|afterlife|dead|funer|hell/i,"Moarte și lumea de jos","Death & underworld"],["sun",/\bsun|moon|light|dawn|\bday|night|star|sky/i,"Soare, lună, noapte","Sun, moon, night"],["nat",/nature|forest|harvest|agricultur|hunt|animal|earth|crop|wine|grain|plant/i,"Natură și recolte","Nature & harvest"],["wis",/wisdom|knowledge|writing|magic|craft|smith|poetry|music|medicine|healing|art\b|trick/i,"Înțelepciune și meșteșug","Wisdom & craft"]];
function drawWho(c,tag){const box=$("#mwho");if(!box)return;const ro=S.lang==="ro",nm=n=>ro&&n[2]?n[2]:n[1],ds=n=>(ro&&n[8]?n[8]:n[7])||"";
 const all=c.n.filter(n=>n[7]||n[8]).sort((a,b)=>b[6]-a[6]);const tg=MTAG.filter(t=>all.filter(n=>t[1].test(n[7]||"")).length>=2);
 const list=(tag?all.filter(n=>(MTAG.find(t=>t[0]===tag)||[])[1].test(n[7]||"")):all).slice(0,tag?14:8);
 const ch=$("#mch");ch.innerHTML=tg.map(t=>`<button class="pill" data-mt="${t[0]}" aria-pressed="${tag===t[0]}">${esc(ro?t[2]:t[3])}</button>`).join("");
 ch.onclick=e=>{const b=e.target.closest("[data-mt]");if(b)drawWho(c,b.dataset.mt===tag?null:b.dataset.mt)};
 box.innerHTML=list.map(n=>`<button class="mw" data-q="${n[0]}"><span class="ph">${n[3]?`<img src="${esc(ximg(n[3],160))}" alt="" loading="lazy" onerror="this.remove()">`:""}<span>${esc(nm(n).charAt(0))}</span></span><b>${esc(nm(n))}</b><small${ro&&!n[8]&&n[7]?` data-en="${esc(n[7])}"`:""}>${esc(ds(n).replace(/^(an? |the )/i,"").replace(/\s+(în|in)\s+(the\s+)?(religia\s+și\s+)?(mitologia|religia|religion|mythology|Greek|Roman)[^,.;]*$/i,"").slice(0,90))}</small></button>`).join("")||`<p class="xnote">${esc(L.xp.none)}</p>`;
 if(ro&&canTr()){const els=[...box.querySelectorAll("small[data-en]")];if(els.length)(S.native?fetch("/api/translate",{method:"POST",body:JSON.stringify({t:els.map(e=>e.dataset.en)})}).then(r=>r.json()).then(r=>r.ready?r.t:null):mtWeb(els.map(e=>e.dataset.en))).then(r=>{if(r)els.forEach((e,i)=>{if(r[i]&&e.isConnected)e.textContent=r[i].replace(/^(an? |the )/i,"").slice(0,90)})}).catch(()=>{})}
 box.onclick=e=>{const b=e.target.closest("[data-q]");if(!b)return;drawFam(c,b.dataset.q);const f=$("#xfam");if(f)f.scrollIntoView({behavior:"smooth",block:"start"})}}
function drawFam(c,focus){const box=$("#xfam");if(!box)return;const N=new Map(c.n.map(n=>[n[0],n])),X=L.xp;
 const deg=new Map();for(const [d,p] of c.e){deg.set(d,(deg.get(d)||0)+1);deg.set(p,(deg.get(p)||0)+1)}
 let f=focus||XS.foc&&XS.foc[c.id];if(!f||!N.has(f))f=[...deg.keys()].filter(k=>N.has(k)).sort((a,b)=>(N.get(b)[6]+deg.get(b)*3)-(N.get(a)[6]+deg.get(a)*3))[0]||c.n[0][0];
 XS.foc=XS.foc||{};XS.foc[c.id]=f;
 const nmx=n=>S.lang==="ro"&&n[2]?n[2]:n[1];
 const par=k=>{const o={};for(const [d,p,t] of c.e)if(d===k&&(t==="f"||t==="m")&&N.has(p))o[t]=p;return o};
 const kidsOf=k=>c.e.filter(e=>e[1]===k&&(e[2]==="f"||e[2]==="m")&&N.has(e[0])).map(e=>e[0]);
 const P=par(f),pa=[P.f,P.m].filter(Boolean);
 const sib=[...new Set([...pa.flatMap(kidsOf),...c.e.filter(e=>e[2]==="b"&&(e[0]===f||e[1]===f)).map(e=>e[0]===f?e[1]:e[0]).filter(k=>N.has(k))])].filter(k=>k!==f).slice(0,8);
 const U=new Map();for(const e of c.e)if(e[2]==="s"&&(e[0]===f||e[1]===f)){const o=e[0]===f?e[1]:e[0];if(N.has(o)&&o!==f)U.set(o,[])}
 const lone=[];for(const k of new Set(kidsOf(f))){const pp=par(k),o=pp.f===f?pp.m:pp.f;if(o&&o!==f){if(!U.has(o))U.set(o,[]);U.get(o).push(k)}else lone.push(k)}
 const unions=[...U.entries()].sort((a,b)=>b[1].length-a[1].length);if(lone.length)unions.push([null,lone]);
 const NW=88,CW=96,R0=8,R1=pa.length?160:8,R2=R1+175,R3=R2+150,PH=33;
 const ub=unions.map(([s,ks])=>Math.max(1,ks.length)*CW);const uW=ub.reduce((a,b)=>a+b+16,0);
 const sibL=sib.slice(0,Math.ceil(sib.length/2)),sibR=sib.slice(Math.ceil(sib.length/2));
 const Wd=Math.max(uW,(sib.length+1)*CW,pa.length*CW,box.clientWidth-8)+16;const cx=Wd/2;
 const pos=[],at=new Map(),put=(k,x,y,big)=>{pos.push({k,x,y,big});at.set(k+"@"+y,x+NW/2)};
 pa.forEach((k,i)=>put(k,cx+(i-(pa.length-1)/2)*CW-NW/2,R0));
 sibL.forEach((k,i)=>put(k,cx-(sibL.length-i)*CW-NW/2,R1));put(f,cx-NW/2,R1,true);sibR.forEach((k,i)=>put(k,cx+(i+1)*CW-NW/2,R1));
 let ux=cx-uW/2+8;const ublk=[];unions.forEach(([s,ks],i)=>{const w=ub[i],mid=ux+w/2;if(s)put(s,mid-NW/2,R2);ks.forEach((k,j)=>put(k,mid+(j-(ks.length-1)/2)*CW-NW/2,R3));ublk.push({mid,s,ks});ux+=w+16});
 const H=ublk.some(u=>u.ks.length)?R3+118:ublk.length?R2+118:R1+150;
 const st=`stroke="${c.c}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"`,cy=y=>y+34;let ln="";
 if(pa.length){const px=pa.map(k=>at.get(k+"@"+R0)),pm=(Math.min(...px)+Math.max(...px))/2,by=R1-22;
  if(pa.length===2)ln+=`<path d="M${px[0]} ${cy(R0)}H${px[1]}" ${st} stroke-width="3.5"/>`;
  const xs=[...sibL,f,...sibR].map(k=>at.get(k+"@"+R1));ln+=`<path d="M${pm} ${cy(R0)}V${by}M${Math.min(...xs,pm)} ${by}H${Math.max(...xs,pm)}" ${st}/>`;for(const x of xs)ln+=`<path d="M${x} ${by}V${cy(R1)}" ${st}/>`}
 if(ublk.length){const by=R2-24;const xs=ublk.map(u=>u.mid);ln+=`<path d="M${cx} ${cy(R1)}V${by}M${Math.min(...xs,cx)} ${by}H${Math.max(...xs,cx)}" ${st} stroke-width="3.5"/>`;
  for(const u of ublk){const ky=R3-22;ln+=`<path d="M${u.mid} ${by}V${u.s?cy(R2):ky}" ${st} ${u.s?'stroke-width="3.5"':""}/>`;if(u.ks.length){const kx=u.ks.map(k=>at.get(k+"@"+R3));ln+=`<path d="M${u.mid} ${u.s?cy(R2):ky}V${ky}M${Math.min(...kx,u.mid)} ${ky}H${Math.max(...kx,u.mid)}" ${st}/>`;for(const x of kx)ln+=`<path d="M${x} ${ky}V${cy(R3)}" ${st}/>`}}}
 const card=({k,x,y,big})=>{const n=N.get(k);const w=xwiki(n[4],n[5]);const t=y===R0&&pa.length?(k===P.f?X.father:X.mother):y===R2?L.spouseT:"";
  return `<button class="fn${big?" on":""}" data-fq="${k}" style="left:${x}px;top:${y}px"><span class="ph">${n[3]?`<img src="${esc(ximg(n[3],big?200:120))}" alt="" loading="lazy" onerror="this.remove()">`:""}<span>${esc(nmx(n).charAt(0))}</span></span><b>${esc(nmx(n))}</b>${t?`<small>${esc(t)}</small>`:""}${big&&w?`<a class="fw" data-ext href="${esc(w)}">${ICO(IC.ext)}Wikipedia</a>`:""}</button>`};
 box.innerHTML=`<div class="ftree"><div class="fcan" style="width:${Wd}px;height:${H}px"><svg width="${Wd}" height="${H}" aria-hidden="true">${ln}</svg>${pos.map(card).join("")}</div></div>`+
  `<div class="secT" style="margin-top:6px">${esc(X.others)}</div><div class="fo">${c.n.filter(n=>n[0]!==f&&!pos.some(p=>p.k===n[0])).sort((a,b)=>b[6]-a[6]).map(n=>`<button data-fq="${n[0]}"><span class="ph">${n[3]?`<img src="${esc(ximg(n[3],96))}" alt="" loading="lazy" onerror="this.remove()">`:""}<span>${esc(nmx(n).charAt(0))}</span></span><b>${esc(nmx(n))}</b></button>`).join("")}</div><input class="xs" id="fsr" list="fdl" placeholder="${esc(X.findGod)}" autocomplete="off"><datalist id="fdl">${c.n.map(n=>`<option value="${esc(nmx(n))}">`).join("")}</datalist>`;
 const fn=N.get(f),de=S.lang==="ro"?(fn[8]||fn[7]||""):(fn[7]||fn[8]||"");
 box.insertAdjacentHTML("afterbegin",`<div class="fdesc"><b>${esc(nmx(fn))}</b><p id="fdp">${esc(de?de.charAt(0).toUpperCase()+de.slice(1):"")}</p></div>`);
 if(de&&S.lang==="ro"&&!fn[8]&&canTr()&&!S.native)mtWeb([de]).then(r=>{const p=$("#fdp");if(p&&r&&r[0])p.textContent=r[0].charAt(0).toUpperCase()+r[0].slice(1)}).catch(()=>{});
 const inp=$("#fsr");inp.onchange=()=>{const v=inp.value.trim().toLowerCase();const n=c.n.find(n=>nmx(n).toLowerCase()===v)||c.n.find(n=>nmx(n).toLowerCase().startsWith(v));if(n)drawFam(c,n[0])};
 const tr=box.querySelector(".ftree"),fc=tr.querySelector(".fcan"),iw=tr.clientWidth-12,zf=Wd>iw+2?Math.max(.6,iw/Wd):1;if(zf<1){fc.style.zoom=zf;if(Wd*zf<=iw+2)tr.style.overflowX="hidden"}tr.scrollLeft=Math.max(0,cx*zf-tr.clientWidth/2);
 box.querySelectorAll(".ph img").forEach(i=>i.onload=()=>i.nextElementSibling&&i.nextElementSibling.remove());
 box.onclick=e=>{if(e.target.closest("a"))return;const b=e.target.closest("[data-fq]");if(b&&b.dataset.fq!==f){drawFam(c,b.dataset.fq);box.scrollTop=0}}}
function drawTree(c){const box=$("#xtree");if(!box)return;const N=new Map(c.n.map(n=>[n[0],n])),par=new Map(),sp=new Map(),has=new Set();
 for(const [d,p,t] of c.e){has.add(d);has.add(p);if(t==="s"){(sp.get(d)||sp.set(d,[]).get(d)).push(p);(sp.get(p)||sp.set(p,[]).get(p)).push(d)}else(par.get(d)||par.set(d,[]).get(d)).push(p)}
 const gen=new Map();for(const k of has)gen.set(k,0);
 for(let it=0;it<12;it++){let ch=false;for(const [d,ps] of par){const g=Math.max(...ps.map(p=>gen.get(p)||0))+1;if(g>gen.get(d)){gen.set(d,g);ch=true}}
  for(const [a,bs] of sp){for(const b of bs){const g=Math.max(gen.get(a),gen.get(b));if(gen.get(a)<g||gen.get(b)<g){gen.set(a,g);gen.set(b,g);ch=true}}}if(!ch)break}
 const rows=[];for(const [k,g] of gen){(rows[g]=rows[g]||[]).push(k)}
 const sl=k=>N.get(k)?N.get(k)[6]:0,X=new Map(),DX=86,DY=118,PADX=24,PADY=26;
 for(const r of rows.filter(Boolean))r.sort((a,b)=>sl(b)-sl(a));
 const R=rows.filter(Boolean);
 for(let pass=0;pass<2;pass++)for(let i=0;i<R.length;i++){const want=k=>{const ps=(par.get(k)||[]).filter(p=>X.has(p));return ps.length?ps.reduce((a,p)=>a+X.get(p),0)/ps.length:null};
  const base=R[i].slice().sort((a,b)=>{const wa=want(a),wb=want(b);return wa==null&&wb==null?sl(b)-sl(a):wa==null?1:wb==null?-1:wa-wb});
  const out=[];for(const k of base){if(out.includes(k))continue;out.push(k);for(const s of sp.get(k)||[])if(R[i].includes(s)&&!out.includes(s))out.push(s)}
  R[i]=out;const ds=out.map((k,j)=>{const w=want(k);return w==null?null:w-j*DX}).filter(x=>x!=null);
  const sh=ds.length?ds.reduce((a,b)=>a+b,0)/ds.length:PADX;out.forEach((k,j)=>X.set(k,sh+j*DX))}
 let mn=1e9;for(const v of X.values())mn=Math.min(mn,v);for(const k of X.keys())X.set(k,X.get(k)-mn+PADX);
 let maxX=0;for(const v of X.values())maxX=Math.max(maxX,v);const Wd=Math.max(maxX+DX+PADX,box.clientWidth);
 const Y=new Map();R.forEach((r,i)=>r.forEach(k=>Y.set(k,PADY+i*DY)));
 const others=c.n.filter(n=>!has.has(n[0]));let ox=PADX,oy=PADY+R.length*DY+22,perRow=Math.max(1,Math.floor((Wd-PADX)/DX)),pos=[];
 others.forEach((n,i)=>pos.push([n,PADX+(i%perRow)*DX,oy+Math.floor(i/perRow)*DY]));
 const H=oy+Math.ceil(others.length/perRow)*DY+10;
 let lines="";const cx=k=>X.get(k)+39,cy=k=>Y.get(k);
 for(const [d,ps] of par)for(const p of ps){if(!X.has(d)||!X.has(p))continue;const x1=cx(p),y1=cy(p)+64,x2=cx(d),y2=cy(d)-2,m=(y1+y2)/2;lines+=`<path d="M${x1} ${y1}C${x1} ${m} ${x2} ${m} ${x2} ${y2}" fill="none" stroke="${c.c}" stroke-opacity=".55" stroke-width="1.6"/>`}
 const seen=new Set();for(const [a,bs] of sp)for(const b of bs){const k=a<b?a+b:b+a;if(seen.has(k)||!X.has(a)||!X.has(b))continue;seen.add(k);const ya=cy(a)+29,yb=cy(b)+29;const xa=cx(a),xb=cx(b);lines+=Math.abs(ya-yb)<2?`<path d="M${Math.min(xa,xb)+30} ${ya}H${Math.max(xa,xb)-30}" stroke="${c.c}" stroke-width="2" stroke-dasharray="3 4" fill="none"/>`:`<path d="M${xa} ${ya+30}C${xa} ${ya+60} ${xb} ${yb+60} ${xb} ${yb+30}" stroke="${c.c}" stroke-width="1.6" stroke-dasharray="3 4" fill="none" stroke-opacity=".7"/>`}
 const nodeH=(n,x,y)=>{const nmx=S.lang==="ro"&&n[2]?n[2]:n[1],w=xwiki(n[4],n[5]),tag=w?"a":"div";return `<${tag} class="xn" style="left:${x}px;top:${y}px" ${w?`data-ext href="${esc(w)}"`:""}><div class="ph">${n[3]?`<img src="${esc(ximg(n[3],120))}" alt="" loading="lazy" onerror="this.remove()">`:""}<span>${esc(nmx.charAt(0))}</span></div><em>${esc(nmx)}</em></${tag}>`};
 let nodes="";for(const k of has){if(N.has(k))nodes+=nodeH(N.get(k),X.get(k),Y.get(k))}
 let oh="";if(others.length)oh=`<div class="xnote" style="position:absolute;left:${PADX}px;top:${oy-26}px">${esc(L.xp.others)}</div>`;
 for(const [n,x,y] of pos)nodes+=nodeH(n,x,y);
 box.innerHTML=`<svg width="${Wd}" height="${H}" aria-hidden="true">${lines}</svg><div style="position:relative;width:${Wd}px;height:${H}px">${nodes}${oh}</div>`;
 // portretul acoperă litera dacă se încarcă
 box.querySelectorAll(".ph img").forEach(i=>{i.nextElementSibling&&(i.onload=()=>i.nextElementSibling.remove())});
 box.scrollLeft=Math.max(0,(Wd-box.clientWidth)/2)}
/* =====================================================================
   PORNIRE
   ===================================================================== */
new ResizeObserver(()=>{const w=W,h=H;size();if(RT&&(w!==W||h!==H))frameStep(RT.r.steps[RT.i]);schedule()}).observe(stage);
new ResizeObserver(()=>schedule()).observe(tlw);
drawChips();setView(S.view,true);applyTheme();
if(S.mode==="3d"){zoom.scaleExtent([.75,14]);stage.classList.add("globe")}
size();
{const z=ls.get("zt",null);if(S.mode==="2d"&&W){if(z)svg.call(zoom.transform,d3.zoomIdentity.translate(z[0]*W,z[1]*H).scale(z[2]));else{const k=W<600?4.4:2.6,p=p2([24,46]);svg.call(zoom.transform,d3.zoomIdentity.translate(W/2-p[0]*k,H/2-p[1]*k).scale(k))}}}
setT(S.t);
if("serviceWorker" in navigator&&location.protocol==="https:"||location.hostname==="localhost")navigator.serviceWorker&&navigator.serviceWorker.register("sw.js").then(async()=>{
 // The worker does not control the first page load. Prime this script on first install.
 if(!navigator.serviceWorker.controller){
  await navigator.serviceWorker.ready;
  await fetch("data/antiquity.js");
 }
}).catch(()=>{});
/* actualizare automată pe web: când apare o versiune nouă, pagina se reîncarcă singură (la revenire în aplicație sau la 10 min) */
if(!S.native&&location.protocol.startsWith("http")){let V0=null;const chk=()=>fetch("version.txt?"+Date.now(),{cache:"no-store"}).then(r=>r.ok?r.text():null).then(v=>{v=v&&v.trim();if(!v)return;if(V0==null)V0=v;else if(v!==V0&&!S.playing){toast(S.lang==="ro"?"Versiune nouă – se reîncarcă":"New version – reloading");setTimeout(()=>location.reload(),900)}}).catch(()=>{});
 chk();setInterval(chk,10*60e3);document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")chk()})}
const OFF={busy:false,done:0,total:0,ok:ls.get("offlineVersion","")===DV?ls.get("offline",0):0};
async function offlineAll(){if(OFF.busy)return;OFF.ok=0;ls.set("offline",0);let idx;try{idx=await clioIdx()}catch{CLIO=null;toast(L.offFail);renderSet();return}let urls=idx.chunks.map(c=>"maps/clio/c"+c+".json").concat(["maps/2010.json","maps/modern_borders.json","maps/north_borders.json","maps/scr.json","maps/land.json","data/core.json","data/manifest.json","data/physical.json","data/polity_ro.json","data/polity_rel.json","data/rulers.json","data/rulers_meta.json","data/rulers_names.json","data/offices.json","data/myth.json","data/religions.json","data/rel_info.json","data/rel_branches.json","data/rel_modern.json","data/scripts.json"],(PK.man?PK.man.packs:[]).map(p=>"packs/"+p.id+".json"));
 try{const F=await (await fetch("files.json",{cache:"no-store"})).json();for(const k in F.files)if(/^(data|maps|fonts|lib|trasee)\//.test(k))urls.push(k);if(!F.files?.["index.html"]||!F.files["data/trasee/index.json"])throw Error()}catch(e){toast(L.offFail);renderSet();return}
 urls=[...new Set(urls)];OFF.busy=true;OFF.done=0;OFF.total=urls.length;renderSet();let fail=0;
 for(let i=0;i<urls.length;i+=6){await Promise.all(urls.slice(i,i+6).map(async u=>{try{const r=await fetch(u);if(!r.ok)throw 0;await r.arrayBuffer()}catch(e){fail++}OFF.done++}));if(!$("#ovSet").hidden)renderSet()}
 /* verificare reală: fișierul chiar e în cache-ul din care va fi servit offline */
 if(!fail){await new Promise(r=>setTimeout(r,600));try{for(const u of urls){if(!(await caches.match(u))){fail++;break}}}catch(e){fail++}}
 OFF.busy=false;if(!fail){OFF.ok=Date.now();ls.set("offline",OFF.ok);ls.set("offlineVersion",DV)}else toast(L.offFail);renderSet()}
(async()=>{
 try{const ctl=new AbortController();setTimeout(()=>ctl.abort(),700);const j=await (await fetch("/api/ping",{signal:ctl.signal,cache:"no-store"})).json();S.native=!!j.native;S.ver=j.version||"";if(S.native)setTimeout(dataCheck,25000);S.date=j.date||"";if(j.auto!=null)S.auto=!!j.auto}catch(e){}
 if(!S.native&&!S.date){const d=new Date(document.lastModified);if(!isNaN(d))S.date=d.toISOString().slice(0,10)}
 const [core,man,ph,lnd]=await Promise.all([fetch("data/core.json").then(r=>r.json()),fetch("data/manifest.json").then(r=>r.json()).catch(()=>null),fetch("data/physical.json").then(r=>r.json()).catch(()=>null),fetch("maps/land.json").then(r=>r.json()).catch(()=>null),FIXP]);
 GEN=core.gen||"";PK.man=man;
 SP=core.spans.filter(a=>!dacAreas.length||Number(a[0])!==173082).map(mkSp);
 // The imported period sometimes joins the medieval voivodeship to the later principality.
 const principality=SP.find(a=>a.q===655621);
 if(principality?.s===1111&&principality.e===1711&&byAncient.has("voiv"))principality.s=1570;
 const odris=SP.find(a=>a.q===870517);
 if(odris&&byAncient.has("odris"))Object.assign(odris,{s:-450,e:-338,ro:"Regatul Odris",en:"Odrysian Kingdom"});
 if(dacAreas.length)SP.push(mkSp([173082,-82,106,"pol","pol","Dacia","Dacia","Regatul dac","Dacia","Dacia",59,"Sarmizegetusa Regia 2011 2.jpg"]));PP=core.people.map(mkPp);CT=core.cities.map(mkCt).sort((a,b)=>b.links-a.links);
 SP.forEach(s=>BYID.set(s.id,s));PP.forEach(p=>BYID.set(p.id,p));addEvents(core.events.map(a=>mkEv(a,null)));
 if(lnd){land=topojson.feature(lnd,lnd.objects.land);landLo=loLand(land)}
 if(ph){phys=ph;rivers=topojson.feature(ph,ph.objects.rivers);lakes=topojson.feature(ph,ph.objects.lakes)}
 render();drawPhys();snapY=null;curSig="";ensureSnap();if(S.modern)toggleModern(true);if(S.native)trStatus();
 if(S.native){await refreshPacks();for(const id of Object.keys(PK.inst))loadPack(id);if(Object.keys(PK.prog).length)pollPacks()}
 if(S.view==="feed")renderFeed();
 if(!ls.get("intro",0))showIntro();
 if(S.rulOn)rulers();Promise.all([jget("data/myth.json"),jget("data/religions.json")]).then(async([d,R])=>{MYTHD=d;mkRSP(R);if(S.layer!=="state"&&!S.relMap){try{await setLayer(S.layer)}catch(e){}}relLegend();drawTL();schedule()});setTimeout(()=>{try{const now=new Date(),key=now.toISOString().slice(0,10);if(ls.get("todayShown","")===key||S.view!=="atlas"||!$("#ovIntro").hidden)return;const tm=now.getMonth()+1,td=now.getDate(),e=EV.filter(x=>x.m===tm&&x.d===td).sort((p,q)=>q.links-p.links)[0];if(!e)return;ls.set("todayShown",key);toast((S.lang==="ro"?"Azi în istorie, ":"On this day, ")+td+" "+L.monF[tm-1]+": "+fmtY(yOf(e.t))+" – "+nm(e))}catch(err){}},4500);if(S.layer==="rel")setRelMap(true);if(S.view==="explore"){XS.page="myth"}schedule()})();
}
