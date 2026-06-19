import { gameManager } from '../core/gameManager.js'
import { enemy } from './enemy.js'
import { generateRandom, getTierForWave } from '../items/itemData.js'
import { itemBox } from '../items/itemBox.js'

const TIERS = ['D', 'C', 'B', 'A', 'S']
export const MAX_PICKS = 3

class LockpickGame {
  constructor() {
    this.pickAngle = -Math.PI / 2
    this.sweetSpot = 0
    this.sweetSpotHalf = 20
    this.picksLeft = 0
    this.initialPicks = 0
    this.wave = 1
    this.locked = false
  }

  start(wave) {
    this.wave = wave
    this.initialPicks = Math.min(gameManager.lockpicks, MAX_PICKS)
    this.picksLeft = this.initialPicks
    this.locked = false
    this.sweetSpot = Math.random() * 2 * Math.PI
    this.sweetSpotHalf = Math.max(10, 22 - Math.floor(wave / 5))
    this.pickAngle = -Math.PI / 2
  }

  setPickAngle(angle) {
    this.pickAngle = angle
  }

  unlock() {
    this.locked = false
  }

  // Returns 'success' | 'broke' | 'exhausted' | null (if locked/no picks)
  turn() {
    if (this.locked || this.picksLeft <= 0) return null
    gameManager.spendLockpick()

    let diff = Math.abs(this.pickAngle - this.sweetSpot)
    if (diff > Math.PI) diff = 2 * Math.PI - diff
    const halfRad = (this.sweetSpotHalf * Math.PI) / 180

    if (diff <= halfRad) {
      this.locked = true
      return 'success'
    }
    this.picksLeft--
    this.locked = true
    return this.picksLeft <= 0 ? 'exhausted' : 'broke'
  }

  resolve(toBox = false) {
    gameManager.nextWave()
    enemy.spawnNext()
    const tierIdx = TIERS.indexOf(getTierForWave(this.wave))
    const rewardTier = TIERS[Math.min(tierIdx + 1, TIERS.length - 1)]
    const item = generateRandom(rewardTier)
    if (toBox) {
      itemBox.add(item)
    } else {
      import('../ui/newItemPanel.js').then((m) =>
        m.newItemPanel.show(item, { keepHandler: (kept) => itemBox.add(kept) })
      )
    }
  }

  exhaust() {
    gameManager.addScraps(3)
    gameManager.nextWave()
    enemy.spawnNext()
  }

  autoOpen(wave) {
    this.sweetSpot = Math.random() * 2 * Math.PI
    this.sweetSpotHalf = Math.max(10, 22 - Math.floor(wave / 5))
    this.wave = wave
    const attempts = Math.min(gameManager.lockpicks, MAX_PICKS)

    const tryAttempt = (remaining) => {
      if (remaining <= 0) {
        this.exhaust()
        return
      }
      this.pickAngle = Math.random() * 2 * Math.PI
      gameManager.spendLockpick()

      let diff = Math.abs(this.pickAngle - this.sweetSpot)
      if (diff > Math.PI) diff = 2 * Math.PI - diff
      const halfRad = (this.sweetSpotHalf * Math.PI) / 180

      if (diff <= halfRad) {
        this.resolve(true)
      } else {
        setTimeout(() => tryAttempt(remaining - 1), 200)
      }
    }

    tryAttempt(attempts)
  }
}

export const lockpickGame = new LockpickGame()
