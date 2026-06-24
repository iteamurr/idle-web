import { gameManager } from '../core/gameManager.js'
import { enemy } from '../combat/enemy.js'

export function initWaveDisplay() {
  const chip = document.getElementById('waveChip')
  const banner = document.getElementById('farmModeBanner')

  function update() {
    const wave = gameManager.wave
    const isBoss = gameManager.isBossWave(wave) || enemy.isBoss
    const farming = gameManager.farmMode.active && !enemy.isBoss

    chip.textContent = farming ? `Wave ${wave} 🌾` : isBoss ? `Wave ${wave} ⚔` : `Wave ${wave}`

    chip.classList.toggle('boss-wave', isBoss || farming)
    chip.classList.toggle('pre-boss', !isBoss && !farming && gameManager.isBossWave(wave + 1))

    if (banner)
      banner.style.display = gameManager.farmMode.active && !enemy.isBoss ? 'block' : 'none'
  }

  gameManager.on('waveChanged', update)
  gameManager.on('farmModeChanged', update)
  enemy.on('hpChanged', update)
  update()
}
