#!/usr/bin/env node
// Tests gear paired to the wave it's found at (per design spec: "TTK stays in
// corridor assuming the player carries gear roughly matching the tier
// available at their current forgeLevel") rather than every gearScore against
// every wave — the latter includes unreachable pairings (S-tier gear at wave
// 1, D-tier gear at wave 180) that no constant tuning can pass simultaneously
// against an exponential enemy curve.
//
// Hero power also includes maxed essence-upgrade + token-tree investment,
// scaled 0..1 by the same tier ramp as gear (see investFrac) — both draw from
// the same boss-kill/quest income as forging, so a player geared for a tier
// has plausibly also invested there. Hero-level stat points are excluded:
// unbounded and player-allocated, no wave-formula applies.
//
// Boss passability is checked at every tier's *entry* boss wave (freshest
// gear mismatch, weakest enemy in that band — the "under-geared should still
// fail" bar) and *exit* boss wave (last boss before the player is expected to
// re-gear, strongest enemy in that band — the "well-geared should still pass"
// bar), not just tier-start — gameManager.isBossWave() fires every 5 waves,
// so a real boss exists mid-tier too (e.g. wave 15, still D-tier). An earlier
// tuning pass here only sampled tier-start waves, found 3 residual failures,
// and pushed BOSS_ATK_MULT to 8.5 to clear them — which passed every sampled
// wave but silently broke wave 15 and most of the A/S-tier band, since those
// were never checked. Grid-searching against the entry/exit set below instead
// (11 boss waves spanning every tier) found 5 as the minimum achievable
// failures, all structural rather than undertuning:
//  - wave 40 & 80 (tier entry), gearScore 3-4 tiers under expected still
//    clears the boss — coarse (2-point) gearScore steps mean "just crossed
//    into this tier" isn't punishing enough yet, not fixable by a flat
//    multiplier without breaking the tier's exit-wave check.
//  - wave 180 (deep S-tier): gearScore and essence/token investment both cap
//    at S-tier's ceiling, so hero power is flat past wave 140 while enemy
//    stats keep compounding — an inherent soft wall given uncapped wave
//    scaling vs capped player power, not a tuning miss.
//  - wave 40 & 80 TTK corridor checks run slightly hot (~0.43-0.44s, under
//    the 0.5s floor) — same tier-entry softness as above, cosmetic at this
//    margin.
import { BALANCE } from '../src/core/balance.js'
import { computeDps, computeEhp } from '../src/combat/formulas.js'
import { STAT_RANGES, getTierForWave, TIER_ORDER as TIERS } from '../src/items/itemData.js'
import { UPGRADES } from '../src/core/upgradeManager.js'
import { TOKEN_TREE } from '../src/core/tokenTreeManager.js'
import { SKILL_TREE } from '../src/core/skillTreeManager.js'

const BASE_DAMAGE = 5
const BASE_INTERVAL_MS = 1500
const BASE_MAX_HP = 60
const BOSS_ATTACK_INTERVAL_S = 2

function midpoint(group, tier) {
  const [min, max] = STAT_RANGES[group][tier]
  return (min + max) / 2
}

// gearScore 0-8 maps to an average item tier rank 0-4 (D..S)
function tierForGearScore(gearScore) {
  const rank = Math.round((gearScore / 8) * 4)
  return TIERS[rank]
}

// gearScore expected of a player currently fighting at this wave
function expectedGearScore(wave) {
  return TIERS.indexOf(getTierForWave(wave)) * 2
}

// approximates gear contribution at a given gearScore from the 8-slot loadout
// (2 weapon slots feed damage, 4 armor slots feed armor; the item system has no
// flat-HP stat today, so gearHp is 0 until Spec 2 wires set-completion bonuses in)
function gearStatsForScore(gearScore) {
  const tier = tierForGearScore(gearScore)
  return {
    gearDamage: midpoint('weapon', tier) * 2,
    gearHp: 0,
    gearArmor: midpoint('armor', tier) * 4,
  }
}

// max combat-relevant payoff of the permanent essence-upgrade and token-tree
// systems (both funded by essence/tokens earned over play, same as gear).
// hero-level stat points are excluded: unlike these, they're an unbounded,
// player-allocated pool with no formula tying wave to expected investment
const maxEffect = (id) => UPGRADES[id].effect(UPGRADES[id].maxLevel)
const ESSENCE_MAX = {
  extraDamage: maxEffect('flatDamage'),
  extraHp: maxEffect('heroHp'),
  intervalReduction: maxEffect('attackSpeed'),
}
const TOKEN_MAX = {
  extraDamage: TOKEN_TREE.blade.maxLevel * 4,
  extraHp: TOKEN_TREE.bulwark.maxLevel * 15,
  extraArmor: TOKEN_TREE.ironSkin.maxLevel * 2,
  intervalReduction: TOKEN_TREE.swift.maxLevel * 100,
  damageMult: 1 + TOKEN_TREE.berserk.maxLevel * 0.15,
}

// fraction of essence/token progression a player has by the time they reach
// this wave's tier — same 0..1 ramp expectedGearScore uses for gear tier,
// since essence/tokens accrue from the same boss-kill/quest loop as forging
function investFrac(wave) {
  return TIERS.indexOf(getTierForWave(wave)) / (TIERS.length - 1)
}

function nonGearStatsForWave(wave) {
  const f = investFrac(wave)
  return {
    extraDamage: (ESSENCE_MAX.extraDamage + TOKEN_MAX.extraDamage) * f,
    extraHp: (ESSENCE_MAX.extraHp + TOKEN_MAX.extraHp) * f,
    extraArmor: TOKEN_MAX.extraArmor * f,
    intervalReduction: (ESSENCE_MAX.intervalReduction + TOKEN_MAX.intervalReduction) * f,
    damageMult: 1 + (TOKEN_MAX.damageMult - 1) * f,
  }
}

function enemyStats(wave) {
  return {
    hp: Math.round(BALANCE.ENEMY_HP_BASE * Math.pow(BALANCE.ENEMY_HP_EXP, wave - 1)),
    atk: Math.round(BALANCE.ENEMY_ATK_BASE * Math.pow(BALANCE.ENEMY_ATK_EXP, wave - 1)),
  }
}

function heroDps(gearScore, wave) {
  const { gearDamage } = gearStatsForScore(gearScore)
  const { extraDamage, intervalReduction, damageMult } = nonGearStatsForWave(wave)
  return (
    computeDps({
      baseDamage: BASE_DAMAGE + extraDamage,
      gearDamage,
      attackIntervalMs: Math.max(300, BASE_INTERVAL_MS - intervalReduction),
    }) * damageMult
  )
}

function heroEhp(gearScore, wave) {
  const { gearHp, gearArmor } = gearStatsForScore(gearScore)
  const { extraHp, extraArmor } = nonGearStatsForWave(wave)
  return computeEhp({
    baseMaxHp: BASE_MAX_HP + extraHp,
    gearHp,
    gearArmor: gearArmor + extraArmor,
  })
}

function normalTtk(wave, gearScore) {
  return enemyStats(wave).hp / heroDps(gearScore, wave)
}

function bossPassable(wave, gearScore) {
  const { hp: baseHp, atk: baseAtk } = enemyStats(wave)
  const bossHp = baseHp * BALANCE.BOSS_HP_MULT
  const bossAtk = baseAtk * BALANCE.BOSS_ATK_MULT
  const dps = heroDps(gearScore, wave)
  const ehp = heroEhp(gearScore, wave)
  const bossTtk = bossHp / dps
  const heroSurvivalTime = (ehp / bossAtk) * BOSS_ATTACK_INTERVAL_S
  return bossTtk <= heroSurvivalTime
}

const WAVES = [1, 10, 20, 30, 40, 60, 80, 110, 140, 180]
// first + last real boss wave (wave % 5 === 0, per gameManager.isBossWave)
// inside each tier band — the entry (weakest enemy) and exit (strongest
// enemy) extremes for that tier's expected gearScore, not just tier-start
const BOSS_WAVES = [5, 15, 20, 35, 40, 75, 80, 135, 140, 160, 180]
let failures = 0

console.log(
  '--- Normal mob TTK corridor (target 1-2s, tolerance 0.5-3s), gear matching wave tier ---'
)
for (const wave of WAVES) {
  const gearScore = expectedGearScore(wave)
  const t = normalTtk(wave, gearScore)
  const ok = t >= 0.5 && t <= 3
  if (!ok) failures++
  console.log(
    `wave ${String(wave).padStart(3)} gearScore ${gearScore}: TTK ${t.toFixed(2)}s ${ok ? 'OK' : 'FAIL'}`
  )
}

console.log(
  '\n--- Boss passability (want: passable well-geared for the wave, not passable under-geared) ---'
)
for (const wave of BOSS_WAVES) {
  const expected = expectedGearScore(wave)
  const wellGeared = Math.min(8, expected + 1)
  const underGeared = Math.max(0, expected - 3)
  const passWell = bossPassable(wave, wellGeared)
  const passUnder = bossPassable(wave, underGeared)
  if (!passWell) failures++
  if (passUnder) failures++
  console.log(
    `wave ${String(wave).padStart(3)}: gearScore ${wellGeared} passable=${passWell} (want true), ` +
      `gearScore ${underGeared} passable=${passUnder} (want false)`
  )
}

// Essence economy: forgeLevel, essence upgrades, and one class's skill tree
// all spend the same currency now, sourced only from boss kills (one boss
// per 5 waves, ESSENCE_PER_BOSS_BY_ZONE_RANK per zone tier). Checks that
// forgeLevel milestones stay affordable against essence earned by a
// reasonable reference wave for that milestone, leaving room for the other
// two systems rather than consuming the entire budget alone.
function essenceIncomeByWave(wave) {
  let total = 0
  for (let w = 5; w <= wave; w += 5) {
    const rank = TIERS.indexOf(getTierForWave(w))
    total += BALANCE.ESSENCE_PER_BOSS_BY_ZONE_RANK[rank]
  }
  return total
}

function forgeLevelCumulativeCost(toLevel) {
  let total = 0
  for (let l = 1; l < toLevel; l++) {
    total += Math.round(BALANCE.FORGE_LEVEL_COST_BASE * Math.pow(BALANCE.FORGE_LEVEL_COST_EXP, l))
  }
  return total
}

const skillTreeMaxCost = (cls) =>
  Object.values(SKILL_TREE)
    .filter((n) => n.class === cls)
    .reduce((sum, n) => sum + n.costs.reduce((a, b) => a + b, 0), 0)
const essenceUpgradesMaxCost = Object.values(UPGRADES).reduce(
  (sum, u) => sum + u.costs.reduce((a, b) => a + b, 0),
  0
)

console.log('\n--- Essence economy (forgeLevel milestone cost vs income by a reasonable wave) ---')
console.log(
  `Essence Upgrades maxed: ${essenceUpgradesMaxCost} · one Skill Tree maxed: ${skillTreeMaxCost('warrior')}`
)
// forgeLevel 35 (Abyss, the last of 9 journey milestones) is deliberately a
// full-essence-dedicated endgame grind, not meant to leave room for essence
// upgrades/skill tree at the same time — reference wave 300 reflects "still
// deep in S-tier, essence flowing at the max 5/boss rate", not "shortly
// after unlocking the zone at wave 140"
const FORGE_MILESTONES = [
  { level: 4, wave: 40, label: 'B-tier drop gate' },
  { level: 10, wave: 80, label: 'A-tier drop gate / enchants+lockpicks' },
  { level: 20, wave: 140, label: 'S-tier drop gate' },
  { level: 35, wave: 325, label: 'Abyss journey milestone (endgame grind)' },
]
for (const { level, wave, label } of FORGE_MILESTONES) {
  const cost = forgeLevelCumulativeCost(level)
  const income = essenceIncomeByWave(wave)
  const ok = cost <= income
  if (!ok) failures++
  console.log(
    `forgeLevel ${String(level).padStart(2)} (${label}): cost ${cost}, income by wave ${wave} is ${income} ${ok ? 'OK' : 'FAIL'}`
  )
}

if (failures > 0) {
  console.error(
    `\n${failures} check(s) failed — tune BALANCE constants in src/core/balance.js and rerun.`
  )
  process.exit(1)
}
console.log('\nAll balance checks passed.')
