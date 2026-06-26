import { classManager } from '../core/classManager.js'
import { skillTreeManager, SKILL_TREE } from '../core/skillTreeManager.js'
import { speedManager } from '../core/speedManager.js'

const CIRC = 75.4
const NS = 'http://www.w3.org/2000/svg'
const WARRIOR_IDS = Object.keys(SKILL_TREE).filter((id) => SKILL_TREE[id].class === 'warrior')
const ROGUE_IDS = Object.keys(SKILL_TREE).filter((id) => SKILL_TREE[id].class === 'rogue')
const DK_IDS = Object.keys(SKILL_TREE).filter((id) => SKILL_TREE[id].class === 'deathknight')

function makeSvgRing(icon, label) {
  const svg = document.createElementNS(NS, 'svg')
  svg.setAttribute('class', 'cooldown-ring')
  svg.setAttribute('viewBox', '0 0 32 32')
  svg.setAttribute('width', '32')
  svg.setAttribute('height', '32')
  if (label) svg.setAttribute('title', label)

  const bg = document.createElementNS(NS, 'circle')
  bg.setAttribute('class', 'ring-bg')
  bg.setAttribute('cx', '16')
  bg.setAttribute('cy', '16')
  bg.setAttribute('r', '12')

  const fill = document.createElementNS(NS, 'circle')
  fill.setAttribute('class', 'ring-fill')
  fill.setAttribute('cx', '16')
  fill.setAttribute('cy', '16')
  fill.setAttribute('r', '12')

  const text = document.createElementNS(NS, 'text')
  text.setAttribute('class', 'ring-icon')
  text.setAttribute('x', '16')
  text.setAttribute('y', '16')
  text.setAttribute('transform', 'rotate(90, 16, 16)')
  text.textContent = icon

  const badgeBg = document.createElementNS(NS, 'circle')
  badgeBg.setAttribute('class', 'charge-badge-bg')
  badgeBg.setAttribute('cx', '26')
  badgeBg.setAttribute('cy', '6')
  badgeBg.setAttribute('r', '6')
  badgeBg.style.display = 'none'

  const badgeText = document.createElementNS(NS, 'text')
  badgeText.setAttribute('class', 'charge-badge-text')
  badgeText.setAttribute('x', '26')
  badgeText.setAttribute('y', '6')
  badgeText.setAttribute('transform', 'rotate(90, 26, 6)')
  badgeText.style.display = 'none'

  svg.append(bg, fill, text, badgeBg, badgeText)
  return { svg, fill, text, badgeBg, badgeText }
}

export function initSkillBar() {
  const panel = document.getElementById('skillBar')
  const ringsContainer = document.getElementById('abilityRings')
  const plusBtn = document.getElementById('skillPlusBtn')
  if (!panel || !ringsContainer) return

  let lastMultiplier = speedManager.multiplier
  // Array of { id: string|null, fill, text } — id null = single warrior/DK ring
  let rings = []

  function buildRings() {
    ringsContainer.innerHTML = ''
    rings = []
    const cls = classManager.getSelectedClass()
    if (!cls) return

    const multiIds =
      cls === 'warrior'
        ? WARRIOR_IDS
        : cls === 'rogue'
          ? ROGUE_IDS
          : cls === 'deathknight'
            ? DK_IDS
            : null
    if (multiIds) {
      const purchased = multiIds.filter((id) => skillTreeManager.getLevel(id) > 0)
      for (const id of purchased) {
        const node = SKILL_TREE[id]
        const { svg, fill, text, badgeBg, badgeText } = makeSvgRing(node.icon, node.label)
        ringsContainer.appendChild(svg)
        rings.push({ id, fill, text, badgeBg, badgeText })
      }
    } else {
      const def = classManager.getSelectedClassDef()
      const { svg, fill, text } = makeSvgRing(def?.abilityIcon ?? '')
      ringsContainer.appendChild(svg)
      rings.push({ id: null, fill, text })
    }
  }

  function update() {
    if (speedManager.multiplier !== lastMultiplier) {
      classManager.rescaleSkillCooldowns(lastMultiplier, speedManager.multiplier)
      lastMultiplier = speedManager.multiplier
    }

    const cls = classManager.getSelectedClass()
    if (!cls) {
      panel.style.display = 'none'
      return
    }
    panel.style.display = 'flex'

    for (const ring of rings) {
      if (ring.id) {
        if (classManager.getSkillCooldownRemaining(ring.id) === 0)
          classManager.activateSkill(ring.id)
        const rem = classManager.getSkillCooldownRemaining(ring.id)
        const lvl = skillTreeManager.getLevel(ring.id)
        const total = SKILL_TREE[ring.id].cooldown(lvl) / speedManager.multiplier
        ring.fill.style.strokeDashoffset = CIRC * (total > 0 ? rem / total : 0)
        ring.fill.classList.toggle('ring-active', classManager.isSkillActive(ring.id))
        const charges = classManager.getChargesFor(ring.id)
        if (charges !== null && charges > 0) {
          ring.badgeBg.style.display = ''
          ring.badgeText.style.display = ''
          ring.badgeText.textContent = charges
        } else if (charges !== null) {
          ring.badgeBg.style.display = 'none'
          ring.badgeText.style.display = 'none'
        }
      } else {
        const rem = classManager.getAbilityCooldownRemaining()
        const total = classManager.getRealCooldown()
        if (rem === 0) classManager.activateAbility()
        ring.fill.style.strokeDashoffset = CIRC * (total > 0 ? rem / total : 0)
        ring.text.textContent = classManager.getSelectedClassDef()?.abilityIcon ?? ''
        ring.fill.classList.toggle(
          'ring-shield-active',
          cls === 'warrior' && classManager.isShieldActive
        )
      }
    }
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

  let lastBuiltClass = null

  function rebuildIfNeeded() {
    const cls = classManager.getSelectedClass()
    if (cls !== lastBuiltClass) {
      buildRings()
      lastBuiltClass = cls
    }
  }

  classManager.on('classChanged', rebuildIfNeeded)
  skillTreeManager.on('treeChanged', () => {
    const cls = classManager.getSelectedClass()
    if (cls === 'rogue' || cls === 'warrior' || cls === 'deathknight') buildRings()
  })

  buildRings()
  lastBuiltClass = classManager.getSelectedClass()

  function loop() {
    update()
    requestAnimationFrame(loop)
  }
  loop()
}
