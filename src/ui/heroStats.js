import { gameManager }      from '../core/gameManager.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager }   from '../core/upgradeManager.js'
import { tokenTreeManager } from '../core/tokenTreeManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
const BASE_DAMAGE      = 5
const BASE_INTERVAL_MS = 1500
const BASE_MAX_HP      = 60

function fmt(base, equip, lvl) {
  let s = `${base}`
  if (equip > 0) s += ` <span class="stat-bonus equip">+${equip}</span>`
  if (lvl  > 0) s += ` <span class="stat-bonus lvl">+${lvl}</span>`
  return s
}

export function initHeroStats() {
  const els = {
    hp:       document.getElementById('statHp'),
    barHp:    document.getElementById('statBarHp'),
    atk:      document.getElementById('statAtk'),
    barAtk:   document.getElementById('statBarAtk'),
    spd:      document.getElementById('statAtkSpeed'),
    barSpd:   document.getElementById('statBarSpd'),
    def:      document.getElementById('statDef'),
    barDef:   document.getElementById('statBarDef'),
    regen:    document.getElementById('statRegen'),
    barRegen: document.getElementById('statBarRegen'),
  }

  function update() {
    const equipAtk  = equipmentManager.attackBonus
    const equipDef  = equipmentManager.defenseBonus
    const equipRegen = equipmentManager.hpRegenBonus
    const lvlAtk    = heroLevelManager.getAttackBonus()
    const lvlHp     = heroLevelManager.getHpBonus()
    const lvlSpd    = heroLevelManager.getAttackSpeedBonus()

    const upgradeHp  = upgradeManager.getEffect('heroHp')
    const treeHp     = tokenTreeManager.getHpBonus()
    const maxHp      = BASE_MAX_HP + upgradeHp + treeHp + lvlHp

    const upgradeSpd = upgradeManager.getEffect('attackSpeed')
    const treeSpdMs  = tokenTreeManager.getAttackSpeedBonus()
    const intervalMs = Math.max(300, BASE_INTERVAL_MS - upgradeSpd - treeSpdMs - lvlSpd)
    const spdSec     = (intervalMs / 1000).toFixed(2)

    const totalAtk = BASE_DAMAGE + equipAtk + lvlAtk

    // HP bar — full = 100% of maxHp
    if (els.hp) els.hp.innerHTML = fmt(BASE_MAX_HP, upgradeHp + treeHp, lvlHp)
    if (els.barHp) els.barHp.style.width = '100%'

    // Attack bar — cap reference 120
    if (els.atk) els.atk.innerHTML = fmt(BASE_DAMAGE, equipAtk, lvlAtk)
    if (els.barAtk) els.barAtk.style.width = Math.min(100, (totalAtk / 120) * 100) + '%'

    // Speed bar — lower is better; show as fraction of base
    if (els.spd) els.spd.textContent = `${spdSec}s`
    if (els.barSpd) {
      const pct = Math.min(100, ((BASE_INTERVAL_MS - intervalMs) / (BASE_INTERVAL_MS - 300)) * 100)
      els.barSpd.style.width = pct + '%'
    }

    // Defense bar — cap reference 80
    if (els.def) {
      els.def.innerHTML = equipDef > 0
        ? `0 <span class="stat-bonus equip">+${equipDef}</span>`
        : '0'
    }
    if (els.barDef) els.barDef.style.width = Math.min(100, (equipDef / 80) * 100) + '%'

    // Regen bar — cap reference 30
    if (els.regen) els.regen.textContent = `${equipRegen} /s`
    if (els.barRegen) els.barRegen.style.width = Math.min(100, (equipRegen / 30) * 100) + '%'
  }

  gameManager.onEquipChanged.push(update)
  gameManager.onHeroLevelChanged.push(update)
  update()
}
