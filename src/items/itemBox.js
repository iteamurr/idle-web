import { EventEmitter } from '../core/eventEmitter.js'

class ItemBox extends EventEmitter {
  constructor() {
    super()
    this._slots = new Map() // ItemType → item (best value per type)
  }

  add(item) {
    const existing = this._slots.get(item.type)
    if (!existing || item.value > existing.value) {
      this._slots.set(item.type, item)
      this.emit('changed')
    }
  }

  get(type) {
    return this._slots.get(type) ?? null
  }

  remove(type) {
    if (this._slots.delete(type)) this.emit('changed')
  }

  getAll() {
    return [...this._slots.values()]
  }

  clearAll() {
    if (this._slots.size === 0) return
    this._slots.clear()
    this.emit('changed')
  }
}

export const itemBox = new ItemBox()
