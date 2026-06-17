import { gameManager } from '../core/gameManager.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { itemIcons } from '../items/itemIconLibrary.js'

const SLOT_LABELS = {
  leftHand: 'L. Hand', rightHand: 'R. Hand',
  helmet: 'Helmet', bodyArmor: 'Body', boots: 'Boots', coat: 'Coat',
  bag: 'Bag', ring: 'Ring',
}

const WEAPON_SLOTS = ['leftHand', 'rightHand']
const ARMOR_SLOTS  = ['helmet', 'bodyArmor', 'boots', 'coat']
const TRAVEL_SLOTS = ['bag', 'ring']

function renderSlot(type) {
  const item = equipmentManager.getSlot(type)
  const icon = itemIcons[type]
  const label = SLOT_LABELS[type]
  if (item) {
    return `
      <div class="gear-slot filled" title="${item.name}">
        <span class="tier-badge tier-${item.tier.toLowerCase()}">${item.tier}</span>
        <span class="slot-icon">${icon}</span>
        <div class="slot-type">${label}</div>
        <div class="slot-name">${item.name}</div>
      </div>`
  }
  return `
    <div class="gear-slot">
      <span class="slot-icon" style="opacity:0.25">${icon}</span>
      <div class="slot-type">${label}</div>
      <div class="slot-empty">Empty</div>
    </div>`
}

function renderGroup(containerId, slots) {
  const el = document.getElementById(containerId)
  if (el) el.innerHTML = slots.map(renderSlot).join('')
}

export function initGearPanel() {
  function render() {
    renderGroup('gear-weapons', WEAPON_SLOTS)
    renderGroup('gear-armor', ARMOR_SLOTS)
    renderGroup('gear-travel', TRAVEL_SLOTS)
  }

  gameManager.onEquipChanged.push(render)
  render()
}
