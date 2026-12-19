# Add ship view terminal resize

## Why
The terminal in ship view is a little under half of the area. That is too small to work in, and leaving the
view to get a bigger one loses sight of the ship.

## What Changes
- Clicking the terminal makes it bigger, keeping a stripe of the ship view visible at the top.
- Going back is as obvious as getting there.
- Other easy resize controls are allowed.

## Impact
- Layout file: the ship view has a wide arrangement (terminal beside the ship) and a tall one (terminal
  below). Both need an enlarged state.
- lcars-termhead (the strip above the terminal) is the likely home for the control.

## Open Questions
1. **Detection mechanism.** How does a mod learn that the terminal was clicked? A mod does not receive clicks
   on terminal content. Watching which terminal has focus may not be enough, because the ship view's terminal
   already follows the focused agent, so a click may change nothing.
2. In the wide arrangement the terminal is beside the ship. Does enlarging turn it into a full width terminal
   under a top stripe (proposed), or only widen it?
3. How tall is the stripe, and what does it show at that height?
4. Return by clicking the stripe, by a button on the strip, or both (proposed: both)?
5. Is the enlarged state remembered after leaving ship view?
6. Does the board view terminal get the same behaviour? Not in this change.
