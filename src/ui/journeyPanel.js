import { gameManager } from '../core/gameManager.js'
import { questManager } from '../quests/questManager.js'
import { classManager } from '../core/classManager.js'
import { equipmentManager } from '../items/equipmentManager.js'

const MILESTONES = [
  {
    id: 'quests',
    icon: '📋',
    title: 'Quests',
    desc: 'Your deeds are being recorded. Kills, forges, victories — all earn lasting rewards.',
    goal: 'Your deeds are being watched. Ascend once — and the chronicles will begin.',
    check: () => gameManager.ascensions >= 1,
  },
  {
    id: 'zones',
    icon: '🗺️',
    title: 'New Zones',
    desc: 'The world grows wider with every Ascension. Check the Map to venture further.',
    goal: 'Beyond the Fields, darker lands wait. Ascend to push further.',
    check: () => gameManager.ascensions >= 1,
  },
  {
    id: 'essence',
    icon: '🔮',
    title: 'Essence',
    desc: 'Power that survives death itself. Spend it on upgrades that never fade — tap ✨.',
    goal: 'Something lingers after each battle. Complete a Quest to harness it.',
    check: () => gameManager.essence > 0,
  },
  {
    id: 'tokens',
    icon: '🌿',
    title: 'Token Tree',
    desc: 'Hard-won tokens, hard-won passives. Shape your build in the 🪙 tree.',
    goal: 'Fortune favors the persistent. Claim more Quest rewards to earn your first Token.',
    check: () => gameManager.tokens > 0,
  },
  {
    id: 'enchants',
    icon: '✦',
    title: 'Enchantments',
    desc: 'Your gear can be awakened. Tap ✦ on any equipped item to imbue it with power.',
    goal: "Forge enough, and the art of enchanting reveals itself. Five items — that's the threshold.",
    check: () => questManager._forges >= 5,
  },
  {
    id: 'lockpicks',
    icon: '📌',
    title: 'Lockpicks',
    desc: 'Treasure chests lurk in combat now. Pick the lock — or lose the loot forever.',
    goal: 'Rumours of hidden treasure grow with each Ascension. Three — and chests begin to appear.',
    check: () => gameManager.ascensions >= 3,
  },
  {
    id: 'classes',
    icon: '⚔️',
    title: 'Classes',
    desc: 'A calling has emerged. Choose your path in the Class tab — it will change everything.',
    goal: 'Collect four pieces of matching armor, and a true calling will reveal itself.',
    check: () =>
      equipmentManager.isSetComplete('heavy') ||
      equipmentManager.isSetComplete('light') ||
      equipmentManager.isSetComplete('death'),
  },
  {
    id: 'skills',
    icon: '✨',
    title: 'Skill Trees',
    desc: 'Your class stirs with power. Abilities now fire in combat — and can be upgraded with Tokens.',
    goal: 'Name yourself. Choose a Class to awaken your true abilities.',
    check: () => classManager.classId !== null,
  },
  {
    id: 'abyss',
    icon: '🌑',
    title: 'The Abyss',
    desc: 'The deepest dungeon opens its maw. Face what waits below — if you dare.',
    goal: 'Ten Ascensions. One final zone. Keep climbing to earn the right to enter.',
    check: () => gameManager.ascensions >= 10,
  },
]

const unlocked = new Set()
let panel = null
let nextGoalEl = null
let classTabBtn = null
let questsTabBtn = null
let tokenChip = null
let essenceChip = null

function syncGating() {
  if (questsTabBtn) questsTabBtn.style.display = unlocked.has('quests') ? '' : 'none'
  if (essenceChip) essenceChip.style.display = unlocked.has('essence') ? '' : 'none'
  if (tokenChip) tokenChip.style.display = unlocked.has('tokens') ? '' : 'none'
  if (classTabBtn) classTabBtn.style.display = unlocked.has('classes') ? '' : 'none'
  document.body.classList.toggle('prestige-locked', gameManager.ascensions < 1)
  document.body.classList.toggle('enchants-locked', !unlocked.has('enchants'))
  document.body.classList.toggle('classes-locked', !unlocked.has('classes'))
  document.body.classList.toggle('lockpicks-locked', !unlocked.has('lockpicks'))
}

function render() {
  if (!panel) return

  let nextShown = false
  // ponytail: stops evaluating check() once chain breaks — prevents out-of-order
  // unlocks from saved state (e.g. classId persists across prestige but set doesn't)
  let gateOpen = true

  for (const m of MILESTONES) {
    const done = gateOpen && m.check()

    if (!unlocked.has(m.id) && done) {
      unlocked.add(m.id)
      const card = document.createElement('div')
      card.className = 'milestone-card new'
      card.dataset.id = m.id
      card.innerHTML =
        '<div class="milestone-top">' +
        `<span class="milestone-icon">${m.icon}</span>` +
        `<span class="milestone-title">${m.title}</span>` +
        '<span class="milestone-check">✓</span>' +
        '</div>' +
        `<p class="milestone-desc">${m.desc}</p>`
      panel.insertBefore(card, nextGoalEl)
      setTimeout(() => card.classList.remove('new'), 2200)
    }

    if (!unlocked.has(m.id)) {
      gateOpen = false
      if (!nextShown) {
        nextShown = true
        nextGoalEl.style.display = ''
        nextGoalEl.innerHTML =
          '<div class="milestone-top">' +
          `<span class="milestone-icon">${m.icon}</span>` +
          `<span class="milestone-title">${m.title}</span>` +
          '</div>' +
          `<p class="milestone-goal-text">${m.goal}</p>`
      }
    }
  }

  if (!nextShown) nextGoalEl.style.display = 'none'

  syncGating()
}

export function initJourneyPanel() {
  panel = document.getElementById('journeyPanel')
  nextGoalEl = document.getElementById('journeyNextGoal')
  classTabBtn = document.querySelector('[data-tab="classes"]')
  questsTabBtn = document.querySelector('[data-tab="quests"]')
  tokenChip = document.getElementById('tokenChip')
  essenceChip = document.getElementById('essenceChip')

  render()

  gameManager.on('itemForged', render)
  gameManager.on('prestige', render)
  gameManager.on('equipChanged', render)
  gameManager.on('essenceChanged', render)
  gameManager.on('tokensChanged', render)
  questManager.on('questUpdated', render)
  classManager.on('classChanged', render)
}
