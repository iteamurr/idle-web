import { EventEmitter } from '../core/eventEmitter.js'

class ForgeState extends EventEmitter {
  constructor() {
    super()
    this.lockedType = null
  }

  setLock(type) {
    this.lockedType = type
    this.emit('lockChanged', type)
  }

  clearLock() {
    this.lockedType = null
    this.emit('lockChanged', null)
  }
}

export const forgeState = new ForgeState()
