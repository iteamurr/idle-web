export const itemIcons = {
  leftHand:  '⚔',
  rightHand: '🛡',
  helmet:    '⛑',
  bodyArmor: '🥋',
  boots:     '👢',
  coat:      '🧥',
  bag:       '👜',
  ring:      '💍',
}

export function getIcon(type) {
  return itemIcons[type] ?? '❓'
}
