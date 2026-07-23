import { gameManager } from '../core/gameManager.js'
import { generate, generateRandom, ItemTier, ItemType } from '../items/itemData.js'
import { prng } from '../core/prng.js'
import { newItemPanel } from './newItemPanel.js'
import { forgeState } from './forgeState.js'
import { itemBox } from '../items/itemBox.js'

export function initAnvilButton() {
  const btn = document.getElementById('forgeBtn')
  const costNumEl = document.getElementById('forgeCostNum')
  const lockIconEl = document.getElementById('forgeLockIcon')

  function updateState() {
    const locked = !!forgeState.lockedType
    const cost = locked ? 5 : 1
    btn.classList.toggle('disabled', gameManager.scraps < cost)
    btn.classList.toggle('lucky-active', gameManager.luckyForgeCharges > 0 && !locked)
    if (costNumEl) costNumEl.textContent = cost
    if (lockIconEl) lockIconEl.style.display = locked ? '' : 'none'
  }

  btn.addEventListener('click', () => {
    const locked = forgeState.lockedType
    const cost = locked ? 5 : 1
    if (gameManager.scraps < cost) return

    for (let i = 0; i < cost; i++) gameManager.spendScrap()

    let item
    if (!locked && gameManager.luckyForgeCharges > 0) {
      const types = Object.values(ItemType)
      item = generate(types[Math.floor(prng() * types.length)], ItemTier.S)
      gameManager.consumeLuckyForge()
    } else {
      item = locked
        ? generate(locked, gameManager.rollForgeTier())
        : generateRandom(gameManager.rollForgeTier())
    }

    if (locked) forgeState.clearLock()

    gameManager.fireItemForged()
    newItemPanel.show(item, { keepHandler: (kept) => itemBox.add(kept) })
  })

  forgeState.on('lockChanged', updateState)
  gameManager.on('scrapsChanged', updateState)
  gameManager.on('tokensChanged', updateState)
  updateState()
}
