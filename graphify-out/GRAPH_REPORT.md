# Graph Report - .  (2026-06-17)

## Corpus Check
- Corpus is ~30,692 words - fits in a single context window. You may not need a graph.

## Summary
- 377 nodes · 738 edges · 28 communities (13 shown, 15 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 34 edges (avg confidence: 0.85)
- Token cost: 9,800 input · 3,200 output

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

## God Nodes (most connected - your core abstractions)
1. `GameManager` - 54 edges
2. `Enemy` - 26 edges
3. `TokenTreeManager` - 25 edges
4. `AutoForge` - 23 edges
5. `UpgradeManager` - 20 edges
6. `EquipmentManager` - 18 edges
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

## Communities (28 total, 15 thin omitted)

### Community 0 - "Enemy Affix & Boss System"
Cohesion: 0.06
Nodes (37): AFFIXES, BOSS_NAMES, BOSS_SPRITES, ENEMY_NAMES, ENEMY_SPRITES, Event Callback UI Pattern, SpeedManager, Boss Wave CSS Animations (+29 more)

### Community 1 - "Item Enchantment & Slot System"
Cohesion: 0.09
Nodes (20): Slot Lock Pattern, applyEnchantment(), ENCHANTMENTS, ItemBox, itemIcons, initAnvilButton(), updateState (anvilButton), _reviewNext (AutoForge) (+12 more)

### Community 2 - "Game State & Prestige Core"
Cohesion: 0.10
Nodes (8): maxWave Decouples Forge Quality from Area, Module Singleton Pattern, GameManager.addScraps, GameManager, TokenTreeManager.buy, generateRandom, getTierForWave, QuestManager.claim

### Community 3 - "Item Generation & Loot"
Cohesion: 0.11
Nodes (18): generate(), generateRandom(), getItemGroup(), getStatKey(), getTierForWave(), ITEM_NAMES, ItemTier, ItemType (+10 more)

### Community 4 - "Save & Persistence"
Cohesion: 0.10
Nodes (12): load(), save(), saveManager, snapshot(), applyEnchantment, EquipmentManager.recalculateBonuses, getItemGroup, QUEST_CHAINS (+4 more)

### Community 5 - "Hero Combat & Stats"
Cohesion: 0.08
Nodes (24): Hero.recalculateMaxHp, Hero.startRegenTick, HeroAutoAttack.setEnemy, HeroAutoAttack.start, HeroAutoAttack._tick, Enemy Ref Injected to Break Circular Import, Event-Driven UI Pattern, Farm Mode (Boss Retry Loop) (+16 more)

### Community 6 - "Token Upgrade Tree"
Cohesion: 0.10
Nodes (9): TOKEN_TREE, TokenTreeManager, buildSVGLines(), initTokenTreePanel(), nodeCenter(), nodeState(), render (tokenTreePanel), renderNode() (+1 more)

### Community 7 - "Wave Progression & Combat Flow"
Cohesion: 0.10
Nodes (21): Enemy Affix System, Enemy._die, Enemy.retryWave, Enemy.spawnBoss, Enemy.spawnChest, Enemy.spawnForWave, Enemy._spawnNext, Enemy._startAttackLoop (+13 more)

### Community 8 - "Forge & Lockpick Automation"
Cohesion: 0.17
Nodes (6): AutoForge Discard Queue Pattern, _autoOpen (LockpickPanel), initLockpickPanel(), LockpickPanel, _resolveSuccess (LockpickPanel), _tryTurn (LockpickPanel)

### Community 9 - "Essence Upgrade System"
Cohesion: 0.18
Nodes (7): UpgradeManager, UPGRADES, Upgrade Shop CSS, initEssencePanel(), render(), initUpgradeShop(), render()

### Community 10 - "AutoForge Engine"
Cohesion: 0.19
Nodes (4): AutoForge, _forge (AutoForge), _shouldDiscard (AutoForge), autoForgeSettings

### Community 14 - "Right Sidebar CSS"
Cohesion: 0.67
Nodes (3): Essence Panel CSS, Right Sidebar (HTML), Token Tree CSS

### Community 15 - "UI Layout & Tier Styling"
Cohesion: 0.67
Nodes (3): New Item Overlay (HTML), Tier CSS Variables, Top Bar (HTML)

## Ambiguous Edges - Review These
- `_resolveSuccess (LockpickPanel)` → `AutoForge Discard Queue Pattern`  [AMBIGUOUS]
  src/ui/lockpickPanel.js · relation: semantically_similar_to

## Knowledge Gaps
- **79 isolated node(s):** `ENEMY_SPRITES`, `ENEMY_NAMES`, `BOSS_SPRITES`, `BOSS_NAMES`, `AFFIXES` (+74 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **15 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `_resolveSuccess (LockpickPanel)` and `AutoForge Discard Queue Pattern`?**
  _Edge tagged AMBIGUOUS (relation: semantically_similar_to) - confidence is low._
- **Why does `GameManager` connect `Game State & Prestige Core` to `Enemy Affix & Boss System`, `Item Enchantment & Slot System`, `Item Generation & Loot`, `Save & Persistence`, `Token Upgrade Tree`, `Essence Upgrade System`?**
  _High betweenness centrality (0.193) - this node is a cross-community bridge._
- **Why does `main.js entry point` connect `Hero Combat & Stats` to `Item Enchantment & Slot System`, `Save & Persistence`, `Wave Progression & Combat Flow`?**
  _High betweenness centrality (0.087) - this node is a cross-community bridge._
- **Why does `Enemy` connect `Enemy Spawn & Scaling` to `Enemy Affix & Boss System`, `Item Generation & Loot`, `Hero Combat & Stats`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **What connects `ENEMY_SPRITES`, `ENEMY_NAMES`, `BOSS_SPRITES` to the rest of the system?**
  _85 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Enemy Affix & Boss System` be split into smaller, more focused modules?**
  _Cohesion score 0.06393442622950819 - nodes in this community are weakly interconnected._
- **Should `Item Enchantment & Slot System` be split into smaller, more focused modules?**
  _Cohesion score 0.09090909090909091 - nodes in this community are weakly interconnected._