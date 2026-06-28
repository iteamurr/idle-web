import { gameManager } from '../core/gameManager.js'
import { enemy } from '../combat/enemy.js'
import { hero } from '../combat/hero.js'
import { bind } from './bind.js'

const AREAS = [
  { tier: 'D', name: 'Fields', emoji: '🌾', startWave: 1, endLabel: '1–19', requiredAscensions: 0 },
  {
    tier: 'C',
    name: 'Forest',
    emoji: '🌲',
    startWave: 20,
    endLabel: '20–39',
    requiredAscensions: 2,
  },
  {
    tier: 'B',
    name: 'Caverns',
    emoji: '🪨',
    startWave: 40,
    endLabel: '40–79',
    requiredAscensions: 4,
  },
  {
    tier: 'A',
    name: 'Ruins',
    emoji: '🏚',
    startWave: 80,
    endLabel: '80–139',
    requiredAscensions: 7,
  },
  {
    tier: 'S',
    name: 'Abyss',
    emoji: '🌋',
    startWave: 140,
    endLabel: '140+',
    requiredAscensions: 11,
  },
]

export function initMapPanel() {
  const el = document.getElementById('mapPanel')
  if (!el) return

  function activeIdx() {
    for (let i = AREAS.length - 1; i >= 0; i--) if (gameManager.wave >= AREAS[i].startWave) return i
    return 0
  }

  function isUnlocked(a) {
    // permanently unlocked after enough ascensions, or reached this run
    return gameManager.ascensions >= a.requiredAscensions || gameManager.maxWave >= a.startWave
  }

  function render() {
    const cur = activeIdx()
    el.innerHTML = AREAS.map((a, i) => {
      const unlocked = isUnlocked(a)
      const active = i === cur
      const cls = ['map-row', active ? 'map-active' : '', unlocked ? '' : 'map-locked']
        .filter(Boolean)
        .join(' ')
      const needed = a.requiredAscensions - gameManager.ascensions
      const lockLabel = unlocked ? '' : `<span class="map-lock">🔒 ${needed}↑</span>`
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
