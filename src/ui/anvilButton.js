import { gameManager } from '../core/gameManager.js'
import { generate, generateRandom, ItemTier, ItemType, rollTierForWave } from '../items/itemData.js'
import { prng } from '../core/prng.js'
import { newItemPanel } from './newItemPanel.js'
import { forgeState } from './forgeState.js'
import { itemBox } from '../items/itemBox.js'

export function initAnvilButton() {
  const btn = document.getElementById('forgeBtn')
  const costEl = btn.querySelector('.forge-cost')

  function updateState() {
    const locked = !!forgeState.lockedType
    const cost = locked ? 5 : 1
    btn.classList.toggle('disabled', gameManager.scraps < cost)
    btn.classList.toggle('lucky-active', gameManager.luckyForgeCharges > 0 && !locked)
    if (costEl) costEl.textContent = locked ? '5 scraps (locked)' : '1 scrap'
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
        ? generate(locked, rollTierForWave(gameManager.maxWave))
        : generateRandom(gameManager.maxWave)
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
