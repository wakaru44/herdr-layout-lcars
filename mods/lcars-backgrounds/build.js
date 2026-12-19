// Pure: the layout to show = the source layout + a picture behind every terminal + the root's terminal_opacity.
// file null = no picture (the source as it is). Covered by extras/herdr/lcars-backgrounds.test.mjs.
export function build(source, file, opacity) {
  const t = JSON.parse(JSON.stringify(source)); // no structuredClone in the mod runtime
  t.title = "LCARS + background";
  if (!file) return t;
  const background = { image: `backgrounds/${file}`, fit: "cover" };
  const walk = (n) => {
    const c = n.content;
    if (c?.agent || c?.terminal) n.background = background;
    if (c?.tab) c.pane = { ...c.pane, background };
    (n.children ?? []).forEach(walk);
  };
  walk(t);
  t.terminal_opacity = Math.min(1, Math.max(0.1, opacity));
  return t;
}
