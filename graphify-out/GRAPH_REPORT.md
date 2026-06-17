# Graph Report - idle-web  (2026-06-17)

## Corpus Check
- 55 files · ~30,755 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 488 nodes · 850 edges · 43 communities (25 shown, 18 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `fd9bffa6`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- [[_COMMUNITY_Enemy Affix & Boss System|Enemy Affix & Boss System]]
- [[_COMMUNITY_Item Enchantment & Slot System|Item Enchantment & Slot System]]
- [[_COMMUNITY_Game State & Prestige Core|Game State & Prestige Core]]
- [[_COMMUNITY_Item Generation & Loot|Item Generation & Loot]]
- [[_COMMUNITY_Save & Persistence|Save & Persistence]]
- [[_COMMUNITY_Hero Combat & Stats|Hero Combat & Stats]]
- [[_COMMUNITY_Token Upgrade Tree|Token Upgrade Tree]]
- [[_COMMUNITY_Wave Progression & Combat Flow|Wave Progression & Combat Flow]]
- [[_COMMUNITY_Forge & Lockpick Automation|Forge & Lockpick Automation]]
- [[_COMMUNITY_Essence Upgrade System|Essence Upgrade System]]
- [[_COMMUNITY_AutoForge Engine|AutoForge Engine]]
- [[_COMMUNITY_Enemy Spawn & Scaling|Enemy Spawn & Scaling]]
- [[_COMMUNITY_Hero Entity|Hero Entity]]
- [[_COMMUNITY_Hero Attack Loop|Hero Attack Loop]]
- [[_COMMUNITY_Right Sidebar CSS|Right Sidebar CSS]]
- [[_COMMUNITY_UI Layout & Tier Styling|UI Layout & Tier Styling]]
- [[_COMMUNITY_Scrap Multiplier Chain|Scrap Multiplier Chain]]
- [[_COMMUNITY_Forge Bar UI|Forge Bar UI]]
- [[_COMMUNITY_App Entry Point|App Entry Point]]
- [[_COMMUNITY_Upgrade Purchase|Upgrade Purchase]]
- [[_COMMUNITY_Admin Panel|Admin Panel]]
- [[_COMMUNITY_Combat Area DOM|Combat Area DOM]]
- [[_COMMUNITY_Lockpick Sidebar DOM|Lockpick Sidebar DOM]]
- [[_COMMUNITY_Tab Bar DOM|Tab Bar DOM]]
- [[_COMMUNITY_Equipment Equip|Equipment Equip]]
- [[_COMMUNITY_Item Icon Map|Item Icon Map]]
- [[_COMMUNITY_Hero Stats Init|Hero Stats Init]]
- [[_COMMUNITY_Quest Progress|Quest Progress]]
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
- [[_COMMUNITY_Community 40|Community 40]]
- [[_COMMUNITY_Community 41|Community 41]]
- [[_COMMUNITY_Community 42|Community 42]]

## God Nodes (most connected - your core abstractions)
1. `GameManager` - 61 edges
2. `Enemy` - 26 edges
3. `TokenTreeManager` - 25 edges
4. `AutoForge` - 23 edges
5. `EquipmentManager` - 21 edges
6. `UpgradeManager` - 20 edges
7. `QuestManager` - 18 edges
8. `LockpickPanel` - 18 edges
9. `Hero` - 15 edges
10. `NewItemPanel` - 15 edges

## Surprising Connections (you probably didn't know these)
- `initWaveDisplay()` --shares_data_with--> `Boss Wave CSS Animations`  [INFERRED]
  src/ui/waveDisplay.js → index.html
- `initUpgradeShop()` --shares_data_with--> `Upgrade Shop CSS`  [INFERRED]
  src/ui/upgradeShop.js → index.html
- `initWaveDisplay()` --references--> `Farm Mode Banner DOM element`  [EXTRACTED]
  src/ui/waveDisplay.js → index.html
- `initWaveDisplay()` --references--> `Wave Chip DOM element`  [EXTRACTED]
  src/ui/waveDisplay.js → index.html
- `UpgradeManager` --semantically_similar_to--> `TokenTreeManager`  [INFERRED] [semantically similar]
  src/core/upgradeManager.js → src/core/tokenTreeManager.js

## Import Cycles
- 3-file cycle: `src/core/gameManager.js -> src/items/equipmentManager.js -> src/items/itemData.js -> src/core/gameManager.js`

## Hyperedges (group relationships)
- **Core Combat Loop: Hero attacks Enemy, Enemy attacks Hero, die triggers rewards** — combat_heroautoattack_tick, combat_enemy_start_attack_loop, combat_enemy_die, combat_hero_die, core_gamemanager_fire_enemy_killed [INFERRED 0.95]
- **Persistence System: SaveManager snapshots all manager states** — core_savemanager_savemanager, core_gamemanager_gamemanager, items_equipmentmanager_equipmentmanager, quests_questmanager_questmanager, core_upgrademanager_upgrademanager, core_tokentreemanager_tokentreemanager [EXTRACTED 1.00]
- **Upgrade Effects: UpgradeManager and TokenTreeManager both feed HeroAutoAttack and Hero stats** — core_upgrademanager_upgrademanager, core_tokentreemanager_tokentreemanager, combat_heroautoattack_tick, combat_hero_recalculate_max_hp, core_gamemanager_max_scraps [INFERRED 0.95]
- **Forge Flow: AnvilButton → NewItemPanel → GearPanel/EquipmentManager** — ui_anvilbutton_initanvilbutton, ui_newitempanel_newitempanel, ui_gearpanel_initgearpanel, ui_forgestate_forgestate [EXTRACTED 0.95]
- **AutoForge Pipeline: AutoForge → Settings → NewItemPanel → Queue** — ui_autoforge_autoforge, ui_autoforgesettings_autoforgesettings, ui_newitempanel_newitempanel, ui_autoforge_reviewnext [EXTRACTED 0.95]
- **Chest Resolution: LockpickPanel → isAutoOpen → itemBox/NewItemPanel** — ui_lockpickpanel_lockpickpanel, ui_lockpicksdisplay_isautoopen, ui_lockpickpanel_resolvesuccess, ui_newitempanel_show [EXTRACTED 0.90]
- **Event-Subscriber UI Pattern** — ui_upgradeshop_initupgradeshop, ui_wavedisplay_initwavedisplay, index_html_wave_chip [INFERRED 0.85]
- **HTML DOM Structure as UI Skeleton** — index_html_top_bar, index_html_combat_area, index_html_forge_bar, index_html_tab_bar, index_html_overlay [EXTRACTED 0.95]

## Communities (43 total, 18 thin omitted)

### Community 0 - "Enemy Affix & Boss System"
Cohesion: 0.07
Nodes (30): AFFIXES, BOSS_NAMES, BOSS_SPRITES, ENEMY_NAMES, ENEMY_SPRITES, SpeedManager, EquipmentManager, tabs (+22 more)

### Community 1 - "Item Enchantment & Slot System"
Cohesion: 0.08
Nodes (32): Slot Lock Pattern, applyEnchantment(), ENCHANTMENTS, generate(), getItemGroup(), getStatKey(), ITEM_NAMES, ItemTier (+24 more)

### Community 2 - "Game State & Prestige Core"
Cohesion: 0.09
Nodes (8): maxWave Decouples Forge Quality from Area, Module Singleton Pattern, GameManager.addScraps, GameManager, TokenTreeManager.buy, generateRandom, getTierForWave, QuestManager.claim

### Community 4 - "Save & Persistence"
Cohesion: 0.16
Nodes (5): QuestManager, initQuestsPanel(), renderCard(), rewardLabel(), initTabs()

### Community 5 - "Hero Combat & Stats"
Cohesion: 0.07
Nodes (28): Enemy Affix System, Enemy.retryWave, Enemy.spawnBoss, Enemy.spawnForWave, Enemy._spawnNext, Enemy._startAttackLoop, Enemy._startRegenTick, Enemy.travelToWave (+20 more)

### Community 6 - "Token Upgrade Tree"
Cohesion: 0.10
Nodes (9): TOKEN_TREE, TokenTreeManager, buildSVGLines(), initTokenTreePanel(), nodeCenter(), nodeState(), render (tokenTreePanel), renderNode() (+1 more)

### Community 7 - "Wave Progression & Combat Flow"
Cohesion: 0.20
Nodes (10): Enemy._die, Enemy.spawnChest, Hero.restore, GameManager.addScrapsFromKill, GameManager.exitFarmMode, GameManager.fireChestKilled, GameManager.fireEnemyKilled, GameManager.killStreak (+2 more)

### Community 8 - "Forge & Lockpick Automation"
Cohesion: 0.20
Nodes (5): AutoForge Discard Queue Pattern, _autoOpen (LockpickPanel), LockpickPanel, _resolveSuccess (LockpickPanel), _tryTurn (LockpickPanel)

### Community 9 - "Essence Upgrade System"
Cohesion: 0.09
Nodes (18): load(), save(), snapshot(), UpgradeManager, UPGRADES, Boss Wave CSS Animations, Farm Mode Banner DOM element, Upgrade Shop CSS (+10 more)

### Community 10 - "AutoForge Engine"
Cohesion: 0.19
Nodes (3): generateRandom(), getTierForWave(), AutoForge

### Community 13 - "Hero Attack Loop"
Cohesion: 0.13
Nodes (10): Hero.recalculateMaxHp, HeroAutoAttack, Prestige / Ascension System, GameManager.maxScraps (computed), GameManager.prestige, TokenTreeManager.getAttackSpeedBonus, TokenTreeManager.getHpBonus, TokenTreeManager.getScrapCapBonus (+2 more)

### Community 14 - "Right Sidebar CSS"
Cohesion: 0.67
Nodes (3): Essence Panel CSS, Right Sidebar (HTML), Token Tree CSS

### Community 15 - "UI Layout & Tier Styling"
Cohesion: 0.67
Nodes (3): New Item Overlay (HTML), Tier CSS Variables, Top Bar (HTML)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (28): Architectural Patterns, Area Map, Balance Reference, Combat, Core Game Loop, Currency Persistence Summary, Equipment, Essence Upgrades (+20 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (23): For /graphify add and --watch, For /graphify query, For the commit hook and native CLAUDE.md integration, For --update and --cluster-only, /graphify, Honesty Rules, Interpreter guard for subcommands, Part A - Structural extraction for code files (+15 more)

### Community 30 - "Community 30"
Cohesion: 0.22
Nodes (8): graphify reference: extra exports and benchmark, Step 6b - Wiki (only if --wiki flag), Step 7 - Neo4j export (only if --neo4j or --neo4j-push flag), Step 7a - FalkorDB export (only if --falkordb or --falkordb-push flag), Step 7b - SVG export (only if --svg flag), Step 7c - GraphML export (only if --graphml flag), Step 7d - MCP server (only if --mcp flag), Step 8 - Token reduction benchmark (only if total_words > 5000)

### Community 31 - "Community 31"
Cohesion: 0.29
Nodes (6): Available singletons, Canonical UI module pattern, Event arrays on gameManager, Rules, Scaffold Module — Idle Web, Wiring a new module

### Community 32 - "Community 32"
Cohesion: 0.33
Nodes (5): For /graphify explain, For /graphify path, graphify reference: query, path, explain, Step 0 — Constrained query expansion (REQUIRED before traversal), Step 1 — Traversal

### Community 33 - "Community 33"
Cohesion: 0.40
Nodes (4): Balance Check — Idle Web, Core formulas, Example usage, When to use

### Community 34 - "Community 34"
Cohesion: 0.50
Nodes (5): Event Callback UI Pattern, applyBossVisuals, initCombatDisplay(), updateEnemyAffix, updateEnemyLabel

### Community 35 - "Community 35"
Cohesion: 0.50
Nodes (3): For /graphify add, For --watch, graphify reference: add a URL and watch a folder

### Community 36 - "Community 36"
Cohesion: 0.50
Nodes (3): For git commit hook, For native CLAUDE.md integration, graphify reference: commit hook and native CLAUDE.md integration

### Community 37 - "Community 37"
Cohesion: 0.50
Nodes (3): For --cluster-only, For --update (incremental re-extraction), graphify reference: incremental update and cluster-only

### Community 38 - "Community 38"
Cohesion: 0.50
Nodes (3): Run — Idle Web, Steps, Stopping the server

### Community 39 - "Community 39"
Cohesion: 0.50
Nodes (3): Verify — Idle Web, What NOT to do, What to do

## Ambiguous Edges - Review These
- `_resolveSuccess (LockpickPanel)` → `AutoForge Discard Queue Pattern`  [AMBIGUOUS]
  src/ui/lockpickPanel.js · relation: semantically_similar_to

## Knowledge Gaps
- **149 isolated node(s):** `ENEMY_SPRITES`, `ENEMY_NAMES`, `BOSS_SPRITES`, `BOSS_NAMES`, `AFFIXES` (+144 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `_resolveSuccess (LockpickPanel)` and `AutoForge Discard Queue Pattern`?**
  _Edge tagged AMBIGUOUS (relation: semantically_similar_to) - confidence is low._
- **Why does `GameManager` connect `Game State & Prestige Core` to `Enemy Affix & Boss System`, `Essence Upgrade System`, `Token Upgrade Tree`, `Item Enchantment & Slot System`?**
  _High betweenness centrality (0.130) - this node is a cross-community bridge._
- **Why does `main.js entry point` connect `Hero Combat & Stats` to `Hero Attack Loop`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Why does `Enemy` connect `Enemy Spawn & Scaling` to `Enemy Affix & Boss System`, `Hero Combat & Stats`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **What connects `ENEMY_SPRITES`, `ENEMY_NAMES`, `BOSS_SPRITES` to the rest of the system?**
  _155 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Enemy Affix & Boss System` be split into smaller, more focused modules?**
  _Cohesion score 0.07244843997884717 - nodes in this community are weakly interconnected._
- **Should `Item Enchantment & Slot System` be split into smaller, more focused modules?**
  _Cohesion score 0.07781649245063879 - nodes in this community are weakly interconnected._