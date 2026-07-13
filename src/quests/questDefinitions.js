// condition.type: 'wave' | 'kills' | 'forges' | 'ascensions'
// reward.type: 'tokens' | 'statPoint' | 'essence'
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
      {
        name: 'Reach Wave 10',
        condition: { type: 'wave', target: 10 },
        reward: { type: 'tokens', value: 1 },
      },
      {
        name: 'Reach Wave 25',
        condition: { type: 'wave', target: 25 },
        reward: { type: 'tokens', value: 1 },
      },
      {
        name: 'Reach Wave 50',
        condition: { type: 'wave', target: 50 },
        reward: { type: 'statPoint', value: 1 },
      },
      {
        name: 'Reach Wave 100',
        condition: { type: 'wave', target: 100 },
        reward: { type: 'essence', value: 1 },
      },
    ],
    infiniteScaling: {
      seed: 100,
      multiplier: 1.5,
      round: 25,
      nameTemplate: (t) => `Reach Wave ${t}`,
      rewardCycle: [
        { type: 'tokens', value: 3 },
        { type: 'tokens', value: 4 },
        { type: 'tokens', value: 4 },
        { type: 'tokens', value: 5 },
      ],
    },
  },
  {
    id: 'chain-forges',
    icon: '🔨',
    steps: [
      {
        name: 'Forge 5 Items',
        condition: { type: 'forges', target: 5 },
        reward: { type: 'tokens', value: 1 },
      },
      {
        name: 'Forge 15 Items',
        condition: { type: 'forges', target: 15 },
        reward: { type: 'tokens', value: 1 },
      },
      {
        name: 'Forge 30 Items',
        condition: { type: 'forges', target: 30 },
        reward: { type: 'statPoint', value: 1 },
      },
    ],
    infiniteScaling: {
      seed: 30,
      multiplier: 1.6,
      round: 5,
      nameTemplate: (t) => `Forge ${t} Items`,
      rewardCycle: [
        { type: 'tokens', value: 2 },
        { type: 'tokens', value: 3 },
        { type: 'tokens', value: 3 },
        { type: 'tokens', value: 4 },
      ],
    },
  },
  {
    id: 'chain-kills',
    icon: '⚔',
    steps: [
      {
        name: 'Kill 30 Enemies',
        condition: { type: 'kills', target: 30 },
        reward: { type: 'tokens', value: 1 },
      },
      {
        name: 'Kill 75 Enemies',
        condition: { type: 'kills', target: 75 },
        reward: { type: 'tokens', value: 1 },
      },
      {
        name: 'Kill 150 Enemies',
        condition: { type: 'kills', target: 150 },
        reward: { type: 'statPoint', value: 1 },
      },
    ],
    infiniteScaling: {
      seed: 150,
      multiplier: 1.6,
      round: 10,
      nameTemplate: (t) => `Kill ${t} Enemies`,
      rewardCycle: [
        { type: 'tokens', value: 2 },
        { type: 'tokens', value: 3 },
        { type: 'tokens', value: 3 },
        { type: 'tokens', value: 4 },
      ],
    },
  },
  {
    id: 'chain-ascend',
    icon: '🔮',
    steps: [
      {
        name: 'Upgrade the Forge 10 Times',
        condition: { type: 'ascensions', target: 10 },
        reward: { type: 'tokens', value: 2 },
      },
      {
        name: 'Upgrade the Forge 20 Times',
        condition: { type: 'ascensions', target: 20 },
        reward: { type: 'tokens', value: 3 },
      },
      {
        name: 'Upgrade the Forge 35 Times',
        condition: { type: 'ascensions', target: 35 },
        reward: { type: 'essence', value: 1 },
      },
    ],
    infiniteScaling: {
      seed: 35,
      multiplier: 1.4,
      round: 5,
      nameTemplate: (t) => `Upgrade the Forge ${t} Times`,
      rewardCycle: [
        { type: 'tokens', value: 4 },
        { type: 'tokens', value: 5 },
        { type: 'tokens', value: 6 },
      ],
    },
  },
]
