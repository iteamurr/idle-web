export const BALANCE = Object.freeze({
  // Enemy scaling: HP = ENEMY_HP_BASE * ENEMY_HP_EXP^(wave-1)
  ENEMY_HP_BASE: 10,
  ENEMY_HP_EXP: 1.15,
  ENEMY_ATK_BASE: 4,
  ENEMY_ATK_EXP: 1.12,

  // Boss stats vs a normal enemy on the same wave
  BOSS_HP_MULT: 5,
  BOSS_ATK_MULT: 1.5,

  // Forge upgrade cost: round(FORGE_LEVEL_COST_BASE * FORGE_LEVEL_COST_EXP^forgeLevel)
  FORGE_LEVEL_COST_BASE: 50,
  FORGE_LEVEL_COST_EXP: 1.15,

  // Forge tier odds: weight_i(forgeLevel) = base_i * growth_i^forgeLevel, normalized to 100%
  FORGE_TIER_WEIGHTS: {
    D: { base: 100, growth: 0.85 },
    C: { base: 20, growth: 1.05 },
    B: { base: 4, growth: 1.1 },
    A: { base: 0.5, growth: 1.15 },
    S: { base: 0.05, growth: 1.22 },
  },

  // consecutive D results before the next craft is guaranteed C or above
  FORGE_PITY_LIMIT: 10,

  // essence granted per boss kill, indexed by zone tier rank (D=0 .. S=4)
  ESSENCE_PER_BOSS_BY_ZONE_RANK: [1, 2, 3, 4, 5],

  // gear score (0-8) thresholds the balance simulator validates boss difficulty against
  GEAR_SCORE_BOSS_PASS: 7,
  GEAR_SCORE_BOSS_FAIL: 4,
})
