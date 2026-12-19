## ADDED Requirements

### Requirement: Pick a background
The layout SHALL let the user pick a terminal background from the available pictures.

#### Scenario: Pick a picture
- **WHEN** the user picks a picture
- **THEN** the terminals of the layout in use show it

### Requirement: Set opacity
The user SHALL be able to adjust terminal opacity while seeing the result.

#### Scenario: Drag the slider
- **WHEN** the user moves the opacity slider
- **THEN** the terminals change without switching away from the current work

### Requirement: Opacity per picture
Each picture SHALL remember its own opacity.

#### Scenario: Return to a picture
- **WHEN** the user tunes picture A, picks picture B, then picks A again
- **THEN** A returns with the opacity set for it

### Requirement: Works on the real layout
Backgrounds SHALL work on the user's LCARS layout itself, without switching to a special layout, and the
choice SHALL survive an app restart.

#### Scenario: Restart
- **WHEN** the user picks a picture and restarts the app
- **THEN** the same layout shows the same picture at the same opacity

#### Scenario: Rest of the layout
- **WHEN** a picture or opacity is applied
- **THEN** nothing else in the layout changes

### Requirement: Pictures stay local
The user's own pictures and background settings SHALL be kept on the user's machine and SHALL NOT be part of
this repository.

#### Scenario: Fresh clone
- **WHEN** someone clones the repository
- **THEN** it contains no user's personal picture or picture path

#### Scenario: No pictures available
- **WHEN** the user has no background pictures
- **THEN** the layout works with its plain background
