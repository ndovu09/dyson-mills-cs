# Generates two staff pages for ndovu.org.uk/cs:
#   course-resources  : what is needed to run the course (sites, software, equipment, alternatives, IT notes)
#   external-sites    : every outside website the course links to, what it is for, accounts/data, privacy policy
# Keep in step with the lessons: when a lesson adds/removes a site, tool or piece of equipment, edit the data
# below and republish both pages (see project doc "Maintenance").
import html, json
UPDATED = "29 December 2026"
def e(s): return html.escape(s, quote=True)
LANGS = ["en", "fr", "de", "lb"]

# ---------- shared prose (4 languages) ----------
T = {
 "s_src": ["7. Source code and building your own site", "7. Code source et créer votre propre site", "7. Quellcode und eine eigene Website erstellen", "7. Quellcode an eng eege Websäit maachen"],
 "src": ["Every lesson, the teacher planning, the curriculum map and our own tools are kept on GitHub. Other schools may copy and adapt them, including on their own WordPress site, as long as they acknowledge the source: lesson content under CC BY 4.0, code under MIT. The guide explains how to build the pages for another site and import them into WordPress. GitHub is only for teachers and IT: pupils never need it, and nothing about pupils is stored there.",
         "Toutes les leçons, la planification, la carte du programme et nos propres outils sont conservés sur GitHub. D'autres écoles peuvent les copier et les adapter, y compris sur leur propre site WordPress, à condition d'en citer la source : contenu des leçons sous CC BY 4.0, code sous MIT. Le guide explique comment générer les pages pour un autre site et les importer dans WordPress. GitHub est réservé aux enseignants et à l'informatique : les élèves n'en ont jamais besoin, et rien sur les élèves n'y est stocké.",
         "Alle Stunden, die Unterrichtsplanung, die Lehrplanübersicht und unsere eigenen Werkzeuge liegen auf GitHub. Andere Schulen dürfen sie kopieren und anpassen, auch auf ihrer eigenen WordPress-Website, solange sie die Quelle nennen: Inhalte der Stunden unter CC BY 4.0, Code unter MIT. Die Anleitung erklärt, wie man die Seiten für eine andere Website erstellt und in WordPress importiert. GitHub ist nur für Lehrkräfte und die IT: Kinder brauchen es nie, und dort ist nichts über Kinder gespeichert.",
         "All d'Lektiounen, d'Planung, d'Curriculumskaart an eis eegen Tools sinn op GitHub. Aner Schoule däerfen se kopéieren an upassen, och op hirer eegener WordPress-Websäit, soulaang se d'Quell nennen: Inhalt vun de Lektiounen ënner CC BY 4.0, Code ënner MIT. D'Uleedung erkläert, wéi een d'Säite fir eng aner Websäit mécht an an WordPress importéiert. GitHub ass nëmme fir Enseignanten an d'IT: d'Kanner brauchen et ni, an do ass näischt iwwer Kanner gespäichert."],
 "srcGuide": ["Guide: build your own site", "Guide : créer votre propre site", "Anleitung: eine eigene Website erstellen", "Uleedung: eng eege Websäit maachen"],
 "srcLic": ["Licence and how to credit us", "Licence et comment nous citer", "Lizenz und Quellenangabe", "Lizenz a Quellenugab"],

 "resTitle": ["Running the course: resources for staff and IT", "Faire fonctionner le cours : ressources pour le personnel et l'informatique", "Den Kurs durchführen: Ressourcen für Lehrkräfte und IT", "De Cours duerchféieren: Ressourcen fir d'Personal an d'IT"],
 "resIntro": ["Everything a school needs to teach this computing course from Year 2 to Year 6: the websites to allow, the software to install, the equipment, and what to use instead if something is not possible in your school.",
              "Tout ce dont une école a besoin pour enseigner ce cours d'informatique de Year 2 à Year 6 : les sites à autoriser, les logiciels à installer, le matériel, et quoi utiliser à la place si quelque chose n'est pas possible dans votre école.",
              "Alles, was eine Schule braucht, um diesen Informatikkurs von Year 2 bis Year 6 zu unterrichten: die freizugebenden Websites, die zu installierende Software, die Geräte und was man stattdessen nutzt, wenn etwas an Ihrer Schule nicht möglich ist.",
              "Alles, wat eng Schoul brauch, fir dëse Coursus Informatik vum Year 2 bis Year 6 ze ginn: d'Websäiten, déi fräigeschalt musse ginn, d'Software fir z'installéieren, d'Material, a wat een amplaz benotzt, wann eppes an Ärer Schoul net méiglech ass."],
 "kept": ["This page is updated whenever a lesson, the teacher planning or the curriculum map changes. Last checked: " + UPDATED + ".",
          "Cette page est mise à jour à chaque modification d'une leçon, de la planification ou de la carte du programme. Dernière vérification : 29 décembre 2026.",
          "Diese Seite wird bei jeder Änderung einer Stunde, der Planung oder der Lehrplanübersicht aktualisiert. Zuletzt geprüft: 29. Dezember 2026.",
          "Dës Säit gëtt bei all Ännerung vun enger Lektioun, der Planung oder der Curriculumskaart aktualiséiert. Lescht Kontroll: 29. Dezember 2026."],
 "data": ["Children's data: no pupil names, work, recordings or images are uploaded to outside services by this course. Our own tools (typing, text to speech, music maker, practice editors) run in the browser and send nothing. Where an outside site needs a pupil account, use class codes or nicknames, never real names or pupil email addresses.",
          "Données des enfants : ce cours ne téléverse vers des services externes ni noms d'élèves, ni travaux, ni enregistrements, ni images. Nos propres outils (frappe, synthèse vocale, créateur de musique, éditeurs d'entraînement) fonctionnent dans le navigateur et n'envoient rien. Si un site externe demande un compte élève, utilisez des codes de classe ou des pseudonymes, jamais de vrais noms ni d'adresses e-mail d'élèves.",
          "Daten der Kinder: Dieser Kurs lädt keine Namen, Arbeiten, Aufnahmen oder Bilder von Kindern zu externen Diensten hoch. Unsere eigenen Werkzeuge (Tippen, Text zu Sprache, Musikmacher, Übungseditoren) laufen im Browser und senden nichts. Wenn eine externe Website ein Schülerkonto braucht, nutzen Sie Klassencodes oder Spitznamen, nie echte Namen oder E-Mail-Adressen von Kindern.",
          "Donnéeë vun de Kanner: Dëse Coursus luet keng Nimm, Aarbechten, Opnamen oder Biller vu Kanner op extern Servicer erop. Eis eegen Tools (Tippen, Text zu Sprooch, Museksmaacher, Übungseditoren) lafen am Browser a schécken näischt. Wann eng extern Websäit e Schülerkont brauch, benotzt Klassecoden oder Spëtznimm, ni richteg Nimm oder E-Mail-Adresse vu Kanner."],
 "s_allow": ["1. Websites to allow on the school network", "1. Sites à autoriser sur le réseau de l'école", "1. Websites, die im Schulnetz freigegeben werden müssen", "1. Websäiten, déi am Schoulnetz fräigeschalt musse ginn"],
 "s_allowNote": ["Allow these so lessons work. Optional and teacher-only sites are listed on the External sites page.", "Autorisez-les pour que les leçons fonctionnent. Les sites facultatifs et réservés aux enseignants figurent sur la page Sites externes.", "Geben Sie diese frei, damit die Stunden funktionieren. Freiwillige und nur für Lehrkräfte bestimmte Seiten stehen auf der Seite Externe Websites.", "Schalt dës fräi, fir datt d'Lektioune funktionéieren. Fräiwëlleg Säiten a Säite just fir Enseignanten stinn op der Säit Extern Websäiten."],
 "s_cache": ["IT tip: speed up big downloads", "Conseil informatique : accélérer les gros téléchargements", "IT-Tipp: große Downloads beschleunigen", "IT-Tipp: grouss Downloads méi séier maachen"],
 "cache": ["The Text to speech voices are about 32 MB each and are downloaded by every computer login the first time. If the school's web filter or proxy caches downloads, ask IT to allow caching for ndovu.org.uk/cs/wp-content/uploads/. Then 19 of the 20 downloads come from inside the school network, and it's close to instant. Teachers can also open the Text to speech page on each computer at the start of the lesson so the voice is ready (the strip at the top turns green).",
           "Les voix de la synthèse vocale font environ 32 Mo chacune et chaque session d'ordinateur les télécharge la première fois. Si le filtre web ou le proxy de l'école met les téléchargements en cache, demandez à l'informatique d'autoriser la mise en cache pour ndovu.org.uk/cs/wp-content/uploads/. Ainsi, 19 téléchargements sur 20 viennent du réseau de l'école et c'est presque instantané. Les enseignants peuvent aussi ouvrir la page Synthèse vocale sur chaque ordinateur en début de leçon pour que la voix soit prête (la bande en haut devient verte).",
           "Die Stimmen von Text zu Sprache sind je etwa 32 MB groß und werden bei jeder Computeranmeldung beim ersten Mal geladen. Wenn der Webfilter oder Proxy der Schule Downloads zwischenspeichert, bitten Sie die IT, das Caching für ndovu.org.uk/cs/wp-content/uploads/ zu erlauben. Dann kommen 19 von 20 Downloads aus dem Schulnetz, fast sofort. Lehrkräfte können die Seite Text zu Sprache auch zu Beginn der Stunde auf jedem Computer öffnen, damit die Stimme bereit ist (der Streifen oben wird grün).",
           "D'Stëmme vum Text zu Sprooch sinn all ongeféier 32 MB grouss a ginn bei all Computer-Umeldung déi éischte Kéier erofgelueden. Wann de Webfilter oder de Proxy vun der Schoul Downloads zwëschespäichert, frot d'IT, de Caching fir ndovu.org.uk/cs/wp-content/uploads/ z'erlaben. Dann kommen 19 vun 20 Downloads aus dem Schoulnetz, bal direkt. D'Enseignante kënnen och d'Säit Text zu Sprooch um Ufank vun der Lektioun op all Computer opmaachen, fir datt d'Stëmm prett ass (de Sträif uewe gëtt gréng)."],
 "s_soft": ["2. Software to install", "2. Logiciels à installer", "2. Zu installierende Software", "2. Software fir z'installéieren"],
 "s_equip": ["3. Equipment", "3. Matériel", "3. Geräte und Material", "3. Material"],
 "s_ours": ["4. Our own tools (nothing to install, nothing sent)", "4. Nos propres outils (rien à installer, rien n'est envoyé)", "4. Unsere eigenen Werkzeuge (nichts zu installieren, nichts wird gesendet)", "4. Eis eegen Tools (näischt z'installéieren, näischt gëtt geschéckt)"],
 "s_alt": ["5. If something is not possible in your school: alternatives", "5. Si quelque chose n'est pas possible dans votre école : alternatives", "5. Wenn etwas an Ihrer Schule nicht möglich ist: Alternativen", "5. Wann eppes an Ärer Schoul net méiglech ass: Alternativen"],
 "s_year": ["6. Year by year", "6. Année par année", "6. Jahrgang für Jahrgang", "6. Joer fir Joer"],
 "extTitle": ["External sites and privacy", "Sites externes et confidentialité", "Externe Websites und Datenschutz", "Extern Websäiten an Dateschutz"],
 "extIntro": ["Every outside website that our lessons link to, what we use it for, whether pupils need an account, and a link to its privacy policy. Sites marked optional are never required: each has an alternative that keeps everything on the school's own computers.",
              "Tous les sites externes vers lesquels nos leçons renvoient, à quoi ils servent, si les élèves ont besoin d'un compte, et un lien vers leur politique de confidentialité. Les sites marqués facultatifs ne sont jamais obligatoires : chacun a une alternative qui garde tout sur les ordinateurs de l'école.",
              "Alle externen Websites, auf die unsere Stunden verlinken, wofür wir sie nutzen, ob Kinder ein Konto brauchen, und ein Link zur Datenschutzerklärung. Als freiwillig markierte Seiten sind nie Pflicht: Für jede gibt es eine Alternative, bei der alles auf den Schulcomputern bleibt.",
              "All extern Websäiten, op déi eis Lektioune verlinken, fir wat mir se benotzen, ob d'Kanner e Kont brauchen, an e Link op hir Dateschutzerklärung. Säiten, déi als fräiwëlleg markéiert sinn, si ni Flicht: Fir all Säit gëtt et eng Alternativ, bei där alles op de Schoulcomputere bleift."],
 "s_pupil": ["Sites pupils use in lessons", "Sites utilisés par les élèves en classe", "Websites, die Kinder im Unterricht nutzen", "Websäiten, déi d'Kanner an de Lektioune benotzen"],
 "s_opt": ["Optional outside connections", "Connexions externes facultatives", "Freiwillige externe Verbindungen", "Fräiwëlleg extern Verbindungen"],
 "s_read": ["Information pages we link to (read only, no accounts)", "Pages d'information (lecture seule, sans compte)", "Informationsseiten (nur lesen, keine Konten)", "Informatiounssäiten (just liesen, keng Konten)"],
 "s_teach": ["For teachers only", "Réservé aux enseignants", "Nur für Lehrkräfte", "Just fir Enseignanten"],
 "s_own": ["Our own sites (part of this project)", "Nos propres sites (font partie de ce projet)", "Unsere eigenen Websites (Teil dieses Projekts)", "Eis eegen Websäiten (Deel vun dësem Projet)"],
 "seeRes": ["See also: Running the course (resources for staff and IT)", "Voir aussi : Faire fonctionner le cours (ressources pour le personnel et l'informatique)", "Siehe auch: Den Kurs durchführen (Ressourcen für Lehrkräfte und IT)", "Kuckt och: De Cours duerchféieren (Ressourcen fir d'Personal an d'IT)"],
 "seeExt": ["See also: External sites and privacy", "Voir aussi : Sites externes et confidentialité", "Siehe auch: Externe Websites und Datenschutz", "Kuckt och: Extern Websäiten an Dateschutz"],
 "tableNote": ["Tables are in English (they are mostly names of programs and websites).", "Les tableaux sont en anglais (il s'agit surtout de noms de programmes et de sites).", "Die Tabellen sind auf Englisch (es sind meist Namen von Programmen und Websites).", "D'Tabellen sinn op Englesch (et si meeschtens Nimm vu Programmer a Websäiten)."],
}
RES_URL = "https://ndovu.org.uk/cs/course-resources/"
EXT_URL = "https://ndovu.org.uk/cs/external-sites-and-privacy/"

# ---------- data ----------
# Websites to allow: (site, used for, years)
ALLOW = [
 ("ndovu.org.uk (our site, typing app, tools, voice downloads)", "Every lesson", "Y2–Y6"),
 ("www.youtube-nocookie.com, i.ytimg.com", "Help videos on lesson pages (load only when clicked)", "Y2–Y6"),
 ("app.seesaw.me, seesaw.com", "Class journal and activities", "Y2"),
 ("teachablemachine.withgoogle.com, quickdraw.withgoogle.com", "AI unit (teacher-led)", "Y2"),
 ("studio.code.org, code.org", "Coding courses, AI for Oceans, Poetry", "Y3–Y6"),
 ("pencilcode.net", "Text-based turtle code", "Y3"),
 ("www.thinkuknow.co.uk", "Online safety (Play Like Share, Thinkuknow)", "Y3–Y4"),
 ("scratch.mit.edu (only if not using the Scratch desktop app)", "Scratch projects", "Y3–Y4, Y6"),
 ("makecode.microbit.org, classroom.microbit.org, microbit.org", "Programming the BBC micro:bit", "Y3, Y5, Y6"),
 ("www.kiddle.co", "Child-safe search for quiz research", "Y3"),
 ("www.tinkercad.com (Autodesk sign-in pages too)", "3D design", "Y3–Y4, Extras"),
 ("beinternetawesome.withgoogle.com", "Interland online safety game", "Y5–Y6"),
 ("Microsoft 365 / OneDrive / Office sign-in (school tenancy)", "Word, Excel, PowerPoint, saving work", "Y3–Y6"),
 ("Bing map service (used by Excel map charts)", "Excel filled map charts, Y4 2.1.5 (see Data note in that lesson)", "Y4"),
 ("worldfactbook.ovh", "Country data for spreadsheets (our own copy)", "Y4"),
 ("validator.w3.org", "Checking HTML", "Y5–Y6"),
]
SOFT = [
 ("Scratch 3 desktop app (offline)", "Y3–Y4, Y6", "Free. Use the desktop app so pupils need no Scratch account.", "scratch.mit.edu/download"),
 ("Kodu Game Lab", "Y3", "Free, Windows only (Microsoft Store).", "apps.microsoft.com"),
 ("Microsoft Word, Excel, PowerPoint", "Y3–Y6", "Office 365 or Office desktop. PowerPoint kiosk mode for Y3.", ""),
 ("Audacity", "Y4", "Free, offline audio editor.", "audacityteam.org"),
 ("OpenShot Video Editor", "Y5", "Free, offline video editor (usage statistics are off unless switched on).", "openshot.org"),
 ("Python 3 with IDLE (includes turtle and tkinter)", "Y5–Y6", "Free, offline. Thonny is a friendly alternative.", "python.org"),
 ("3D printer slicer (the one for your printer, e.g. UltiMaker Cura or PrusaSlicer)", "Y4", "Free, offline. Turns the Tinkercad file into printer instructions.", ""),
 ("MakeCode for micro:bit (optional offline app)", "Y3, Y5, Y6", "Free Windows app if the web editor is blocked.", "apps.microsoft.com"),
 ("A current browser: Chrome or Edge (Firefox works for most pages)", "Y2–Y6", "Needed for the interactive lesson pages, Text to speech and the music maker.", ""),
 ("Autodesk Fusion and Arduino IDE", "STEM Racing club", "Free education licences; teacher sets up.", ""),
]
EQUIP = [
 ("Computers or laptops, one per pupil (or one per pair)", "Y3–Y6", "Year 3 and up works on computers."),
 ("iPads", "Y2 (all units), Y5 film unit", "Webcams on the computers are switched off: pupils film on iPads; the teacher moves the clips to the computers for editing."),
 ("Headphones", "Y2 music, Y3–Y6", "Needed for sound: our micro:bits are V1 and have no speaker (sound is heard in the simulator)."),
 ("BBC micro:bit V1 with USB cables (battery packs useful)", "Y3, Y5, Y6", "Our pages are written for the V1 (no microphone, speaker or touch logo)."),
 ("Bee-Bots (and a grid mat)", "Y2", "Floor robots for algorithms."),
 ("Dash and/or Sphero robots with their tablet apps", "Y2 AI unit", "Optional; Bee-Bots work too."),
 ("3D printer and PLA filament", "Y4 Hugo Cabret, Extras", "One printer for the class is enough; prints can be done after the lesson."),
 ("Projector or interactive board", "All", "For modelling and videos."),
 ("STEM Racing kit (car blanks, Arduino parts, wind tunnel)", "STEM Racing club", "Club only."),
]
OURS = [
 ("Typing app", "https://ndovu.org.uk/type/", "Typing warm-up at the start of lessons (Y3–Y6)."),
 ("Text to speech", "https://ndovu.org.uk/cs/text-to-speech/", "Poems into MP3s in English, French, German and Luxembourgish (Y4 2.2.3). Voices download once from our site."),
 ("Music maker", "https://ndovu.org.uk/cs/music-maker/", "Draw music, Rhythm and Song grid for Y2 on iPads (QR codes on the lessons and the Music maker page); own soundtracks as MP3/WAV (Y4 audio, Y5 film)."),
 ("Scratch feedback", "https://ndovu.org.uk/scratch", "Feedback on Scratch projects (Y3)."),
 ("Practice editors on lesson pages", "", "Python, HTML and code practice right on the page (Y5–Y6)."),
 ("Dyson-Mills Data, wind tunnel, reaction trainer", "", "Pictograms (Y2) and STEM Racing tools."),
 ("Curriculum map", "https://ndovu.org.uk/cs/curriculum-overview/", "Every lesson with its standards."),
]
ALT = [
 ("Microsoft 365 (Word, Excel, PowerPoint)", "Google Workspace for Education (Docs, Sheets, Slides) or LibreOffice (Writer, Calc, Impress: free, offline, nothing leaves the computer).",
  "Excel filled map charts (Y4 2.1.5) have no equivalent in Google Sheets or LibreOffice: use the screenshots on the lesson page. For the Y3 kiosk quiz, LibreOffice Impress can link buttons to slides; Google Slides has no kiosk mode, so use Present with linked shapes."),
 ("OneDrive", "Google Drive, the school network drive, or a USB stick.", ""),
 ("Seesaw (Y2)", "Microsoft Teams or Google Classroom assignments, or a shared class folder.", "Photos of pupils should stay inside the school's own system."),
 ("Scratch website", "Scratch 3 desktop app (offline, no account): recommended.", ""),
 ("Code.org", "Use without pupil accounts (progress is not saved), or use the school's sign-in with picture/word passwords and nicknames.", ""),
 ("Tinkercad (needs a class with nicknames)", "Tinkercad Classes with nicknames only (no pupil email). If accounts are not possible: BlocksCAD (web) or OpenSCAD (offline, text-based) for older pupils.", ""),
 ("Kodu Game Lab (Windows only)", "On Mac, Chromebook or iPad, teach the game unit in Scratch instead.", ""),
 ("micro:bit web editor blocked", "MakeCode for micro:bit Windows app, or the simulator on the lesson pages.", ""),
 ("Audacity", "Tenacity (an Audacity version without data collection) or our Text to speech + Music maker files edited in OpenShot.", ""),
 ("OpenShot", "Shotcut or Kdenlive (free, offline); iMovie on the iPads.", ""),
 ("Python IDLE", "Thonny (offline) or the practice editor on each lesson page.", ""),
 ("Online text-to-speech sites", "Our Text to speech page (nothing sent). Offline Windows option: Balabolka with the built-in Windows voices.", ""),
 ("BenSound or other music libraries", "Our Music maker: pupils make their own music, so the credit is just their initials.", ""),
 ("YouTube help videos blocked", "The step-by-step guides with screenshots on the lesson pages cover the same steps.", ""),
 ("Bee-Bots", "Blue-Bot, or a 'human robot' on a paper grid.", ""),
 ("No 3D printer", "Pupils still design and export the file; print later or at another school.", ""),
 ("iPads", "Any school camera or tablet; never pupils' own phones.", ""),
]
YEARS = [
 ("Year 2", [("Using Seesaw", "Seesaw, iPads"), ("Robot algorithms", "Bee-Bots"), ("Digital photography", "iPad camera, Seesaw"), ("Programming animations", "ScratchJr on iPads"), ("Digital music", "Our Music maker on iPads (Draw music, Rhythm, Song grid), headphones"), ("Pictograms", "Dyson-Mills Data, Seesaw"), ("Clever machines? Exploring AI", "Teachable Machine, Quick, Draw! (teacher-led), Dash/Sphero/Bee-Bot")]),
 ("Year 3", [("Online safety and first steps in coding", "Code.org, Pencil Code, Thinkuknow, typing app"), ("Maze game in Scratch", "Scratch 3, Scratch feedback"), ("Programming the BBC micro:bit", "micro:bit V1, MakeCode, micro:bit classroom, headphones"), ("Interactive quiz in PowerPoint kiosk mode", "PowerPoint, Kiddle"), ("Making a game in Kodu", "Kodu Game Lab"), ("3D design with Tinkercad", "Tinkercad")]),
 ("Year 4", [("Introduction to AI and data sets", "Code.org (AI for Oceans), Scratch, typing app"), ("Healthy attention online and how computers work", "Thinkuknow, Code.org, Scratch"), ("Spreadsheets, charts and maps", "Excel (map charts use Bing), World factbook"), ("Page layout and audio editing", "Word, Text to speech, Music maker, Audacity, BenSound (optional), headphones"), ("Hugo Cabret: 3D design and printing (whole summer term)", "Tinkercad, slicer, 3D printer")]),
 ("Year 5", [("Internet safety and encryption", "Be Internet Awesome (Interland), Code.org, typing app"), ("How the internet works", "PowerPoint, OneDrive"), ("micro:bit programs for real users", "micro:bit V1, MakeCode, micro:bit classroom"), ("Building a website with HTML and CSS", "browser, practice editor, W3C validator"), ("Introduction to Python", "Python (IDLE), turtle, practice editor"), ("Making a short film", "iPads, OpenShot, Music maker")]),
 ("Year 6", [("Online safety, media literacy and creative coding", "Be Internet Awesome, Code.org Poetry, Scratch, typing app"), ("Digital life, computational thinking and the micro:bit", "micro:bit V1, MakeCode"), ("Data and spreadsheets: the Domesday Book", "Excel or Google Sheets"), ("Building a multi-page website", "HTML, CSS, browser"), ("Python 2: loops, lists and functions", "Python (IDLE)"), ("Python 3: windows, buttons and objects", "Python (IDLE) with tkinter, practice editor")]),
]
# External sites: (name, url, use, years, account, data note, privacy url, privacy label)
G_PRIV = "https://policies.google.com/privacy"
MS_PRIV = "https://privacy.microsoft.com/privacystatement"
PUPIL = [
 ("Seesaw", "https://app.seesaw.me/", "Class journal and shared activities", "Y2", "Class account set up by the school", "Stores the work pupils add; the school owns it and can delete it.", "https://seesaw.com/privacy-policy/privacy-security/"),
 ("Code.org", "https://studio.code.org/", "Coding courses, AI for Oceans, Poetry", "Y3–Y6", "Optional (progress is not saved without one)", "With accounts: display name, username, progress and projects. Use picture/word logins and nicknames.", "https://code.org/privacy"),
 ("Pencil Code", "https://pencilcode.net/", "Text-based turtle code", "Y3", "Only to save", "Saved projects are public: pupils must not put names or personal details in them.", "https://pencilcode.net/privacy.html"),
 ("Thinkuknow (CEOP Education)", "https://www.thinkuknow.co.uk/", "Online safety films and activities", "Y3–Y4", "No", "UK National Crime Agency education site.", "https://www.thinkuknow.co.uk/8_10/privacy-and-cookie/"),
 ("Scratch", "https://scratch.mit.edu/", "Scratch projects (if the desktop app is not used)", "Y3–Y4, Y6", "No (only to share)", "We use Scratch without accounts; the offline desktop app sends nothing.", "https://mitscratch.freshdesk.com/support/solutions/articles/4000219339"),
 ("micro:bit classroom and MakeCode", "https://classroom.microbit.org/", "Programming the micro:bit", "Y3, Y5, Y6", "No", "micro:bit classroom passes first names and code through its servers without keeping them; MakeCode is run by Microsoft.", "https://microbit.org/privacy/"),
 ("Kiddle", "https://www.kiddle.co/", "Child-safe search", "Y3", "No", "Says it collects no personal information (EU Better Internet for Kids guide).", "https://better-internet-for-kids.europa.eu/en/guide-to-apps/kiddle"),
 ("Tinkercad (Autodesk)", "https://www.tinkercad.com/", "3D design", "Y3–Y4, Extras", "Yes: class with nicknames", "Teacher creates a class; pupils join with a code and nickname. Safe Mode is on for children.", "https://www.autodesk.com/company/legal-notices-trademarks/privacy-statement/childrens-privacy-statement"),
 ("Be Internet Awesome (Interland)", "https://beinternetawesome.withgoogle.com/", "Online safety game", "Y5–Y6", "No", "Played in the browser without signing in.", G_PRIV),
 ("Microsoft 365 / OneDrive / Bing maps", "https://www.office.com/", "Word, Excel, PowerPoint, saving work; Excel map charts", "Y3–Y6", "School accounts", "Map charts send country names and numbers to Microsoft's Bing service, no pupil data.", MS_PRIV),
 ("YouTube (privacy-enhanced embeds)", "https://www.youtube-nocookie.com/", "Help videos from the school's channel", "Y2–Y6", "No", "Videos load only when a pupil presses play; no follow-on suggestions.", G_PRIV),
 ("W3C Markup Validation Service", "https://validator.w3.org/", "Checking HTML", "Y5–Y6", "No", "Only the page's HTML is sent when a pupil chooses to check it.", ""),
]
TEACHER_LED = [
 ("Teachable Machine", "https://teachablemachine.withgoogle.com/", "AI unit demonstration", "Y2", "No", "Teacher-led. Training runs in the browser; do not save models to Google Drive with pupil images.", G_PRIV),
 ("Quick, Draw!", "https://quickdraw.withgoogle.com/", "AI unit demonstration", "Y2", "No", "Teacher-led: drawings are sent to Google to be recognised, so the teacher draws, not the pupils.", G_PRIV),
 ("Sphero Edu app", "https://edu.sphero.com/", "Robot programming (optional)", "Y2", "No (can be used without an account)", "Use without accounts.", "https://edu.sphero.com/child-policy"),
 ("Wonder Workshop (Dash) apps", "https://www.makewonder.com/", "Robot programming (optional)", "Y2", "No", "Use the apps without signing in.", "https://play.makewonder.com/privacy/"),
]
OPTIONAL = [
 ("BenSound", "https://www.bensound.com/", "Free background music with attribution (Y4 2.2.3, Y5 film)", "Y4–Y5", "No", "Optional: pupils may make their own music in our Music maker instead. If BenSound is used, pupils copy the attribution text and licence code it gives into their credits.", "https://www.bensound.com/privacy-policy"),
]
READ = [
 ("BBC (Newsround, News)", "https://www.bbc.co.uk/", "https://www.bbc.co.uk/usingthebbc/privacy/"),
 ("National Geographic Kids (habitats)", "https://kids.nationalgeographic.com/nature/habitats", ""),
 ("Natural History Museum", "https://www.nhm.ac.uk/", ""),
 ("WWF UK", "https://www.wwf.org.uk/", ""),
 ("Science Buddies", "https://www.sciencebuddies.org/", ""),
]
TEACH = [
 ("UK national curriculum, gov.uk", "https://www.gov.uk/government/publications/national-curriculum-in-england-computing-programmes-of-study", "Standards reference"),
 ("CSTA K-12 standards", "https://www.csteachers.org/", "Standards reference"),
 ("ISTE standards", "https://www.iste.org/standards", "Standards reference"),
 ("Automate the Boring Stuff, Think Python (Green Tea Press)", "https://automatetheboringstuff.com/", "Free Python books for teachers"),
 ("Arduino, Autodesk Fusion", "https://www.arduino.cc/", "STEM Racing club software"),
 ("Kubii, Gotronic", "https://www.kubii.fr/", "Suppliers for STEM Racing parts"),
 ("STEM Racing Luxembourg", "https://stemracing.lu/", "Club competition"),
 ("GitHub: source code of this site", "https://github.com/ndovu09/dyson-mills-cs", "Lessons, planning and tools, free to reuse with credit (CC BY 4.0, MIT). Teachers and IT only: pupils do not use it.", "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"),
]
GITHUB = "https://github.com/ndovu09/dyson-mills-cs"
GH_PRIV = "https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement"
OWN = [
 ("ndovu.org.uk/type", "https://ndovu.org.uk/type/", "Typing app"),
 ("World factbook", "https://worldfactbook.ovh/", "Country data copy for Year 4 spreadsheets"),
 ("dyson-fereday.ovh", "https://dyson-fereday.ovh/", "Earlier versions of our tools"),
]

# ---------- HTML ----------
CSS = """<style>
.dmst{max-width:1000px;margin:0 auto;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2a4a;line-height:1.5}
.dmst .lb{display:flex;gap:6px;justify-content:flex-end;margin:6px 0}.dmst .lb button{font:inherit;border:2px solid #1b2a4a;background:#fff;border-radius:8px;padding:2px 10px;cursor:pointer}.dmst .lb button.on{background:#1b2a4a;color:#fff}
.dmst [data-l]{display:none}.dmst.l-en [data-l=en],.dmst.l-fr [data-l=fr],.dmst.l-de [data-l=de],.dmst.l-lb [data-l=lb]{display:revert}
.dmst h2{margin:1.4em 0 .4em;font-size:1.35em}.dmst .box{border-radius:10px;padding:.7em 1em;margin:.8em 0}.dmst .priv{background:#e9f7ee;border-left:6px solid #1f7a3a}.dmst .tip{background:#fff6dd;border-left:6px solid #e0a000}.dmst .kept{background:#eef3fb;border-left:6px solid #2a6fdb}
.dmst table{width:100%;border-collapse:collapse;margin:.5em 0 1em;font-size:.93em}.dmst th,.dmst td{border:1px solid #c9d3e3;padding:.45em .55em;vertical-align:top;text-align:left}.dmst th{background:#eef3fb}
.dmst .tag{display:inline-block;font-size:.78em;font-weight:700;border-radius:6px;padding:0 6px;background:#fff1d6;color:#7a4a00}.dmst .note{color:#4a5878;font-size:.92em}
</style>"""
JS = "<script>(function(){var r=document.currentScript.parentNode;function set(l){r.className=`dmst l-`+l;var b=r.querySelectorAll(`.lb button`);for(var i=0;i!==b.length;i++){b[i].className=b[i].getAttribute(`data-k`)===l?`on`:``;}try{localStorage.setItem(`dm-staff-lang`,l)}catch(e){}}var b=r.querySelectorAll(`.lb button`);for(var i=0;i!==b.length;i++){b[i].onclick=function(){set(this.getAttribute(`data-k`))}}var s=`en`;try{s=localStorage.getItem(`dm-staff-lang`)||`en`}catch(e){}set(s)})();</script>"

def L(key, tag="p", cls=None):
    c = f' class="{cls}"' if cls else ""
    return "".join(f'<{tag} data-l="{l}"{c}>{e(T[key][i])}</{tag}>' for i, l in enumerate(LANGS))
def H2(key): return L(key, "h2")
def langbar(): return '<div class="lb">' + "".join(f'<button type="button" data-k="{l}">{l.upper()}</button>' for l in LANGS) + "</div>"
def link(u, t=None): return f'<a href="{e(u)}" target="_blank" rel="noopener">{e(t or u.replace("https://",""))}</a>' if u else ""
def table(head, rows): return "<table><thead><tr>" + "".join(f"<th>{e(h)}</th>" for h in head) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in r) + "</tr>" for r in rows) + "</tbody></table>"

def res_page():
    o = ['<div class="dmst l-en">', langbar(), L("resTitle", "h1"), L("resIntro"), '<div class="box kept">' + L("kept") + "</div>", '<div class="box priv">' + L("data") + "</div>", L("tableNote", "p", "note")]
    o += [H2("s_allow"), L("s_allowNote", "p", "note"), table(["Website", "Used for", "Years"], [(e(a), e(b), e(c)) for a, b, c in ALLOW])]
    o += ['<div class="box tip"><strong>' + "".join(f'<span data-l="{l}">💡 {e(T["s_cache"][i])}</span>' for i, l in enumerate(LANGS)) + "</strong>" + L("cache") + "</div>"]
    o += [H2("s_soft"), table(["Software", "Years", "Notes", "Get it"], [(e(a), e(b), e(c), e(d)) for a, b, c, d in SOFT])]
    o += [H2("s_equip"), table(["Equipment", "Years", "Notes"], [(e(a), e(b), e(c)) for a, b, c in EQUIP])]
    o += [H2("s_ours"), table(["Tool", "Link", "What for"], [(e(a), link(b), e(c)) for a, b, c in OURS])]
    o += [H2("s_alt"), table(["If you cannot use…", "Use instead", "Notes"], [(e(a), e(b), e(c)) for a, b, c in ALT])]
    o += [H2("s_year")]
    for y, units in YEARS:
        o.append(f"<h3>{e(y)}</h3>" + table(["Unit", "Software, sites and equipment"], [(e(a), e(b)) for a, b in units]))
    o += [H2("s_src"), L("src"), "<ul>" + "".join(f'<li data-l="{l}">' + link(GITHUB, "github.com/ndovu09/dyson-mills-cs") + " · " + link(GITHUB + "/blob/main/docs/REUSE.md", T["srcGuide"][i]) + " · " + link(GITHUB + "/blob/main/CONTENT-LICENSE.md", T["srcLic"][i]) + "</li>" for i, l in enumerate(LANGS)) + "</ul>"]
    o += ["<p>" + "".join(f'<a data-l="{l}" href="{EXT_URL}">{e(T["seeExt"][i])} →</a>' for i, l in enumerate(LANGS)) + "</p>", JS, "</div>"]
    return CSS + "".join(o)

def ext_page():
    hd = ["Site", "What we use it for", "Years", "Pupil account?", "Data and notes", "Privacy policy"]
    row = lambda r: (link(r[1], r[0]), e(r[2]), e(r[3]), e(r[4]), e(r[5]), link(r[6], "Privacy policy"))
    o = ['<div class="dmst l-en">', langbar(), L("extTitle", "h1"), L("extIntro"), '<div class="box kept">' + L("kept") + "</div>", '<div class="box priv">' + L("data") + "</div>", L("tableNote", "p", "note")]
    o += [H2("s_pupil"), table(hd, [row(r) for r in PUPIL]), table(hd, [(link(r[1], r[0]) + ' <span class="tag">teacher-led / optional</span>', e(r[2]), e(r[3]), e(r[4]), e(r[5]), link(r[6], "Privacy policy")) for r in TEACHER_LED])]
    o += [H2("s_opt"), table(hd, [(link(r[1], r[0]) + ' <span class="tag">optional</span>', e(r[2]), e(r[3]), e(r[4]), e(r[5]), link(r[6], "Privacy policy")) for r in OPTIONAL])]
    o += [H2("s_read"), table(["Site", "Privacy policy"], [(link(u, n), link(p, "Privacy policy") or '<span class="note">Read-only page, no sign-in</span>') for n, u, p in READ])]
    o += [H2("s_teach"), table(["Site", "Why"], [(link(r[1], r[0]), e(r[2]) + ((" " + link(r[3], "Privacy policy")) if len(r) > 3 else "")) for r in TEACH])]
    o += [H2("s_own"), table(["Site", "What for"], [(link(u, n), e(w)) for n, u, w in OWN])]
    o += ["<p>" + "".join(f'<a data-l="{l}" href="{RES_URL}">{e(T["seeRes"][i])} →</a>' for i, l in enumerate(LANGS)) + "</p>", JS, "</div>"]
    return CSS + "".join(o)

if __name__ == "__main__":
    import sys, gzip, base64
    out = {"res": res_page(), "ext": ext_page()}
    json.dump(out, open("/tmp/staffpages.json", "w"), ensure_ascii=False)
    for k, v in out.items():
        print(k, len(v), len(base64.b64encode(gzip.compress(v.encode(), 9))))
