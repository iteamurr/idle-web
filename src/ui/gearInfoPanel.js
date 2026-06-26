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

// ponytail: minimal escape for localStorage-derived strings injected into innerHTML
const esc = (s) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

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
  const enchColor = ench ? esc(ench.color) : ''
  const enchIcon = ench ? `<span style="color:${enchColor}">${esc(ench.icon)} </span>` : ''
  const enchRow = ench
    ? `<div class="gi-ench"><span style="color:${enchColor}">${esc(ench.label)}</span><span class="gi-ench-desc"> · ${esc(enchEffect(item))}</span></div>`
    : ''
  const at = item.armorType ? esc(item.armorType) : ''
  const armorRow = at
    ? `<div class="gi-armor-type"><span class="armor-type-badge armor-${at}" style="position:static">${at[0].toUpperCase()}</span> <span class="gi-ench-desc armor-${at}">${at[0].toUpperCase()}${at.slice(1)} armor</span></div>`
    : ''

  el.innerHTML = `
    <div class="gi-header">${icon} ${label}</div>
    <div class="gi-row">
      <div class="gi-info">
        <div class="gi-name">
          <span>${enchIcon}${esc(item.name)}</span>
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
