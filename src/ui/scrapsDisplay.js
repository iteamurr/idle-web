import { gameManager } from '../core/gameManager.js'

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

  gameManager.onScrapsChanged.push(update)
  // also refresh when bag bonus changes (equip changes maxScraps)
  gameManager.onEquipChanged.push(() => update(gameManager.scraps))

  update(gameManager.scraps)
}
