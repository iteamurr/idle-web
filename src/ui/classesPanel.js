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
      const selected  = classManager.selectedClass === id
      const armorType = CLASS_ARMOR_TYPE[id]
      const count     = equipmentManager.countArmorType(armorType)
      const unlocked  = equipmentManager.isSetComplete(armorType)

      const card = document.createElement('div')
      card.className = 'class-card'
        + (selected  ? ' selected' : '')
        + (unlocked  ? '' : ' locked')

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
      btn.textContent = selected ? 'Active' : (unlocked ? 'Select' : 'Locked')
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

  classManager.onClassChanged.push(render)
  gameManager.onEquipChanged.push(render)
  render()
}

export function initAbilityBar() {
  const bar   = document.getElementById('abilityBar')
  const btn   = document.getElementById('abilityBtn')
  const cdEl  = document.getElementById('abilityCooldown')
  const skEl  = document.getElementById('skeletonCount')
  if (!bar || !btn) return

  function update() {
    const cls = classManager.selectedClass
    if (!cls) { bar.style.display = 'none'; return }
    bar.style.display = 'flex'

    const def = CLASS_DEFS[cls]
    const rem = classManager.getAbilityCooldownRemaining()

    btn.textContent = def.abilityName
    btn.disabled = rem > 0

    // class-specific button color + shield active state
    const isShield = cls === 'warrior' && classManager.isShieldActive
    btn.className = 'ability-btn ' + cls + (isShield ? ' shield-active' : '')

    // cooldown text
    if (cdEl) cdEl.textContent = rem > 0 ? `${Math.ceil(rem / 1000)}s` : ''

    // shadowstrike charges
    if (cls === 'rogue' && classManager._shadowstrikeCharges > 0) {
      if (cdEl) cdEl.textContent = `${classManager._shadowstrikeCharges} charge${classManager._shadowstrikeCharges > 1 ? 's' : ''}`
    }

    // skeleton counter
    if (skEl) {
      if (cls === 'deathknight') {
        skEl.style.display = 'inline-flex'
        skEl.textContent = `💀 ${classManager._skeletonCount} / ${CLASS_DEFS.deathknight.maxSkeletons}`
      } else {
        skEl.style.display = 'none'
      }
    }
  }

  btn.addEventListener('click', () => {
    classManager.activateAbility()
    update()
  })

  classManager.onClassChanged.push(update)
  setInterval(update, 250)
  update()
}

function _buildStats(def) {
  const parts = []
  if (def.hpBonus > 0)  parts.push(`<span class="cstat pos">+${def.hpBonus} Max HP</span>`)
  if (def.hpBonus < 0)  parts.push(`<span class="cstat neg">${def.hpBonus} Max HP</span>`)
  if (def.defenseBonus > 0)   parts.push(`<span class="cstat pos">+${def.defenseBonus} Defense</span>`)
  if (def.attackSpeedBonus > 0) parts.push(`<span class="cstat pos">-${def.attackSpeedBonus}ms Attack Interval</span>`)
  if (def.damageMultiplier > 1) parts.push(`<span class="cstat pos">×${def.damageMultiplier} Damage</span>`)
  return parts.join('')
}
