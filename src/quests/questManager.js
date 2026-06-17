import { gameManager } from '../core/gameManager.js'
import { QUEST_CHAINS } from './questDefinitions.js'
import { generateRandom } from '../items/itemData.js'

// one active quest per chain slot; tracks which step in each chain
class QuestManager {
  constructor() {
    // chainIndex → stepIndex
    this._stepIndex = QUEST_CHAINS.map(() => 0)
    // running progress counters for lifetime events (reset on prestige for kills/forges)
    this._kills  = 0
    this._forges = 0
    this._rerollsLeft = 1

    // active chain indices in each slot (default: 0,1,2)
    this._slotChains = [0, 1, 2]

    this.onQuestUpdated = []
  }

  init() {
    gameManager.onEnemyKilled.push(() => {
      this._kills++
      this._checkProgress()
    })
    gameManager.onItemForged.push(() => {
      this._forges++
      this._checkProgress()
    })
    gameManager.onWaveChanged.push(() => {
      this._checkProgress()
    })
    gameManager.onEssenceChanged.push(() => {
      // prestige: reset per-run counters and reroll
      this._kills  = 0
      this._forges = 0
      this._rerollsLeft = 1
      this._emit()
    })
  }

  getActiveQuests() {
    return this._slotChains.map((chainIdx, slotIdx) => {
      const chain = QUEST_CHAINS[chainIdx]
      const stepIdx = this._stepIndex[chainIdx]
      if (stepIdx >= chain.steps.length) return null // chain exhausted
      const step = chain.steps[stepIdx]
      const progress = this._getProgress(step.condition)
      const claimable = progress >= step.condition.target
      const nextStep = chain.steps[stepIdx + 1]
      return {
        slotIdx,
        chainId: chain.id,
        chainIdx,
        icon: chain.icon,
        name: step.name,
        reward: step.reward,
        condition: step.condition,
        progress,
        claimable,
        nextName: nextStep ? nextStep.name : null,
      }
    }).filter(Boolean)
  }

  claim(chainIdx) {
    const chain = QUEST_CHAINS[chainIdx]
    const stepIdx = this._stepIndex[chainIdx]
    if (stepIdx >= chain.steps.length) return
    const step = chain.steps[stepIdx]
    const progress = this._getProgress(step.condition)
    if (progress < step.condition.target) return

    // apply reward
    if (step.reward.type === 'scraps') {
      gameManager.addScraps(step.reward.value)
    } else if (step.reward.type === 'guaranteedTier') {
      const item = generateRandom(step.reward.value)
      // fire through newItemPanel — imported dynamically to avoid circular dep
      import('../ui/newItemPanel.js').then(m => m.newItemPanel.show(item))
    } else if (step.reward.type === 'lockpicks') {
      gameManager.addLockpicks(step.reward.value)
    }

    this._stepIndex[chainIdx]++
    this._emit()
  }

  reroll(slotIdx) {
    if (this._rerollsLeft <= 0) return
    const currentChain = this._slotChains[slotIdx]
    const usedChains = new Set(this._slotChains)
    const available = QUEST_CHAINS
      .map((_, i) => i)
      .filter(i => !usedChains.has(i) || i === currentChain)
      .filter(i => i !== currentChain)
    if (available.length === 0) return
    this._slotChains[slotIdx] = available[Math.floor(Math.random() * available.length)]
    this._rerollsLeft--
    this._emit()
  }

  get rerollsLeft() { return this._rerollsLeft }

  getSerializableState() {
    return {
      stepIndex:    [...this._stepIndex],
      kills:        this._kills,
      forges:       this._forges,
      rerollsLeft:  this._rerollsLeft,
      slotChains:   [...this._slotChains],
    }
  }

  loadState(data) {
    if (Array.isArray(data.stepIndex))  this._stepIndex   = data.stepIndex
    if (typeof data.kills  === 'number') this._kills       = data.kills
    if (typeof data.forges === 'number') this._forges      = data.forges
    if (typeof data.rerollsLeft === 'number') this._rerollsLeft = data.rerollsLeft
    if (Array.isArray(data.slotChains)) this._slotChains  = data.slotChains
  }

  _getProgress(condition) {
    if (condition.type === 'wave')   return gameManager.wave
    if (condition.type === 'kills')  return this._kills
    if (condition.type === 'forges') return this._forges
    return 0
  }

  _checkProgress() {
    this._emit()
  }

  _emit() {
    for (const fn of this.onQuestUpdated) fn(this.getActiveQuests())
  }
}

export const questManager = new QuestManager()
