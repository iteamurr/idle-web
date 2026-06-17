const TUTORIAL_KEY = 'idleClicker_tutorialDone'

const STEPS = [
  { targetId: 'combatArea',  text: 'Your hero fights enemies automatically — no clicks needed!' },
  { targetId: 'forgeBtn',    text: 'Spend scraps to forge random equipment and grow stronger.' },
  { targetId: 'tabBtnGear',  text: 'Equip better items here to survive higher waves.' },
  { targetId: 'ascendBtn',   text: 'Ascend at the wave threshold to earn permanent Essence.' },
]

export function initTutorial() {
  if (localStorage.getItem(TUTORIAL_KEY)) return

  const frame = document.querySelector('.phone-frame') || document.body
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

    const target = document.getElementById(s.targetId)
    if (target) {
      const frameRect = frame.getBoundingClientRect()
      const rect = target.getBoundingClientRect()
      const relTop = rect.bottom - frameRect.top + 8
      const relLeft = rect.left - frameRect.left
      card.style.top  = relTop + 'px'
      card.style.left = Math.max(8, Math.min(relLeft, frameRect.width - 220)) + 'px'
    } else {
      card.style.top  = '40%'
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
