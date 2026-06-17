import { gameManager } from '../core/gameManager.js'

function togglePanel(showEl, hideEl, chip, otherChip) {
  const isOpen = showEl.classList.contains('show')
  hideEl.classList.remove('show')
  otherChip?.classList.remove('active')
  if (isOpen) {
    showEl.classList.remove('show')
    chip.classList.remove('active')
  } else {
    showEl.classList.add('show')
    chip.classList.add('active')
  }
}

export function initSidebarToggle() {
  const tokensTopCount = document.getElementById('tokensTopCount')
  function updateTokensDisplay(n) {
    if (tokensTopCount) tokensTopCount.textContent = n ?? gameManager.tokens
  }
  gameManager.onTokensChanged.push(updateTokensDisplay)
  updateTokensDisplay()

  const tokenChip    = document.getElementById('tokenChip')
  const essenceChip  = document.getElementById('essenceChip')
  const tokenPanel   = document.getElementById('tokenPanel')
  const essencePanel = document.getElementById('essencePanel')

  if (tokenChip && tokenPanel) {
    tokenChip.addEventListener('click', () => togglePanel(tokenPanel, essencePanel, tokenChip, essenceChip))
  }
  if (essenceChip && essencePanel) {
    essenceChip.addEventListener('click', () => togglePanel(essencePanel, tokenPanel, essenceChip, tokenChip))
  }
}
