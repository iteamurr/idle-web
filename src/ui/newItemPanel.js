import { equipmentManager } from '../items/equipmentManager.js'
import { gameManager } from '../core/gameManager.js'
import { generate } from '../items/itemData.js'

const STAT_LABELS = {
  weapon: 'Attack',
  armor:  'Defense',
  bag:    'Bag +slots',
  ring:   'HP Regen /s',
}

class NewItemPanel {
  constructor() {
    this._item = null
    this.onItemEquipped = [] // fires with equipped item type
    this.onClosed = []       // fires on equip and drop
    this.onKept   = []       // fires with item when dismissed without decision
    this._overlay    = document.getElementById('overlay')
    this._itemName   = document.getElementById('itemName')
    this._itemIcon   = document.getElementById('itemIcon')
    this._itemStatVal    = document.getElementById('itemStatVal')
    this._itemStatLbl    = document.getElementById('itemStatLbl')
    this._equippedStatVal = document.getElementById('equippedStatVal')
    this._equippedStatLbl = document.getElementById('equippedStatLbl')
    this._btnEquip   = document.getElementById('btnEquip')
    this._btnDrop    = document.getElementById('btnDrop')
    this._btnReforge = document.getElementById('btnReforge')
    this._btnKeep    = document.getElementById('btnKeep')

    this._btnEquip.addEventListener('click',   () => this._equip())
    this._btnDrop.addEventListener('click',    () => this._close())
    this._btnReforge.addEventListener('click', () => this._reforge())
    this._btnKeep?.addEventListener('click',   () => this._keep())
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
    if (this._btnReforge) this._btnReforge.disabled = gameManager.scraps < 2
  }

  _reforge() {
    if (!this._item || gameManager.scraps < 2) return
    gameManager.spendScrap(); gameManager.spendScrap()
    const newItem = generate(this._item.type, this._item.tier)
    gameManager.fireItemForged()
    this.show(newItem)
  }

  _equip() {
    if (!this._item) return
    const type = this._item.type
    equipmentManager.equip(this._item)
    gameManager.fireEquipChanged()
    for (const fn of this.onItemEquipped) fn(type)
    this._close()
  }

  _keep() {
    if (!this._item) return
    const item = this._item
    this._overlay.classList.remove('show')
    this._item = null
    for (const fn of this.onKept) fn(item)
    for (const fn of this.onClosed) fn()
  }

  _close() {
    this._overlay.classList.remove('show')
    this._item = null
    for (const fn of this.onClosed) fn()
  }

  dismiss() {
    this._overlay.classList.remove('show')
    this._item = null
  }
}

export const newItemPanel = new NewItemPanel()
