import { classManager } from '../core/classManager.js'
import { skillTreeManager, SKILL_TREE } from '../core/skillTreeManager.js'
import { gameManager } from '../core/gameManager.js'

const NODE_SIZE = 38
const CELL_H = 80
const PANEL_W = 252
const CELL_W = PANEL_W / 3 // 84 — one column
const PAD_Y = 8
const PANEL_H = 3 * CELL_H + PAD_Y * 2

function nodeCenter(row, col) {
  return {
    x: CELL_W * col + CELL_W / 2,
    y: PAD_Y + row * CELL_H + NODE_SIZE / 2,
  }
}

function nodeState(id) {
  if (skillTreeManager.isMaxed(id)) return 'maxed'
  if (!skillTreeManager.prereqsMet(id)) return 'locked'
  if (skillTreeManager.isPurchased(id)) return 'upgradeable'
  return 'available'
}

export function initSkillTreePanel() {
  const panel = document.getElementById('skillTreePanel')
  if (!panel) return

  let hoveredId = null

  function updateInfo() {
    const infoEl = panel.querySelector('#skillTreeInfo')
    if (!infoEl || !hoveredId || !SKILL_TREE[hoveredId]) return
    const n = SKILL_TREE[hoveredId]
    const lvl = skillTreeManager.getLevel(hoveredId)
    const nextLvl = Math.min(lvl + 1, n.maxLevel)
    const cost = skillTreeManager.getCost(hoveredId)
    const state = nodeState(hoveredId)
    const costLine =
      state === 'maxed'
        ? '<span style="color:var(--gold)">Maxed</span>'
        : `<span style="color:var(--brown-pale)">Cost: ${cost} ✨</span>`
    let desc = n.desc(nextLvl)
    if (state === 'locked') {
      const reqLabels = n.requires.map((r) => SKILL_TREE[r]?.label ?? r).join(', ')
      desc = `🔒 Requires: ${reqLabels}\n${desc}`
    }
    infoEl.innerHTML = `<div class="tree-info-name"><span><span class="info-meta">${lvl}/${n.maxLevel} · </span>${n.label}</span>${costLine}</div>
      <div class="tree-info-desc">${desc}</div>`
  }

  function render() {
    const cls = classManager.getSelectedClass()
    if (SKILL_TREE[hoveredId]?.class !== cls) hoveredId = null

    const header = `<div class="tree-header">
      <span class="tree-title">SKILL TREE</span>
      <span class="tree-balance">✨ ${gameManager.essence}</span>
    </div>`

    if (!cls) {
      panel.innerHTML = header + '<div class="tree-no-class">No class selected</div>'
      return
    }

    const nodes = skillTreeManager.nodesForClass(cls)

    // SVG connector lines between prerequisite pairs
    let lines = ''
    for (const [, node] of nodes) {
      for (const req of node.requires) {
        const reqNode = SKILL_TREE[req]
        if (!reqNode) continue
        const a = nodeCenter(reqNode.row, reqNode.col)
        const b = nodeCenter(node.row, node.col)
        lines += `<line x1="${a.x}" y1="${a.y + NODE_SIZE / 2}" x2="${b.x}" y2="${b.y - NODE_SIZE / 2}" stroke="rgba(255,255,255,0.15)" stroke-width="1"/>`
      }
    }

    const svg = `<svg width="${PANEL_W}" height="${PANEL_H}" style="position:absolute;top:0;left:0;pointer-events:none">${lines}</svg>`

    let nodeEls = ''
    let labelEls = ''
    for (const [id, node] of nodes) {
      const state = nodeState(id)
      const c = nodeCenter(node.row, node.col)
      const lvl = skillTreeManager.getLevel(id)
      const left = c.x - NODE_SIZE / 2
      const top = c.y - NODE_SIZE / 2

      const pips = Array.from(
        { length: node.maxLevel },
        (_, i) => `<span class="node-pip${i < lvl ? ' pip-filled' : ''}"></span>`
      ).join('')

      const costBadge =
        state === 'maxed'
          ? '<span class="node-cost">✓</span>'
          : `<span class="node-cost">${skillTreeManager.getCost(id)}</span>`

      nodeEls += `<div class="tree-node node-${state}${id === hoveredId ? ' hovered' : ''}"
        style="left:${left}px;top:${top}px;width:${NODE_SIZE}px;height:${NODE_SIZE}px"
        data-node="${id}">
        <span class="node-icon">${node.icon}</span>
        ${costBadge}
      </div>`

      labelEls += `<div class="node-label" style="left:${left - 8}px;top:${top + NODE_SIZE + 2}px;width:${NODE_SIZE + 16}px;text-align:center">
        ${node.label}
        <div class="node-pips">${pips}</div>
      </div>`
    }

    panel.innerHTML = `${header}
      <div class="tree-canvas" style="width:${PANEL_W}px;height:${PANEL_H}px">
        ${svg}${nodeEls}${labelEls}
      </div>
      <div class="tree-info" id="skillTreeInfo"></div>`

    for (const el of panel.querySelectorAll('.tree-node')) {
      const id = el.dataset.node
      el.addEventListener('mouseenter', () => {
        hoveredId = id
        panel.querySelectorAll('.tree-node').forEach((n) => n.classList.remove('hovered'))
        el.classList.add('hovered')
        updateInfo()
      })
      el.addEventListener('click', () => {
        skillTreeManager.buy(id)
        render()
      })
    }

    updateInfo()
  }

  skillTreeManager.on('treeChanged', render)
  classManager.on('classChanged', render)
  gameManager.on('essenceChanged', render)
  render()
}
