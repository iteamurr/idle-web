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
    this.onEquipIntent   = [] // fires with item when user clicks equip; caller does the actual equip
    this.onItemEquipped  = [] // fires with equipped item type (for UI flash)
    this.onClosed        = [] // one-shot: fires on equip or drop
    this.onKept          = [] // one-shot: fires when dismissed with ✕
    this.onAlwaysClosed  = [] // permanent: fires on every close (equip/drop/keep)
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

  show(item, { keepHandler = null } = {}) {
    const prevItem = this._item
    // Only supersede when an item is already showing — prevents clobbering handlers
    // that openBoxItem registers before calling show()
    if (prevItem) {
      const pendingKept = this.onKept.splice(0)
      this.onClosed.splice(0)
      for (const fn of pendingKept) fn(prevItem)
    }

    this._item = item
    if (keepHandler) this.onKept.push(keepHandler)

    const equipped = equipmentManager.getSlot(item.type)
    const equippedVal = equipped ? equipped.value : null
    const lbl = STAT_LABELS[item.statKey]

    this._itemName.textContent = `${item.icon} [${item.tier}] ${item.name}`
    this._itemName.style.color = `var(--tier-${item.tier.toLowerCase()})`
    const armorBadgeEl = document.getElementById('itemArmorType')
    if (armorBadgeEl) {
      if (item.armorType ?? null) {
        armorBadgeEl.textContent = item.armorType
        armorBadgeEl.className = `item-armor-type-badge armor-${item.armorType}`
        armorBadgeEl.style.display = 'inline-block'
      } else {
        armorBadgeEl.style.display = 'none'
      }
    }
    this._itemIcon.textContent = item.icon
    this._itemStatVal.textContent = `+${item.value}`
    this._itemStatLbl.textContent = lbl
    this._equippedStatVal.textContent = equippedVal !== null ? `+${equippedVal}` : '—'
    this._equippedStatLbl.textContent = 'Current'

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
    const item = this._item
    for (const fn of this.onEquipIntent) fn(item)
    for (const fn of this.onItemEquipped) fn(item.type)
    this._close()
  }

  _keep() {
    if (!this._item) return
    const item = this._item
    this._overlay.classList.remove('show')
    this._item = null
    // Fire onKept first — handlers may remove their own onClosed entry via cleanup()
    const kept = this.onKept.splice(0)
    for (const fn of kept) fn(item)
    // Fire remaining onClosed one-shots (cleanup may have already removed some)
    const closed = this.onClosed.splice(0)
    for (const fn of closed) fn()
    for (const fn of this.onAlwaysClosed) fn()
  }

  _close() {
    this._overlay.classList.remove('show')
    this._item = null
    const fns = this.onClosed.splice(0)
    this.onKept.splice(0) // discard keepHandlers — equip/drop doesn't save to box
    for (const fn of fns) fn()
    for (const fn of this.onAlwaysClosed) fn()
  }

  dismiss() {
    this._overlay.classList.remove('show')
    this._item = null
    this.onKept.splice(0)
    this.onClosed.splice(0)
    // onAlwaysClosed not touched — dismiss is silent
  }
}

export const newItemPanel = new NewItemPanel()
