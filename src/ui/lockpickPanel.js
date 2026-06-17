import { gameManager } from '../core/gameManager.js'
import { enemy } from '../combat/enemy.js'
import { newItemPanel } from './newItemPanel.js'
import { getTierForWave, generateRandom } from '../items/itemData.js'

const TIERS = ['D', 'C', 'B', 'A', 'S']
const MAX_PICKS = 3
const CX = 90, CY = 90, R_OUTER = 78, R_INNER = 55, R_KEYHOLE = 13

class LockpickPanel {
  constructor() {
    this._panel = null
    this._canvas = null
    this._ctx = null
    this._picksEl = null
    this._turnBtn = null
    this._hintEl = null

    this._pickAngle = -Math.PI / 2
    this._sweetSpot = 0
    this._sweetSpotHalf = 20 // degrees
    this._picksLeft = MAX_PICKS
    this._wave = 1
    this._locked = false
  }

  init() {
    this._panel   = document.getElementById('lpPanel')
    this._canvas  = document.getElementById('lpCanvas')
    this._ctx     = this._canvas.getContext('2d')
    this._picksEl = document.getElementById('lpPicks')
    this._turnBtn = document.getElementById('lpTurnBtn')
    this._hintEl  = document.getElementById('lpHint')

    this._canvas.addEventListener('click', e => this._onCanvasClick(e))
    this._turnBtn.addEventListener('click', () => this._tryTurn())

    gameManager.onChestKilled.push(wave => this._show(wave))
  }

  _show(wave) {
    this._wave = wave
    this._picksLeft = MAX_PICKS
    this._locked = false
    this._sweetSpot = Math.random() * 2 * Math.PI
    // sweet spot narrows from 20° at wave 1 to 10° at wave 50+
    this._sweetSpotHalf = Math.max(10, 22 - Math.floor(wave / 5))
    this._pickAngle = -Math.PI / 2

    this._updatePicks()
    this._render()
    this._setHint('Click the lock to position your pick')
    this._panel.classList.add('show')
  }

  _hide() {
    this._panel.classList.remove('show')
  }

  _onCanvasClick(e) {
    if (this._locked) return
    const rect = this._canvas.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    this._pickAngle = Math.atan2(dy, dx)
    this._render()
    this._setHint('Click TURN LOCK to try your position')
  }

  _tryTurn() {
    if (this._locked || this._picksLeft <= 0) return

    let diff = Math.abs(this._pickAngle - this._sweetSpot)
    if (diff > Math.PI) diff = 2 * Math.PI - diff
    const halfRad = this._sweetSpotHalf * Math.PI / 180

    if (diff <= halfRad) {
      this._onSuccess()
    } else {
      this._onPickBreak()
    }
  }

  _onSuccess() {
    this._locked = true
    this._renderSuccess()
    this._setHint('🔓 CLICK — Chest opened!')

    setTimeout(() => {
      this._hide()
      gameManager.nextWave()
      enemy.spawnNext()
      const tierIdx = TIERS.indexOf(getTierForWave(this._wave))
      const rewardTier = TIERS[Math.min(tierIdx + 1, TIERS.length - 1)]
      newItemPanel.show(generateRandom(rewardTier))
    }, 900)
  }

  _onPickBreak() {
    this._picksLeft--
    this._locked = true
    this._renderFail()
    this._updatePicks()
    this._setHint('💥 Pick snapped!')

    setTimeout(() => {
      if (this._picksLeft <= 0) {
        this._setHint('No picks left — chest lost')
        setTimeout(() => {
          this._hide()
          gameManager.addScraps(3)
          gameManager.nextWave()
          enemy.spawnNext()
        }, 900)
      } else {
        this._locked = false
        this._render()
        this._setHint(`${this._picksLeft} pick${this._picksLeft > 1 ? 's' : ''} remaining`)
      }
    }, 600)
  }

  _updatePicks() {
    if (!this._picksEl) return
    this._picksEl.innerHTML = ''
    for (let i = 0; i < MAX_PICKS; i++) {
      const span = document.createElement('span')
      span.className = 'lp-pick' + (i >= this._picksLeft ? ' broken' : '')
      span.textContent = i < this._picksLeft ? '📌' : '✗'
      this._picksEl.appendChild(span)
    }
  }

  _setHint(text) {
    if (this._hintEl) this._hintEl.textContent = text
  }

  _render(flashColor = null) {
    const ctx = this._ctx
    ctx.clearRect(0, 0, 180, 180)

    // outer ring
    ctx.beginPath()
    ctx.arc(CX, CY, R_OUTER, 0, Math.PI * 2)
    ctx.fillStyle = '#2a1505'
    ctx.fill()
    ctx.strokeStyle = '#8B6914'
    ctx.lineWidth = 3
    ctx.stroke()

    // decorative tick marks on outer ring
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const r0 = R_OUTER - 6
      const r1 = R_OUTER - 1
      ctx.beginPath()
      ctx.moveTo(CX + Math.cos(a) * r0, CY + Math.sin(a) * r0)
      ctx.lineTo(CX + Math.cos(a) * r1, CY + Math.sin(a) * r1)
      ctx.strokeStyle = '#6B4F10'
      ctx.lineWidth = 1
      ctx.stroke()
    }

    // inner lock face
    ctx.beginPath()
    ctx.arc(CX, CY, R_INNER, 0, Math.PI * 2)
    ctx.fillStyle = flashColor || '#1a0c03'
    ctx.fill()
    ctx.strokeStyle = '#6B4F10'
    ctx.lineWidth = 2
    ctx.stroke()

    // keyhole circle
    ctx.beginPath()
    ctx.arc(CX, CY - 8, R_KEYHOLE, 0, Math.PI * 2)
    ctx.fillStyle = '#080401'
    ctx.fill()
    ctx.strokeStyle = '#4a3508'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // keyhole stem
    ctx.beginPath()
    ctx.moveTo(CX - 7, CY - 4)
    ctx.lineTo(CX - 7, CY + 16)
    ctx.lineTo(CX + 7, CY + 16)
    ctx.lineTo(CX + 7, CY - 4)
    ctx.fillStyle = '#080401'
    ctx.fill()
    ctx.strokeStyle = '#4a3508'
    ctx.lineWidth = 1.5
    ctx.stroke()

    // pick needle
    const needleLen = 48
    const nx = CX + Math.cos(this._pickAngle) * needleLen
    const ny = CY + Math.sin(this._pickAngle) * needleLen
    ctx.beginPath()
    ctx.moveTo(CX, CY)
    ctx.lineTo(nx, ny)
    ctx.strokeStyle = '#D4A520'
    ctx.lineWidth = 2.5
    ctx.lineCap = 'round'
    ctx.stroke()

    // pick tip
    ctx.beginPath()
    ctx.arc(nx, ny, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#F5C842'
    ctx.fill()

    // center pivot
    ctx.beginPath()
    ctx.arc(CX, CY, 4, 0, Math.PI * 2)
    ctx.fillStyle = '#8B6914'
    ctx.fill()
  }

  _renderSuccess() {
    const ctx = this._ctx
    ctx.clearRect(0, 0, 180, 180)

    ctx.beginPath()
    ctx.arc(CX, CY, R_OUTER, 0, Math.PI * 2)
    ctx.fillStyle = '#0a2a05'
    ctx.fill()
    ctx.strokeStyle = '#4CAF50'
    ctx.lineWidth = 4
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(CX, CY, R_INNER, 0, Math.PI * 2)
    ctx.fillStyle = '#0d3b0a'
    ctx.fill()
    ctx.strokeStyle = '#4CAF50'
    ctx.lineWidth = 2
    ctx.stroke()

    // reveal sweet spot arc
    const halfRad = this._sweetSpotHalf * Math.PI / 180
    ctx.beginPath()
    ctx.moveTo(CX, CY)
    ctx.arc(CX, CY, R_INNER - 8, this._sweetSpot - halfRad, this._sweetSpot + halfRad)
    ctx.closePath()
    ctx.fillStyle = 'rgba(76, 175, 80, 0.4)'
    ctx.fill()

    ctx.fillStyle = '#4CAF50'
    ctx.font = 'bold 20px monospace'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('OPEN!', CX, CY)
  }

  _renderFail() {
    this._render('#3a0505')
  }
}

export const lockpickPanel = new LockpickPanel()

export function initLockpickPanel() {
  lockpickPanel.init()
}
