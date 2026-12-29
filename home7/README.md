# Synode homepage B v7 / C v4 (Dec 29 2026)

B = "Make every team a product expert." · C = "Turn your CAD into product knowledge." Native Webflow sections (one class per element, `h7-*`), no 3D runtime.

- `src/sections.py` copy + markup, `src/styles.css` Webflow-safe CSS, `src/home7.js` bundle (menu offset, images, icons, hero callouts, demo video, HubSpot forms, tracking), `src/head-home.tpl.html` homepage head code (A/B/C split + nav-safe hero CSS + measurement), `src/qa-func.js` in-browser checks.
- `tools/build7.py` → `deploy/v7/*.json` (per-section WHTML html + css for new classes) and `_test/` previews; `tools/prep_img.py` → `img/*.webp(.txt)`.
- `img/*.webp.txt` base64 images, `video/tour.{0,1,2}.txt` base64 parts of the 1:45 product tour (H.264, CRF 27).
- The site menu is `position:fixed` (~134 px): heroes clear it with `--syn-nav-h` measured on load/resize.
