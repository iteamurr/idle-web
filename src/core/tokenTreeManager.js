import { gameManager } from './gameManager.js'

// Tree layout: forgeBoost at root, 3 branches below
// Branch A (left): blade → swift → berserk
// Branch B (center): vault → hoarder → surplus
// Branch C (right): toughness → resilience → legacy

export const TOKEN_TREE = {
  forgeBoost: {
    label: 'Lucky Forge',
    icon: '🔥',
    cost: 2,
    requires: [],
    type: 'consumable', // can be bought multiple times
    desc: 'Next forge is guaranteed S-tier',
    row: 0,
    col: 1,
  },
  blade: {
    label: 'Sharpened Blade',
    icon: '⚔️',
    cost: 2,
    requires: [],
    type: 'passive',
    desc: '+5 attack damage',
    row: 1,
    col: 0,
  },
  swift: {
    label: 'Swift Strikes',
    icon: '⚡',
    cost: 4,
    requires: ['blade'],
    type: 'passive',
    desc: '−150ms attack interval',
    row: 2,
    col: 0,
  },
  berserk: {
    label: 'Berserker',
    icon: '💢',
    cost: 8,
    requires: ['swift'],
    type: 'passive',
    desc: '+25% to all attack damage',
    row: 3,
    col: 0,
  },
  vault: {
    label: 'Vault',
    icon: '📦',
    cost: 3,
    requires: [],
    type: 'passive',
    desc: '+5 scrap cap',
    row: 1,
    col: 1,
  },
  hoarder: {
    label: 'Hoarder',
    icon: '💰',
    cost: 5,
    requires: ['vault'],
    type: 'passive',
    desc: '+5 more scrap cap',
    row: 2,
    col: 1,
  },
  surplus: {
    label: 'Surplus',
    icon: '⚙',
    cost: 8,
    requires: ['hoarder'],
    type: 'passive',
    desc: '+1 scrap per kill',
    row: 3,
    col: 1,
  },
  toughness: {
    label: 'Toughness',
    icon: '🛡',
    cost: 4,
    requires: [],
    type: 'passive',
    desc: '+15 max HP',
    row: 1,
    col: 2,
  },
  resilience: {
    label: 'Resilience',
    icon: '💪',
    cost: 6,
    requires: ['toughness'],
    type: 'passive',
    desc: '+15 more max HP',
    row: 2,
    col: 2,
  },
  legacy: {
    label: 'Legacy',
    icon: '✨',
    cost: 10,
    requires: ['resilience'],
    type: 'passive',
    desc: '+5% scrap bonus per essence',
    row: 3,
    col: 2,
  },
}

import { EventEmitter } from './eventEmitter.js'

class TokenTreeManager extends EventEmitter {
  constructor() {
    super()
    this._purchased = new Set()
  }

  isPurchased(id) {
    return this._purchased.has(id)
  }

  prereqsMet(id) {
    const node = TOKEN_TREE[id]
    if (!node) return false
    return node.requires.every((r) => this._purchased.has(r))
  }

  canBuy(id) {
    const node = TOKEN_TREE[id]
    if (!node) return false
    if (gameManager.tokens < node.cost) return false
    if (node.type === 'passive' && this._purchased.has(id)) return false
    return this.prereqsMet(id)
  }

  buy(id) {
    if (!this.canBuy(id)) return false
    const node = TOKEN_TREE[id]
    gameManager.spendTokens(node.cost)

    if (id === 'forgeBoost') {
      gameManager.luckyForgeCharges++
      gameManager.fireTokensChanged()
    } else {
      this._purchased.add(id)
    }

    this.emit('treeChanged')
    return true
  }

  // effect accessors — read by game systems
  getAttackBonus() {
    return this._purchased.has('blade') ? 5 : 0
  }

  // multiplier applied to total damage (1.0 = no bonus)
  getDamageMultiplier() {
    return this._purchased.has('berserk') ? 1.25 : 1.0
  }

  getAttackSpeedBonus() {
    return this._purchased.has('swift') ? 150 : 0
  }

  getScrapCapBonus() {
    let bonus = 0
    if (this._purchased.has('vault')) bonus += 5
    if (this._purchased.has('hoarder')) bonus += 5
    return bonus
  }

  getSurplusBonus() {
    return this._purchased.has('surplus') ? 1 : 0
  }

  getHpBonus() {
    let bonus = 0
    if (this._purchased.has('toughness')) bonus += 15
    if (this._purchased.has('resilience')) bonus += 15
    return bonus
  }

  getLegacyMultiplierBonus(essence) {
    return this._purchased.has('legacy') ? essence * 0.05 : 0
  }

  getSerializableState() {
    return { purchased: [...this._purchased] }
  }

  loadState(data) {
    if (!data) return
    if (Array.isArray(data.purchased)) {
      this._purchased = new Set(data.purchased.filter((id) => TOKEN_TREE[id]))
    }
    // migrate old tokenShop vault/toughness levels
    if (data.vaultLevel > 0) {
      for (let i = 0; i < data.vaultLevel && i < 1; i++) this._purchased.add('vault')
      if (data.vaultLevel >= 2) this._purchased.add('hoarder')
    }
    if (data.toughnessLevel > 0) {
      this._purchased.add('toughness')
      if (data.toughnessLevel >= 2) this._purchased.add('resilience')
    }
  }
}

export const tokenTreeManager = new TokenTreeManager()
