// lcars-backgrounds: a picture behind the terminals, with its own opacity per picture.
// Two parts: props {part: "button"} is the toolbar button (a layout block, always alive); without it, the picker
// (a popup from that button, or from the command palette).
//
// The tracked layout (layouts/lcars-bridge.json) is never written. Picking generates layouts/lcars-live.json (a real,
// untracked file) from it with build.js and switches there once; after that the file is rewritten in place, which Herdr
// reloads live, so windows and mods stay. A picture only changes if its PATH changes (same-path overwrites are cached).
// Pictures and choices stay local: ~/.config/herdr-app/backgrounds/{manifest,prefs}.json. No pictures are shipped: with no
// manifest the picker only offers "No picture" (see README.md for the manifest format).
import { View, div, image, svg } from "gpui-kit";
import { v_flex, h_flex, SliderState, Slider, SliderTrack, SliderIndicator, SliderThumb } from "gpui-base";
import { appHome, readTextFile, writeTextFile, run, openOverlay, closeOverlay, props, theme, shared, settings, checking } from "herdr";
import { build } from "./build.js";

const SOURCE = "lcars-bridge", LIVE = "lcars-live", DEFAULT = 0.5, W = 380, H = 560;
const text = (path) => readTextFile(`${appHome()}/${path}`).catch(() => null);
const json = async (path, fallback) => { try { return JSON.parse(await text(path)) ?? fallback; } catch { return fallback; } };
const put = async (path, next) => {
  const old = await text(path);
  if (next !== old) await writeTextFile(`${appHome()}/${path}`, next, old);
};
const loadPrefs = async () => ({ current: null, opacity: {}, ...(await json("backgrounds/prefs.json", {})) });

// Write the generated layout. create: make it if it is not there yet (only a pick does that).
async function generate(prefs, items, create) {
  const live = `layouts/${LIVE}.json`, exists = (await text(live)) !== null;
  if (!exists && !create) return;
  const source = JSON.parse(await readTextFile(`${appHome()}/layouts/${SOURCE}.json`));
  const file = items.find((i) => i.id === prefs.current)?.file ?? null;
  if (!exists) {
    // first time: carry over the sizes and theme the user picked on the source layout (saved per layout name)
    const clicks = await text(`layouts/.state/${SOURCE}.json`);
    if (clicks !== null && (await text(`layouts/.state/${LIVE}.json`)) === null) await put(`layouts/.state/${LIVE}.json`, clicks);
  }
  await put(live, `${JSON.stringify(build(source, file, prefs.opacity[prefs.current] ?? DEFAULT), null, 2)}\n`);
}

// the toolbar button's colours (as lcars-bar's rail)
const colours = () => (settings()?.dark !== false ? { gray: "#666688", violet: "#9999ff", ink: "#000000" } : { gray: "#8c8ca8", violet: "#9494f5", ink: "#000000" });

export default class LcarsBackgrounds extends View {
  init(_props, cx) {
    this.button = props()?.part === "button";
    if (this.button) {
      if (checking()) return;
      // regenerate when the tracked layout changes (on start, and after an edit or a git pull)
      const sync = (cx) => cx.spawn(async () => {
        const source = await text(`layouts/${SOURCE}.json`);
        if (source === null || source === this.seen) return;
        await generate(await loadPrefs(), await json("backgrounds/manifest.json", []), false);
        this.seen = source;
      });
      sync(cx);
      cx.timer.every(5000, sync);
      return;
    }
    this.items = []; this.prefs = { current: null, opacity: {} }; this.note = "";
    this.slider = SliderState.new({ min: 0.1, max: 1, step: 0.05, value: DEFAULT });
    this.slider.on("change", (v, cx) => this.drag(Number(v), cx));
    cx.spawn(async (cx) => {
      this.items = await json("backgrounds/manifest.json", []);
      this.prefs = await loadPrefs();
      this.slider.set_value(this.opacity());
      cx.notify();
    });
  }

  opacity() { return this.prefs.opacity[this.prefs.current] ?? DEFAULT; }

  // writes are chained: two overlapping ones would read the same old contents and one would fail
  save(cx) {
    this.queue = (this.queue ?? Promise.resolve())
      .then(async () => {
        await put("backgrounds/prefs.json", JSON.stringify(this.prefs, null, 1));
        await generate(this.prefs, this.items, true);
        this.note = "";
      })
      .catch((e) => { this.note = `Could not apply: ${e}`; });
    return this.queue.then(() => cx.notify());
  }

  pick(id, cx) {
    this.prefs.current = id;
    this.slider.set_value(this.opacity());
    this.save(cx);
    // "no picture" from another layout has nothing to show: stay there
    if (id && shared("layout") !== LIVE) cx.spawn(async () => { await this.queue; if (!this.note) run("layout.switch", { name: LIVE }); });
    cx.notify();
  }

  // a rewrite per pixel of a drag is heavy: at most one every 150 ms, always with the latest value
  drag(v, cx) {
    if (!this.prefs.current) return;
    this.prefs.opacity[this.prefs.current] = Math.round(v * 100) / 100;
    cx.notify();
    if (this.pending) return;
    this.pending = true;
    cx.timer.after(150, (cx) => { this.pending = false; this.save(cx); });
  }

  tile(id, label, thumb) {
    const t = theme(), on = this.prefs.current === id, saved = this.prefs.opacity[id];
    const picture = div().relative().w(104).h(58).flex_none().rounded(5).overflow_hidden().bg(t.raised);
    return v_flex().id(`bg-${id ?? "none"}`).w(112).gap(3).p(4).rounded(8).border(2).border_color(on ? t.accent : "#00000000")
      .cursor_pointer().hover((s) => s.bg(t.hover)).on_click((_e, cx) => this.pick(id, cx))
      .child(thumb ? picture.child(image(thumb).absolute().left(0).top(0).w(104).h(58)) : picture)
      .child(div().text_size(11).truncate().text_color(on ? t.foreground : t.muted).child(label))
      .child(div().text_size(10).text_color(t.dim).child(id && saved ? `opacity ${saved.toFixed(2)}` : " "));
  }

  render() {
    if (this.button) {
      const c = colours();
      return div().id("rail-bg").size_full().flex().items_center().justify_center().rounded(12).cursor_pointer()
        .bg(c.gray).hover((s) => s.bg(c.violet)).tooltip("Terminal background")
        .on_mouse_down("left", (e) => { this.at = e.position; })
        // beside the button: left of it, bottoms level
        .on_click(() => openOverlay({ mod: "lcars-backgrounds", kind: "popup", frame: "none", width: W, height: H,
          at: this.at ? { x: this.at.x - W - 36, y: Math.max(8, this.at.y - H + 24) } : "pointer" }))
        .child(svg("mods/lcars-backgrounds/background.svg").size(18).text_color(c.ink));
    }
    const t = theme(), current = this.items.find((i) => i.id === this.prefs.current), overlay = props()?.overlay;
    return v_flex().id("bg-panel").size_full().bg(t.background).text_color(t.foreground).border(1).border_color(t.border).rounded(14).p(14).gap(10)
      .child(h_flex().items_center().gap(8)
        .child(div().flex_1().text_size(14).font_weight(700).child("TERMINAL BACKGROUND"))
        .when(Boolean(overlay), (el) => el.child(div().id("bg-close").size(26).flex().items_center().justify_center().rounded(13)
          .bg(t.raised).cursor_pointer().tooltip("Close (Esc)").on_click(() => closeOverlay(overlay)).child("✕"))))
      .child(v_flex().id("bg-slider").gap(4).p(10).rounded(10).border(1).border_color(t.border)
        .child(h_flex().items_center()
          .child(div().flex_1().text_size(12).font_weight(700).child(current ? `OPACITY  ${this.opacity().toFixed(2)}` : "OPACITY"))
          .child(div().text_size(11).text_color(t.dim).child(current ? current.label : "pick a picture")))
        .child(Slider.new(this.slider).child(SliderTrack.new(this.slider).flex().items_center().h(24).w_full()
          .child(SliderIndicator.new(this.slider).relative().w_full().h(6).rounded(3).bg(t.raised)
            .range_style((f) => f.rounded(3).bg(t.accent))
            .child(SliderThumb.new(this.slider).size(16).rounded(8).bg(t.accent).ml(-8)))))
        .child(div().text_size(11).text_color(t.dim).child("Left = more picture. Right = easier to read.")))
      .child(v_flex().id("bg-grid").flex_1().min_h(0).overflow_y_scroll()
        .child(h_flex().flex_wrap().gap(4)
          .child(this.tile(null, "No picture"))
          .children(this.items.map((i) => this.tile(i.id, i.label, i.thumb)))))
      .when(!this.items.length, (el) => el.child(div().text_size(11).text_color(t.dim).child("No pictures in ~/.config/herdr-app/backgrounds.")))
      .when(Boolean(this.note), (el) => el.child(div().text_size(11).text_color(t.blocked).child(this.note)));
  }
}
