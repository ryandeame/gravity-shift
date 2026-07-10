# Gravity Shift: Milestone Roadmap

> **Source**: Derived from `PROJECT_QUESTIONNAIRE.md` and `gravity_shift_design.md`
>
> **Goal**: A 1-level MVP demo that impresses, works on VR headset + PC browser, and showcases core gravity-shifting mechanics.

---

## Milestone 1: Core Movement & Gravity Shift (PRIORITY)

**Objective**: Get the fundamental gameplay loop working flawlessly before anything else.

### Deliverables

| # | Task | Status |
|---|------|--------|
| 1.1 | **Joystick/WASD locomotion** — Smooth walking with current gravity orientation | [x] |
| 1.2 | **Platform targeting** — Click/trigger on a platform to select it as gravity target | [x] |
| 1.3 | **Player jump-to-platform** — On confirmation, player jumps to center of targeted platform | [x] |
| 1.4 | **World rotation** — World smoothly rotates so targeted platform becomes "floor" | [x] |
| 1.5 | **Gravity vector update** — Physics engine respects new gravity direction | [x] |
| 1.6 | **VR controller input** — Right trigger = target, Right grip = confirm shift | [x] |
| 1.7 | **PC keyboard input** — F = target, G = confirm, WASD = move, Space = manual jump | [x] |

### Acceptance Criteria
- [x] Player can walk around a platform using joystick/WASD
- [x] Pointing at a ceiling platform and confirming causes player to jump up and land on it
- [x] After landing, walking continues normally on the new "floor"
- [x] Works in both VR headset (WebXR) and PC browser (keyboard/mouse)

---

## Milestone 2: Level Design & Basic Audio

**Objective**: Create a complete 1-level experience (~5 min) with ambient sound.

### Deliverables

| # | Task | Status |
|---|------|--------|
| 2.1 | **Level layout redesign** — Clear start-to-finish path requiring 8-12 gravity shifts | ☐ |
| 2.2 | **Visual platform variety** — Different colors/shapes for each "section" | ☐ |
| 2.3 | **Start/End markers** — Clear visual indicators for spawn and goal | ☐ |
| 2.4 | **Ambient background audio** — Looping space/void soundscape | ☐ |
| 2.5 | **Gravity shift SFX** — "Whoosh" sound on world rotation | ☐ |
| 2.6 | **Jump SFX** — Audio feedback when player jumps | ☐ |

### Acceptance Criteria
- [ ] Level is completable in ~5 minutes for a first-time player
- [ ] Background audio plays on game start
- [ ] Sound effects provide feedback for gravity shift and jump actions
- [ ] Level has clear visual progression from start to end

---

## Milestone 3: UI/UX & Polish

**Objective**: Add menu, HUD, and quality-of-life improvements.

### Deliverables

| # | Task | Status |
|---|------|--------|
| 3.1 | **Main menu screen** — Title, "Start" button, VR/Desktop mode selection | ☐ |
| 3.2 | **Pause menu** — Accessible during gameplay (VR: controller button, PC: Esc) | ☐ |
| 3.3 | **Win/Lose states** — Victory screen on reaching goal, respawn on void fall | ☐ |
| 3.4 | **Comfort vignette** — Screen-edge darkening during rapid motion/rotation | ☐ |
| 3.5 | **Control instructions overlay** — First-time tutorial hints | ☐ |

### Acceptance Criteria
- [ ] Player can start game from a menu
- [ ] Pause and resume functionality works
- [ ] Clear feedback when player wins or falls into void
- [ ] VR comfort features are active during gravity shifts

---

## Milestone 4: Visual Enhancement

**Objective**: Upgrade graphics from prototype to polished.

### Deliverables

| # | Task | Status |
|---|------|--------|
| 4.1 | **Improved lighting** — Dynamic shadows, better ambient lighting | ☐ |
| 4.2 | **Platform materials/textures** — PBR or stylized surface treatment | ☐ |
| 4.3 | **Starfield/void environment** — More immersive background | ☐ |
| 4.4 | **Player visual feedback** — Trails, glow effects, particles | ☐ |
| 4.5 | **Reticle/targeting polish** — Cleaner gravity dial visualization | ☐ |

### Acceptance Criteria
- [ ] Game looks visually impressive compared to prototype
- [ ] Performance remains acceptable (no major frame drops)

---

## Milestone 5: Hazards & Challenges (Future)

**Objective**: Add obstacles to increase difficulty and variety.

### Deliverables

| # | Task | Status |
|---|------|--------|
| 5.1 | **Crumbling tiles** — Platforms that fall after standing on them | ☐ |
| 5.2 | **Void Wisps** — Slow-moving enemies that reset player on contact | ☐ |
| 5.3 | **Rotating blades** — Spinning hazards to dodge | ☐ |
| 5.4 | **Laser grids** — Static/moving beams to navigate around | ☐ |

---

## Milestone 6: Physics Objects (Future)

**Objective**: Add interactive objects for richer puzzles.

### Deliverables

| # | Task | Status |
|---|------|--------|
| 6.1 | **Pushable cubes** — Objects that follow player's gravity | ☐ |
| 6.2 | **Pressure plates** — Switches activated by weight | ☐ |
| 6.3 | **Companion spheres** — Objects to guide through obstacles | ☐ |

---

## Milestone 7: Multiplayer & Leaderboards (Future)

**Objective**: Community features for replayability.

### Deliverables

| # | Task | Status |
|---|------|--------|
| 7.1 | **Time tracking** — Record level completion time | ☐ |
| 7.2 | **Ghost runs** — Race against recorded player paths | ☐ |
| 7.3 | **Leaderboards** — Online rankings for best times | ☐ |

---

## Milestone 8: Narrative & Expansion (Future)

**Objective**: Story content and additional levels.

### Deliverables

| # | Task | Status |
|---|------|--------|
| 8.1 | **"Void Runner" lore** — Story elements integrated into gameplay | ☐ |
| 8.2 | **Level 2+** — Additional areas with unique mechanics | ☐ |
| 8.3 | **Level editor** — User-generated content tools | ☐ |

---

## Priority Summary

```
┌─────────────────────────────────────────────────────────────────┐
│  NOW (Demo in days)                                             │
├─────────────────────────────────────────────────────────────────┤
│  M1: Core Movement & Gravity Shift  ◀─── CRITICAL PATH         │
│  M2: Level Design & Basic Audio                                 │
├─────────────────────────────────────────────────────────────────┤
│  NEXT (Polish phase)                                            │
├─────────────────────────────────────────────────────────────────┤
│  M3: UI/UX & Polish                                             │
│  M4: Visual Enhancement                                         │
├─────────────────────────────────────────────────────────────────┤
│  LATER (If project continues)                                   │
├─────────────────────────────────────────────────────────────────┤
│  M5: Hazards & Challenges                                       │
│  M6: Physics Objects                                            │
│  M7: Multiplayer & Leaderboards                                 │
│  M8: Narrative & Expansion                                      │
└─────────────────────────────────────────────────────────────────┘
```

---

## Notes

- **Milestone 1 is the foundation** — Nothing else matters until movement and gravity shifting feel right
- **Demo target**: M1 + M2 = A complete, impressive mini-experience
- **VR first, PC for testing** — PC controls exist for faster iteration, not as primary platform
- **Keep it minimal** — Visuals are geometric primitives until M4
