import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from '../core/upgradeManager.js'
import { tokenTreeManager } from '../core/tokenTreeManager.js'
import { speedManager } from '../core/speedManager.js'
import { gameManager } from '../core/gameManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
import { classManager } from '../core/classManager.js'
import { EventEmitter } from '../core/eventEmitter.js'

const BASE_DAMAGE = 5
const BASE_INTERVAL_MS = 1500

class HeroAutoAttack extends EventEmitter {
  constructor() {
    super()
    this._timer = null
    this._enemy = null
  }

  // enemy ref injected to avoid circular import at module load time
  setEnemy(enemy) {
    this._enemy = enemy
  }

  get _interval() {
    const base = Math.max(300, BASE_INTERVAL_MS
      - upgradeManager.getEffect('attackSpeed')
      - tokenTreeManager.getAttackSpeedBonus()
      - heroLevelManager.getAttackSpeedBonus()
      - classManager.getAttackSpeedBonus())
    return Math.max(50, Math.round(base / speedManager.multiplier))
  }

  start() {
    if (this._timer) clearInterval(this._timer)
    this._timer = setInterval(() => this._tick(), this._interval)
  }

  _tick() {
    if (!this._enemy) return
    const baseDmg = BASE_DAMAGE + equipmentManager.attackBonus + tokenTreeManager.getAttackBonus() + heroLevelManager.getAttackBonus()
    const streakMult = 1 + gameManager.getStreakDamageBonus()
    const critMult   = classManager.rollCrit()
    const classMult  = classManager.getDamageMultiplier()
    const dmg = Math.round(baseDmg * tokenTreeManager.getDamageMultiplier() * streakMult * critMult * classMult)
    this._enemy.takeDamage(dmg)
    this.emit('attack', dmg)
  }
}

export const heroAutoAttack = new HeroAutoAttack()
