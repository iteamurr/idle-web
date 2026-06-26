import { gameManager } from './gameManager.js'
import { EventEmitter } from './eventEmitter.js'

export const SKILL_TREE = {
  // === WARRIOR — Iron Shield ===
  warrior_base: {
    class: 'warrior',
    label: 'Iron Shield',
    icon: '🛡',
    costs: [2, 4, 6],
    maxLevel: 3,
    requires: [],
    row: 0,
    col: 1,
    desc: (lvl) =>
      ['Shield duration +2s', 'Cooldown −10s', 'Reflect 15% damage while shielded'][lvl - 1],
  },
  warrior_s2l: {
    class: 'warrior',
    label: 'War Cry',
    icon: '📣',
    costs: [4],
    maxLevel: 1,
    requires: ['warrior_base'],
    row: 1,
    col: 0,
    desc: () => 'After shield ends, +80% attack speed for 5s',
  },
  warrior_s2r: {
    class: 'warrior',
    label: 'Iron Will',
    icon: '🪨',
    costs: [4],
    maxLevel: 1,
    requires: ['warrior_base'],
    row: 1,
    col: 2,
    desc: () => '25% passive chance to block any incoming hit',
  },
  warrior_s3l: {
    class: 'warrior',
    label: 'Bloodlust',
    icon: '🔥',
    costs: [6],
    maxLevel: 1,
    requires: ['warrior_s2l'],
    row: 2,
    col: 0,
    desc: () => 'War Cry duration extends to 10s',
  },
  warrior_s3c: {
    class: 'warrior',
    label: 'Unbreakable',
    icon: '👑',
    costs: [8],
    maxLevel: 1,
    requires: ['warrior_s2l', 'warrior_s2r'],
    row: 2,
    col: 1,
    desc: () => 'Iron Shield cooldown −15s permanently',
  },
  warrior_s3r: {
    class: 'warrior',
    label: 'Fortress',
    icon: '🏰',
    costs: [6],
    maxLevel: 1,
    requires: ['warrior_s2r'],
    row: 2,
    col: 2,
    desc: () => 'Iron Will block chance increases to 50%',
  },

  // === ROGUE — Shadowstrike ===
  rogue_base: {
    class: 'rogue',
    label: 'Shadowstrike',
    icon: '🗡',
    costs: [2, 4, 6],
    maxLevel: 3,
    requires: [],
    row: 0,
    col: 1,
    desc: (lvl) => ['+1 Shadowstrike charge', 'Cooldown −8s', 'Strike multiplier ×3.5'][lvl - 1],
  },
  rogue_s2l: {
    class: 'rogue',
    label: 'Lethal Precision',
    icon: '🎯',
    costs: [4],
    maxLevel: 1,
    requires: ['rogue_base'],
    row: 1,
    col: 0,
    desc: () => 'Shadowstrike charges deal +50% bonus damage',
  },
  rogue_s2r: {
    class: 'rogue',
    label: 'Quick Draw',
    icon: '⚡',
    costs: [4],
    maxLevel: 1,
    requires: ['rogue_base'],
    row: 1,
    col: 2,
    desc: () => 'First kill during Shadowstrike reduces CD by 6s',
  },
  rogue_s3l: {
    class: 'rogue',
    label: 'Deathblow',
    icon: '💀',
    costs: [6],
    maxLevel: 1,
    requires: ['rogue_s2l'],
    row: 2,
    col: 0,
    desc: () => 'Shadowstrike bonus damage increases to +100%',
  },
  rogue_s3c: {
    class: 'rogue',
    label: 'Shadow Dancer',
    icon: '👑',
    costs: [8],
    maxLevel: 1,
    requires: ['rogue_s2l', 'rogue_s2r'],
    row: 2,
    col: 1,
    desc: () => 'Shadowstrike cooldown −12s permanently',
  },
  rogue_s3r: {
    class: 'rogue',
    label: 'Swift Justice',
    icon: '🌪',
    costs: [6],
    maxLevel: 1,
    requires: ['rogue_s2r'],
    row: 2,
    col: 2,
    desc: () => 'Quick Draw reduces CD by 12s instead',
  },

  // === DEATH KNIGHT — Army of the Dead ===
  dk_base: {
    class: 'deathknight',
    label: 'Army of the Dead',
    icon: '☠',
    costs: [2, 4, 6],
    maxLevel: 3,
    requires: [],
    row: 0,
    col: 1,
    desc: (lvl) => ['+1 max skeleton cap', 'Skeleton damage +20%', 'Army cooldown −15s'][lvl - 1],
  },
  dk_s2l: {
    class: 'deathknight',
    label: 'Soul Harvest',
    icon: '🌑',
    costs: [4],
    maxLevel: 1,
    requires: ['dk_base'],
    row: 1,
    col: 0,
    desc: () => 'On enemy kill, 30% chance to reduce Army CD by 5s',
  },
  dk_s2r: {
    class: 'deathknight',
    label: 'Bone Armor',
    icon: '🦴',
    costs: [4],
    maxLevel: 1,
    requires: ['dk_base'],
    row: 1,
    col: 2,
    desc: () => 'Each active skeleton grants +8 defense',
  },
  dk_s3l: {
    class: 'deathknight',
    label: 'Endless Hunger',
    icon: '🔮',
    costs: [6],
    maxLevel: 1,
    requires: ['dk_s2l'],
    row: 2,
    col: 0,
    desc: () => 'Soul Harvest: chance → 60%, CD reduction → 8s',
  },
  dk_s3c: {
    class: 'deathknight',
    label: "Lich's Dominion",
    icon: '👑',
    costs: [8],
    maxLevel: 1,
    requires: ['dk_s2l', 'dk_s2r'],
    row: 2,
    col: 1,
    desc: () => 'Army of the Dead cooldown −20s permanently',
  },
  dk_s3r: {
    class: 'deathknight',
    label: 'Fortress of Bone',
    icon: '🏯',
    costs: [6],
    maxLevel: 1,
    requires: ['dk_s2r'],
    row: 2,
    col: 2,
    desc: () => 'Bone Armor increases to +16 defense per skeleton',
  },
}

class SkillTreeManager extends EventEmitter {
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
    return this.getLevel(id) >= (SKILL_TREE[id]?.maxLevel ?? 0)
  }
  getCost(id) {
    return SKILL_TREE[id]?.costs[this.getLevel(id)] ?? Infinity
  }

  prereqsMet(id) {
    return (SKILL_TREE[id]?.requires ?? []).every((r) => this.getLevel(r) >= 1)
  }

  canBuy(id) {
    if (!SKILL_TREE[id]) return false
    if (this.isMaxed(id)) return false
    if (gameManager.tokens < this.getCost(id)) return false
    return this.prereqsMet(id)
  }

  buy(id) {
    if (!this.canBuy(id)) return false
    gameManager.spendTokens(this.getCost(id))
    this._levels.set(id, this.getLevel(id) + 1)
    this.emit('treeChanged')
    return true
  }

  autoInitBase(cls) {
    const id = { warrior: 'warrior_base', rogue: 'rogue_base', deathknight: 'dk_base' }[cls]
    if (id && this.getLevel(id) === 0) this._levels.set(id, 1)
  }

  // --- warrior ---

  getCooldownReduction(cls) {
    if (cls === 'warrior') {
      return (
        (this.getLevel('warrior_base') >= 2 ? 10000 : 0) +
        (this.getLevel('warrior_s3c') ? 15000 : 0)
      )
    }
    if (cls === 'rogue') {
      return (
        (this.getLevel('rogue_base') >= 2 ? 8000 : 0) + (this.getLevel('rogue_s3c') ? 12000 : 0)
      )
    }
    if (cls === 'deathknight') {
      return (this.getLevel('dk_base') >= 3 ? 15000 : 0) + (this.getLevel('dk_s3c') ? 20000 : 0)
    }
    return 0
  }

  getDurationBonus(cls) {
    if (cls !== 'warrior') return 0
    return this.getLevel('warrior_base') >= 1 ? 2000 : 0
  }

  getReflectRatio(cls) {
    if (cls !== 'warrior') return 0
    return this.getLevel('warrior_base') >= 3 ? 0.15 : 0
  }

  getWarCryDuration() {
    if (!this.getLevel('warrior_s2l')) return 0
    return this.getLevel('warrior_s3l') ? 10000 : 5000
  }

  getWarCrySpeedBonus() {
    return this.getLevel('warrior_s2l') ? 800 : 0
  }

  getIronWillChance() {
    return this.getLevel('warrior_s2r') * 0.25 + this.getLevel('warrior_s3r') * 0.25
  }

  // --- rogue ---

  getBonusCharges(cls) {
    if (cls !== 'rogue') return 0
    return this.getLevel('rogue_base') >= 1 ? 1 : 0
  }

  getStrikeMultiplier(cls) {
    if (cls !== 'rogue') return 3.0
    const base = 3.0 + (this.getLevel('rogue_base') >= 3 ? 0.5 : 0)
    const bonus = this.getLevel('rogue_s2l') * 0.5 + this.getLevel('rogue_s3l') * 0.5
    return base * (1 + bonus)
  }

  getQuickDrawReduction() {
    return this.getLevel('rogue_s2r') * 6000 + this.getLevel('rogue_s3r') * 6000
  }

  // --- death knight ---

  getSkeletonDamageBonus(cls) {
    if (cls !== 'deathknight') return 0
    return this.getLevel('dk_base') >= 2 ? 0.2 : 0
  }

  getBonusRaisedDeadCap(cls) {
    if (cls !== 'deathknight') return 0
    return this.getLevel('dk_base') >= 1 ? 1 : 0
  }

  getSoulHarvestConfig() {
    const chance = this.getLevel('dk_s2l') * 0.3 + this.getLevel('dk_s3l') * 0.3
    const ms = this.getLevel('dk_s2l') * 5000 + this.getLevel('dk_s3l') * 3000
    return { chance, ms }
  }

  getBoneArmorBonusPerSkeleton() {
    return this.getLevel('dk_s2r') * 8 + this.getLevel('dk_s3r') * 8
  }

  // --- shared ---

  nodesForClass(cls) {
    return Object.entries(SKILL_TREE).filter(([, n]) => n.class === cls)
  }

  getSerializableState() {
    return { levels: Object.fromEntries(this._levels) }
  }

  loadState(data) {
    if (!data?.levels) return
    // costs for nodes removed in the 3-layer restructure
    const LEGACY_COSTS = { warrior_s1: 3, rogue_s1: 3, dk_s1: 3 }
    for (const [id, lvl] of Object.entries(data.levels)) {
      if (SKILL_TREE[id] && typeof lvl === 'number') {
        this._levels.set(id, Math.min(lvl, SKILL_TREE[id].maxLevel))
      } else if (LEGACY_COSTS[id] && lvl > 0) {
        gameManager.addTokens(LEGACY_COSTS[id])
      }
    }
  }
}

export const skillTreeManager = new SkillTreeManager()
