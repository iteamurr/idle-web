import { gameManager } from '../core/gameManager.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { itemBox } from '../items/itemBox.js'
import { itemIcons } from '../items/itemData.js'
import { forgeState } from './forgeState.js'
import { newItemPanel } from './newItemPanel.js'
import { ENCHANTMENTS, ENCHANT_COST, applyEnchantment } from '../items/enchantmentData.js'
import { openGearInfoPopup } from './gearInfoPanel.js'

const HELP_CONTENT = {
  lock: {
    title: '🔒 Lock Slot',
    desc: 'Costs 5 scraps. Forces the next forge to produce an item for this slot type.',
  },
  enchant: {
    title: '✦ Enchant',
    desc: 'Costs 10 scraps. Applies a random enchantment: Razor +15% stat, Reinforced +20% stat, or Vital +5 HP regen/s.',
  },
}

let _helpTimer = null

function showGearHelp(type, anchorEl) {
  const panel = document.getElementById('gearHelpPanel')
  if (!panel) return
  const c = HELP_CONTENT[type]
  panel.querySelector('.gh-title').textContent = c.title
  panel.querySelector('.gh-desc').textContent = c.desc
  const rect = anchorEl.getBoundingClientRect()
  panel.style.left = `${rect.right + 8}px`
  panel.style.top = `${rect.top}px`
  panel.classList.add('show')
}

function hideGearHelp() {
  clearTimeout(_helpTimer)
  _helpTimer = null
  document.getElementById('gearHelpPanel')?.classList.remove('show')
}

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

const WEAPON_SLOTS = ['leftHand', 'rightHand']
const ARMOR_SLOTS = ['helmet', 'bodyArmor', 'boots', 'coat']
const TRAVEL_SLOTS = ['bag', 'ring']

function renderSlot(type) {
  const item = equipmentManager.getSlot(type)
  const icon = itemIcons[type]
  const label = SLOT_LABELS[type]
  const locked = forgeState.lockedType === type
  const lockedClass = locked ? ' slot-locked' : ''

  if (item) {
    const enchPrefix = item.enchantment
      ? `<span style="color:${item.enchantment.color}">(${item.enchantment.icon})</span> `
      : ''
    const armorBadge =
      (item.armorType ?? null)
        ? `<span class="armor-type-badge armor-${item.armorType}">${item.armorType[0].toUpperCase()}</span>`
        : ''
    return `
      <div class="gear-slot filled${lockedClass}" data-type="${type}">
        <span class="tier-badge tier-${item.tier.toLowerCase()}">${item.tier}</span>
        <span class="slot-icon">${icon}</span>
        <div class="slot-type">${label}</div>
        <div class="slot-name">${enchPrefix}${item.name}</div>
        <button class="slot-info-btn" data-info-type="${type}" title="Item info">ⓘ</button>
        <div class="slot-bottom-left">
          <button class="slot-enchant-btn" data-enchant-type="${type}">✦</button>
          ${armorBadge}
        </div>
        <span class="slot-lock-btn">🔒</span>
      </div>`
  }
  return `
    <div class="gear-slot${lockedClass}" data-type="${type}">
      <span class="slot-icon" style="opacity:0.25">${icon}</span>
      <div class="slot-type">${label}</div>
      <div class="slot-empty">Empty</div>
      <span class="slot-lock-btn">🔒</span>
    </div>`
}

function renderGroup(containerId, slots) {
  const el = document.getElementById(containerId)
  if (el) el.innerHTML = slots.map(renderSlot).join('')
}

function renderArmorGroup() {
  const el = document.getElementById('gear-armor')
  if (!el) return

  // count pieces per armor type
  const counts = { heavy: 0, light: 0, death: 0 }
  for (const type of ARMOR_SLOTS) {
    const t = equipmentManager.getSlot(type)?.armorType ?? null
    if (t) counts[t]++
  }

  // find dominant type (highest count, min 1)
  const dominant = Object.entries(counts)
    .sort(([, a], [, b]) => b - a)
    .find(([, n]) => n > 0)

  // update label
  const group = el.closest('.gear-group')
  const labelEl = group?.querySelector('.gear-group-label')
  if (labelEl) {
    const complete = Object.keys(counts).find((t) => counts[t] === 4)
    if (complete) {
      labelEl.innerHTML = `Armor <span class="set-complete-badge armor-${complete}">✓ ${complete}</span>`
    } else if (dominant && dominant[1] >= 2) {
      labelEl.innerHTML = `Armor <span class="set-partial armor-${dominant[0]}">${dominant[1]}/4 ${dominant[0]}</span>`
    } else {
      labelEl.textContent = 'Armor'
    }
  }

  // tint the grid based on dominant type (≥2 pieces)
  el.classList.remove('set-tint-heavy', 'set-tint-light', 'set-tint-death')
  if (dominant && dominant[1] >= 2) el.classList.add(`set-tint-${dominant[0]}`)

  el.innerHTML = ARMOR_SLOTS.map(renderSlot).join('')
}

function attachLockListeners(containerId) {
  const el = document.getElementById(containerId)
  if (!el) return
  el.addEventListener('click', (e) => {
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

// Review itemBox items sequentially in newItemPanel.
// Equip/drop removes from box and advances. ✕ stops review, rest stay in box.
function startBoxReview() {
  const types = itemBox.getAll().map((i) => i.type)
  if (types.length === 0) return
  reviewNext(types, 0)
}

function reviewNext(types, index) {
  // Skip types that were removed during this review session
  while (index < types.length && !itemBox.get(types[index])) index++
  if (index >= types.length) return

  const item = itemBox.get(types[index])

  let done = false
  function cleanup() {
    if (done) return
    done = true
    const ci = newItemPanel.onClosed.indexOf(onClose)
    if (ci !== -1) newItemPanel.onClosed.splice(ci, 1)
    const ki = newItemPanel.onKept.indexOf(onKeep)
    if (ki !== -1) newItemPanel.onKept.splice(ki, 1)
  }

  // Equip or drop: remove from box, advance to next
  function onClose() {
    cleanup()
    itemBox.remove(item.type)
    reviewNext(types, index + 1)
  }
  // ✕: stop reviewing, remaining items stay in box as-is
  function onKeep() {
    cleanup()
  }

  newItemPanel.show(item)
  newItemPanel.onClosed.push(onClose)
  newItemPanel.onKept.push(onKeep)
}

export function initGearPanel() {
  function render() {
    renderGroup('gear-weapons', WEAPON_SLOTS)
    renderArmorGroup()
    renderGroup('gear-travel', TRAVEL_SLOTS)
  }

  gameManager.on('equipChanged', render)
  forgeState.on('lockChanged', render)

  newItemPanel.onItemEquipped.push((type) => {
    const slot = document.querySelector(`.gear-slot[data-type="${type}"]`)
    if (slot) {
      slot.classList.add('equip-flash')
      slot.addEventListener('animationend', () => slot.classList.remove('equip-flash'), {
        once: true,
      })
    }
  })

  document.getElementById('reviewBtn')?.addEventListener('click', startBoxReview)

  function attachEnchantListeners(containerId) {
    const el = document.getElementById(containerId)
    if (!el) return
    el.addEventListener('click', (e) => {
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
    el.addEventListener('mouseover', (e) => {
      const lockBtn = e.target.closest('.slot-lock-btn')
      const enchBtn = e.target.closest('.slot-enchant-btn')
      const btn = lockBtn || enchBtn
      if (!btn) {
        hideGearHelp()
        return
      }
      clearTimeout(_helpTimer)
      const type = lockBtn ? 'lock' : 'enchant'
      _helpTimer = setTimeout(() => showGearHelp(type, btn), 1500)
    })
    el.addEventListener('mouseleave', hideGearHelp)
  }

  function attachInfoListeners(containerId) {
    document.getElementById(containerId)?.addEventListener('click', (e) => {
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
}
