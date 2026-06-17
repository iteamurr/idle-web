import { equipmentManager } from '../items/equipmentManager.js'
import { gameManager } from '../core/gameManager.js'

const STAT_LABELS = {
  weapon: 'Attack',
  armor:  'Defense',
  bag:    'Bag +slots',
  ring:   'HP Regen /s',
}

class NewItemPanel {
  constructor() {
    this._item = null
    this._overlay    = document.getElementById('overlay')
    this._itemName   = document.getElementById('itemName')
    this._itemIcon   = document.getElementById('itemIcon')
    this._itemStatVal    = document.getElementById('itemStatVal')
    this._itemStatLbl    = document.getElementById('itemStatLbl')
    this._equippedStatVal = document.getElementById('equippedStatVal')
    this._equippedStatLbl = document.getElementById('equippedStatLbl')
    this._btnEquip   = document.getElementById('btnEquip')
    this._btnDrop    = document.getElementById('btnDrop')

    this._btnEquip.addEventListener('click', () => this._equip())
    this._btnDrop.addEventListener('click',  () => this._close())
  }

  show(item) {
    this._item = item
    const equipped = equipmentManager.getSlot(item.type)
    const equippedVal = equipped ? equipped.value : null
    const lbl = STAT_LABELS[item.statKey]

    this._itemName.textContent = `${item.icon} [${item.tier}] ${item.name}`
    this._itemName.style.color = `var(--tier-${item.tier.toLowerCase()})`
    this._itemIcon.textContent = item.icon
    this._itemStatVal.textContent = `+${item.value}`
    this._itemStatLbl.textContent = lbl
    this._equippedStatVal.textContent = equippedVal !== null ? `+${equippedVal}` : '—'
    this._equippedStatLbl.textContent = `Current`

    this._itemStatVal.className = 'item-stat-val'
    if (equippedVal !== null) {
      if (item.value > equippedVal) this._itemStatVal.classList.add('better')
      else if (item.value < equippedVal) this._itemStatVal.classList.add('worse')
    }

    this._overlay.classList.add('show')
  }

  _equip() {
    if (!this._item) return
    equipmentManager.equip(this._item)
    gameManager.fireEquipChanged()
    this._close()
  }

  _close() {
    this._overlay.classList.remove('show')
    this._item = null
  }
}

export const newItemPanel = new NewItemPanel()
