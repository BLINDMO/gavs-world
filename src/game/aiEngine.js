/**
 * AI Engine - Smart card game AI with difficulty levels
 *
 * aiLevel 1: Random plays, random attacks (tutorial)
 * aiLevel 2: Basic priorities (play creatures first, attack weakest)
 * aiLevel 3: Strategic (consider board state, target threats)
 * aiLevel 4: Advanced (combo awareness, defensive play)
 * aiLevel 5: Expert (optimal plays, predicts player moves)
 */

import { CARDS } from '../data/cards';

// Card evaluation scores (higher = better to play)
const CARD_TYPE_PRIORITY = {
  creature: 10,
  spell: 8,
  trap: 6,
  equipment: 4,
  ritual: 0 // Don't play rituals - hold them
};

/**
 * Evaluate how good a card is to play right now
 */
function evaluateCard(card, gameState, side) {
  const myField = gameState[side].field;
  const enemyField = side === 'enemy' ? gameState.player.field : gameState.enemy.field;
  const myHp = gameState[side].hp;
  const enemyHp = side === 'enemy' ? gameState.player.hp : gameState.enemy.hp;

  let score = CARD_TYPE_PRIORITY[card.type] || 0;

  // Efficiency: higher stats per cost = better
  if (card.type === 'creature') {
    const statTotal = (card.attack || 0) + (card.health || 0);
    score += statTotal / (card.cost || 1) * 0.5;

    // Bonus for creatures when field is empty
    if (myField.creatures.length === 0) score += 15;

    // Bonus for taunt when low HP
    if (card.ability === 'taunt' && myHp < 40) score += 10;

    // Bonus for charge (immediate value)
    if (card.ability === 'charge') score += 5;

    // Bonus for lifesteal when low HP
    if (card.ability === 'lifesteal' && myHp < 50) score += 8;
  }

  if (card.type === 'spell') {
    // Damage spells are better when enemy has creatures
    if (card.ability?.includes('damage') && enemyField.creatures.length > 0) {
      score += 10;
    }
    // Healing is better when low HP
    if (card.ability?.includes('heal') && myHp < 50) {
      score += 15;
    }
    // AOE is better against multiple enemies
    if (card.ability?.includes('aoe') && enemyField.creatures.length >= 2) {
      score += 12;
    }
    // Board clear (destroy_all) when outnumbered
    if (card.ability === 'destroy_all' && enemyField.creatures.length > myField.creatures.length) {
      score += 20;
    }
  }

  if (card.type === 'trap') {
    // Traps are better when we have fewer creatures (defensive)
    if (myField.creatures.length < enemyField.creatures.length) {
      score += 8;
    }
  }

  if (card.type === 'equipment') {
    // Equipment is useless without creatures
    if (myField.creatures.length === 0) return -100;
    score += 5;
  }

  return score;
}

/**
 * Choose best spell target
 */
function chooseSpellTarget(card, gameState, side) {
  const enemySide = side === 'enemy' ? 'player' : 'enemy';
  const enemyCreatures = gameState[enemySide].field.creatures;
  const myCreatures = gameState[side].field.creatures;

  const damageAbilities = [
    'damage_18', 'damage_20', 'damage_30', 'damage_32', 'damage_35', 'damage_60', 'damage_70',
    'debuff_10_10', 'silence', 'polymorph', 'banish', 'mind_control'
  ];
  const buffAbilities = ['buff_10_10', 'heal_creature'];

  if (damageAbilities.includes(card.ability)) {
    if (enemyCreatures.length === 0) return null;

    // Target highest attack creature (biggest threat) - use currentAttack for field creatures
    const sorted = [...enemyCreatures].sort((a, b) => (b.currentAttack || b.attack) - (a.currentAttack || a.attack));
    return sorted[0].instanceId;
  }

  if (buffAbilities.includes(card.ability)) {
    if (myCreatures.length === 0) return null;

    // Buff the creature with highest attack (maximize damage) - use currentAttack for field creatures
    const sorted = [...myCreatures].sort((a, b) => (b.currentAttack || b.attack) - (a.currentAttack || a.attack));
    return sorted[0].instanceId;
  }

  // Copy spell - copy their best creature
  if (card.ability === 'copy') {
    const allCreatures = [...enemyCreatures, ...myCreatures];
    if (allCreatures.length === 0) return null;
    const sorted = allCreatures.sort((a, b) =>
      ((b.currentAttack || b.attack) + (b.currentHealth || b.health)) -
      ((a.currentAttack || a.attack) + (a.currentHealth || a.health))
    );
    return sorted[0].instanceId;
  }

  return null;
}

/**
 * Choose best attack target
 */
function chooseAttackTarget(attacker, gameState, side, aiLevel) {
  const enemySide = side === 'enemy' ? 'player' : 'enemy';
  const enemyCreatures = gameState[enemySide].field.creatures;
  const enemyHp = gameState[enemySide].hp;
  const attackerPower = attacker.currentAttack || attacker.attack;

  // Check for taunt creatures first
  const tauntCreatures = enemyCreatures.filter(c => c.ability === 'taunt');
  if (tauntCreatures.length > 0) {
    // Must attack taunt - pick lowest health taunt
    const sorted = [...tauntCreatures].sort((a, b) => (a.currentHealth || a.health) - (b.currentHealth || b.health));
    return sorted[0].instanceId;
  }

  // Level 1: Random target
  if (aiLevel <= 1) {
    if (enemyCreatures.length === 0 || Math.random() < 0.5) {
      return null; // Attack hero
    }
    return enemyCreatures[Math.floor(Math.random() * enemyCreatures.length)].instanceId;
  }

  // Level 2+: Strategic targeting

  // If we can kill the hero, go for it
  if (attackerPower >= enemyHp) {
    return null; // Attack hero for lethal
  }

  // If no creatures, attack hero
  if (enemyCreatures.length === 0) {
    return null;
  }

  // Level 2: Attack lowest health creature (secure kills)
  if (aiLevel === 2) {
    const sorted = [...enemyCreatures].sort((a, b) => (a.currentHealth || a.health) - (b.currentHealth || b.health));
    const lowestHp = sorted[0].currentHealth || sorted[0].health;
    const highestAtk = sorted[0].currentAttack || sorted[0].attack;
    // Only attack creature if we can kill it or it's a big threat
    if (lowestHp <= attackerPower || highestAtk >= 30) {
      return sorted[0].instanceId;
    }
    return null; // Otherwise attack hero
  }

  // Level 3+: Evaluate threats
  const threats = enemyCreatures.map(c => {
    const cAtk = c.currentAttack || c.attack;
    const cHp = c.currentHealth || c.health;
    return {
      creature: c,
      threat: cAtk * 2 + (c.ability === 'lifesteal' ? 20 : 0) + (c.ability === 'double_strike' ? 30 : 0),
      canKill: cHp <= attackerPower
    };
  });

  // Prioritize kills we can secure
  const canKill = threats.filter(t => t.canKill).sort((a, b) => b.threat - a.threat);
  if (canKill.length > 0) {
    return canKill[0].creature.instanceId;
  }

  // Level 4+: Consider if attacking hero is better
  if (aiLevel >= 4) {
    // If enemy has low HP and we have multiple attackers, go face
    if (enemyHp < 30) {
      return null;
    }
  }

  // Level 5: Trade with highest threat
  if (aiLevel >= 5) {
    const highestThreat = [...threats].sort((a, b) => b.threat - a.threat)[0];
    if (highestThreat && highestThreat.threat > 40) {
      return highestThreat.creature.instanceId;
    }
  }

  // Default: attack hero
  return null;
}

/**
 * Get AI decisions for a turn
 * Returns { cardsToPlay: [{handIndex, target}], attacks: [{attackerId, targetId}] }
 */
export function getAIDecisions(engine, aiLevel = 3) {
  const state = engine.getState();
  if (state.phase !== 'enemy' || state.gameOver) return null;

  const decisions = {
    cardsToPlay: [],
    attacks: []
  };

  // Simulate card plays
  let simulatedEnergy = state.enemy.energy;
  let simulatedCreatures = state.enemy.field.creatures.length;
  let simulatedTraps = state.enemy.field.traps.length;
  const playedIndices = new Set();

  // Evaluate all cards in hand
  const hand = state.enemy.hand.map((cardId, index) => ({
    cardId,
    index,
    card: CARDS[cardId],
    score: CARDS[cardId] ? evaluateCard(CARDS[cardId], state, 'enemy') : -1000
  })).filter(c => c.card);

  // Sort by score (best first) - but add randomness for lower AI levels
  hand.sort((a, b) => {
    const randomFactor = (5 - aiLevel) * 3; // More randomness at lower levels
    return (b.score + Math.random() * randomFactor) - (a.score + Math.random() * randomFactor);
  });

  // Decide which cards to play
  for (const { card, index, cardId } of hand) {
    if (playedIndices.has(index)) continue;
    if (card.cost > simulatedEnergy) continue;

    // Check field limits
    if (card.type === 'creature' && simulatedCreatures >= 3) continue;
    if (card.type === 'trap' && simulatedTraps >= 2) continue;
    if (card.type === 'ritual') continue; // Never play rituals

    // Equipment needs a target
    if (card.type === 'equipment' && simulatedCreatures === 0) continue;

    // Spell targeting
    let target = null;
    if (card.type === 'spell') {
      target = chooseSpellTarget(card, state, 'enemy');
      // Skip targeted spells with no valid target
      const needsTarget = ['damage_18', 'damage_20', 'damage_30', 'damage_32', 'damage_35',
        'damage_60', 'damage_70', 'debuff_10_10', 'silence', 'polymorph', 'banish',
        'mind_control', 'buff_10_10', 'copy'].includes(card.ability);
      if (needsTarget && !target) continue;
    }

    if (card.type === 'equipment') {
      // Equip to strongest creature
      const sorted = [...state.enemy.field.creatures].sort((a, b) =>
        (b.currentAttack || b.attack) - (a.currentAttack || a.attack)
      );
      target = sorted[0]?.instanceId;
      if (!target) continue;
    }

    // AI level affects whether we play optimally
    // Lower levels might skip good plays randomly
    if (aiLevel < 3 && Math.random() < (3 - aiLevel) * 0.15) {
      continue; // Skip this card randomly
    }

    decisions.cardsToPlay.push({ handIndex: index, target });
    playedIndices.add(index);
    simulatedEnergy -= card.cost;

    if (card.type === 'creature') simulatedCreatures++;
    if (card.type === 'trap') simulatedTraps++;
  }

  // Get attack decisions
  const creatures = state.enemy.field.creatures.filter(c => c.canAttack && !c.hasAttacked);

  for (const creature of creatures) {
    const targetId = chooseAttackTarget(creature, state, 'enemy', aiLevel);
    decisions.attacks.push({ attackerId: creature.instanceId, targetId });
  }

  return decisions;
}

/**
 * Execute AI turn with delays for animation
 */
export function executeAITurn(engine, aiLevel, callbacks = {}) {
  const { onCardPlay, onAttack, onComplete } = callbacks;

  const decisions = getAIDecisions(engine, aiLevel);
  if (!decisions) {
    onComplete?.();
    return;
  }

  let delay = 0;
  const CARD_DELAY = 800;
  const ATTACK_DELAY = 600;

  // Schedule card plays
  // Play cards in reverse order of hand indices to avoid index shifting issues
  // When we remove card at index 5, then card at index 3 is still at index 3
  // But if we remove card at index 3 first, card at index 5 becomes index 4
  const sortedPlays = [...decisions.cardsToPlay].sort((a, b) => b.handIndex - a.handIndex);

  for (const play of sortedPlays) {
    ((idx, target, d) => {
      setTimeout(() => {
        const state = engine.getState();
        if (state.gameOver) return;
        engine.playCard('enemy', idx, null, target);
        onCardPlay?.();
      }, d);
    })(play.handIndex, play.target, delay);
    delay += CARD_DELAY;
  }

  // Schedule attacks after cards
  for (const attack of decisions.attacks) {
    ((atk) => {
      setTimeout(() => {
        const state = engine.getState();
        if (state.gameOver) return;
        engine.attack(atk.attackerId, atk.targetId);
        onAttack?.();
      }, delay);
    })(attack);
    delay += ATTACK_DELAY;
  }

  // End turn after all actions
  setTimeout(() => {
    const state = engine.getState();
    if (!state.gameOver) {
      engine.endTurn();
    }
    onComplete?.();
  }, delay + 300);
}

export default { getAIDecisions, executeAITurn };
