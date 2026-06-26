import { classManager, CLASS_DEFS } from '../core/classManager.js'
import { hero } from '../combat/hero.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { CLASS_ARMOR_TYPE } from '../items/itemData.js'
import { gameManager } from '../core/gameManager.js'

export function initClassesPanel() {
  const container = document.getElementById('classesPanel')
  if (!container) return

  function render() {
    container.innerHTML = ''
    const grid = document.createElement('div')
    grid.className = 'class-grid'

    for (const [id, def] of Object.entries(CLASS_DEFS)) {
      const selected = classManager.selectedClass === id
      const armorType = CLASS_ARMOR_TYPE[id]
      const count = equipmentManager.countArmorType(armorType)
      const unlocked = equipmentManager.isSetComplete(armorType)

      const card = document.createElement('div')
      card.className = 'class-card' + (selected ? ' selected' : '') + (unlocked ? '' : ' locked')

      const lockBadge = unlocked
        ? `<span class="set-complete-badge armor-${armorType}">✓ ${armorType}</span>`
        : `<span class="set-progress-badge">${count}/4 ${armorType}</span>`

      card.innerHTML = `
        <div class="class-card-header">
          <div class="class-icon">${def.icon}</div>
          <div class="class-name">${def.name}</div>
          ${lockBadge}
        </div>
        <div class="class-stat-list">${_buildStats(def)}</div>
        <div class="class-passive"><b>Passive:</b> ${def.passive}</div>
        <div class="class-active"><b>Active:</b> ${def.active}</div>
      `

      const btn = document.createElement('button')
      btn.className = 'class-select-btn'
      btn.textContent = selected ? 'Active' : unlocked ? 'Select' : 'Locked'
      btn.disabled = selected || !unlocked
      btn.addEventListener('click', () => {
        classManager.selectClass(id)
        hero.recalculateMaxHp()
      })
      card.appendChild(btn)
      grid.appendChild(card)
    }

    container.appendChild(grid)
  }

  classManager.on('classChanged', render)
  gameManager.on('equipChanged', render)
  render()
}

function _buildStats(def) {
  const parts = []
  if (def.hpBonus > 0) parts.push(`<span class="cstat pos">+${def.hpBonus} Max HP</span>`)
  if (def.hpBonus < 0) parts.push(`<span class="cstat neg">${def.hpBonus} Max HP</span>`)
  if (def.defenseBonus > 0)
    parts.push(`<span class="cstat pos">+${def.defenseBonus} Defense</span>`)
  if (def.attackSpeedBonus > 0)
    parts.push(`<span class="cstat pos">-${def.attackSpeedBonus}ms Attack Interval</span>`)
  if (def.damageMultiplier > 1)
    parts.push(`<span class="cstat pos">×${def.damageMultiplier} Damage</span>`)
  return parts.join('')
}
