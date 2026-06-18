import { gameManager } from '../core/gameManager.js'
import { speedManager } from '../core/speedManager.js'
import { generateRandom, getTierForWave } from '../items/itemData.js'
import { equipmentManager } from '../items/equipmentManager.js'
import { newItemPanel } from './newItemPanel.js'
import { autoForgeSettings } from './autoForgeSettings.js'
import { itemBox } from '../items/itemBox.js'

const FORGE_DELAY = 2000

class AutoForge {
  constructor() {
    this._enabled   = false
    this._timer     = null
    this._wrap      = null
    this._btn       = null
    this._reviewBtn = null
    this._reviewCountEl = null
    this._panel     = null
  }

  get enabled() { return this._enabled }

  _overlayOpen() {
    const overlay = document.getElementById('overlay')
    return overlay ? overlay.classList.contains('show') : false
  }

  _shouldDiscard(item) {
    const equipped = equipmentManager.getSlot(item.type)
    if (autoForgeSettings.discardTiers.has(item.tier))                               return true
    if (autoForgeSettings.discardWorse  && equipped && item.value < equipped.value)  return true
    if (autoForgeSettings.discardEqual  && equipped && item.value === equipped.value) return true
    return false
  }

  _updateReviewBtn() {
    if (!this._reviewBtn || !this._reviewCountEl) return
    const count = itemBox.getAll().length
    this._reviewBtn.classList.toggle('has-items', count > 0)
    this._reviewBtn.disabled = count === 0
    this._reviewCountEl.textContent = count
  }

  _startTimer() {
    if (this._timer) return
    if (this._wrap) {
      this._wrap.classList.remove('forging')
      void this._wrap.offsetWidth
      this._wrap.classList.add('forging')
    }
    this._timer = setTimeout(() => {
      this._timer = null
      this._wrap?.classList.remove('forging')
      this._forge()
    }, Math.max(50, Math.round(FORGE_DELAY / speedManager.multiplier)))
  }

  _cancelTimer() {
    if (!this._timer) return
    clearTimeout(this._timer)
    this._timer = null
    this._wrap?.classList.remove('forging')
  }

  _forge() {
    if (!gameManager.spendScrap()) return
    const item = generateRandom(getTierForWave(gameManager.maxWave))
    gameManager.fireItemForged()
    if (!this._shouldDiscard(item)) itemBox.add(item)
    this._tryForge()
  }

  _tryForge() {
    if (!this._enabled || this._timer || this._overlayOpen()) return
    if (gameManager.scraps <= 0) {
      this._disable()
      return
    }
    this._startTimer()
  }

  _disable() {
    this._enabled = false
    this._cancelTimer()
    this._btn?.classList.remove('active')
    this._panel?.classList.remove('show')
  }

  reset() {
    this._disable()
    this._updateReviewBtn()
  }

  restartIfRunning() {
    if (!this._timer) return
    this._cancelTimer()
    this._startTimer()
  }

  init() {
    this._wrap          = document.getElementById('forgeBtnWrap')
    this._btn           = document.getElementById('autoForgeBtn')
    this._reviewBtn     = document.getElementById('reviewBtn')
    this._reviewCountEl = document.getElementById('reviewCount')
    this._panel         = document.getElementById('afsPanel')

    if (!this._btn) return

    this._btn.addEventListener('click', () => {
      this._enabled = !this._enabled
      this._btn.classList.toggle('active', this._enabled)
      this._panel?.classList.toggle('show', this._enabled)
      if (this._enabled) {
        this._tryForge()
      } else {
        this._cancelTimer()
      }
    })

    gameManager.onScrapsChanged.push(() => this._tryForge())
    newItemPanel.onAlwaysClosed.push(() => this._tryForge())
    itemBox.onChanged.push(() => this._updateReviewBtn())
  }
}

export const autoForge = new AutoForge()
export function initAutoForge() { autoForge.init() }
