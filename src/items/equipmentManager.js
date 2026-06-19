import { getItemGroup } from './itemData.js'

class EquipmentManager {
  constructor() {
    // slot → item | null
    this._slots = {
      leftHand: null,
      rightHand: null,
      helmet: null,
      bodyArmor: null,
      boots: null,
      coat: null,
      bag: null,
      ring: null,
    }
    this.attackBonus = 0
    this.defenseBonus = 0
    this.maxScrapsBonus = 0
    this.hpRegenBonus = 0
    this.setHpBonus = 0
    this._classManager = null
  }

  setClassManager(cm) {
    this._classManager = cm
  }

  countArmorType(armorType) {
    let n = 0
    for (const type of ['helmet', 'bodyArmor', 'boots', 'coat']) {
      if ((this._slots[type]?.armorType ?? null) === armorType) n++
    }
    return n
  }

  isSetComplete(armorType) {
    return this.countArmorType(armorType) === 4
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
    let atk = 0,
      def = 0,
      bag = 0,
      regen = 0,
      setHp = 0
    for (const item of Object.values(this._slots)) {
      if (!item) continue
      const group = getItemGroup(item.type)
      if (group === 'weapon') atk += item.value
      if (group === 'armor') def += item.value
      if (item.type === 'bag') bag += item.value
      if (item.type === 'ring') regen += item.value
      if (item.enchantment?.id === 'vital') regen += 5
    }

    // per-piece synergy (requires matching class active)
    const cls = this._classManager?.selectedClass ?? null
    if (cls === 'warrior') def += this.countArmorType('heavy') * 5
    if (cls === 'rogue') atk += this.countArmorType('light') * 8
    if (cls === 'deathknight') setHp += this.countArmorType('death') * 12

    // set completion bonus (independent of class)
    if (this.isSetComplete('heavy')) def += 15
    if (this.isSetComplete('light')) atk += 20
    if (this.isSetComplete('death')) setHp += 30

    this.attackBonus = atk
    this.defenseBonus = def
    this.maxScrapsBonus = bag
    this.hpRegenBonus = regen
    this.setHpBonus = setHp
  }
}

export const equipmentManager = new EquipmentManager()
