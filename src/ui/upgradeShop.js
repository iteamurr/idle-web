import { gameManager } from '../core/gameManager.js'
import { upgradeManager, UPGRADES } from '../core/upgradeManager.js'

function render(container) {
  container.innerHTML = ''
  const essence = gameManager.essence

  for (const [id, def] of Object.entries(UPGRADES)) {
    const level = upgradeManager.getLevel(id)
    const maxed = level >= def.maxLevel
    const cost  = upgradeManager.getCost(id)
    const affordable = essence >= cost

    const card = document.createElement('div')
    card.className = 'upgrade-card' + (maxed ? ' upgrade-maxed' : '')

    const info = document.createElement('div')
    info.className = 'upgrade-info'

    const title = document.createElement('div')
    title.className = 'upgrade-name'
    title.textContent = def.name

    const effect = document.createElement('div')
    effect.className = 'upgrade-effect'
    effect.textContent = level > 0 ? def.effectLabel(level) : def.desc

    const levelPips = document.createElement('div')
    levelPips.className = 'upgrade-pips'
    for (let i = 0; i < def.maxLevel; i++) {
      const pip = document.createElement('span')
      pip.className = 'upgrade-pip' + (i < level ? ' filled' : '')
      levelPips.appendChild(pip)
    }

    info.appendChild(title)
    info.appendChild(effect)
    info.appendChild(levelPips)

    const btn = document.createElement('button')
    btn.className = 'upgrade-buy-btn'
    if (maxed) {
      btn.textContent = 'MAX'
      btn.disabled = true
    } else {
      btn.textContent = `${cost}✨`
      btn.disabled = !affordable
      btn.addEventListener('click', () => {
        if (!upgradeManager.canBuy(id, gameManager.essence)) return
        gameManager.essence -= cost
        upgradeManager.buy(id)
        gameManager._emit(gameManager.onEssenceChanged, gameManager.essence)
      })
    }

    card.appendChild(info)
    card.appendChild(btn)
    container.appendChild(card)
  }
}

export function initUpgradeShop() {
  const container = document.getElementById('upgradeShopContainer')
  if (!container) return

  const refresh = () => render(container)
  gameManager.onEssenceChanged.push(refresh)
  upgradeManager.onUpgradesChanged.push(refresh)
  refresh()
}
