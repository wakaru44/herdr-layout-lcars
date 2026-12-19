# Changelog

## Unreleased

- **Stasis**: `STASIS` / `WAKE` on pane headers and the ship view terminal strip; a sleeper is dimmed, stops blinking, leaves the
  alert counts (crew, tabs, spaces, status trace, go-to) and its terminal is covered by a stasis field until clicked or messaged.
- **Side toolbar**: a fixed 48 px column at the right edge (`rail` in the layout, `lcars-bar` with `props.part = "rail"`) replaces the
  view, panel and TERM pills in the top bar. New icons `ship`, `board`, `terminals`, `term`. The THIS SPACE / ALL SPACES pills show on the board only.
- **Terminal backgrounds**: new mod `lcars-backgrounds` (picker, per-picture opacity, generated `lcars-live` layout; no pictures shipped),
  key section `layout:lcars-live` in `keys.json`, a test in `mods/lcars-backgrounds/build.test.mjs`.
- Tab strip fits tabs by their estimated width and `+` follows the last tab; the selected tab has white text; the wheel over the bar stops
  at the first and last tab; the ship terminal header shows the focused agent's tab name and space.
- Install: copy `mods/lcars-*` as before (it now includes `lcars-backgrounds`); update the layout and merge `keys.json`.

## 0.1.0

- First public cut of the `lcars-bridge` layout for Herdr: ship, board and terminals views, crew list with filter and sort,
  status trace, red alert / hail, target reticle, go-to-terminal finder (`cmd-o`), quick terminal, light and dark themes.
- The ship view ships with the plain space-dock picture; custom art is optional (`mods/lcars-ship/art/README.md`).
