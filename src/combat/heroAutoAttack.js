import { equipmentManager } from '../items/equipmentManager.js'

const BASE_DAMAGE = 5
const INTERVAL_MS = 1500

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

  start() {
    if (this._timer) clearInterval(this._timer)
    this._timer = setInterval(() => this._tick(), INTERVAL_MS)
  }

  _tick() {
    if (!this._enemy) return
    const dmg = BASE_DAMAGE + equipmentManager.attackBonus
    this._enemy.takeDamage(dmg)
    for (const fn of this.onAttack) fn(dmg)
  }
}

export const heroAutoAttack = new HeroAutoAttack()
