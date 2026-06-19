import { gameManager } from '../core/gameManager.js'
import { enemy } from '../combat/enemy.js'
import { bind } from './bind.js'

export function initBossChallengeButton() {
  const btn = document.getElementById('bossChallengeBtn')
  if (!btn) return

  function update(farmMode) {
    btn.style.display = farmMode.active ? 'block' : 'none'
  }

  btn.addEventListener('click', () => {
    if (!gameManager.farmMode.active) return
    btn.style.display = 'none'
    enemy.spawnBoss(gameManager.farmMode.bossWave)
  })

  bind(gameManager, 'farmModeChanged', update, gameManager.farmMode)
}
