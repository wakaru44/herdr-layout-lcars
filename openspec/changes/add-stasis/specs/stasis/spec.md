## ADDED Requirements

### Requirement: Stasis control
The layout SHALL offer a STASIS button on the header of every pane that has an agent, and on the ship view
terminal strip for the focused agent. While the agent is in stasis the button SHALL read WAKE.

#### Scenario: Put an agent in stasis
- **WHEN** the user presses STASIS on an agent's pane header
- **THEN** that agent is in stasis and the button reads WAKE

#### Scenario: Shell without an agent
- **WHEN** a pane runs a plain shell with no agent
- **THEN** its header has no STASIS button

### Requirement: Terminal cover
The layout SHALL cover the terminal of an agent in stasis with a stasis field that names the agent, shows the
status underneath, and says how to wake it.

#### Scenario: Covered terminal
- **WHEN** an agent is put in stasis
- **THEN** its terminal is covered by the stasis field

### Requirement: Agent keeps running
Stasis SHALL NOT stop, pause or send anything to the agent.

#### Scenario: Stasis while working
- **WHEN** a working agent is put in stasis
- **THEN** it carries on with its work and remains in stasis during that run

### Requirement: Quiet presentation
An agent in stasis SHALL show as a dimmed "IN STASIS" entry in the crew list. It SHALL NOT cause blinking and
SHALL NOT be counted in alerts. A tab or space that is lit only because of sleeping agents SHALL look calm.

#### Scenario: Blocked agent put to sleep
- **WHEN** the only blocked agent is put in stasis
- **THEN** nothing blinks for it, the alert count drops, and the crew list shows it dimmed as IN STASIS

#### Scenario: Another agent still needs the user
- **WHEN** a space has one sleeping agent and one other blocked agent
- **THEN** the space still alerts

### Requirement: Wake by the user
The user SHALL be able to wake an agent with the WAKE button or by clicking the cover.

#### Scenario: Click the cover
- **WHEN** the user clicks the stasis field
- **THEN** the cover goes away and the agent shows its real status

### Requirement: Automatic wake
An agent in stasis SHALL wake by itself when it is set working again after being put to sleep, and SHALL stay
awake afterwards.

#### Scenario: A message arrives
- **WHEN** a message sets a sleeping agent to working
- **THEN** it leaves stasis

#### Scenario: It finishes later
- **WHEN** an agent woken this way later becomes done or blocked
- **THEN** it alerts as any other agent
