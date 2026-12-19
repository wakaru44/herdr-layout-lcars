## ADDED Requirements

### Requirement: Enlarge on click
In ship view, clicking the terminal SHALL make it bigger.

#### Scenario: Click the terminal
- **WHEN** the user clicks the ship view terminal at its normal size
- **THEN** it grows, and keeps the same agent and keyboard focus

### Requirement: Ship stripe stays visible
The enlarged terminal SHALL leave a stripe of the ship view visible at the top.

#### Scenario: Enlarged
- **WHEN** the terminal is enlarged, in either the wide or the tall arrangement
- **THEN** part of the ship view is still visible above it

### Requirement: Obvious return
While enlarged, the view SHALL show a visible way back to the normal size.

#### Scenario: Return
- **WHEN** the user uses the way back
- **THEN** the ship view and terminal return to their previous sizes

#### Scenario: Working in the enlarged terminal
- **WHEN** the user clicks inside the enlarged terminal
- **THEN** it stays enlarged
