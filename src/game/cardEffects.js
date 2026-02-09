// Gav's World - Card Effect System

export const EFFECT_TYPES = {
  // Positive effects
  BUFF_ATTACK: 'buff_attack',
  BUFF_HEALTH: 'buff_health',
  HEAL: 'heal',
  DRAW: 'draw',
  ENERGY: 'energy',
  SHIELD: 'shield',

  // Negative effects
  DAMAGE: 'damage',
  DEBUFF_ATTACK: 'debuff_attack',
  DEBUFF_HEALTH: 'debuff_health',
  DESTROY: 'destroy',
  SILENCE: 'silence',

  // Status effects
  BURN: 'burn',
  POISON: 'poison',
  FREEZE: 'freeze',
  STUN: 'stun'
};

export const STATUS_EFFECTS = {
  burning: {
    name: 'Burning',
    description: 'Takes 3 damage at end of turn',
    damagePerTurn: 3,
    duration: -1, // Infinite until cleansed
    icon: '🔥'
  },
  poisoned: {
    name: 'Poisoned',
    description: 'Takes 2 damage at end of turn',
    damagePerTurn: 2,
    duration: -1,
    icon: '☠️'
  },
  frozen: {
    name: 'Frozen',
    description: 'Skips next attack',
    duration: 1,
    icon: '❄️'
  },
  stunned: {
    name: 'Stunned',
    description: 'Cannot act this turn',
    duration: 1,
    icon: '💫'
  },
  blessed: {
    name: 'Blessed',
    description: 'Takes reduced damage',
    damageReduction: 5,
    duration: 2,
    icon: '✨'
  },
  cursed: {
    name: 'Cursed',
    description: 'Deals reduced damage',
    attackReduction: 5,
    duration: 2,
    icon: '💀'
  }
};

export const ABILITY_DEFINITIONS = {
  // Passive abilities
  flying: {
    type: 'passive',
    description: 'Can only be blocked by other flying creatures',
    triggers: ['on_attack']
  },
  taunt: {
    type: 'passive',
    description: 'Enemies must attack this creature first',
    triggers: ['always']
  },
  stealth: {
    type: 'passive',
    description: 'Cannot be targeted until it attacks',
    triggers: ['on_target'],
    losesOnAttack: true
  },
  regenerate: {
    type: 'passive',
    description: 'Heals 5 HP at end of turn',
    triggers: ['on_turn_end'],
    healAmount: 5
  },
  armor: {
    type: 'passive',
    description: 'Reduces incoming damage by 5',
    triggers: ['on_damage_received'],
    damageReduction: 5
  },
  divine_shield: {
    type: 'passive',
    description: 'Blocks the first damage received',
    triggers: ['on_damage_received'],
    oneTime: true
  },
  phase: {
    type: 'passive',
    description: 'Cannot be damaged by spells',
    triggers: ['on_spell_damage']
  },
  charge: {
    type: 'passive',
    description: 'Can attack immediately when played',
    triggers: ['on_play']
  },
  double_strike: {
    type: 'passive',
    description: 'Attacks twice per turn',
    triggers: ['on_attack_end']
  },
  thorns: {
    type: 'passive',
    description: 'Deals 2 damage to attackers',
    triggers: ['on_damage_received'],
    thornsDamage: 2
  },

  // On-damage abilities
  burn: {
    type: 'on_attack',
    description: 'Attacks apply Burn (3 damage/turn)',
    appliesStatus: 'burning'
  },
  poison: {
    type: 'on_attack',
    description: 'Attacks apply Poison (2 damage/turn)',
    appliesStatus: 'poisoned'
  },
  freeze: {
    type: 'on_attack',
    description: 'Attacks Freeze the target',
    appliesStatus: 'frozen'
  },
  lifesteal: {
    type: 'on_attack',
    description: 'Heals hero for damage dealt',
    healsHero: true
  },
  vampiric: {
    type: 'on_attack',
    description: 'Heals self for damage dealt',
    healsSelf: true
  },

  // Mythical abilities
  time_loop: {
    type: 'on_play',
    description: 'Gain an extra turn after this one',
    grantsExtraTurn: true
  },
  natures_embrace: {
    type: 'on_play',
    description: 'Heal all friendly creatures to full HP',
    healsAllAllies: true
  },
  consume: {
    type: 'passive',
    description: 'Gain +10 ATK for each creature destroyed',
    triggers: ['on_any_death'],
    attackBonus: 10
  },
  eternal_rebirth: {
    type: 'on_death',
    description: 'Revives once with full HP when destroyed',
    revivesOnce: true
  },
  thunder_reign: {
    type: 'on_play',
    description: 'Deal 10 damage to ALL enemy creatures',
    aoeDamage: 10
  },
  devourer: {
    type: 'on_play',
    description: 'Destroy one enemy creature when played',
    destroysEnemy: true
  }
};

export function applyAbility(ability, source, target, gameState) {
  const def = ABILITY_DEFINITIONS[ability];
  if (!def) return null;

  const result = {
    applied: true,
    effects: []
  };

  switch (ability) {
    case 'burn':
      if (target) {
        target.statusEffects = target.statusEffects || [];
        // Use object format with per-creature duration
        target.statusEffects.push({ type: 'burning', remainingDuration: -1 });
        result.effects.push({ type: 'status', status: 'burning', target: target.instanceId });
      }
      break;

    case 'poison':
      if (target) {
        target.statusEffects = target.statusEffects || [];
        target.statusEffects.push({ type: 'poisoned', remainingDuration: -1 });
        result.effects.push({ type: 'status', status: 'poisoned', target: target.instanceId });
      }
      break;

    case 'freeze':
      if (target) {
        target.statusEffects = target.statusEffects || [];
        target.statusEffects.push({ type: 'frozen', remainingDuration: 1 });
        result.effects.push({ type: 'status', status: 'frozen', target: target.instanceId });
      }
      break;

    case 'regenerate':
      source.currentHealth = Math.min(source.maxHealth, source.currentHealth + 5);
      result.effects.push({ type: 'heal', amount: 5, target: source.instanceId });
      break;

    case 'divine_shield':
      if (source.ability === 'divine_shield') {
        source.ability = null;
        result.effects.push({ type: 'shield_break', target: source.instanceId });
        return { ...result, damageBlocked: true };
      }
      break;

    case 'thorns':
      if (source) {
        result.effects.push({ type: 'damage', amount: 2, target: 'attacker' });
        return { ...result, thornsDamage: 2 };
      }
      break;

    case 'armor':
      result.effects.push({ type: 'damage_reduction', amount: 5 });
      return { ...result, damageReduction: 5 };

    default:
      result.applied = false;
  }

  return result;
}

export function checkTriggers(trigger, creature, gameState) {
  const ability = creature.ability;
  if (!ability) return null;

  const def = ABILITY_DEFINITIONS[ability];
  if (!def || !def.triggers) return null;

  if (def.triggers.includes(trigger) || def.triggers.includes('always')) {
    return { ability, definition: def };
  }

  return null;
}

export function processEndOfTurn(creatures) {
  const effects = [];

  creatures.forEach(creature => {
    // Regenerate
    if (creature.ability === 'regenerate') {
      const healed = Math.min(5, creature.maxHealth - creature.currentHealth);
      creature.currentHealth += healed;
      effects.push({ type: 'heal', creature: creature.instanceId, amount: healed });
    }

    // Process status effects
    if (creature.statusEffects) {
      creature.statusEffects.forEach(status => {
        // Handle both string and object status formats
        const statusName = typeof status === 'object' ? status.type : status;
        const statusDef = STATUS_EFFECTS[statusName];
        if (statusDef && statusDef.damagePerTurn) {
          creature.currentHealth -= statusDef.damagePerTurn;
          effects.push({
            type: 'status_damage',
            creature: creature.instanceId,
            status: statusName,
            damage: statusDef.damagePerTurn
          });
        }
      });

      // Decrement/remove timed statuses
      // Note: We track duration per-creature, not globally
      creature.statusEffects = creature.statusEffects.filter(status => {
        // Handle object-style status effects with individual duration
        if (typeof status === 'object' && status.remainingDuration !== undefined) {
          if (status.remainingDuration > 0) {
            status.remainingDuration--;
            return status.remainingDuration > 0;
          }
          return status.remainingDuration === -1; // Infinite duration
        }

        // Handle legacy string-style status effects
        const statusDef = STATUS_EFFECTS[status];
        if (statusDef && statusDef.duration === 1) {
          // One-turn effects (frozen, stunned) are removed after one turn
          // The battle engine already consumes these on use, so we remove stragglers
          return false;
        }
        // Keep infinite duration effects (burning, poisoned have duration: -1)
        return true;
      });
    }
  });

  return effects;
}

/**
 * Check if a creature has a specific status effect
 * Handles both legacy string format and new object format
 */
export function hasStatusEffect(creature, statusName) {
  if (!creature.statusEffects) return false;
  return creature.statusEffects.some(status => {
    if (typeof status === 'object') {
      return status.type === statusName;
    }
    return status === statusName;
  });
}

/**
 * Remove a status effect from a creature
 * Handles both legacy string format and new object format
 */
export function removeStatusEffect(creature, statusName) {
  if (!creature.statusEffects) return;
  creature.statusEffects = creature.statusEffects.filter(status => {
    if (typeof status === 'object') {
      return status.type !== statusName;
    }
    return status !== statusName;
  });
}

export function calculateDamage(attacker, defender, baseMultiplier = 1) {
  let damage = attacker.currentAttack * baseMultiplier;

  // Check defender's armor
  if (defender.ability === 'armor') {
    damage = Math.max(0, damage - 5);
  }

  // Check defender's equipment armor
  if (defender.equipment && defender.equipment.ability === 'block_5') {
    damage = Math.max(0, damage - 5);
  }

  // Check attacker's curse (using helper for both formats)
  if (hasStatusEffect(attacker, 'cursed')) {
    damage = Math.max(0, damage - 5);
  }

  return Math.floor(damage);
}

export default {
  EFFECT_TYPES,
  STATUS_EFFECTS,
  ABILITY_DEFINITIONS,
  applyAbility,
  checkTriggers,
  processEndOfTurn,
  calculateDamage,
  hasStatusEffect,
  removeStatusEffect
};
