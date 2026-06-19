import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from './upgradeManager.js'
import { tokenTreeManager } from './tokenTreeManager.js'
import { EventEmitter } from './eventEmitter.js'
import { BALANCE } from './balance.js'

const BASE_MAX_SCRAPS = 10

class GameManager extends EventEmitter {
  constructor() {
    super()
    this.scraps = 0
    this.wave = 1
    this.maxWave = 1
    this.essence = 0
    this.ascensions = 0
    this.tokens = 0
    this.luckyForgeCharges = 0
    this.farmMode = { active: false, bossWave: 0 }
    this.lockpicks = 3
    this.killStreak = 0
  }

  get maxScraps() {
    return (
      BASE_MAX_SCRAPS +
      (equipmentManager.maxScrapsBonus ?? 0) +
      upgradeManager.getEffect('scrapCap') +
      tokenTreeManager.getScrapCapBonus()
    )
  }

  get prestigeThreshold() {
    return Math.round(BALANCE.PRESTIGE_BASE * Math.pow(BALANCE.PRESTIGE_EXP, this.ascensions))
  }

  get canPrestige() {
    return this.wave >= this.prestigeThreshold
  }

  get scrapMultiplier() {
    return (
      1 +
      this.essence * BALANCE.ESSENCE_SCRAP_BONUS +
      tokenTreeManager.getLegacyMultiplierBonus(this.essence)
    )
  }

  addScraps(n) {
    const amount = Math.floor(n * this.scrapMultiplier)
    this.scraps = Math.min(this.maxScraps, this.scraps + amount)
    this.emit('scrapsChanged', this.scraps)
  }

  addScrapsFromKill(n) {
    this.addScraps(n + tokenTreeManager.getSurplusBonus())
  }

  spendScrap() {
    if (this.scraps <= 0) return false
    this.scraps--
    this.emit('scrapsChanged', this.scraps)
    return true
  }

  isBossWave(wave) {
    return wave % 5 === 0
  }

  enterFarmMode(bossWave) {
    this.farmMode = { active: true, bossWave }
    this.emit('farmModeChanged', this.farmMode)
  }

  exitFarmMode() {
    this.farmMode = { active: false, bossWave: 0 }
    this.emit('farmModeChanged', this.farmMode)
  }

  setWave(wave) {
    this.wave = wave
    this.emit('waveChanged', this.wave)
  }

  nextWave() {
    this.wave++
    if (this.wave > this.maxWave) this.maxWave = this.wave
    this.emit('waveChanged', this.wave)
  }

  getStreakDamageBonus() {
    if (this.killStreak >= 50) return 0.25
    if (this.killStreak >= 20) return 0.15
    if (this.killStreak >= 10) return 0.1
    if (this.killStreak >= 5) return 0.05
    return 0
  }

  fireEnemyKilled(scrapsEarned) {
    this.killStreak++
    this.emit('streakChanged', this.killStreak)
    this.emit('enemyKilled', this.wave, scrapsEarned)
  }

  fireEnemySpawned() {
    this.emit('enemySpawned')
  }

  fireItemForged() {
    this.emit('itemForged')
  }

  fireEquipChanged() {
    this.emit('equipChanged')
  }

  fireChestKilled(wave) {
    this.emit('chestKilled', wave)
  }

  addTokens(n) {
    this.tokens += n
    this.emit('tokensChanged', this.tokens)
  }

  spendTokens(n) {
    this.tokens = Math.max(0, this.tokens - n)
    this.emit('tokensChanged', this.tokens)
  }

  fireTokensChanged() {
    this.emit('tokensChanged', this.tokens)
  }

  consumeLuckyForge() {
    if (this.luckyForgeCharges <= 0) return false
    this.luckyForgeCharges--
    this.emit('tokensChanged', this.tokens)
    return true
  }

  spendEssence(n) {
    this.essence = Math.max(0, this.essence - n)
    this.emit('essenceChanged', this.essence)
  }

  resetStreak() {
    this.killStreak = 0
    this.emit('streakChanged', 0)
  }

  setScraps(n) {
    this.scraps = Math.min(this.maxScraps, Math.max(0, n))
    this.emit('scrapsChanged', this.scraps)
  }

  addLockpicks(n) {
    this.lockpicks = Math.min(10, this.lockpicks + n)
    this.emit('lockpicksChanged', this.lockpicks)
  }

  spendLockpick() {
    if (this.lockpicks <= 0) return false
    this.lockpicks--
    this.emit('lockpicksChanged', this.lockpicks)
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
    this.emit('streakChanged', 0)
    this.emit('essenceChanged', this.essence)
    this.emit('waveChanged', this.wave)
    this.emit('scrapsChanged', this.scraps)
    this.emit('lockpicksChanged', this.lockpicks)
    this.emit('equipChanged')
  }
}

export const gameManager = new GameManager()
