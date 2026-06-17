import { questManager } from '../quests/questManager.js'

function rewardLabel(reward) {
  if (reward.type === 'scraps')         return `⚙ +${reward.value}`
  if (reward.type === 'tokens')         return `🪙 +${reward.value}`
  if (reward.type === 'guaranteedTier') return `⭐ ${reward.value}-tier item`
  if (reward.type === 'lockpicks')      return `📌 +${reward.value}`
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

export function initQuestsPanel(tabs) {
  const list = document.getElementById('questsList')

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

  questManager.onQuestUpdated.push(render)
  render(questManager.getActiveQuests())
}
