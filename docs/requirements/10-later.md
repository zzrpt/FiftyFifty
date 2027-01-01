# Later features

Not in v1. Recorded so that the thinking is not lost. Each needs a fresh review before it is planned.

## PRD-L01 Solo play against the computer

Open: computer difficulty and response timing, interface, scoring (O-001).

## PRD-L02 Two windows on two monitors

- Desktop only: one computer, two windows of the same origin and browser profile, one player view each.
- `BroadcastChannel` messages; no server.
- One window is the authority and the only one to score. The other sends Ready, answer and pause actions. Messages carry match ID, player ID and sequence number; the state can be resent as a snapshot.
- Shared-keyboard keys are handled once, whichever window has focus.
- The user opens the second window explicitly and moves it by hand. No automatic monitor detection or placement.
- If the player window disconnects: interrupt without using a pause, show reconnection steps, resume only when both are in sync and Ready.
- If the authority window closes or reloads, the match is lost.
- Timing must be normalized between windows and tested for latency and fairness. Where it cannot be reliable, the mode is disabled with an explanation.
- Acceptance: closing the player window pauses the match and offers reconnection.

## PRD-L03 Keyboard and mouse facing each other

- One player uses arrows and Enter, the other the mouse.
- The mouse player holds an answer for 1 s (configurable). A fill advances inside the button without moving its label; the commit happens once, at 100%.
- Releasing early, leaving the button or pointer cancellation resets it. Progress never carries to another answer.
- Response time ends when the hold completes, so the hold counts towards the fast limit. The app explains this.
- Ready hold is separate and does not use question time.
- The setup is presented as casual and asymmetric: the controls are explained before first use, and swapping is suggested with **Swap controls and rematch**, keeping the quiz settings.
- Touch play keeps direct tapping.
- Acceptance: release at 0.6 s or leaving the button commits nothing; a full hold commits exactly once; swap is offered after the match.

## PRD-L04 Key remapping

Remappable keys and hold times under advanced input settings, with an input test and Restore defaults.

## Other

| ID | Notes |
|---|---|
| PRD-L05 | Gamepad support |
| PRD-L06 | `.xlsx` import |
| PRD-L07 | AI prompt that extends a quiz without repeating questions |
| PRD-L08 | Custom final-result messages |
