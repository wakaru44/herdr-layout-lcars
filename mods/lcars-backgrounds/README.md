# lcars-backgrounds

A picture behind the terminals, with its own opacity per picture. The toolbar's bottom button (or "Terminal background" in
the command palette) opens the picker.

**No pictures are shipped.** With no pictures the picker only offers "No picture" and says where to put them. Add your own:

1. Put image files in `~/.config/herdr-app/backgrounds/` (and small previews, for example `backgrounds/thumbs/`).
2. List them in `~/.config/herdr-app/backgrounds/manifest.json`:
   `[{ "id": "sea", "label": "Sea", "file": "sea.jpg", "thumb": "backgrounds/thumbs/sea.png" }]`
   (`file` is relative to `backgrounds/`, `thumb` relative to the app home).
3. Copy, do not symlink: Herdr does not draw images behind symlinks. Herdr caches a picture by path, so give a replaced
   picture a new file name.

How it works: `layouts/lcars-bridge.json` is never written. The first pick generates `layouts/lcars-live.json` from it
(`build.js`: a picture on every terminal plus `terminal_opacity`) and switches there once; later picks rewrite that file
in place and Herdr reloads it, so windows stay open. Do not edit `lcars-live.json`: edit `lcars-bridge.json` and the toolbar
button regenerates it within 5 s. Choices live in `backgrounds/prefs.json` beside the manifest. A key binding added to
`layout:lcars-bridge` in `keys.json` goes in `layout:lcars-live` too.

Test (Docker): `docker run --rm -v "$PWD":/src:ro node:24-alpine node --test /src/mods/lcars-backgrounds/build.test.mjs`
