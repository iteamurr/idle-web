import { gameManager } from '../core/gameManager.js'
import { TIER_ORDER, forgeTierWeights } from '../items/itemData.js'

function weightsAtLevel(forgeLevel) {
  const raw = forgeTierWeights(forgeLevel)
  const total = raw.reduce((a, b) => a + b, 0)
  return raw.map((w) => (w / total) * 100)
}

export function initForgeLevelPanel() {
  const levelEl = document.getElementById('flpLevel')
  const costEl = document.getElementById('flpCost')
  const upgradeBtn = document.getElementById('flpUpgradeBtn')
  const tiersEl = document.getElementById('flpTiers')
  const badge = document.getElementById('flpBadge')
  const panel = document.getElementById('flpPanel')
  const forgeBtn = document.getElementById('forgeBtn')
  if (!upgradeBtn) return

  function render() {
    levelEl.textContent = gameManager.forgeLevel
    costEl.textContent = gameManager.forgeUpgradeCost
    const canAfford = gameManager.essence >= gameManager.forgeUpgradeCost
    upgradeBtn.disabled = !canAfford
    badge?.classList.toggle('affordable', canAfford)

    const nowPct = weightsAtLevel(gameManager.forgeLevel)
    const nextPct = weightsAtLevel(gameManager.forgeLevel + 1)
    tiersEl.innerHTML = TIER_ORDER.map(
      (t, i) =>
        `<tr><td style="color:var(--tier-${t.toLowerCase()})">${t}</td><td>${nowPct[i].toFixed(2)}%</td><td>${nextPct[i].toFixed(2)}%</td></tr>`
    ).join('')
  }

  upgradeBtn.addEventListener('click', () => {
    gameManager.purchaseForgeUpgrade()
  })

  badge?.addEventListener('click', (e) => {
    e.stopPropagation()
    panel?.classList.toggle('show')
  })

  badge?.addEventListener('mouseenter', () => forgeBtn?.classList.add('badge-hover'))
  badge?.addEventListener('mouseleave', () => forgeBtn?.classList.remove('badge-hover'))

  gameManager.on('essenceChanged', render)
  gameManager.on('forgeLevelChanged', render)
  render()
}
