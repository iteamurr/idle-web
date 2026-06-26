import { gameManager } from './gameManager.js'
import { EventEmitter } from './eventEmitter.js'

export const SKILL_TREE = {
  // === WARRIOR — ability tree ===
  warrior_base: {
    class: 'warrior',
    label: 'Iron Shield',
    icon: '🛡',
    costs: [2, 4, 6],
    maxLevel: 3,
    requires: [],
    row: 0,
    col: 1,
    cooldown: (lvl) => [35000, 28000, 22000][lvl - 1],
    desc: (lvl) =>
      [
        'Immune to all damage for 5s • 🕐 35s',
        'Immune to all damage for 7s • 🕐 28s',
        'Immune 10s + reflect 15% damage • 🕐 22s',
      ][lvl - 1],
  },
  warrior_s2l: {
    class: 'warrior',
    label: 'War Cry',
    icon: '📣',
    costs: [3, 5, 8],
    maxLevel: 3,
    requires: ['warrior_base'],
    row: 1,
    col: 0,
    cooldown: (lvl) => [25000, 20000, 15000][lvl - 1],
    desc: (lvl) =>
      [
        'Attack speed +80% for 5s • 🕐 25s',
        'Attack speed +80% for 8s • 🕐 20s',
        'Attack speed +100% for 10s • 🕐 15s',
      ][lvl - 1],
  },
  warrior_s2r: {
    class: 'warrior',
    label: 'Shield Bash',
    icon: '🪨',
    costs: [3, 5, 8],
    maxLevel: 3,
    requires: ['warrior_base'],
    row: 1,
    col: 2,
    cooldown: (lvl) => [18000, 15000, 12000][lvl - 1],
    desc: (lvl) =>
      [
        'Next 2 attacks deal 3× damage • 🕐 18s',
        'Next 3 attacks deal 3× damage • 🕐 15s',
        'Next 4 attacks deal 4× damage • 🕐 12s',
      ][lvl - 1],
  },
  warrior_s3l: {
    class: 'warrior',
    label: 'Berserker',
    icon: '🔥',
    costs: [6, 8, 10],
    maxLevel: 3,
    requires: ['warrior_s2l'],
    row: 2,
    col: 0,
    cooldown: (lvl) => [30000, 24000, 18000][lvl - 1],
    desc: (lvl) =>
      [
        'Deal +50% damage for 8s • 🕐 30s',
        'Deal +75% damage for 10s • 🕐 24s',
        'Deal +100% damage for 12s • 🕐 18s',
      ][lvl - 1],
  },
  warrior_s3c: {
    class: 'warrior',
    label: 'Rallying Cry',
    icon: '👑',
    costs: [8, 10, 12],
    maxLevel: 3,
    requires: ['warrior_s2l', 'warrior_s2r'],
    row: 2,
    col: 1,
    cooldown: (lvl) => [40000, 32000, 25000][lvl - 1],
    desc: (lvl) =>
      [
        'Restore 20% of max HP • 🕐 40s',
        'Restore 35% of max HP • 🕐 32s',
        'Restore 50% of max HP • 🕐 25s',
      ][lvl - 1],
  },
  warrior_s3r: {
    class: 'warrior',
    label: 'Iron Wall',
    icon: '🏰',
    costs: [6, 8, 10],
    maxLevel: 3,
    requires: ['warrior_s2r'],
    row: 2,
    col: 2,
    cooldown: (lvl) => [25000, 20000, 16000][lvl - 1],
    desc: (lvl) =>
      [
        'Block the next 2 incoming hits • 🕐 25s',
        'Block the next 3 incoming hits • 🕐 20s',
        'Block the next 5 incoming hits • 🕐 16s',
      ][lvl - 1],
  },

  // === ROGUE — ability tree ===
  rogue_base: {
    class: 'rogue',
    label: 'Shadowstrike',
    icon: '🗡',
    costs: [2, 4, 6],
    maxLevel: 3,
    requires: [],
    row: 0,
    col: 1,
    cooldown: (lvl) => [30000, 25000, 20000][lvl - 1],
    desc: (lvl) =>
      [
        'Next 2 attacks deal 2.5× damage • 🕐 30s',
        'Next 3 attacks deal 3× damage • 🕐 25s',
        'Next 4 attacks deal 4× damage • 🕐 20s',
      ][lvl - 1],
  },
  rogue_s2l: {
    class: 'rogue',
    label: 'Battle Frenzy',
    icon: '⚡',
    costs: [3, 5, 8],
    maxLevel: 3,
    requires: ['rogue_base'],
    row: 1,
    col: 0,
    cooldown: (lvl) => [25000, 20000, 15000][lvl - 1],
    desc: (lvl) =>
      [
        'Attack speed +60% for 5s • 🕐 25s',
        'Attack speed +80% for 7s • 🕐 20s',
        'Attack speed +100% for 10s • 🕐 15s',
      ][lvl - 1],
  },
  rogue_s2r: {
    class: 'rogue',
    label: 'Marked for Death',
    icon: '💀',
    costs: [3, 5, 8],
    maxLevel: 3,
    requires: ['rogue_base'],
    row: 1,
    col: 2,
    cooldown: (lvl) => [20000, 18000, 15000][lvl - 1],
    desc: (lvl) =>
      [
        'Next 2 attacks deal 5× damage • 🕐 20s',
        'Next 3 attacks deal 7× damage • 🕐 18s',
        'Next 4 attacks deal 10× damage • 🕐 15s',
      ][lvl - 1],
  },
  rogue_s3l: {
    class: 'rogue',
    label: 'Shadow Barrier',
    icon: '🛡',
    costs: [4, 6, 9],
    maxLevel: 3,
    requires: ['rogue_s2l'],
    row: 2,
    col: 0,
    cooldown: (lvl) => [35000, 28000, 22000][lvl - 1],
    desc: (lvl) =>
      [
        'Absorb up to 30 damage for 6s • 🕐 35s',
        'Absorb up to 60 damage for 9s • 🕐 28s',
        'Absorb up to 100 damage for 12s • 🕐 22s',
      ][lvl - 1],
  },
  rogue_s3c: {
    class: 'rogue',
    label: 'Killing Frenzy',
    icon: '🌀',
    costs: [4, 6, 10],
    maxLevel: 3,
    requires: ['rogue_s2l', 'rogue_s2r'],
    row: 2,
    col: 1,
    cooldown: (lvl) => [40000, 32000, 25000][lvl - 1],
    desc: (lvl) =>
      [
        'Next kill within 10s restores 1 Shadowstrike charge • 🕐 40s',
        'Next kill within 10s restores 2 charges • 🕐 32s',
        'Next kill within 10s restores all charges • 🕐 25s',
      ][lvl - 1],
  },
  rogue_s3r: {
    class: 'rogue',
    label: "Reaper's Touch",
    icon: '🌙',
    costs: [4, 6, 9],
    maxLevel: 3,
    requires: ['rogue_s2r'],
    row: 2,
    col: 2,
    cooldown: (lvl) => [30000, 25000, 20000][lvl - 1],
    desc: (lvl) =>
      [
        'Crit chance +30%, crit deals 4× damage for 6s • 🕐 30s',
        'Crit chance +50%, crit deals 5× damage for 8s • 🕐 25s',
        'Crit chance +70%, crit deals 6× damage for 10s • 🕐 20s',
      ][lvl - 1],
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

  // --- death knight ---

  getCooldownReduction(cls) {
    if (cls === 'deathknight') {
      return (this.getLevel('dk_base') >= 3 ? 15000 : 0) + (this.getLevel('dk_s3c') ? 20000 : 0)
    }
    return 0
  }

  getWarriorReflectRatio() {
    return this.getLevel('warrior_base') >= 3 ? 0.15 : 0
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
