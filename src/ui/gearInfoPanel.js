import { equipmentManager } from '../items/equipmentManager.js'
import { gameManager } from '../core/gameManager.js'
import { ENCHANTMENTS } from '../items/enchantmentData.js'
import { itemIcons } from '../items/itemData.js'

const SLOT_LABELS = {
  leftHand: 'L. Hand',
  rightHand: 'R. Hand',
  helmet: 'Helmet',
  bodyArmor: 'Body',
  boots: 'Boots',
  coat: 'Coat',
  bag: 'Bag',
  ring: 'Ring',
}
const STAT_LABEL = {
  leftHand: 'atk',
  rightHand: 'atk',
  helmet: 'def',
  bodyArmor: 'def',
  boots: 'def',
  coat: 'def',
  bag: 'cap',
  ring: 'regen/s',
}

function enchEffect(item) {
  const id = item.enchantment.id
  if (id === 'vital') return '+5 HP regen/s'
  const delta = item.value - (item.baseValue ?? item.value)
  return delta ? `+${delta} ${STAT_LABEL[item.type]}` : (ENCHANTMENTS[id]?.desc ?? '')
}

let _selectedType = null

function render() {
  const el = document.getElementById('gearInfoPopup')
  if (!el || !_selectedType) return
  const type = _selectedType
  const item = equipmentManager.getSlot(type)
  const icon = itemIcons[type]
  const label = SLOT_LABELS[type]

  if (!item) {
    el.innerHTML = `
      <div class="gi-header">${icon} ${label}</div>
      <div class="gi-empty">Empty slot</div>`
    return
  }

  const ench = item.enchantment
  const enchIcon = ench ? `<span style="color:${ench.color}">${ench.icon} </span>` : ''
  const enchRow = ench
    ? `<div class="gi-ench"><span style="color:${ench.color}">${ench.label}</span><span class="gi-ench-desc"> · ${enchEffect(item)}</span></div>`
    : ''
  const armorRow = item.armorType
    ? `<div class="gi-armor-type"><span class="armor-type-badge armor-${item.armorType}" style="position:static">${item.armorType[0].toUpperCase()}</span> <span class="gi-ench-desc armor-${item.armorType}">${item.armorType[0].toUpperCase()}${item.armorType.slice(1)} armor</span></div>`
    : ''

  el.innerHTML = `
    <div class="gi-header">${icon} ${label}</div>
    <div class="gi-row">
      <div class="gi-info">
        <div class="gi-name">
          <span>${enchIcon}${item.name}</span>
          <span class="gi-stat">${item.value} ${STAT_LABEL[type]}</span>
        </div>
        ${armorRow}
        ${enchRow}
      </div>
    </div>`
}

export function openGearInfoPopup(type) {
  const el = document.getElementById('gearInfoPopup')
  if (!el) return
  if (_selectedType === type && el.classList.contains('show')) {
    _selectedType = null
    el.classList.remove('show')
    return
  }
  _selectedType = type
  el.classList.add('show')
  render()
}

export function initGearInfoPanel() {
  gameManager.on('equipChanged', () => {
    if (_selectedType) render()
  })
}
