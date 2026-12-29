# Dyson-Mills Computer Science: website sources

Sources for the primary computing course at **https://ndovu.org.uk/cs/** (WordPress), used at St George's International School Luxembourg, Years 2–6. Pupil pages are in English, French, German and Luxembourgish.

- Code: MIT (`LICENSE`). Lesson content: CC BY 4.0 (`CONTENT-LICENSE.md`): reuse it freely, as long as you acknowledge the source. Third-party items: `THIRD_PARTY.md`.
- **Rules for anyone changing the site: `docs/RULES.md`** (children's data is never shared with outside services).
- History of changes and decisions: `docs/PROJECT-NOTES.md`. Differences between the sources and the live site: `docs/DRIFT.md`.

## Build your own site

Other schools are welcome to build their own WordPress site from this repository. See **`docs/REUSE.md`**: in short, `SITE_URL=https://your-site/path/ sh tools/build-all.sh`, then import the files with WordPress's own importer.

## Where things are

| Folder | What it holds |
|---|---|
| `y2/build/` | Lesson engines (`engine.js`, `engine_ks2.js`), page builders (`build.js` for Year 2, `buildyear.js` for Years 3–6), planning export (`planexport.js`), timings (`timing.js`), Year 2 units (`u1_…`–`u7_…`) and planning data (`mtp.json`) |
| `y2/txt/` | Text extracted from the Year 2 planning documents (no pictures or file metadata) |
| `y2/tests/` | Page and game tests |
| `yb/y3` … `yb/y6` | Units for Years 3–6 (`config.js`, unit files, planning JSON, extensions such as `ext_*.js`) |
| `yb/*.py`, `yb/*.json` | Generators for the staff pages (`staffpages.py`), PSHE & DEIJ (`pshe_page.py`), DEIJ lesson blocks (`deij_blocks.py`), Welcome and Our apps (`welcome_apps.py`); translations of video titles and link labels (`i18n_titles.json`); hub data |
| `mapv5/` | Curriculum map (`map-src-28.js` is the live map on page 763) and its checks |
| `music/` | Music maker (`engine.js` + `ui.js` → `app.js`), page 97578 |
| `tts/` | Text to speech app, page 97591 (voice and engine zips stay in WordPress uploads) |
| `games/` | Shared-code team games (`core.js`, `g_*.js`, `make.py`) |
| `y3/txt` … `y6/txt`, `map-src.js` | Plan text extracted from the school's medium-term plans (Years 3–6) and the standards data (CSTA, ISTE, National Curriculum) used by the builders |
| `tools/` | `build-all.sh` (build every year for any site), `compare_live.py` + `pagedata.py` (compare a build with the live snapshot), `sync-from-workspace.sh` |
| `live/` | Snapshot of the lesson data on every live lesson page (`live/index.json` says when it was taken) |
| `qr/` | QR code generators (Python, verified with OpenCV) and the in-page QR panel |

## How the live site is built

- Lesson pages are a WordPress Custom HTML block with `atob(\`BASE64\`)`: the base64 is UTF-8 text `var PAGE={…};var S={…}` followed by the engine. Pupil text is in 4-item arrays `[en, fr, de, lb]`.
- Updates are made through the WordPress REST API from a browser signed in to `/cs/wp-admin/` (nonce from `/cs/wp-admin/admin-ajax.php?action=rest-nonce`). Nothing here holds passwords or tokens: **never commit any**.
- Scripts find their files through `DMCS_ROOT` (the repository folder; `tools/build-all.sh` sets it) and build links with `SITE_URL`. Without them they fall back to `/home/claude/` and https://ndovu.org.uk/cs/, where the site was first built.

## Repository

- GitHub `ndovu09/dyson-mills-cs` (public). Claude sessions commit and push here after each change to the site; James can also clone it to his laptop.
