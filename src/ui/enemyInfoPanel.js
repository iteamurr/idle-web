import { enemy } from '../combat/enemy.js'
import { gameManager } from '../core/gameManager.js'
import { bind } from './bind.js'

function render() {
  const el = document.getElementById('enemyInfoPanel')
  if (!el) return

  const e = enemy
  const affix = !e.isBoss && !e.isChest ? e.affix : null
  const affixIcon = affix ? `<span style="color:${affix.color}">★ </span>` : ''
  const nameLabel = e.isChest ? '📦 Treasure Chest' : e.isBoss ? `👑 ${e.name}` : e.name
  const atkRow = e.isChest
    ? ''
    : `<div class="gi-stat">⚔ ${e.attack} dmg / ${(e.attackInterval / 1000).toFixed(1)}s</div>`
  const affixRow = affix
    ? `<div class="gi-ench"><span style="color:${affix.color}">★ ${affix.label}</span><span class="gi-ench-desc"> · ${affix.desc ?? ''}</span></div>`
    : ''

  el.innerHTML = `
    <div class="gi-header">👹 ENEMY</div>
    <div class="gi-row">
      <div class="gi-info">
        <div class="gi-name">
          <span>${affixIcon}${nameLabel}</span>
          <span class="gi-stat">${e.maxHp} ❤</span>
        </div>
        ${atkRow}
        ${affixRow}
      </div>
    </div>`
}

export function initEnemyInfoPanel() {
  bind(gameManager, 'enemySpawned', render)
}
