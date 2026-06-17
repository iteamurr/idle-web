# Idle Clicker — Design & Architecture Records

## Game Overview

An idle clicker where the hero auto-fights enemies, earns scraps, and forges random equipment at the anvil. Equipment improves combat stats and unlocks passive benefits (bag capacity, ring regen). Enemies scale in waves indefinitely.

---

## Core Game Loop

```
Kill enemy → earn scraps → spend scraps at anvil → get random item → equip if better → kill harder enemies → Ascend at threshold → repeat with scrap bonus
```

- One enemy exists at a time; on death it respawns as the next wave with higher stats
- Hero fully restores HP on each kill
- Scraps are the only currency; cap is base 10 + equipped bag bonuses + upgrade/tree bonuses

---

## Tech Stack

Vanilla JS (ES modules), plain HTML/CSS. No framework, no build step. Entry point is `index.html`; game logic lives in `src/`.

---

## Systems

### Combat

| Module | File | Role |
|---|---|---|
| Hero | `src/combat/hero.js` | HP pool, takes damage, regenerates HP (ring), restores on kill |
| HeroAutoAttack | `src/combat/heroAutoAttack.js` | `setInterval` loop dealing damage to enemy; reads `equipmentManager.attackBonus` |
| Enemy | `src/combat/enemy.js` | `setInterval` loop dealing damage to hero; stats derived from wave on spawn |

**Death mechanic:** When hero HP reaches 0, `hero.die()` fires — hero instantly restores to full HP and `enemy.retryWave()` resets the enemy to current wave stats (no scrap reward, wave does not advance). Enemy attack timer also resets.

**Design decision:** Hero HP fully restores on both enemy kill and hero death. Survivability is about lasting through a single fight. Ring regen matters at high waves where fights are long enough that starting a retry at partial HP would be dangerous.

### Wave Progression

Handled in `src/combat/enemy.js` + `src/core/gameManager.js`.

Formulas (both rounded):
- `Enemy HP     = 10  × 1.15^(wave − 1)`
- `Enemy attack = 4   × 1.12^(wave − 1)`
- `Scrap reward = 1 + (wave − 1) / 5`  (integer division; increases every 5 waves)

Wave 1 target: 2–3 hero attacks to kill. Wave ~10 requires meaningful weapon investment. Wave ~20 requires armor to survive.

Enemy attack interval is fixed at `2s`; only damage and HP scale.

**Design decision:** Stats live on `Enemy`, not a separate wave manager. Enemy reads `gameManager.wave` on spawn and after each `die()`. Kept simple because wave number is the only shared state needed.

### Equipment

`src/items/equipmentManager.js` — singleton module, one item per `ItemType` slot.

Slots and groups:
- **Weapon** — `leftHand`, `rightHand` → contributes `attackBonus`
- **Armor** — `helmet`, `bodyArmor`, `boots`, `coat` → contributes `defenseBonus`
- **Travel** — `bag` (capacity), `ring` (HP regen)

Derived properties recalculated on every equip via `recalculateBonuses()`:
- `attackBonus` — summed weapon attack
- `defenseBonus` — summed armor defense; applied in `hero.takeDamage` as `max(1, raw − defense)`
- `maxScrapsBonus` — summed bag capacity; consumed by `gameManager.maxScraps`
- `hpRegenBonus` — summed ring regen; ticked in hero's update loop

**Design decision:** Equipment and wave state are persisted via `saveManager`.

### Item Generation

`src/items/itemData.js` — plain JS class.

Items have a **tier** (`ItemTier`: D, C, B, A, S) derived from the current wave via `getTierForWave(wave)`. Tier is embedded in the item name: `[B] Sword`.

Wave thresholds: D <10 · C <20 · B <40 · A <70 · S 70+

Stat ranges per tier:

| Stat | D | C | B | A | S |
|---|---|---|---|---|---|
| Weapon attack | 6–12 | 11–20 | 18–32 | 28–50 | 45–80 |
| Armor defense | 3–8 | 6–13 | 11–20 | 18–30 | 28–48 |
| Bag capacity | 3–7 | 5–10 | 8–15 | 13–22 | 20–35 |
| Ring HP regen | 1–3 | 2–5 | 4–8 | 7–13 | 12–20 |

Tier colors: D=grey · C=green · B=blue · A=purple · S=gold (CSS vars `--tier-d` … `--tier-s`)

`ItemData.generateRandom()` picks a random `ItemType`, reads `gameManager.maxWave` to determine tier, then calls `generate(type, tier)`. Using `maxWave` (not `wave`) prevents a death spiral where retreating to a lower area degrades forge output — the player always forges at their highest achieved tier regardless of current area.

The locked-slot forge path in `anvilButton.js` also uses `maxWave` for the same reason.

**Design decision:** Items are plain data objects, not assets. No overhead for procedural loot.

### Item Icons

`src/items/itemIconLibrary.js` — maps `ItemType` → emoji (or `<img>` src). Used when rendering the new-item overlay and gear slots.

| ItemType | Icon |
|---|---|
| leftHand | ⚔ |
| rightHand | 🛡 |
| helmet | ⛑ |
| bodyArmor | 🥋 |
| boots | 👢 |
| coat | 🧥 |
| bag | 👜 |
| ring | 💍 |

### Prestige (Ascension)

`src/core/gameManager.js` — tracks `essence` (permanent, survives resets).

- `prestigeThreshold = round(25 × 1.45^essence)` — threshold rises each run: 25 → 36 → 52 → 76 → 110…
- `canPrestige` = `wave >= prestigeThreshold`
- `prestige()` — awards 1 essence, resets wave to 1 (+ `startWave` upgrade), clears scraps, clears all equipment, restores hero HP, retries enemy at wave 1; also resets `maxWave` to the post-prestige starting wave
- `scrapMultiplier = 1 + essence × 0.10 + tokenTree.legacy bonus` — applied to scrap reward (stacks per run)

`src/ui/ascendButton.js` — subscribes to `onWaveChanged` and `onEssenceChanged` events. Button label shows current threshold and turns gold when unlocked; greyed and non-interactive otherwise. Essence line shows current count and % bonus.

**Design decision:** Prestige resets wave and gear but not Essence — the scrap multiplier is the permanent carry-forward. All-or-nothing reset keeps early waves fast after prestige (dopamine loop) while pushing players to reach a higher threshold each run.

### Forging (Anvil)

`src/ui/anvilButton.js` — consumes 1 scrap, calls `newItemPanel.show(ItemData.generateRandom())`.

`src/ui/newItemPanel.js` — displays item stats; if the slot is already filled, colors the stat value:
- Green = new item is strictly better
- Red = new item is strictly worse
- White = empty slot or equal stat

Travel items (Bag, Ring) participate in the color comparison using `capacity` and `hpRegen` fields respectively.

### Area Map

`src/ui/mapPanel.js` — rendered in `.lp-sidebar` below the lockpick HUD. Shows 5 areas tied to item tier thresholds:

| Tier | Area    | Start wave | Unlocks when  |
|------|---------|-----------|---------------|
| D    | Fields  | 1         | always        |
| C    | Forest  | 10        | maxWave ≥ 10  |
| B    | Caverns | 20        | maxWave ≥ 20  |
| A    | Ruins   | 40        | maxWave ≥ 40  |
| S    | Abyss   | 70        | maxWave ≥ 70  |

Clicking an unlocked area calls `enemy.travelToWave(startWave)` which stops the attack loop, sets `gameManager.wave`, emits `onWaveChanged`, and calls `_spawnNext()`. Guards: no travel while a chest is active; no forward jumps (can only go to a lower area than current wave).

`gameManager.maxWave` — tracks the highest wave reached in the current run. Updated in `nextWave()`; reset to the post-prestige starting wave on `prestige()`. Persisted in `saveManager`.

**Design decision:** `maxWave` decouples forge quality from current area, preventing the death spiral where equipping bad items and retreating produces only low-tier loot.

### Scraps

`src/core/gameManager.js` — tracks scrap count. `maxScraps` is dynamic:

```js
get maxScraps() {
  return BASE_MAX_SCRAPS
    + (equipmentManager.maxScrapsBonus ?? 0)
    + upgradeManager.getEffect('scrapCap')
    + tokenTreeManager.getScrapCapBonus()
}
// BASE_MAX_SCRAPS = 10
```

Kill rewards go through `addScrapsFromKill(n)` which adds the `surplus` tree node bonus (+1) before applying the scrap multiplier. Quest and chest rewards use plain `addScraps(n)`.

### Essence Upgrades

`src/core/upgradeManager.js` — 5 permanent upgrades purchased with Essence. Persist across prestige.

| ID | Name | Effect | Max level |
|---|---|---|---|
| `startWave` | Quick Start | +2 starting wave per level | 5 |
| `heroHp` | Iron Will | +15 max HP per level | 4 |
| `attackSpeed` | Swift Strikes | −100ms attack interval per level | 3 |
| `scrapCap` | Hoarder | +5 scrap cap per level | 4 |
| `startScraps` | Salvager | +3 starting scraps per level | 3 |

UI rendered in the **right sidebar essence panel** (`src/ui/essencePanel.js`), toggled by clicking the ✨ chip in the top bar.

### Token Upgrade Tree

`src/core/tokenTreeManager.js` — 10-node branching tree purchased with Tokens. All nodes persist across prestige (tokens also persist).

Tree layout (4 rows × 3 cols):

```
Row 0:            [forgeBoost — consumable]
Row 1:  [blade]        [vault]        [toughness]
Row 2:  [swift]        [hoarder]      [resilience]
Row 3:  [berserk]      [surplus]      [legacy]
```

| ID | Label | Cost | Prereq | Effect |
|---|---|---|---|---|
| `forgeBoost` | Lucky Forge | 2 | — | Next forge S-tier (consumable, repeatable) |
| `blade` | Sharpened Blade | 2 | — | +5 attack damage |
| `swift` | Swift Strikes | 4 | blade | −150ms attack interval |
| `berserk` | Berserker | 8 | swift | ×1.25 to all attack damage |
| `vault` | Vault | 3 | — | +5 scrap cap |
| `hoarder` | Hoarder | 5 | vault | +5 more scrap cap |
| `surplus` | Surplus | 8 | hoarder | +1 scrap per kill |
| `toughness` | Toughness | 4 | — | +15 max HP |
| `resilience` | Resilience | 6 | toughness | +15 more max HP |
| `legacy` | Legacy | 10 | resilience | +5% scrap multiplier per essence |

Effect wiring:
- `blade` / `swift` / `berserk` → `heroAutoAttack._tick()` via `getAttackBonus()` / `getAttackSpeedBonus()` / `getDamageMultiplier()`
- `vault` / `hoarder` → `gameManager.maxScraps`
- `surplus` → `gameManager.addScrapsFromKill()`
- `toughness` / `resilience` → `hero.recalculateMaxHp()`
- `legacy` → `gameManager.scrapMultiplier`
- `forgeBoost` → increments `gameManager.luckyForgeCharges`

UI rendered in the **right sidebar token panel** (`src/ui/tokenTreePanel.js`), toggled by clicking the 🪙 chip. Node labels appear below each circle; hovering shows full name + description in an info strip at the bottom of the panel.

---

## Architectural Patterns

### Module Singletons
`gameManager`, `equipmentManager`, `hero`, `enemy` are exported as singleton instances from their modules (`export const gameManager = new GameManager()`). Imported directly wherever needed — no service locator required at this scale.

### Event-Driven UI
`gameManager` exposes `onScrapsChanged`, `onWaveChanged`, `onEssenceChanged`, `onEnemyKilled`, `onItemForged`, and `onEquipChanged` as simple callback arrays. UI modules and the quest system push handler functions onto these arrays. This keeps UI decoupled from game logic.

### No Build Step
All files use native ES module `import`/`export` and are loaded via `<script type="module">` in `index.html`. No bundler, no transpilation. Keeps the dev loop instant.

### ItemGroup
`ItemGroup` (Weapon / Armor / Travel) is derived from `ItemType` via a switch — never stored. Avoids sync bugs between two enums.

---

## Balance Reference

| Scenario | TTK enemy | Hero damage taken | Outcome |
|---|---|---|---|
| Wave 1, no gear | 3s (2 hits) | 4 dmg | Trivially safe |
| Wave 10, no gear | 10.5s (7 hits) | ~55 dmg | Hero dies (60 HP) — gear required |
| Wave 10, avg weapon (+9) | 3.3s (2 hits) | ~16 dmg | Safe |
| Wave 10, avg armor (+5) | 10.5s | max(1, 11−5)=6 × 5 hits = 30 dmg | Survives at 30 HP |
| Wave 10, ring (+2/s) | 10.5s | 55 − 21 (regen) = 34 dmg | Survives at 26 HP |

Hero base: `60 HP`, `5 dmg / 1.5s`, auto-attack. Enemy attack interval: `2s`.

---

### Quest System

`src/quests/questDefinitions.js` — quest chain data. Each chain is `{ id, icon, steps[] }` where each step has a `condition` and a `reward`.

Condition types: `'wave'` (current wave ≥ target), `'kills'` (lifetime enemy kills), `'forges'` (lifetime forge count).

Reward types: `'scraps'` (add N scraps), `'guaranteedTier'` (show a guaranteed-tier item in the forge overlay).

Three chains (wave → 10/25/50/100, forges → 5/15/30, kills → 30/75/150). Kill and forge counts reset on prestige; reroll count (1 per run) also resets on prestige.

`src/quests/questManager.js` — singleton. Holds 3 active quest slots (one chain per slot). Tracks `_kills`, `_forges` counters. `claim(chainIdx)` applies reward and advances to next step. `reroll(slotIdx)` swaps a slot to a different chain.

`src/ui/questsPanel.js` — re-renders quest cards on every `onQuestUpdated` event. Routes claim-button clicks to `questManager.claim()`. Shows quest badge on tab when any quest is claimable.

---

## UI Structure

Layout is a fixed-width phone frame (320px) centered on the page. See `prototype_full_ui.html` for the reference design.

| Section | Element | Notes |
|---|---|---|
| Top bar | `.top-bar` | Wave chip (center), scraps chip (left), token + essence chips (right — clickable) |
| Combat area | `.combat-area` | Hero + enemy sprites, HP bars, attack flash |
| Action bar | `.action-bar` | Scraps progress bar + Ascend button |
| Tab bar | `.tab-bar` | Gear / Quests / Hero; badge on Quests when claimable |
| Tab panels | `.tab-panel` | Gear slots grouped by type, quest cards, hero stats |
| Forge bar | `.forge-bar` | Always-visible Forge button (cost: 1 scrap) |
| Item overlay | `.overlay` | New item found panel with equip/drop |
| Left sidebar | `.lp-sidebar` | Lockpick HUD + lockpick minigame panel + area map panel |
| Right sidebar | `.rp-sidebar` | Token tree panel (🪙 chip) + Essence upgrades panel (✨ chip); panels toggle on chip click |

---

## File Map

```
index.html               — HTML skeleton + all CSS; loads src/main.js
src/
  main.js                — entry point; wires all modules, starts game loops
  core/
    gameManager.js       — scraps, wave, essence, tokens, prestige, event arrays
    upgradeManager.js    — essence-purchased permanent upgrades (5 upgrades, persist across prestige)
    tokenTreeManager.js  — token-purchased branching upgrade tree (10 nodes, persist across prestige)
    saveManager.js       — localStorage persistence; auto-saves on all currency/equip events
  combat/
    hero.js              — HP, takeDamage (with defense), regen tick, die/restore
    heroAutoAttack.js    — 1500ms attack loop; enemy ref injected via setEnemy()
    enemy.js             — wave-scaled spawn, 2000ms attack loop, die → nextWave
  items/
    itemIconLibrary.js   — ItemType → emoji map
    itemData.js          — ItemTier, stat ranges, generate(), generateRandom(tier) [no gameManager import]
    equipmentManager.js  — slot map, recalculateBonuses(), clearAll(), getSerializableState(), loadState()
  quests/
    questDefinitions.js  — QUEST_CHAINS data (condition/reward per step)
    questManager.js      — active slots, progress tracking, claim, reroll
  ui/
    tabs.js              — tab switching, quest badge show/hide
    combatDisplay.js     — hero/enemy HP bars, attack flash animation
    scrapsDisplay.js     — scraps bar + count, updates on onScrapsChanged/onEquipChanged
    waveDisplay.js       — wave chip, updates on onWaveChanged
    gearPanel.js         — gear slot rendering, updates on onEquipChanged
    anvilButton.js       — forge click → spendScrap → generateRandom → newItemPanel
    newItemPanel.js      — item overlay, stat comparison coloring, equip/drop
    ascendButton.js      — prestige threshold display, triggers prestige() on click
    questsPanel.js       — quest card rendering, claim buttons, reroll button
    mapPanel.js          — area map in .lp-sidebar; travel via enemy.travelToWave()
    tokenTreePanel.js    — visual branching token tree in .rp-sidebar; SVG connector lines
    essencePanel.js      — essence upgrade cards in .rp-sidebar
    heroStats.js         — hero stats panel (atk/def/regen bars), updates on onEquipChanged
    sidebarToggle.js     — token chip display + 🪙/✨ chip toggle for right sidebar panels
```

### Currency Persistence Summary

| Currency | Persists across prestige? | Notes |
|---|---|---|
| Scraps | No | Reset to `startScraps` upgrade value |
| Essence | Yes | Only grows; powers scrap multiplier and essence upgrades |
| Tokens | Yes | Earned from quests; powers token upgrade tree |
| Lockpicks | No | Reset to 0 |
| Equipment | No | Fully cleared |
| Essence upgrades | Yes | Levels stored in `upgradeManager` |
| Token tree nodes | Yes | Purchased set stored in `tokenTreeManager` |

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).

# graphify
- **graphify** (`.claude/skills/graphify/SKILL.md`) - any input to knowledge graph. Trigger: `/graphify`
When the user types `/graphify`, invoke the Skill tool with `skill: "graphify"` before doing anything else.
