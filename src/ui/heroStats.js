import { gameManager } from '../core/gameManager.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { upgradeManager } from '../core/upgradeManager.js'
import { tokenTreeManager } from '../core/tokenTreeManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
import { classManager } from '../core/classManager.js'
import { BALANCE } from '../core/balance.js'
const BASE_DAMAGE = 5
const BASE_INTERVAL_MS = 1500
const BASE_MAX_HP = 60

function ascBonus(base) {
  return Math.round(base * (1 + gameManager.ascensions * BALANCE.ASCENSION_STAT_BONUS)) - base
}

function fmt(base, equip, lvl, asc = 0) {
  let s = `${base}`
  if (asc > 0) s += ` <span class="stat-bonus asc">+${asc}</span>`
  if (equip > 0) s += ` <span class="stat-bonus equip">+${equip}</span>`
  if (lvl > 0) s += ` <span class="stat-bonus lvl">+${lvl}</span>`
  return s
}

function fmtSpd(upgradeMs, treeMs, lvlMs) {
  const permanentMs = upgradeMs + treeMs
  const finalMs = Math.max(300, BASE_INTERVAL_MS - permanentMs - lvlMs)
  let s = `${(finalMs / 1000).toFixed(2)}s`
  if (permanentMs > 0) s += ` <span class="stat-bonus asc">−${permanentMs}ms</span>`
  if (lvlMs > 0) s += ` <span class="stat-bonus lvl">−${lvlMs}ms</span>`
  return s
}

function fmtRegen(equipRegen, ratePct) {
  if (equipRegen <= 0) return '0 /s'
  const final = Math.max(1, Math.round(equipRegen * (1 + ratePct / 100)))
  let s = `${final} /s`
  if (ratePct > 0) s += ` <span class="stat-bonus asc">+${ratePct}%</span>`
  return s
}

export function initHeroStats() {
  const els = {
    hp: document.getElementById('statHp'),
    atk: document.getElementById('statAtk'),
    spd: document.getElementById('statAtkSpeed'),
    def: document.getElementById('statDef'),
    regen: document.getElementById('statRegen'),
    crit: document.getElementById('statCrit'),
    critRow: document.getElementById('statCritRow'),
  }

  function update() {
    const equipAtk = equipmentManager.attackBonus
    const equipDef = equipmentManager.defenseBonus
    const equipRegen = equipmentManager.hpRegenBonus
    const lvlAtk = heroLevelManager.getAttackBonus()
    const lvlHp = heroLevelManager.getHpBonus()
    const lvlSpd = heroLevelManager.getAttackSpeedBonus()

    const upgradeHp = upgradeManager.getEffect('heroHp')
    const upgradeAtk = upgradeManager.getEffect('flatDamage')
    const upgradeSpd = upgradeManager.getEffect('attackSpeed')
    const upgradeRegenPct = upgradeManager.getEffect('regenRate')

    const treeHp = tokenTreeManager.getHpBonus()
    const treeAtk = tokenTreeManager.getAttackBonus()
    const treeSpdMs = tokenTreeManager.getAttackSpeedBonus()
    const treeRegenPct = tokenTreeManager.getRegenRateBonus()

    const classHp = classManager.getHpBonus()
    const setHp = equipmentManager.setHpBonus

    if (els.hp)
      els.hp.innerHTML = fmt(
        BASE_MAX_HP,
        setHp,
        lvlHp,
        ascBonus(BASE_MAX_HP) + upgradeHp + treeHp + classHp
      )
    if (els.atk)
      els.atk.innerHTML = fmt(
        BASE_DAMAGE,
        equipAtk,
        lvlAtk,
        ascBonus(BASE_DAMAGE) + upgradeAtk + treeAtk
      )
    if (els.spd) els.spd.innerHTML = fmtSpd(upgradeSpd, treeSpdMs, lvlSpd)
    if (els.def) els.def.innerHTML = fmt(0, equipDef, 0)
    if (els.regen) els.regen.innerHTML = fmtRegen(equipRegen, upgradeRegenPct + treeRegenPct)

    const critPct = Math.round(classManager.getCritChance() * 100 + tokenTreeManager.getCritBonus())
    if (els.critRow) els.critRow.style.display = critPct > 0 ? '' : 'none'
    if (els.crit) els.crit.textContent = `${critPct}%`
  }

  gameManager.on('equipChanged', update)
  gameManager.on('heroLevelChanged', update)
  gameManager.on('prestige', update)
  classManager.on('classChanged', update)
  tokenTreeManager.on('treeChanged', update)
  update()
}
