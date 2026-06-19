import { classManager } from '../core/classManager.js'

export function initCombatEffects() {
  const combatArea = document.getElementById('combatArea')
  const sk = [0, 1, 2].map((i) => document.getElementById(`sk${i}`))
  const shieldEl = document.getElementById('shieldSprite')
  const daggers = [0, 1, 2].map((i) => document.getElementById(`dagger${i}`))

  if (!combatArea) return

  // --- skeleton visibility sync ---

  function syncSkeletons() {
    const count = classManager._skeletonCount
    sk.forEach((el, i) => {
      if (!el) return
      const active = i < count
      if (active && el.style.display === 'none') {
        el.style.display = 'block'
        _animate(el, 'spawn')
      } else if (!active) {
        el.style.display = 'none'
        el.classList.remove('spawn', 'sk-atk')
      }
    })
  }

  classManager.on('skeletonAttack', (slotIndex) => {
    const el = sk[slotIndex]
    if (!el || el.style.display === 'none') return
    _animate(el, 'sk-atk')
  })

  // --- shield sync ---

  let _prevShield = false
  let _hideTimer = null

  function syncShield() {
    const active = classManager.isShieldActive
    if (active === _prevShield) return
    _prevShield = active

    if (active) {
      if (_hideTimer) {
        clearTimeout(_hideTimer)
        _hideTimer = null
      }
      shieldEl.style.display = 'block'
      shieldEl.classList.remove('hide')
      _animate(shieldEl, 'show')
      combatArea.classList.add('warrior-shield-bg')
    } else {
      combatArea.classList.remove('warrior-shield-bg')
      shieldEl.classList.remove('show')
      void shieldEl.offsetWidth
      shieldEl.classList.add('hide')
      _hideTimer = setTimeout(() => {
        shieldEl.style.display = 'none'
        shieldEl.classList.remove('hide')
        _hideTimer = null
      }, 250)
    }
  }

  // --- dagger animation on shadowstrike ---

  classManager.on('abilityActivated', (cls) => {
    if (cls !== 'rogue') return
    daggers.forEach((el, i) => {
      if (!el) return
      setTimeout(() => {
        el.style.display = 'block'
        _animate(el, 'fly')
        setTimeout(() => {
          el.style.display = 'none'
          el.classList.remove('fly')
        }, 400)
      }, i * 90)
    })
  })

  // --- class switch: clear all effects ---

  classManager.on('classChanged', () => {
    syncSkeletons()
    syncShield()

    // hide daggers instantly on class switch
    if (classManager.selectedClass !== 'rogue') {
      daggers.forEach((el) => {
        if (!el) return
        el.style.display = 'none'
        el.classList.remove('fly')
      })
    }
  })
}

function _animate(el, cls) {
  el.classList.remove(cls)
  void el.offsetWidth
  el.classList.add(cls)
}
