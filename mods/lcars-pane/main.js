// lcars-pane: [← board] dot title status-word pane-id ........ split split zoom close
// Props from the app: { pane, terminal }. Reads panes(); every command carries the explicit pane.
import { View, div, svg, PathBuilder } from "gpui-kit";
import { h_flex, v_flex, Popover } from "gpui-base";
import { panes, props, run, theme, setShared, settings, shared, agents, terminals } from "herdr";


const MONO = "JetBrains Mono";

// dark = classic LCARS on black; light = the same slabs on Solarized-light paper.
// LCARS = status fills (the dot, the rule), STATUS_T = the same hues darkened for status text on paper.
const DARK = { ground: "#000000", ink: "#000000", orange: "#ff9900", tan: "#ffcc99", gray: "#666688", violet: "#9999ff",
  lcars: { working: "#99ccff", blocked: "#ff5544", done: "#ffcc66", idle: "#9999ff" },
  text: { working: "#99ccff", blocked: "#ff5544", done: "#ffcc66", idle: "#9999ff" }, tt: "#ffcc99", tg: "#666688" };
const LIGHTP = { ground: "#fdf6e3", ink: "#000000", orange: "#ff9900", tan: "#e6b98a", gray: "#8c8ca8", violet: "#9494f5",
  lcars: { working: "#7db9ee", blocked: "#f2594a", done: "#f0be3c", idle: "#9494f5" },
  text: { working: "#1d62a3", blocked: "#b8231a", done: "#7d5c00", idle: "#4f4fc8" }, tt: "#586e75", tg: "#5f7479" };
let LCARS, STATUS_T, BLACK, INK, ORANGE, GRAY, VIOLET, TT, TG;
function pal() {
  const P = settings()?.dark === false ? LIGHTP : DARK;
  ({ ground: BLACK, ink: INK, orange: ORANGE, gray: GRAY, violet: VIOLET, tt: TT, tg: TG } = P);
  LCARS = P.lcars; STATUS_T = P.text;
}
pal();
const statusInk = (_t, s) => LCARS[s] ?? GRAY;
const statusText = (s) => STATUS_T[s] ?? TG;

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

// short id only: a long hex pane id is noise, so hide it
const shortId = (id) => (id && id.length <= 8 ? id : "");

function toBoard() {
  setShared("lcars.view", "board");
  run("layout.select", { stack: "view", child: "board" });
}

export default class LcarsPane extends View {
  me() {
    return panes().find((p) => p.pane === props()?.pane);
  }

  glyph(t, id, icon, command, args) {
    return div()
      .id(id)
      .px(8)
      .h(20)
      .flex()
      .items_center()
      .rounded(10)
      .flex_none()
      .bg(GRAY)
      .text_color(INK)
      .hover((s) => s.bg(VIOLET))
      .cursor_pointer()
      .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
      .on_click((_e, cx) => {
        cx.stop_propagation();
        run(command, args);
      })
      .child(svg(`mods/lcars-pane/${icon}.svg`).size(14).text_color(INK));
  }

  render() {
    pal();
    const t = theme();
    const p = this.me();
    if (!p) return div();
    const pane = p.pane;
    const term = p.terminal, agent = agents().find((a) => a.address === term);
    const sleeping = Boolean(agent) && asleep(agent);
    const st = sleeping ? "stasis" : p.status;
    const isTerm = Boolean(props()?.terminal ?? p.terminal ?? true);
    const name = ((p.program?.agent || p.program?.shell) && p.program.name) || p.title || p.program?.name || "shell";
    const col = statusInk(t, st), colText = statusText(st);
    // a 2px rule under the header: orange while this pane has the keyboard, else the status colour (grey if none)
    return h_flex()
      .id(`kh-head-${pane}`)
      .size_full()
      .relative()
      .on_size_change((size, cx) => { if (size.width !== this.width) { this.width = size.width; cx.notify(); } })
      .when(sleeping, (el) => el.child(cover(pane, term, this.width ?? 0, name, p.status, () => toggleStasis(term, true))))
      .px(8)
      .gap(8)
      .items_center()
      .bg(BLACK)
      .border_b(2)
      .border_color(p.focused ? ORANGE : st ? col : GRAY)
      .text_size(12)
      .font_weight(700)
      .on_click(() => run("pane.focus", { pane }))
      .child(
        h_flex()
          .id(`kh-back-${pane}`)
          .h(20)
          .px(8)
          .gap(4)
          .flex_none()
          .items_center()
          .rounded(10)
          .bg(GRAY)
          .text_size(11)
          .text_color(INK)
          .cursor_pointer()
          .hover((s) => s.bg(VIOLET))
          .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
          .on_click((_e, cx) => {
            cx.stop_propagation();
            toBoard();
          })
          .child(svg("mods/lcars-pane/arrow-left.svg").size(12).flex_none().text_color(INK))
          .child("BOARD"),
      )
      .when(Boolean(st), (el) => el.child(div().w(10).h(10).flex_none().rounded_full().bg(col)
        .when(st === "blocked", (e) => e.loop("opacity", { from: 0.4, to: 1, period: 700 }))))
      .child(div().flex_shrink_1().min_w(0).truncate().max_w(260).text_color(TT).child(String(name).toUpperCase()))
      .when(Boolean(st), (el) => el.child(div().flex_none().text_size(11).text_color(colText).child(st.toUpperCase())))
      .child(div().flex_none().font_family(MONO).text_size(11).text_color(t.dim).child(shortId(p.terminal) || shortId(pane)))
      .child(div().flex_1())
      .when(Boolean(agent), (el) => el.child(div().id(`kh-stasis-${pane}`).h(20).px(8).flex_none().flex().items_center().rounded(10)
        .bg(sleeping ? ORANGE : GRAY).text_size(11).text_color(INK).cursor_pointer().hover((s) => s.bg(VIOLET))
        .on_mouse_down("left", (_e, cx) => cx.stop_propagation())
        .on_click((_e, cx) => { cx.stop_propagation(); toggleStasis(term, sleeping); })
        .child(sleeping ? "WAKE" : "STASIS")))
      .child(this.glyph(t, `kh-r-${pane}`, "split-right", "pane.split", { direction: "right", pane }))
      .child(this.glyph(t, `kh-d-${pane}`, "split-down", "pane.split", { direction: "down", pane }))
      .child(this.glyph(t, `kh-z-${pane}`, p.zoomed ? "unzoom" : "zoom", "pane.zoom", { pane }))
      .child(this.glyph(t, `kh-x-${pane}`, "close", "pane.close", { pane }));
  }
}
