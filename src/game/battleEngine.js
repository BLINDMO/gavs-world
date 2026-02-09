import { CARDS } from '../data/cards.js';
import { applyAbility, checkTriggers, hasStatusEffect, removeStatusEffect } from './cardEffects.js';
import { DragonCompanion } from './dragonEvents.js';
import { v4 as uuidv4 } from 'uuid';

const INITIAL_HAND_SIZE = 7;
const MAX_HAND_SIZE = 10;
const MAX_FIELD_CREATURES = 3;
const MAX_FIELD_TRAPS = 2;
const DECK_SIZE = 40;

export class BattleEngine {
  constructor(playerDeck, enemyDeck, playerHP = 100, enemyHP = 100, dragonState = null) {
    // Dragon companion integration
    this.dragonCompanion = dragonState ? new DragonCompanion(dragonState) : null;

    this.state = {
      turn: 1,
      phase: 'player', // 'player' or 'enemy'

      player: {
        hp: playerHP,
        maxHp: playerHP,
        energy: 1,
        maxEnergy: 1,
        hand: [],
        deck: this.shuffleDeck([...playerDeck]),
        field: { creatures: [], traps: [] },
        graveyard: [],
        hasPlayedThisTurn: false,
        hasAttackedThisTurn: [],
        dragonShield: 0
      },

      enemy: {
        hp: enemyHP,
        maxHp: enemyHP,
        energy: 1,
        maxEnergy: 1,
        hand: [],
        deck: this.shuffleDeck([...enemyDeck]),
        field: { creatures: [], traps: [] },
        graveyard: [],
        hasPlayedThisTurn: false,
        hasAttackedThisTurn: []
      },

      gameOver: false,
      winner: null,
      log: [],
      extraTurn: null // null or 'player' or 'enemy'
    };

    // Draw initial hands
    this.drawInitialHands();
  }

  shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  drawInitialHands() {
    for (let i = 0; i < INITIAL_HAND_SIZE; i++) {
      this.drawCard('player');
      this.drawCard('enemy');
    }
  }

  drawCard(side) {
    const actor = this.state[side];

    if (actor.deck.length === 0) {
      // Deck out - lose the game
      this.state.gameOver = true;
      this.state.winner = side === 'player' ? 'enemy' : 'player';
      this.addLog(`${side === 'player' ? 'You' : 'Enemy'} ran out of cards!`);
      return null;
    }

    if (actor.hand.length >= MAX_HAND_SIZE) {
      // Hand is full, burn the card
      const cardId = actor.deck.shift();
      actor.graveyard.push(cardId);
      this.addLog(`${side === 'player' ? 'Your' : "Enemy's"} hand is full! Card burned.`);
      return null;
    }

    const cardId = actor.deck.shift();
    actor.hand.push(cardId);
    return cardId;
  }

  createFieldCard(cardId) {
    const baseCard = CARDS[cardId];
    return {
      instanceId: uuidv4(),
      cardId,
      ...baseCard,
      currentAttack: baseCard.attack,
      currentHealth: baseCard.health,
      maxHealth: baseCard.health,
      canAttack: false,
      hasAttacked: false,
      statusEffects: [],
      equipment: null,
      isFaceDown: baseCard.type === 'trap'
    };
  }

  playCard(side, handIndex, targetSlot = null, targetCard = null) {
    const actor = this.state[side];
    const opponent = this.state[side === 'player' ? 'enemy' : 'player'];

    if (handIndex < 0 || handIndex >= actor.hand.length) {
      return { success: false, message: 'Invalid card selection' };
    }

    const cardId = actor.hand[handIndex];
    const card = CARDS[cardId];

    // Check energy cost
    if (card.cost > actor.energy) {
      return { success: false, message: 'Not enough energy' };
    }

    // Handle by card type
    switch (card.type) {
      case 'creature':
        if (actor.field.creatures.length >= MAX_FIELD_CREATURES) {
          return { success: false, message: 'Field is full' };
        }
        actor.energy -= card.cost;
        actor.hand.splice(handIndex, 1);

        const fieldCreature = this.createFieldCard(cardId);
        // Charge ability allows immediate attack
        if (card.ability === 'charge') {
          fieldCreature.canAttack = true;
        }
        actor.field.creatures.push(fieldCreature);
        this.addLog(`${side === 'player' ? 'You' : 'Enemy'} played ${card.name}`);

        // Handle on-play abilities
        this.handleOnPlayAbility(side, fieldCreature, targetCard);
        break;

      case 'spell':
        actor.energy -= card.cost;
        actor.hand.splice(handIndex, 1);
        this.resolveSpell(side, card, targetCard);
        actor.graveyard.push(cardId);
        break;

      case 'trap':
        if (actor.field.traps.length >= MAX_FIELD_TRAPS) {
          return { success: false, message: 'Trap slots full' };
        }
        actor.energy -= card.cost;
        actor.hand.splice(handIndex, 1);

        const fieldTrap = this.createFieldCard(cardId);
        actor.field.traps.push(fieldTrap);
        this.addLog(`${side === 'player' ? 'You' : 'Enemy'} set a trap`);
        break;

      case 'equipment':
        if (!targetCard) {
          return { success: false, message: 'Select a creature to equip' };
        }
        const creature = actor.field.creatures.find(c => c.instanceId === targetCard);
        if (!creature) {
          return { success: false, message: 'Invalid target' };
        }
        actor.energy -= card.cost;
        actor.hand.splice(handIndex, 1);

        creature.equipment = card;
        creature.currentAttack += card.attack || 0;
        creature.currentHealth += card.health || 0;
        creature.maxHealth += card.health || 0;
        this.addLog(`${side === 'player' ? 'You' : 'Enemy'} equipped ${card.name} to ${creature.name}`);
        break;

      case 'ritual':
        // Ritual cards stay in hand, check for win condition
        if (this.checkRitualWin(side)) {
          this.state.gameOver = true;
          this.state.winner = side;
          this.addLog(`${side === 'player' ? 'You' : 'Enemy'} assembled all Ritual pieces and won!`);
        }
        return { success: true, message: 'Ritual piece collected' };

      default:
        return { success: false, message: 'Unknown card type' };
    }

    // Check for deaths
    this.checkCreatureDeaths();
    this.checkGameOver();

    return { success: true };
  }

  handleOnPlayAbility(side, creature, targetCard) {
    const opponent = this.state[side === 'player' ? 'enemy' : 'player'];

    switch (creature.ability) {
      case 'devourer':
        // Destroy one enemy creature
        if (opponent.field.creatures.length > 0) {
          const target = opponent.field.creatures[0];
          target.currentHealth = 0;
          this.addLog(`${creature.name} devoured ${target.name}!`);
        }
        break;

      case 'thunder_reign':
        // Deal 10 damage to all enemy creatures
        opponent.field.creatures.forEach(c => {
          c.currentHealth = Math.max(0, c.currentHealth - 10);
          this.addLog(`${creature.name}'s Thunder Reign hit ${c.name} for 10 damage!`);
        });
        break;

      case 'natures_embrace':
        // Heal all friendly creatures to full
        this.state[side].field.creatures.forEach(c => {
          c.currentHealth = c.maxHealth;
        });
        this.addLog(`${creature.name}'s Nature's Embrace healed all creatures!`);
        break;

      case 'time_loop':
        // Chronos grants an extra turn on play
        this.state.extraTurn = side;
        this.addLog(`${creature.name}'s Time Loop grants an extra turn!`);
        break;
    }
  }

  resolveSpell(side, spell, targetCard) {
    const actor = this.state[side];
    const opponent = this.state[side === 'player' ? 'enemy' : 'player'];

    // Check for counter_spell or block_spell traps
    const spellTrap = this.checkSpellTrap(side === 'player' ? 'enemy' : 'player', spell);
    if (spellTrap) {
      this.addLog(spellTrap);
      return; // Spell is countered, don't resolve
    }

    this.addLog(`${side === 'player' ? 'You' : 'Enemy'} cast ${spell.name}`);

    // Check if target has phase ability (cannot be targeted by spells)
    if (targetCard) {
      const phaseTarget = this.findCreature(targetCard);
      if (phaseTarget && phaseTarget.ability === 'phase') {
        this.addLog(`${phaseTarget.name} is phased out and cannot be targeted!`);
        return;
      }
    }

    // Helper: apply spell damage with spell_resist equipment check (50% reduction)
    const applySpellDamage = (target, baseDamage) => {
      let dmg = baseDamage;
      if (target.equipment?.ability === 'spell_resist') {
        dmg = Math.floor(dmg * 0.5);
        this.addLog(`${target.name}'s Spell Resist reduced damage to ${dmg}!`);
      }
      target.currentHealth -= dmg;
      return dmg;
    };

    switch (spell.ability) {
      // Single target damage spells (balanced: ~16-18 DMG per cost)
      case 'damage_18':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            const dealt = applySpellDamage(target, 18);
            this.addLog(`${spell.name} dealt ${dealt} damage to ${target.name}`);
          }
        }
        break;

      case 'damage_20':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            const dealt = applySpellDamage(target, 20);
            this.addLog(`${spell.name} dealt ${dealt} damage to ${target.name}`);
          }
        }
        break;

      case 'damage_30':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            const dealt = applySpellDamage(target, 30);
            this.addLog(`${spell.name} dealt ${dealt} damage to ${target.name}`);
          }
        }
        break;

      case 'damage_32':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            const dealt = applySpellDamage(target, 32);
            this.addLog(`${spell.name} dealt ${dealt} damage to ${target.name}`);
          }
        }
        break;

      case 'damage_35':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            const dealt = applySpellDamage(target, 35);
            this.addLog(`${spell.name} dealt ${dealt} damage to ${target.name}`);
          }
        }
        break;

      case 'damage_60':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            const dealt = applySpellDamage(target, 60);
            this.addLog(`${spell.name} dealt ${dealt} damage to ${target.name}`);
          }
        }
        break;

      case 'damage_70':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            const dealt = applySpellDamage(target, 70);
            this.addLog(`${spell.name} dealt ${dealt} damage to ${target.name}`);
          }
        }
        break;

      // Healing spells (balanced: ~12-15 heal per cost)
      case 'heal_25':
        actor.hp = Math.min(actor.maxHp, actor.hp + 25);
        this.addLog(`Healed for 25 HP`);
        break;

      case 'heal_30':
        actor.hp = Math.min(actor.maxHp, actor.hp + 30);
        this.addLog(`Healed for 30 HP`);
        break;

      case 'heal_50':
        actor.hp = Math.min(actor.maxHp, actor.hp + 50);
        this.addLog(`Healed for 50 HP`);
        break;

      case 'heal_60':
        actor.hp = Math.min(actor.maxHp, actor.hp + 60);
        this.addLog(`Healed for 60 HP`);
        break;

      case 'heal_all_20':
        actor.field.creatures.forEach(c => {
          c.currentHealth = Math.min(c.maxHealth, c.currentHealth + 20);
        });
        this.addLog(`Healed all creatures for 20 HP`);
        break;

      case 'heal_all_25':
        actor.field.creatures.forEach(c => {
          c.currentHealth = Math.min(c.maxHealth, c.currentHealth + 25);
        });
        this.addLog(`Healed all creatures for 25 HP`);
        break;

      // AOE damage spells
      case 'aoe_15':
        [...actor.field.creatures, ...opponent.field.creatures].forEach(c => {
          applySpellDamage(c, 15);
        });
        this.addLog(`${spell.name} dealt 15 damage to all creatures`);
        break;

      case 'aoe_18':
        [...actor.field.creatures, ...opponent.field.creatures].forEach(c => {
          applySpellDamage(c, 18);
        });
        this.addLog(`${spell.name} dealt 18 damage to all creatures`);
        break;

      case 'aoe_20':
        opponent.field.creatures.forEach(c => {
          applySpellDamage(c, 20);
        });
        this.addLog(`${spell.name} dealt 20 damage to all enemies`);
        break;

      case 'aoe_25':
        opponent.field.creatures.forEach(c => {
          applySpellDamage(c, 25);
        });
        this.addLog(`${spell.name} dealt 25 damage to all enemies`);
        break;

      case 'aoe_30':
        opponent.field.creatures.forEach(c => {
          applySpellDamage(c, 30);
        });
        this.addLog(`${spell.name} dealt 30 damage to all enemies`);
        break;

      case 'aoe_25_freeze':
        opponent.field.creatures.forEach(c => {
          applySpellDamage(c, 25);
          c.statusEffects.push({ type: 'frozen', remainingDuration: 1 });
        });
        this.addLog(`${spell.name} dealt 25 damage and froze all enemies`);
        break;

      case 'aoe_30_freeze':
        opponent.field.creatures.forEach(c => {
          applySpellDamage(c, 30);
          c.statusEffects.push({ type: 'frozen', remainingDuration: 1 });
        });
        this.addLog(`${spell.name} dealt 30 damage and froze all enemies`);
        break;

      case 'destroy_all':
        actor.field.creatures.forEach(c => c.currentHealth = 0);
        opponent.field.creatures.forEach(c => c.currentHealth = 0);
        this.addLog(`${spell.name} destroyed all creatures!`);
        break;

      case 'draw_2':
        this.drawCard(side);
        this.drawCard(side);
        this.addLog(`Drew 2 cards`);
        break;

      case 'energy_2':
        actor.energy = Math.min(actor.maxEnergy, actor.energy + 2);
        this.addLog(`Gained 2 energy`);
        break;

      case 'extra_turn':
        this.state.extraTurn = side;
        this.addLog(`${side === 'player' ? 'You' : 'Enemy'} will take an extra turn!`);
        break;

      case 'buff_10_10':
        if (targetCard) {
          const target = this.findCreature(targetCard, side);
          if (target) {
            target.currentAttack += 10;
            target.currentHealth += 10;
            target.maxHealth += 10;
          }
        }
        break;

      case 'debuff_10_10':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            target.currentAttack = Math.max(0, target.currentAttack - 10);
            target.currentHealth = Math.max(0, target.currentHealth - 10);
          }
        }
        break;

      case 'silence':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            target.ability = null;
            target.abilityText = '';
          }
        }
        break;

      case 'polymorph':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target) {
            target.name = 'Sheep';
            target.currentAttack = 1;
            target.currentHealth = 1;
            target.maxHealth = 1;
            target.ability = null;
            target.abilityText = '';
          }
        }
        break;

      case 'banish':
        if (targetCard) {
          // Remove from game entirely (not to graveyard)
          opponent.field.creatures = opponent.field.creatures.filter(c => c.instanceId !== targetCard);
          actor.field.creatures = actor.field.creatures.filter(c => c.instanceId !== targetCard);
        }
        break;

      case 'mind_control':
        if (targetCard) {
          const targetIndex = opponent.field.creatures.findIndex(c => c.instanceId === targetCard);
          // Check field limit BEFORE removing from opponent
          if (targetIndex !== -1 && actor.field.creatures.length < MAX_FIELD_CREATURES) {
            const stolen = opponent.field.creatures[targetIndex];
            if (stolen) {
              opponent.field.creatures.splice(targetIndex, 1);
              actor.field.creatures.push(stolen);
              this.addLog(`Mind Control stole ${stolen.name}!`);
            }
          } else if (targetIndex !== -1) {
            this.addLog(`Mind Control failed - your field is full!`);
          }
        }
        break;

      case 'resurrect':
        if (actor.graveyard.length > 0) {
          // Find indices of creatures in graveyard
          const creatureIndices = [];
          actor.graveyard.forEach((id, index) => {
            if (CARDS[id] && CARDS[id].type === 'creature') {
              creatureIndices.push(index);
            }
          });

          if (creatureIndices.length > 0 && actor.field.creatures.length < MAX_FIELD_CREATURES) {
            // Pick a random creature index
            const randomPick = Math.floor(Math.random() * creatureIndices.length);
            const graveyardIndex = creatureIndices[randomPick];
            const cardId = actor.graveyard[graveyardIndex];

            // Remove from graveyard using splice (removes exact card at index)
            actor.graveyard.splice(graveyardIndex, 1);

            // Add to field
            actor.field.creatures.push(this.createFieldCard(cardId));
            this.addLog(`Resurrected ${CARDS[cardId].name}!`);
          }
        }
        break;

      case 'copy':
        if (targetCard) {
          const target = this.findCreature(targetCard);
          if (target && actor.field.creatures.length < MAX_FIELD_CREATURES) {
            const copy = {
              ...target,
              instanceId: uuidv4(),
              statusEffects: [...target.statusEffects],
              equipment: target.equipment ? { ...target.equipment } : null
            };
            actor.field.creatures.push(copy);
            this.addLog(`Created a copy of ${target.name}!`);
          }
        }
        break;
    }
  }

  findCreature(instanceId, preferSide = null) {
    if (preferSide) {
      const found = this.state[preferSide].field.creatures.find(c => c.instanceId === instanceId);
      if (found) return found;
    }

    for (const side of ['player', 'enemy']) {
      const found = this.state[side].field.creatures.find(c => c.instanceId === instanceId);
      if (found) return found;
    }
    return null;
  }

  attack(attackerInstanceId, targetInstanceId = null) {
    const side = this.state.phase;
    const actor = this.state[side];
    const opponent = this.state[side === 'player' ? 'enemy' : 'player'];

    const attacker = actor.field.creatures.find(c => c.instanceId === attackerInstanceId);
    if (!attacker) {
      return { success: false, message: 'Attacker not found' };
    }

    if (!attacker.canAttack || attacker.hasAttacked) {
      return { success: false, message: 'This creature cannot attack' };
    }

    if (hasStatusEffect(attacker, 'frozen')) {
      removeStatusEffect(attacker, 'frozen');
      attacker.hasAttacked = true;
      return { success: false, message: 'Creature is frozen and skips attack' };
    }

    if (hasStatusEffect(attacker, 'stunned')) {
      removeStatusEffect(attacker, 'stunned');
      attacker.hasAttacked = true;
      return { success: false, message: 'Creature is stunned and skips attack' };
    }

    // Handle confused - attack random ally instead
    if (hasStatusEffect(attacker, 'confused')) {
      removeStatusEffect(attacker, 'confused');
      const allies = actor.field.creatures.filter(c => c.instanceId !== attacker.instanceId);
      if (allies.length > 0) {
        const randomAlly = allies[Math.floor(Math.random() * allies.length)];
        this.resolveCombat(attacker, randomAlly, side);
        attacker.hasAttacked = true;
        this.addLog(`${attacker.name} is confused and attacked ${randomAlly.name}!`);
        this.checkCreatureDeaths();
        return { success: true, message: 'Confused attack!' };
      }
      // No allies to attack, confusion wears off and attack proceeds normally
    }

    // Check for taunt - BUT flying creatures bypass non-flying taunts
    const tauntCreatures = opponent.field.creatures.filter(c => c.ability === 'taunt');
    const attackerIsFlying = attacker.ability === 'flying' || attacker.equipment?.ability === 'flying_equip';
    const flyingTaunts = tauntCreatures.filter(c => c.ability === 'flying' || c.equipment?.ability === 'flying_equip');

    if (tauntCreatures.length > 0 && targetInstanceId) {
      const target = opponent.field.creatures.find(c => c.instanceId === targetInstanceId);

      // Flying attackers can only be blocked by flying taunts
      if (attackerIsFlying) {
        if (flyingTaunts.length > 0 && target && target.ability !== 'taunt') {
          return { success: false, message: 'Must attack flying taunt creature first' };
        }
        // Flying attacker bypasses non-flying taunts - no restriction
      } else {
        // Non-flying attacker must respect all taunts
        if (target && target.ability !== 'taunt') {
          return { success: false, message: 'Must attack taunt creature first' };
        }
      }
    }

    // Check for stealth target (includes stealth_equip equipment)
    if (targetInstanceId) {
      const target = opponent.field.creatures.find(c => c.instanceId === targetInstanceId);
      if (target && (target.ability === 'stealth' || target.equipment?.ability === 'stealth_equip') && !target.hasAttacked) {
        return { success: false, message: 'Cannot target stealthed creature' };
      }
    }

    // Check for traps
    const triggeredTrap = this.checkAttackTrap(side, attacker);
    if (triggeredTrap) {
      attacker.hasAttacked = true;
      return { success: true, message: `Trap triggered: ${triggeredTrap}` };
    }

    let target = null;
    let attackingHero = false;

    if (targetInstanceId) {
      target = opponent.field.creatures.find(c => c.instanceId === targetInstanceId);
      if (!target) {
        // Trying to attack hero
        attackingHero = true;
      }
    } else if (tauntCreatures.length > 0) {
      target = tauntCreatures[0];
    } else {
      // Attack hero
      attackingHero = true;
    }

    // Yu-Gi-Oh style: Can only attack hero directly if no enemy creatures on field
    // Exception: Flying creatures can bypass non-flying creatures to attack hero
    if (attackingHero && opponent.field.creatures.length > 0) {
      // Check if attacker has flying - can bypass ground creatures
      if (attackerIsFlying) {
        // Flying creatures can only be blocked by flying creatures
        const flyingBlockers = opponent.field.creatures.filter(c =>
          c.ability === 'flying' || c.equipment?.ability === 'flying_equip'
        );
        if (flyingBlockers.length > 0) {
          return { success: false, message: 'Must attack flying creatures first' };
        }
        // Can attack hero directly - no flying blockers
      } else {
        return { success: false, message: 'Must destroy all enemy creatures before attacking hero' };
      }
    }

    if (attackingHero) {
      let damage = attacker.currentAttack;
      // Dragon shield absorbs damage to player
      if (side === 'enemy' && this.state.player.dragonShield > 0) {
        const absorbed = Math.min(damage, this.state.player.dragonShield);
        damage -= absorbed;
        this.state.player.dragonShield -= absorbed;
        this.addLog(`Dragon Shield absorbed ${absorbed} damage!`);
      }
      opponent.hp -= damage;
      this.addLog(`${attacker.name} attacked ${side === 'player' ? 'enemy' : 'you'} for ${damage} damage!`);

      // Lifesteal
      if (attacker.ability === 'lifesteal' || attacker.equipment?.ability === 'lifesteal_attack') {
        actor.hp = Math.min(actor.maxHp, actor.hp + damage);
        this.addLog(`${attacker.name} healed for ${damage} HP!`);
      }
    } else {
      // Combat
      this.resolveCombat(attacker, target, side);
    }

    // Remove stealth after attacking
    if (attacker.ability === 'stealth') {
      attacker.ability = null;
    }
    if (attacker.equipment?.ability === 'stealth_equip') {
      // Remove stealth ability but keep equipment stats
      attacker.equipment.ability = null;
    }

    attacker.hasAttacked = true;

    // Double strike
    if (attacker.ability === 'double_strike' && !hasStatusEffect(attacker, 'double_strike_used')) {
      attacker.hasAttacked = false;
      attacker.statusEffects.push({ type: 'double_strike_used', remainingDuration: 1 });
    }

    this.checkCreatureDeaths();
    this.checkGameOver();

    return { success: true };
  }

  resolveCombat(attacker, defender, attackerSide) {
    const defenderSide = attackerSide === 'player' ? 'enemy' : 'player';

    // Divine shield check
    if (defender.ability === 'divine_shield') {
      defender.ability = null;
      this.addLog(`${defender.name}'s Divine Shield absorbed the attack!`);
    } else {
      let damage = attacker.currentAttack;

      // Armor reduces damage
      if (defender.ability === 'armor' || defender.equipment?.ability === 'block_5') {
        damage = Math.max(0, damage - 5);
      }

      defender.currentHealth -= damage;
      this.addLog(`${attacker.name} dealt ${damage} damage to ${defender.name}`);

      // Check if defender is destroyed (Yu-Gi-Oh style - no counter-attack by default)
      if (defender.currentHealth <= 0) {
        this.addLog(`${defender.name} was destroyed!`);
      }
    }

    // Thorns damage - only ability that damages attacker (special effect)
    if (defender.ability === 'thorns' || defender.equipment?.ability === 'thorns_equip') {
      attacker.currentHealth -= 2;
      this.addLog(`${defender.name}'s Thorns dealt 2 damage to ${attacker.name}`);
    }

    // Burn on attack
    if (attacker.ability === 'burn' || attacker.equipment?.ability === 'burn_attack') {
      defender.statusEffects.push({ type: 'burning', remainingDuration: -1 });
      this.addLog(`${defender.name} is now burning!`);
    }

    // Poison on attack
    if (attacker.ability === 'poison' || attacker.equipment?.ability === 'poison_attack') {
      defender.statusEffects.push({ type: 'poisoned', remainingDuration: -1 });
      this.addLog(`${defender.name} is now poisoned!`);
    }

    // Freeze on attack
    if (attacker.ability === 'freeze' || attacker.equipment?.ability === 'freeze_attack') {
      defender.statusEffects.push({ type: 'frozen', remainingDuration: 1 });
      this.addLog(`${defender.name} is now frozen!`);
    }

    // Stun on attack (equipment ability)
    if (attacker.equipment?.ability === 'stun_attack' && !hasStatusEffect(defender, 'stunned')) {
      defender.statusEffects.push({ type: 'stunned', remainingDuration: 1 });
      this.addLog(`${attacker.name}'s equipment stunned ${defender.name}!`);
    }

    // Lifesteal
    if (attacker.ability === 'lifesteal' || attacker.equipment?.ability === 'lifesteal_attack') {
      const healAmount = attacker.currentAttack;
      this.state[attackerSide].hp = Math.min(
        this.state[attackerSide].maxHp,
        this.state[attackerSide].hp + healAmount
      );
      this.addLog(`${attacker.name} healed for ${healAmount} HP`);
    }

    // Vampiric (heal self, not hero)
    if (attacker.ability === 'vampiric') {
      const healAmount = Math.min(attacker.currentAttack, attacker.maxHealth - attacker.currentHealth);
      attacker.currentHealth += healAmount;
    }
  }

  checkAttackTrap(attackerSide, attacker) {
    const defenderSide = attackerSide === 'player' ? 'enemy' : 'player';
    const defender = this.state[defenderSide];

    // Allow multiple traps to trigger - collect all triggered trap names
    const triggeredTraps = [];

    for (let i = defender.field.traps.length - 1; i >= 0; i--) {
      const trap = defender.field.traps[i];

      // If attacker is already dead, stop processing more traps
      if (attacker.currentHealth <= 0) break;

      switch (trap.ability) {
        case 'mirror_force':
          attacker.currentHealth = 0;
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Mirror Force destroyed ${attacker.name}!`);
          triggeredTraps.push('Mirror Force');
          break; // Continue to check more traps (though attacker is dead)

        case 'damage_attacker_20':
          attacker.currentHealth -= 20;
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Spike Trap dealt 20 damage to ${attacker.name}!`);
          triggeredTraps.push('Spike Trap');
          break;

        case 'damage_attacker_30':
          attacker.currentHealth -= 30;
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Bear Trap dealt 30 damage to ${attacker.name}!`);
          triggeredTraps.push('Bear Trap');
          break;

        case 'freeze_attacker':
          attacker.statusEffects.push({ type: 'frozen', remainingDuration: 1 });
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Frost Trap froze ${attacker.name}!`);
          triggeredTraps.push('Frost Trap');
          break;

        case 'destroy_creature':
          attacker.currentHealth = 0;
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Death Trap destroyed ${attacker.name}!`);
          triggeredTraps.push('Death Trap');
          break;

        case 'block_attack':
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Shield Wall blocked the attack!`);
          triggeredTraps.push('Shield Wall');
          break;

        case 'reflect_damage': {
          const reflectDmg = Math.floor(attacker.currentAttack * 0.5);
          attacker.currentHealth -= reflectDmg;
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Thorn Barrier reflected ${reflectDmg} damage back to ${attacker.name}!`);
          triggeredTraps.push('Thorn Barrier');
          break;
        }

        case 'steal_energy': {
          const attackerActor = this.state[attackerSide];
          attackerActor.energy = Math.max(0, attackerActor.energy - 2);
          defender.energy = Math.min(defender.maxEnergy, defender.energy + 2);
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Mana Drain stole 2 energy!`);
          triggeredTraps.push('Mana Drain');
          break;
        }

        case 'remove_buffs':
          attacker.currentAttack = attacker.attack;
          attacker.currentHealth = Math.min(attacker.currentHealth, attacker.health);
          attacker.statusEffects = [];
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Nullify removed all buffs from ${attacker.name}!`);
          triggeredTraps.push('Nullify');
          break;

        case 'aoe_trap_25': {
          const attackerField = this.state[attackerSide];
          attackerField.field.creatures.forEach(c => {
            if (c) c.currentHealth -= 25;
          });
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Explosion dealt 25 damage to all enemy creatures!`);
          triggeredTraps.push('Explosion');
          break;
        }

        case 'poison_all': {
          const attackerFieldPoison = this.state[attackerSide];
          attackerFieldPoison.field.creatures.forEach(c => {
            if (c && !hasStatusEffect(c, 'poisoned')) {
              c.statusEffects.push({ type: 'poisoned', remainingDuration: -1 });
            }
          });
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Poison Gas poisoned all enemy creatures!`);
          triggeredTraps.push('Poison Gas');
          break;
        }

        case 'curse_attacker':
          attacker.currentAttack = Math.max(0, attacker.currentAttack - 15);
          attacker.currentHealth = Math.max(1, attacker.currentHealth - 15);
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Curse Trap reduced ${attacker.name}'s ATK and HP by 15!`);
          triggeredTraps.push('Curse Trap');
          break;

        case 'lifedrain_trap':
          attacker.currentHealth -= 20;
          defender.hp = Math.min(defender.maxHp, defender.hp + 20);
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Life Drain Trap drained 20 HP from ${attacker.name}!`);
          triggeredTraps.push('Life Drain Trap');
          break;

        case 'confuse':
          if (!hasStatusEffect(attacker, 'confused')) {
            attacker.statusEffects.push({ type: 'confused', remainingDuration: 1 });
          }
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Confusion Trap confused ${attacker.name}!`);
          triggeredTraps.push('Confusion Trap');
          break;

        case 'capture': {
          // Check if defender can hold another creature (must have less than MAX_FIELD_CREATURES)
          if (defender.field.creatures.length < MAX_FIELD_CREATURES) {
            // Remove attacker from original side
            const attackerField = this.state[attackerSide];
            const attackerIdx = attackerField.field.creatures.findIndex(c => c?.instanceId === attacker.instanceId);
            if (attackerIdx !== -1) {
              attackerField.field.creatures.splice(attackerIdx, 1);
            }
            // Add to defender's side
            defender.field.creatures.push(attacker);
            defender.field.traps.splice(i, 1);
            defender.graveyard.push(trap.cardId);
            this.addLog(`Capture Trap took control of ${attacker.name}!`);
            triggeredTraps.push('Capture Trap');
          }
          break;
        }

        case 'burn_attacker':
          if (!hasStatusEffect(attacker, 'burning')) {
            attacker.statusEffects.push({ type: 'burning', remainingDuration: -1 });
          }
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Burn Trap set ${attacker.name} on fire!`);
          triggeredTraps.push('Burn Trap');
          break;

        case 'skip_turn':
          if (!hasStatusEffect(attacker, 'stunned')) {
            attacker.statusEffects.push({ type: 'stunned', remainingDuration: 1 });
          }
          defender.field.traps.splice(i, 1);
          defender.graveyard.push(trap.cardId);
          this.addLog(`Delay Trap stunned ${attacker.name}!`);
          triggeredTraps.push('Delay Trap');
          break;
      }
    }

    // Return all triggered traps joined, or null if none
    return triggeredTraps.length > 0 ? triggeredTraps.join(', ') : null;
  }

  checkSpellTrap(side, spellCard) {
    const actor = this.state[side];

    // Look for counter_spell or block_spell traps
    const trapIndex = actor.field.traps.findIndex(t =>
      t.ability === 'counter_spell' || t.ability === 'block_spell' || t.ability === 'redirect_spell'
    );

    if (trapIndex === -1) return null;

    const trap = actor.field.traps[trapIndex];
    actor.field.traps.splice(trapIndex, 1);
    actor.graveyard.push(trap.cardId);

    switch (trap.ability) {
      case 'counter_spell':
        return `Counter Spell negated ${spellCard.name}!`;
      case 'block_spell':
        return `Spell Shield blocked ${spellCard.name}!`;
      case 'redirect_spell': {
        // Redirect deals damage back to the caster based on spell ability
        const casterSide = side === 'player' ? 'enemy' : 'player';
        const dmgMatch = spellCard.ability?.match(/damage_(\d+)/);
        if (dmgMatch) {
          this.state[casterSide].hp -= parseInt(dmgMatch[1]);
          this.addLog(`Spell Redirect dealt ${dmgMatch[1]} damage back to the caster!`);
        }
        return `Spell Redirect bounced ${spellCard.name} back!`;
      }
      default:
        return `${trap.name} countered ${spellCard.name}!`;
    }
  }

  checkCreatureDeaths() {
    for (const side of ['player', 'enemy']) {
      const actor = this.state[side];

      for (let i = actor.field.creatures.length - 1; i >= 0; i--) {
        const creature = actor.field.creatures[i];

        if (creature.currentHealth <= 0) {
          // Check for Eternal Rebirth (Phoenix)
          if (creature.ability === 'eternal_rebirth' && !creature.hasRevived) {
            creature.currentHealth = creature.maxHealth;
            creature.hasRevived = true;
            this.addLog(`${creature.name} was reborn from the ashes!`);
            continue;
          }

          // Creature dies - also add equipment to graveyard if present
          actor.field.creatures.splice(i, 1);
          actor.graveyard.push(creature.cardId);
          if (creature.equipment) {
            actor.graveyard.push(creature.equipment.id || creature.equipment);
            this.addLog(`${creature.equipment.name || 'Equipment'} was added to graveyard`);
          }
          this.addLog(`${creature.name} was destroyed`);

          // Void Emperor gains attack
          const voidEmperor = this.state[side === 'player' ? 'enemy' : 'player'].field.creatures
            .find(c => c.ability === 'consume');
          if (voidEmperor) {
            voidEmperor.currentAttack += 10;
            this.addLog(`Void Emperor gained +10 ATK!`);
          }
        }
      }
    }
  }

  checkGameOver() {
    if (this.state.player.hp <= 0) {
      this.state.gameOver = true;
      this.state.winner = 'enemy';
      this.addLog('You have been defeated!');
    } else if (this.state.enemy.hp <= 0) {
      this.state.gameOver = true;
      this.state.winner = 'player';
      this.addLog('Victory! You defeated your opponent!');
    }
  }

  checkRitualWin(side) {
    const actor = this.state[side];
    const ritualPieces = [
      'ritual_shard_creation',
      'ritual_shard_power',
      'ritual_shard_knowledge',
      'ritual_shard_spirit',
      'ritual_ancestral_awakening'
    ];

    return ritualPieces.every(piece => actor.hand.includes(piece));
  }

  endTurn() {
    const side = this.state.phase;
    const actor = this.state[side];

    // Apply end-of-turn effects
    actor.field.creatures.forEach(creature => {
      // Regenerate
      if (creature.ability === 'regenerate') {
        creature.currentHealth = Math.min(creature.maxHealth, creature.currentHealth + 5);
      }

      // Burning damage
      if (hasStatusEffect(creature, 'burning')) {
        creature.currentHealth -= 3;
      }

      // Poison damage
      if (hasStatusEffect(creature, 'poisoned')) {
        creature.currentHealth -= 2;
      }

      // Remove double strike flag
      removeStatusEffect(creature, 'double_strike_used');
    });

    // Check deaths from status effects
    this.checkCreatureDeaths();
    this.checkGameOver();

    if (this.state.gameOver) return;

    // Determine next turn
    let nextSide;
    if (this.state.extraTurn === side) {
      // Extra turn from Time Warp or Chronos
      nextSide = side;
      this.state.extraTurn = null;
      this.addLog(`${side === 'player' ? 'You take' : 'Enemy takes'} an extra turn!`);
    } else {
      nextSide = side === 'player' ? 'enemy' : 'player';
      if (nextSide === 'player') {
        this.state.turn++;
      }
    }

    const nextActor = this.state[nextSide];

    // Increase max energy (up to 10)
    if (nextActor.maxEnergy < 10) {
      nextActor.maxEnergy++;
    }

    // Refill energy
    nextActor.energy = nextActor.maxEnergy;

    // Draw a card
    this.drawCard(nextSide);

    // Check ritual win condition after drawing (rituals win when all 5 are in hand)
    if (this.checkRitualWin(nextSide)) {
      this.state.gameOver = true;
      this.state.winner = nextSide;
      this.addLog(`${nextSide === 'player' ? 'You' : 'Enemy'} assembled all Ritual pieces and won!`);
      return;
    }

    // Reset attack flags
    nextActor.field.creatures.forEach(c => {
      c.canAttack = true;
      c.hasAttacked = false;
    });

    this.state.phase = nextSide;

    // Dragon companion ability trigger at end of player's turn
    if (this.dragonCompanion && side === 'player') {
      const dragonResult = this.dragonCompanion.tryTriggerAbility(this.state);
      if (dragonResult) {
        this.addLog(`🐉 ${dragonResult.message}`);
        // Apply dragon effects (engine is sole applier)
        if (dragonResult.healAmount) {
          this.state.player.hp = Math.min(this.state.player.maxHp, this.state.player.hp + dragonResult.healAmount);
        }
        if (dragonResult.damage && dragonResult.targetId) {
          const target = this.findCreature(dragonResult.targetId);
          if (target) {
            target.currentHealth -= dragonResult.damage;
          }
        } else if (dragonResult.damage && dragonResult.targetHero) {
          this.state.enemy.hp -= dragonResult.damage;
        }
        if (dragonResult.shieldAmount) {
          this.state.player.dragonShield = dragonResult.shieldAmount;
        }
        this.checkCreatureDeaths();
        this.checkGameOver();
      }
      this.dragonCompanion.processTurnEnd();
    }

    this.addLog(`--- ${nextSide === 'player' ? 'Your' : "Enemy's"} Turn ${this.state.turn} ---`);
  }

  // Dragon active ability (for Adult stage)
  useDragonActiveAbility() {
    if (!this.dragonCompanion) return { success: false, message: 'No dragon companion' };
    if (!this.dragonCompanion.canUseActiveAbility()) return { success: false, message: 'Ability on cooldown' };

    const result = this.dragonCompanion.useActiveAbility(this.state);
    if (result) {
      this.addLog(`🐉 ${result.message}`);
      // Inferno Blast - 20 damage to all enemy creatures and enemy hero
      if (result.aoe && result.damage) {
        this.state.enemy.field.creatures.forEach(creature => {
          if (creature) creature.currentHealth -= result.damage;
        });
        this.state.enemy.hp -= result.damage;
        this.checkCreatureDeaths();
        this.checkGameOver();
      }
      return { success: true, ...result };
    }
    return { success: false, message: 'Ability failed' };
  }

  addLog(message) {
    this.state.log.push({
      message,
      timestamp: Date.now(),
      turn: this.state.turn
    });
  }

  getState() {
    // Deep copy to ensure React can properly detect changes
    return {
      ...this.state,
      player: {
        ...this.state.player,
        hand: [...this.state.player.hand],
        deck: [...this.state.player.deck],
        graveyard: [...this.state.player.graveyard],
        field: {
          creatures: this.state.player.field.creatures.map(c => c ? { ...c, statusEffects: [...(c.statusEffects || [])] } : null),
          traps: this.state.player.field.traps.map(t => t ? { ...t } : null)
        }
      },
      enemy: {
        ...this.state.enemy,
        hand: [...this.state.enemy.hand],
        deck: [...this.state.enemy.deck],
        graveyard: [...this.state.enemy.graveyard],
        field: {
          creatures: this.state.enemy.field.creatures.map(c => c ? { ...c, statusEffects: [...(c.statusEffects || [])] } : null),
          traps: this.state.enemy.field.traps.map(t => t ? { ...t } : null)
        }
      },
      log: [...this.state.log]
    };
  }
}

export default BattleEngine;
