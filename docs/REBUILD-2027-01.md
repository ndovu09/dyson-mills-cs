# Rebuilding the English-only pages (January 2027)

James's request (2 Jan 2027): rebuild every English-only lesson in the lesson format (4 languages), plus the other English-only pages. Decisions:
- Follow **what the live lessons teach** (not the December plan-based drafts, which stay unused).
- Publish **all at once**, replacing each page **at its current address and post ID** (links, menu, QR codes keep working).
- Also: translate the tables on the staff pages (97630, 97631, 97634); STEM Racing 1.3 and 1.4 get lesson text around the tools already embedded (wind tunnel, F1 launch simulator), which stay as they are.
- Source of the old text: `legacy/` (published HTML of the 53 pages, 2 Jan 2027) and `tools/legacy_outline.py`.

## Mapping (post ID → lesson)

| Unit | Live posts | Rebuilt in |
|---|---|---|
| Y3 Autumn 1 Online safety and coding | 394 1.1.1, 398 1.1.2, 405 1.1.3, 411 1.1.4, 416 1.1.5, 423 1.1.6, 420 1.1.7, 427 1.1.8 (+ new unit page, assessment, planning) | `yb/y3/l1_safety.js` |
| Y3 Autumn 2 Maze game in Scratch | 643 1.2.1, 712 1.2.2, 718 1.2.3, 722 1.2.4 (1.2.5, 1.2.6, unit 96336, assessment 96339 already rebuilt) | `yb/y3/u2_scratch.js` |
| Y4 Autumn 1 AI and data sets | 268 unit, 274 1.1.1, 281 1.1.2, 288 1.1.3, 293 1.1.4, 297 1.1.5 (+ assessment, planning) | `yb/y4/l1_ai.js` |
| Y4 Autumn 2 | 623 1.2.1, 635 1.2.2, 728 1.2.3 (1.2.4–1.2.11 live as renumbered) | `yb/y4/u1_esafety.js` |
| Y5 Autumn 1 Internet safety and encryption | 368 1.1.1, 378 1.1.2, 455 1.1.3, 458 1.1.4, 461 1.1.5, 468 1.1.6, 480 1.1.7, 585 assessment | `yb/y5/l1_safety.js` |
| Y5 Autumn 2 | 649 1.2.1, 657 1.2.2 (1.2.3–1.2.13 live) | `yb/y5/u2_internet.js` |
| Y6 Autumn 1 | 319 1.1.1, 326 1.1.2, 332 1.1.3, 342 1.1.4, 346 1.1.5, 351 1.1.6, 355 1.1.7, 360 1.1.8, 550 assessment | `yb/y6/l1_safety.js` |
| Y6 Autumn 2 | 690 1.2.1, 696 1.2.2, 702 1.2.3, 707 1.2.4 (1.2.5–1.2.13 live) | `yb/y6/u2_microbit.js` |
| Extras | 147 Tinkercad fidget; STEM Racing 451 1.1, 573 1.2, 612 1.3, 754 1.4 | `yb/extras/` |
| Other | 684 AI usage; staff tables 97630, 97631, 97634 | `yb/ai_usage.py`, `yb/staffpages.py`, `yb/pshe_page.py` |

## Status

(updated as work goes)

- 2 Jan: Y3 Autumn 1 (`yb/y3/l1_safety.js`) and Y3 Autumn 2 1.2.1–1.2.4 (`u2_scratch.js`) written; Y4 Autumn 1 (`yb/y4/l1_ai.js`) and Y4 Autumn 2 1.2.1–1.2.3 (`yb/y4/l2_live.js`, swapped in for the stubs by `yb/a2/make.js`) written. Year configs now build the live Autumn 2 structure (`unit_a2.js`).
- Engine: quiz options are now shown in a fixed mixed-up order per question (the right answer was always first); the grid robot can show another emoji (`bot:`). Only pages rebuilt from now on get this.
- Teacher notes come from the live pages (`yb/yN/mtp_live_*.json`, made by `tools/legacy_notes.py`), including the December "teachers must discuss" notes.
- Scratch feedback tool (ndovu.org.uk/scratch) added as an optional step to the Y4 Chickbot and app-prototype lessons (and Y6 Scratch poetry, to do).
- Next: Y5 Autumn 1 + 1.2.1–1.2.2, Y6 Autumn 1 + 1.2.1–1.2.4, extras, AI usage, staff tables; then deploy (James signs in) and update the map numbers for Y4 Autumn 1 (1.11–1.15 → 1.1.1–1.1.5).

## STEM Racing 1.2 trigger switch (James, 2 Jan 2027, 12:01–12:04)

- Check the design in detail, with references to people who have built similar one-button USB keyboards.
- 3D-printable case: a prototype STL that pupils can download and adjust (plus the editable model), wires and USB parts, and a downloadable shopping list so people can order and build it.
- Shopping list: EU suppliers (Gotronic, Kubii, SmallCab) **and AliExpress as a cheap option, but never link AliExpress: give only the product names to search for.**
- Found: the live code's `buttonPin = 0` is GPIO0 (= D6) on the XIAO RP2040; D0 is GPIO26. Use `D0` (works on XIAO RP2040 and SAMD21).
