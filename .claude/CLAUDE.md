# Idle Clicker — Design Records

## Core Loop

```
Kill enemy → earn scraps → forge item → equip if better → kill harder enemies → Ascend → repeat with scrap bonus
```

Vanilla JS (ES modules), no build step. Entry: `index.html` → `src/main.js`.

---

## Design Decisions

**Hero HP restores on kill AND death.** Survivability = lasting one fight. Ring regen matters at high waves where fights are long enough that retrying at partial HP would be dangerous.

**`maxWave` decouples forge tier from current area.** `itemData.generateRandom()` and locked-slot forge both use `maxWave` (not `wave`) so retreating to farm doesn't degrade loot quality.

**`canPrestige` checks `wave`, not `maxWave`.** Must be at the threshold wave currently — retreating to a lower area disables the button. Display shows `maxWave / threshold` for progress tracking, but activation requires `wave >= threshold`.

**Prestige threshold uses `ascensions`, not `essence`.** `ascensions` only ever increments (on each `prestige()`). `essence` is spendable on upgrades and can decrease — tying the threshold to it would lower the bar every time the player buys an upgrade. `scrapMultiplier` still uses `essence` (intentional tradeoff: spending essence sacrifices some scrap income).

**Prestige resets wave + gear, not Essence.** Scrap multiplier is the permanent carry-forward. All-or-nothing reset keeps early waves fast (dopamine loop) while pushing the threshold higher each run.

**Items are plain data objects.** No asset overhead; procedural loot from stat ranges per tier.

**`ItemGroup` derived from `ItemType` via switch, never stored.** Avoids enum sync bugs.

---

## Balance

Hero base: `60 HP`, `5 dmg / 1.5s`. Enemy attack interval: `2s`.

| Scenario | Result |
|---|---|
| Wave 1, no gear | Trivially safe (2 hits) |
| Wave 10, no gear | Hero dies (~55 dmg taken, 60 HP) |
| Wave 10, avg weapon (+9) | Safe (2 hits) |
| Wave 10, avg armor (+5) | Survives at 30 HP |

Scaling: `Enemy HP = 10 × 1.15^(wave−1)` · `Enemy atk = 4 × 1.12^(wave−1)` · `Scrap reward = 1 + (wave−1)/5`

Prestige threshold: `round(25 × 1.45^essence)` → 25, 36, 52, 76, 110…

Tier wave thresholds: D <10 · C <20 · B <40 · A <70 · S 70+

---

## Architectural Patterns

**Singletons** — `gameManager`, `equipmentManager`, `hero`, `enemy` exported as instances; imported directly.

**Event arrays** — `gameManager.onScrapsChanged`, `onWaveChanged`, `onEssenceChanged`, etc. UI pushes handlers onto these. Never call UI from game logic.

**Adding a new upgrade effect** — wire it in the relevant manager getter (e.g. `maxScraps`, `scrapMultiplier`) not in the consumer.

---

## Currency Persistence (prestige boundary)

| Currency | Survives prestige? |
|---|---|
| Scraps | No — reset to `startScraps` upgrade |
| Equipment | No — fully cleared |
| Lockpicks | No — reset to 0 |
| Essence | Yes |
| Tokens | Yes |
| Essence upgrade levels | Yes |
| Token tree nodes | Yes |

---

## graphify

Knowledge graph at `graphify-out/`. Use before reading source files.

- `graphify query "<question>"` — scoped subgraph for any code question
- `graphify path "<A>" "<B>"` — relationships between two nodes
- `graphify explain "<concept>"` — focused concept breakdown
- `graphify update .` — after modifying code (AST-only, no API cost)
- `graphify-out/wiki/index.md` — broad navigation
- `graphify-out/GRAPH_REPORT.md` — only for full architecture review

# graphify
- **graphify** (`.claude/skills/graphify/SKILL.md`) - any input to knowledge graph. Trigger: `/graphify`
When the user types `/graphify`, invoke the Skill tool with `skill: "graphify"` before doing anything else.
