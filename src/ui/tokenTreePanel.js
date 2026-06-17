import { tokenTreeManager, TOKEN_TREE } from '../core/tokenTreeManager.js'
import { gameManager } from '../core/gameManager.js'

// Grid layout: 4 rows × 3 cols
// Node circle sits in top portion of cell; label sits below it
const NODE_SIZE = 38
const CELL_W = 64
const CELL_H = 72   // extra height for label under node
const COLS = 3
const ROWS = 4
const PAD_X = 8
const PAD_Y = 8
const LABEL_OFFSET = 4  // gap between node bottom and label top

const PANEL_W = COLS * CELL_W + PAD_X * 2   // 208
const PANEL_H = ROWS * CELL_H + PAD_Y * 2   // 304

function nodeCenter(row, col) {
  // center the circle in the upper 60% of the cell
  return {
    x: PAD_X + col * CELL_W + CELL_W / 2,
    y: PAD_Y + row * CELL_H + NODE_SIZE / 2 + 4,
  }
}

function buildSVGLines() {
  const lines = []
  for (const [id, node] of Object.entries(TOKEN_TREE)) {
    const to = nodeCenter(node.row, node.col)
    for (const reqId of node.requires) {
      const req = TOKEN_TREE[reqId]
      if (!req) continue
      const from = nodeCenter(req.row, req.col)
      lines.push(`<line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}"
        stroke="rgba(255,255,255,0.15)" stroke-width="2" stroke-linecap="round"/>`)
    }
  }
  return lines.join('')
}

function nodeState(id) {
  if (tokenTreeManager.isPurchased(id)) return 'purchased'
  if (tokenTreeManager.canBuy(id)) return 'available'
  if (tokenTreeManager.prereqsMet(id)) return 'prereq-met'
  return 'locked'
}

// shorten long names to fit ~64px cell width at 8px font
const SHORT_LABELS = {
  forgeBoost: 'Lucky Forge',
  blade:      'Blade',
  swift:      'Swift',
  berserk:    'Berserk',
  vault:      'Vault',
  hoarder:    'Hoarder',
  surplus:    'Surplus',
  toughness:  'Tough.',
  resilience: 'Resil.',
  legacy:     'Legacy',
}

function renderNode(id, node) {
  const state = nodeState(id)
  const c = nodeCenter(node.row, node.col)
  const nx = c.x - NODE_SIZE / 2
  const ny = c.y - NODE_SIZE / 2
  const labelY = ny + NODE_SIZE + LABEL_OFFSET

  let cls = 'tree-node'
  if (state === 'purchased') cls += ' node-purchased'
  else if (state === 'available') cls += ' node-available'
  else if (state === 'prereq-met') cls += ' node-prereq'
  else cls += ' node-locked'

  const clickable = state === 'available' ? `data-node="${id}"` : ''
  const label = SHORT_LABELS[id] ?? node.label

  return `
    <div class="${cls}" style="left:${nx}px;top:${ny}px;width:${NODE_SIZE}px;height:${NODE_SIZE}px"
      ${clickable} data-id="${id}">
      <span class="node-icon">${node.icon}</span>
      ${state !== 'purchased' ? `<span class="node-cost">${node.cost}</span>` : ''}
      ${state === 'purchased' ? '<span class="node-check">✓</span>' : ''}
    </div>
    <div class="node-label${state === 'locked' ? ' node-label-locked' : ''}"
      style="position:absolute;left:${nx - 4}px;top:${labelY}px;width:${NODE_SIZE + 8}px;">
      ${label}
    </div>`
}

export function initTokenTreePanel() {
  const panel = document.getElementById('tokenPanel')
  if (!panel) return

  let infoEl = null

  function render() {
    const svgLines = buildSVGLines()
    const nodes = Object.entries(TOKEN_TREE).map(([id, node]) => renderNode(id, node)).join('')

    panel.innerHTML = `
      <div class="tree-header">
        <span class="tree-title">TOKEN TREE</span>
        <span class="tree-balance">🪙 ${gameManager.tokens}</span>
      </div>
      <div class="tree-canvas" style="position:relative;width:${PANEL_W}px;height:${PANEL_H}px;flex-shrink:0;">
        <svg width="${PANEL_W}" height="${PANEL_H}"
          style="position:absolute;top:0;left:0;pointer-events:none">
          ${svgLines}
        </svg>
        ${nodes}
      </div>
      <div class="tree-info" id="treeInfo">
        <div class="tree-info-name"></div>
        <div class="tree-info-desc"></div>
      </div>`

    infoEl = panel.querySelector('#treeInfo')

    panel.querySelectorAll('.tree-node').forEach(el => {
      const id = el.dataset.id
      const node = TOKEN_TREE[id]
      if (!node) return

      el.addEventListener('mouseenter', () => {
        if (!infoEl) return
        const state = nodeState(id)
        const costLine = state === 'purchased' ? 'Purchased' : `Cost: ${node.cost} 🪙`
        infoEl.querySelector('.tree-info-name').textContent = node.label
        infoEl.querySelector('.tree-info-desc').textContent = `${node.desc} — ${costLine}`
      })
      el.addEventListener('mouseleave', () => {
        if (!infoEl) return
        infoEl.querySelector('.tree-info-name').textContent = ''
        infoEl.querySelector('.tree-info-desc').textContent = ''
      })

      if (el.dataset.node) {
        el.addEventListener('click', () => tokenTreeManager.buy(id))
      }
    })
  }

  tokenTreeManager.onTreeChanged.push(render)
  gameManager.onTokensChanged.push(render)
  render()
}
