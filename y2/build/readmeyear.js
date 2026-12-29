/* README for a KS2 year package. Usage: node readmeyear.js <config.js> <outdir> <readme path> <pages tested> */
const fs=require("fs"),path=require("path");
const CFG=require(path.resolve(process.argv[2]));const OUT=process.argv[3];
const p=JSON.parse(fs.readFileSync(path.join(OUT,"pages.json")));
const Y=CFG.YEAR,nPost=p.filter(x=>x.type==="post").length,nTested=process.argv[5];
const meta=CFG.META||{};
let t=`YEAR ${Y} COMPUTING: NEW WEB PAGES, ASSESSMENTS AND TEACHER PLANNING
Dyson-Mills Computer Science, ndovu.org.uk/cs. Built ${CFG.date}.

EXISTING PAGES ARE NOT REPLACED
- Every new page has its own new slug, starting "y${Y}-" (lessons), "year-${Y}-computing-hub" (hub) or ending "-end-of-unit-assessment" / "-teacher-planning".
- All of them were checked against the ${CFG.existingSlugs.length} existing lesson URLs listed in the curriculum overview. None clash.
- The WordPress importer only adds posts; it never overwrites. Everything arrives as a DRAFT in the category "${CFG.cat[1]}", so the current Year ${Y} pages stay live until you swap the menu links.

CREDITS AND TRANSPARENCY
- Source planning: the school's Year ${Y} medium-term plans (file names below). Each page credits "the school's Year ${Y} computing plans, written by our teachers". No individual names are shown yet: the Word document properties list several people, and these do not reliably show who wrote a plan. Tell me who should be credited for each unit and I will add their names, as for Louise Firth in Year 2.
- AI: Claude (AI) drafted the pupil web pages, interactive activities, curriculum links, end-of-unit assessments, and the French, German and Luxembourgish translations. Every page says so in its "Who made this page?" box. Please have a teacher check them, and ask a native speaker to check the Luxembourgish.
- The teacher notes on each lesson page (in the "For teachers" box) and the planning pages reproduce the plan's own text, in English.

SOURCE PLANS AND WHAT THE FILE PROPERTIES SAY (please confirm authors)
`;
Object.keys(CFG.SRCDOC).forEach(k=>{t+="- "+CFG.SRCDOC[k]+(meta[k]?"  (properties: "+meta[k]+")":"")+"\n";});
t+=`
IMPORTING
1. Take a backup first.
2. Log in as an administrator. Go to Tools > Import > WordPress and choose year${Y}-import.xml.
3. Assign the posts to an existing user and click Submit.
4. You get 1 page (Year ${Y} Computing) and ${nPost} posts, all drafts, in the categories "${CFG.cat[1]}" and "Teacher planning".
5. Check the drafts, publish them, then point your Year ${Y} menu at the new hub page when you are ready.
To add a single page by hand instead, paste its .html file into ONE Custom HTML block. The 99- planning files are WordPress block content, so use the import for those.

TEACHER PLANNING PAGES
- There is one per unit, written as ordinary WordPress blocks, so any teacher can edit it in the block editor. WordPress keeps every earlier version under Revisions, and each page has a "Last reviewed" date to update.
- Before publishing, set Visibility to Private or Password protected.
- Each page has:
    the lesson sequence (objective, "I can" statements, the plan's key questions, teaching sequence, support/challenge and resources)
    the curriculum codes mapped to CSTA 2026
    the curriculum links written out
    the assessment answer key
    the websites used
- The plans quote the older 2017 CSTA codes. The planning pages say so and give the 2026 mapping used across the website.

END-OF-UNIT ASSESSMENTS
- There is one per unit: a quiz in four languages, a self-assessment against four "I can" statements, and a result card that pupils screenshot for their teacher. Nothing is stored online.

NEW INTERACTIVE ACTIVITIES IN YEAR ${Y}
${CFG.NEWACT||""}
TESTING
- All ${nTested} interactive pages were loaded with the character conversion WordPress applies, in English and Luxembourgish, with every activity button clicked: no script errors.
- All ${nTested} pages were checked at phone width (380 px). None scrolls sideways.
- The new activities were tested end to end.

PAGES (type, slug, title)
`;
p.forEach(x=>t+=x.type+"  "+x.slug+"  |  "+x.title+"\n");
fs.writeFileSync(process.argv[4],t.replace(/\n/g,"\r\n"));
