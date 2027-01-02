# CS curriculum map (/cs/), current: 29 December 2026 build (second version + live edits)

## Standing rule (James, 29 Dec 2026)
- **Children's data is never shared with outside services.** No pupil accounts on third-party sites, no pupil names, work, recordings or images uploaded or sent anywhere. Tools we build run entirely in the browser and send or store nothing (as the team games, QR codes, typing and Scratch pages already do). When recommending outside tools, prefer ones that work offline or without any upload, and say so when a tool sends anything off the computer.

## 29 Dec 2026 (latest): Year 5/6 home pages, screenshots, standards check
- **Year 5 and Year 6 home pages are now live**, like the Year 2 one:
  - https://ndovu.org.uk/cs/year-5-computing-hub/ (page 95001) and https://ndovu.org.uk/cs/year-6-computing-hub/ (page 96001). Both were old drafts from 8 Dec.
  - New intros in 4 languages that mention every unit, including the film unit (Y5), the Python turtle (Y5), the database lessons (Y6 2.1) and Python 3 (Y6).
  - The unit cards follow the live pages: the old autumn pages for Autumn 1 (with new descriptions), the live lesson counts for Autumn 2.
  - Menu 4: "Year 5 Computing overview" (97557) and "Year 6 Computing overview" (97558) are the first items under Year 5 and Year 6. 326 items, no duplicate orders.
  - The curriculum map now links "Year 5 home page" and "Year 6 home page" to them (map sha 5a032707fbf79203; backup `map-src-28.pre-hub.js`).
  - The hubs are assembled from the map data, not by `buildyear.js` (whose Autumn 1 units are not the live ones). Data: `yb/hub_y5_live.json`, `yb/hub_y6_live.json`. The config `hubIntro` texts and the Y6 2.1 unit description were updated to match.
  - Lesson and unit pages still link "home" to the category pages; the hubs are reached from the menu and the map.
- **The nine Year 3/4 screenshots are in the Media Library** (IDs 97544–97552, `wp-content/uploads/2026/12/<name>.webp`) and are now used in seven "step by step" guides (4 languages, source `yb/guides_y34.json`, spliced in at the end of `y3/u5_kodu.js`, `y3/u3_microbit.js`, `y4/u2_sheets.js`; backups `.pre-gd`):
  - Kodu 3.1.1 saving your world (93019), 3.1.2 a Kodu that eats apples (93020), 3.1.5 health and game over (93023), 3.1.6 printing your code (93024).
  - micro:bit 2.1.2 Rock, Paper, Scissors in MakeCode (93003, before the activity), 2.1.5 extension: a random Hot Potato (93006).
  - Year 4 2.1.5 a map chart in Excel (94006; uses both Excel screenshots).
- **V1 micro:bit wording fixed (James said yes):** Y6 1.2.8 sensors (96373: no microphone/touch logo/speaker on our V1s, microphone row removed, planning note now "acceleration strength"), Y6 1.2.9 alert flashes an icon, sound only in the simulator with headphones (96374), Y6 planning 96380, Y3 2.1.1 output is "headphones (sound)" (93002), every "Add a sound" goal says to listen in the simulator with headphones (93006, 96372). Sources: `y3/u3_microbit.js`, `y6/ext_mb.js`, `y6/u2_microbit.js`, `y6/mtp_ext_microbit.json` (backups `.pre-v1`). A rescan of Years 3–6 found no other V2-only wording.
- **Standards check (217 lessons):**
  - Every code on the map exists in its framework list.
  - All 55 spring/summer lesson pages for Years 5 and 6 carry the same codes as the map; the 22 newest live pages were also checked directly.
  - Coverage is unchanged: CSTA 2026 70 codes; England NC 13 of 13 KS1+KS2 statements (plus 3 KS3 statements used in Y5/Y6 Python); draft 2028 56 of 56; ISTE 28 of 28.
  - One fix: Y5 3.2.6 (titles, transitions and music) now also lists MS-PRO-PD-14 (attribution and intellectual property), because pupils choose licensed music and credit it. Updated on 97478, the unit page 97472, the map and `u6_video.js`.
  - Still without a CSTA code, as noted on the map: Y3 1.2.1, Y6 1.1.3 and the extras page.

## 29 Dec 2026 (later): film unit, Python for the whole summer, AI page, Year 3 upgrades
- **Year 5 Summer 2, new unit "Making a short film"** (posts 97472–97481: overview, 3.2.1–3.2.7, assessment, planning).
  - Pupils film on the iPads, the teacher uploads the clips, pupils edit in OpenShot on the computers.
  - Consent runs through every lesson.
- **Year 5 Term 3.1 Introduction to Python, lessons 4–6 replaced by Python turtle** (James chose "blend into Y5 3.1").
  - Lessons 1–3 stay. The new lessons adapt the "Yr 5 Term 3.1 Python Turtle" OneNote:
    - 3.1.4 Python turtle: shapes and loops
    - 3.1.5 Turtle patterns: nested loops, variables and input
    - 3.1.6 Subroutines, choices and random colours (includes the Magic 8 Ball)
  - Posts 97414–97422 updated. The old 3.1.4–3.1.6 slugs redirect. Menu titles 97465–97467 renamed.
  - Channel videos: 04FBPY0R7OY, EigXuli0wts, YxCMAkMwhBY, IZIrwxq8Z0A, mquiEHwhrt8, tIASSQPXjGM.
- **Year 6 Summer 2, new unit "Python 3: windows, buttons and objects"** (posts 97523–97532). James chose tkinter GUIs and objects/classes only (not Secret Agent Chat, not data types/algorithms). Lessons:
  - 3.2.1 Windows and buttons with tkinter
  - 3.2.2 Drawing on a canvas (includes drawing the flag of Luxembourg)
  - 3.2.3 Keys and events: Etch-a-Sketch
  - 3.2.4 Entry boxes and a calculator (try/except)
  - 3.2.5 Objects and classes
  - 3.2.6 Objects on the move: bouncing balls
  - 3.2.7 Project: Pong with Ball and Bat classes (two lessons, ending in a code review)
  - Ideas come from the "Yr 6 Term 3 Python" OneNote; all code is newly written. Coding Club text is not copied.
  - Every tkinter program was checked against a stand-in tkinter: the clicker, the Etch-a-Sketch, the calculator with bad input, bouncing balls and Pong (scoring and misses).
  - Menu items 97533–97542. The planning link sits under Year 6 › Teacher planning.
- **Engine (`engine_ks2.js`, tail sha 6cae24dae013):**
  - Python turtle runs in the practice editor (module style and `t = turtle.Turtle()`, `turtle.Screen()`).
  - Simple classes run too: `__init__`, `self`, attributes, methods and objects in lists. Inheritance is not supported and points pupils to IDLE.
  - New read-only `code` widget for programs that pupils type into IDLE.
  - Backups: `engine_ks2.pre-turtle.js`, `.pre-tobj.js`, `.pre-class.js`.
- **AI usage page (684)** rewritten in 4 languages. It now says clearly that there is no AI on the site and children do not interact with AI, and that AI (Claude, and earlier Gemini for some images and videos) helped staff make content.
- **Dr Scratch replaced** by https://ndovu.org.uk/scratch/ (post 96340 and source files).
- **Year 3 upgrades from the OneNotes:**
  - micro:bit "debug challenge" quizzes and a Parsons puzzle (93002–93006)
  - Scratch extension ideas (96337)
  - Kodu world-builder challenges and "Print kode" (93019, 93024)
  - extra channel videos
- **Map (page 763):** now 217 lessons in 32 units. The source is `mapv5/map-src-28.js` (backups `.pre-video.js`, `.pre-turtle.js`, `.pre-gui.js`, `.pre-hub.js`).
- **Menu 4:** renumbered with no duplicates (326 items after the hub links).

## 29 Dec 2026: Year 5 Python, Year 6 rework, Domesday 2.1.8–2.1.9, planning gaps
- **Decisions (James):**
  - The school computers' webcams are disabled (corrected 29 Dec). Pupils can film on iPads, and the teacher uploads the footage for them.
  - Year 3 keeps Tinkercad.
  - The micro:bits are V1.
  - Year 3 and up is computer-based.
- **New Year 5 unit, Term 3.1 Introduction to Python.** Posts 97414–97422:
  - unit overview;
  - 3.1.1–3.1.6;
  - assessment;
  - planning.
  - Original sequence (lessons 4–6 later replaced by turtle, see above):
    1. Shell and maths
    2. print and errors
    3. variables and comments
    4. input
    5. if/elif/else
    6. quiz project
  - It uses IDLE plus the practice editor on each page.
- **Year 6 Term 3.1 reworked: "Python 2: loops, lists and functions"** (96023–96033).
  - Lessons:
    - 3.1.1 code detective recap
    - 3.1.2 and/or/not
    - 3.1.3 for/range
    - 3.1.4 while guessing game
    - 3.1.5 Magic 8 Ball 2.0 with lists (inspired by Automate the Boring Stuff)
    - 3.1.6 functions with parameters and return (Think Python)
    - 3.1.7 password generator
    - 3.1.8 the big adventure
  - Old slugs redirect automatically.
- **Year 6 Term 2.2 multi-page website reworked** (96011–96022). The lessons build on Y5 HTML:
  - site map
  - semantic structure
  - classes, ids and colour schemes
  - box model
  - flexbox nav
  - folders and relative links
  - accessible and responsive pages
  - validating and presenting
  - partner-class page
- **Domesday unit extended:** 2.1.8 flat-file database (97449) and 2.1.9 searching with AND/OR (97450). The unit, assessment and planning (96334, 96009, 96010) are updated.
- **Engine (`engine_ks2.js`):**
  - Mini Python now supports lists, and/or/not, for/range, while, def/return and string methods.
  - There is a new database widget (WID.db).
- **Planning gaps filled** (rows with no key questions or stubs) on 95006, 95015, 94016, 96340, 96352, 96367 and 96380. Also updated: Y5 2.2.6 and the Y5 2.2 assessment (95013, 95014).
  - All 28 planning posts were scanned afterwards: no empty cells or placeholders.
- **Map (page 763):** 203 lessons, 30 units at that point. `map-src-28.js` was patched directly (backup `map-src-28.pre-1229.js`; patch script `/tmp/mappatch.js`).
- **Menu 4:**
  - Y5 Term 3.1 has been added, with its planning link.
  - The Y6 2.1.8/2.1.9 items have been added.
  - The Y6 2.2 and 3.1 titles are renamed.
- **Deploy method:** gzip+base64 pack typed into the browser in 20–30 KB chunks and stored in localStorage (cleared after each deploy), then rebuilt and posted with the REST API.
- **Five V1 micro:bit wording fixes (done 29 Dec, see top):**
  - Y6 1.2.8 lists a microphone.
  - Y6 planning mentions "(V2) sound level".
  - Y3 2.1.1 lists a speaker as an output.
  - The "add a sound" options in Y3 and Y6 do not mention headphones.
  - The Y6 1.2.9 alert plays a sound.
- **Free slots in the year plan:**
  - Y5 Summer 2: now the film unit.
  - Y6 Summer 2: now Python 3 (tkinter and classes).
  - Y4 has no Summer 1 unit (Hugo, 9 lessons, sits in Summer 2).

## 28 Dec 2026 (later): team games, built and live
Six collaborative shared-code games follow the pattern of the Y5 1.1.7 stock market game:
- Every computer types the same team code and gets a seeded, identical world.
- Each role sees different information, so pupils must talk to each other.
- Nothing is sent or stored except the language choice.
- Each game is in 4 languages and ends with reflection questions.
- Source: `/home/claude/games/` (`core.js` + `g_*.js`). `make.py` produces `out/<id>.html` as quote-free wp:html blocks.
- `games.json` maps each game to a lesson and holds the teacher notes. buildyear.js and build.js add the game block and a planning-row note when they rebuild.

| Game | Year / lesson (post) | Teaches |
|---|---|---|
| Packet relay | Y5 1.2.2 Networks & packets (657) | packets, sequence numbers, loss and re-sending, checksums |
| Programmer and robot | Y2 1.2.7 Challenge cards and debugging (90015); 3-picture code for iPads | precise algorithms, debugging |
| Spies and eavesdroppers | Y5 1.1.5 Codebreaker (461) | keys, key space, brute force, key secrecy |
| Train the class AI | Y4 1.15 Bias in AI (297), Y6 2.1.7 Data that trains AI (96008) | training data, bias (the AI learns colour), data quality (a secret sloppy team) |
| The Domesday census | Y6 2.1.2 Formatting data (96003) | data types, units, agreeing a format, validation |
| The newsroom | Y6 1.1.4 Phishing and fakes (342) | lateral reading, sources, images, phishing |

- Planning rows updated: 96367, 90017, 96814, 96813, 96010 (two rows) and 96815.
- The Autumn 1 "For teachers" blocks on 461, 297 and 342 also describe the game.
- Crashy Bird (Y3, post 93005) has a hidden "I need more help" video (youtube-nocookie, rel=0, click-to-load).

## 28 Dec 2026 (later): other live edits made directly on the site
- **Year 2 QR codes:**
  - A QR box and a "Show on the board" button on all Year 2 pages, generated in the page.
  - Source: `/home/claude/qr/`.
  - The Y2 planning pages include an iPad note, and every Y2 starter includes scanning the code.
- **Planning downloads** on all planning pages:
  - PDF to annotate;
  - STG PDF to annotate (MP1 for Y1–2, MP2 for Y3–4, MP3 for Y5–6);
  - Word.
  - Source: `y2/build/planexport.js`.
- **Approximate timings** on every planning row: 60 minutes for Y3–6, 45 minutes for Y2; the school's own timings are kept.
  - Source: `y2/build/timing.js`.
- **No Microsoft Teams anywhere:**
  - Replacement pairs in `/home/claude/noteams.json`.
  - All typing goes to https://ndovu.org.uk/type/, with a web-app install note in the first KS2 lesson.
- **Autumn 1 (old pages, Y3–6):**
  - Planning posts 96812–96815.
  - "For teachers" blocks on every lesson.
  - The pdf/docx blocks were replaced by planning links.
  - The overview links to the planning pages.
  - The old media files are kept until James confirms they can be deleted.
- **Old Hugo pages** are drafts; the new unit is 94017–94028.
- **Top menu (menu 4)** was rebuilt for Years 2–6:
  - Year → Term unit → lessons + assessment.
  - Year → Teacher planning.

## 28 Dec 2026: what the school actually uses
- **Decision (James):**
  - The Years 3–6 autumn pages stay.
  - New pages cover:
    - Year 2, all terms;
    - Years 3–6 spring and summer;
    - the missing Autumn 2 lessons.
  - Posts use the categories "Year 2" … "Year 6".
- **Credits:**
  - Year 2 credits Louise Firth.
  - Years 3–6 say "written by our teachers".
- **STG phases:** MP1 = Years 1–2, MP2 = Years 3–4, MP3 = Years 5–6.

## Coverage (217 lessons, 32 units)
Recounted on 29 Dec 2026 at 217 lessons.

| Framework | Covered |
|---|---|
| CSTA 2026 | 70 codes |
| England NC KS1+KS2 | 13 of 13 (plus 3 KS3 statements) |
| Draft 2028 KS1+KS2 | 56 of 56 |
| ISTE | 28 of 28 |

## Build and tests
- **Build:** `/tmp/build28.sh`; single units with `TERMS=<term> NOHUB=1 node y2/build/buildyear.js yb/yN/config.js <out>`.
- **Map:** `mapv5/build28.js` + patch scripts; the overview is page 763.
- **Tests:**
  - `/tmp/scan.py`: 193 pages.
  - `/tmp/qrt.py`.
  - `/tmp/stgt.py`.
  - `/tmp/t_all.py`: every game, role, round and language, at 380 px and 1000 px; 0 problems.
  - `/tmp/t_func*.py`: game logic.
  - `/tmp/pyreg.js`: every practice-editor program in Y5/Y6 Python gives the same output on the old and new engine.
  - `/tmp/faketk/`: a stand-in tkinter for running the Y6 3.2 programs headless.
  - `/tmp/stdcheck.js`: recounts the map's standards and flags unknown codes.

## Remaining curriculum gaps (compared with Teach Computing, Oak and Barefoot)
- Stop-frame animation (on hold). The computer webcams are disabled, but it could be filmed on iPads, with the frames uploaded by the teacher.
- Vector graphics.
- Year 1.
- Data logging is only partly covered (micro:bit sensors and live graphs in Y6 1.2).

## Still open
- A native-speaker LB check, including the new game, Teams-free, QR, film-unit, Python, hub, V1 micro:bit and screenshot-guide wording.
- FR/DE MakeCode block names.
- Optionally delete the old Autumn 1 pdf/docx media files (needs James's OK).
- Optional self-hosted video fallback.
- Revisit the map when the final 2028 curriculum is published (summer 2027).
- An optional binary unit.

## 29 December 2026 updates
**Standing rules (James):**
- Children's data is never shared with outside services. Tools we build run in the browser and send or store nothing; when recommending outside tools, prefer offline/no-upload ones and say when a tool sends anything off the computer.
- Every lesson uses the in-house typing app ndovu.org.uk/type (TypingClub removed from all sources).
- BenSound stays optional: encourage pupils and teachers to make their own music; if BenSound is used, pupils copy its attribution text and licence code into their credits. It is listed on the site as an optional external connection.
- **Maintenance rule:** whenever a lesson, the teacher planning or the curriculum map changes, also check and update the staff Resources page (/cs/course-resources/, generator `yb/staffpages.py`), External sites and privacy (/cs/external-sites-and-privacy/) and the PSHE & DEIJ page (/cs/pshe-and-deij/, generator `yb/pshe_page.py`), in the same way as the lesson plans and curriculum overview.

**Built and published:**
- **Music maker** (page 97578, /cs/music-maker/; source `music/engine.js` + `ui.js` → `app.js`, sha eeee6c292db4): grid + Sonic Pi-style code, MP3/WAV, limiter. Kid mode for Year 2 via #draw (Kandinsky-like Draw music: lines = notes by height, circle/triangle/square = drums with faces), #rhythm and #song (coloured song grid); separate localStorage key. iOS: navigator.audioSession "playback", touch-action, grid fits iPad width. QR codes (verified with OpenCV) on the Music maker page and on Y2 3.1.2–3.1.6, the Y2 digital music unit page, Y4 2.2.3 and Y5 3.2.6. Chrome Music Lab removed everywhere (lessons, planning 90044, map page 763, Y2 overview pages 90001/96321, staff pages; source `y2/build/u5_music.js` + `mtp.json`, backups .pre-mm). Needs iPadOS 16.4+.
- **Text to speech** (page 97591): Piper voices (EN incl. VCTK speakers, DE, FR, LB), fp16 ONNX in zips, onnxruntime-web, MP3 via lamejs, progress strip. IT tip: allow caching of ndovu.org.uk/cs/wp-content/uploads/.
- **Year 3 and Year 4 hubs** (93001, 94001). **Hugo Cabret is Y4 3.1** (whole summer term).
- **Staff pages:** Resources (97630), External sites and privacy (97631). **PSHE & DEIJ** comparison page (97634) against EU, Luxembourg and UK frameworks, the PSHE Association Programme of Study (2026) and the RSHE guidance (2025).
- **DEIJ gap lessons (all "teachers must discuss" notes in lesson teacher notes and planning rows):** Y3 1.1.2 step 2b "Kind about who we are"; Y4 1.15 activity 5 "Who gets shown?" with four Gemini-made scientist pictures (media 97703, labelled AI-generated; AI disclosure page 684 updated); Y6 1.1.3 "Who gets shown?" (teacher-led searches only); Y5 1.2.10 respectful alt text; Y5 3.2.1 whose voices; Y6 1.1.1 PSHE personal-safety link. Search-engine screenshots were not published (real people, copyrighted images); findings summarised for teachers instead. Generator `yb/deij_blocks.py`.
- **Córdoba copyright case** (CJEU C-161/17, 2018; BGH I ZR 267/15, 2019) added as a must-discuss guide in Y5 1.2.10 and Y5 2.2.4.
- **Plugins:** AI plugins, Akismet, Hello Dolly, analytics, iubenda, Migrate Guru, User Submitted Posts and Starter Templates deleted; menu auto-add off.

**Still open (added):** LB check of the new Music maker kid mode, TTS, staff, PSHE and DEIJ blocks; the Y2 music PowerPoint slides still show Chrome Music Lab (not on the site); try the Music maker on a real iPad. Y5 source files do not yet splice in the new guides (g_alt, g_cordoba, g_film in `yb/deij.json`): add them before the next Y5 rebuild or they will be lost.

## 29 Dec 2026 (afternoon): English-only audit and fixes
- Audit of all 314 published posts/pages: no links or edits exist only in English.
- Fixed: engine now translates task link labels (`esc(t(x.link)…)`, source `y2/build/engine.js`, backup `.pre-i18nlink.js`; patched live on all 221 lesson posts and 5 hubs); 151 link labels and 66 video titles now have FR/DE/LB (`yb/i18n_titles.json`; the Y3–Y6 source files still hold English-only titles and labels: apply this file at the next rebuild); the iPad note in the tools boxes is in 4 languages.
- Still English-only: ~44 original Autumn lessons (Y3–Y6), STEM Racing 1.1–1.4, Tinkercad fidget; WordPress titles and the menu (one title per page).
- Sources for the site live only in this workspace (`yb/`, `y2/build/`, `mapv5/`, `music/`, `games/`, `qr/`): not in a repository yet.
- Welcome (120) and Our apps (675) are now in 4 languages (`yb/welcome_apps.py`). Our apps no longer loads Google Play / Microsoft Store badges or app icons from Google, Microsoft or dyson-fereday.ovh (plain text buttons instead).
- Weekly scheduled task "CS curriculum overview check" (Mondays 07:34 Paris) rewritten: whole-site upkeep check (inventory, languages, links/videos/QR, children's data and external domains, standards, staff pages, teacher-note rules), report titled "CS website check – <date>". It proposes exact fixes and applies them only after James replies with the numbers, and only when a browser signed in to wp-admin is available in the run (that needs the task set to "Require this computer" in the desktop app); otherwise it reports only.

## 29 Dec 2026: sources on GitHub

- All site sources are now in the public GitHub repository https://github.com/ndovu09/dyson-mills-cs (code MIT, lesson content CC BY-SA 4.0; Codeberg dropped to keep it simple). James agreed that all planning, his school email and Louise Firth's credit can be public.
- School originals (y2/src), backups, build output, voice models and Gemini crops are excluded. `CLAUDE.md` in the repository holds the working rules for Claude sessions; `docs/RULES.md` holds the standing rules.
- Workflow: every change to the live site is made in the source, deployed, re-checked, then committed and pushed with the post IDs in the message. The weekly "CS curriculum overview check" now clones the repository, compares the live site with it, and (only for fixes James approves, with a signed-in browser) commits and pushes the source changes too.
- Reuse by other schools (29 Dec 2026, James's request): lesson content is now CC BY 4.0 (reuse with acknowledgement). `tools/build-all.sh` with `SITE_URL=` builds WordPress import files (WXR, drafts) for Years 2–6 for any site; such builds add a 4-language source credit to every page. Guide: `docs/REUSE.md`. Builders read `DMCS_ROOT`/`SITE_URL` (defaults unchanged; our builds are byte-identical). Fixed `y2/build/timing.js` (the TypingClub replacement had broken a regex, so no year could build).
- Live edits folded into the sources and a live snapshot added (29 Dec 2026): `live/` holds the lesson data of all 226 live lesson pages; `tools/compare_live.py` writes `docs/DRIFT.md`. 145 pages now build identically to the live site (was 79). The rest: source improvements not yet published (suggested key questions, "Typing app" link label, Scratch feedback page in Y3 1.2.6, Music maker in Y5 3.2.6 resources) and Autumn navigation/renumbering (Y4–Y6 Autumn 2 renumbered on the site; Autumn units link to the older hand-made pages). Rule: never redeploy a whole lesson page from a build while DRIFT.md lists it.
- GitHub references added to the site (29 Dec 2026, James's request): Welcome (120) has a 4-language paragraph inviting teachers to reuse the lessons from GitHub (CC BY 4.0) with links to the repository and the reuse guide; Resources (97630) has a new section "7. Source code and building your own site" (4 languages); External sites and privacy (97631) lists GitHub under teacher sites with GitHub's privacy statement. Generators: `yb/welcome_apps.py`, `yb/staffpages.py`.

## 2 Jan 2027: in house first

- James's rule, now number 9 in `docs/RULES.md`.
- New must-use plugin on the live site, "In house first" (`wp-content/mu-plugins/ndovu-in-house.php` and the folder `ndovu-in-house/`). **Its source is in the private repository ndovu09/ndovu-sites, folder `cs/wp-content/mu-plugins/`**, and it is uploaded from there, not through WordPress. No page or post was changed.
- What it does: Playfair Display and Raleway come from our own server instead of Google Fonts; YouTube videos, Scratch projects and the two Google films on online safety load only after a press; Gravatar pictures and WordPress's emoji pictures are off.
- To switch it off, rename `ndovu-in-house.php` on the server so that it no longer ends in `.php`.
- Checked live: 14 pages opened without contacting another company, and the play buttons worked on the five lessons with embeds that were tried, on both domains. Not every page was opened.
