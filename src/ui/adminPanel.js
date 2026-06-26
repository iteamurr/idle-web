import { gameManager } from '../core/gameManager.js'
import { speedManager } from '../core/speedManager.js'
import { saveManager } from '../core/saveManager.js'
import { hero } from '../combat/hero.js'
import { enemy } from '../combat/enemy.js'
import { heroAutoAttack } from '../combat/heroAutoAttack.js'
import { autoForge } from './autoForge.js'

function applySpeed(multiplier) {
  speedManager.multiplier = multiplier
  heroAutoAttack.start()
  if (enemy._timer) enemy._startAttackLoop()
  hero.startRegenTick()
  autoForge.restartIfRunning()
}

export function initAdminPanel() {
  const panel = document.getElementById('adminPanel')
  document.addEventListener('keydown', (e) => {
    if (e.key === '`' && panel)
      panel.style.display = panel.style.display === 'none' ? 'flex' : 'none'
  })

  // ── Speed buttons ──
  const speedBtns = document.querySelectorAll('.admin-speed-btn')
  speedBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      speedBtns.forEach((b) => b.classList.remove('active'))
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
    gameManager.setScraps(val)
    if (scrapsInput) scrapsInput.value = ''
  })

  // ── Lockpicks ──
  const lpInput = document.getElementById('adminLpInput')
  document.getElementById('adminLpAdd')?.addEventListener('click', () => {
    const val = parseInt(lpInput?.value ?? '', 10)
    if (isNaN(val) || val <= 0) return
    gameManager.addLockpicks(val)
    if (lpInput) lpInput.value = ''
  })

  // ── Spawn Chest ──
  document.getElementById('adminSpawnChest')?.addEventListener('click', () => {
    if (!enemy.isChest) enemy.spawnChest(gameManager.wave)
  })
}
