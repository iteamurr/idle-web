export const ENCHANTMENTS = {
  razor:      { id: 'razor',      label: 'Razor',      icon: '🗡', desc: '+15% stat',       color: '#ff8844' },
  reinforced: { id: 'reinforced', label: 'Reinforced', icon: '🏰', desc: '+20% stat',       color: '#4488ff' },
  vital:      { id: 'vital',      label: 'Vital',      icon: '💗', desc: '+5 HP regen/s',   color: '#ff4488' },
}

export const ENCHANT_COST = 10

// always reads baseValue so re-enchanting doesn't compound
export function applyEnchantment(item, enchId) {
  const ench = ENCHANTMENTS[enchId]
  if (!ench) return item
  const base = item.baseValue ?? item.value
  const enchanted = { ...item, baseValue: base, enchantment: { id: enchId, label: ench.label, icon: ench.icon, color: ench.color } }
  if (enchId === 'razor')      enchanted.value = Math.round(base * 1.15)
  if (enchId === 'reinforced') enchanted.value = Math.round(base * 1.20)
  // vital does not modify value — effect read from equipmentManager
  return enchanted
}
