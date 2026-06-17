import { gameManager } from '../core/gameManager.js'
import { generateRandom } from '../items/itemData.js'
import { newItemPanel } from './newItemPanel.js'

export function initAnvilButton() {
  const btn = document.getElementById('forgeBtn')

  function updateState() {
    btn.classList.toggle('disabled', gameManager.scraps <= 0)
  }

  btn.addEventListener('click', () => {
    if (!gameManager.spendScrap()) return
    const item = generateRandom()
    gameManager.fireItemForged()
    newItemPanel.show(item)
  })

  gameManager.onScrapsChanged.push(updateState)
  updateState()
}
