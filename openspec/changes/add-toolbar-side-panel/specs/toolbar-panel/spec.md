## ADDED Requirements

### Requirement: Side toolbar
The layout SHALL provide a side toolbar with SHIP, BOARD, TERMINALS, FILES, CHANGES, PRS and TERM, each doing
what its top bar button did and showing when it is active.

#### Scenario: Switch view
- **WHEN** the user presses BOARD on the toolbar
- **THEN** the board view shows and BOARD is lit

### Requirement: Top bar is for tabs
The top bar SHALL NOT contain the view or tool buttons.

#### Scenario: Terminals view
- **WHEN** the terminals view is shown
- **THEN** the top bar shows the tabs and the new tab control, using the freed width

### Requirement: Background sub-panel
The background picker SHALL open as a sub-panel of the toolbar.

#### Scenario: Open and close the picker
- **WHEN** the user opens backgrounds from the toolbar
- **THEN** the picker appears beside it and can be closed again

### Requirement: Shortcuts unchanged
Existing keyboard shortcuts SHALL keep their keys and behaviour.

#### Scenario: Shortcut after the move
- **WHEN** the user presses the shortcut for ship, board, terminals, files, changes or the quick terminal
- **THEN** it does what it did before
