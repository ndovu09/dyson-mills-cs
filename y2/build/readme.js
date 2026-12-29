const fs=require("fs");
const p=JSON.parse(fs.readFileSync((process.env.DMCS_ROOT?process.env.DMCS_ROOT.replace(/\/?$/,"/"):"/home/claude/")+"y2/out/pages.json"));
const nPost=p.filter(x=>x.type==="post").length;
let t=`YEAR 2 COMPUTING: WEB PAGES, ASSESSMENTS AND TEACHER PLANNING
Dyson-Mills Computer Science, ndovu.org.uk/cs. Built 8 December 2026.

CREDITS AND TRANSPARENCY
- Planning: Louise Firth wrote the Year 2 computing medium-term plans that these pages are based on. Every pupil page, assessment and planning page credits her in a "Who made this page?" box at the bottom. The planning pages also name her source documents.
- AI: Claude (AI) drafted the pupil web pages, interactive activities, key questions, curriculum links, end-of-unit assessments, and the French, German and Luxembourgish translations. Every page says so. Please have a teacher check them, and ask a native speaker to check the Luxembourgish.
- Teacher notes and planning pages are in English, like the school planning.
- ADDED UNIT (December 2026): "Clever machines? Exploring AI" (Summer 2, unit 3.3, six lessons) covers the draft key stage 1 statements 1-AI1 to 1-AI6 and 1-DL2. It is NOT from Louise Firth's planning: the school wrote it with Claude (AI), drawing on published classroom ideas (Day of AI from MIT RAISE, the micro:bit Foundation's unplugged AI lessons, the "Teach the machine" card sort, Google Teachable Machine and Quick, Draw!). Its pages and planning page say this instead of crediting Louise Firth. It uses the school robots (Dash, Sphero, Bee-Bots), online tools led by the teacher on the board, and unplugged class games.

WHAT IS IN THIS FOLDER
- year2-import.xml: everything below in one WordPress import file. This is the easiest way to add it.
- 00-year-2-computing-hub.html: the Year 2 home page.
- One folder per unit, containing:
    00-...                        the unit overview page
    01-... onwards                one page per lesson
    next number                   the end-of-unit assessment (new)
    99-...teacher-planning.html   the unit planning as ordinary WordPress blocks (new)
  Paste each .html file into ONE Custom HTML block, except the 99- planning files. Those are already in WordPress block format, so add them with the import file.

IMPORTING (this does not change existing content)
1. Take a backup first, with OVH or your backup plugin.
2. Log in as an administrator. Go to Tools > Import > WordPress (install the importer if asked) and choose year2-import.xml.
3. Assign the posts to an existing user and click Submit.
4. Everything arrives as a DRAFT: 1 page (Year 2 Computing), ${nPost} posts, and the categories "Year 2" and "Teacher planning".
   Nothing that already exists is overwritten. If a slug is already taken, WordPress adds "-2" to the new one.
5. Check the drafts, publish them, and add the Year 2 Computing page to your menu.

TEACHER PLANNING PAGES (these replace the Word and PDF plans)
- There is one per unit. The slug ends in "-teacher-planning" and it is in the category "Teacher planning".
- Before publishing, set Visibility to Private (only logged-in editors and administrators can see it) or to Password protected (share the password with staff).
- Teachers edit these pages directly in the block editor. WordPress keeps every earlier version under Revisions. Each page has a "Last reviewed" line to update after editing.
- Each page has:
    the lesson sequence table: objective, "I can" statements, key questions, the teaching sequence and support/challenge from Louise Firth's plan, and curriculum codes
    the curriculum links written out in full
    the assessment answer key
    the resource links
- Each lesson page links to its unit planning page in the "For teachers" box. The PDF planning links are gone, so there is nothing to upload by FTP.

END-OF-UNIT ASSESSMENTS
- There is one per unit: a 6-question quiz in four languages, then a self-assessment against four "I can" statements (I can do this / Nearly / I need help), then a result card.
- Nothing is sent or stored online; results stay on the device. Pupils take a screenshot of the result card and upload it to Seesaw.
- Each unit page links to its assessment, and the last lesson of each unit leads on to it.

CURRICULUM NOTES
- CSTA 2026: the E1 statements are short summaries in our own words, not the official wording (except E1-ALG-PS-01). CSTA standards are licensed CC BY-NC-SA 4.0.
- England draft KS1 curriculum: the consultation closes on 7 February 2027 and first teaching is September 2028. Codes such as 1-DL1 are our own labels. The wording of 1-AP1 and 1-CS2 was rebuilt from incomplete text, so please check it against the published draft.
- The ISTE statements are summaries.
- The whole-school curriculum overview will be updated to include Year 2 once Years 3 to 6 are done, so it is rebuilt only once.

TESTING
- All 51 interactive pages were loaded with the character conversion WordPress applies, in English and Luxembourgish. Every activity button was clicked, with no script errors.
- All 51 pages were checked at phone width (380 px). None scrolls sideways.
- The assessment flow (quiz, confidence ticks, result card) was tested end to end.

PAGES (type, slug, title)
`;
p.forEach(x=>t+=x.type+"  "+x.slug+"  |  "+x.title+"\n");
fs.writeFileSync(process.argv[2],t.replace(/\n/g,"\r\n"));
