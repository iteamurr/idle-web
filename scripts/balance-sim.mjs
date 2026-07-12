#!/usr/bin/env node
// Tests gear paired to the wave it's found at (per design spec: "TTK stays in
// corridor assuming the player carries gear roughly matching the tier
// available at their current forgeLevel") rather than every gearScore against
// every wave — the latter includes unreachable pairings (S-tier gear at wave
// 1, D-tier gear at wave 180) that no constant tuning can pass simultaneously
// against an exponential enemy curve.
import { BALANCE } from '../src/core/balance.js'
import { computeDps, computeEhp } from '../src/combat/formulas.js'
import { STAT_RANGES, getTierForWave } from '../src/items/itemData.js'

const BASE_DAMAGE = 5
const BASE_INTERVAL_MS = 1500
const BASE_MAX_HP = 60
const BOSS_ATTACK_INTERVAL_S = 2

const TIERS = ['D', 'C', 'B', 'A', 'S']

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

function enemyStats(wave) {
  return {
    hp: Math.round(BALANCE.ENEMY_HP_BASE * Math.pow(BALANCE.ENEMY_HP_EXP, wave - 1)),
    atk: Math.round(BALANCE.ENEMY_ATK_BASE * Math.pow(BALANCE.ENEMY_ATK_EXP, wave - 1)),
  }
}

function heroDps(gearScore) {
  const { gearDamage } = gearStatsForScore(gearScore)
  return computeDps({ baseDamage: BASE_DAMAGE, gearDamage, attackIntervalMs: BASE_INTERVAL_MS })
}

function heroEhp(gearScore) {
  const { gearHp, gearArmor } = gearStatsForScore(gearScore)
  return computeEhp({ baseMaxHp: BASE_MAX_HP, gearHp, gearArmor })
}

function normalTtk(wave, gearScore) {
  return enemyStats(wave).hp / heroDps(gearScore)
}

function bossPassable(wave, gearScore) {
  const { hp: baseHp, atk: baseAtk } = enemyStats(wave)
  const bossHp = baseHp * BALANCE.BOSS_HP_MULT
  const bossAtk = baseAtk * BALANCE.BOSS_ATK_MULT
  const dps = heroDps(gearScore)
  const ehp = heroEhp(gearScore)
  const bossTtk = bossHp / dps
  const heroSurvivalTime = (ehp / bossAtk) * BOSS_ATTACK_INTERVAL_S
  return bossTtk <= heroSurvivalTime
}

const WAVES = [1, 10, 20, 30, 40, 60, 80, 110, 140, 180]
let failures = 0

console.log('--- Normal mob TTK corridor (target 1-2s, tolerance 0.5-3s), gear matching wave tier ---')
for (const wave of WAVES) {
  const gearScore = expectedGearScore(wave)
  const t = normalTtk(wave, gearScore)
  const ok = t >= 0.5 && t <= 3
  if (!ok) failures++
  console.log(`wave ${String(wave).padStart(3)} gearScore ${gearScore}: TTK ${t.toFixed(2)}s ${ok ? 'OK' : 'FAIL'}`)
}

console.log(
  '\n--- Boss passability (want: passable well-geared for the wave, not passable under-geared) ---'
)
for (const wave of WAVES.filter((w) => w % 5 === 0)) {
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

if (failures > 0) {
  console.error(`\n${failures} check(s) failed — tune BALANCE constants in src/core/balance.js and rerun.`)
  process.exit(1)
}
console.log('\nAll balance checks passed.')
