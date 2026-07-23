const TUTORIAL_KEY = 'idleClicker_tutorialDone'

const STEPS = [
  { targetId: 'combatArea', text: 'Your hero fights enemies automatically — no clicks needed!' },
  { targetId: 'forgeBtn', text: 'Spend scraps to forge random equipment and grow stronger.' },
  { targetId: 'tabBtnGear', text: 'Equip better items here to survive higher waves.' },
  { targetId: 'flpBadge', text: 'Upgrade the forge with scraps to craft better gear.' },
]

export function initTutorial() {
  if (localStorage.getItem(TUTORIAL_KEY)) return

  let step = 0

  const backdrop = document.createElement('div')
  backdrop.className = 'tutorial-backdrop'

  const card = document.createElement('div')
  card.className = 'tutorial-card'

  const text = document.createElement('p')
  text.className = 'tutorial-text'

  const btn = document.createElement('button')
  btn.className = 'tutorial-btn'

  card.appendChild(text)
  card.appendChild(btn)
  document.body.appendChild(backdrop)
  document.body.appendChild(card)

  function show(index) {
    if (index >= STEPS.length) {
      backdrop.remove()
      card.remove()
      localStorage.setItem(TUTORIAL_KEY, '1')
      return
    }

    const s = STEPS[index]
    text.textContent = s.text
    btn.textContent = index < STEPS.length - 1 ? 'Got it →' : 'Got it!'

    card.style.transform = ''

    const target = document.getElementById(s.targetId)
    const rect = target?.getBoundingClientRect()
    if (rect && rect.width > 0) {
      const cardH = card.offsetHeight || 90 // matches .tutorial-card CSS
      const cardW = 210
      const margin = 8
      const vw = window.innerWidth
      const vh = window.innerHeight

      // prefer below, fall back to above
      let top = rect.bottom + margin
      if (top + cardH > vh - margin) top = rect.top - cardH - margin
      top = Math.max(margin, Math.min(top, vh - cardH - margin))

      let left = rect.left
      left = Math.max(margin, Math.min(left, vw - cardW - margin))

      card.style.top = top + 'px'
      card.style.left = left + 'px'
    } else {
      card.style.top = '40%'
      card.style.left = '50%'
      card.style.transform = 'translateX(-50%)'
    }
  }

  btn.addEventListener('click', () => {
    step++
    show(step)
  })

  show(0)
}
