# Add stasis

## Why
A panel the user has chosen to leave alone (for example one blocked on a session limit) keeps blinking and
counting as an alert. The user needs to set it aside without stopping the agent.

## What Changes
- A STASIS button on agent pane headers and on the ship view terminal strip.
- A cover over the terminal while the agent is in stasis.
- A quiet, dimmed "IN STASIS" state in the layout's lists, left out of alerts.
- Waking by the user, or automatically when the agent is set working again.

Supersedes the "mute a blocked panel" idea in `openspec/incoming/backlog.md`.

Status: built, not yet hand-tested. This change records the behaviour as built.

## Impact
- Mods: lcars-pane, lcars-termhead, lcars-frame, lcars-board, lcars-bar, lcars-goto, lcars-ship, lcars-wave.
- Shared value `lcars.stasis` (agent address to the time it was put to sleep).
- Stasis belongs to this layout only. Herdr still reports the real status, and its own sounds and
  notifications are unchanged.

## Known limits
- The keyboard still reaches a covered terminal that has focus.
- The cover may draw over dialogs.
- Shells without an agent have no STASIS button.
- The cover's height is estimated from the terminal's rows and width, so it may not fit exactly.

## Open Questions
1. Should stasis survive an app restart or a mod reload? "Temporary" is meant as "until woken"; restart
   behaviour is untested.
2. Should the keyboard be blocked while covered, if Herdr ever allows it?
3. Where should sleepers sort in the crew list? The backlog idea kept them in the blocked group; the build
   gives them their own "stasis" status, so a status sort no longer treats them as blocked.
