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

- The match has no navigation. The only shared control is one round pause or leave button on the border. Each panel shows its own round (D-037, D-038). In the prototype, the lab controls are on the lab page.
- Back closes an open sheet first, then changes the screen.

## Arena layouts

| | Facing | Side by side |
|---|---|---|
| Pause or leave button | On the border between the halves | On the border, at the top |
| Panel order | Header, question, answers | The same |
| Answers | Nearest to each player's edge | Bottom; a diamond for four answers with the keyboard |
