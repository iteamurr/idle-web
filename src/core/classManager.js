import { equipmentManager } from '../items/equipmentManager.js'
import { tokenTreeManager } from './tokenTreeManager.js'
import { heroLevelManager } from './heroLevelManager.js'
import { CLASS_ARMOR_TYPE } from '../items/itemData.js'

const BASE_DAMAGE = 5
const SKELETON_ATTACK_INTERVAL = 2000

export const CLASS_DEFS = {
  warrior: {
    name: 'Warrior',
    icon: '🛡',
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
    hpBonus: 0,
    defenseBonus: 0,
    damageMultiplier: 1.1,
    attackSpeedBonus: 150,
    tenacityChance: 0,
    abilityName: 'Shadowstrike',
    abilityCooldown: 30000,
    abilityDuration: 0,
    abilityCharges: 3,
    critChance: 0.20,
    critMultiplier: 2.5,
    abilityMultiplier: 3.0,
    passive: 'Critical Strike — 20% chance to deal 2.5× damage',
    active: 'Shadowstrike — next 3 attacks deal 3× crit damage (30s cooldown)',
  },
  deathknight: {
    name: 'Death Knight',
    icon: '💀',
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
    skeletonDamageRatio: 0.30,
    passive: 'Raise Dead — 35% chance on kill to summon a skeleton (max 3), each attacks for 30% of your damage every 2s',
    active: 'Army of the Dead — immediately raise 3 skeletons (60s cooldown)',
  },
}

class ClassManager {
  constructor() {
    this.selectedClass = null
    this.onClassChanged = []
    this.onAbilityActivated = []  // fires with class id when ability is used
    this.onSkeletonAttack = []    // fires with slot index when a skeleton attacks

    // warrior
    this._shieldActive = false
    this._shieldTimer = null

    // rogue
    this._shadowstrikeCharges = 0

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
    gameManager.onEnemyKilled.push(() => {
      if (this.selectedClass === 'deathknight') this.raiseDeadCheck()
    })
  }

  // --- class selection ---

  selectClass(id) {
    if (id !== null && !CLASS_DEFS[id]) return
    if (id !== null && !equipmentManager.isSetComplete(CLASS_ARMOR_TYPE[id])) return
    this._reset()
    this.selectedClass = id
    this._emit(this.onClassChanged)
  }

  forceDeselect() {
    if (this.selectedClass === null) return
    this._reset()
    this.selectedClass = null
    this._emit(this.onClassChanged)
  }

  _reset() {
    this.clearSkeletons()
    this._shieldActive = false
    if (this._shieldTimer) { clearTimeout(this._shieldTimer); this._shieldTimer = null }
    this._shadowstrikeCharges = 0
    this._abilityCooldownEnd = 0
  }

  get _def() {
    return this.selectedClass ? CLASS_DEFS[this.selectedClass] : null
  }

  // --- stat getters ---

  getHpBonus()            { return this._def?.hpBonus          ?? 0   }
  getDefenseBonus()       { return this._def?.defenseBonus      ?? 0   }
  getDamageMultiplier()   { return this._def?.damageMultiplier  ?? 1.0 }
  getAttackSpeedBonus()   { return this._def?.attackSpeedBonus  ?? 0   }

  // --- combat hooks ---

  get isShieldActive() { return this._shieldActive }

  checkShieldBlock() {
    return this._shieldActive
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
      this._emit(this.onClassChanged)
      return def.abilityMultiplier
    }
    if (Math.random() < def.critChance) return def.critMultiplier
    return 1.0
  }

  // --- ability ---

  getAbilityCooldownRemaining() {
    return Math.max(0, this._abilityCooldownEnd - Date.now())
  }

  activateAbility() {
    if (!this.selectedClass) return false
    if (this.getAbilityCooldownRemaining() > 0) return false
    const def = this._def
    this._abilityCooldownEnd = Date.now() + def.abilityCooldown
    if (this.selectedClass === 'warrior')          this._activateShield()
    else if (this.selectedClass === 'rogue')        this._activateShadowstrike()
    else if (this.selectedClass === 'deathknight') this.raiseArmy()
    this._emit(this.onClassChanged)
    this._emit(this.onAbilityActivated, this.selectedClass)
    return true
  }

  _activateShield() {
    this._shieldActive = true
    if (this._shieldTimer) clearTimeout(this._shieldTimer)
    this._shieldTimer = setTimeout(() => {
      this._shieldActive = false
      this._shieldTimer = null
      this._emit(this.onClassChanged)
    }, this._def.abilityDuration)
  }

  _activateShadowstrike() {
    this._shadowstrikeCharges = this._def.abilityCharges
  }

  // --- skeleton mechanics ---

  raiseDeadCheck() {
    const def = CLASS_DEFS.deathknight
    if (this._skeletonCount >= def.maxSkeletons) return
    if (Math.random() < def.raisedDeadChance) this._raiseSkeleton()
  }

  raiseArmy() {
    this.clearSkeletons()
    const max = CLASS_DEFS.deathknight.maxSkeletons
    for (let i = 0; i < max; i++) this._raiseSkeleton()
  }

  _raiseSkeleton() {
    const slotIndex = this._skeletonIntervals.length
    const handle = setInterval(() => {
      if (!this._enemy || this._enemy.hp <= 0) return
      const baseDmg = BASE_DAMAGE
        + equipmentManager.attackBonus
        + tokenTreeManager.getAttackBonus()
        + heroLevelManager.getAttackBonus()
      const dmg = Math.max(1, Math.round(baseDmg * CLASS_DEFS.deathknight.skeletonDamageRatio))
      this._enemy.takeDamage(dmg)
      this._emit(this.onSkeletonAttack, slotIndex)
    }, SKELETON_ATTACK_INTERVAL)
    this._skeletonIntervals.push(handle)
    this._skeletonCount++
    this._emit(this.onClassChanged)
  }

  clearSkeletons() {
    for (const h of this._skeletonIntervals) clearInterval(h)
    this._skeletonIntervals = []
    const had = this._skeletonCount
    this._skeletonCount = 0
    if (had > 0) this._emit(this.onClassChanged)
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
    }
  }

  _emit(listeners, ...args) {
    for (const fn of listeners) fn(...args)
  }
}

export const classManager = new ClassManager()
