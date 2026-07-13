import { gameManager } from '../core/gameManager.js'
import { tokenTreeManager } from '../core/tokenTreeManager.js'
import { hero } from './hero.js'
import { speedManager } from '../core/speedManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
import { EventEmitter } from '../core/eventEmitter.js'
import { BALANCE } from '../core/balance.js'
import { getTierForWave } from '../items/itemData.js'

const ATTACK_INTERVAL_MS = 2000

const ENEMY_SPRITES = ['👹', '💀', '🧟', '👾', '🐉', '👿', '🦂', '🕷']
const ENEMY_NAMES = [
  'Goblin',
  'Skeleton',
  'Zombie',
  'Alien',
  'Dragon',
  'Demon',
  'Scorpion',
  'Spider',
]

const BOSS_SPRITES = ['👺', '🦹', '🧌', '🐲', '💀', '🐉']
const BOSS_NAMES = [
  'Goblin King',
  'Dark Knight',
  'Stone Troll',
  'Wyvern',
  'Death Lord',
  'Ancient Dragon',
]

export const AFFIXES = [
  { id: 'armored', label: 'Armored', color: '#aaaaff', desc: 'HP ×1.75' },
  { id: 'enraged', label: 'Enraged', color: '#ff6666', desc: 'Attack ×1.5' },
  { id: 'regenerating', label: 'Regenerating', color: '#66ff88', desc: 'Regens 1% max HP/s' },
  { id: 'swift', label: 'Swift', color: '#ffdd44', desc: 'Attacks every 1.6s' },
]

function affixChance(wave) {
  if (wave < 20) return 0
  if (wave < 40) return 0.1
  if (wave < 80) return 0.2
  return 0.3
}

class Enemy extends EventEmitter {
  constructor() {
    super()
    this.hp = 0
    this.maxHp = 0
    this.attack = 0
    this.attackInterval = 2000
    this.isBoss = false
    this.isChest = false
    this.affix = null
    this._timer = null
    this._regenTimer = null
  }

  _baseStats(wave) {
    return {
      hp: Math.round(BALANCE.ENEMY_HP_BASE * Math.pow(BALANCE.ENEMY_HP_EXP, wave - 1)),
      atk: Math.round(BALANCE.ENEMY_ATK_BASE * Math.pow(BALANCE.ENEMY_ATK_EXP, wave - 1)),
    }
  }

  spawnForWave(wave) {
    this.isBoss = false
    this.affix = null
    const { hp: baseHp, atk: baseAtk } = this._baseStats(wave)
    if (Math.random() < affixChance(wave)) {
      const a = AFFIXES[Math.floor(Math.random() * AFFIXES.length)]
      this.affix = a
      if (a.id === 'armored') {
        this.maxHp = Math.round(baseHp * 1.75)
        this.attack = baseAtk
      } else if (a.id === 'enraged') {
        this.maxHp = baseHp
        this.attack = Math.round(baseAtk * 1.5)
      } else {
        this.maxHp = baseHp
        this.attack = baseAtk
      }
    } else {
      this.maxHp = baseHp
      this.attack = baseAtk
    }
    this.hp = this.maxHp
    this.emit('hpChanged', this.hp, this.maxHp)
    this._startAttackLoop()
    this._startRegenTick()
    gameManager.fireEnemySpawned()
  }

  spawnChest(wave) {
    this._stopAttackLoop()
    this._stopRegenTick()
    this.isChest = true
    this.isBoss = false
    this.affix = null
    this.maxHp = Math.round(this._baseStats(wave).hp * 0.5)
    this.attack = 0
    this.hp = this.maxHp
    this.emit('hpChanged', this.hp, this.maxHp)
    gameManager.fireEnemySpawned()
  }

  spawnBoss(wave) {
    this._stopRegenTick()
    this.isBoss = true
    this.affix = null
    const { hp: baseHp, atk: baseAtk } = this._baseStats(wave)
    this.maxHp = Math.round(baseHp * BALANCE.BOSS_HP_MULT)
    this.attack = Math.round(baseAtk * BALANCE.BOSS_ATK_MULT)
    this.hp = this.maxHp
    this.emit('hpChanged', this.hp, this.maxHp)
    gameManager.fireEnemySpawned()
    this._startAttackLoop()
  }

  retryWave() {
    this.spawnForWave(gameManager.wave)
  }

  travelToWave(wave) {
    this._stopAttackLoop()
    this._stopRegenTick()
    this.isChest = false
    this.affix = null
    gameManager.setWave(wave)
    this._spawnNext()
  }

  takeDamage(amount) {
    if (this.hp <= 0) return
    this.hp = Math.max(0, this.hp - amount)
    this.emit('hpChanged', this.hp, this.maxHp)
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
    this._stopRegenTick()
    if (this.isBoss) {
      gameManager.exitFarmMode()
      const zoneRank = ['D', 'C', 'B', 'A', 'S'].indexOf(getTierForWave(gameManager.wave))
      const baseEssence = BALANCE.ESSENCE_PER_BOSS_BY_ZONE_RANK[zoneRank]
      const bonusPct = tokenTreeManager.getEssenceBonusPct()
      gameManager.addEssence(Math.round(baseEssence * (1 + bonusPct / 100)))
      const reward = (1 + Math.floor((gameManager.wave - 1) / 5)) * 3
      gameManager.fireEnemyKilled(reward)
      heroLevelManager.addXp(reward)
      gameManager.nextWave()
      gameManager.addScraps(reward)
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
      heroLevelManager.addXp(reward)
      gameManager.addScraps(reward)
      if (gameManager.forgeLevel >= 10 && Math.random() < 0.05) gameManager.addLockpicks(1)
      hero.restore()
      this.spawnForWave(farmWave)
    } else {
      const baseReward = 1 + Math.floor((gameManager.wave - 1) / 5)
      const eliteBonus = this.affix ? Math.ceil(baseReward * 0.5) : 0
      const reward = baseReward + eliteBonus
      gameManager.fireEnemyKilled(reward)
      heroLevelManager.addXp(reward)
      const spawnChest = gameManager.forgeLevel >= 10 && Math.random() < 0.15
      gameManager.addScraps(reward)
      if (gameManager.forgeLevel >= 10 && Math.random() < 0.05) gameManager.addLockpicks(1)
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
    const baseInterval =
      this.affix?.id === 'swift' ? Math.max(400, ATTACK_INTERVAL_MS - 400) : ATTACK_INTERVAL_MS
    this.attackInterval = Math.max(50, Math.round(baseInterval / speedManager.multiplier))
    this._timer = setInterval(() => {
      hero.takeDamage(this.attack)
    }, this.attackInterval)
  }

  _stopAttackLoop() {
    if (this._timer) {
      clearInterval(this._timer)
      this._timer = null
    }
  }

  _startRegenTick() {
    this._stopRegenTick()
    if (this.affix?.id !== 'regenerating') return
    const interval = Math.max(50, Math.round(1000 / speedManager.multiplier))
    this._regenTimer = setInterval(() => {
      if (this.hp > 0 && this.hp < this.maxHp) {
        this.hp = Math.min(this.maxHp, this.hp + Math.max(1, Math.round(this.maxHp * 0.01)))
        this.emit('hpChanged', this.hp, this.maxHp)
      }
    }, interval)
  }

  _stopRegenTick() {
    if (this._regenTimer) {
      clearInterval(this._regenTimer)
      this._regenTimer = null
    }
  }
}

export const enemy = new Enemy()
