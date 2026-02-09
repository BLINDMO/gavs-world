import React from 'react';
import GameCard from './GameCard';
import './CardSlot.css';

function CardSlot({
  card = null,
  slotType = 'creature', // 'creature' or 'trap'
  side = 'player', // 'player' or 'enemy'
  onClick,
  onCardClick,
  isValidTarget = false,
  isAttackTarget = false,
  isEmpty = true
}) {
  if (card) {
    return (
      <div
        className={`card-slot card-slot-${slotType} ${isValidTarget ? 'valid-target' : ''} ${isAttackTarget ? 'attack-target' : ''}`}
        onClick={onClick}
      >
        <GameCard
          card={card}
          onClick={onCardClick}
          currentHealth={card.currentHealth}
          currentAttack={card.currentAttack}
          statusEffects={card.statusEffects || []}
          faceDown={card.isFaceDown && side === 'enemy'}
          size={slotType === 'trap' ? 'small' : 'normal'}
        />
      </div>
    );
  }

  return (
    <div
      className={`card-slot card-slot-${slotType} card-slot-empty ${isValidTarget ? 'valid-target' : ''}`}
      onClick={onClick}
    >
      <div className="slot-label">
        {slotType === 'creature' ? 'CREATURE' : 'TRAP'}
      </div>
    </div>
  );
}

export default CardSlot;
