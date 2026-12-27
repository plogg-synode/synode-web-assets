# Synode homepage B v5

Homepage variant B (sandbox): UT-4 utility vehicle with the EN-450 engine as an x-ray layer. Bundle: synode-home.js (engine, products, data, app).
Images: *.webp.txt = base64 WebP renders (industries cards, hero poster).
Vehicle model: veh-hi-N.txt (4) / veh-lo-N.txt (3) = base64 of gzip SYNV packed mesh, built by tools/build_utv.py from the Utility OBJ (RAR, extracted with tools/unrar.py via libarchive) plus engine.glb. veh-hi-4.txt is a leftover from v4.
Source of the native Webflow blocks: src/sections + src/head.css. Rebuild: python3 tools/build.py
