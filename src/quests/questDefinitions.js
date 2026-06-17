import { ItemTier } from '../items/itemData.js'

// condition.type: 'wave' | 'kills' | 'forges'
// reward.type: 'scraps' | 'guaranteedTier'
export const QUEST_CHAINS = [
  {
    id: 'chain-wave',
    icon: '🌊',
    steps: [
      { name: 'Reach Wave 10',  condition: { type: 'wave',   target: 10  }, reward: { type: 'scraps', value: 5 } },
      { name: 'Reach Wave 25',  condition: { type: 'wave',   target: 25  }, reward: { type: 'scraps', value: 8 } },
      { name: 'Reach Wave 50',  condition: { type: 'wave',   target: 50  }, reward: { type: 'scraps', value: 12 } },
      { name: 'Reach Wave 100', condition: { type: 'wave',   target: 100 }, reward: { type: 'scraps', value: 20 } },
    ],
  },
  {
    id: 'chain-forges',
    icon: '🔨',
    steps: [
      { name: 'Forge 5 Items',  condition: { type: 'forges', target: 5  }, reward: { type: 'guaranteedTier', value: ItemTier.C } },
      { name: 'Forge 15 Items', condition: { type: 'forges', target: 15 }, reward: { type: 'guaranteedTier', value: ItemTier.B } },
      { name: 'Forge 30 Items', condition: { type: 'forges', target: 30 }, reward: { type: 'guaranteedTier', value: ItemTier.A } },
    ],
  },
  {
    id: 'chain-kills',
    icon: '⚔',
    steps: [
      { name: 'Kill 30 Enemies',  condition: { type: 'kills', target: 30  }, reward: { type: 'scraps', value: 3 } },
      { name: 'Kill 75 Enemies',  condition: { type: 'kills', target: 75  }, reward: { type: 'lockpicks', value: 3 } },
      { name: 'Kill 150 Enemies', condition: { type: 'kills', target: 150 }, reward: { type: 'scraps', value: 10 } },
    ],
  },
]
