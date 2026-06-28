import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from '../core/upgradeManager.js'
import { tokenTreeManager } from '../core/tokenTreeManager.js'
import { speedManager } from '../core/speedManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
import { classManager } from '../core/classManager.js'
import { EventEmitter } from '../core/eventEmitter.js'
import { gameManager } from '../core/gameManager.js'
import { BALANCE } from '../core/balance.js'

const BASE_MAX_HP = 60

class Hero extends EventEmitter {
  constructor() {
    super()
    this.hp = BASE_MAX_HP
    this.maxHp = BASE_MAX_HP
    this._regenTimer = null
  }

  recalculateMaxHp() {
    const ascMult = 1 + gameManager.ascensions * BALANCE.ASCENSION_STAT_BONUS
    this.maxHp =
      Math.round(BASE_MAX_HP * ascMult) +
      upgradeManager.getEffect('heroHp') +
      tokenTreeManager.getHpBonus() +
      heroLevelManager.getHpBonus() +
      classManager.getHpBonus() +
      equipmentManager.setHpBonus
    this.maxHp = Math.max(1, this.maxHp)
    this.hp = Math.min(this.hp, this.maxHp)
    this.emit('hpChanged', this.hp, this.maxHp)
  }

  takeDamage(raw) {
    if (classManager.checkShieldBlock()) return
    if (classManager.checkTenacity()) return
    const remaining = classManager.consumeBarrier(raw)
    if (remaining === 0) return
    const dmg = Math.max(
      1,
      remaining -
        equipmentManager.defenseBonus -
        classManager.getDefenseBonus() -
        tokenTreeManager.getDefenseBonus()
    )
    this.hp = Math.max(0, this.hp - dmg)
    this.emit('hpChanged', this.hp, this.maxHp)
    if (this.hp <= 0) this.die()
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount)
    this.emit('hpChanged', this.hp, this.maxHp)
  }

  restore() {
    this.hp = this.maxHp
    this.emit('hpChanged', this.hp, this.maxHp)
  }

  die() {
    classManager.clearSkeletons()
    this.emit('death')
    this.restore()
  }

  startRegenTick() {
    if (this._regenTimer) clearInterval(this._regenTimer)
    const interval = Math.max(50, Math.round(1000 / speedManager.multiplier))
    this._regenTimer = setInterval(() => {
      const base = equipmentManager.hpRegenBonus
      if (base <= 0 || this.hp >= this.maxHp) return
      const ratePct = upgradeManager.getEffect('regenRate') + tokenTreeManager.getRegenRateBonus()
      const regen = Math.max(1, Math.round(base * (1 + ratePct / 100)))
      this.heal(regen)
    }, interval)
  }
}

export const hero = new Hero()
