# Add terminal backgrounds

## Why
Users want a picture behind their terminals, and the right opacity differs per picture to stay readable. A
proof of concept works, but only on throwaway layouts.

## What Changes
- A picker that shows the available pictures and an opacity slider.
- Each picture remembers its own opacity.
- It acts on the real LCARS layout, not on throwaway copies.
- The user's own pictures stay on their machine.

## What the proof of concept showed
- Opacity (`terminal_opacity` on the layout root) can change live through `layout.set`.
- A picture only loads when a layout loads. The proof of concept alternates between two layout files.
- `run("layout.set")` rejects a tree nested more than 16 levels; it had to go through the command line.
- Pictures and per-picture settings live in a `backgrounds` folder under the Herdr app home.

## Impact
- A new background picker mod and background entries on the terminal blocks of the layout.
- The picker's place in the UI is settled by `add-toolbar-side-panel`. Until then it can open from the
  command palette.

## Open Questions
1. **Persistence mechanism (a spike is investigating).** How is the chosen picture applied and kept across
   restarts and layout updates, without damaging a layout file that may be a symlink or under version control?
2. Is there a "no picture" choice, and is it the default on a fresh install?
3. Does the repository ship any pictures? Only ones with a licence that allows it, if so.
4. Do all terminals share one picture (as in the proof of concept)? Does the quick terminal get it too?
5. What opacity range and default? The proof of concept used 0.10 to 1.00, default 0.50.

## Future (not part of this change, no tasks)
- Add and remove backgrounds from the picker.
- A "+" card to add a custom image.
