export const autoForgeSettings = {
  discardWorse: true,
  discardEqual: false,
  discardTiers: new Set(),
}

export function initAutoForgeSettings() {
  const worse = document.getElementById('afsDiscardWorse')
  const equal = document.getElementById('afsDiscardEqual')

  if (worse) {
    worse.addEventListener('change', () => {
      autoForgeSettings.discardWorse = worse.checked
    })
    worse.checked = autoForgeSettings.discardWorse
  }
  if (equal) {
    equal.addEventListener('change', () => {
      autoForgeSettings.discardEqual = equal.checked
    })
    equal.checked = autoForgeSettings.discardEqual
  }

  for (const tier of ['D', 'C', 'B', 'A', 'S']) {
    const el = document.getElementById(`afsDiscardTier${tier}`)
    if (!el) continue
    el.addEventListener('change', () => {
      if (el.checked) autoForgeSettings.discardTiers.add(tier)
      else autoForgeSettings.discardTiers.delete(tier)
    })
    el.checked = autoForgeSettings.discardTiers.has(tier)
  }
}
