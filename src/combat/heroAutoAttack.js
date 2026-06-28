import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from '../core/upgradeManager.js'
import { tokenTreeManager } from '../core/tokenTreeManager.js'
import { speedManager } from '../core/speedManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
import { classManager } from '../core/classManager.js'
import { hero } from './hero.js'
import { EventEmitter } from '../core/eventEmitter.js'
import { gameManager } from '../core/gameManager.js'
import { BALANCE } from '../core/balance.js'

const BASE_DAMAGE = 5
const BASE_INTERVAL_MS = 1500

class HeroAutoAttack extends EventEmitter {
  constructor() {
    super()
    this._timer = null
    this._enemy = null
    this._gen = 0
  }

  // enemy ref injected to avoid circular import at module load time
  setEnemy(enemy) {
    this._enemy = enemy
  }

  get _interval() {
    const base = Math.max(
      300,
      BASE_INTERVAL_MS -
        upgradeManager.getEffect('attackSpeed') -
        tokenTreeManager.getAttackSpeedBonus() -
        heroLevelManager.getAttackSpeedBonus() -
        classManager.getAttackSpeedBonus()
    )
    const frenzy = classManager.getBattleFrenzyMultiplier()
    return Math.max(50, Math.round(base / speedManager.multiplier / frenzy))
  }

  start() {
    const gen = ++this._gen
    if (this._timer) clearTimeout(this._timer)
    const tick = () => {
      if (gen !== this._gen) return
      this._tick()
      this._timer = setTimeout(tick, this._interval)
    }
    this._timer = setTimeout(tick, this._interval)
  }

  _tick() {
    if (!this._enemy) return
    const ascMult = 1 + gameManager.ascensions * BALANCE.ASCENSION_STAT_BONUS
    const baseDmg =
      Math.round(BASE_DAMAGE * ascMult) +
      equipmentManager.attackBonus +
      tokenTreeManager.getAttackBonus() +
      heroLevelManager.getAttackBonus() +
      upgradeManager.getEffect('flatDamage')

    // class crit first; fall back to token crit (1.5x, weaker than rogue's 2.5x)
    let critMult = classManager.rollCrit()
    if (critMult === 1.0) {
      const baseCrit = tokenTreeManager.getCritBonus() / 100
      if (baseCrit > 0 && Math.random() < baseCrit) critMult = 1.5
    }

    const classMult = classManager.getDamageMultiplier()
    const dmg = Math.round(baseDmg * tokenTreeManager.getDamageMultiplier() * critMult * classMult)
    this._enemy.takeDamage(dmg)

    const lifesteal = tokenTreeManager.getLifestealRatio() + classManager.getDKLifestealBonus()
    if (lifesteal > 0 && dmg > 0) hero.heal(Math.floor(dmg * lifesteal))

    this.emit('attack', dmg, critMult > 1.0)
  }
}

export const heroAutoAttack = new HeroAutoAttack()
