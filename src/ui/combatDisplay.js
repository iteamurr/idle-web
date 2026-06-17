import { hero } from '../combat/hero.js'
import { enemy } from '../combat/enemy.js'
import { heroAutoAttack } from '../combat/heroAutoAttack.js'
import { gameManager } from '../core/gameManager.js'

export function initCombatDisplay() {
  const heroBar      = document.getElementById('heroHpBar')
  const enemyBar     = document.getElementById('enemyHpBar')
  const atkFlash     = document.getElementById('atkFlash')
  const enemySprite  = document.getElementById('enemySprite')
  const enemyLabel   = document.getElementById('enemyLabel')
  const enemyAffix   = document.getElementById('enemyAffix')
  const scrapFlash   = document.getElementById('scrapFlash')
  const enemyFighter = document.getElementById('enemyFighter')
  const combatArea   = document.getElementById('combatArea')
  const streakBadge  = document.getElementById('streakBadge')

  function updateEnemyLabel() {
    if (!enemyLabel) return
    const star = (!enemy.isChest && !enemy.isBoss && enemy.affix) ? '(★) ' : ''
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
    if (enemyBar)     enemyBar.classList.toggle('boss-hp', isBoss)
    if (combatArea)   combatArea.classList.toggle('boss-fight', isBoss)
    updateEnemyLabel()
  }

  hero.onHpChanged.push((hp, maxHp) => {
    heroBar.style.width = (hp / maxHp * 100) + '%'
  })

  enemy.onHpChanged.push((hp, maxHp) => {
    enemyBar.style.width = maxHp > 0 ? (hp / maxHp * 100) + '%' : '100%'
    if (enemySprite) enemySprite.textContent = enemy.sprite
    applyBossVisuals()
  })

  heroAutoAttack.onAttack.push(dmg => {
    atkFlash.textContent = `-${dmg}`
    atkFlash.classList.remove('show')
    void atkFlash.offsetWidth
    atkFlash.classList.add('show')
  })

  gameManager.onEnemyKilled.push((wave, scraps) => {
    if (scrapFlash) {
      const multiplied = Math.floor(scraps * gameManager.scrapMultiplier)
      scrapFlash.textContent = `+${multiplied} ⚙`
      scrapFlash.classList.remove('show')
      void scrapFlash.offsetWidth
      scrapFlash.classList.add('show')
    }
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

  enemy.onHpChanged.push(updateEnemyAffix)

  gameManager.onStreakChanged.push(streak => {
    if (!streakBadge) return
    if (streak >= 5) {
      const flames = streak >= 50 ? '💥' : streak >= 20 ? '🔥🔥🔥' : streak >= 10 ? '🔥🔥' : '🔥'
      streakBadge.textContent = `${flames} ${streak}`
      streakBadge.style.display = ''
    } else {
      streakBadge.style.display = 'none'
    }
  })

  gameManager.onWaveChanged.push(updateEnemyLabel)
  gameManager.onFarmModeChanged.push(applyBossVisuals)
  updateEnemyLabel()
  updateEnemyAffix()
}
