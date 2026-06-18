# Graph Report - .  (2026-06-19)

## Corpus Check
- Corpus is ~33,608 words - fits in a single context window. You may not need a graph.

## Summary
- 530 nodes · 1005 edges · 58 communities (22 shown, 36 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 10 edges (avg confidence: 0.6)
- Token cost: 0 input · 0 output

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

## God Nodes (most connected - your core abstractions)
1. `GameManager` - 61 edges
2. `ClassManager` - 33 edges
3. `Enemy` - 26 edges
4. `TokenTreeManager` - 24 edges
5. `EquipmentManager` - 23 edges
6. `UpgradeManager` - 19 edges
7. `HeroLevelManager` - 17 edges
8. `Hero` - 16 edges
9. `AutoForge` - 16 edges
10. `LockpickPanel` - 16 edges

## Surprising Connections (you probably didn't know these)
- `TokenTreeManager.buy` --calls--> `GameManager`  [EXTRACTED]
  /Users/iteamurr/projects/idle-web/src/core/tokenTreeManager.js → src/core/gameManager.js
- `forgeState` --implements--> `Slot Lock Pattern`  [INFERRED]
  src/ui/forgeState.js → /Users/iteamurr/projects/idle-web/src/ui/forgeState.js
- `initMapPanel()` --calls--> `travel (mapPanel)`  [EXTRACTED]
  src/ui/mapPanel.js → /Users/iteamurr/projects/idle-web/src/ui/mapPanel.js
- `render (tokenTreePanel)` --calls--> `buildSVGLines()`  [EXTRACTED]
  /Users/iteamurr/projects/idle-web/src/ui/tokenTreePanel.js → src/ui/tokenTreePanel.js
- `initTokenTreePanel()` --calls--> `render (tokenTreePanel)`  [EXTRACTED]
  src/ui/tokenTreePanel.js → /Users/iteamurr/projects/idle-web/src/ui/tokenTreePanel.js

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Graphify Reference Sub-documents** — graphify_query_flow, graphify_update_flow, graphify_extraction_spec, graphify_exports, graphify_add_watch, graphify_hooks, graphify_github_merge, graphify_transcribe [EXTRACTED 1.00]
- **Phone Frame UI Components** — index_html_combat_area, index_html_tab_system, index_html_forge_bar, index_html_ability_bar, index_html_lp_sidebar [EXTRACTED 1.00]
- **Core Game Design Decisions** — claude_md_prestige_system, claude_md_max_wave_decoupling, claude_md_currency_persistence, claude_md_balance_table, claude_md_singleton_pattern [EXTRACTED 1.00]

## Communities (58 total, 36 thin omitted)

### Community 0 - "Forge & Ascend UI"
Cohesion: 0.06
Nodes (58): AscendButton.update, AscendButton.updateEssence, AutoForge, AutoForge._forge, autoForgeSettings, AutoForge._shouldDiscard, CombatDisplay.applyBossVisuals, CombatDisplay.updateEnemyLabel (+50 more)

### Community 1 - "Class & Item System"
Cohesion: 0.07
Nodes (47): initAdminPanel(), AFFIXES (enemy modifiers), initAnvilButton(), CLASS_ARMOR_TYPE, CLASS_DEFS (warrior/rogue/deathknight), ClassManager, ClassManager._raiseSkeleton(), classManager (singleton) (+39 more)

### Community 2 - "Item Box & Slot Locking"
Cohesion: 0.07
Nodes (21): Slot Lock Pattern, ItemBox, ARMOR_SLOTS, ARMOR_TYPES, generate(), generateRandom(), getItemGroup(), getStatKey() (+13 more)

### Community 4 - "Enchantment & Icons"
Cohesion: 0.11
Nodes (19): applyEnchantment(), ENCHANTMENTS, getIcon(), itemIcons, enchEffect(), initGearInfoPanel(), openGearInfoPopup(), render() (+11 more)

### Community 6 - "Token Tree"
Cohesion: 0.10
Nodes (9): TOKEN_TREE, TokenTreeManager, buildSVGLines(), initTokenTreePanel(), nodeCenter(), nodeState(), render (tokenTreePanel), renderNode() (+1 more)

### Community 7 - "App Entry & UI Init"
Cohesion: 0.13
Nodes (15): tabs, initAdminPanel(), initAnvilButton(), initAscendButton(), initAutoForge(), autoForgeSettings, initAutoForgeSettings(), initBossChallengeButton() (+7 more)

### Community 9 - "Quest System"
Cohesion: 0.16
Nodes (5): QuestManager, initQuestsPanel(), renderCard(), rewardLabel(), initTabs()

### Community 11 - "Enemy Data"
Cohesion: 0.24
Nodes (6): AFFIXES, BOSS_NAMES, BOSS_SPRITES, ENEMY_NAMES, ENEMY_SPRITES, SpeedManager

### Community 12 - "Community 12"
Cohesion: 0.16
Nodes (3): HeroLevelManager, initHeroLevelPanel(), STAT_DEFS

### Community 13 - "Community 13"
Cohesion: 0.23
Nodes (3): UPGRADES, initEssencePanel(), initHeroStats()

### Community 14 - "Community 14"
Cohesion: 0.17
Nodes (12): Graphify Add URL / Watch Folder, AST Structural Extraction, Graphify Export Options, Extraction Subagent Spec, Graphify GitHub Clone & Merge, Graphify Git Hook Integration, Graphify Build Pipeline, Graphify Query / Path / Explain (+4 more)

### Community 15 - "Community 15"
Cohesion: 0.18
Nodes (12): index.html (Main Game Entry), Ability Bar UI, Admin Panel UI, Class Visual Sprites (Warrior/Rogue/DK), Combat Area DOM, Forge Bar UI, Lockpick Sidebar UI, src/main.js Module Entry (+4 more)

### Community 19 - "Community 19"
Cohesion: 0.24
Nodes (5): CLASS_DEFS, CLASS_ARMOR_TYPE, initAbilityBar(), initClassesPanel(), initCombatEffects()

### Community 20 - "Community 20"
Cohesion: 0.22
Nodes (9): _buildStats, CLASS_ARMOR_TYPE, CLASS_DEFS, classManager, ClassesPanel.render, CombatEffects.syncShield, CombatEffects.syncSkeletons, initAbilityBar (+1 more)

### Community 22 - "Community 22"
Cohesion: 0.29
Nodes (3): save(), saveManager, snapshot()

### Community 24 - "Community 24"
Cohesion: 0.40
Nodes (5): Balance Scaling Formulas, Core Game Loop, Currency Persistence Rules, maxWave Decoupling Design, Prestige System

### Community 25 - "Community 25"
Cohesion: 0.50
Nodes (3): AREAS, initMapPanel(), travel (mapPanel)

## Knowledge Gaps
- **35 isolated node(s):** `ENEMY_SPRITES`, `ENEMY_NAMES`, `BOSS_SPRITES`, `BOSS_NAMES`, `AFFIXES` (+30 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **36 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GameManager` connect `Game Manager Core` to `Item Box & Slot Locking`, `Enchantment & Icons`, `Token Tree`, `App Entry & UI Init`, `Enemy Data`, `Community 12`, `Community 13`, `Community 19`, `Community 22`, `Community 25`, `Community 26`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `ClassManager` connect `Class Manager & Abilities` to `Community 19`, `Enemy Data`, `Community 22`, `App Entry & UI Init`?**
  _High betweenness centrality (0.063) - this node is a cross-community bridge._
- **Why does `Enemy` connect `Enemy Combat` to `Item Box & Slot Locking`, `App Entry & UI Init`, `Enemy Data`, `Community 25`, `Community 26`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **What connects `ENEMY_SPRITES`, `ENEMY_NAMES`, `BOSS_SPRITES` to the rest of the system?**
  _37 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Forge & Ascend UI` be split into smaller, more focused modules?**
  _Cohesion score 0.056866303690260134 - nodes in this community are weakly interconnected._
- **Should `Class & Item System` be split into smaller, more focused modules?**
  _Cohesion score 0.07482993197278912 - nodes in this community are weakly interconnected._
- **Should `Item Box & Slot Locking` be split into smaller, more focused modules?**
  _Cohesion score 0.07493061979648474 - nodes in this community are weakly interconnected._