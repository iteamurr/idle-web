import { gameManager } from '../core/gameManager.js'
import { hero } from './hero.js'
import { speedManager } from '../core/speedManager.js'

const ATTACK_INTERVAL_MS = 2000

const ENEMY_SPRITES = ['👹', '💀', '🧟', '👾', '🐉', '👿', '🦂', '🕷']
const ENEMY_NAMES   = ['Goblin', 'Skeleton', 'Zombie', 'Alien', 'Dragon', 'Demon', 'Scorpion', 'Spider']

const BOSS_SPRITES = ['👺', '🦹', '🧌', '🐲', '💀', '🐉']
const BOSS_NAMES   = ['Goblin King', 'Dark Knight', 'Stone Troll', 'Wyvern', 'Death Lord', 'Ancient Dragon']

class Enemy {
  constructor() {
    this.hp = 0
    this.maxHp = 0
    this.attack = 0
    this.isBoss = false
    this.isChest = false
    this._timer = null
    this.onHpChanged = []
  }

  spawnForWave(wave) {
    this.isBoss = false
    this.maxHp = Math.round(10 * Math.pow(1.15, wave - 1))
    this.attack = Math.round(4 * Math.pow(1.12, wave - 1))
    this.hp = this.maxHp
    this._emit(this.onHpChanged, this.hp, this.maxHp)
    this._startAttackLoop()
  }

  spawnChest(wave) {
    this._stopAttackLoop()
    this.isChest = true
    this.isBoss = false
    this.maxHp = Math.round(10 * Math.pow(1.15, wave - 1) * 0.5)
    this.attack = 0
    this.hp = this.maxHp
    this._emit(this.onHpChanged, this.hp, this.maxHp)
  }

  spawnBoss(wave) {
    this.isBoss = true
    const baseHp  = Math.round(10 * Math.pow(1.15, wave - 1))
    const baseAtk = Math.round(4  * Math.pow(1.12, wave - 1))
    this.maxHp = Math.round(baseHp  * 5)
    this.attack = Math.round(baseAtk * 1.5)
    this.hp = this.maxHp
    this._emit(this.onHpChanged, this.hp, this.maxHp)
    this._startAttackLoop()
  }

  retryWave() {
    this.spawnForWave(gameManager.wave)
  }

  travelToWave(wave) {
    this._stopAttackLoop()
    this.isChest = false
    gameManager.wave = wave
    gameManager._emit(gameManager.onWaveChanged, wave)
    this._spawnNext()
  }

  takeDamage(amount) {
    if (this.hp <= 0) return
    this.hp = Math.max(0, this.hp - amount)
    this._emit(this.onHpChanged, this.hp, this.maxHp)
    if (this.hp <= 0) this._die()
  }

  get sprite() {
    if (this.isChest) return '📦'
    if (this.isBoss) {
      const bossIdx = Math.floor(gameManager.wave / 5) - 1
      return BOSS_SPRITES[bossIdx % BOSS_SPRITES.length]
    }
    return ENEMY_SPRITES[(gameManager.wave - 1) % ENEMY_SPRITES.length]
  }

  get name() {
    if (this.isChest) return 'Treasure Chest'
    if (this.isBoss) {
      const bossIdx = Math.floor(gameManager.wave / 5) - 1
      return BOSS_NAMES[bossIdx % BOSS_NAMES.length]
    }
    return ENEMY_NAMES[(gameManager.wave - 1) % ENEMY_NAMES.length]
  }

  _die() {
    this._stopAttackLoop()
    if (this.isBoss) {
      gameManager.exitFarmMode()
      const reward = (1 + Math.floor((gameManager.wave - 1) / 5)) * 3
      gameManager.fireEnemyKilled(reward)
      gameManager.nextWave()
      gameManager.addScrapsFromKill(reward)
      hero.restore()
      this._spawnNext()
    } else if (this.isChest) {
      this.isChest = false
      hero.restore()
      gameManager.fireChestKilled(gameManager.wave)
      // lockpickPanel takes over; it will call nextWave + spawnNext on resolve
    } else if (gameManager.farmMode.active) {
      const farmWave = gameManager.farmMode.bossWave - 1
      const reward = 1 + Math.floor((farmWave - 1) / 5)
      gameManager.fireEnemyKilled(reward)
      gameManager.addScrapsFromKill(reward)
      if (Math.random() < 0.05) gameManager.addLockpicks(1)
      hero.restore()
      this.spawnForWave(farmWave)
    } else {
      const reward = 1 + Math.floor((gameManager.wave - 1) / 5)
      gameManager.fireEnemyKilled(reward)
      const spawnChest = Math.random() < 0.15
      gameManager.addScrapsFromKill(reward)
      if (Math.random() < 0.05) gameManager.addLockpicks(1)
      hero.restore()
      if (spawnChest) {
        this.spawnChest(gameManager.wave)
      } else {
        gameManager.nextWave()
        this._spawnNext()
      }
    }
  }

  spawnNext() {
    this._spawnNext()
  }

  _spawnNext() {
    if (gameManager.isBossWave(gameManager.wave)) {
      this.spawnBoss(gameManager.wave)
    } else {
      this.spawnForWave(gameManager.wave)
    }
  }

  _startAttackLoop() {
    this._stopAttackLoop()
    const interval = Math.max(50, Math.round(ATTACK_INTERVAL_MS / speedManager.multiplier))
    this._timer = setInterval(() => {
      hero.takeDamage(this.attack)
    }, interval)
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
