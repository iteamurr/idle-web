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
  const scrapFlash   = document.getElementById('scrapFlash')
  const enemyFighter = document.getElementById('enemyFighter')
  const combatArea   = document.getElementById('combatArea')

  function updateEnemyLabel() {
    if (!enemyLabel) return
    if (enemy.isChest) {
      enemyLabel.textContent = `📦 TREASURE CHEST (W${gameManager.wave})`
    } else if (enemy.isBoss) {
      enemyLabel.textContent = `BOSS: ${enemy.name} (W${gameManager.wave})`
    } else if (gameManager.farmMode.active) {
      enemyLabel.textContent = `${enemy.name} (W${gameManager.farmMode.bossWave - 1})`
    } else {
      enemyLabel.textContent = `${enemy.name} (W${gameManager.wave})`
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

  gameManager.onWaveChanged.push(updateEnemyLabel)
  gameManager.onFarmModeChanged.push(applyBossVisuals)
  updateEnemyLabel()
}
