// shared state for slot lock — read by anvilButton, written by gearPanel

export const forgeState = {
  lockedType: null,
  onLockChanged: [],

  setLock(type) {
    this.lockedType = type
    for (const fn of this.onLockChanged) fn(type)
  },

  clearLock() {
    this.lockedType = null
    for (const fn of this.onLockChanged) fn(null)
  },
}
