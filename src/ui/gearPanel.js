import { gameManager } from '../core/gameManager.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { itemIcons } from '../items/itemIconLibrary.js'
import { forgeState } from './forgeState.js'
import { newItemPanel } from './newItemPanel.js'

const SLOT_LABELS = {
  leftHand: 'L. Hand', rightHand: 'R. Hand',
  helmet: 'Helmet', bodyArmor: 'Body', boots: 'Boots', coat: 'Coat',
  bag: 'Bag', ring: 'Ring',
}

const WEAPON_SLOTS = ['leftHand', 'rightHand']
const ARMOR_SLOTS  = ['helmet', 'bodyArmor', 'boots', 'coat']
const TRAVEL_SLOTS = ['bag', 'ring']

function renderSlot(type) {
  const item   = equipmentManager.getSlot(type)
  const icon   = itemIcons[type]
  const label  = SLOT_LABELS[type]
  const locked = forgeState.lockedType === type
  const lockedClass = locked ? ' slot-locked' : ''

  if (item) {
    return `
      <div class="gear-slot filled${lockedClass}" data-type="${type}" title="${item.name}">
        <span class="tier-badge tier-${item.tier.toLowerCase()}">${item.tier}</span>
        <span class="slot-icon">${icon}</span>
        <div class="slot-type">${label}</div>
        <div class="slot-name">${item.name}</div>
        <span class="slot-lock-btn" title="Lock this slot for next forge">🔒</span>
      </div>`
  }
  return `
    <div class="gear-slot${lockedClass}" data-type="${type}">
      <span class="slot-icon" style="opacity:0.25">${icon}</span>
      <div class="slot-type">${label}</div>
      <div class="slot-empty">Empty</div>
      <span class="slot-lock-btn" title="Lock this slot for next forge">🔒</span>
    </div>`
}

function renderGroup(containerId, slots) {
  const el = document.getElementById(containerId)
  if (el) el.innerHTML = slots.map(renderSlot).join('')
}

function attachLockListeners(containerId) {
  const el = document.getElementById(containerId)
  if (!el) return
  el.addEventListener('click', e => {
    const lockBtn = e.target.closest('.slot-lock-btn')
    if (!lockBtn) return
    const slot = lockBtn.closest('.gear-slot')
    if (!slot) return
    const type = slot.dataset.type
    if (forgeState.lockedType === type) {
      forgeState.clearLock()
    } else {
      forgeState.setLock(type)
    }
  })
}

export function initGearPanel() {
  function render() {
    renderGroup('gear-weapons', WEAPON_SLOTS)
    renderGroup('gear-armor', ARMOR_SLOTS)
    renderGroup('gear-travel', TRAVEL_SLOTS)
  }

  gameManager.onEquipChanged.push(render)
  forgeState.onLockChanged.push(render)

  newItemPanel.onItemEquipped.push(type => {
    // render first so the slot exists, then flash it
    const slot = document.querySelector(`.gear-slot[data-type="${type}"]`)
    if (slot) {
      slot.classList.add('equip-flash')
      slot.addEventListener('animationend', () => slot.classList.remove('equip-flash'), { once: true })
    }
  })

  attachLockListeners('gear-weapons')
  attachLockListeners('gear-armor')
  attachLockListeners('gear-travel')

  render()
}
