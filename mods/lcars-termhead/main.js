// lcars-termhead: thin strip above a foldable block. Label at the left, a pill at the right: X hides the target
// node, "SHOW" brings it back. props { target, label, box, restore, collapsed }; label "TERMINAL" shows the focused agent's tab name and space instead.
import { View, div, PathBuilder } from "gpui-kit";
import { h_flex, v_flex, Popover } from "gpui-base";
import { layout, run, props, agents, focused, settings, shared, setShared, terminals } from "herdr";

// STASIS: agents the user put to sleep (shared "lcars.stasis": address -> when). A message that sets one working again wakes it.
const asleep = (a) => { const at = shared("lcars.stasis")?.[a?.address]; return at != null && !(a.status === "working" && a.since > at); };
// faint art behind the cover's text: a closed blast door with a docked entry plug and its umbilicals, all scaled from w x h.
function art(w, h) {
  const cx = w / 2, cy = h / 2, pw = Math.min(w * 0.84, 600), ph = Math.min(h * 0.72, 240, pw * 0.55), r = ph / 2;
  const x0 = cx - pw / 2, x1 = cx + pw / 2, y0 = cy - r, y1 = cy + r;
  const line = PathBuilder.stroke(1.5), warn = PathBuilder.fill();
  const run = (...pts) => pts.forEach(([x, y], i) => (i ? line.line_to(x, y) : line.move_to(x, y)));
  for (const g of [0, 7]) { // plug hull, double walled
    const a = r - g;
    line.move_to(x0 + r, y0 + g).line_to(x1 - r, y0 + g).arc_to(a, a, 0, false, true, x1 - r, y1 - g)
      .line_to(x0 + r, y1 - g).arc_to(a, a, 0, false, true, x0 + r, y0 + g);
  }
  for (const x of [x0 + r, x0 + r + 9, x1 - r - 9, x1 - r]) run([x, y0], [x, y1]); // collars
  for (const m of [(x) => x, (x) => w - x]) // umbilicals, plugged into both end caps
    for (const [from, to] of [[-0.9, -0.3], [0, 0], [0.9, 0.3]]) {
      const y = cy + to * r, end = x0 + r * (1 - Math.sqrt(1 - to * to));
      run([m(0), cy + from * r], [m(x0 * 0.4), cy + from * r], [m(x0 * 0.75), y], [m(end), y]);
      run([m(end - 6), y - 4], [m(end - 6), y + 4]);
    }
  const s = Math.min(w * 0.06, 36);
  for (const d of [0, 6]) { // interlocking door seam above and below the plug
    run([cx + s + d, 0], [cx + s + d, y0 * 0.35], [cx - s + d, y0 * 0.65], [cx - s + d, y0]);
    run([cx - s - d, h], [cx - s - d, h - y0 * 0.35], [cx + s - d, h - y0 * 0.65], [cx + s - d, y1]);
  }
  for (let x = 0; x < w * 0.22; x += 16) { // hazard stripes, opposite corners
    warn.add_polygon([[x, 10], [x + 8, 10], [x + 16, 0], [x + 8, 0]], true);
    warn.add_polygon([[w - x, h - 10], [w - x - 8, h - 10], [w - x - 16, h], [w - x - 8, h]], true);
  }
  return [[line, "#6688cc40"], [warn, "#ff990030"]].map(([p, c]) => window.paint_path(p.build(), c).absolute().inset_0());
}
// the cover: a Popover is the only thing a mod can paint above a terminal. Its height is the terminal's rows (cell ~2.14 x wide).
function cover(id, term, width, name, under, wake) {
  const t = terminals().find((x) => x.address === term), h = t?.cols && width ? Math.round(t.rows * (width / t.cols) * 2.17) : 240;
  // the wrapper pins the anchor to the header's bottom edge
  return div().absolute().left(0).bottom(0).w(1).h(1).child(Popover.new(`stasis-${id}`).open(true).overlay_closable(false)
    .trigger(div().w(1).h(1))
    .content(v_flex().id(`stasis-field-${id}`).w(Math.max(width - 4, 200)).h(h).items_center().justify_center().gap(10)
      .bg("#05060ff7").border(2).border_color("#6688cc").cursor_pointer().on_click(() => wake())
      .children(art(Math.max(width - 4, 200) - 4, h - 4))
      .child(div().text_size(34).font_weight(700).text_color("#99ccff").child("STASIS FIELD"))
      .child(div().text_size(14).font_weight(700).text_color("#ccddff").child(String(name).toUpperCase()))
      .child(div().text_size(12).text_color("#8888aa").child(under ? `UNDERNEATH: ${under.toUpperCase()}` : ""))
      .child(div().text_size(12).font_weight(700).text_color("#ff9900").child("CLICK TO WAKE"))));
}
function toggleStasis(term, sleeping) {
  const all = { ...(shared("lcars.stasis") ?? {}) };
  if (sleeping) delete all[term]; else all[term] = Date.now();
  setShared("lcars.stasis", all);
}

const DARK = { ground: "#000000", ink: "#000000", tan: "#ffcc99", orange: "#ff9900", gray: "#666688", violet: "#9999ff" };
const LIGHT = { ground: "#fdf6e3", ink: "#000000", tan: "#586e75", orange: "#ff9900", gray: "#8c8ca8", violet: "#9494f5" };
const find = (n, id) => n?.id === id ? n : (n?.children ?? []).reduce((f, c) => f ?? find(c, id), null);

export default class LcarsTermhead extends View {
  render() {
    const C = settings()?.dark === false ? LIGHT : DARK;
    const { target, label, box, restore, collapsed } = props() ?? {};
    const node = find(layout(), target), shown = Boolean(node) && !node.hidden;
    const f = focused(), a = agents().find((x) => x.address === (f?.agent ?? f?.terminal));
    // an unnamed tab is just its number: the session title says more then
    const tab = a && (/^\d*$/.test(a.tab_name) ? a.title || a.tab_name : a.tab_name);
    const who = a && (tab.toLowerCase().includes(a.space_name.toLowerCase()) ? tab : `${tab} · ${a.space_name}`);
    const name = label === "TERMINAL" ? who || label : label;
    // fixed 24px: the block can be given more height than that, and a size_full row then centres the pill below a folded
    // (24px) box, where the bottom frame covers it
    const term = label === "TERMINAL" && shown ? a?.address : null, sleeping = Boolean(term) && asleep(a);
    return h_flex().id("termhead").relative()
      .on_size_change((size, cx) => { if (size.width !== this.width) { this.width = size.width; cx.notify(); } })
      .when(sleeping, (el) => el.child(cover(target, term, this.width ?? 0, name, a.status, () => toggleStasis(term, true))))
      .w_full().h(24).flex_none().items_center().gap(8).px(6).bg(C.ground)
      .child(div().flex_1().min_w(0).truncate().text_size(12).font_weight(700).text_color(C.tan).child(String(name).toUpperCase()))
      .when(Boolean(term), (el) => el.child(div().id("termhead-stasis").h(20).px(10).flex_none().flex().items_center().rounded(10)
        .bg(sleeping ? C.orange : C.gray).text_color(C.ink).text_size(12).font_weight(700).cursor_pointer().hover((s) => s.bg(C.violet))
        .on_click(() => toggleStasis(term, sleeping)).child(sleeping ? "WAKE" : "STASIS")))
      .child(div().id("termhead-toggle").h(20).px(10).flex_none().flex().items_center().rounded(10).bg(C.orange).text_color(C.ink)
        .text_size(12).font_weight(700).cursor_pointer().hover((s) => s.bg(C.violet))
        .on_click(() => {
          // the box gives its space back when folded (collapsed px, default 24) and takes it again from props.restore
          run(shown ? "layout.hide" : "layout.show", { id: target });
          if (box) run("layout.resize", { id: box, ...(shown ? { px: collapsed ?? 24 } : restore) });
        })
        .child(shown ? "✕" : "▴ SHOW"));
  }
}
