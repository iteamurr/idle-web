import { hero } from '../combat/hero.js'
import { enemy } from '../combat/enemy.js'
import { heroAutoAttack } from '../combat/heroAutoAttack.js'
import { gameManager } from '../core/gameManager.js'

function _anim(el, cls) {
  el.classList.remove(cls)
  void el.offsetWidth
  el.classList.add(cls)
  el.addEventListener('animationend', () => el.classList.remove(cls), { once: true })
}

export function initCombatDisplay() {
  const heroBar = document.getElementById('heroHpBar')
  const enemyBar = document.getElementById('enemyHpBar')
  const atkFlash = document.getElementById('atkFlash')
  const enemySprite = document.getElementById('enemySprite')
  const heroSprite = document.querySelector('.fighter.hero .fighter-sprite')
  const enemyLabel = document.getElementById('enemyLabel')
  const enemyAffix = document.getElementById('enemyAffix')
  const scrapFlash = document.getElementById('scrapFlash')
  const enemyFighter = document.getElementById('enemyFighter')
  const combatArea = document.getElementById('combatArea')

  let prevHeroHp = null
  let prevEnemyHp = null

  function updateEnemyLabel() {
    if (!enemyLabel) return
    const star = !enemy.isChest && !enemy.isBoss && enemy.affix ? '(★) ' : ''
    if (enemy.isChest) {
      enemyLabel.textContent = `📦 TREASURE CHEST (W${gameManager.wave})`
    } else if (enemy.isBoss) {
      enemyLabel.textContent = `BOSS: ${enemy.name} (W${gameManager.wave})`
    } else if (gameManager.farmMode.active) {
      enemyLabel.textContent = `${star}${enemy.name} (W${gameManager.farmMode.bossWave - 1})`
    } else {
      enemyLabel.textContent = `${star}${enemy.name} (W${gameManager.wave})`
    }
  }

  function applyBossVisuals() {
    const isBoss = enemy.isBoss
    if (enemyFighter) enemyFighter.classList.toggle('boss', isBoss)
    if (enemyBar) enemyBar.classList.toggle('boss-hp', isBoss)
    if (combatArea) combatArea.classList.toggle('boss-fight', isBoss)
    updateEnemyLabel()
  }

  hero.on('hpChanged', (hp, maxHp) => {
    heroBar.style.width = (hp / maxHp) * 100 + '%'
    if (prevHeroHp !== null && hp < prevHeroHp && heroSprite) _anim(heroSprite, 'hit')
    prevHeroHp = hp
  })

  enemy.on('hpChanged', (hp, maxHp) => {
    const damaged = prevEnemyHp !== null && hp < prevEnemyHp
    prevEnemyHp = hp
    enemyBar.style.width = maxHp > 0 ? (hp / maxHp) * 100 + '%' : '100%'
    if (enemySprite) {
      enemySprite.textContent = enemy.sprite
      if (damaged) _anim(enemySprite, 'hit')
    }
    applyBossVisuals()
  })

  heroAutoAttack.on('attack', (dmg, isCrit) => {
    atkFlash.textContent = isCrit ? `⚡ -${dmg}` : `-${dmg}`
    atkFlash.classList.toggle('crit', isCrit)
    atkFlash.classList.remove('show')
    void atkFlash.offsetWidth
    atkFlash.classList.add('show')
    if (heroSprite) _anim(heroSprite, 'attacking')
  })

  gameManager.on('enemyKilled', (wave, scraps) => {
    if (scrapFlash) {
      const multiplied = Math.floor(scraps * gameManager.scrapMultiplier)
      scrapFlash.textContent = `+${multiplied} ⚙`
      scrapFlash.classList.remove('show')
      void scrapFlash.offsetWidth
      scrapFlash.classList.add('show')
    }
    prevEnemyHp = null
  })

  function updateEnemyAffix() {
    if (!enemyAffix) return
    if (enemy.affix && !enemy.isBoss && !enemy.isChest) {
      enemyAffix.textContent = `★ ${enemy.affix.label}`
      enemyAffix.style.color = enemy.affix.color
      enemyAffix.style.display = ''
    } else {
      enemyAffix.style.display = 'none'
    }
    updateEnemyLabel()
  }

  enemy.on('hpChanged', updateEnemyAffix)

  gameManager.on('waveChanged', updateEnemyLabel)
  gameManager.on('farmModeChanged', applyBossVisuals)
  updateEnemyLabel()
  updateEnemyAffix()
}
