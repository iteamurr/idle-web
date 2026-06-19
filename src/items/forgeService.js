import { gameManager } from '../core/gameManager.js'
import { equipmentManager } from './equipmentManager.js'
import { generateRandom, getTierForWave } from './itemData.js'
import { autoForgeSettings } from '../ui/autoForgeSettings.js'

export function shouldDiscard(item) {
  const equipped = equipmentManager.getSlot(item.type)
  if (autoForgeSettings.discardTiers.has(item.tier))                               return true
  if (autoForgeSettings.discardWorse  && equipped && item.value < equipped.value)  return true
  if (autoForgeSettings.discardEqual  && equipped && item.value === equipped.value) return true
  return false
}

export function forgeRandom() {
  return generateRandom(getTierForWave(gameManager.maxWave))
}
