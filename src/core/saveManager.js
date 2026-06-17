import { gameManager } from './gameManager.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { questManager } from '../quests/questManager.js'
import { upgradeManager } from './upgradeManager.js'
import { tokenTreeManager } from './tokenTreeManager.js'

const SAVE_KEY = 'idleClicker_v1'
let _debounceTimer = null

function snapshot() {
  return {
    version: 1,
    game: {
      scraps:            gameManager.scraps,
      wave:              gameManager.wave,
      maxWave:           gameManager.maxWave,
      essence:           gameManager.essence,
      tokens:            gameManager.tokens,
      luckyForgeCharges: gameManager.luckyForgeCharges,
    },
    equipment: {
      slots: { ...equipmentManager._slots },
    },
    quests:     questManager.getSerializableState(),
    upgrades:   upgradeManager.getSerializableState(),
    tokenTree:  tokenTreeManager.getSerializableState(),
  }
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot()))
  } catch (_) {}
}

function scheduleSave() {
  clearTimeout(_debounceTimer)
  _debounceTimer = setTimeout(save, 300)
}

function load() {
  try {
    const raw = localStorage.getItem(SAVE_KEY)
    if (!raw) return

    const data = JSON.parse(raw)
    if (!data || data.version !== 1) return

    const g = data.game
    if (typeof g.scraps            === 'number') gameManager.scraps            = g.scraps
    if (typeof g.wave              === 'number') gameManager.wave              = g.wave
    if (typeof g.essence           === 'number') gameManager.essence           = g.essence
    if (typeof g.tokens            === 'number') gameManager.tokens            = g.tokens
    if (typeof g.luckyForgeCharges === 'number') gameManager.luckyForgeCharges = g.luckyForgeCharges
    gameManager.maxWave = typeof g.maxWave === 'number' ? g.maxWave : gameManager.wave

    if (data.equipment?.slots) {
      for (const [type, item] of Object.entries(data.equipment.slots)) {
        equipmentManager._slots[type] = item ?? null
      }
      equipmentManager.recalculateBonuses()
    }

    if (data.quests) {
      questManager.loadState(data.quests)
    }

    if (data.upgrades) {
      upgradeManager.loadState(data.upgrades)
    }

    if (data.tokenTree) {
      tokenTreeManager.loadState(data.tokenTree)
    } else if (data.tokenShop) {
      // migrate old tokenShop save data
      const levels = data.tokenShop.levels ?? {}
      tokenTreeManager.loadState({
        purchased: [],
        vaultLevel: levels.vault ?? 0,
        toughnessLevel: levels.toughness ?? 0,
      })
    }
  } catch (_) {}
}

function startAutoSave() {
  gameManager.onScrapsChanged.push(scheduleSave)
  gameManager.onWaveChanged.push(scheduleSave)
  gameManager.onEssenceChanged.push(scheduleSave)
  gameManager.onEquipChanged.push(scheduleSave)
  questManager.onQuestUpdated.push(scheduleSave)
  upgradeManager.onUpgradesChanged.push(scheduleSave)
  tokenTreeManager.onTreeChanged.push(scheduleSave)
  gameManager.onTokensChanged.push(scheduleSave)
}

function clear() {
  try { localStorage.removeItem(SAVE_KEY) } catch (_) {}
}

export const saveManager = { load, startAutoSave, clear }
