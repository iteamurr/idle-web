import { gameManager } from '../core/gameManager.js'

export function initSidebarToggle() {
  const tokensTopCount = document.getElementById('tokensTopCount')
  function updateTokensDisplay(n) {
    if (tokensTopCount) tokensTopCount.textContent = n ?? gameManager.tokens
  }
  gameManager.on('tokensChanged', updateTokensDisplay)
  updateTokensDisplay()

  const essenceTopCount = document.getElementById('essenceTopCount')
  function updateEssenceDisplay(n) {
    if (essenceTopCount) essenceTopCount.textContent = n ?? gameManager.essence
  }
  gameManager.on('essenceChanged', updateEssenceDisplay)
  updateEssenceDisplay()

  const tokenChip = document.getElementById('tokenChip')
  const essenceChip = document.getElementById('essenceChip')
  const enemyInfoBtn = document.getElementById('enemyInfoBtn')
  const tokenPanel = document.getElementById('tokenPanel')
  const essencePanel = document.getElementById('essencePanel')
  const enemyInfoPanel = document.getElementById('enemyInfoPanel')

  const panels = [tokenPanel, essencePanel, enemyInfoPanel]
  const chips = [tokenChip, essenceChip, enemyInfoBtn]

  function closeAll() {
    panels.forEach((p) => p?.classList.remove('show'))
    chips.forEach((c) => c?.classList.remove('active'))
  }

  function toggle(panel, chip) {
    const isOpen = panel.classList.contains('show')
    closeAll()
    if (!isOpen) {
      panel.classList.add('show')
      chip.classList.add('active')
    }
  }

  tokenChip?.addEventListener('click', () => toggle(tokenPanel, tokenChip))
  essenceChip?.addEventListener('click', () => toggle(essencePanel, essenceChip))
  enemyInfoBtn?.addEventListener('click', () => toggle(enemyInfoPanel, enemyInfoBtn))
}
