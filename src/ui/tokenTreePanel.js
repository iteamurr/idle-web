import { tokenTreeManager, TOKEN_TREE } from '../core/tokenTreeManager.js'
import { gameManager } from '../core/gameManager.js'
import { questManager } from '../quests/questManager.js'

// Grid layout: 4 rows × 3 cols
const NODE_SIZE = 38
const CELL_W = 64
const CELL_H = 80 // extra height for label + level pips
const COLS = 3
const ROWS = 4
const PAD_X = 8
const PAD_Y = 8
const LABEL_OFFSET = 4

const PANEL_W = COLS * CELL_W + PAD_X * 2 // 208
const PANEL_H = ROWS * CELL_H + PAD_Y * 2 // 336

const CHAIN_NAMES = {
  'chain-kills': 'Kill quest',
  'chain-wave': 'Wave quest',
  'chain-forges': 'Forge quest',
  'chain-ascend': 'Ascend quest',
}

function nodeCenter(row, col) {
  return {
    x: PAD_X + col * CELL_W + CELL_W / 2,
    y: PAD_Y + row * CELL_H + NODE_SIZE / 2 + 4,
  }
}

function buildSVGLines() {
  const lines = []
  for (const [, node] of Object.entries(TOKEN_TREE)) {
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

// maxed → upgradeable → available → quest-locked → locked
function nodeState(id) {
  if (tokenTreeManager.isMaxed(id)) return 'maxed'
  if (!tokenTreeManager.prereqsMet(id)) return 'locked'
  if (!tokenTreeManager.questGateMet(id)) return 'quest-locked'
  if (tokenTreeManager.getLevel(id) > 0) return 'upgradeable'
  return 'available'
}

const SHORT_LABELS = {
  critEdge: 'Crit',
  blade: 'Blade',
  swift: 'Swift',
  berserk: 'Berserk',
  ironSkin: 'Iron Skin',
  bulwark: 'Bulwark',
  legacy: 'Legacy',
  bloodthirst: 'Bloodthst.',
  restoration: 'Restor.',
  vampiric: 'Vampiric',
}

function renderNode(id, node) {
  const state = nodeState(id)
  const level = tokenTreeManager.getLevel(id)
  const c = nodeCenter(node.row, node.col)
  const nx = c.x - NODE_SIZE / 2
  const ny = c.y - NODE_SIZE / 2
  const labelY = ny + NODE_SIZE + LABEL_OFFSET

  const clsMap = {
    maxed: 'node-maxed',
    upgradeable: 'node-upgradeable',
    available: 'node-available',
    'quest-locked': 'node-quest-locked',
    locked: 'node-locked',
  }
  const cls = `tree-node ${clsMap[state]}`
  const clickable = tokenTreeManager.canBuy(id) ? `data-node="${id}"` : ''
  const label = SHORT_LABELS[id] ?? node.label

  const badge =
    state === 'maxed'
      ? '<span class="node-check">✓</span>'
      : state === 'quest-locked'
        ? '<span class="node-check">🔒</span>'
        : `<span class="node-cost">${tokenTreeManager.getCost(id)}</span>`

  // filled dots = current level, empty dots = remaining levels
  const pips = Array.from(
    { length: node.maxLevel },
    (_, i) => `<span class="node-pip${i < level ? ' pip-filled' : ''}"></span>`
  ).join('')

  return `
    <div class="${cls}" style="left:${nx}px;top:${ny}px;width:${NODE_SIZE}px;height:${NODE_SIZE}px"
      ${clickable} data-id="${id}">
      <span class="node-icon">${node.icon}</span>
      ${badge}
    </div>
    <div class="node-label${state === 'locked' ? ' node-label-locked' : ''}"
      style="position:absolute;left:${nx - 4}px;top:${labelY}px;width:${NODE_SIZE + 8}px;">
      ${label}
      <div class="node-pips">${pips}</div>
    </div>`
}

export function initTokenTreePanel() {
  const panel = document.getElementById('tokenPanel')
  if (!panel) return

  let infoEl = null

  function render() {
    const svgLines = buildSVGLines()
    const nodes = Object.entries(TOKEN_TREE)
      .map(([id, node]) => renderNode(id, node))
      .join('')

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

    panel.querySelectorAll('.tree-node').forEach((el) => {
      const id = el.dataset.id
      const node = TOKEN_TREE[id]
      if (!node) return

      el.addEventListener('mouseenter', () => {
        if (!infoEl) return
        const state = nodeState(id)
        const level = tokenTreeManager.getLevel(id)
        const nextLevel = Math.min(level + 1, node.maxLevel)

        let descLine
        if (state === 'maxed') {
          descLine = node.desc(node.maxLevel)
        } else if (state === 'quest-locked') {
          const gateName = CHAIN_NAMES[node.questGate.chainId] ?? node.questGate.chainId
          descLine = `🔒 Requires: ${gateName} step ${node.questGate.minStep}\n${node.desc(1)}`
        } else if (state === 'locked') {
          const prereqLabels = node.requires.map(
            (r) => SHORT_LABELS[r] ?? TOKEN_TREE[r]?.label ?? r
          )
          descLine = `Requires: ${prereqLabels.join(', ')}\n${node.desc(1)}`
        } else {
          descLine = node.desc(nextLevel)
        }

        const costSpan = state !== 'maxed' ? `${tokenTreeManager.getCost(id)}🪙` : ''
        infoEl.querySelector('.tree-info-name').innerHTML =
          `<span><span class="info-meta">${level}/${node.maxLevel} · </span>${node.label}</span><span class="info-meta">${costSpan}</span>`
        infoEl.querySelector('.tree-info-desc').textContent = descLine
      })

      el.addEventListener('mouseleave', () => {
        if (!infoEl) return
        infoEl.querySelector('.tree-info-name').innerHTML = ''
        infoEl.querySelector('.tree-info-desc').textContent = ''
      })

      if (el.dataset.node) {
        el.addEventListener('click', () => tokenTreeManager.buy(id))
      }
    })
  }

  tokenTreeManager.on('treeChanged', render)
  gameManager.on('tokensChanged', render)
  questManager.on('questUpdated', render)
  render()
}
