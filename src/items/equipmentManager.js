import { getItemGroup } from './itemData.js'

class EquipmentManager {
  constructor() {
    // slot → item | null
    this._slots = {
      leftHand: null, rightHand: null,
      helmet: null, bodyArmor: null, boots: null, coat: null,
      bag: null, ring: null,
    }
    this.attackBonus    = 0
    this.defenseBonus   = 0
    this.maxScrapsBonus = 0
    this.hpRegenBonus   = 0
  }

  getSlot(type) {
    return this._slots[type] ?? null
  }

  equip(item) {
    this._slots[item.type] = item
    this.recalculateBonuses()
  }

  clearAll() {
    for (const key of Object.keys(this._slots)) this._slots[key] = null
    this.recalculateBonuses()
  }

  getSerializableState() {
    return { slots: { ...this._slots } }
  }

  loadState(data) {
    if (!data?.slots) return
    for (const [type, item] of Object.entries(data.slots)) {
      this._slots[type] = item ?? null
    }
    this.recalculateBonuses()
  }

  recalculateBonuses() {
    let atk = 0, def = 0, bag = 0, regen = 0
    for (const item of Object.values(this._slots)) {
      if (!item) continue
      const group = getItemGroup(item.type)
      if (group === 'weapon') atk   += item.value
      if (group === 'armor')  def   += item.value
      if (item.type === 'bag')  bag   += item.value
      if (item.type === 'ring') regen += item.value
      if (item.enchantment?.id === 'vital') regen += 5
    }
    this.attackBonus    = atk
    this.defenseBonus   = def
    this.maxScrapsBonus = bag
    this.hpRegenBonus   = regen
  }
}

export const equipmentManager = new EquipmentManager()
