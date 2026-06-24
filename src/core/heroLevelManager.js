import { gameManager } from './gameManager.js'
import { upgradeManager } from './upgradeManager.js'

class HeroLevelManager {
  constructor() {
    this.level = 1
    this.xp = 0
    this.statPoints = 0
    this.stats = { power: 0, vitality: 0, quickness: 0 }
  }

  xpForLevel(lvl) {
    return Math.round(20 * Math.pow(1.18, lvl - 1))
  }

  addXp(amount) {
    const bonus = upgradeManager.getEffect('xpBonus')
    this.xp += amount * (1 + bonus / 100)
    let leveled = false
    while (this.xp >= this.xpForLevel(this.level)) {
      this.xp -= this.xpForLevel(this.level)
      this.level++
      this.statPoints++
      leveled = true
    }
    gameManager.emit('heroLevelChanged')
    return leveled
  }

  allocateStat(stat) {
    if (this.statPoints <= 0 || !(stat in this.stats)) return
    this.stats[stat]++
    this.statPoints--
    gameManager.emit('heroLevelChanged')
  }

  getAttackBonus() {
    return this.stats.power * 4
  }
  getHpBonus() {
    return this.stats.vitality * 12
  }
  getAttackSpeedBonus() {
    return this.stats.quickness * 60
  }

  getSerializableState() {
    return {
      level: this.level,
      xp: this.xp,
      statPoints: this.statPoints,
      stats: { ...this.stats },
    }
  }

  loadState(data) {
    if (!data) return
    if (typeof data.level === 'number') this.level = data.level
    if (typeof data.xp === 'number') this.xp = data.xp
    if (typeof data.statPoints === 'number') this.statPoints = data.statPoints
    if (data.stats) {
      if (typeof data.stats.power === 'number') this.stats.power = data.stats.power
      if (typeof data.stats.vitality === 'number') this.stats.vitality = data.stats.vitality
      if (typeof data.stats.quickness === 'number') this.stats.quickness = data.stats.quickness
    }
  }
}

export const heroLevelManager = new HeroLevelManager()
