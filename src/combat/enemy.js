import { gameManager } from '../core/gameManager.js'
import { hero } from './hero.js'

const ATTACK_INTERVAL_MS = 2000

const ENEMY_SPRITES = ['👹', '💀', '🧟', '👾', '🐉', '👿', '🦂', '🕷']
const ENEMY_NAMES   = ['Goblin', 'Skeleton', 'Zombie', 'Alien', 'Dragon', 'Demon', 'Scorpion', 'Spider']

class Enemy {
  constructor() {
    this.hp = 0
    this.maxHp = 0
    this.attack = 0
    this._timer = null
    this.onHpChanged = []
  }

  spawnForWave(wave) {
    this.maxHp = Math.round(10 * Math.pow(1.15, wave - 1))
    this.attack = Math.round(4 * Math.pow(1.12, wave - 1))
    this.hp = this.maxHp
    this._emit(this.onHpChanged, this.hp, this.maxHp)
    this._startAttackLoop()
  }

  retryWave() {
    this.spawnForWave(gameManager.wave)
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount)
    this._emit(this.onHpChanged, this.hp, this.maxHp)
    if (this.hp <= 0) this._die()
  }

  get sprite() {
    return ENEMY_SPRITES[(gameManager.wave - 1) % ENEMY_SPRITES.length]
  }

  get name() {
    return ENEMY_NAMES[(gameManager.wave - 1) % ENEMY_NAMES.length]
  }

  _die() {
    this._stopAttackLoop()
    const reward = 1 + Math.floor((gameManager.wave - 1) / 5)
    gameManager.fireEnemyKilled(reward)
    gameManager.nextWave()
    gameManager.addScraps(reward)
    hero.restore()
    this.spawnForWave(gameManager.wave)
  }

  _startAttackLoop() {
    this._stopAttackLoop()
    this._timer = setInterval(() => {
      hero.takeDamage(this.attack)
    }, ATTACK_INTERVAL_MS)
  }

  _stopAttackLoop() {
    if (this._timer) {
      clearInterval(this._timer)
      this._timer = null
    }
  }

  _emit(listeners, ...args) {
    for (const fn of listeners) fn(...args)
  }
}

export const enemy = new Enemy()
