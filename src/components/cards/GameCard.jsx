import React, { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CARDS } from '../../data/cards';
import './GameCard.css';

// Ability descriptions for tooltips
const ABILITY_DESCRIPTIONS = {
  taunt: 'Taunt - Enemies must attack this creature first',
  flying: 'Flying - Can bypass non-flying taunts',
  divine_shield: 'Divine Shield - Blocks first damage taken',
  stealth: 'Stealth - Cannot be targeted until it attacks',
  charge: 'Charge - Can attack immediately when summoned',
  double_strike: 'Double Strike - Attacks twice each turn',
  lifesteal: 'Lifesteal - Heals hero for damage dealt',
  poisonous: 'Poisonous - Destroys any creature it damages',
  regenerate: 'Regenerate - Heals at start of each turn',
  enrage: 'Enrage - Gains bonus attack when damaged',
  deathrattle: 'Deathrattle - Triggers effect when destroyed',
  battlecry: 'Battlecry - Triggers effect when summoned',
  buff_aura: 'Aura - Boosts nearby allied creatures',
  heal_10: 'Heals your hero for 10 HP',
  heal_15: 'Heals your hero for 15 HP',
  heal_25: 'Heals your hero for 25 HP',
  heal_60: 'Heals your hero for 60 HP',
  damage_18: 'Deals 18 damage to a target',
  damage_20: 'Deals 20 damage to a target',
  damage_30: 'Deals 30 damage to a target',
  damage_32: 'Deals 32 damage to a target',
  damage_35: 'Deals 35 damage to a target',
  damage_70: 'Deals 70 damage to a target',
  aoe_18: 'Deals 18 damage to all enemies',
  aoe_25: 'Deals 25 damage to all enemies',
  aoe_30: 'Deals 30 damage to all enemies',
  aoe_30_freeze: 'Deals 30 damage and freezes all enemies',
  draw_2: 'Draw 2 cards',
  draw_3: 'Draw 3 cards',
  energy_2: 'Gain 2 energy this turn',
  silence: 'Remove all abilities from a creature',
  polymorph: 'Transform a creature into a 1/1',
  mind_control: 'Take control of an enemy creature',
  ritual_piece: 'Ritual - Collect all 5 pieces to win instantly'
};

function GameCard({
  cardId,
  card = null,
  onClick,
  onDoubleClick,
  selected = false,
  disabled = false,
  faceDown = false,
  showStats = true,
  size = 'normal',
  inHand = false,
  currentHealth,
  currentAttack,
  statusEffects = [],
  isPlayable = false,
  canAttack = false,
  isHolo = false
}) {
  const [isHovered, setIsHovered] = useState(false);
  const [previewPos, setPreviewPos] = useState({ x: 0, y: 0 });
  const cardRef = useRef(null);
  const cardData = card || CARDS[cardId];

  if (!cardData) {
    return (
      <div className={`game-card game-card-${size} card-empty`}>
        <span>?</span>
      </div>
    );
  }

  if (faceDown) {
    return (
      <div className={`game-card game-card-${size} card-face-down`} onClick={onClick}>
        <div className="card-back">
          <div className="card-back-design">
            <div className="card-back-inner">
              <span>GW</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const rarityClass = `rarity-${cardData.rarity}`;
  const typeClass = `type-${cardData.type}`;
  const displayHealth = currentHealth !== undefined ? currentHealth : cardData.health;
  const displayAttack = currentAttack !== undefined ? currentAttack : cardData.attack;
  const isCreature = cardData.type === 'creature';
  const isDamaged = currentHealth !== undefined && currentHealth < cardData.health;
  const isBuffed = currentAttack !== undefined && currentAttack > cardData.attack;
  const abilityDesc = cardData.ability ? ABILITY_DESCRIPTIONS[cardData.ability] : null;

  // Calculate preview position
  const handleMouseEnter = () => {
    setIsHovered(true);
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect();
      const pw = 320, ph = 450;
      let x = rect.right + 16;
      let y = rect.top + (rect.height / 2) - (ph / 2);
      if (x + pw > window.innerWidth - 16) x = rect.left - pw - 16;
      if (y < 16) y = 16;
      if (y + ph > window.innerHeight - 16) y = window.innerHeight - ph - 16;
      setPreviewPos({ x, y });
    }
  };

  return (
    <div
      className={`game-card game-card-${size} ${rarityClass} ${typeClass} ${selected ? 'selected' : ''} ${disabled ? 'disabled' : ''} ${inHand ? 'in-hand' : ''} ${isHolo ? 'holographic' : ''} ${isPlayable ? 'playable' : ''} ${canAttack ? 'can-attack' : ''}`}
      onClick={disabled ? undefined : onClick}
      onDoubleClick={disabled ? undefined : onDoubleClick}
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Full art background */}
      <div className="card-art-full">
        {cardData.art ? (
          <img
            src={cardData.art}
            alt={cardData.name}
            className="card-art-image"
            onError={(e) => {
              e.target.style.display = 'none';
              if (e.target.nextSibling) e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        <div className="card-art-fallback" style={{ display: cardData.art ? 'none' : 'flex' }}>
          <span className="fallback-type">{cardData.type}</span>
        </div>
      </div>

      {/* Gradient overlay for text readability */}
      <div className="card-gradient-overlay"></div>

      {/* Holographic effect */}
      {isHolo && <div className="holo-overlay"><div className="holo-shimmer"></div></div>}

      {/* Rarity frame glow */}
      <div className="card-frame-glow"></div>

      {/* Cost orb */}
      <div className="card-cost-orb">
        <span>{cardData.cost}</span>
      </div>

      {/* Card info at bottom */}
      <div className="card-bottom-info">
        <div className="card-name-bar">
          <span className="card-name-text">{cardData.name}</span>
        </div>

        {cardData.abilityText && size !== 'small' && (
          <div className="card-ability-bar">
            <span>{cardData.abilityText}</span>
          </div>
        )}

        {/* Stats for creatures/equipment */}
        {showStats && (isCreature || cardData.type === 'equipment') && (
          <div className="card-stats-bar">
            {(cardData.attack > 0 || displayAttack > 0) && (
              <div className={`stat-badge attack ${isBuffed ? 'buffed' : ''}`}>
                <span className="stat-icon">⚔</span>
                <span className="stat-value">{displayAttack}</span>
              </div>
            )}
            {(cardData.health > 0 || displayHealth > 0) && (
              <div className={`stat-badge health ${isDamaged ? 'damaged' : ''}`}>
                <span className="stat-value">{displayHealth}</span>
                <span className="stat-icon">♥</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Type badge */}
      <div className="card-type-badge">
        {cardData.type.charAt(0).toUpperCase()}
      </div>

      {/* Status effects */}
      {statusEffects.length > 0 && (
        <div className="card-status-effects">
          {statusEffects.some(s => s === 'burning' || s?.type === 'burning') && <span className="status-icon burning">🔥</span>}
          {statusEffects.some(s => s === 'poisoned' || s?.type === 'poisoned') && <span className="status-icon poisoned">☠️</span>}
          {statusEffects.some(s => s === 'frozen' || s?.type === 'frozen') && <span className="status-icon frozen">❄️</span>}
          {statusEffects.some(s => s === 'stunned' || s?.type === 'stunned') && <span className="status-icon stunned">⚡</span>}
        </div>
      )}

      {/* Selection glow */}
      {selected && <div className="card-selection-glow" />}

      {/* Playable/Attack indicator */}
      {(isPlayable || canAttack) && <div className="card-action-glow" />}

      {/* Large Hover Preview */}
      {isHovered && !faceDown && typeof document !== 'undefined' && document.body && createPortal(
        <div className="card-preview-large" style={{ left: previewPos.x, top: previewPos.y }}>
          <div className={`preview-card ${rarityClass} ${typeClass}`}>
            {/* Full art */}
            <div className="preview-art">
              {cardData.art ? (
                <img src={cardData.art} alt={cardData.name} onError={(e) => { e.target.style.display = 'none'; }} />
              ) : (
                <div className="preview-art-fallback">{cardData.type.toUpperCase()}</div>
              )}
            </div>

            {/* Gradient overlay */}
            <div className="preview-gradient"></div>

            {/* Cost */}
            <div className="preview-cost">{cardData.cost}</div>

            {/* Card info */}
            <div className="preview-info">
              <div className="preview-name">{cardData.name}</div>
              <div className="preview-type-row">
                <span className="preview-type">{cardData.type}</span>
                <span className="preview-rarity">{cardData.rarity}</span>
              </div>

              {cardData.abilityText && (
                <div className="preview-ability">{cardData.abilityText}</div>
              )}

              {abilityDesc && (
                <div className="preview-ability-desc">{abilityDesc}</div>
              )}

              {/* Stats */}
              {showStats && (isCreature || cardData.type === 'equipment') && (
                <div className="preview-stats">
                  <div className="preview-stat attack">
                    <span className="preview-stat-label">ATK</span>
                    <span className="preview-stat-value">{displayAttack}</span>
                  </div>
                  <div className={`preview-stat health ${isDamaged ? 'damaged' : ''}`}>
                    <span className="preview-stat-label">HP</span>
                    <span className="preview-stat-value">{displayHealth}</span>
                  </div>
                </div>
              )}
            </div>

            {/* Rarity border glow */}
            <div className="preview-border-glow"></div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

export default GameCard;
