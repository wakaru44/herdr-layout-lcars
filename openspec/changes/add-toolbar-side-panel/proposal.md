# Add a toolbar side panel

## Why
The top bar holds the view buttons, the tabs and the tool buttons. Tabs get squeezed: they are capped and
hidden behind step pills.

## What Changes
- SHIP, BOARD, TERMINALS, FILES, CHANGES, PRS and TERM move from the top bar into a side toolbar.
- The top bar is only tabs.
- The background picker becomes a sub-panel of the toolbar (see `add-terminal-backgrounds`).
- Keyboard shortcuts stay as they are.

## Impact
- Layout file: a new toolbar block.
- lcars-bar: loses the buttons. It currently also owns the commands behind the shortcuts, so those must keep
  working. Its tab count and the quick terminal's position are computed from the bar width.

## Open Questions
1. Which side: next to the crew sidebar, or at the right edge by the FILES / CHANGES panel?
2. Icons, labels or both, and how wide?
3. Where do THIS SPACE / ALL SPACES and the card count go? They replace the tabs in ship and board view.
   Proposed: leave them in the top bar.
4. Do the window buttons (minimise, maximise, close, where shown) stay in the top bar? Proposed: yes.
5. Can the toolbar be hidden?
