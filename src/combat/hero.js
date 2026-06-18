import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from '../core/upgradeManager.js'
import { tokenTreeManager } from '../core/tokenTreeManager.js'
import { speedManager } from '../core/speedManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
import { classManager } from '../core/classManager.js'

const BASE_MAX_HP = 60

class Hero {
  constructor() {
    this.hp = BASE_MAX_HP
    this.maxHp = BASE_MAX_HP
    this._regenTimer = null
    this.onHpChanged = []
    this.onDeath = []
  }

  recalculateMaxHp() {
    this.maxHp = BASE_MAX_HP
      + upgradeManager.getEffect('heroHp')
      + tokenTreeManager.getHpBonus()
      + heroLevelManager.getHpBonus()
      + classManager.getHpBonus()
      + equipmentManager.setHpBonus
    this.maxHp = Math.max(1, this.maxHp)
    this.hp = Math.min(this.hp, this.maxHp)
    this._emit(this.onHpChanged, this.hp, this.maxHp)
  }

  takeDamage(raw) {
    if (classManager.checkShieldBlock()) return
    if (classManager.checkTenacity()) return
    const dmg = Math.max(1, raw - equipmentManager.defenseBonus - classManager.getDefenseBonus())
    this.hp = Math.max(0, this.hp - dmg)
    this._emit(this.onHpChanged, this.hp, this.maxHp)
    if (this.hp <= 0) this.die()
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount)
    this._emit(this.onHpChanged, this.hp, this.maxHp)
  }

  restore() {
    this.hp = this.maxHp
    this._emit(this.onHpChanged, this.hp, this.maxHp)
  }

  die() {
    classManager.clearSkeletons()
    this._emit(this.onDeath)
    this.restore()
  }

  startRegenTick() {
    if (this._regenTimer) clearInterval(this._regenTimer)
    const interval = Math.max(50, Math.round(1000 / speedManager.multiplier))
    this._regenTimer = setInterval(() => {
      const regen = equipmentManager.hpRegenBonus
      if (regen > 0 && this.hp < this.maxHp) this.heal(regen)
    }, interval)
  }

  _emit(listeners, ...args) {
    for (const fn of listeners) fn(...args)
  }
}

export const hero = new Hero()
