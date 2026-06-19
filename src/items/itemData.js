export const itemIcons = {
  leftHand: '⚔',
  rightHand: '🛡',
  helmet: '⛑',
  bodyArmor: '🥋',
  boots: '👢',
  coat: '🧥',
  bag: '👜',
  ring: '💍',
}

export function getIcon(type) {
  return itemIcons[type] ?? '❓'
}

export const ItemTier = { D: 'D', C: 'C', B: 'B', A: 'A', S: 'S' }

export const ItemType = {
  leftHand: 'leftHand',
  rightHand: 'rightHand',
  helmet: 'helmet',
  bodyArmor: 'bodyArmor',
  boots: 'boots',
  coat: 'coat',
  bag: 'bag',
  ring: 'ring',
}

export const ARMOR_SLOTS = ['helmet', 'bodyArmor', 'boots', 'coat']

export const CLASS_ARMOR_TYPE = {
  warrior: 'heavy',
  rogue: 'light',
  deathknight: 'death',
}

const ARMOR_TYPES = ['heavy', 'light', 'death']

// weapon, armor, or travel — derived, never stored
export function getItemGroup(type) {
  switch (type) {
    case 'leftHand':
    case 'rightHand':
      return 'weapon'
    case 'helmet':
    case 'bodyArmor':
    case 'boots':
    case 'coat':
      return 'armor'
    case 'bag':
    case 'ring':
      return 'travel'
  }
}

const STAT_RANGES = {
  weapon: { D: [6, 12], C: [11, 20], B: [18, 32], A: [28, 50], S: [45, 80] },
  armor: { D: [3, 8], C: [6, 13], B: [11, 20], A: [18, 30], S: [28, 48] },
  bag: { D: [3, 7], C: [5, 10], B: [8, 15], A: [13, 22], S: [20, 35] },
  ring: { D: [1, 3], C: [2, 5], B: [4, 8], A: [7, 13], S: [12, 20] },
}

const ITEM_NAMES = {
  leftHand: { D: 'Rusty Sword', C: 'Short Sword', B: 'Longsword', A: 'War Blade', S: 'Soul Edge' },
  rightHand: {
    D: 'Cracked Shield',
    C: 'Buckler',
    B: 'Heater Shield',
    A: 'Tower Shield',
    S: 'Aegis',
  },
  helmet: { D: 'Iron Cap', C: 'Chain Coif', B: 'Steel Helm', A: 'War Crown', S: 'Titan Visor' },
  bodyArmor: {
    D: 'Padded Vest',
    C: 'Chain Mail',
    B: 'Plate Chest',
    A: 'Dragonscale',
    S: 'Celestial Mail',
  },
  boots: {
    D: 'Worn Boots',
    C: 'Leather Boots',
    B: 'Iron Greaves',
    A: 'Swift Sabatons',
    S: 'Phantom Steps',
  },
  coat: {
    D: 'Worn Coat',
    C: 'Traveler Coat',
    B: 'War Coat',
    A: 'Shadow Mantle',
    S: 'Storm Shroud',
  },
  bag: { D: 'Belt Pouch', C: 'Satchel', B: 'Pack', A: 'Void Sack', S: 'Infinity Bag' },
  ring: {
    D: 'Copper Ring',
    C: 'Silver Band',
    B: 'Mending Ring',
    A: 'Vitality Band',
    S: 'Lifestone',
  },
}

export function getTierForWave(wave) {
  if (wave < 10) return ItemTier.D
  if (wave < 20) return ItemTier.C
  if (wave < 40) return ItemTier.B
  if (wave < 70) return ItemTier.A
  return ItemTier.S
}

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function getStatKey(type) {
  const group = getItemGroup(type)
  if (group === 'weapon') return 'weapon'
  if (group === 'armor') return 'armor'
  if (type === 'bag') return 'bag'
  return 'ring'
}

export function generate(type, tier) {
  const statKey = getStatKey(type)
  const [min, max] = STAT_RANGES[statKey][tier]
  const value = randInt(min, max)
  const armorType = ARMOR_SLOTS.includes(type)
    ? ARMOR_TYPES[Math.floor(Math.random() * ARMOR_TYPES.length)]
    : null
  return {
    type,
    tier,
    name: ITEM_NAMES[type][tier],
    statKey,
    value,
    baseValue: value,
    icon: getIcon(type),
    armorType,
  }
}

export function generateRandom(tier) {
  const types = Object.values(ItemType)
  const type = types[Math.floor(Math.random() * types.length)]
  return generate(type, tier)
}
