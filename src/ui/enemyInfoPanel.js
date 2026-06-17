import { enemy } from '../combat/enemy.js'
import { gameManager } from '../core/gameManager.js'

function render() {
  const el = document.getElementById('enemyInfoPanel')
  if (!el) return

  const e = enemy
  const affix = (!e.isBoss && !e.isChest) ? e.affix : null
  const star = affix ? '(★) ' : ''
  const name = e.isChest ? '📦 Treasure Chest'
    : e.isBoss ? `BOSS: ${e.name}`
    : `${star}${e.name}`

  const statLine = e.isChest
    ? `❤ ${e.maxHp} HP`
    : `❤ ${e.maxHp} HP &nbsp;·&nbsp; ⚔ ${e.attack} / ${(e.attackInterval / 1000).toFixed(1)}s`
  const affixRow = affix
    ? `<div class="gi-ench"><span style="color:${affix.color}">★ ${affix.label}</span> <span class="gi-ench-desc">(${affix.desc ?? ''})</span></div>`
    : ''

  el.innerHTML = `
    <div class="gi-header">👹 ENEMY</div>
    <div class="gi-row">
      <div class="gi-info">
        <div class="gi-name">${name}</div>
        <div class="gi-stat">${statLine}</div>
        ${affixRow}
      </div>
    </div>`
}

export function initEnemyInfoPanel() {
  gameManager.onWaveChanged.push(render)
  gameManager.onEnemyKilled.push(render)
  render()
}
