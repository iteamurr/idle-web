import { gameManager } from './gameManager.js'
import { EventEmitter } from './eventEmitter.js'
import { questManager } from '../quests/questManager.js'

// Tree layout: diamond with 4 convergence points
// Row 0: blade, ironSkin (two entry nodes)
// Row 1: swift, critEdge (needs both row-0), bulwark
// Row 2: berserk (swift+critEdge), restoration (bulwark+critEdge)
// Row 3: bloodthirst, legacy (needs both row-2), vampiric

export const TOKEN_TREE = {
  blade: {
    label: 'Sharpened Blade',
    icon: '⚔️',
    costs: [2, 3, 4],
    maxLevel: 3,
    requires: [],
    questGates: [],
    desc: (lvl) => `+${lvl * 4} attack damage`,
    row: 0,
    col: 0,
  },
  ironSkin: {
    label: 'Iron Skin',
    icon: '🛡',
    costs: [3, 4, 5],
    maxLevel: 3,
    requires: [],
    questGates: [],
    desc: (lvl) => `+${lvl * 2} flat defense`,
    row: 0,
    col: 2,
  },
  swift: {
    label: 'Swift Strikes',
    icon: '⚡',
    costs: [4, 6],
    maxLevel: 2,
    requires: ['blade'],
    questGates: [{ chainId: 'chain-kills', minStep: 1 }],
    desc: (lvl) => `−${lvl * 100}ms attack interval`,
    row: 1,
    col: 0,
  },
  critEdge: {
    label: 'Critical Edge',
    icon: '🎯',
    costs: [4, 6],
    maxLevel: 2,
    requires: ['blade', 'ironSkin'],
    questGates: [{ chainId: 'chain-forges', minStep: 1 }],
    desc: (lvl) => `+${lvl * 3}% crit chance`,
    row: 1,
    col: 1,
  },
  bulwark: {
    label: 'Bulwark',
    icon: '🏰',
    costs: [5, 7],
    maxLevel: 2,
    requires: ['ironSkin'],
    questGates: [{ chainId: 'chain-wave', minStep: 1 }],
    desc: (lvl) => `+${lvl * 15} max HP`,
    row: 1,
    col: 2,
  },
  berserk: {
    label: 'Berserker',
    icon: '💢',
    costs: [9, 14],
    maxLevel: 2,
    requires: ['swift', 'critEdge'],
    questGates: [
      { chainId: 'chain-kills', minStep: 2 },
      { chainId: 'chain-wave', minStep: 2 },
    ],
    desc: (lvl) => `+${lvl * 15}% damage multiplier`,
    row: 2,
    col: 0,
  },
  restoration: {
    label: 'Restoration',
    icon: '💚',
    costs: [7, 11],
    maxLevel: 2,
    requires: ['bulwark', 'critEdge'],
    questGates: [
      { chainId: 'chain-forges', minStep: 1 },
      { chainId: 'chain-kills', minStep: 1 },
    ],
    desc: (lvl) => `+${lvl * 20}% HP regen rate`,
    row: 2,
    col: 2,
  },
  bloodthirst: {
    label: 'Bloodthirst',
    icon: '🩸',
    costs: [9, 13],
    maxLevel: 2,
    requires: ['berserk'],
    questGates: [
      { chainId: 'chain-ascend', minStep: 1 },
      { chainId: 'chain-kills', minStep: 2 },
    ],
    desc: (lvl) => `${lvl * 3}% lifesteal on hit`,
    row: 3,
    col: 0,
  },
  legacy: {
    label: 'Legacy',
    icon: '✨',
    costs: [12, 17],
    maxLevel: 2,
    requires: ['berserk', 'restoration'],
    questGates: [{ chainId: 'chain-ascend', minStep: 1 }],
    desc: (lvl) => `+${lvl * 3}% scrap bonus per essence`,
    row: 3,
    col: 1,
  },
  vampiric: {
    label: 'Vampiric',
    icon: '🧛',
    costs: [10, 15],
    maxLevel: 2,
    requires: ['restoration'],
    questGates: [
      { chainId: 'chain-ascend', minStep: 1 },
      { chainId: 'chain-forges', minStep: 2 },
    ],
    desc: (lvl) => `lifesteal heals ${lvl * 50}% more`,
    row: 3,
    col: 2,
  },
}

class TokenTreeManager extends EventEmitter {
  constructor() {
    super()
    this._levels = new Map()
  }

  getLevel(id) {
    return this._levels.get(id) ?? 0
  }

  isPurchased(id) {
    return this.getLevel(id) >= 1
  }

  isMaxed(id) {
    const node = TOKEN_TREE[id]
    if (!node) return true
    return this.getLevel(id) >= node.maxLevel
  }

  getCost(id) {
    const node = TOKEN_TREE[id]
    if (!node) return Infinity
    return node.costs[this.getLevel(id)]
  }

  prereqsMet(id) {
    const node = TOKEN_TREE[id]
    if (!node) return false
    return node.requires.every((r) => this.getLevel(r) >= 1)
  }

  questGateMet(id) {
    const node = TOKEN_TREE[id]
    if (!node || !node.questGates.length) return true
    return node.questGates.every((g) => questManager.getChainStep(g.chainId) >= g.minStep)
  }

  canBuy(id) {
    if (this.isMaxed(id)) return false
    const node = TOKEN_TREE[id]
    if (!node) return false
    if (gameManager.tokens < this.getCost(id)) return false
    if (!this.prereqsMet(id)) return false
    if (!this.questGateMet(id)) return false
    return true
  }

  buy(id) {
    if (!this.canBuy(id)) return false
    gameManager.spendTokens(this.getCost(id))
    this._levels.set(id, this.getLevel(id) + 1)
    this.emit('treeChanged')
    return true
  }

  // effect getters — all scale with level
  getAttackBonus() {
    return this.getLevel('blade') * 4
  }
  getDamageMultiplier() {
    return 1 + this.getLevel('berserk') * 0.15
  }
  getAttackSpeedBonus() {
    return this.getLevel('swift') * 100
  }
  getHpBonus() {
    return this.getLevel('bulwark') * 15
  }
  getDefenseBonus() {
    return this.getLevel('ironSkin') * 2
  }

  getLifestealRatio() {
    const b = this.getLevel('bloodthirst')
    if (!b) return 0
    return b * 0.03 * (1 + this.getLevel('vampiric') * 0.5)
  }

  getRegenRateBonus() {
    return this.getLevel('restoration') * 20
  }
  getCritBonus() {
    return this.getLevel('critEdge') * 3
  }
  getLegacyMultiplierBonus(ascensions) {
    return this.getLevel('legacy') * ascensions * 0.03
  }

  getSerializableState() {
    return { levels: Object.fromEntries(this._levels) }
  }

  loadState(data) {
    if (!data) return
    // migrate old Set-based format
    if (Array.isArray(data.purchased)) {
      for (const id of data.purchased) {
        if (TOKEN_TREE[id]) this._levels.set(id, 1)
      }
    }
    // current format
    if (data.levels && typeof data.levels === 'object') {
      for (const [id, lvl] of Object.entries(data.levels)) {
        if (TOKEN_TREE[id] && typeof lvl === 'number') {
          this._levels.set(id, Math.min(lvl, TOKEN_TREE[id].maxLevel))
        }
      }
    }
  }
}

export const tokenTreeManager = new TokenTreeManager()
