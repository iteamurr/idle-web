class ItemBox {
  constructor() {
    this._slots = new Map() // ItemType → item (best value per type)
    this.onChanged = []
  }

  add(item) {
    const existing = this._slots.get(item.type)
    if (!existing || item.value > existing.value) {
      this._slots.set(item.type, item)
      this._emit()
    }
  }

  get(type) {
    return this._slots.get(type) ?? null
  }

  remove(type) {
    if (this._slots.delete(type)) this._emit()
  }

  getAll() {
    return [...this._slots.values()]
  }

  clearAll() {
    if (this._slots.size === 0) return
    this._slots.clear()
    this._emit()
  }

  _emit() {
    for (const fn of this.onChanged) fn()
  }
}

export const itemBox = new ItemBox()
