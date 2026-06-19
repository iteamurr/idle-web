import { gameManager }     from '../core/gameManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
import { bind } from './bind.js'

const STAT_DEFS = [
  { key: 'power',     icon: '⚔', label: 'Power',     fmt: n => `+${n * 4} atk`  },
  { key: 'vitality',  icon: '❤', label: 'Vitality',  fmt: n => `+${n * 12} HP`  },
  { key: 'quickness', icon: '⚡', label: 'Quickness', fmt: n => `−${n * 60}ms`   }
]

export function initHeroLevelPanel() {
  const levelPanelNum  = document.getElementById('levelPanelNum')
  const levelPanelFill = document.getElementById('levelPanelFill')
  const levelPanelXp   = document.getElementById('levelPanelXpText')
  const statPointsEl   = document.getElementById('statPointsAvail')
  const allocList      = document.getElementById('statAllocList')

  if (allocList && !allocList.dataset.built) {
    allocList.dataset.built = '1'
    for (const def of STAT_DEFS) {
      const row = document.createElement('div')
      row.className = 'stat-alloc-row'
      row.dataset.stat = def.key
      row.innerHTML = `
        <span class="stat-alloc-icon">${def.icon}</span>
        <div class="stat-alloc-info">
          <span class="stat-alloc-name">${def.label}</span>
          <span class="stat-alloc-effect" id="allocEffect-${def.key}">—</span>
        </div>
        <span class="stat-alloc-val" id="alloc-${def.key}">0</span>
        <button class="stat-alloc-btn" id="allocBtn-${def.key}">+</button>
      `
      allocList.appendChild(row)
      document.getElementById(`allocBtn-${def.key}`).addEventListener('click', () => {
        heroLevelManager.allocateStat(def.key)
      })
    }
  }

  function update() {
    const lvl      = heroLevelManager.level
    const xp       = heroLevelManager.xp
    const xpNeeded = heroLevelManager.xpForLevel(lvl)
    const pts      = heroLevelManager.statPoints
    const pct      = Math.min(100, (xp / xpNeeded) * 100)

    if (levelPanelNum)  levelPanelNum.textContent = lvl
    if (levelPanelFill) levelPanelFill.style.width = pct + '%'
    if (levelPanelXp)   levelPanelXp.textContent   = `${xp} / ${xpNeeded} XP`
    if (statPointsEl)   statPointsEl.textContent   = pts

    for (const def of STAT_DEFS) {
      const n       = heroLevelManager.stats[def.key]
      const valEl   = document.getElementById(`alloc-${def.key}`)
      const btnEl   = document.getElementById(`allocBtn-${def.key}`)
      const fxEl    = document.getElementById(`allocEffect-${def.key}`)
      if (valEl) valEl.textContent = n
      if (btnEl) btnEl.disabled = pts <= 0
      if (fxEl)  fxEl.textContent = `${def.fmt(n)} → ${def.fmt(n + 1)}`
    }
  }

  function updateBar() {
    const lvl      = heroLevelManager.level
    const xp       = heroLevelManager.xp
    const xpNeeded = heroLevelManager.xpForLevel(lvl)
    const pct      = Math.min(100, (xp / xpNeeded) * 100)

    const numEl  = document.getElementById('heroLevelNum')
    const fill   = document.getElementById('levelBarFill')
    const xpText = document.getElementById('levelXpCount')
    if (numEl)  numEl.textContent  = lvl
    if (fill)   fill.style.width   = pct + '%'
    if (xpText) xpText.textContent = `${xp} / ${xpNeeded} XP`
  }

  function fullUpdate() { update(); updateBar() }

  bind(gameManager, 'heroLevelChanged', fullUpdate)
}
