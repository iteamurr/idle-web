import { gameManager } from './gameManager.js'

const SHOP_ITEMS = {
  luckyForge: {
    name: 'Lucky Forge',
    desc: 'Next forge is guaranteed S-tier',
    cost: 2,
    maxLevel: Infinity,
  },
  scrapCache: {
    name: 'Scrap Cache',
    desc: 'Instantly fill scraps to max',
    cost: 1,
    maxLevel: Infinity,
    instant: true,
  },
  vault: {
    name: 'Vault',
    desc: '+5 scrap cap permanently',
    cost: 3,
    maxLevel: 4,
    effect: level => level * 5,
  },
  toughness: {
    name: 'Toughness',
    desc: '+15 max HP permanently',
    cost: 4,
    maxLevel: 3,
    effect: level => level * 15,
  },
}

class TokenShopManager {
  constructor() {
    this._levels = { vault: 0, toughness: 0 }
    this.onShopChanged = []
  }

  getLevel(id) {
    return this._levels[id] ?? 0
  }

  getEffect(id) {
    const item = SHOP_ITEMS[id]
    if (!item || !item.effect) return 0
    return item.effect(this.getLevel(id))
  }

  canBuy(id) {
    const item = SHOP_ITEMS[id]
    if (!item) return false
    if (gameManager.tokens < item.cost) return false
    if (item.maxLevel !== Infinity && this.getLevel(id) >= item.maxLevel) return false
    return true
  }

  buy(id) {
    if (!this.canBuy(id)) return false
    const item = SHOP_ITEMS[id]
    gameManager.spendTokens(item.cost)

    if (id === 'luckyForge') {
      gameManager.luckyForgeCharges++
      gameManager.fireTokensChanged()
    } else if (id === 'scrapCache') {
      gameManager.addScraps(gameManager.maxScraps)
    } else {
      this._levels[id]++
    }

    this._emit()
    return true
  }

  getItems() {
    return Object.entries(SHOP_ITEMS).map(([id, item]) => ({
      id,
      name: item.name,
      desc: item.desc,
      cost: item.cost,
      maxLevel: item.maxLevel,
      level: this.getLevel(id),
      canBuy: this.canBuy(id),
      instant: !!item.instant,
    }))
  }

  getSerializableState() {
    return { levels: { ...this._levels } }
  }

  loadState(data) {
    if (!data) return
    if (data.levels) {
      for (const [id, lvl] of Object.entries(data.levels)) {
        if (typeof lvl === 'number') this._levels[id] = lvl
      }
    }
  }

  _emit() {
    for (const fn of this.onShopChanged) fn()
  }
}

export const tokenShopManager = new TokenShopManager()
export { SHOP_ITEMS }
