# Synode homepage B v3

Vehicle-based homepage variant B (sandbox). Bundle: synode-home.js (engine, products, data, app).
Images: *.webp.txt = base64 WebP renders of the GLB models (industries cards, hero poster).
Vehicle model: veh-hi-N.txt / veh-lo-N.txt = base64 of gzip SYNV packed mesh, built by tools/build_vehicle.py from the GLB.
Source of the native Webflow blocks: src/sections + src/head.css. Rebuild: python3 tools/build.py
