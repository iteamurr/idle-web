import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from './upgradeManager.js'

const BASE_MAX_SCRAPS = 10

class GameManager {
  constructor() {
    this.scraps = 0
    this.wave = 1
    this.essence = 0

    // callback arrays — push handlers onto these
    this.onScrapsChanged = []
    this.onWaveChanged = []
    this.onEssenceChanged = []
    this.onEnemyKilled = []
    this.onItemForged = []
    this.onEquipChanged = []
  }

  get maxScraps() {
    return BASE_MAX_SCRAPS + (equipmentManager.maxScrapsBonus ?? 0) + upgradeManager.getEffect('scrapCap')
  }

  get prestigeThreshold() {
    return Math.round(25 * Math.pow(1.45, this.essence))
  }

  get canPrestige() {
    return this.wave >= this.prestigeThreshold
  }

  get scrapMultiplier() {
    return 1 + this.essence * 0.1
  }

  addScraps(n) {
    const amount = Math.floor(n * this.scrapMultiplier)
    this.scraps = Math.min(this.maxScraps, this.scraps + amount)
    this._emit(this.onScrapsChanged, this.scraps)
  }

  spendScrap() {
    if (this.scraps <= 0) return false
    this.scraps--
    this._emit(this.onScrapsChanged, this.scraps)
    return true
  }

  nextWave() {
    this.wave++
    this._emit(this.onWaveChanged, this.wave)
  }

  fireEnemyKilled(scrapsEarned) {
    this._emit(this.onEnemyKilled, this.wave, scrapsEarned)
  }

  fireItemForged() {
    this._emit(this.onItemForged)
  }

  fireEquipChanged() {
    this._emit(this.onEquipChanged)
  }

  prestige() {
    this.essence++
    this.wave = 1 + upgradeManager.getEffect('startWave')
    this.scraps = upgradeManager.getEffect('startScraps')
    equipmentManager.clearAll()
    this._emit(this.onEssenceChanged, this.essence)
    this._emit(this.onWaveChanged, this.wave)
    this._emit(this.onScrapsChanged, this.scraps)
    this._emit(this.onEquipChanged)
  }

  _emit(listeners, ...args) {
    for (const fn of listeners) fn(...args)
  }
}

export const gameManager = new GameManager()
