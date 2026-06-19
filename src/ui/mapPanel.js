import { gameManager } from '../core/gameManager.js'
import { enemy } from '../combat/enemy.js'
import { hero } from '../combat/hero.js'
import { bind } from './bind.js'

const AREAS = [
  { tier: 'D', name: 'Fields', startWave: 1, endLabel: '1–9' },
  { tier: 'C', name: 'Forest', startWave: 10, endLabel: '10–19' },
  { tier: 'B', name: 'Caverns', startWave: 20, endLabel: '20–39' },
  { tier: 'A', name: 'Ruins', startWave: 40, endLabel: '40–69' },
  { tier: 'S', name: 'Abyss', startWave: 70, endLabel: '70+' },
]

export function initMapPanel() {
  const el = document.getElementById('mapPanel')
  if (!el) return

  function activeIdx() {
    for (let i = AREAS.length - 1; i >= 0; i--) if (gameManager.wave >= AREAS[i].startWave) return i
    return 0
  }

  function render() {
    const maxWave = gameManager.maxWave
    const cur = activeIdx()
    el.innerHTML = AREAS.map((a, i) => {
      const unlocked = maxWave >= a.startWave
      const active = i === cur
      const cls = ['map-row', active ? 'map-active' : '', unlocked ? '' : 'map-locked']
        .filter(Boolean)
        .join(' ')
      return `<div class="${cls}" data-idx="${i}" ${unlocked ? 'role="button" tabindex="0"' : ''}>
        <span class="map-tier" style="color:var(--tier-${a.tier.toLowerCase()})">[${a.tier}]</span>
        <span class="map-name">${a.name}</span>
        <span class="map-range">${a.endLabel}</span>
        ${unlocked ? '' : '<span class="map-lock">🔒</span>'}
      </div>`
    }).join('')

    el.querySelectorAll('.map-row[role="button"]').forEach((row) => {
      row.addEventListener('click', () => travel(parseInt(row.dataset.idx)))
    })
  }

  function travel(idx) {
    const area = AREAS[idx]
    if (!area) return
    if (gameManager.maxWave < area.startWave) return
    if (enemy.isChest) return
    if (area.startWave >= gameManager.wave) return
    gameManager.exitFarmMode()
    hero.restore()
    enemy.travelToWave(area.startWave)
  }

  bind(gameManager, 'waveChanged', render)
}
