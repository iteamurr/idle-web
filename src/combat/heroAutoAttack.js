import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from '../core/upgradeManager.js'
import { speedManager } from '../core/speedManager.js'

const BASE_DAMAGE = 5
const BASE_INTERVAL_MS = 1500

class HeroAutoAttack {
  constructor() {
    this._timer = null
    this._enemy = null
    this.onAttack = [] // fires with damage value
  }

  // enemy ref injected to avoid circular import at module load time
  setEnemy(enemy) {
    this._enemy = enemy
  }

  get _interval() {
    const base = Math.max(500, BASE_INTERVAL_MS - upgradeManager.getEffect('attackSpeed'))
    return Math.max(50, Math.round(base / speedManager.multiplier))
  }

  start() {
    if (this._timer) clearInterval(this._timer)
    this._timer = setInterval(() => this._tick(), this._interval)
  }

  restart() {
    this.start()
  }

  _tick() {
    if (!this._enemy) return
    const dmg = BASE_DAMAGE + equipmentManager.attackBonus
    this._enemy.takeDamage(dmg)
    for (const fn of this.onAttack) fn(dmg)
  }
}

export const heroAutoAttack = new HeroAutoAttack()
