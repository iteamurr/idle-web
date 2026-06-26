import { gameManager } from './gameManager.js'
import { seedPrng, getPrngSeed } from './prng.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { questManager } from '../quests/questManager.js'
import { upgradeManager } from './upgradeManager.js'
import { tokenTreeManager } from './tokenTreeManager.js'
import { skillTreeManager } from './skillTreeManager.js'
import { heroLevelManager } from './heroLevelManager.js'
import { classManager } from './classManager.js'

const SAVE_KEY = 'idleClicker_v1'
let _debounceTimer = null

function snapshot() {
  return {
    version: 1,
    game: {
      scraps: gameManager.scraps,
      wave: gameManager.wave,
      maxWave: gameManager.maxWave,
      essence: gameManager.essence,
      ascensions: gameManager.ascensions,
      tokens: gameManager.tokens,
      luckyForgeCharges: gameManager.luckyForgeCharges,
      lockpicks: gameManager.lockpicks,
      prngSeed: getPrngSeed(),
    },
    equipment: equipmentManager.getSerializableState(),
    quests: questManager.getSerializableState(),
    upgrades: upgradeManager.getSerializableState(),
    tokenTree: tokenTreeManager.getSerializableState(),
    skillTree: skillTreeManager.getSerializableState(),
    heroLevel: heroLevelManager.getSerializableState(),
    classData: classManager.getSerializableState(),
  }
}

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot()))
  } catch (e) {
    console.warn('[save] write failed:', e)
  }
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
    if (typeof g.scraps === 'number') gameManager.scraps = g.scraps
    if (typeof g.wave === 'number') gameManager.wave = g.wave
    if (typeof g.essence === 'number') gameManager.essence = g.essence
    if (typeof g.tokens === 'number') gameManager.tokens = g.tokens
    if (typeof g.luckyForgeCharges === 'number') gameManager.luckyForgeCharges = g.luckyForgeCharges
    if (typeof g.lockpicks === 'number') gameManager.lockpicks = g.lockpicks
    if (typeof g.prngSeed === 'number') seedPrng(g.prngSeed)
    gameManager.maxWave = typeof g.maxWave === 'number' ? g.maxWave : gameManager.wave

    equipmentManager.loadState(data.equipment)

    if (data.quests) {
      questManager.loadState(data.quests)
    }

    if (data.upgrades) {
      upgradeManager.loadState(data.upgrades)
    }
    // migration: ascensions didn't exist before; derive from essence + spent
    gameManager.ascensions =
      typeof g.ascensions === 'number'
        ? g.ascensions
        : (g.essence ?? 0) + upgradeManager.getTotalEssenceSpent()

    if (data.heroLevel) {
      heroLevelManager.loadState(data.heroLevel)
    }

    if (data.classData) {
      classManager.loadState(data.classData)
    }

    if (data.skillTree) {
      skillTreeManager.loadState(data.skillTree)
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
  } catch (e) {
    console.warn('[save] load failed:', e)
  }
}

function startAutoSave() {
  gameManager.on('scrapsChanged', scheduleSave)
  gameManager.on('waveChanged', scheduleSave)
  gameManager.on('essenceChanged', scheduleSave)
  gameManager.on('equipChanged', scheduleSave)
  questManager.on('questUpdated', scheduleSave)
  upgradeManager.on('upgradesChanged', scheduleSave)
  tokenTreeManager.on('treeChanged', scheduleSave)
  skillTreeManager.on('treeChanged', scheduleSave)
  gameManager.on('tokensChanged', scheduleSave)
  gameManager.on('heroLevelChanged', scheduleSave)
  classManager.on('classChanged', scheduleSave)
}

function clear() {
  try {
    localStorage.removeItem(SAVE_KEY)
  } catch {}
}

export const saveManager = { load, startAutoSave, clear }
