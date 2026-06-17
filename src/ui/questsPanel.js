import { questManager } from '../quests/questManager.js'
import { gameManager } from '../core/gameManager.js'
import { tokenShopManager } from '../core/tokenShopManager.js'

function rewardLabel(reward) {
  if (reward.type === 'scraps')        return `⚙ +${reward.value}`
  if (reward.type === 'tokens')        return `🪙 +${reward.value}`
  if (reward.type === 'guaranteedTier') return `⭐ ${reward.value}-tier item`
  if (reward.type === 'lockpicks')     return `📌 +${reward.value}`
  return ''
}

function renderCard(quest) {
  const pct  = Math.min(100, Math.round(quest.progress / quest.condition.target * 100))
  const done = quest.claimable
  return `
    <div class="quest-card${done ? ' claimable' : ''}" data-chain="${quest.chainIdx}">
      <div class="quest-row1">
        <span class="quest-icon">${quest.icon}</span>
        <div class="quest-text">
          <div class="quest-name">${quest.name}</div>
          <div class="quest-chain">Next: ${quest.nextName}</div>
        </div>
        <div class="quest-reward-chip">${rewardLabel(quest.reward)}</div>
      </div>
      <div class="progress-track">
        <div class="progress-fill" style="width:${pct}%"></div>
      </div>
      <div class="progress-nums">
        <span>${quest.progress} / ${quest.condition.target}</span>
        <span>${done ? '✓ Done!' : `${quest.condition.target - quest.progress} left`}</span>
      </div>
      <button class="claim-btn">CLAIM REWARD</button>
    </div>`
}

function renderShopItem(item) {
  const maxed   = item.maxLevel !== Infinity && item.level >= item.maxLevel
  const levelTxt = item.maxLevel === Infinity
    ? (item.instant ? '' : ``)
    : `${item.level}/${item.maxLevel}`
  const disabled = !item.canBuy || maxed
  return `
    <div class="token-shop-item${disabled ? ' ts-disabled' : ''}">
      <div class="ts-info">
        <div class="ts-name">${item.name}${levelTxt ? ` <span class="ts-level">${levelTxt}</span>` : ''}</div>
        <div class="ts-desc">${item.desc}</div>
      </div>
      <button class="ts-buy-btn${disabled ? ' disabled' : ''}" data-shop-id="${item.id}">
        ${maxed ? 'MAX' : `🪙 ${item.cost}`}
      </button>
    </div>`
}

function renderShop(shopEl) {
  const items = tokenShopManager.getItems()
  shopEl.innerHTML = `
    <div class="token-shop-header">
      <span class="token-shop-title">TOKEN SHOP</span>
      <span class="token-balance">🪙 ${gameManager.tokens}</span>
    </div>
    <div class="token-shop-list">
      ${items.map(renderShopItem).join('')}
    </div>`

  shopEl.querySelectorAll('.ts-buy-btn:not(.disabled)').forEach(btn => {
    btn.addEventListener('click', () => {
      tokenShopManager.buy(btn.dataset.shopId)
    })
  })
}

export function initQuestsPanel(tabs) {
  const list   = document.getElementById('questsList')
  const shopEl = document.getElementById('tokenShop')

  function render(quests) {
    list.innerHTML = quests.map(renderCard).join('')

    list.querySelectorAll('.claim-btn').forEach(btn => {
      const card = btn.closest('.quest-card')
      btn.addEventListener('click', () => {
        questManager.claim(Number(card.dataset.chain))
      })
    })

    if (quests.some(q => q.claimable)) tabs.showQuestBadge()
  }

  function renderShopWrapper() {
    if (shopEl) renderShop(shopEl)
  }

  questManager.onQuestUpdated.push(render)
  gameManager.onTokensChanged.push(renderShopWrapper)
  tokenShopManager.onShopChanged.push(renderShopWrapper)

  render(questManager.getActiveQuests())
  renderShopWrapper()
}
