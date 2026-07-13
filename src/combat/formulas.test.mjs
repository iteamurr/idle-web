import { test } from 'node:test'
import assert from 'node:assert/strict'
import { computeDps, armorMitigationMultiplier, computeEhp, computeGearScore } from './formulas.js'

test('computeDps: base damage + gear damage over attack interval', () => {
  const dps = computeDps({ baseDamage: 5, gearDamage: 10, attackIntervalMs: 1500 })
  assert.equal(dps, 15 * (1000 / 1500))
})

test('computeDps: includes abilityAvgDps when provided', () => {
  const dps = computeDps({ baseDamage: 5, gearDamage: 0, attackIntervalMs: 1000, abilityAvgDps: 3 })
  assert.equal(dps, 5 + 3)
})

test('armorMitigationMultiplier: 0 armor is no mitigation', () => {
  assert.equal(armorMitigationMultiplier(0), 1)
})

test('armorMitigationMultiplier: 100 armor gives 1.5x multiplier', () => {
  assert.equal(armorMitigationMultiplier(100), 1.5)
})

test('computeEhp: combines base+gear hp with armor multiplier', () => {
  const ehp = computeEhp({ baseMaxHp: 60, gearHp: 0, gearArmor: 100 })
  assert.equal(ehp, 90)
})

test('computeGearScore: all-D (empty) slots score 0', () => {
  const score = computeGearScore({})
  assert.equal(score, 0)
})

test('computeGearScore: all-S slots score 8', () => {
  const allS = {}
  for (const slot of [
    'leftHand',
    'rightHand',
    'helmet',
    'bodyArmor',
    'boots',
    'coat',
    'bag',
    'ring',
  ]) {
    allS[slot] = { tier: 'S' }
  }
  assert.equal(computeGearScore(allS), 8)
})

test('computeGearScore: all-B slots score 4', () => {
  const allB = {}
  for (const slot of [
    'leftHand',
    'rightHand',
    'helmet',
    'bodyArmor',
    'boots',
    'coat',
    'bag',
    'ring',
  ]) {
    allB[slot] = { tier: 'B' }
  }
  assert.equal(computeGearScore(allB), 4)
})
