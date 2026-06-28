import { saveManager } from './core/saveManager.js'
import { upgradeManager } from './core/upgradeManager.js'
import { tokenTreeManager } from './core/tokenTreeManager.js'
import { hero } from './combat/hero.js'
import { enemy } from './combat/enemy.js'
import { heroAutoAttack } from './combat/heroAutoAttack.js'
import { questManager } from './quests/questManager.js'
import { initTabs } from './ui/tabs.js'
import { initCombatDisplay } from './ui/combatDisplay.js'
import { initScrapsDisplay } from './ui/scrapsDisplay.js'
import { initWaveDisplay } from './ui/waveDisplay.js'
import { initGearPanel } from './ui/gearPanel.js'
import { initAnvilButton } from './ui/anvilButton.js'
import { initAutoForge, autoForge } from './ui/autoForge.js'
import { initAutoForgeSettings } from './ui/autoForgeSettings.js'
import { initAscendButton } from './ui/ascendButton.js'
import { initHeroLevelPanel } from './ui/heroLevelPanel.js'
import { initQuestsPanel } from './ui/questsPanel.js'
import { initTokenTreePanel } from './ui/tokenTreePanel.js'
import { initEssencePanel } from './ui/essencePanel.js'
import { initTutorial } from './ui/tutorialOverlay.js'
import { initBossChallengeButton } from './ui/bossChallengeButton.js'
import { initAdminPanel } from './ui/adminPanel.js'
import { initLockpickPanel } from './ui/lockpickPanel.js'
import { initLockpicksDisplay } from './ui/lockpicksDisplay.js'
import { initMapPanel } from './ui/mapPanel.js'
import { itemBox } from './items/itemBox.js'
import { newItemPanel } from './ui/newItemPanel.js'
import { initHeroStats } from './ui/heroStats.js'
import { initSidebarToggle } from './ui/sidebarToggle.js'
import { initGearInfoPanel } from './ui/gearInfoPanel.js'
import { initEnemyInfoPanel } from './ui/enemyInfoPanel.js'
import { gameManager } from './core/gameManager.js'
import { classManager } from './core/classManager.js'
import { equipmentManager } from './items/equipmentManager.js'
import { CLASS_ARMOR_TYPE } from './items/itemData.js'
import { initClassesPanel } from './ui/classesPanel.js'
import { initCombatEffects } from './ui/combatEffects.js'
import { initSkillBar } from './ui/groundPanel.js'
import { initSkillTreePanel } from './ui/skillTreePanel.js'
import { initJourneyPanel } from './ui/journeyPanel.js'

// load save before any UI init so UI reads correct state
saveManager.load()

// inject refs to break circular imports
heroAutoAttack.setEnemy(enemy)
classManager.setEnemy(enemy)
classManager.setHero(hero)

// inject classManager into equipmentManager (avoids circular import)
equipmentManager.setClassManager(classManager)

// wire classManager event subscriptions (raise dead on kill, skeleton clear on prestige)
classManager.init(gameManager)
gameManager.on('essenceChanged', () => classManager.clearSkeletons())

// apply saved upgrades/class to live systems immediately after load
hero.recalculateMaxHp()
heroAutoAttack.start()

// init UI
const tabs = initTabs()
initCombatDisplay()
initScrapsDisplay()
initLockpicksDisplay()
initWaveDisplay()
initGearPanel()
initAnvilButton()
initAutoForge()
initAutoForgeSettings()
initAscendButton()
initHeroStats()
initHeroLevelPanel()
initQuestsPanel(tabs)
initTokenTreePanel()
initEssencePanel()
initBossChallengeButton()
initAdminPanel()
initLockpickPanel()
initMapPanel()
initClassesPanel()
initSkillBar()
initSkillTreePanel()
initJourneyPanel()
initCombatEffects()

// equip intent wired here so newItemPanel has no write dependency on equipmentManager
newItemPanel.onEquipIntent.push((item) => {
  equipmentManager.equip(item)
  gameManager.fireEquipChanged()
})

// items closed without decision go to box; clear box on prestige
newItemPanel.onKept.push((item) => itemBox.add(item))
gameManager.on('essenceChanged', () => {
  itemBox.clearAll()
  newItemPanel.dismiss()
  autoForge.reset()
})

// on boss wipe: enter farm mode, spawn pre-boss wave enemy
hero.on('death', () => {
  if (enemy.isBoss) {
    gameManager.enterFarmMode(gameManager.wave)
    enemy.isBoss = false
    enemy.spawnForWave(gameManager.wave - 1)
  }
})

// class selection affects live systems; recalc bonuses first so setHpBonus is current
classManager.on('classChanged', () => {
  equipmentManager.recalculateBonuses()
  gameManager.fireEquipChanged()
  hero.recalculateMaxHp()
  heroAutoAttack.start()
})

// equipment change → recalc hero max HP (setHpBonus may change)
gameManager.on('equipChanged', () => hero.recalculateMaxHp())

// equipment change → auto-deselect class if its set is no longer complete
gameManager.on('equipChanged', () => {
  const cls = classManager.selectedClass
  if (!cls) return
  if (!equipmentManager.isSetComplete(CLASS_ARMOR_TYPE[cls])) classManager.forceDeselect()
})

// react to upgrade purchases that affect live systems
upgradeManager.on('upgradesChanged', () => {
  hero.recalculateMaxHp()
  heroAutoAttack.start()
})

// token tree purchases that affect live systems
tokenTreeManager.on('treeChanged', () => {
  hero.recalculateMaxHp()
  heroAutoAttack.start()
})

// stat allocation affects live systems
gameManager.on('heroLevelChanged', () => {
  hero.recalculateMaxHp()
  heroAutoAttack.start()
})

initSidebarToggle()
initGearInfoPanel()
initEnemyInfoPanel()

// init game systems
questManager.init()
hero.startRegenTick()
heroAutoAttack.start()
if (gameManager.isBossWave(gameManager.wave)) {
  enemy.spawnBoss(gameManager.wave)
} else {
  enemy.spawnForWave(gameManager.wave)
}
saveManager.startAutoSave()
initTutorial()
