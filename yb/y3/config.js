/* Year 3 build configuration */
const M=require("../mapstd.js");
const T=(process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"y3/txt/";
const W=(en,fr,de,lb,e)=>[en,fr,de,lb,e||""];
module.exports={
YEAR:3,hubSlug:"year-3-computing-hub",idBase:93001,cat:["year3-new","Year 3 (new pages)"],date:"28 December 2026",
existingSlugs:M.existingSlugs,
units:["l1_safety.js","u2_scratch.js","u3_microbit.js","u4_kiosk.js","u5_kodu.js","u6_tinkercad.js"],
mtp:{safetyL:(process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"yb/y3/mtp_live_safety.json",safety:T+"mtp_ICT MTP Autumn 1.json",scratch:T+"mtp_Year 3 Autumn 2 Planning - Programming with Scratch.json",microbit:T+"mtp_Year 3 Spring 1 Planning - Microbit.json",kiosk:T+"mtp_Year 3 Spring 2 Planning - PowerPoint Kiosk.json",kodu:T+"mtp_Year 3 Summer 1 planning - Kodu.json",tinkercad:T+"mtp_Year 3 Summer 2 Planning - TinkerCAD.json"},
SRCDOC:{safety:"ICT MTP Autumn 1.docx",scratch:"Year 3 Autumn 2 Planning - Programming with Scratch.docx",microbit:"Year 3 Spring 1 Planning - Microbit.docx",kiosk:"Year 3 Spring 2 Planning - PowerPoint Kiosk.docx",kodu:"Year 3 Summer 1 planning - Kodu.docx",tinkercad:"Year 3 Summer 2 Planning - TinkerCAD.docx"},
CREDIT:["The lessons on this page are based on the school's Year 3 computing medium-term plans, written by our teachers. The source plans are listed on the teacher planning page.","Les leçons de cette page s'appuient sur les plans à moyen terme d'informatique de Year 3 de l'école, rédigés par nos enseignants. Les plans d'origine sont indiqués sur la page de planification.","Die Stunden auf dieser Seite beruhen auf den mittelfristigen Informatikplänen der Schule für Year 3, geschrieben von unseren Lehrkräften. Die Originalpläne stehen auf der Planungsseite.","D'Coursen op dëser Säit baséieren op de mëttelfristege Informatik-Pläng vun der Schoul fir d'Year 3, geschriwwe vun eisen Enseignanten. D'Originalpläng stinn op der Planungssäit."],
AINOTE:["Made with help from Claude (AI): the web pages, interactive activities, curriculum links and the French, German and Luxembourgish translations were drafted with Claude from those plans in December 2026. If you spot a mistake, please tell your teacher.","Réalisé avec l'aide de Claude (IA) : les pages web, les activités interactives, les liens avec les programmes et les traductions en français, allemand et luxembourgeois ont été préparés avec Claude à partir de ces plans en décembre 2026. Si tu remarques une erreur, dis-le à ton enseignant.","Mit Hilfe von Claude (KI) erstellt: Die Webseiten, interaktiven Aktivitäten, Lehrplanbezüge und die französischen, deutschen und luxemburgischen Übersetzungen wurden im Dezember 2026 mit Claude aus diesen Plänen entworfen. Wenn du einen Fehler findest, sag es bitte deiner Lehrkraft.","Mat Hëllef vum Claude (KI) gemaach: D'Websäiten, d'interaktiv Aktivitéiten, d'Bezéiunge zum Curriculum an d'Iwwersetzungen op Franséisch, Däitsch a Lëtzebuergesch goufen am Dezember 2026 mam Claude aus dëse Pläng erstallt. Wann s du e Feeler fënns, so et w.e.g. dengem Enseignant."],
planCredit:u=>"<strong>Source planning:</strong> the school's Year 3 medium-term plan <em>"+module.exports.SRCDOC[u.k]+"</em>, written by our teachers. The pupil web pages, interactive activities, curriculum links, end-of-unit assessment and French, German and Luxembourgish translations were drafted with Claude (AI) from that plan in December 2026; please check them before teaching.",
UI:{hubTitle:["Year 3 Computing","Informatique en Year 3","Informatik in Year 3","Informatik am Year 3"],
 hubIntro:["Welcome to Year 3 computing! This year we stay safe online and start coding, build a maze game in Scratch, program the BBC micro:bit, make an interactive quiz in PowerPoint, create a game world in Kodu and design in 3D with Tinkercad. Choose a unit to start.","Bienvenue en informatique de Year 3 ! Cette année, nous apprenons à être en sécurité en ligne et à programmer, nous créons un jeu de labyrinthe dans Scratch, programmons le BBC micro:bit, réalisons un quiz interactif dans PowerPoint, créons un monde de jeu dans Kodu et concevons en 3D avec Tinkercad. Choisis une unité pour commencer.","Willkommen in der Informatik in Year 3! Dieses Jahr lernen wir, sicher im Internet zu sein, und fangen an zu programmieren, bauen ein Labyrinthspiel in Scratch, programmieren den BBC micro:bit, erstellen ein interaktives Quiz in PowerPoint, bauen eine Spielwelt in Kodu und gestalten in 3D mit Tinkercad. Wähle eine Einheit.","Wëllkomm an der Informatik am Year 3! Dëst Joer bleiwe mir sécher um Internet a fänken un ze programméieren, bauen e Labyrinthspill am Scratch, programméieren de BBC micro:bit, maachen en interaktive Quiz am PowerPoint, bauen eng Spillwelt am Kodu a gestalten an 3D mat Tinkercad. Wiel eng Eenheet."],
 y2Home:["Year 3 home","Accueil Year 3","Year 3 Start","Year 3 Start"]},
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
module.exports.META={safety:"created by Joanna Warren, last edited by James Dyson",scratch:"created and last edited by James Dyson",microbit:"created by Joanna Warren, last edited by James Dyson",kiosk:"created by Joanna Warren, last edited by James Dyson",kodu:"created by Joanna Warren, last edited by James Dyson",tinkercad:"created by Joanna Warren, last edited by James Dyson"};
module.exports.NEWACT=`- Turtle drawing (lessons 1.1.3 to 1.1.8): pupils build move/turn/repeat programs and see them drawn. They match target shapes in as few blocks as possible, and in 1.1.8 the program is also shown as Pencil Code text.
- Password strength checker (1.1.1): pupils type a made-up password and see which rules it meets. Pupils are warned never to type a real password, and nothing is sent anywhere.
- micro:bit simulator (spring 1): pupils add blocks to events (on start, buttons A and B, shake) and test with on-screen buttons, then download to a real micro:bit.
- Kiosk quiz (spring 2): pupils play a clickable PowerPoint-style quiz, then fix its broken links in a bug hunt.
`;

/* DRSCRATCH: 10 Dec 2026 - the plan's Dr. Scratch links now point to the school's own tool */
;(function(){const fs=require("fs");const p=module.exports.mtp.scratch;let t=fs.readFileSync(p,"utf8");
t=t.replace("upload their work to http://drscratch.org/ to get a score on their coding.","check their work with the school's Scratch feedback page (https://ndovu.org.uk/scratch/) to get a score on their coding.");
t=t.replace("use the link in Teams to upload the projects to ‘Dr. Scratch’ it will then mark them","open the school's Scratch feedback page (https://ndovu.org.uk/scratch/) and add the saved projects; it will then mark them");
t=t.replace("Dr. Scratch doesn’t take into effort or creativity","The Scratch feedback page (https://ndovu.org.uk/scratch/) doesn’t take into account effort or creativity");
if(/drscratch\.org|‘Dr\. Scratch’/.test(t))throw new Error("Dr. Scratch text left in Y3 scratch plan");
const out=__dirname+"/mtp_ext_scratch.json";fs.writeFileSync(out,t);module.exports.mtp.scratch=out;})();
