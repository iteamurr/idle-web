import { gameManager } from '../core/gameManager.js'
import { speedManager } from '../core/speedManager.js'
import { saveManager } from '../core/saveManager.js'
import { hero } from '../combat/hero.js'
import { enemy } from '../combat/enemy.js'
import { heroAutoAttack } from '../combat/heroAutoAttack.js'

function applySpeed(multiplier) {
  speedManager.multiplier = multiplier
  heroAutoAttack.restart()
  // restart enemy and hero regen loops at new speed
  if (enemy._timer) enemy._startAttackLoop()
  hero.startRegenTick()
}

export function initAdminPanel() {
  // ── Speed buttons ──
  const speedBtns = document.querySelectorAll('.admin-speed-btn')
  speedBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      speedBtns.forEach(b => b.classList.remove('active'))
      btn.classList.add('active')
      applySpeed(Number(btn.dataset.speed))
    })
  })

  // ── Reset ──
  document.getElementById('adminReset')?.addEventListener('click', () => {
    if (!confirm('Reset ALL progress? This cannot be undone.')) return
    saveManager.clear()
    location.reload()
  })

  // ── Scraps ──
  const scrapsInput = document.getElementById('adminScrapsInput')
  document.getElementById('adminScrapsSet')?.addEventListener('click', () => {
    const val = parseInt(scrapsInput?.value ?? '', 10)
    if (isNaN(val) || val < 0) return
    gameManager.scraps = Math.min(val, gameManager.maxScraps)
    gameManager._emit(gameManager.onScrapsChanged, gameManager.scraps)
    if (scrapsInput) scrapsInput.value = ''
  })
}
