import { equipmentManager } from '../items/equipmentManager.js'
import { tokenTreeManager } from './tokenTreeManager.js'
import { skillTreeManager, SKILL_TREE } from './skillTreeManager.js'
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
    critChance: 0,
    critMultiplier: 1,
    passive: 'Tenacity — 15% chance to resist any incoming hit',
    active: 'Iron Shield — immune to all damage (skill tree)',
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
    raisedDeadChance: 0.35,
    passive: 'Raise Dead — 35% chance on kill to summon a skeleton (skill tree)',
    active: 'Army of the Dead — immediately raise skeletons (skill tree)',
  },
}

class ClassManager extends EventEmitter {
  constructor() {
    super()
    this.selectedClass = null

    // warrior
    this._shieldUntil = 0
    this._warCryUntil = 0
    this._warCryLevel = 0
    this._bashCharges = 0
    this._bashMult = 3
    this._berserkerUntil = 0
    this._berserkerLevel = 0
    this._ironWallCharges = 0
    this._hero = null

    // rogue — per-ability cooldowns + buff state
    this._skillCooldowns = new Map()
    this._shadowstrikeCharges = 0
    this._shadowstrikeMult = 2.5
    this._frenzyUntil = 0
    this._frenzyLevel = 0
    this._markedCharges = 0
    this._markedMult = 5
    this._barrierHp = 0
    this._barrierUntil = 0
    this._killingFrenzyUntil = 0
    this._killingFrenzyLevel = 0
    this._reaperUntil = 0
    this._reaperLevel = 0

    // death knight
    this._skeletonCount = 0
    this._skeletonIntervals = []
    this._dkBarrierHp = 0
    this._dkBarrierUntil = 0
    this._deathGripUntil = 0
    this._deathGripLevel = 0
    this._lichFormUntil = 0
    this._lichFormLevel = 0
    this._plagueUntil = 0
    this._plagueLevel = 0

    this._abilityCooldownEnd = 0

    // injected to avoid circular import
    this._enemy = null
  }

  setEnemy(enemy) {
    this._enemy = enemy
  }

  setHero(hero) {
    this._hero = hero
  }

  init(gameManager) {
    gameManager.on('enemyKilled', () => {
      if (this.selectedClass === 'deathknight') {
        this.raiseDeadCheck()
      }
      if (this.selectedClass === 'rogue' && this._killingFrenzyUntil > Date.now()) {
        const lvl = this._killingFrenzyLevel
        const maxCharges = [2, 3, 4][skillTreeManager.getLevel('rogue_base') - 1] ?? 2
        if (lvl >= 3) this._shadowstrikeCharges = maxCharges
        else this._shadowstrikeCharges = Math.min(this._shadowstrikeCharges + lvl, maxCharges)
        this.emit('classChanged')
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
    clearTimeout(this._shieldExpireTimer)
    this._shieldUntil = 0
    this._warCryUntil = 0
    this._warCryLevel = 0
    this._bashCharges = 0
    this._bashMult = 3
    this._berserkerUntil = 0
    this._berserkerLevel = 0
    this._ironWallCharges = 0
    this._skillCooldowns.clear()
    this._shadowstrikeCharges = 0
    this._shadowstrikeMult = 2.5
    this._frenzyUntil = 0
    this._frenzyLevel = 0
    this._markedCharges = 0
    this._markedMult = 5
    this._barrierHp = 0
    this._barrierUntil = 0
    this._killingFrenzyUntil = 0
    this._killingFrenzyLevel = 0
    this._reaperUntil = 0
    this._reaperLevel = 0
    this._dkBarrierHp = 0
    this._dkBarrierUntil = 0
    this._deathGripUntil = 0
    this._deathGripLevel = 0
    this._lichFormUntil = 0
    this._lichFormLevel = 0
    this._plagueUntil = 0
    this._plagueLevel = 0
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
    return this._def?.defenseBonus ?? 0
  }
  getDamageMultiplier() {
    const base = this._def?.damageMultiplier ?? 1.0
    const berserker =
      this._berserkerUntil > Date.now() && this._berserkerLevel > 0
        ? ([1.5, 1.75, 2.0][this._berserkerLevel - 1] ?? 1.5)
        : 1
    const lichForm =
      this._lichFormUntil > Date.now() && this._lichFormLevel > 0
        ? ([1.5, 1.75, 2.0][this._lichFormLevel - 1] ?? 1.5)
        : 1
    return base * berserker * lichForm
  }
  getAttackSpeedBonus() {
    const base = this._def?.attackSpeedBonus ?? 0
    const warCry =
      this._warCryUntil > Date.now() ? ([800, 800, 1000][this._warCryLevel - 1] ?? 800) : 0
    return base + warCry
  }

  // --- combat hooks ---

  get isShieldActive() {
    return Date.now() < this._shieldUntil
  }

  checkShieldBlock() {
    if (this._shieldActive) return true
    if (this._ironWallCharges > 0) {
      this._ironWallCharges--
      this.emit('classChanged')
      return true
    }
    return false
  }

  checkTenacity() {
    const chance = this._def?.tenacityChance ?? 0
    return chance > 0 && Math.random() < chance
  }

  rollCrit() {
    if (this.selectedClass === 'warrior') {
      if (this._bashCharges > 0) {
        this._bashCharges--
        this.emit('classChanged')
        return this._bashMult
      }
      return 1.0
    }
    if (this.selectedClass !== 'rogue') return 1.0
    const def = this._def
    if (this._markedCharges > 0) {
      this._markedCharges--
      this.emit('classChanged')
      return this._markedMult
    }
    if (this._shadowstrikeCharges > 0) {
      this._shadowstrikeCharges--
      this.emit('classChanged')
      return this._shadowstrikeMult
    }
    const now = Date.now()
    const reaperActive = this._reaperUntil > now && this._reaperLevel > 0
    const critChance = def.critChance + (reaperActive ? [0.3, 0.5, 0.7][this._reaperLevel - 1] : 0)
    const critMult = reaperActive ? [4, 5, 6][this._reaperLevel - 1] : def.critMultiplier
    if (Math.random() < critChance) return critMult
    return 1.0
  }

  getCritChance() {
    return CLASS_DEFS[this.selectedClass]?.critChance ?? 0
  }

  getSelectedClass() {
    return this.selectedClass
  }

  getSelectedClassDef() {
    return this.selectedClass ? CLASS_DEFS[this.selectedClass] : null
  }

  // --- ability ---

  getSkillCooldownRemaining(nodeId) {
    return Math.max(0, (this._skillCooldowns.get(nodeId) ?? 0) - Date.now())
  }

  getAbilityCooldownRemaining() {
    if (this.selectedClass === 'rogue') return this.getSkillCooldownRemaining('rogue_base')
    if (this.selectedClass === 'warrior') return this.getSkillCooldownRemaining('warrior_base')
    if (this.selectedClass === 'deathknight') return this.getSkillCooldownRemaining('dk_base')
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
    if (this.selectedClass === 'rogue') {
      const lvl = skillTreeManager.getLevel('rogue_base')
      if (lvl === 0) return 0
      return SKILL_TREE['rogue_base'].cooldown(lvl) / speedManager.multiplier
    }
    if (this.selectedClass === 'warrior') {
      const lvl = skillTreeManager.getLevel('warrior_base')
      if (lvl === 0) return 0
      return SKILL_TREE['warrior_base'].cooldown(lvl) / speedManager.multiplier
    }
    if (this.selectedClass === 'deathknight') {
      const lvl = skillTreeManager.getLevel('dk_base')
      if (lvl === 0) return 0
      return SKILL_TREE['dk_base'].cooldown(lvl) / speedManager.multiplier
    }
    return this.getEffectiveCooldown() / speedManager.multiplier
  }

  rescaleSkillCooldowns(oldMult, newMult) {
    const now = Date.now()
    const scale = (ts) => {
      const rem = ts - now
      return rem > 0 ? now + (rem * oldMult) / newMult : ts
    }
    for (const [id, end] of this._skillCooldowns) {
      const rem = end - now
      if (rem > 0) this._skillCooldowns.set(id, now + (rem * oldMult) / newMult)
    }
    const rem = this._abilityCooldownEnd - now
    if (rem > 0) this._abilityCooldownEnd = now + (rem * oldMult) / newMult
    this._frenzyUntil = scale(this._frenzyUntil)
    this._barrierUntil = scale(this._barrierUntil)
    this._killingFrenzyUntil = scale(this._killingFrenzyUntil)
    this._reaperUntil = scale(this._reaperUntil)
    this._shieldUntil = scale(this._shieldUntil)
    if (this._shieldUntil > now) {
      clearTimeout(this._shieldExpireTimer)
      this._shieldExpireTimer = setTimeout(() => this.emit('classChanged'), this._shieldUntil - now)
    }
    this._warCryUntil = scale(this._warCryUntil)
    this._berserkerUntil = scale(this._berserkerUntil)
    this._dkBarrierUntil = scale(this._dkBarrierUntil)
    this._deathGripUntil = scale(this._deathGripUntil)
    this._lichFormUntil = scale(this._lichFormUntil)
    this._plagueUntil = scale(this._plagueUntil)
  }

  activateSkill(nodeId) {
    const lvl = skillTreeManager.getLevel(nodeId)
    if (lvl === 0) return false
    const nodeDef = SKILL_TREE[nodeId]
    if (!nodeDef?.cooldown) return false
    const cd = nodeDef.cooldown(lvl) / speedManager.multiplier
    this._skillCooldowns.set(nodeId, Date.now() + cd)
    this._fireSkillEffect(nodeId, lvl)
    this.emit('classChanged')
    return true
  }

  _fireSkillEffect(nodeId, lvl) {
    switch (nodeId) {
      case 'warrior_base':
        this._activateShield(lvl)
        break
      case 'warrior_s2l':
        this._activateWarCry(lvl)
        break
      case 'warrior_s2r':
        this._activateShieldBash(lvl)
        break
      case 'warrior_s3l':
        this._activateBerserker(lvl)
        break
      case 'warrior_s3c':
        this._activateRallyingCry(lvl)
        break
      case 'warrior_s3r':
        this._activateIronWall(lvl)
        break
      case 'dk_base':
        this.raiseArmy(lvl)
        break
      case 'dk_s2l':
        this._activateSoulDrain(lvl)
        break
      case 'dk_s2r':
        this._activateBoneArmor(lvl)
        break
      case 'dk_s3l':
        this._activateDeathGrip(lvl)
        break
      case 'dk_s3c':
        this._activateLichForm(lvl)
        break
      case 'dk_s3r':
        this._activatePlagueAura(lvl)
        break
      case 'rogue_base':
        this._activateShadowstrike(lvl)
        break
      case 'rogue_s2l':
        this._activateBattleFrenzy(lvl)
        break
      case 'rogue_s2r':
        this._activateMarkedForDeath(lvl)
        break
      case 'rogue_s3l':
        this._activateShadowBarrier(lvl)
        break
      case 'rogue_s3c':
        this._activateKillingFrenzy(lvl)
        break
      case 'rogue_s3r':
        this._activateReapersTouch(lvl)
        break
    }
  }

  activateAbility() {
    return false
  }

  _activateShield(lvl) {
    const dur = ([5000, 7000, 10000][lvl - 1] ?? 5000) / speedManager.multiplier
    clearTimeout(this._shieldExpireTimer)
    this._shieldUntil = Date.now() + dur
    this._shieldExpireTimer = setTimeout(() => this.emit('classChanged'), dur)
  }

  _activateWarCry(lvl) {
    const dur = ([5000, 8000, 10000][lvl - 1] ?? 5000) / speedManager.multiplier
    this._warCryUntil = Date.now() + dur
    this._warCryLevel = lvl
  }

  _activateShieldBash(lvl) {
    this._bashCharges = [2, 3, 4][lvl - 1] ?? 2
    this._bashMult = [3, 3, 4][lvl - 1] ?? 3
  }

  _activateBerserker(lvl) {
    const dur = ([8000, 10000, 12000][lvl - 1] ?? 8000) / speedManager.multiplier
    this._berserkerUntil = Date.now() + dur
    this._berserkerLevel = lvl
  }

  _activateRallyingCry(lvl) {
    const ratio = [0.2, 0.35, 0.5][lvl - 1] ?? 0.2
    if (this._hero) this._hero.heal(Math.round(this._hero.maxHp * ratio))
  }

  _activateIronWall(lvl) {
    this._ironWallCharges = [2, 3, 5][lvl - 1] ?? 2
  }

  _activateShadowstrike(lvl) {
    this._shadowstrikeCharges = [2, 3, 4][lvl - 1]
    this._shadowstrikeMult = [2.5, 3.0, 4.0][lvl - 1]
  }

  _activateBattleFrenzy(lvl) {
    const dur = [5000, 7000, 10000][lvl - 1] / speedManager.multiplier
    this._frenzyUntil = Date.now() + dur
    this._frenzyLevel = lvl
  }

  _activateMarkedForDeath(lvl) {
    this._markedCharges = [2, 3, 4][lvl - 1]
    this._markedMult = [5, 7, 10][lvl - 1]
  }

  _activateShadowBarrier(lvl) {
    this._barrierHp = [30, 60, 100][lvl - 1]
    this._barrierUntil = Date.now() + [6000, 9000, 12000][lvl - 1] / speedManager.multiplier
  }

  _activateKillingFrenzy(lvl) {
    this._killingFrenzyUntil = Date.now() + 10000 / speedManager.multiplier
    this._killingFrenzyLevel = lvl
  }

  _activateReapersTouch(lvl) {
    const dur = [6000, 8000, 10000][lvl - 1] / speedManager.multiplier
    this._reaperUntil = Date.now() + dur
    this._reaperLevel = lvl
  }

  isSkillActive(nodeId) {
    const now = Date.now()
    switch (nodeId) {
      case 'dk_base':
        return this._skeletonCount > 0
      case 'dk_s2r':
        return this._dkBarrierHp > 0 && now < this._dkBarrierUntil
      case 'dk_s3l':
        return this._deathGripUntil > now
      case 'dk_s3c':
        return this._lichFormUntil > now
      case 'dk_s3r':
        return this._plagueUntil > now
      case 'warrior_base':
        return this.isShieldActive
      case 'warrior_s2l':
        return this._warCryUntil > now
      case 'warrior_s3l':
        return this._berserkerUntil > now
      case 'rogue_s2l':
        return this._frenzyUntil > now
      case 'rogue_s3l':
        return this._barrierHp > 0 && this._barrierUntil > now
      case 'rogue_s3c':
        return this._killingFrenzyUntil > now
      case 'rogue_s3r':
        return this._reaperUntil > now
      default:
        return false
    }
  }

  getChargesFor(nodeId) {
    if (nodeId === 'warrior_s2r') return this._bashCharges
    if (nodeId === 'warrior_s3r') return this._ironWallCharges
    if (nodeId === 'rogue_base') return this._shadowstrikeCharges
    if (nodeId === 'rogue_s2r') return this._markedCharges
    return null
  }

  getBattleFrenzyMultiplier() {
    if (!this._frenzyUntil || Date.now() > this._frenzyUntil) return 1
    return 1 + ([0.6, 0.8, 1.0][this._frenzyLevel - 1] ?? 0.6)
  }

  consumeBarrier(dmg) {
    // DK bone armor checked first
    if (this._dkBarrierHp > 0 && Date.now() < this._dkBarrierUntil) {
      const absorbed = Math.min(dmg, this._dkBarrierHp)
      this._dkBarrierHp -= absorbed
      return dmg - absorbed
    }
    // rogue shadow barrier
    if (this._barrierHp <= 0 || Date.now() > this._barrierUntil) return dmg
    const absorbed = Math.min(dmg, this._barrierHp)
    this._barrierHp -= absorbed
    return dmg - absorbed
  }

  getDKLifestealBonus() {
    if (this._deathGripUntil <= Date.now() || this._deathGripLevel === 0) return 0
    return [0.2, 0.35, 0.5][this._deathGripLevel - 1] ?? 0.2
  }

  getPlagueAuraMult() {
    if (this._plagueUntil <= Date.now() || this._plagueLevel === 0) return 1
    return 1 + ([0.6, 1.0, 1.5][this._plagueLevel - 1] ?? 0.6)
  }

  getShieldReflectRatio() {
    return this._shieldActive ? skillTreeManager.getWarriorReflectRatio() : 0
  }

  // --- skeleton mechanics ---

  _getMaxSkeletons() {
    const lvl = skillTreeManager.getLevel('dk_base')
    return [3, 4, 5][lvl - 1] ?? 3
  }

  raiseDeadCheck() {
    if (this._skeletonCount >= this._getMaxSkeletons()) return
    if (Math.random() < CLASS_DEFS.deathknight.raisedDeadChance) this._raiseSkeleton()
  }

  raiseArmy(lvl) {
    this.clearSkeletons()
    const max = lvl ? ([3, 4, 5][lvl - 1] ?? 3) : this._getMaxSkeletons()
    for (let i = 0; i < max; i++) this._raiseSkeleton()
  }

  _activateSoulDrain(lvl) {
    if (!this._enemy || this._enemy.hp <= 0) return
    const ratio = [0.15, 0.25, 0.4][lvl - 1] ?? 0.15
    this._enemy.takeDamage(Math.max(1, Math.floor(this._enemy.hp * ratio)))
  }

  _activateBoneArmor(lvl) {
    this._dkBarrierHp = [40, 80, 150][lvl - 1] ?? 40
    const dur = ([8000, 10000, 12000][lvl - 1] ?? 8000) / speedManager.multiplier
    this._dkBarrierUntil = Date.now() + dur
  }

  _activateDeathGrip(lvl) {
    const dur = ([8000, 10000, 12000][lvl - 1] ?? 8000) / speedManager.multiplier
    this._deathGripUntil = Date.now() + dur
    this._deathGripLevel = lvl
  }

  _activateLichForm(lvl) {
    const dur = ([8000, 10000, 12000][lvl - 1] ?? 8000) / speedManager.multiplier
    this._lichFormUntil = Date.now() + dur
    this._lichFormLevel = lvl
  }

  _activatePlagueAura(lvl) {
    const dur = ([10000, 12000, 15000][lvl - 1] ?? 10000) / speedManager.multiplier
    this._plagueUntil = Date.now() + dur
    this._plagueLevel = lvl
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
      const lvl = skillTreeManager.getLevel('dk_base')
      const baseRatio = [0.3, 0.35, 0.4][lvl - 1] ?? 0.3
      const dmg = Math.max(1, Math.round(baseDmg * baseRatio * this.getPlagueAuraMult()))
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
