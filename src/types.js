/**
 * Shared JSDoc typedefs. Import via @type {import('./types.js').Item} in consuming files.
 * No runtime code — this file is documentation only.
 */

/**
 * @typedef {'D'|'C'|'B'|'A'|'S'} ItemTierValue
 */

/**
 * @typedef {'leftHand'|'rightHand'|'helmet'|'bodyArmor'|'boots'|'coat'|'bag'|'ring'} ItemTypeValue
 */

/**
 * @typedef {'weapon'|'armor'|'travel'} ItemGroup
 */

/**
 * @typedef {'heavy'|'light'|'death'} ArmorType
 */

/**
 * @typedef {Object} Item
 * @property {ItemTypeValue} type
 * @property {ItemTierValue} tier
 * @property {string} name
 * @property {'weapon'|'armor'|'bag'|'ring'} statKey
 * @property {number} value       - current stat value (may be enchanted above baseValue)
 * @property {number} baseValue   - rolled value before enchantments
 * @property {string} icon        - emoji icon
 * @property {ArmorType|null} armorType  - null for non-armor slots
 * @property {Enchantment[]} [enchantments]
 */

/**
 * @typedef {Object} Enchantment
 * @property {string} id
 * @property {string} label
 * @property {number} value
 * @property {string} color
 */

/**
 * @typedef {'startWave'|'heroHp'|'attackSpeed'|'scrapCap'|'startScraps'} UpgradeId
 */

/**
 * @typedef {Object} EquipmentSlots
 * @property {Item|null} leftHand
 * @property {Item|null} rightHand
 * @property {Item|null} helmet
 * @property {Item|null} bodyArmor
 * @property {Item|null} boots
 * @property {Item|null} coat
 * @property {Item|null} bag
 * @property {Item|null} ring
 */

/**
 * @typedef {'warrior'|'rogue'|'deathknight'} HeroClass
 */

/**
 * @typedef {Object} FarmMode
 * @property {boolean} active
 * @property {number} bossWave
 */

/**
 * @typedef {Object} QuestDefinition
 * @property {string} id
 * @property {string} label
 * @property {string} desc
 * @property {number} goal
 * @property {number} reward
 * @property {string} rewardType
 */
