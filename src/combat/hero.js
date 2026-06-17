import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from '../core/upgradeManager.js'

const BASE_MAX_HP = 60

class Hero {
  constructor() {
    this.hp = BASE_MAX_HP
    this.maxHp = BASE_MAX_HP
    this._regenTimer = null
    this.onHpChanged = []
  }

  recalculateMaxHp() {
    this.maxHp = BASE_MAX_HP + upgradeManager.getEffect('heroHp')
    this.hp = Math.min(this.hp, this.maxHp)
    this._emit(this.onHpChanged, this.hp, this.maxHp)
  }

  takeDamage(raw) {
    const dmg = Math.max(1, raw - equipmentManager.defenseBonus)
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
    this.restore()
  }

  startRegenTick() {
    if (this._regenTimer) clearInterval(this._regenTimer)
    this._regenTimer = setInterval(() => {
      const regen = equipmentManager.hpRegenBonus
      if (regen > 0 && this.hp < this.maxHp) this.heal(regen)
    }, 1000)
  }

  _emit(listeners, ...args) {
    for (const fn of listeners) fn(...args)
  }
}

export const hero = new Hero()
