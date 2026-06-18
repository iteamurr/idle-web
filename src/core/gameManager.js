import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from './upgradeManager.js'
import { tokenTreeManager } from './tokenTreeManager.js'

const BASE_MAX_SCRAPS = 10

class GameManager {
  constructor() {
    this.scraps = 0
    this.wave = 1
    this.maxWave = 1
    this.essence = 0
    this.ascensions = 0
    this.tokens = 0
    this.luckyForgeCharges = 0
    this.farmMode = { active: false, bossWave: 0 }

    // callback arrays — push handlers onto these
    this.onScrapsChanged = []
    this.onWaveChanged = []
    this.onEssenceChanged = []
    this.onEnemyKilled = []
    this.onItemForged = []
    this.onEquipChanged = []
    this.onFarmModeChanged = []
    this.onChestKilled = []
    this.onEnemySpawned = []
    this.lockpicks = 3
    this.onLockpicksChanged = []
    this.onTokensChanged = []
    this.killStreak = 0
    this.onStreakChanged = []
    this.onHeroLevelChanged = []
  }

  get maxScraps() {
    return BASE_MAX_SCRAPS
      + (equipmentManager.maxScrapsBonus ?? 0)
      + upgradeManager.getEffect('scrapCap')
      + tokenTreeManager.getScrapCapBonus()
  }

  get prestigeThreshold() {
    return Math.round(25 * Math.pow(1.45, this.ascensions))
  }

  get canPrestige() {
    return this.wave >= this.prestigeThreshold
  }

  get scrapMultiplier() {
    return 1 + this.essence * 0.1 + tokenTreeManager.getLegacyMultiplierBonus(this.essence)
  }

  addScraps(n) {
    const amount = Math.floor(n * this.scrapMultiplier)
    this.scraps = Math.min(this.maxScraps, this.scraps + amount)
    this._emit(this.onScrapsChanged, this.scraps)
  }

  addScrapsFromKill(n) {
    this.addScraps(n + tokenTreeManager.getSurplusBonus())
  }

  spendScrap() {
    if (this.scraps <= 0) return false
    this.scraps--
    this._emit(this.onScrapsChanged, this.scraps)
    return true
  }

  isBossWave(wave) {
    return wave % 5 === 0
  }

  enterFarmMode(bossWave) {
    this.farmMode = { active: true, bossWave }
    this._emit(this.onFarmModeChanged, this.farmMode)
  }

  exitFarmMode() {
    this.farmMode = { active: false, bossWave: 0 }
    this._emit(this.onFarmModeChanged, this.farmMode)
  }

  setWave(wave) {
    this.wave = wave
    this._emit(this.onWaveChanged, this.wave)
  }

  nextWave() {
    this.wave++
    if (this.wave > this.maxWave) this.maxWave = this.wave
    this._emit(this.onWaveChanged, this.wave)
  }

  getStreakDamageBonus() {
    if (this.killStreak >= 50) return 0.25
    if (this.killStreak >= 20) return 0.15
    if (this.killStreak >= 10) return 0.10
    if (this.killStreak >= 5)  return 0.05
    return 0
  }

  fireEnemyKilled(scrapsEarned) {
    this.killStreak++
    this._emit(this.onStreakChanged, this.killStreak)
    this._emit(this.onEnemyKilled, this.wave, scrapsEarned)
  }

  fireEnemySpawned() {
    this._emit(this.onEnemySpawned)
  }

  fireItemForged() {
    this._emit(this.onItemForged)
  }

  fireEquipChanged() {
    this._emit(this.onEquipChanged)
  }

  fireChestKilled(wave) {
    this._emit(this.onChestKilled, wave)
  }

  addTokens(n) {
    this.tokens += n
    this._emit(this.onTokensChanged, this.tokens)
  }

  spendTokens(n) {
    this.tokens = Math.max(0, this.tokens - n)
    this._emit(this.onTokensChanged, this.tokens)
  }

  fireTokensChanged() {
    this._emit(this.onTokensChanged, this.tokens)
  }

  consumeLuckyForge() {
    if (this.luckyForgeCharges <= 0) return false
    this.luckyForgeCharges--
    this._emit(this.onTokensChanged, this.tokens)
    return true
  }

  spendEssence(n) {
    this.essence = Math.max(0, this.essence - n)
    this._emit(this.onEssenceChanged, this.essence)
  }

  resetStreak() {
    this.killStreak = 0
    this._emit(this.onStreakChanged, 0)
  }

  setScraps(n) {
    this.scraps = Math.min(this.maxScraps, Math.max(0, n))
    this._emit(this.onScrapsChanged, this.scraps)
  }

  addLockpicks(n) {
    this.lockpicks = Math.min(10, this.lockpicks + n)
    this._emit(this.onLockpicksChanged, this.lockpicks)
  }

  spendLockpick() {
    if (this.lockpicks <= 0) return false
    this.lockpicks--
    this._emit(this.onLockpicksChanged, this.lockpicks)
    return true
  }

  prestige() {
    this.exitFarmMode()
    this.essence++
    this.ascensions++
    this.wave = 1 + upgradeManager.getEffect('startWave')
    this.maxWave = this.wave
    this.scraps = upgradeManager.getEffect('startScraps')
    this.lockpicks = 0
    this.killStreak = 0
    equipmentManager.clearAll()
    this._emit(this.onStreakChanged, 0)
    this._emit(this.onEssenceChanged, this.essence)
    this._emit(this.onWaveChanged, this.wave)
    this._emit(this.onScrapsChanged, this.scraps)
    this._emit(this.onLockpicksChanged, this.lockpicks)
    this._emit(this.onEquipChanged)
  }

  _emit(listeners, ...args) {
    for (const fn of listeners) fn(...args)
  }
}

export const gameManager = new GameManager()
