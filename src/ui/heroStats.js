import { gameManager } from '../core/gameManager.js'
import { equipmentManager } from '../items/equipmentManager.js'

export function initHeroStats() {
  const statAtk      = document.getElementById('statAtk')
  const statDef      = document.getElementById('statDef')
  const statRegen    = document.getElementById('statRegen')
  const statBarAtk   = document.getElementById('statBarAtk')
  const statBarDef   = document.getElementById('statBarDef')
  const statBarRegen = document.getElementById('statBarRegen')

  function update() {
    const atk   = equipmentManager.attackBonus
    const def   = equipmentManager.defenseBonus
    const regen = equipmentManager.hpRegenBonus
    if (statAtk) {
      statAtk.innerHTML = atk > 0
        ? `5 <small style="color:var(--green);font-size:9px">+${atk}</small>`
        : '5'
      if (statBarAtk) statBarAtk.style.width = Math.min(100, 5 + atk) + '%'
    }
    if (statDef) {
      statDef.innerHTML = def > 0
        ? `0 <small style="color:var(--green);font-size:9px">+${def}</small>`
        : '0'
      if (statBarDef) statBarDef.style.width = Math.min(100, def * 2) + '%'
    }
    if (statRegen) {
      statRegen.textContent = `${regen} /s`
      if (statBarRegen) statBarRegen.style.width = Math.min(100, regen * 5) + '%'
    }
  }

  gameManager.onEquipChanged.push(update)
  update()
}
