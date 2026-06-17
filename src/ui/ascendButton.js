import { gameManager } from '../core/gameManager.js'
import { hero } from '../combat/hero.js'
import { enemy } from '../combat/enemy.js'

export function initAscendButton() {
  const btn    = document.getElementById('ascendBtn')
  const sub    = document.getElementById('ascendSub')
  const essenceCount = document.getElementById('essenceCount')
  const essenceBonus = document.getElementById('essenceBonus')
  const essenceTop   = document.getElementById('essenceTopCount')

  function update() {
    const threshold = gameManager.prestigeThreshold
    const wave = gameManager.wave
    const ready = gameManager.canPrestige
    btn.classList.toggle('ready', ready)
    btn.disabled = !ready
    sub.textContent = `Wave ${wave} / ${threshold}`
  }

  function updateEssence(essence) {
    if (essenceCount) essenceCount.textContent = essence
    if (essenceTop) essenceTop.textContent = essence
    const pct = Math.round(essence * 10)
    if (essenceBonus) essenceBonus.textContent = `+${pct}% scrap bonus per run`
  }

  btn.addEventListener('click', () => {
    if (!gameManager.canPrestige) return
    gameManager.prestige()
    hero.restore()
    enemy.spawnForWave(1)
  })

  gameManager.onWaveChanged.push(update)
  gameManager.onEssenceChanged.push(updateEssence)

  update()
  updateEssence(gameManager.essence)
}
