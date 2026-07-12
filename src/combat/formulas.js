const TIER_RANK = { D: 0, C: 1, B: 2, A: 3, S: 4 }
const GEAR_SLOTS = [
  'leftHand',
  'rightHand',
  'helmet',
  'bodyArmor',
  'boots',
  'coat',
  'bag',
  'ring',
]

export function computeDps({ baseDamage, gearDamage, attackIntervalMs, abilityAvgDps = 0 }) {
  return (baseDamage + gearDamage) * (1000 / attackIntervalMs) + abilityAvgDps
}

// diminishing-returns EHP multiplier, capped at 2x as armor -> infinity
export function armorMitigationMultiplier(gearArmor) {
  return 1 + gearArmor / (gearArmor + 100)
}

export function computeEhp({ baseMaxHp, gearHp, gearArmor }) {
  return (baseMaxHp + gearHp) * armorMitigationMultiplier(gearArmor)
}

// equippedSlots: slot name -> { tier } | null; empty slot counts as tier D
export function computeGearScore(equippedSlots) {
  const ranks = GEAR_SLOTS.map((slot) => TIER_RANK[equippedSlots[slot]?.tier ?? 'D'])
  const avgRank = ranks.reduce((a, b) => a + b, 0) / GEAR_SLOTS.length
  return Math.round((avgRank / 4) * 8)
}
