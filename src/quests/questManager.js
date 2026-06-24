import { gameManager } from '../core/gameManager.js'
import { heroLevelManager } from '../core/heroLevelManager.js'
import { QUEST_CHAINS } from './questDefinitions.js'
import { EventEmitter } from '../core/eventEmitter.js'

// all chains always visible; stepIndex tracks progress per chain
class QuestManager extends EventEmitter {
  constructor() {
    super()
    this._stepIndex = QUEST_CHAINS.map(() => 0)
    this._kills = 0
    this._forges = 0
    this._lastAscensions = 0
  }

  init() {
    gameManager.on('enemyKilled', () => {
      this._kills++
      this._checkProgress()
    })
    gameManager.on('itemForged', () => {
      this._forges++
      this._checkProgress()
    })
    gameManager.on('waveChanged', () => {
      this._checkProgress()
    })
    gameManager.on('essenceChanged', () => {
      // only reset run counters on actual prestige (ascensions increment)
      if (gameManager.ascensions > this._lastAscensions) {
        this._lastAscensions = gameManager.ascensions
        this._kills = 0
        this._forges = 0
      }
      this._checkProgress()
    })
  }

  // Returns the step object for chainIdx/stepIdx — resolves infinite tail if needed
  _resolveStep(chain, stepIdx) {
    if (stepIdx < chain.steps.length) return chain.steps[stepIdx]
    return this._computeInfiniteStep(chain, stepIdx - chain.steps.length)
  }

  // Generates a step beyond the last defined one using chain.infiniteScaling
  _computeInfiniteStep(chain, overflowIdx) {
    const s = chain.infiniteScaling
    let target
    if (s.additive) {
      target = s.seed + s.additive * (overflowIdx + 1)
    } else {
      target = s.seed * Math.pow(s.multiplier, overflowIdx + 1)
    }
    target = Math.round(target / s.round) * s.round
    const reward = s.rewardCycle[overflowIdx % s.rewardCycle.length]
    return {
      name: s.nameTemplate(target),
      condition: { type: chain.steps[0].condition.type, target },
      reward,
    }
  }

  getActiveQuests() {
    return QUEST_CHAINS.map((chain, chainIdx) => {
      const stepIdx = this._stepIndex[chainIdx]
      const step = this._resolveStep(chain, stepIdx)
      const progress = this._getProgress(step.condition)
      const claimable = progress >= step.condition.target
      const nextStep = this._resolveStep(chain, stepIdx + 1)
      return {
        chainId: chain.id,
        chainIdx,
        icon: chain.icon,
        name: step.name,
        reward: step.reward,
        condition: step.condition,
        progress,
        claimable,
        nextName: nextStep.name,
      }
    })
  }

  claim(chainIdx) {
    const chain = QUEST_CHAINS[chainIdx]
    const stepIdx = this._stepIndex[chainIdx]
    const step = this._resolveStep(chain, stepIdx)
    if (this._getProgress(step.condition) < step.condition.target) return

    if (step.reward.type === 'tokens') {
      gameManager.addTokens(step.reward.value)
    } else if (step.reward.type === 'essence') {
      gameManager.essence += step.reward.value
      gameManager.emit('essenceChanged', gameManager.essence)
    } else if (step.reward.type === 'statPoint') {
      heroLevelManager.statPoints += step.reward.value
      gameManager.emit('heroLevelChanged')
    }

    this._stepIndex[chainIdx]++
    this.emit('questUpdated', this.getActiveQuests())
  }

  getChainStep(chainId) {
    const idx = QUEST_CHAINS.findIndex((c) => c.id === chainId)
    return idx >= 0 ? this._stepIndex[idx] : 0
  }

  getSerializableState() {
    return {
      stepIndex: [...this._stepIndex],
      kills: this._kills,
      forges: this._forges,
      lastAscensions: this._lastAscensions,
    }
  }

  loadState(data) {
    if (Array.isArray(data.stepIndex)) {
      // pad if save predates a chain addition
      this._stepIndex = QUEST_CHAINS.map((_, i) => data.stepIndex[i] ?? 0)
    }
    if (typeof data.kills === 'number') this._kills = data.kills
    if (typeof data.forges === 'number') this._forges = data.forges
    if (typeof data.lastAscensions === 'number') this._lastAscensions = data.lastAscensions
  }

  _getProgress(condition) {
    if (condition.type === 'wave') return gameManager.wave
    if (condition.type === 'kills') return this._kills
    if (condition.type === 'forges') return this._forges
    if (condition.type === 'ascensions') return gameManager.ascensions
    return 0
  }

  _checkProgress() {
    this.emit('questUpdated', this.getActiveQuests())
  }
}

export const questManager = new QuestManager()
