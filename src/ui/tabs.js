export function initTabs() {
  const btns = document.querySelectorAll('.tab-btn')
  const panels = document.querySelectorAll('.tab-panel')
  const badge = document.getElementById('questBadge')

  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab
      btns.forEach((b) => b.classList.toggle('active', b === btn))
      panels.forEach((p) => p.classList.toggle('active', p.id === `tab-${tab}`))
      if (tab === 'quests' && badge) badge.classList.remove('visible')
    })
  })

  return {
    showQuestBadge() {
      if (badge) badge.classList.add('visible')
    },
    hideQuestBadge() {
      if (badge) badge.classList.remove('visible')
    },
  }
}
