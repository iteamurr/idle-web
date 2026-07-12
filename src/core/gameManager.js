import { equipmentManager } from '../items/equipmentManager.js'
import { rollTierForForgeLevel } from '../items/itemData.js'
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
    this.forgeLevel = 1
    this.pityCounter = 0
    this.tokens = 0
    this.luckyForgeCharges = 0
    this.farmMode = { active: false, bossWave: 0 }
    this.lockpicks = 3
  }

  get maxScraps() {
    return BASE_MAX_SCRAPS + (equipmentManager.maxScrapsBonus ?? 0)
  }

  get forgeUpgradeCost() {
    return Math.round(
      BALANCE.FORGE_LEVEL_COST_BASE * Math.pow(BALANCE.FORGE_LEVEL_COST_EXP, this.forgeLevel)
    )
  }

  purchaseForgeUpgrade() {
    const cost = this.forgeUpgradeCost
    if (this.scraps < cost) return false
    this.scraps -= cost
    this.forgeLevel++
    this.emit('scrapsChanged', this.scraps)
    this.emit('forgeLevelChanged', this.forgeLevel)
    return true
  }

  rollForgeTier() {
    let tier = rollTierForForgeLevel(this.forgeLevel)
    if (tier === 'D') {
      this.pityCounter++
      if (this.pityCounter >= BALANCE.FORGE_PITY_LIMIT) {
        this.pityCounter = 0
        tier = rollTierForForgeLevel(this.forgeLevel, { excludeD: true })
      }
    } else {
      this.pityCounter = 0
    }
    return tier
  }

  addScraps(n) {
    this.scraps = Math.min(this.maxScraps, this.scraps + Math.floor(n))
    this.emit('scrapsChanged', this.scraps)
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

  fireEnemyKilled(scrapsEarned) {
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

  consumeLuckyForge() {
    if (this.luckyForgeCharges <= 0) return false
    this.luckyForgeCharges--
    this.emit('tokensChanged', this.tokens)
    return true
  }

  addEssence(n) {
    this.essence += n
    this.emit('essenceChanged', this.essence)
  }

  spendEssence(n) {
    this.essence = Math.max(0, this.essence - n)
    this.emit('essenceChanged', this.essence)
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
}

export const gameManager = new GameManager()
