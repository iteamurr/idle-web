import { gameManager } from '../core/gameManager.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { itemBox } from '../items/itemBox.js'
import { itemIcons } from '../items/itemIconLibrary.js'
import { forgeState } from './forgeState.js'
import { newItemPanel } from './newItemPanel.js'
import { ENCHANTMENTS, ENCHANT_COST, applyEnchantment } from '../items/enchantmentData.js'
import { openGearInfoPopup } from './gearInfoPanel.js'

const HELP_CONTENT = {
  lock:    { title: '🔒 Lock Slot',  desc: 'Costs 5 scraps. Forces the next forge to produce an item for this slot type.' },
  enchant: { title: '✦ Enchant',     desc: 'Costs 10 scraps. Applies a random enchantment: Razor +15% stat, Reinforced +20% stat, or Vital +5 HP regen/s.' },
}

function showGearHelp(type) {
  const panel = document.getElementById('gearHelpPanel')
  if (!panel) return
  const c = HELP_CONTENT[type]
  panel.querySelector('.gh-title').textContent = c.title
  panel.querySelector('.gh-desc').textContent = c.desc
  panel.classList.add('show')
}

function hideGearHelp() {
  document.getElementById('gearHelpPanel')?.classList.remove('show')
}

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
    const enchPrefix = item.enchantment
      ? `<span style="color:${item.enchantment.color}">(${item.enchantment.icon})</span> `
      : ''
    return `
      <div class="gear-slot filled${lockedClass}" data-type="${type}" title="${item.name}">
        <span class="tier-badge tier-${item.tier.toLowerCase()}">${item.tier}</span>
        <span class="slot-icon">${icon}</span>
        <div class="slot-type">${label}</div>
        <div class="slot-name">${enchPrefix}${item.name}</div>
        <button class="slot-info-btn" data-info-type="${type}" title="Item info">ⓘ</button>
        <button class="slot-enchant-btn" data-enchant-type="${type}" title="Enchant (${ENCHANT_COST} scraps)">✦</button>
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

function renderBoxSlot(item) {
  const icon = itemIcons[item.type]
  const label = SLOT_LABELS[item.type]
  return `
    <div class="gear-slot box-slot filled" data-box-type="${item.type}" title="${item.name}">
      <span class="tier-badge tier-${item.tier.toLowerCase()}">${item.tier}</span>
      <span class="slot-icon">${icon}</span>
      <div class="slot-type">${label}</div>
      <div class="slot-name">${item.name}</div>
    </div>`
}

function renderBox() {
  const group = document.getElementById('box-group')
  const row   = document.getElementById('gear-box')
  if (!group || !row) return
  const items = itemBox.getAll()
  group.style.display = items.length ? '' : 'none'
  row.innerHTML = items.map(renderBoxSlot).join('')
}

function openBoxItem(type) {
  const item = itemBox.get(type)
  if (!item) return

  let done = false
  function cleanup() {
    if (done) return
    done = true
    const ci = newItemPanel.onClosed.indexOf(onClose)
    if (ci !== -1) newItemPanel.onClosed.splice(ci, 1)
    const ki = newItemPanel.onKept.indexOf(onKeep)
    if (ki !== -1) newItemPanel.onKept.splice(ki, 1)
  }

  // equip or drop — both close the panel → remove from box
  function onClose() { itemBox.remove(type); cleanup() }
  // ✕ / keep — leave in box, just clean up our handlers
  function onKeep() { cleanup() }

  newItemPanel.onClosed.push(onClose)
  newItemPanel.onKept.push(onKeep)
  newItemPanel.show(item)
}

export function initGearPanel() {
  function render() {
    renderGroup('gear-weapons', WEAPON_SLOTS)
    renderGroup('gear-armor', ARMOR_SLOTS)
    renderGroup('gear-travel', TRAVEL_SLOTS)
  }

  gameManager.onEquipChanged.push(render)
  forgeState.onLockChanged.push(render)
  itemBox.onChanged.push(renderBox)

  newItemPanel.onItemEquipped.push(type => {
    const slot = document.querySelector(`.gear-slot[data-type="${type}"]`)
    if (slot) {
      slot.classList.add('equip-flash')
      slot.addEventListener('animationend', () => slot.classList.remove('equip-flash'), { once: true })
    }
  })

  document.getElementById('gear-box')?.addEventListener('click', e => {
    const slot = e.target.closest('.box-slot')
    if (slot) openBoxItem(slot.dataset.boxType)
  })

  function attachEnchantListeners(containerId) {
    const el = document.getElementById(containerId)
    if (!el) return
    el.addEventListener('click', e => {
      const btn = e.target.closest('.slot-enchant-btn')
      if (!btn) return
      const type = btn.dataset.enchantType
      if (!equipmentManager.getSlot(type)) return
      if (gameManager.scraps < ENCHANT_COST) return
      const ids = Object.keys(ENCHANTMENTS)
      const enchId = ids[Math.floor(Math.random() * ids.length)]
      for (let i = 0; i < ENCHANT_COST; i++) gameManager.spendScrap()
      const current = equipmentManager.getSlot(type)
      const enchanted = applyEnchantment(current, enchId)
      equipmentManager.equip(enchanted)
      gameManager.fireEquipChanged()
    })
  }

  function attachHelpListeners(containerId) {
    const el = document.getElementById(containerId)
    if (!el) return
    el.addEventListener('mouseover', e => {
      if (e.target.closest('.slot-lock-btn')) showGearHelp('lock')
      else if (e.target.closest('.slot-enchant-btn')) showGearHelp('enchant')
    })
    el.addEventListener('mouseleave', hideGearHelp)
  }

  function attachInfoListeners(containerId) {
    document.getElementById(containerId)?.addEventListener('click', e => {
      const btn = e.target.closest('.slot-info-btn')
      if (!btn) return
      openGearInfoPopup(btn.dataset.infoType)
    })
  }

  attachLockListeners('gear-weapons')
  attachLockListeners('gear-armor')
  attachLockListeners('gear-travel')
  attachEnchantListeners('gear-weapons')
  attachEnchantListeners('gear-armor')
  attachEnchantListeners('gear-travel')
  attachInfoListeners('gear-weapons')
  attachInfoListeners('gear-armor')
  attachInfoListeners('gear-travel')
  attachHelpListeners('gear-weapons')
  attachHelpListeners('gear-armor')
  attachHelpListeners('gear-travel')

  render()
  renderBox()
}
