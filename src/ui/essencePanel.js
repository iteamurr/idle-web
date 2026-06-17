import { gameManager } from '../core/gameManager.js'
import { upgradeManager, UPGRADES } from '../core/upgradeManager.js'

function render(container) {
  container.innerHTML = ''
  const essence = gameManager.essence

  const header = document.createElement('div')
  header.className = 'ep-header'
  header.innerHTML = `
    <span class="ep-title">ESSENCE UPGRADES</span>
    <span class="ep-balance">✨ ${essence}</span>`
  container.appendChild(header)

  for (const [id, def] of Object.entries(UPGRADES)) {
    const level = upgradeManager.getLevel(id)
    const maxed = level >= def.maxLevel
    const cost  = upgradeManager.getCost(id)
    const affordable = essence >= cost

    const card = document.createElement('div')
    card.className = 'ep-card' + (maxed ? ' ep-maxed' : '')

    const info = document.createElement('div')
    info.className = 'ep-info'

    const title = document.createElement('div')
    title.className = 'ep-name'
    title.textContent = def.name

    const effect = document.createElement('div')
    effect.className = 'ep-effect'
    effect.textContent = level > 0 ? def.effectLabel(level) : def.desc

    const pips = document.createElement('div')
    pips.className = 'ep-pips'
    for (let i = 0; i < def.maxLevel; i++) {
      const pip = document.createElement('span')
      pip.className = 'ep-pip' + (i < level ? ' filled' : '')
      pips.appendChild(pip)
    }

    info.appendChild(title)
    info.appendChild(effect)
    info.appendChild(pips)

    const btn = document.createElement('button')
    btn.className = 'ep-buy-btn'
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

export function initEssencePanel() {
  const container = document.getElementById('essencePanel')
  if (!container) return

  const refresh = () => render(container)
  gameManager.onEssenceChanged.push(refresh)
  upgradeManager.onUpgradesChanged.push(refresh)
  refresh()
}
