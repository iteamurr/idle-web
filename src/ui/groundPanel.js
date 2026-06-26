import { classManager } from '../core/classManager.js'
import { speedManager } from '../core/speedManager.js'

// SVG circle circumference: 2π×12 ≈ 75.4
const CIRC = 75.4

export function initSkillBar() {
  const panel = document.getElementById('skillBar')
  const ringFill = document.getElementById('ringFill')
  const ringIcon = document.getElementById('ringIcon')
  const plusBtn = document.getElementById('skillPlusBtn')
  if (!panel || !ringFill) return

  let lastMultiplier = speedManager.multiplier

  function update() {
    if (speedManager.multiplier !== lastMultiplier) {
      classManager.rescaleCooldown(lastMultiplier, speedManager.multiplier)
      lastMultiplier = speedManager.multiplier
    }

    const cls = classManager.getSelectedClass()
    if (!cls) {
      panel.style.display = 'none'
      return
    }
    panel.style.display = 'flex'

    const def = classManager.getSelectedClassDef()
    const rem = classManager.getAbilityCooldownRemaining()
    const total = classManager.getRealCooldown()

    if (rem === 0) classManager.activateAbility()

    const frac = total > 0 ? rem / total : 0
    ringFill.style.strokeDashoffset = CIRC * frac
    ringIcon.textContent = def.abilityIcon

    const isShield = cls === 'warrior' && classManager.isShieldActive
    ringFill.classList.toggle('ring-shield-active', isShield)
  }

  const skillTreeSidebar = document.querySelector('.skill-tree-sidebar')
  const rpSidebar = document.querySelector('.rp-sidebar')

  function syncSkillTreePos() {
    if (!skillTreeSidebar || !rpSidebar) return
    const rpActive = !!rpSidebar.querySelector('.show')
    skillTreeSidebar.classList.toggle('rp-open', rpActive)
  }

  plusBtn?.addEventListener('click', () => {
    const tp = document.getElementById('skillTreePanel')
    if (tp) tp.classList.toggle('show')
    syncSkillTreePos()
  })

  if (rpSidebar && skillTreeSidebar) {
    new MutationObserver(syncSkillTreePos).observe(rpSidebar, {
      subtree: true,
      attributeFilter: ['class'],
    })
  }

  classManager.on('classChanged', update)
  function loop() {
    update()
    requestAnimationFrame(loop)
  }
  loop()
}
