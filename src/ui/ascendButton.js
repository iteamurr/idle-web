import { gameManager } from '../core/gameManager.js'
import { hero } from '../combat/hero.js'
import { enemy } from '../combat/enemy.js'
import { BALANCE } from '../core/balance.js'

export function initAscendButton() {
  const btn = document.getElementById('ascendBtn')
  const sub = document.getElementById('ascendSub')
  const essenceCount = document.getElementById('essenceCount')
  const essenceBonus = document.getElementById('essenceBonus')
  const essenceStatBonus = document.getElementById('essenceStatBonus')
  const essenceTop = document.getElementById('essenceTopCount')

  function update() {
    const threshold = gameManager.prestigeThreshold
    const ready = gameManager.canPrestige
    btn.classList.toggle('ready', ready)
    btn.disabled = !ready
    sub.textContent = `Wave ${gameManager.maxWave} / ${threshold}`
  }

  function updateEssence(essence) {
    if (essenceCount) essenceCount.textContent = gameManager.ascensions
    if (essenceTop) essenceTop.textContent = essence
    const pct = Math.round(gameManager.ascensions * BALANCE.ESSENCE_SCRAP_BONUS * 100)
    if (essenceBonus) essenceBonus.textContent = `+${pct}% scrap bonus per run`
    const statPct = Math.round(gameManager.ascensions * BALANCE.ASCENSION_STAT_BONUS * 100)
    if (essenceStatBonus) essenceStatBonus.textContent = `+${statPct}% base stats`
  }

  btn.addEventListener('click', () => {
    if (!gameManager.canPrestige) return
    gameManager.prestige()
    hero.restore()
    enemy.spawnForWave(1)
  })

  gameManager.on('waveChanged', update)
  gameManager.on('essenceChanged', updateEssence)

  update()
  updateEssence(gameManager.essence)
}
