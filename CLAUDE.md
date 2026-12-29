# Working on the Dyson-Mills CS website (for Claude sessions)

This repository is the record of everything on https://ndovu.org.uk/cs/. Read `docs/RULES.md` first: its rules always apply, above all **children's data is never shared with outside services** (no pupil names, work, images or recordings in this repository or anywhere online; initials only).

## Setting up in a new session

The build scripts use absolute paths under `/home/claude/` (for example `/home/claude/yb/y3/…`). After cloning to `/home/claude/dyson-mills-cs`, link the folders so the scripts find them:

```
cd /home/claude && for d in yb y2 y3 y4 y5 y6 mapv5 music tts games qr docs map-src.js noteams.json; do [ -e "$d" ] || ln -s dyson-mills-cs/$d $d; done
```

Alternatively set `DMCS_ROOT=/home/claude/dyson-mills-cs/` (all scripts read it). `tools/build-all.sh` builds every year; set `SITE_URL` only when building for another site.

## Every change to the live site goes into this repository

1. Change the source file here (unit file, planning JSON, generator script), not just the live page.
2. Build, then deploy through the WordPress REST API from a browser that James has signed in to `/cs/wp-admin/`. Only change live pages, plugins or settings when James has asked for it or approved it, and never enter passwords.
3. Re-read the live page to confirm the change.
4. Update `live/` for the pages you changed (or refresh it), rerun `tools/compare_live.py`, then commit with a message that names the pages changed (post IDs) and why, then `git push origin main`.
5. Maintenance rule: when lessons, planning or the curriculum map change, also check and update Resources (97630), External sites and privacy (97631) and PSHE & DEIJ (97634), and add a dated line to `docs/PROJECT-NOTES.md`.

## Live snapshot and drift

- `live/pages/<slug>.json` holds the lesson data (`var PAGE`) of every live lesson page, and `live/index.json` holds post IDs, titles and the date taken. It is the record of what is on the site.
- `python3 tools/compare_live.py out docs/DRIFT.md` (after `sh tools/build-all.sh out`) writes `docs/DRIFT.md`: pages that match, pages that differ (field by field, source vs live), pages renumbered on the site, and pages only in one place.
- **Never redeploy a whole lesson page from a build while it is listed as different in `docs/DRIFT.md`**: make targeted changes, or fix the source first so the page matches.
- To refresh the snapshot: in James's signed-in browser, read every post with `context=edit`, take the `var PAGE=` JSON out of the `atob(...)` script, and save it as one JSON file (James saves it to Downloads, then stage it with the device tools). Replace `live/` and rerun the comparison. Never put anything except published lesson data in `live/`.
- Edits made on the live site in December 2026 are now in the sources: `yb/i18n_titles.json` (video titles and link labels, applied by `y2/build/i18n_live.js`), `noteams.json` (typing-app and Teams wording), `teachAdd`/`actAdd` on lessons (extra teacher notes and activities), `yb/videos.js`.

## Never commit

- School originals (OneNote, PowerPoint, Word, PDF from school) or their metadata, which contain names
- Anything identifying pupils, photos of pupils, or pupil work
- Passwords, tokens, nonces, cookies or keys
- Build output (`out/`), backups (`*.pre*`, `*.bak*`), large binaries (voice models, audio). These stay in WordPress uploads.

## Useful facts

- Year hubs: Y2 96321, Y3 93001, Y4 94001, Y5 95001, Y6 96001. Curriculum map: page 763 (source `mapv5/map-src-28.js`). Music maker 97578 (`music/`). Text to speech 97591 (`tts/`). Welcome 120 and Our apps 675 (`yb/welcome_apps.py`). AI usage 684.
- Lesson pages: `atob(\`BASE64\`)` of UTF-8 `var PAGE={…};var S={…}` + engine. Pupil text is `[en, fr, de, lb]`.
- Known English-only items (decision pending): the original Autumn lessons for Years 3–6, STEM Racing 1.1–1.4, the Tinkercad fidget page (147).
