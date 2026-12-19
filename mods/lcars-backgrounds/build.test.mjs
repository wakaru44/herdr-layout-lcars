// The background layout rewrite, and the key bindings the generated layout needs. Run (Docker):
//   docker run --rm -v "$PWD":/src:ro node:24-alpine node --test /src/mods/lcars-backgrounds/build.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
// the package has no "type": "module", so load build.js by its text
const { build } = await import(`data:text/javascript,${encodeURIComponent(read("mods/lcars-backgrounds/build.js"))}`);
const source = JSON.parse(read("layouts/lcars-bridge.json"));

test("every terminal gets the picture, opacity is clamped, nothing else changes", () => {
  const before = JSON.stringify(source), out = build(source, "x.jpg", 3);
  assert.equal(JSON.stringify(source), before);
  assert.equal(out.terminal_opacity, 1);
  assert.equal(build(source, "x.jpg", 0).terminal_opacity, 0.1);
  const touched = [];
  const strip = (n) => {
    if (n.background?.image) { assert.equal(n.background.image, "backgrounds/x.jpg"); touched.push(n.id); n.background = "background"; }
    if (n.content?.pane?.background?.image) { touched.push(n.id); n.content.pane.background = "background"; }
    n.children?.forEach(strip);
  };
  strip(out);
  assert.deepEqual(touched.sort(), ["board-term", "ship-term", "terminals"]);
  delete out.terminal_opacity;
  delete out.title;
  assert.deepEqual(out, source);
});

test("no picture is the source layout", () => {
  const { title, ...rest } = build(source, null, 0.5);
  assert.deepEqual(rest, source);
});

test("the generated layout has the same keys as the tracked one", () => {
  const keys = JSON.parse(read("keys.json"));
  assert.deepEqual(keys["layout:lcars-live"], keys["layout:lcars-bridge"]);
});
