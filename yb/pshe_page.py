import os as _os;_DMCS=_os.environ.get("DMCS_ROOT","/home/claude/").rstrip("/")+"/"  # project folder (default: where it was first built)
# PSHE and DEIJ mapping page for ndovu.org.uk/cs. Re-run and republish whenever lessons, planning or the
# curriculum map change (see project doc "Maintenance"). Sources checked 29 December 2026.
import sys, json
sys.path.insert(0, _DMCS+"yb")
from staffpages import CSS, JS, e, LANGS, link, table

UPDATED = "29 December 2026"
T = {
 "title": ["PSHE, equality and inclusion: how the computing course contributes", "EPSS, égalité et inclusion : la contribution du cours d'informatique", "PSHE, Gleichstellung und Inklusion: was der Informatikkurs beiträgt", "PSHE, Gläichberechtegung an Inklusioun: wat de Coursus Informatik bäidréit"],
 "intro": ["This page compares our computing lessons (Year 2 to Year 6) with the PSHE and equality, diversity, inclusion and justice (DEIJ) frameworks that apply to our school: European Union policy, Luxembourg law and plans, UK law and inspection guidance, the statutory RSHE guidance and the PSHE Association Programme of Study. It shows which parts our lessons address, and where. Computing covers only part of PSHE: topics such as families, puberty, healthy eating or sexual and affective education are taught in PSHE and Vie et société lessons, not here.",
           "Cette page compare nos leçons d'informatique (Year 2 à Year 6) avec les cadres EPSS et d'égalité, de diversité, d'inclusion et de justice (DEIJ) qui concernent notre école : politique de l'Union européenne, lois et plans luxembourgeois, droit et inspection au Royaume-Uni, orientations RSHE obligatoires et programme de la PSHE Association. Elle montre quelles parties nos leçons abordent, et où. L'informatique ne couvre qu'une partie de l'EPSS : les familles, la puberté, l'alimentation saine ou l'éducation sexuelle et affective sont enseignées en EPSS et en Vie et société, pas ici.",
           "Diese Seite vergleicht unsere Informatikstunden (Year 2 bis Year 6) mit den Rahmenwerken für PSHE sowie Gleichstellung, Vielfalt, Inklusion und Gerechtigkeit (DEIJ), die für unsere Schule gelten: EU-Politik, luxemburgische Gesetze und Pläne, britisches Recht und Inspektionsleitlinien, die verbindlichen RSHE-Leitlinien und das Programm der PSHE Association. Sie zeigt, welche Teile unsere Stunden behandeln und wo. Informatik deckt nur einen Teil von PSHE ab: Familie, Pubertät, gesunde Ernährung oder sexuelle und affektive Bildung werden in PSHE und Vie et société unterrichtet, nicht hier.",
           "Dës Säit vergläicht eis Informatikscoursen (Year 2 bis Year 6) mat de Kaderen fir PSHE a Gläichberechtegung, Diversitéit, Inklusioun a Gerechtegkeet (DEIJ), déi fir eis Schoul gëllen: EU-Politik, lëtzebuergesch Gesetzer a Pläng, britescht Recht an Inspektiounsrichtlinnen, déi obligatoresch RSHE-Richtlinnen an de Programm vun der PSHE Association. Si weist, wéi eng Deeler eis Coursen behandelen, a wou. Informatik deckt just en Deel vu PSHE of: Famill, Pubertéit, gesond Iessen oder sexuell an affektiv Bildung ginn am PSHE an an der Vie et société geléiert, net hei."],
 "kept": ["Keep this page up to date: it must be checked and updated whenever a lesson, the teacher planning or the curriculum map changes, in the same way as the lesson plans and the curriculum overview. Last checked: " + UPDATED + ".",
          "À tenir à jour : cette page doit être vérifiée et mise à jour à chaque modification d'une leçon, de la planification ou de la carte du programme, comme les plans de leçon et la vue d'ensemble du programme. Dernière vérification : 29 décembre 2026.",
          "Aktuell halten: Diese Seite muss bei jeder Änderung einer Stunde, der Planung oder der Lehrplanübersicht geprüft und aktualisiert werden, genau wie die Stundenpläne und die Lehrplanübersicht. Zuletzt geprüft: 29. Dezember 2026.",
          "Aktuell halen: Dës Säit muss bei all Ännerung vun enger Lektioun, der Planung oder der Curriculumskaart kontrolléiert an aktualiséiert ginn, genee wéi d'Lektiounspläng an d'Curriculumsiwwersiicht. Lescht Kontroll: 29. Dezember 2026."],
 "key": ["How to read the tables: ✅ addressed in our lessons · ◐ partly addressed · — not part of the computing course (taught in PSHE or Vie et société). Lesson numbers are year and lesson, for example Y5 3.2.2.",
         "Lecture des tableaux : ✅ traité dans nos leçons · ◐ en partie · — hors du cours d'informatique (enseigné en EPSS ou Vie et société). Les numéros indiquent l'année et la leçon, par exemple Y5 3.2.2.",
         "So liest man die Tabellen: ✅ in unseren Stunden behandelt · ◐ teilweise · — nicht Teil des Informatikkurses (in PSHE oder Vie et société unterrichtet). Die Nummern geben Jahrgang und Stunde an, z. B. Y5 3.2.2.",
         "Esou liest een d'Tabellen: ✅ an eise Coursen behandelt · ◐ deelweis · — net Deel vum Coursus Informatik (am PSHE oder an der Vie et société geléiert). D'Nummeren ginn Joer a Lektioun un, z. B. Y5 3.2.2."],
 "h_sum": ["Summary", "Résumé", "Zusammenfassung", "Resumé"],
 "sum": ["Our computing lessons make a strong contribution to online relationships, online safety, privacy and personal data, consent, media literacy and digital resilience, healthy use of technology, fairness and bias in AI, accessibility, designing for different users, and respecting other people's work. They also follow inclusive practice: every pupil page is in English, French, German and Luxembourgish, pages can be read aloud, and no pupil data is shared with outside services. The gaps found in December 2026 were filled with short additions to six lessons, listed at the end.",
         "Nos leçons d'informatique contribuent fortement aux relations en ligne, à la sécurité en ligne, à la vie privée et aux données personnelles, au consentement, à l'éducation aux médias et à la résilience numérique, à un usage sain de la technologie, à l'équité et aux biais de l'IA, à l'accessibilité, à la conception pour différents utilisateurs et au respect du travail des autres. Elles suivent aussi une pratique inclusive : chaque page élève est en anglais, français, allemand et luxembourgeois, les pages peuvent être lues à voix haute et aucune donnée d'élève n'est partagée avec des services externes. Les lacunes repérées en décembre 2026 ont été comblées par de courts ajouts dans six leçons, listés à la fin.",
         "Unsere Informatikstunden leisten einen starken Beitrag zu Beziehungen im Netz, Online-Sicherheit, Privatsphäre und persönlichen Daten, Einwilligung, Medienkompetenz und digitaler Resilienz, gesundem Umgang mit Technik, Fairness und Bias in der KI, Barrierefreiheit, Gestaltung für verschiedene Nutzer und Respekt vor der Arbeit anderer. Sie folgen auch inklusiver Praxis: Jede Schülerseite gibt es auf Englisch, Französisch, Deutsch und Luxemburgisch, Seiten können vorgelesen werden und keine Schülerdaten werden an externe Dienste weitergegeben. Die im Dezember 2026 gefundenen Lücken wurden mit kurzen Ergänzungen in sechs Stunden geschlossen; sie stehen am Ende.",
         "Eis Informatikscoursen droen staark bäi zu Bezéiungen um Internet, Online-Sécherheet, Privatsphär a perséinlechen Donnéeën, Averständnis, Medienkompetenz an digitaler Resilienz, gesondem Ëmgang mat Technik, Fairness a Bias an der KI, Accessibilitéit, Design fir verschidde Benotzer a Respekt fir d'Aarbecht vun aneren. Si suivéieren och eng inklusiv Praxis: All Schülersäit gëtt et op Englesch, Franséisch, Däitsch a Lëtzebuergesch, Säite kënne virgelies ginn, a keng Schülerdonnéeë ginn un extern Servicer weiderginn. Déi Lücken, déi am Dezember 2026 fonnt goufen, goufe mat kuerzen Ergänzungen a sechs Lektioune gefëllt; si stinn um Enn."],
 "h_uk": ["1. United Kingdom: statutory RSHE (primary) and the PSHE Association Programme of Study", "1. Royaume-Uni : RSHE obligatoire (primaire) et programme de la PSHE Association", "1. Vereinigtes Königreich: verbindliche RSHE (Grundschule) und Programm der PSHE Association", "1. Vereenegt Kinnekräich: obligatoresch RSHE (Primärschoul) a Programm vun der PSHE Association"],
 "h_ukl": ["2. United Kingdom: equality law and inspection", "2. Royaume-Uni : droit de l'égalité et inspection", "2. Vereinigtes Königreich: Gleichstellungsrecht und Inspektion", "2. Vereenegt Kinnekräich: Gläichberechtegungsrecht an Inspektioun"],
 "h_eu": ["3. European Union", "3. Union européenne", "3. Europäische Union", "3. Europäesch Unioun"],
 "h_lu": ["4. Luxembourg", "4. Luxembourg", "4. Luxemburg", "4. Lëtzebuerg"],
 "h_prac": ["5. Inclusive practice built into the site", "5. Pratiques inclusives intégrées au site", "5. In die Website eingebaute inklusive Praxis", "5. Inklusiv Praxis, déi an d'Websäit agebaut ass"],
 "h_gap": ["6. Gaps found and filled (December 2026)", "6. Lacunes repérées et comblées (décembre 2026)", "6. Gefundene und geschlossene Lücken (Dezember 2026)", "6. Fonnt a gefëllt Lücken (Dezember 2026)"],
 "h_src": ["Sources", "Sources", "Quellen", "Quellen"],
 "tnote": ["Tables are in English.", "Les tableaux sont en anglais.", "Die Tabellen sind auf Englisch.", "D'Tabellen sinn op Englesch."],
}
def L(key, tag="p", cls=None):
    c = f' class="{cls}"' if cls else ""
    return "".join(f'<{tag} data-l="{l}"{c}>{e(T[key][i])}</{tag}>' for i, l in enumerate(LANGS))
def langbar(): return '<div class="lb">' + "".join(f'<button type="button" data-k="{l}">{l.upper()}</button>' for l in LANGS) + "</div>"

RSHE = [
 ("Families and people who care for me", "—", "Taught in PSHE."),
 ("Caring friendships", "◐", "Being kind online and telling a trusted adult (Y3 1.1.2); how messages and emojis are misunderstood (Y6 1.1.2); giving helpful, kind feedback on each other's work (Y3 2.2.6, Y3 3.1.6, Y5 1.2.8, Y6 1.1.8)."),
 ("Respectful relationships", "✅", "Kind about who we are: unkind messages about family, religion, language, looks or gender are never OK (Y3 1.1.2, step 2b); consent: asking before we film anyone and checking again before showing the film (Y5 3.2.2, Y5 3.2.7); rules for using technology safely and responsibly (Y2 1.2.1); respecting other people's work and giving credit (Y4 2.2.3, Y5 1.2.1, Y5 2.2.4, Y5 3.2.6, Y6 2.2.4)."),
 ("Online safety and awareness / online relationships", "✅", "Block, report and tell, including messages about who someone is (Y3 1.1.2); private and public information, safe avatars (Y3 1.1.3); saying no to pressure for private details (Y3 1.1.4); attention from people online that is not okay and what to do (Y4 1.2.11); digital footprints and profiles (Y5 1.1.2, Y5 1.1.3, Y6 1.1.2, Y6 1.1.7); scams and tricks (Y5 1.1.4, Y6 1.1.4)."),
 ("Being safe (privacy, boundaries, reporting)", "✅", "Personal data that is safe to share (Y2 3.2.3); passwords and passphrases (Y3 1.1.1, Y5 1.1.1, Y6 1.1.1, Y6 3.1.7); protecting personal data (Y5 1.1.4); consent before filming (Y5 3.2.2)."),
 ("Mental wellbeing", "◐", "Healthy and unhealthy attention, online and offline (Y4 1.2.9, Y4 1.2.10); how music makes us feel (Y2 3.1.1); when to switch technology off (Y2 3.3.6)."),
 ("Internet safety and harms", "✅", "Photos can be changed (Y2 2.1.6); AI can be wrong (Y2 3.3.6, Y4 1.14); can we trust AI answers? (Y5 1.2.6); how search engines rank results (Y5 1.2.5); framing in media and who gets shown in search results and AI pictures (Y6 1.1.3); AI image generators repeating stereotypes (Y4 1.15, activity 5); phishing, malware and fakes (Y6 1.1.4); risks of digital money (Y5 1.1.7)."),
 ("Physical health and fitness", "◐", "Safe, healthy set-up at the computer (Y6 1.1.1) and typing posture (typing warm-ups); step counters (Y5 2.1.3, Y6 1.2.3)."),
 ("Healthy eating; drugs, alcohol and tobacco; health and prevention; basic first aid; changing adolescent body", "—", "Taught in PSHE and science."),
 ("Personal safety (new in 2025 guidance)", "◐", "Hazards at the computer desk (Y6 1.1.1), with a link to PSHE in the planning. Fire, water, road and rail safety are taught in PSHE."),
]
PSHEA = [
 ("Health and wellbeing: healthy lifestyles, mental health", "◐", "Y4 1.2.9–1.2.10 healthy attention; Y2 3.3.6 when to switch off; Y6 1.1.1 healthy set-up."),
 ("Health and wellbeing: keeping safe (including online)", "✅", "Y3 1.1.1–1.1.4; Y4 1.2.11; Y5 1.1.1–1.1.4; Y6 1.1.1–1.1.4."),
 ("Relationships: friendships, safe relationships, respecting self and others", "✅", "Y3 1.1.2 (including kind about who we are); Y5 3.2.2 consent; Y5 3.2.1 whose voices we see and hear; Y5 1.2.10 describing people respectfully; Y6 1.1.2; peer feedback lessons; credit and copyright lessons (with the real Córdoba photo case, Y5 1.2.10 and 2.2.4)."),
 ("Living in the wider world: media literacy and digital resilience", "✅", "Y2 2.1.6; Y4 2.1.2 reliable sources; Y4 2.1.6 claims backed by data; Y5 1.2.5–1.2.6; Y6 1.1.3–1.1.4 (including who gets shown); Y4 1.15 AI pictures; Y6 1.1.8 critical media maker; Y6 2.1.9 checking claims with data."),
 ("Living in the wider world: shared responsibilities and communities", "◐", "Designing for a real user (Y3 3.2.4, Y5 2.1.2); Luxembourg-themed Bee-Bot mat (Y2 1.2.4); web page with a partner class on a local or global issue (Y6 2.2.9)."),
 ("Living in the wider world: economic wellbeing (money)", "◐", "Free-coin tricks and scams (Y5 1.1.4); risk in a pretend investment game (Y5 1.1.7)."),
 ("Living in the wider world: aspirations, work and careers", "◐", "How people live and work before and after new technology (Y6 1.2.13); team roles in STEM Racing club."),
]
UKL = [
 ("Equality Act 2010: advice for schools (DfE)", "Schools must not discriminate against pupils and must make reasonable adjustments for disabled pupils; maintained schools and academies have the Public Sector Equality Duty.", "✅ practice", "Pupil pages in four languages; read-aloud buttons; step-by-step guides with pictures; practice editors that need no install; no pupil accounts on outside sites. Accessibility is taught: alt text (Y5 1.2.10, Y5 2.2.4), accessible pages that work on phones (Y6 2.2.7), readable colour schemes (Y6 2.2.3)."),
 ("Ofsted education inspection framework: equality, diversity and inclusion", "Inspection looks at how schools prevent discrimination and bullying and promote respect for people with protected characteristics, and at access to a high-quality curriculum for all.", "◐", "Kindness, block and report (Y3 1.1.2); fairness and bias (Y4 1.15, Y6 2.1.7); the same curriculum for all pupils with support and challenge notes in every lesson's planning."),
 ("DfE: equality and diversity (equality objectives, PSED, equality impact assessments)", "Publishes the Department's own equality objectives and impact assessments, including for the 2025 RSHE guidance.", "—", "Reference for school leaders; no direct lesson content."),
 ("CSIE: national legislation (Equality Act 2010, Children and Families Act 2014)", "Protects pupils from direct and indirect discrimination, harassment and victimisation; the SEND framework supports inclusion in mainstream schools.", "◐", "Inclusive design of the pupil pages (section 5); designing for users with different needs (Y3 3.2.4 glasses for Iris, Y5 2.1.2 adapting a program for a user)."),
]
EU = [
 ("Council Recommendation of 22 May 2018 on promoting common values, inclusive education and the European dimension of teaching", "Common values, critical thinking and media literacy, inclusive education, intercultural dialogue, a European dimension of teaching.", "✅", "Media literacy and critical thinking (Y2 2.1.6, Y5 1.2.6, Y6 1.1.3–1.1.4); fairness and bias (Y4 1.15); every pupil page in English, French, German and Luxembourgish; Luxembourg and European context (Y2 1.2.4, Y4 2.1.2 country data); partner-class project (Y6 2.2.9). Erasmus+ inclusion is a funding framework, not lesson content."),
 ("European Education Area: improving quality and equity", "Based on the European Pillar of Social Rights: quality, inclusive education for all, and action on inequality, sexism and sexual harassment in education.", "✅", "Same curriculum and resources for every pupil, free tools that work at home without accounts; respectful online behaviour (Y3 1.1.2, Y6 1.1.2). Stereotypes and sexism are taught explicitly: who AI pictures and search results show (Y4 1.15 activity 5, Y6 1.1.3) and unkind messages about gender or identity (Y3 1.1.2 step 2b)."),
 ("Strategic framework 2026–2030 (Council Resolution on the second cycle of the European Education Area framework, adopted in 2026)", "Priorities for 2026–2030 include quality, equity, inclusion and success for all, and stronger basic and digital skills.", "✅", "Digital competence from Year 2 to Year 6: programming, data, networks, AI literacy (Y2 3.3, Y4 1.1x, Y5 1.2.6, Y6 2.1.7) and safe, critical use of technology."),
]
LU = [
 ("Equal Treatment Act (2008)", "Access to education without discrimination, including on sexual orientation and gender identity.", "✅ practice", "Same lessons, tools and resources for every pupil; no lesson content assumes a particular family or identity."),
 ("Law of 29 August 2017", "Secondary education: disciplinary measures, including for bullying and harassment.", "—", "Applies to secondary schools. Our primary lessons teach kind behaviour online and how to report (Y3 1.1.2, Y4 1.2.11)."),
 ("National Action Plan for LGBTIQ+ rights (MEGA, adopted July 2025; first chapter on education)", "Government-wide plan led by the Ministry of Gender Equality and Diversity, including education measures.", "◐", "Kind, respectful behaviour and reporting online, including messages about who someone is (Y3 1.1.2 step 2b, Y4 1.2.11); safe avatars that do not show personal details (Y3 1.1.3). The plan's education measures are delivered through sexual and affective education and school policy."),
 ("Ministry of Education plans and guides (reported by RTL Today, 2026): CePAS guide on gender diversity at school; SCRIPT materials (CHMENKI for Cycles 2–3, Sexuelle Bildung in der Grundschule for Cycle 4); IFEN teacher training; school building updates", "Practical guidance on gender diversity and handling discrimination, age-appropriate sexual and affective education materials, teacher training, and facilities in new buildings.", "—", "These belong to sexual and affective education (Vie et société / PSHE) and school policy, not the computing course."),
 ("Sexual and affective education in the SCRIPT curriculum (RTL Today: The uneven path of LGBTQIA+ education in Luxembourg's schools)", "Gender and sexual diversity are part of sexual and affective education from nursery to secondary school.", "—", "Not part of computing."),
]
PRAC = [
 ("Four languages", "Every pupil page, quiz and tool is in English, French, German and Luxembourgish."),
 ("Listen buttons and Text to speech", "Pages can be read aloud; pupils can turn their own writing into speech."),
 ("Guides with pictures", "Step-by-step guides with screenshots support pupils who find instructions hard to follow."),
 ("Support and challenge", "Every lesson's teacher planning includes support and challenge notes."),
 ("No pupil data shared", "No pupil names, work, recordings or images are uploaded to outside services; tools run in the browser."),
 ("Respectful descriptions", "Describing people respectfully in alt text (Y5 1.2.10) and thinking about whose voices are seen and heard in films (Y5 3.2.1)."),
 ("Neutral, safe identities", "Avatars and profiles that do not reveal personal details (Y3 1.1.3); initials, not names, in credits."),
 ("Accessibility taught", "Alt text, readable colours, accessible pages that work on phones (Y5 1.2.10, Y5 2.2.4, Y6 2.2.3, Y6 2.2.7)."),
]
GAP = [
 ("Stereotypes and sexism online (EU quality and equity; RSHE 2025 focus on online misogyny)", "Added: Y4 1.15 activity 5 (AI-made pictures of scientists: who does the AI choose when we do not say?) and Y6 1.1.3 (who gets shown in search results and AI pictures; plan a poster that shows anyone could do the job). Teachers must lead the discussion."),
 ("Respect for people's identities online", "Added: Y3 1.1.2 step 2b, four cards about unkind messages on family, religion, language, looks or gender, with Block, Report, Tell and a kind reply."),
 ("Representation in pupils' own media", "Added: Y5 1.2.10 guide on describing people respectfully in alt text; Y5 3.2.1 guide on whose voices we see and hear in films."),
 ("Respecting creators' rights (linked)", "Added: the real Córdoba photo case (CJEU 2018) as a guide in Y5 1.2.10 and 2.2.4, with a must-discuss note for teachers."),
 ("Personal safety (RSHE 2025)", "Stays in PSHE (fire, water, road and rail safety); the Y6 1.1.1 planning now links to it."),
]
SRC = [
 ("European Education Area: Council Recommendation on common values, inclusive education and the European dimension of teaching", "https://education.ec.europa.eu/focus-topics/improving-quality/inclusive-education/common-values"),
 ("European Education Area: improving quality and equity", "https://education.ec.europa.eu/focus-topics/improving-quality/about-improving-quality"),
 ("European Education Area: strategic framework (second cycle 2026–2030)", "https://education.ec.europa.eu/policy/strategic-framework"),
 ("IGLYO LGBTQI Inclusive Education Map: Luxembourg (2025)", "https://education.iglyo.org/2025/luxembourg"),
 ("Government of Luxembourg: National Action Plan for LGBTIQ+ rights (July 2025)", "https://gouvernement.lu/dam-assets/images-documents/actualites/2025/07/21-backes-pan-lgbtiq/documents/pan-lgbtiq.pdf"),
 ("CePAS: Diversité de genre à l'école (guide)", "https://cepas.public.lu/dam-assets/fr/espace-public/publications/diversit-de-genre-lcole.pdf"),
 ("RTL Today: Luxembourg details sweeping plan for LGBTQIA+ inclusion in schools", "https://today.rtl.lu/news/luxembourg/luxembourg-details-sweeping-plan-for-lgbtqia-inclusion-in-schools-958912343"),
 ("RTL Today: The uneven path of LGBTQIA+ education in Luxembourg's schools (search the RTL Today site for this title)", "https://today.rtl.lu/"),
 ("GOV.UK: Equality Act 2010: advice for schools", "https://www.gov.uk/government/publications/equality-act-2010-advice-for-schools"),
 ("GOV.UK: Equality duties on education inspection (Ofsted)", "https://www.gov.uk/guidance/equality-duties-on-education-inspection"),
 ("GOV.UK: Department for Education: equality and diversity", "https://www.gov.uk/government/organisations/department-for-education/about/equality-and-diversity"),
 ("CSIE: The law supporting inclusive education in the UK", "https://csie.org.uk/inclusion/legislation.shtml"),
 ("GOV.UK: Relationships Education, RSE and Health Education statutory guidance (July 2025, in force 1 September 2026)", "https://www.gov.uk/government/publications/relationships-education-relationships-and-sex-education-rse-and-health-education"),
 ("PSHE Association: Programme of Study for PSHE education (KS1–5), 2026 edition", "https://pshe-association.org.uk/programme-of-study"),
]

def page():
    o = ['<div class="dmst l-en">', langbar(), L("title", "h1"), L("intro"), '<div class="box kept">' + L("kept") + "</div>", L("key", "p", "note"), L("tnote", "p", "note")]
    o += [L("h_sum", "h2"), L("sum")]
    o += [L("h_uk", "h2"), "<h3>Statutory RSHE guidance (2025): Relationships Education and Health Education, primary</h3>",
          table(["Area", "Status", "Where in our lessons"], [(e(a), e(b), e(c)) for a, b, c in RSHE]),
          "<h3>PSHE Association Programme of Study (2026 edition), key stages 1–2</h3>",
          table(["Core theme", "Status", "Where in our lessons"], [(e(a), e(b), e(c)) for a, b, c in PSHEA])]
    o += [L("h_ukl", "h2"), table(["Framework", "What it asks", "Status", "How the course responds"], [(e(a), e(b), e(c), e(d)) for a, b, c, d in UKL])]
    o += [L("h_eu", "h2"), table(["Framework", "What it asks", "Status", "How the course responds"], [(e(a), e(b), e(c), e(d)) for a, b, c, d in EU])]
    o += [L("h_lu", "h2"), table(["Framework", "What it covers", "Status", "How the course responds"], [(e(a), e(b), e(c), e(d)) for a, b, c, d in LU])]
    o += [L("h_prac", "h2"), table(["Practice", "What it means"], [(e(a), e(b)) for a, b in PRAC])]
    o += [L("h_gap", "h2"), table(["Gap", "What we added"], [(e(a), e(b)) for a, b in GAP])]
    o += [L("h_src", "h2"), "<ul>" + "".join(f"<li>{link(u, n)}</li>" for n, u in SRC) + "</ul>", JS, "</div>"]
    return CSS + "".join(o)

if __name__ == "__main__":
    import gzip, base64
    h = page()
    open("/tmp/pshe.html", "w").write(h)
    b = base64.b64encode(gzip.compress(h.encode(), 9)).decode()
    open("/tmp/pshe.b64", "w").write(b)
    print(len(h), len(b))
