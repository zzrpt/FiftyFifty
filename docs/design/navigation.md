# Navigation map

Screens and how they connect. Rules are in [04-experience.md](../requirements/04-experience.md) (SCR-001 to SCR-004). The clickable arena (`#/arena`) replaces static wireframes for the match.

```
Play (#/play) ◄────────► Studio (#/studio)        Settings: a sheet over either one
   │                                                  └─► About ─► UI lab (#/lab) ─► Arena prototype (#/arena)
   └─► Launch panel ─► Ready ─► Countdown ─► Question ─► Result ─► Final ─► Rematch (Ready)
                         ▲                      ▲          │          └───► Play
                         └──────── Pause ◄──────┼──────────┤
                                                └──────────┘ next round
```

- The match has no navigation. Only the neutral strip is shared: round, pause or leave, and, in the prototype, lab controls.
- Back closes an open sheet first, then changes the screen.

## Arena layouts

| | Facing | Side by side |
|---|---|---|
| Strip | Between the halves, text mirrored | On top, across both panels |
| Panel order | Header, question, answers | The same |
| Answers | Nearest to each player's edge | Bottom; a diamond for four answers with the keyboard |
