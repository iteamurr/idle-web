import { gameManager } from '../core/gameManager.js'
import { generate, generateRandom, getTierForWave } from '../items/itemData.js'
import { newItemPanel } from './newItemPanel.js'
import { forgeState } from './forgeState.js'

export function initAnvilButton() {
  const btn      = document.getElementById('forgeBtn')
  const costEl   = btn.querySelector('.forge-cost')

  function updateState() {
    const locked = !!forgeState.lockedType
    const cost = locked ? 2 : 1
    btn.classList.toggle('disabled', gameManager.scraps < cost)
    if (costEl) costEl.textContent = locked ? '2 scraps (locked)' : '1 scrap'
  }

  btn.addEventListener('click', () => {
    const locked = forgeState.lockedType
    const cost = locked ? 2 : 1
    if (gameManager.scraps < cost) return

    for (let i = 0; i < cost; i++) gameManager.spendScrap()

    const item = locked
      ? generate(locked, getTierForWave(gameManager.maxWave))
      : generateRandom()

    if (locked) forgeState.clearLock()

    gameManager.fireItemForged()
    newItemPanel.show(item)
  })

  forgeState.onLockChanged.push(updateState)
  gameManager.onScrapsChanged.push(updateState)
  updateState()
}
