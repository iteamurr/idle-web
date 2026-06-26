import { equipmentManager } from '../items/equipmentManager.js'
import { tokenTreeManager } from './tokenTreeManager.js'
import { skillTreeManager } from './skillTreeManager.js'
import { heroLevelManager } from './heroLevelManager.js'
import { CLASS_ARMOR_TYPE } from '../items/itemData.js'
import { EventEmitter } from './eventEmitter.js'
import { speedManager } from './speedManager.js'

const BASE_DAMAGE = 5
const SKELETON_ATTACK_INTERVAL = 2000

export const CLASS_DEFS = {
  warrior: {
    name: 'Warrior',
    icon: '🛡',
    abilityIcon: '🛡',
    hpBonus: 15,
    defenseBonus: 2,
    damageMultiplier: 1.0,
    attackSpeedBonus: 0,
    tenacityChance: 0.15,
    abilityName: 'Iron Shield',
    abilityCooldown: 45000,
    abilityDuration: 5000,
    critChance: 0,
    critMultiplier: 1,
    passive: 'Tenacity — 15% chance to resist any incoming hit',
    active: 'Iron Shield — immune to all damage for 5s (45s cooldown)',
  },
  rogue: {
    name: 'Rogue',
    icon: '🗡',
    abilityIcon: '🗡',
    hpBonus: 0,
    defenseBonus: 0,
    damageMultiplier: 1.1,
    attackSpeedBonus: 150,
    tenacityChance: 0,
    abilityName: 'Shadowstrike',
    abilityCooldown: 30000,
    abilityDuration: 0,
    abilityCharges: 3,
    critChance: 0.2,
    critMultiplier: 2.5,
    abilityMultiplier: 3.0,
    passive: 'Critical Strike — 20% chance to deal 2.5× damage',
    active: 'Shadowstrike — next 3 attacks deal 3× crit damage (30s cooldown)',
  },
  deathknight: {
    name: 'Death Knight',
    icon: '💀',
    abilityIcon: '💀',
    hpBonus: -10,
    defenseBonus: 0,
    damageMultiplier: 1.25,
    attackSpeedBonus: 0,
    tenacityChance: 0,
    abilityName: 'Army of the Dead',
    abilityCooldown: 60000,
    abilityDuration: 0,
    raisedDeadChance: 0.35,
    maxSkeletons: 3,
    skeletonDamageRatio: 0.3,
    passive:
      'Raise Dead — 35% chance on kill to summon a skeleton (max 3), each attacks for 30% of your damage every 2s',
    active: 'Army of the Dead — immediately raise 3 skeletons (60s cooldown)',
  },
}

class ClassManager extends EventEmitter {
  constructor() {
    super()
    this.selectedClass = null

    // warrior
    this._shieldActive = false
    this._shieldTimer = null
    this._warCryActive = false
    this._warCryTimer = null

    // rogue
    this._shadowstrikeCharges = 0
    this._quickDrawUsed = false

    // death knight
    this._skeletonCount = 0
    this._skeletonIntervals = []

    // shared ability cooldown
    this._abilityCooldownEnd = 0

    // injected to avoid circular import
    this._enemy = null
  }

  setEnemy(enemy) {
    this._enemy = enemy
  }

  init(gameManager) {
    gameManager.on('enemyKilled', () => {
      if (this.selectedClass === 'deathknight') {
        this.raiseDeadCheck()
        const { chance, ms } = skillTreeManager.getSoulHarvestConfig()
        if (ms > 0 && Math.random() < chance) this.reduceCooldown(ms)
      }
      if (this.selectedClass === 'rogue' && !this._quickDrawUsed && this._shadowstrikeCharges > 0) {
        const reduction = skillTreeManager.getQuickDrawReduction()
        if (reduction > 0) {
          this.reduceCooldown(reduction)
          this._quickDrawUsed = true
        }
      }
    })
  }

  // --- class selection ---

  selectClass(id) {
    if (id !== null && !CLASS_DEFS[id]) return
    if (id !== null && !equipmentManager.isSetComplete(CLASS_ARMOR_TYPE[id])) return
    this._reset()
    this.selectedClass = id
    if (id) skillTreeManager.autoInitBase(id)
    this.emit('classChanged')
  }

  forceDeselect() {
    if (this.selectedClass === null) return
    this._reset()
    this.selectedClass = null
    this.emit('classChanged')
  }

  _reset() {
    this.clearSkeletons()
    this._shieldActive = false
    if (this._shieldTimer) {
      clearTimeout(this._shieldTimer)
      this._shieldTimer = null
    }
    this._warCryActive = false
    if (this._warCryTimer) {
      clearTimeout(this._warCryTimer)
      this._warCryTimer = null
    }
    this._shadowstrikeCharges = 0
    this._quickDrawUsed = false
    this._abilityCooldownEnd = 0
  }

  get _def() {
    return this.selectedClass ? CLASS_DEFS[this.selectedClass] : null
  }

  // --- stat getters ---

  getHpBonus() {
    return this._def?.hpBonus ?? 0
  }
  getDefenseBonus() {
    const base = this._def?.defenseBonus ?? 0
    const boneArmor = skillTreeManager.getBoneArmorBonusPerSkeleton() * this._skeletonCount
    return base + boneArmor
  }
  getDamageMultiplier() {
    return this._def?.damageMultiplier ?? 1.0
  }
  getAttackSpeedBonus() {
    const base = this._def?.attackSpeedBonus ?? 0
    const warCry = this._warCryActive ? skillTreeManager.getWarCrySpeedBonus() : 0
    return base + warCry
  }

  // --- combat hooks ---

  get isShieldActive() {
    return this._shieldActive
  }

  checkShieldBlock() {
    if (this._shieldActive) return true
    const ironWill = skillTreeManager.getIronWillChance()
    return ironWill > 0 && Math.random() < ironWill
  }

  checkTenacity() {
    const chance = this._def?.tenacityChance ?? 0
    return chance > 0 && Math.random() < chance
  }

  rollCrit() {
    if (this.selectedClass !== 'rogue') return 1.0
    const def = this._def
    if (this._shadowstrikeCharges > 0) {
      this._shadowstrikeCharges--
      this.emit('classChanged')
      return skillTreeManager.getStrikeMultiplier('rogue')
    }
    if (Math.random() < def.critChance) return def.critMultiplier
    return 1.0
  }

  getSelectedClass() {
    return this.selectedClass
  }

  getSelectedClassDef() {
    return this.selectedClass ? CLASS_DEFS[this.selectedClass] : null
  }

  // --- ability ---

  getAbilityCooldownRemaining() {
    return Math.max(0, this._abilityCooldownEnd - Date.now())
  }

  getEffectiveCooldown() {
    const def = this._def
    if (!def) return 0
    return Math.max(
      5000,
      def.abilityCooldown - skillTreeManager.getCooldownReduction(this.selectedClass)
    )
  }

  getRealCooldown() {
    return this.getEffectiveCooldown() / speedManager.multiplier
  }

  rescaleCooldown(oldMult, newMult) {
    const rem = this._abilityCooldownEnd - Date.now()
    if (rem <= 0) return
    this._abilityCooldownEnd = Date.now() + (rem * oldMult) / newMult
  }

  activateAbility() {
    if (!this.selectedClass) return false
    if (this.getAbilityCooldownRemaining() > 0) return false
    this._abilityCooldownEnd = Date.now() + this.getEffectiveCooldown() / speedManager.multiplier
    if (this.selectedClass === 'warrior') this._activateShield()
    else if (this.selectedClass === 'rogue') this._activateShadowstrike()
    else if (this.selectedClass === 'deathknight') this.raiseArmy()
    this.emit('classChanged')
    this.emit('abilityActivated', this.selectedClass)
    return true
  }

  _activateShield() {
    this._shieldActive = true
    if (this._shieldTimer) clearTimeout(this._shieldTimer)
    const dur = this._def.abilityDuration + skillTreeManager.getDurationBonus('warrior')
    this._shieldTimer = setTimeout(() => {
      this._shieldActive = false
      this._shieldTimer = null
      // War Cry: boost attack speed after shield ends
      const warCryDur = skillTreeManager.getWarCryDuration()
      if (warCryDur > 0) {
        this._warCryActive = true
        if (this._warCryTimer) clearTimeout(this._warCryTimer)
        this._warCryTimer = setTimeout(() => {
          this._warCryActive = false
          this._warCryTimer = null
          this.emit('classChanged')
        }, warCryDur)
      }
      this.emit('classChanged')
    }, dur)
  }

  _activateShadowstrike() {
    this._shadowstrikeCharges = this._def.abilityCharges + skillTreeManager.getBonusCharges('rogue')
    this._quickDrawUsed = false
  }

  getShieldReflectRatio() {
    return this._shieldActive ? skillTreeManager.getReflectRatio('warrior') : 0
  }

  // --- skeleton mechanics ---

  _getMaxSkeletons() {
    return (
      CLASS_DEFS.deathknight.maxSkeletons + skillTreeManager.getBonusRaisedDeadCap('deathknight')
    )
  }

  raiseDeadCheck() {
    const def = CLASS_DEFS.deathknight
    if (this._skeletonCount >= this._getMaxSkeletons()) return
    if (Math.random() < def.raisedDeadChance) this._raiseSkeleton()
  }

  raiseArmy() {
    this.clearSkeletons()
    const max = this._getMaxSkeletons()
    for (let i = 0; i < max; i++) this._raiseSkeleton()
  }

  _raiseSkeleton() {
    const slotIndex = this._skeletonIntervals.length
    const handle = setInterval(() => {
      if (!this._enemy || this._enemy.hp <= 0) return
      const baseDmg =
        BASE_DAMAGE +
        equipmentManager.attackBonus +
        tokenTreeManager.getAttackBonus() +
        heroLevelManager.getAttackBonus()
      const ratio =
        CLASS_DEFS.deathknight.skeletonDamageRatio *
        (1 + skillTreeManager.getSkeletonDamageBonus('deathknight'))
      const dmg = Math.max(1, Math.round(baseDmg * ratio))
      this._enemy.takeDamage(dmg)
      this.emit('skeletonAttack', slotIndex)
    }, SKELETON_ATTACK_INTERVAL)
    this._skeletonIntervals.push(handle)
    this._skeletonCount++
    this.emit('classChanged')
  }

  clearSkeletons() {
    for (const h of this._skeletonIntervals) clearInterval(h)
    this._skeletonIntervals = []
    const had = this._skeletonCount
    this._skeletonCount = 0
    if (had > 0) this.emit('classChanged')
  }

  // --- persistence ---

  getSerializableState() {
    return { selectedClass: this.selectedClass }
  }

  loadState(data) {
    if (!data) return
    const saved = data.selectedClass
    if (saved === null || (typeof saved === 'string' && CLASS_DEFS[saved])) {
      const valid = saved === null || equipmentManager.isSetComplete(CLASS_ARMOR_TYPE[saved])
      this.selectedClass = valid ? saved : null
      if (this.selectedClass) skillTreeManager.autoInitBase(this.selectedClass)
    }
  }
}

export const classManager = new ClassManager()
