import { hero } from '../combat/hero.js'
import { enemy } from '../combat/enemy.js'
import { heroAutoAttack } from '../combat/heroAutoAttack.js'

export function initCombatDisplay() {
  const heroBar    = document.getElementById('heroHpBar')
  const enemyBar   = document.getElementById('enemyHpBar')
  const atkFlash   = document.getElementById('atkFlash')
  const enemySprite = document.getElementById('enemySprite')

  hero.onHpChanged.push((hp, maxHp) => {
    heroBar.style.width = (hp / maxHp * 100) + '%'
  })

  enemy.onHpChanged.push((hp, maxHp) => {
    enemyBar.style.width = maxHp > 0 ? (hp / maxHp * 100) + '%' : '100%'
    if (enemySprite) enemySprite.textContent = enemy.sprite
  })

  heroAutoAttack.onAttack.push(dmg => {
    atkFlash.textContent = `-${dmg}`
    atkFlash.classList.remove('show')
    void atkFlash.offsetWidth // reflow to restart animation
    atkFlash.classList.add('show')
  })
}
