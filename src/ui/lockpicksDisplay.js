import { gameManager } from '../core/gameManager.js'

let _autoOpen = true

export function isAutoOpen() { return _autoOpen }

export function initLockpicksDisplay() {
  const countEl = document.getElementById('lpTopCount')
  const autoBtn = document.getElementById('lpAutoBtn')

  function update(n) {
    if (countEl) countEl.textContent = n
  }

  autoBtn?.classList.add('active')
  autoBtn?.addEventListener('click', () => {
    _autoOpen = !_autoOpen
    autoBtn.classList.toggle('active', _autoOpen)
  })

  gameManager.onLockpicksChanged.push(update)
  update(gameManager.lockpicks)
}
