# Build your own computing site from this repository

You are welcome to use these lessons on your own WordPress site, **as long as you acknowledge the source** (CC BY 4.0 for content, MIT for code). See `CONTENT-LICENSE.md` for the credit to use. Pages you build for your own site get that credit automatically. Please keep it.

## What you get

For Years 2–6: lesson pages, end-of-unit assessments, a teacher planning page per unit and a hub page per year. Pupil pages work in English, French, German and Luxembourgish, and pupils switch language on the page. Everything arrives in WordPress as **drafts**, so you can check them before publishing.

Not in the build (yet): the curriculum map (`mapv5/`, built separately), our staff pages (Resources, External sites and privacy, PSHE & DEIJ; their generators in `yb/` use our own page numbers), and a few older hand-made Autumn pages from our site.

## You need

- A self-hosted WordPress site (6.x) and an **administrator** account. Lesson pages are Custom HTML blocks with scripts, which WordPress only allows for administrators (on multisite, the network super admin).
- The official **WordPress Importer** plugin (Tools › Import › WordPress). Installing it is your decision.
- Permalinks set to **Post name** (Settings › Permalinks), because pages link to each other as `SITE_URL/<slug>/`.
- On the computer where you build: Git, Node.js 18 or newer and Python 3. The build downloads nothing and sends nothing.

## Steps

1. Get the files:
   `git clone https://github.com/ndovu09/dyson-mills-cs.git && cd dyson-mills-cs`
2. Build for your address (where the posts will live, for example your site root or a sub-folder site):
   `SITE_URL=https://your-school.example/computing/ sh tools/build-all.sh`
   This makes `out/year2/year2-import.xml` … `out/year6/year6-import.xml`, plus one `.html` file per page.
3. In WordPress, go to **Tools › Import › WordPress**, upload one year's import file, and assign the posts to your own user. You don't need to download attachments.
4. Check the drafts (in the "Year N" categories, with planning under "Teacher planning"), then publish them. Add the year hub pages to your menu.
5. Optional: change the credit text at the top of `yb/y3/config.js` … `yb/y6/config.js` (`CREDIT`, `planCredit`) so that it describes your school, then rebuild. The plans were written for St George's International School Luxembourg.

## Updating later

Run `git pull` and build again. The WordPress importer skips posts that already exist, so to update a page, open it and replace its Custom HTML block with the matching file from `out/yearN/`. Or delete the year's drafts and import again.

## Children's data

The lesson pages run in the browser and send no pupil data anywhere. Please keep it that way: no pupil accounts on outside sites, and no pupil names, work, photos or recordings uploaded. A few lessons link to outside sites (for example Scratch, MakeCode, Tinkercad). Our list of them, with their privacy policies, is at https://ndovu.org.uk/cs/external-sites-and-privacy/. Your own school is responsible for its privacy notice.

Some links go to free tools on our site that also run entirely in the browser: the typing app (https://ndovu.org.uk/type/), the Music maker and Text to speech. You can host them yourself from `music/` and `tts/` (Text to speech also needs the voice files listed in `THIRD_PARTY.md`). Videos use youtube-nocookie and only load when clicked.

## Please note

- The French, German and Luxembourgish text was drafted with Claude (AI) and is being checked by teachers. The pages say so. Corrections are very welcome as GitHub issues.
- A few December 2026 edits made directly on our live site are still being added to these sources, so some pages can differ slightly from ours.
