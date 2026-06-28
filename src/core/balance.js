export const BALANCE = Object.freeze({
  // Enemy scaling: HP = ENEMY_HP_BASE * ENEMY_HP_EXP^(wave-1)
  ENEMY_HP_BASE: 10,
  ENEMY_HP_EXP: 1.15,
  ENEMY_ATK_BASE: 4,
  ENEMY_ATK_EXP: 1.12,

  // Prestige threshold: round(PRESTIGE_BASE * PRESTIGE_EXP^ascensions)
  PRESTIGE_BASE: 20,
  PRESTIGE_EXP: 1.25,

  // Scrap multiplier: 1 + ascensions * ESSENCE_SCRAP_BONUS
  ESSENCE_SCRAP_BONUS: 0.1,

  // Base stat bonus per ascension: HP and damage scale as BASE * (1 + ascensions * this)
  ASCENSION_STAT_BONUS: 0.1,
})
