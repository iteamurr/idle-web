---
name: scaffold-module
description: Pattern reference for writing new UI modules and game systems in this idle-web project. Covers the singleton/event-subscriber pattern, available singletons, event arrays, and wiring steps.
---

# Scaffold Module — Idle Web

All UI and system modules follow a strict singleton + callback-array event pattern. Use this as a reference when writing any new module.

## Available singletons

Import these directly — no service locator needed:

| Singleton | File | Role |
|---|---|---|
| `gameManager` | `src/core/gameManager.js` | scraps, wave, essence, all event arrays |
| `hero` | `src/combat/hero.js` | HP, takeDamage, restore, onHpChanged |
| `enemy` | `src/combat/enemy.js` | HP, attack, spawnForWave, onHpChanged |
| `heroAutoAttack` | `src/combat/heroAutoAttack.js` | attack loop, onAttack |
| `equipmentManager` | `src/items/equipmentManager.js` | gear slots, attack/defense/bag/ring bonuses |
| `questManager` | `src/quests/questManager.js` | quest chains, claim, reroll, onQuestUpdated |
| `upgradeManager` | `src/core/upgradeManager.js` | permanent essence upgrades, onUpgradesChanged |
| `forgeState` | `src/ui/forgeState.js` | slot lock state, onLockChanged |
| `newItemPanel` | `src/ui/newItemPanel.js` | item overlay, show(item), onItemEquipped |

## Event arrays on gameManager

Push handler functions onto these arrays to subscribe:

```js
gameManager.onScrapsChanged   // (scraps) — fires on addScraps / spendScrap
gameManager.onWaveChanged     // (wave) — fires on nextWave / prestige
gameManager.onEssenceChanged  // (essence) — fires on prestige / upgrade buy
gameManager.onEnemyKilled     // (wave, scrapsEarned) — fires on enemy death
gameManager.onItemForged      // () — fires on forge button click
gameManager.onEquipChanged    // () — fires when gear changes
```

Other event arrays:
```js
hero.onHpChanged              // (hp, maxHp)
enemy.onHpChanged             // (hp, maxHp)
heroAutoAttack.onAttack       // (damage)
questManager.onQuestUpdated   // (activeQuests[])
upgradeManager.onUpgradesChanged // ()
forgeState.onLockChanged      // (lockedType | null)
newItemPanel.onItemEquipped   // (itemType)
```

## Canonical UI module pattern

```js
// src/ui/myModule.js
import { gameManager } from '../core/gameManager.js'
// import other singletons as needed

export function initMyModule() {
  // 1. get DOM references
  const el = document.getElementById('myEl')

  // 2. define update function (reads state, writes DOM)
  function update() {
    // read from singletons, update DOM
  }

  // 3. subscribe to relevant events
  gameManager.onScrapsChanged.push(update)
  // add more subscriptions as needed

  // 4. call once to set initial state
  update()
}
```

## Wiring a new module

After writing the module file:

1. **Import it in `src/main.js`**:
   ```js
   import { initMyModule } from './ui/myModule.js'
   ```

2. **Call it in the UI init block** (before `questManager.init()`):
   ```js
   initMyModule()
   ```

3. **Add DOM elements to `index.html`** — all HTML is in the single file; all CSS is in the single `<style>` block in `<head>`.

## Rules

- No build step — use native ES modules with `.js` extension in all imports
- No class instances for UI modules — just a plain exported `initXxx()` function
- Never import `saveManager` directly from UI modules — it auto-saves via event subscriptions
- DOM reads happen at `initXxx()` call time (after `DOMContentLoaded` since `<script type="module">` is deferred)
- Use `data-type` attributes on dynamically rendered elements when you need to re-query them after re-render (see gearPanel.js pattern)
