import { ItemTier } from '../items/itemData.js'

// condition.type: 'wave' | 'kills' | 'forges' | 'essence'
// reward.type: 'scraps' | 'guaranteedTier' | 'lockpicks'
//
// infiniteScaling: config for procedural steps beyond the last defined one
//   seed:         last defined target (geometric chains start here)
//   multiplier:   geometric growth factor per overflow step
//   additive:     linear increment per overflow step (essence chain)
//   round:        round target to nearest N
//   rewardCycle:  reward array cycled via overflowIdx % length
//   nameTemplate: fn(target) -> step name string
export const QUEST_CHAINS = [
  {
    id: 'chain-wave',
    icon: '🌊',
    steps: [
      { name: 'Reach Wave 10',  condition: { type: 'wave', target: 10  }, reward: { type: 'scraps', value: 5  } },
      { name: 'Reach Wave 25',  condition: { type: 'wave', target: 25  }, reward: { type: 'scraps', value: 8  } },
      { name: 'Reach Wave 50',  condition: { type: 'wave', target: 50  }, reward: { type: 'scraps', value: 12 } },
      { name: 'Reach Wave 100', condition: { type: 'wave', target: 100 }, reward: { type: 'scraps', value: 20 } },
    ],
    infiniteScaling: {
      seed:        100,
      multiplier:  1.5,
      round:       25,
      nameTemplate: t => `Reach Wave ${t}`,
      rewardCycle: [
        { type: 'scraps', value: 25 },
        { type: 'scraps', value: 30 },
        { type: 'scraps', value: 35 },
        { type: 'scraps', value: 40 },
      ],
    },
  },
  {
    id: 'chain-forges',
    icon: '🔨',
    steps: [
      { name: 'Forge 5 Items',  condition: { type: 'forges', target: 5  }, reward: { type: 'guaranteedTier', value: ItemTier.C } },
      { name: 'Forge 15 Items', condition: { type: 'forges', target: 15 }, reward: { type: 'guaranteedTier', value: ItemTier.B } },
      { name: 'Forge 30 Items', condition: { type: 'forges', target: 30 }, reward: { type: 'guaranteedTier', value: ItemTier.A } },
    ],
    infiniteScaling: {
      seed:        30,
      multiplier:  1.6,
      round:       5,
      nameTemplate: t => `Forge ${t} Items`,
      rewardCycle: [
        { type: 'guaranteedTier', value: ItemTier.S },
        { type: 'lockpicks',      value: 15         },
        { type: 'guaranteedTier', value: ItemTier.S },
        { type: 'scraps',         value: 20         },
      ],
    },
  },
  {
    id: 'chain-kills',
    icon: '⚔',
    steps: [
      { name: 'Kill 30 Enemies',  condition: { type: 'kills', target: 30  }, reward: { type: 'scraps',    value: 3  } },
      { name: 'Kill 75 Enemies',  condition: { type: 'kills', target: 75  }, reward: { type: 'lockpicks', value: 3  } },
      { name: 'Kill 150 Enemies', condition: { type: 'kills', target: 150 }, reward: { type: 'scraps',    value: 10 } },
    ],
    infiniteScaling: {
      seed:        150,
      multiplier:  1.6,
      round:       10,
      nameTemplate: t => `Kill ${t} Enemies`,
      rewardCycle: [
        { type: 'scraps',    value: 15 },
        { type: 'lockpicks', value: 6  },
        { type: 'scraps',    value: 20 },
        { type: 'lockpicks', value: 8  },
      ],
    },
  },
  {
    id: 'chain-essence',
    icon: '🔮',
    steps: [
      { name: 'Ascend Once',    condition: { type: 'essence', target: 1 }, reward: { type: 'scraps',         value: 10         } },
      { name: 'Ascend 3 Times', condition: { type: 'essence', target: 3 }, reward: { type: 'lockpicks',      value: 5          } },
      { name: 'Ascend 7 Times', condition: { type: 'essence', target: 7 }, reward: { type: 'guaranteedTier', value: ItemTier.S } },
    ],
    infiniteScaling: {
      seed:        7,
      additive:    5,
      round:       1,
      nameTemplate: t => `Ascend ${t} Times`,
      rewardCycle: [
        { type: 'scraps',         value: 20         },
        { type: 'lockpicks',      value: 8          },
        { type: 'guaranteedTier', value: ItemTier.S },
      ],
    },
  },
]
