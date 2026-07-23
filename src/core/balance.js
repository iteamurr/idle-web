export const BALANCE = Object.freeze({
  // Enemy scaling: HP = ENEMY_HP_BASE * ENEMY_HP_EXP^(wave-1)
  // re-tuned against a sim that models capped gearScore *and* maxed essence-
  // upgrade/token-tree investment (previously gear-only, which undercounted
  // real hero power and made high-wave bosses look harder than they are),
  // checked against every real boss wave's tier-entry/tier-exit extremes
  // (gameManager.isBossWave() fires every 5 waves, not just tier starts)
  ENEMY_HP_BASE: 15,
  ENEMY_HP_EXP: 1.015,
  ENEMY_ATK_BASE: 4,
  ENEMY_ATK_EXP: 1.007,

  // Boss stats vs a normal enemy on the same wave
  BOSS_HP_MULT: 8.25,
  BOSS_ATK_MULT: 6,

  // Forge upgrade cost: round(FORGE_LEVEL_COST_BASE * FORGE_LEVEL_COST_EXP^forgeLevel)
  // kept low relative to essence income (~1-5/boss kill, one boss per 5 waves —
  // see ESSENCE_PER_BOSS_BY_ZONE_RANK below) since forgeLevel now spends the
  // same currency as Essence Upgrades and Skill Trees; the prior 5/1.15 was
  // tuned for scraps (near-unlimited, regenerates every kill) and left over
  // 5000 cumulative essence to reach forgeLevel 36 — more than 30x the total
  // essence a wave-200 playthrough earns, softlocking forge progression
  FORGE_LEVEL_COST_BASE: 2,
  FORGE_LEVEL_COST_EXP: 1.07,

  // Forge tier odds: weight_i(forgeLevel) = base_i * growth_i^forgeLevel, normalized to 100%
  // min = forgeLevel below which the tier has zero weight (hard-gated, not just rare)
  FORGE_TIER_WEIGHTS: {
    D: { base: 100, growth: 0.85, min: 1 },
    C: { base: 15, growth: 1.03, min: 1 },
    B: { base: 3, growth: 1.08, min: 4 },
    A: { base: 0.4, growth: 1.13, min: 10 },
    S: { base: 0.03, growth: 1.2, min: 20 },
  },

  // consecutive D results before the next craft is guaranteed C or above
  FORGE_PITY_LIMIT: 10,

  // essence granted per boss kill, indexed by zone tier rank (D=0 .. S=4)
  ESSENCE_PER_BOSS_BY_ZONE_RANK: [1, 2, 3, 4, 5],
})
