/* Year 4 build configuration */
const M=require("../mapstd.js");
const T="/home/claude/y4/txt/";
const W=(en,fr,de,lb,e)=>[en,fr,de,lb,e||""];
module.exports={
YEAR:4,hubSlug:"year-4-computing-hub",idBase:94001,cat:["year4-new","Year 4 (new pages)"],date:"28 December 2026",
existingSlugs:M.existingSlugs,
units:["u1_esafety.js","u2_sheets.js","u3_audio.js","u4_hugo.js"],
mtp:{esafety:T+"mtp_Year 4 Autumn 2 Planning - E Safety and Digital Citizenship correct.json",sheets:T+"mtp_Year 4 Spring 1 - Spreadsheets.json",audio:T+"mtp_Year 4 Spring 2 Planning Audacity.json",hugo:T+"mtp_Year 4 Summer 2 ICT - Hugo Cabret.json"},
SRCDOC:{esafety:"Year 4 Autumn 2 Planning - E Safety and Digital Citizenship correct.docx",sheets:"Year 4 Spring 1 - Spreadsheets.docx",audio:"Year 4 Spring 2 Planning Audacity.docx",hugo:"Year 4 Summer 2 ICT - Hugo Cabret.docx"},
CREDIT:["The lessons on this page are based on the school's Year 4 computing medium-term plans, written by our teachers. The source plans are listed on the teacher planning page.","Les leçons de cette page s'appuient sur les plans à moyen terme d'informatique de Year 4 de l'école, rédigés par nos enseignants. Les plans d'origine sont indiqués sur la page de planification.","Die Stunden auf dieser Seite beruhen auf den mittelfristigen Informatikplänen der Schule für Year 4, geschrieben von unseren Lehrkräften. Die Originalpläne stehen auf der Planungsseite.","D'Coursen op dëser Säit baséieren op de mëttelfristege Informatik-Pläng vun der Schoul fir d'Year 4, geschriwwe vun eisen Enseignanten. D'Originalpläng stinn op der Planungssäit."],
AINOTE:["Made with help from Claude (AI): the web pages, interactive activities, curriculum links and the French, German and Luxembourgish translations were drafted with Claude from those plans in December 2026. If you spot a mistake, please tell your teacher.","Réalisé avec l'aide de Claude (IA) : les pages web, les activités interactives, les liens avec les programmes et les traductions en français, allemand et luxembourgeois ont été préparés avec Claude à partir de ces plans en décembre 2026. Si tu remarques une erreur, dis-le à ton enseignant.","Mit Hilfe von Claude (KI) erstellt: Die Webseiten, interaktiven Aktivitäten, Lehrplanbezüge und die französischen, deutschen und luxemburgischen Übersetzungen wurden im Dezember 2026 mit Claude aus diesen Plänen entworfen. Wenn du einen Fehler findest, sag es bitte deiner Lehrkraft.","Mat Hëllef vum Claude (KI) gemaach: D'Websäiten, d'interaktiv Aktivitéiten, d'Bezéiunge zum Curriculum an d'Iwwersetzungen op Franséisch, Däitsch a Lëtzebuergesch goufen am Dezember 2026 mam Claude aus dëse Pläng erstallt. Wann s du e Feeler fënns, so et w.e.g. dengem Enseignant."],
planCredit:u=>"<strong>Source planning:</strong> the school's Year 4 medium-term plan <em>"+module.exports.SRCDOC[u.k]+"</em>, written by our teachers. The pupil web pages, interactive activities, curriculum links, end-of-unit assessment and French, German and Luxembourgish translations were drafted with Claude (AI) from that plan in December 2026; please check them before teaching.",
UI:{hubTitle:["Year 4 Computing","Informatique en Year 4","Informatik in Year 4","Informatik am Year 4"],
 hubIntro:["Welcome to Year 4 computing! This year we find out how AI learns from data, think about healthy attention online and how computers take inputs, process and store data, collect country data in spreadsheets and turn it into charts and maps, record and mix a spoken poem, and spend the whole summer term designing and 3D printing Hugo Cabret's automaton. Choose a unit to start.","Bienvenue en informatique de Year 4 ! Cette année, nous découvrons comment l'IA apprend à partir de données, réfléchissons à une attention saine en ligne et à la façon dont les ordinateurs reçoivent, traitent et stockent les données, collectons des données sur des pays dans des tableurs pour en faire des graphiques et des cartes, enregistrons et mixons un poème parlé, et passons tout le trimestre d'été à concevoir et imprimer en 3D l'automate d'Hugo Cabret. Choisis une unité pour commencer.","Willkommen in der Informatik in Year 4! Dieses Jahr finden wir heraus, wie KI aus Daten lernt, denken über gesunde Aufmerksamkeit im Netz nach und darüber, wie Computer Daten aufnehmen, verarbeiten und speichern, sammeln Länderdaten in Tabellen und machen daraus Diagramme und Karten, nehmen ein gesprochenes Gedicht auf und mischen es, und gestalten das ganze Sommertrimester lang den Automaten von Hugo Cabret und drucken ihn in 3D. Wähle eine Einheit.","Wëllkomm an der Informatik am Year 4! Dëst Joer fanne mir eraus, wéi KI aus Daten léiert, denken iwwer gesond Opmierksamkeet um Internet no an iwwer d'Fro, wéi Computeren Daten ophuelen, veraarbechten a späicheren, sammelen Donnéeën iwwer Länner an Tabellen a maachen draus Grafiken a Kaarten, huelen e geschwatent Gedicht op a mixen et, a gestalten dat ganzt Summertrimester laang den Automat vum Hugo Cabret a drécken en an 3D. Wiel eng Eenheet."],
 y2Home:["Year 4 home","Accueil Year 4","Year 4 Start","Year 4 Start"]},
G:{
server:W("server","serveur","Server","Server","🗄️"),network:W("network","réseau","Netzwerk","Netzwierk","🌐"),
username:W("username","nom d'utilisateur","Benutzername","Benotzernumm","👤"),block_report:W("block and report","bloquer et signaler","blockieren und melden","blockéieren a mellen","🚫"),
private:W("private","privé","privat","privat","🔒"),loop:W("loop (repeat)","boucle (répéter)","Schleife (Wiederholung)","Schleef (Widderhuelung)","🔁"),
angle:W("angle","angle","Winkel","Wénkel","📐"),decompose:W("decompose","décomposer","zerlegen","zerleeën","🧩"),
event:W("event","événement","Ereignis","Event","⚡"),efficient:W("efficient","efficace","effizient","effizient","⚡"),
textcode:W("text-based code","code textuel","Textcode","Textcode","⌨️"),turtle:W("turtle","tortue","Schildkröte","Schildkröt","🐢"),
variable:W("variable","variable","Variable","Variabel","📦"),sensing:W("sensing","détection","Fühlen (Sensor)","Detektioun","👆"),
coordinates:W("coordinates (x, y)","coordonnées (x, y)","Koordinaten (x, y)","Koordinaten (x, y)","📍"),hardware:W("hardware","matériel","Hardware","Hardware","🖱️"),
software:W("software","logiciel","Software","Software","💿"),input:W("input","entrée","Eingabe","Input","⬅️"),output:W("output","sortie","Ausgabe","Output","➡️"),
backgroundw2:W("backdrop","arrière-plan","Bühnenbild","Hannergrond","🖼️"),obstacleW:W("obstacle","obstacle","Hindernis","Hindernis","🧱"),evaluate:W("evaluate","évaluer","bewerten","bewäerten","⭐"),
microbit:W("micro:bit","micro:bit","micro:bit","micro:bit","🟩"),led:W("LED","LED","LED","LED","💡"),random:W("random","aléatoire","zufällig","zoufälleg","🎲"),
remix:W("remix (modify)","remixer (modifier)","remixen (verändern)","remixen (änneren)","🔀"),
slide:W("slide","diapositive","Folie","Folie","🖼️"),actionbutton:W("action button","bouton d'action","Interaktiver Knopf","Aktiounsknäppchen","🔘"),
hyperlink:W("hyperlink","lien hypertexte","Hyperlink","Hyperlink","🔗"),kioskw:W("kiosk mode","mode kiosque","Kioskmodus","Kiosk-Modus","🖥️"),
copyright:W("copyright","droit d'auteur","Urheberrecht","Urheberrecht","©️"),research:W("research","recherche","recherchieren","recherchéieren","🔎"),
world:W("game world","monde de jeu","Spielwelt","Spillwelt","🗺️"),character:W("character","personnage","Figur","Figur","🤖"),
whendo:W("WHEN … DO … rule","règle QUAND … FAIRE …","WENN … DANN …-Regel","WANN … DANN …-Regel","↪️"),score:W("score","score","Punktestand","Punktestand","🏆"),
health:W("health","points de vie","Lebensenergie","Liewensenergie","❤️"),camera:W("camera view","vue de la caméra","Kameraansicht","Kamera-Usiicht","🎥"),
design3d:W("3D design","conception 3D","3D-Design","3D-Design","🧊"),workplane:W("workplane","plan de travail","Arbeitsebene","Aarbechtsebene","⬜"),
hole:W("hole","trou","Bohrung","Lach","⭕"),group:W("group","grouper","gruppieren","gruppéieren","🧷"),
prototype:W("prototype","prototype","Prototyp","Prototyp","🛠️"),feedback:W("feedback","retour","Rückmeldung","Feedback","💬")}
};
module.exports.META={esafety:"created by Joanna Warren, last edited by James Dyson",sheets:"created by Joanna Warren, last edited by James Dyson",audio:"created by James Dyson, last edited by Jennie Nicholls",hugo:"created by Joanna Warren, last edited by James Dyson"};
module.exports.NEWACT=`- Mini spreadsheet (spring 1): pupils type values and formulas (=B2+B3, =SUM, =AVERAGE, =MAX) into a real working grid and watch a bar chart update.
- Gear maker (summer 2): the Tinkercad "duplicate and repeat" idea. Pupils choose an angle and a number of teeth, and the gear is only even when angle × teeth = 360°.
- Also: sorting, matching, ordering and quiz activities in every lesson.
`;
module.exports.G=Object.assign(module.exports.G,{
attention:W("attention","attention","Aufmerksamkeit","Opmierksamkeet","👀"),healthy:W("healthy","sain","gesund","gesond","💚"),unhealthy:W("unhealthy","malsain","ungesund","ongesond","💔"),
process:W("process","traiter","verarbeiten","veraarbechten","⚙️"),storage:W("storage","stockage","Speicher","Späicher","💾"),app:W("app","appli","App","App","📱"),
cell:W("cell","cellule","Zelle","Zell","▦"),row:W("row","ligne","Zeile","Zeil","➖"),column:W("column","colonne","Spalte","Kolonn","⏸️"),formula:W("formula","formule","Formel","Formel","🧮"),
chart:W("chart","graphique","Diagramm","Diagramm","📊"),datasource:W("data source","source de données","Datenquelle","Donnéequell","📚"),
audio:W("audio","audio","Audio","Audio","🎧"),track:W("track","piste","Spur","Spuer","🎚️"),texttospeech:W("text to speech","synthèse vocale","Text-zu-Sprache","Text-zu-Sprooch","🗣️"),creativecommons:W("Creative Commons","Creative Commons","Creative Commons","Creative Commons","🆓"),layer:W("layer","calque","Ebene","Ebene","🗂️"),export:W("export","exporter","exportieren","exportéieren","📤"),
axis:W("x, y and z axes","axes x, y et z","x-, y- und z-Achse","x-, y- an z-Achs","📐"),duplicate:W("duplicate and repeat","dupliquer et répéter","duplizieren und wiederholen","duplizéieren a widderhuelen","🔁"),tolerance:W("tolerance (gap)","tolérance (jeu)","Toleranz (Spiel)","Toleranz (Spill)","↔️"),slicer:W("slicer","trancheur","Slicer","Slicer","🍰"),gear:W("gear","engrenage","Zahnrad","Zahnrad","⚙️"),printer3d:W("3D printer","imprimante 3D","3D-Drucker","3D-Drécker","🖨️")});

/* EXTMERGE: planning rows and glossary for the lessons added December 2026 */
;(function(){const fs=require("fs"),X=require("./ext_hw.js");const p=module.exports.mtp.esafety;const d=JSON.parse(fs.readFileSync(p,"utf8"));d.lessons=d.lessons.concat(X.mtp);const out=__dirname+"/mtp_ext_esafety.json";fs.writeFileSync(out,JSON.stringify(d));module.exports.mtp.esafety=out;Object.assign(module.exports.G,X.G);})();
