// Permanent upgrades purchased with Essence; persist across resets

export const UPGRADES = {
  startWave: {
    name: 'Quick Start',
    desc: 'Begin each run at a higher wave',
    effectLabel: (level) => `+${level * 2} starting wave`,
    maxLevel: 5,
    costs: [1, 2, 3, 5, 8],
    effect: (level) => level * 2,
  },
  heroHp: {
    name: 'Iron Will',
    desc: 'Increase max hero HP',
    effectLabel: (level) => `+${level * 15} max HP`,
    maxLevel: 4,
    costs: [1, 2, 4, 7],
    effect: (level) => level * 15,
  },
  attackSpeed: {
    name: 'Swift Strikes',
    desc: 'Reduce attack interval',
    effectLabel: (level) => `-${level * 100}ms attack delay`,
    maxLevel: 3,
    costs: [2, 4, 7],
    effect: (level) => level * 100,
  },
  flatDamage: {
    name: "Veteran's Edge",
    desc: 'Permanent flat attack damage',
    effectLabel: (level) => `+${level * 3} attack damage`,
    maxLevel: 5,
    costs: [1, 2, 3, 5, 8],
    effect: (level) => level * 3,
  },
  regenRate: {
    name: 'Battle Hardened',
    desc: 'Increase HP regen speed',
    effectLabel: (level) => `+${level * 25}% regen rate`,
    maxLevel: 3,
    costs: [2, 4, 7],
    effect: (level) => level * 25,
  },
  xpBonus: {
    name: 'Scholar',
    desc: 'Gain more XP from kills',
    effectLabel: (level) => `+${level * 15}% XP gain`,
    maxLevel: 3,
    costs: [2, 4, 6],
    effect: (level) => level * 15,
  },
}

import { EventEmitter } from './eventEmitter.js'

class UpgradeManager extends EventEmitter {
  constructor() {
    super()
    this._levels = {}
    for (const id of Object.keys(UPGRADES)) this._levels[id] = 0
  }

  getLevel(id) {
    return this._levels[id] ?? 0
  }

  getEffect(id) {
    return UPGRADES[id].effect(this.getLevel(id))
  }

  getCost(id) {
    const def = UPGRADES[id]
    const lvl = this.getLevel(id)
    if (lvl >= def.maxLevel) return Infinity
    return def.costs[lvl]
  }

  canBuy(id, currentEssence) {
    return this.getLevel(id) < UPGRADES[id].maxLevel && currentEssence >= this.getCost(id)
  }

  buy(id) {
    const def = UPGRADES[id]
    const lvl = this.getLevel(id)
    if (lvl >= def.maxLevel) return false
    this._levels[id]++
    this.emit('upgradesChanged')
    return true
  }

  getTotalEssenceSpent() {
    let total = 0
    for (const id of Object.keys(UPGRADES)) {
      const lvl = this.getLevel(id)
      for (let i = 0; i < lvl; i++) total += UPGRADES[id].costs[i]
    }
    return total
  }

  getSerializableState() {
    return { ...this._levels }
  }

  loadState(data) {
    if (!data || typeof data !== 'object') return
    for (const id of Object.keys(UPGRADES)) {
      if (typeof data[id] === 'number') this._levels[id] = data[id]
    }
  }
}

export const upgradeManager = new UpgradeManager()
