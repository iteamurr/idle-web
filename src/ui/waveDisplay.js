import { gameManager } from '../core/gameManager.js'

export function initWaveDisplay() {
  const chip = document.getElementById('waveChip')

  function update(wave) {
    chip.textContent = `Wave ${wave}`
  }

  gameManager.onWaveChanged.push(update)
  update(gameManager.wave)
}
