// Gav's World - Dragon Companion Battle Events

export const DRAGON_STAGES = {
  baby: {
    name: 'Baby Dragon',
    levelRequired: 1,
    maxLevel: 4,
    description: 'A tiny, adorable dragon that cheers you on!'
  },
  young: {
    name: 'Young Dragon',
    levelRequired: 5,
    maxLevel: 9,
    description: 'Growing stronger and learning to breathe fire.'
  },
  teen: {
    name: 'Teen Dragon',
    levelRequired: 10,
    maxLevel: 19,
    description: 'A fierce companion that can protect you in battle.'
  },
  adult: {
    name: 'Adult Dragon',
    levelRequired: 20,
    maxLevel: null,
    description: 'A majestic dragon capable of devastating attacks!'
  }
};

export const DRAGON_ABILITIES = {
  baby: {
    name: 'Cheerful Presence',
    description: 'Your dragon\'s encouragement heals you for 5 HP!',
    type: 'passive',
    triggerChance: 0.3, // 30% chance per turn
    effect: (gameState) => {
      return {
        message: 'Your dragon cheers you on! +5 HP',
        healAmount: 5
      };
    }
  },

  young: {
    name: 'Spark Breath',
    description: 'Your dragon breathes a small flame, dealing 10 damage to a random enemy!',
    type: 'passive',
    triggerChance: 0.25,
    effect: (gameState) => {
      if (gameState.enemy.field.creatures.length > 0) {
        const randomIndex = Math.floor(Math.random() * gameState.enemy.field.creatures.length);
        const target = gameState.enemy.field.creatures[randomIndex];
        return {
          message: `Your dragon breathes fire at ${target.name}! 10 damage!`,
          damage: 10,
          targetId: target.instanceId
        };
      } else {
        return {
          message: 'Your dragon breathes fire at the enemy! 10 damage!',
          damage: 10,
          targetHero: true
        };
      }
    }
  },

  teen: {
    name: 'Dragon Shield',
    description: 'Your dragon protects you, blocking the next 15 damage!',
    type: 'passive',
    triggerChance: 0.2,
    effect: (gameState) => {
      if (!gameState.player.dragonShield) {
        return {
          message: 'Your dragon creates a protective barrier! (15 damage shield)',
          shieldAmount: 15
        };
      }
      return null; // Shield already active
    }
  },

  adult: {
    name: 'Inferno Blast',
    description: 'Command your dragon to unleash a devastating attack, dealing 20 damage to ALL enemies!',
    type: 'active', // Player can choose when to use
    cooldown: 3, // Can use every 3 turns
    effect: (gameState) => {
      return {
        message: 'Your dragon unleashes an Inferno Blast! 20 AOE damage!',
        damage: 20,
        aoe: true
      };
    }
  }
};

export const MOOD_EFFECTS = {
  happy: {
    description: 'Your dragon is happy and more likely to help!',
    triggerBonus: 0.1 // +10% trigger chance
  },
  neutral: {
    description: 'Your dragon is content.',
    triggerBonus: 0
  },
  sad: {
    description: 'Your dragon is sad and less likely to help.',
    triggerBonus: -0.15 // -15% trigger chance
  }
};

export const BOND_LEVEL_BONUSES = {
  1: { triggerBonus: 0, description: 'Bond Level 1 - Getting to know each other' },
  2: { triggerBonus: 0.02, description: 'Bond Level 2 - Growing friendship' },
  3: { triggerBonus: 0.04, description: 'Bond Level 3 - Trusted companions' },
  4: { triggerBonus: 0.06, description: 'Bond Level 4 - Best friends' },
  5: { triggerBonus: 0.08, description: 'Bond Level 5 - Inseparable' },
  6: { triggerBonus: 0.10, description: 'Bond Level 6 - Soul bond forming' },
  7: { triggerBonus: 0.12, description: 'Bond Level 7 - Deep connection' },
  8: { triggerBonus: 0.14, description: 'Bond Level 8 - Legendary bond' },
  9: { triggerBonus: 0.16, description: 'Bond Level 9 - Mythical partnership' },
  10: { triggerBonus: 0.20, description: 'Bond Level 10 - ONE WITH THE DRAGON' }
};

export class DragonCompanion {
  constructor(dragonState) {
    this.name = dragonState.name;
    this.stage = dragonState.stage;
    this.level = dragonState.level;
    this.mood = dragonState.mood;
    this.bondLevel = Math.floor(dragonState.bondLevel);
    this.cooldown = 0;
  }

  getAbility() {
    return DRAGON_ABILITIES[this.stage];
  }

  getEffectiveTriggerChance() {
    const ability = this.getAbility();
    if (!ability || ability.type !== 'passive') return 0;

    let chance = ability.triggerChance;

    // Apply mood bonus/penalty
    const moodEffect = MOOD_EFFECTS[this.mood];
    if (moodEffect) {
      chance += moodEffect.triggerBonus;
    }

    // Apply bond level bonus
    const bondBonus = BOND_LEVEL_BONUSES[this.bondLevel];
    if (bondBonus) {
      chance += bondBonus.triggerBonus;
    }

    return Math.max(0, Math.min(1, chance)); // Clamp between 0 and 1
  }

  tryTriggerAbility(gameState) {
    const ability = this.getAbility();
    if (!ability) return null;

    if (ability.type === 'passive') {
      const chance = this.getEffectiveTriggerChance();
      if (Math.random() < chance) {
        return ability.effect(gameState);
      }
    }

    return null;
  }

  canUseActiveAbility() {
    const ability = this.getAbility();
    if (!ability || ability.type !== 'active') return false;
    return this.cooldown === 0;
  }

  useActiveAbility(gameState) {
    const ability = this.getAbility();
    if (!ability || ability.type !== 'active') return null;
    if (this.cooldown > 0) return null;

    this.cooldown = ability.cooldown;
    return ability.effect(gameState);
  }

  processTurnEnd() {
    if (this.cooldown > 0) {
      this.cooldown--;
    }
  }

  getStageInfo() {
    return DRAGON_STAGES[this.stage];
  }

  getMoodEffect() {
    return MOOD_EFFECTS[this.mood];
  }

  getBondBonus() {
    return BOND_LEVEL_BONUSES[this.bondLevel];
  }
}

export function createDragonCompanion(dragonState) {
  return new DragonCompanion(dragonState);
}

export default {
  DRAGON_STAGES,
  DRAGON_ABILITIES,
  MOOD_EFFECTS,
  BOND_LEVEL_BONUSES,
  DragonCompanion,
  createDragonCompanion
};
