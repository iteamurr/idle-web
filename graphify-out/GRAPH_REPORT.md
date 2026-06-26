# Graph Report - idle-web  (2026-06-26)

## Corpus Check
- 72 files · ~27,652 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 692 nodes · 1267 edges · 73 communities (36 shown, 37 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.6)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `00c98442`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Forge & Ascend UI|Forge & Ascend UI]]
- [[_COMMUNITY_Class & Item System|Class & Item System]]
- [[_COMMUNITY_Item Box & Slot Locking|Item Box & Slot Locking]]
- [[_COMMUNITY_Game Manager Core|Game Manager Core]]
- [[_COMMUNITY_Enchantment & Icons|Enchantment & Icons]]
- [[_COMMUNITY_Class Manager & Abilities|Class Manager & Abilities]]
- [[_COMMUNITY_Token Tree|Token Tree]]
- [[_COMMUNITY_App Entry & UI Init|App Entry & UI Init]]
- [[_COMMUNITY_Enemy Combat|Enemy Combat]]
- [[_COMMUNITY_Quest System|Quest System]]
- [[_COMMUNITY_Lockpick Panel|Lockpick Panel]]
- [[_COMMUNITY_Enemy Data|Enemy Data]]
- [[_COMMUNITY_Community 12|Community 12]]
- [[_COMMUNITY_Community 13|Community 13]]
- [[_COMMUNITY_Community 14|Community 14]]
- [[_COMMUNITY_Community 15|Community 15]]
- [[_COMMUNITY_Community 16|Community 16]]
- [[_COMMUNITY_Community 17|Community 17]]
- [[_COMMUNITY_Community 18|Community 18]]
- [[_COMMUNITY_Community 19|Community 19]]
- [[_COMMUNITY_Community 20|Community 20]]
- [[_COMMUNITY_Community 21|Community 21]]
- [[_COMMUNITY_Community 22|Community 22]]
- [[_COMMUNITY_Community 23|Community 23]]
- [[_COMMUNITY_Community 24|Community 24]]
- [[_COMMUNITY_Community 25|Community 25]]
- [[_COMMUNITY_Community 26|Community 26]]
- [[_COMMUNITY_Community 27|Community 27]]
- [[_COMMUNITY_Community 28|Community 28]]
- [[_COMMUNITY_Community 29|Community 29]]
- [[_COMMUNITY_Community 30|Community 30]]
- [[_COMMUNITY_Community 31|Community 31]]
- [[_COMMUNITY_Community 32|Community 32]]
- [[_COMMUNITY_Community 33|Community 33]]
- [[_COMMUNITY_Community 34|Community 34]]
- [[_COMMUNITY_Community 35|Community 35]]
- [[_COMMUNITY_Community 36|Community 36]]
- [[_COMMUNITY_Community 37|Community 37]]
- [[_COMMUNITY_Community 38|Community 38]]
- [[_COMMUNITY_Community 39|Community 39]]
- [[_COMMUNITY_Community 42|Community 42]]
- [[_COMMUNITY_Community 43|Community 43]]
- [[_COMMUNITY_Community 45|Community 45]]
- [[_COMMUNITY_Community 46|Community 46]]
- [[_COMMUNITY_Community 47|Community 47]]
- [[_COMMUNITY_Community 48|Community 48]]
- [[_COMMUNITY_Community 49|Community 49]]
- [[_COMMUNITY_Community 50|Community 50]]
- [[_COMMUNITY_Community 51|Community 51]]
- [[_COMMUNITY_Community 54|Community 54]]
- [[_COMMUNITY_Community 55|Community 55]]
- [[_COMMUNITY_Community 56|Community 56]]
- [[_COMMUNITY_Community 57|Community 57]]
- [[_COMMUNITY_Community 58|Community 58]]
- [[_COMMUNITY_Community 59|Community 59]]
- [[_COMMUNITY_Community 60|Community 60]]
- [[_COMMUNITY_Community 61|Community 61]]
- [[_COMMUNITY_Community 62|Community 62]]
- [[_COMMUNITY_Community 63|Community 63]]
- [[_COMMUNITY_Community 64|Community 64]]
- [[_COMMUNITY_Community 65|Community 65]]
- [[_COMMUNITY_Community 68|Community 68]]
- [[_COMMUNITY_Community 69|Community 69]]
- [[_COMMUNITY_Community 70|Community 70]]
- [[_COMMUNITY_Community 71|Community 71]]
- [[_COMMUNITY_Community 72|Community 72]]

## God Nodes (most connected - your core abstractions)
1. `GameManager` - 62 edges
2. `ClassManager` - 41 edges
3. `SkillTreeManager` - 29 edges
4. `TokenTreeManager` - 29 edges
5. `Enemy` - 27 edges
6. `EquipmentManager` - 24 edges
7. `UpgradeManager` - 19 edges
8. `HeroLevelManager` - 18 edges
9. `QuestManager` - 17 edges
10. `Hero` - 16 edges

## Surprising Connections (you probably didn't know these)
- `TokenTreeManager.buy` --calls--> `GameManager`  [EXTRACTED]
  src/core/tokenTreeManager.js → src/core/gameManager.js
- `initTutorial()` --references--> `initAnvilButton()`  [INFERRED]
  src/ui/tutorialOverlay.js → src/ui/anvilButton.js
- `initTutorial()` --references--> `initAscendButton()`  [INFERRED]
  src/ui/tutorialOverlay.js → src/ui/ascendButton.js
- `initLockpicksDisplay()` --calls--> `bind()`  [EXTRACTED]
  src/ui/lockpicksDisplay.js → src/ui/bind.js
- `initMapPanel()` --calls--> `bind()`  [EXTRACTED]
  src/ui/mapPanel.js → src/ui/bind.js

## Import Cycles
- 3-file cycle: `src/core/gameManager.js -> src/core/tokenTreeManager.js -> src/quests/questManager.js -> src/core/gameManager.js`
- 4-file cycle: `src/core/gameManager.js -> src/core/tokenTreeManager.js -> src/quests/questManager.js -> src/ui/newItemPanel.js -> src/core/gameManager.js`
- 4-file cycle: `src/core/gameManager.js -> src/core/tokenTreeManager.js -> src/quests/questManager.js -> src/core/heroLevelManager.js -> src/core/gameManager.js`

## Hyperedges (group relationships)
- **Graphify Reference Sub-documents** — graphify_query_flow, graphify_update_flow, graphify_extraction_spec, graphify_exports, graphify_add_watch, graphify_hooks, graphify_github_merge, graphify_transcribe [EXTRACTED 1.00]
- **Phone Frame UI Components** — index_html_combat_area, index_html_tab_system, index_html_forge_bar, index_html_ability_bar, index_html_lp_sidebar [EXTRACTED 1.00]
- **Core Game Design Decisions** — claude_md_prestige_system, claude_md_max_wave_decoupling, claude_md_currency_persistence, claude_md_balance_table, claude_md_singleton_pattern [EXTRACTED 1.00]

## Communities (73 total, 37 thin omitted)

### Community 0 - "Forge & Ascend UI"
Cohesion: 0.18
Nodes (15): AscendButton.update, AscendButton.updateEssence, EssencePanel.render, gameManager, initAscendButton, initEssencePanel, initLockpicksDisplay, initScrapsDisplay (+7 more)

### Community 1 - "Class & Item System"
Cohesion: 0.07
Nodes (47): initAdminPanel(), AFFIXES (enemy modifiers), initAnvilButton(), CLASS_ARMOR_TYPE, CLASS_DEFS (warrior/rogue/deathknight), ClassManager, ClassManager._raiseSkeleton(), classManager (singleton) (+39 more)

### Community 2 - "Item Box & Slot Locking"
Cohesion: 0.07
Nodes (28): LockpickGame, prng(), forgeRandom(), shouldDiscard(), ItemBox, ARMOR_SLOTS, ARMOR_TYPES, generate() (+20 more)

### Community 3 - "Game Manager Core"
Cohesion: 0.07
Nodes (9): GameManager, TokenTreeManager.buy, bind(), initBossChallengeButton(), initEnemyInfoPanel(), render(), initHeroLevelPanel(), STAT_DEFS (+1 more)

### Community 4 - "Enchantment & Icons"
Cohesion: 0.09
Nodes (20): Slot Lock Pattern, applyEnchantment(), ENCHANTMENTS, itemIcons, ForgeState, enchEffect(), initGearInfoPanel(), openGearInfoPopup() (+12 more)

### Community 9 - "Quest System"
Cohesion: 0.10
Nodes (14): TOKEN_TREE, QuestManager, initQuestsPanel(), renderCard(), rewardLabel(), initTabs(), buildSVGLines(), CHAIN_NAMES (+6 more)

### Community 12 - "Community 12"
Cohesion: 0.19
Nodes (3): EventEmitter, UPGRADES, initEssencePanel()

### Community 13 - "Community 13"
Cohesion: 0.20
Nodes (14): enchEffect, enchantmentData / ENCHANTMENTS, equipmentManager, forgeState, GearInfoPanel.render, attachEnchantListeners, GearPanel.renderSlot, initGearInfoPanel (+6 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (34): Graphify Add URL / Watch Folder, AST Structural Extraction, Graphify Export Options, Extraction Subagent Spec, Graphify GitHub Clone & Merge, Graphify Git Hook Integration, Graphify Build Pipeline, Graphify Query / Path / Explain (+26 more)

### Community 15 - "Community 15"
Cohesion: 0.14
Nodes (14): index.html (Main Game Entry), Ability Bar UI, Admin Panel UI, Class Visual Sprites (Warrior/Rogue/DK), Combat Area DOM, Forge Bar UI, Lockpick Sidebar UI, src/main.js Module Entry (+6 more)

### Community 16 - "Community 16"
Cohesion: 0.19
Nodes (13): AutoForge, AutoForge._forge, autoForgeSettings, AutoForge._shouldDiscard, startBoxReview, isAutoOpen, itemBox, LockpickPanel (+5 more)

### Community 17 - "Community 17"
Cohesion: 0.21
Nodes (7): getPrngSeed(), seedPrng(), load(), save(), saveManager, snapshot(), initAdminPanel()

### Community 18 - "Community 18"
Cohesion: 0.18
Nodes (10): 1. Ask, 2. Format, 3. Lint fix, 4. Ponytail review, 5. Code review, 6. Update knowledge graph, 7. Commit, Other steps you might want to add later (+2 more)

### Community 19 - "Community 19"
Cohesion: 0.17
Nodes (10): tabs, initAnvilButton(), initAscendButton(), initCombatEffects(), initHeroStats(), initSidebarToggle(), initTutorial(), STEPS (+2 more)

### Community 20 - "Community 20"
Cohesion: 0.18
Nodes (11): _buildStats, CLASS_ARMOR_TYPE, CLASS_DEFS, classManager, ClassesPanel.render, CombatEffects.syncShield, CombatEffects.syncSkeletons, hero (+3 more)

### Community 22 - "Community 22"
Cohesion: 0.32
Nodes (5): CLASS_DEFS, speedManager, CLASS_ARMOR_TYPE, initClassesPanel(), initSkillBar()

### Community 23 - "Community 23"
Cohesion: 0.15
Nodes (12): devDependencies, eslint, globals, prettier, name, scripts, format, format:check (+4 more)

### Community 24 - "Community 24"
Cohesion: 0.40
Nodes (5): Balance Scaling Formulas, Core Game Loop, Currency Persistence Rules, maxWave Decoupling Design, Prestige System

### Community 25 - "Community 25"
Cohesion: 0.22
Nodes (8): Architectural Patterns, Balance, Core Loop, Currency Persistence (prestige boundary), Design Decisions, graphify, graphify, Idle Clicker — Design Records

### Community 26 - "Community 26"
Cohesion: 0.20
Nodes (4): Hero, AREAS, initMapPanel(), travel (mapPanel)

### Community 57 - "Community 57"
Cohesion: 0.50
Nodes (3): Verify — Idle Web, What NOT to do, What to do

### Community 58 - "Community 58"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 59 - "Community 59"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 60 - "Community 60"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 61 - "Community 61"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 62 - "Community 62"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 69 - "Community 69"
Cohesion: 0.29
Nodes (6): AFFIXES, BOSS_NAMES, BOSS_SPRITES, ENEMY_NAMES, ENEMY_SPRITES, BALANCE

### Community 70 - "Community 70"
Cohesion: 0.29
Nodes (7): CombatDisplay.applyBossVisuals, CombatDisplay.updateEnemyLabel, EnemyInfoPanel.render, enemy, heroAutoAttack, initCombatDisplay, initEnemyInfoPanel

### Community 71 - "Community 71"
Cohesion: 0.33
Nodes (7): heroLevelManager, HeroLevelPanel.update, HeroLevelPanel.updateBar, HeroStats.update, initHeroLevelPanel, initHeroStats, tokenTreeManager

## Knowledge Gaps
- **103 isolated node(s):** `name`, `version`, `type`, `lint`, `lint:fix` (+98 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **37 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GameManager` connect `Game Manager Core` to `Item Box & Slot Locking`, `Community 68`, `Community 69`, `Enchantment & Icons`, `Community 72`, `Quest System`, `Community 12`, `Community 17`, `Community 19`, `Community 22`, `Community 26`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Why does `ClassManager` connect `Class Manager & Abilities` to `Community 72`, `Community 12`, `Community 17`, `Community 19`, `Community 22`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Why does `SkillTreeManager` connect `Enemy Data` to `Community 72`, `Community 17`, `Community 22`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **What connects `name`, `version`, `type` to the rest of the system?**
  _105 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Class & Item System` be split into smaller, more focused modules?**
  _Cohesion score 0.07482993197278912 - nodes in this community are weakly interconnected._
- **Should `Item Box & Slot Locking` be split into smaller, more focused modules?**
  _Cohesion score 0.06502732240437159 - nodes in this community are weakly interconnected._
- **Should `Game Manager Core` be split into smaller, more focused modules?**
  _Cohesion score 0.06707317073170732 - nodes in this community are weakly interconnected._