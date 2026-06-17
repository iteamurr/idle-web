---
name: balance-check
description: Run idle-web balance formulas via python3 to sanity-check wave stats, tier thresholds, prestige curves, and upgrade effects before making code changes.
---

# Balance Check — Idle Web

When making a balance decision (changing wave formulas, tier thresholds, prestige curve, upgrade costs/effects), run the relevant math first. Use python3 — it's available at `/Users/iteamurr/.pyenv/versions/3.12.2/bin/python3`.

## Core formulas

```python
# Wave enemy stats
enemy_hp     = round(10  * 1.15 ** (wave - 1))
enemy_attack = round(4   * 1.12 ** (wave - 1))
scrap_reward = 1 + (wave - 1) // 5

# Tier thresholds (wave-based)
# D: wave < 10
# C: wave < 20
# B: wave < 40
# A: wave < 70
# S: wave >= 70

# Prestige threshold
threshold = round(25 * 1.45 ** essence)

# Scrap multiplier
scrap_mult = 1 + essence * 0.1

# Hero base
base_hp  = 60          # + upgradeManager heroHp effect (+15 per level, max 4)
base_atk = 5           # + equipmentManager.attackBonus
atk_interval_ms = 1500 # - upgradeManager attackSpeed effect (-100ms per level, max 3, floor 500ms)

# Damage formula
def hero_damage(atk_bonus=0):
    return base_atk + atk_bonus

def enemy_damage_taken(raw, defense_bonus=0):
    return max(1, raw - defense_bonus)

# Time-to-kill (seconds)
def ttk(enemy_hp, hero_atk, atk_interval_ms=1500):
    hits = -(-enemy_hp // hero_atk)  # ceiling division
    return hits * atk_interval_ms / 1000

# Damage taken during fight
def damage_taken(fight_duration_s, enemy_attack, defense_bonus=0, regen=0):
    hits = int(fight_duration_s / 2.0)  # enemy attacks every 2s
    raw_per_hit = max(1, enemy_attack - defense_bonus)
    return raw_per_hit * hits - regen * fight_duration_s
```

## Example usage

To print a balance table for waves 1–30:

```bash
python3 -c "
for w in range(1, 31):
    hp = round(10 * 1.15 ** (w-1))
    atk = round(4 * 1.12 ** (w-1))
    reward = 1 + (w-1) // 5
    print(f'Wave {w:3d}: HP={hp:5d}  ATK={atk:3d}  Scraps={reward}')
"
```

To check prestige thresholds:

```bash
python3 -c "
for e in range(0, 11):
    t = round(25 * 1.45**e)
    m = 1 + e * 0.1
    print(f'Essence {e:2d}: threshold={t:5d}  scrap_mult={m:.1f}x')
"
```

To check if a fight is survivable at a given wave/gear:

```bash
python3 -c "
wave=10; atk_bonus=9; def_bonus=0; regen=0
hero_hp=60; hero_atk=5+atk_bonus
e_hp=round(10*1.15**(wave-1)); e_atk=round(4*1.12**(wave-1))
hits_to_kill = -(-e_hp // hero_atk)
fight_s = hits_to_kill * 1.5
e_hits = int(fight_s / 2)
dmg_taken = max(1, e_atk - def_bonus) * e_hits - regen * fight_s
print(f'Wave {wave}: enemy HP={e_hp} ATK={e_atk}')
print(f'Hero kills in {hits_to_kill} hits ({fight_s:.1f}s)')
print(f'Hero takes {dmg_taken:.0f} dmg (starts at {hero_hp} HP)')
print(f'Survives: {dmg_taken < hero_hp}')
"
```

## When to use

- Before changing wave scaling constants — print a table to see the impact
- Before changing tier thresholds — check where each tier's stat range sits vs wave curve
- Before adding an upgrade — compute the effect across all levels vs essence cost
- When player reports "wave X is impossible/trivial" — run the survivability check
