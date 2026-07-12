import { gameManager } from '../core/gameManager.js'
import { BALANCE } from '../core/balance.js'

const TIER_ORDER = ['D', 'C', 'B', 'A', 'S']

function weightsAtLevel(forgeLevel) {
  const raw = TIER_ORDER.map((t) => {
    const { base, growth } = BALANCE.FORGE_TIER_WEIGHTS[t]
    return base * Math.pow(growth, forgeLevel)
  })
  const total = raw.reduce((a, b) => a + b, 0)
  return raw.map((w) => (w / total) * 100)
}

export function initForgeLevelPanel() {
  const levelEl = document.getElementById('flpLevel')
  const costEl = document.getElementById('flpCost')
  const upgradeBtn = document.getElementById('flpUpgradeBtn')
  const tiersEl = document.getElementById('flpTiers')
  if (!upgradeBtn) return

  function render() {
    levelEl.textContent = gameManager.forgeLevel
    costEl.textContent = gameManager.forgeUpgradeCost
    upgradeBtn.disabled = gameManager.scraps < gameManager.forgeUpgradeCost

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

  gameManager.on('scrapsChanged', render)
  gameManager.on('forgeLevelChanged', render)
  render()
}
