import { gameManager } from '../core/gameManager.js'
import { enemy } from '../combat/enemy.js'
import { hero } from '../combat/hero.js'
import { bind } from './bind.js'

const AREAS = [
  { tier: 'D', name: 'Fields', emoji: '🌾', startWave: 1, endLabel: '1–19' },
  { tier: 'C', name: 'Forest', emoji: '🌲', startWave: 20, endLabel: '20–39' },
  { tier: 'B', name: 'Caverns', emoji: '🪨', startWave: 40, endLabel: '40–79' },
  { tier: 'A', name: 'Ruins', emoji: '🏚', startWave: 80, endLabel: '80–139' },
  { tier: 'S', name: 'Abyss', emoji: '🌋', startWave: 140, endLabel: '140+' },
]

export function initMapPanel() {
  const el = document.getElementById('mapPanel')
  if (!el) return

  function activeIdx() {
    for (let i = AREAS.length - 1; i >= 0; i--) if (gameManager.wave >= AREAS[i].startWave) return i
    return 0
  }

  function isUnlocked(a) {
    return gameManager.maxWave >= a.startWave
  }

  function render() {
    const cur = activeIdx()
    el.innerHTML = AREAS.map((a, i) => {
      const unlocked = isUnlocked(a)
      const active = i === cur
      const cls = ['map-row', active ? 'map-active' : '', unlocked ? '' : 'map-locked']
        .filter(Boolean)
        .join(' ')
      const lockLabel = unlocked ? '' : `<span class="map-lock">🔒</span>`
      return `<div class="${cls}" data-idx="${i}" ${unlocked ? 'role="button" tabindex="0"' : ''}>
        <span class="map-emoji">${a.emoji}</span>
        <span class="map-tier" style="color:var(--tier-${a.tier.toLowerCase()})">[${a.tier}]</span>
        <span class="map-name">${a.name}</span>
        <span class="map-range">${a.endLabel}</span>
        ${lockLabel}
      </div>`
    }).join('')

    el.querySelectorAll('.map-row[role="button"]').forEach((row) => {
      row.addEventListener('click', () => travel(parseInt(row.dataset.idx)))
    })
  }

  function travel(idx) {
    const area = AREAS[idx]
    if (!area) return
    if (!isUnlocked(area)) return
    if (enemy.isChest) return
    gameManager.exitFarmMode()
    hero.restore()
    enemy.travelToWave(area.startWave)
  }

  bind(gameManager, 'waveChanged', render)
}
