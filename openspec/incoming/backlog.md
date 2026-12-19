# Backlog (incoming ideas, not yet specced)

## Mute a blocked panel (session limits)

Status: parked (judged too risky for now). Decisions below are settled; only the build is deferred.
Superseded by stasis: see `openspec/changes/add-stasis/`.

**Problem.** A panel blocked on a session limit (or any long block) keeps blinking and counts as a red alert.
The user wants to ignore it until the block clears.

**Decisions**
- Mute is **manual only**: by the user, or by a foreman/agent. No auto-detection from pane text.
- Needs a **key or button**, not only a context menu. The button is **visible on blocked panels**.
- When the muted panel gets activity again (status leaves `blocked`), it **unmutes by itself** and takes
  the new status. No text reading. If it blocks again later it alerts normally.
- A muted panel **still sorts into the blocked group** in the crew list. It does not move down.
- Mute is a theme-level state. Herdr still reports `blocked`; herdr's own blink and sound are not ours to change.

**Design sketch**
- Per-pane muted flag in one shared source of truth (a small file in the herdr config dir, or a mod event if the
  API has one), so lcars-pane, -frame, -board, -bar, -wave and -goto agree and it survives restarts.
- Muted look: steady, desaturated pip plus a small "paused" tag. No `loop("opacity")` pulse.
- Muted panels are left out of the red-alert count (frame pulse, wave lamp, board column emphasis).
- Blink sites to gate: lcars-pane:117, lcars-frame:323/335, lcars-board:203, lcars-bar:255.

## Terminal backgrounds: add and remove pictures

Add or remove backgrounds from the picker, and add a custom image with a "+" card (a mod has a file picker and
drag-and-drop; there is no direct clipboard image API).
