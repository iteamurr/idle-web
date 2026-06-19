import { gameManager } from '../core/gameManager.js'
import { bind } from './bind.js'

export function initScrapsDisplay() {
  const bar   = document.getElementById('scrapsBar')
  const count = document.getElementById('scrapsCount')
  const topCount = document.getElementById('scrapsTopCount')

  function update(scraps) {
    const max = gameManager.maxScraps
    if (bar)   bar.style.width    = (scraps / max * 100) + '%'
    if (count) count.textContent  = `${scraps} / ${max}`
    if (topCount) topCount.textContent = `${scraps}/${max}`
  }

  bind(gameManager, 'scrapsChanged', update, gameManager.scraps)
  // also refresh when bag bonus changes (equip changes maxScraps)
  gameManager.on('equipChanged', () => update(gameManager.scraps))
}
