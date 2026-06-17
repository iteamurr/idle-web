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

// hero stats panel update — wired here since it reads equipmentManager directly
import { gameManager } from './core/gameManager.js'
import { equipmentManager } from './items/equipmentManager.js'

function initHeroStats() {
  const statAtk   = document.getElementById('statAtk')
  const statDef   = document.getElementById('statDef')
  const statRegen = document.getElementById('statRegen')
  const statBarAtk   = document.getElementById('statBarAtk')
  const statBarDef   = document.getElementById('statBarDef')
  const statBarRegen = document.getElementById('statBarRegen')

  function update() {
    const atk = equipmentManager.attackBonus
    const def = equipmentManager.defenseBonus
    const regen = equipmentManager.hpRegenBonus
    if (statAtk) {
      statAtk.innerHTML = atk > 0
        ? `5 <small style="color:var(--green);font-size:9px">+${atk}</small>`
        : '5'
      if (statBarAtk) statBarAtk.style.width = Math.min(100, 5 + atk) + '%'
    }
    if (statDef) {
      statDef.innerHTML = def > 0
        ? `0 <small style="color:var(--green);font-size:9px">+${def}</small>`
        : '0'
      if (statBarDef) statBarDef.style.width = Math.min(100, def * 2) + '%'
    }
    if (statRegen) {
      statRegen.textContent = `${regen} /s`
      if (statBarRegen) statBarRegen.style.width = Math.min(100, regen * 5) + '%'
    }
  }

  gameManager.onEquipChanged.push(update)
  update()
}

// load save before any UI init so UI reads correct state
saveManager.load()

// apply saved upgrades to live systems immediately after load
hero.recalculateMaxHp()
heroAutoAttack.restart()

// inject enemy into heroAutoAttack here to break the circular import cycle
heroAutoAttack.setEnemy(enemy)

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
initQuestsPanel(tabs)
initTokenTreePanel()
initEssencePanel()
initBossChallengeButton()
initAdminPanel()
initLockpickPanel()
initMapPanel()

// items closed without decision go to box; clear box on prestige
newItemPanel.onKept.push(item => itemBox.add(item))
gameManager.onEssenceChanged.push(() => { itemBox.clearAll(); newItemPanel.dismiss(); autoForge.reset() })

// on boss wipe: enter farm mode, spawn pre-boss wave enemy; always reset streak
hero.onDeath.push(() => {
  gameManager.killStreak = 0
  gameManager._emit(gameManager.onStreakChanged, 0)
  if (enemy.isBoss) {
    gameManager.enterFarmMode(gameManager.wave)
    enemy.isBoss = false
    enemy.spawnForWave(gameManager.wave - 1)
  }
})

// react to upgrade purchases that affect live systems
upgradeManager.onUpgradesChanged.push(() => {
  hero.recalculateMaxHp()
  heroAutoAttack.restart()
})

// token tree purchases that affect live systems
tokenTreeManager.onTreeChanged.push(() => {
  hero.recalculateMaxHp()
  heroAutoAttack.restart()
})

// token count display in top bar
const tokensTopCount = document.getElementById('tokensTopCount')
function updateTokensDisplay(n) {
  if (tokensTopCount) tokensTopCount.textContent = n ?? gameManager.tokens
}
gameManager.onTokensChanged.push(updateTokensDisplay)
updateTokensDisplay()

// chip click → toggle right sidebar panels
const tokenChip   = document.getElementById('tokenChip')
const essenceChip = document.getElementById('essenceChip')
const tokenPanel  = document.getElementById('tokenPanel')
const essencePanel = document.getElementById('essencePanel')

function togglePanel(showEl, hideEl, chip, otherChip) {
  const isOpen = showEl.classList.contains('show')
  hideEl.classList.remove('show')
  otherChip?.classList.remove('active')
  if (isOpen) {
    showEl.classList.remove('show')
    chip.classList.remove('active')
  } else {
    showEl.classList.add('show')
    chip.classList.add('active')
  }
}

if (tokenChip && tokenPanel) {
  tokenChip.addEventListener('click', () => togglePanel(tokenPanel, essencePanel, tokenChip, essenceChip))
}
if (essenceChip && essencePanel) {
  essenceChip.addEventListener('click', () => togglePanel(essencePanel, tokenPanel, essenceChip, tokenChip))
}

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
