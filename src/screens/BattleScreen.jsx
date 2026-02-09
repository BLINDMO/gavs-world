import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, PLAYER_AVATARS } from '../stores/gameStore';
import { BattleEngine } from '../game/battleEngine';
import { executeAITurn } from '../game/aiEngine';
import { ENEMIES } from '../data/enemies';
import { CARDS } from '../data/cards';
import { initAudio, playSound } from '../utils/audioManager';
import GameCard from '../components/cards/GameCard';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { useScale } from '../components/ui/ScaleWrapper';
import './BattleScreen.css';

const ARENA_BACKGROUNDS = {
  training_dummy: '/assets/backgrounds/arena_default.png',
  forest_guardian: '/assets/backgrounds/arena_forest.png',
  fire_mage: '/assets/backgrounds/arena_fire.png',
  shadow_lord: '/assets/backgrounds/arena_shadow.png',
  storm_king: '/assets/backgrounds/arena_sky.png',
  dragon_emperor: '/assets/backgrounds/arena_volcano.png',
  void_master: '/assets/backgrounds/arena_void.png'
};

const DICE_FACES = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

function BattleScreen() {
  const { enemyId = 'training_dummy' } = useParams();
  const navigate = useNavigate();
  const { deck, dragon, playerName, playerAvatar, endBattle, addCoins, addXP, addDragonXP, unlockArena } = useGameStore();
  const currentAvatar = PLAYER_AVATARS.find(a => a.id === playerAvatar) || PLAYER_AVATARS[0];
  const { scale } = useScale();

  const [engine, setEngine] = useState(null);
  const [gameState, setGameState] = useState(null);
  const [selectedCard, setSelectedCard] = useState(null);
  const [selectedAttacker, setSelectedAttacker] = useState(null);
  const [targetingMode, setTargetingMode] = useState(null);
  const [showResult, setShowResult] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const [showDiceRoll, setShowDiceRoll] = useState(true);
  const [diceRolling, setDiceRolling] = useState(false);
  const [playerDice, setPlayerDice] = useState(0);
  const [enemyDice, setEnemyDice] = useState(0);
  const [diceResult, setDiceResult] = useState(null);
  const [battleStarted, setBattleStarted] = useState(false);
  const [showForfeitConfirm, setShowForfeitConfirm] = useState(false);
  const [showAttackWarning, setShowAttackWarning] = useState(false);
  const [draggingCard, setDraggingCard] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const battlefieldRef = useRef(null);

  const aiTimeoutRef = useRef(null);
  const enemy = ENEMIES[enemyId];
  const arenaBackground = ARENA_BACKGROUNDS[enemyId] || ARENA_BACKGROUNDS.training_dummy;

  useEffect(() => {
    const handleInteraction = () => {
      initAudio();
      document.removeEventListener('click', handleInteraction);
    };
    document.addEventListener('click', handleInteraction);
    return () => document.removeEventListener('click', handleInteraction);
  }, []);

  useEffect(() => {
    return () => {
      if (aiTimeoutRef.current) clearTimeout(aiTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (gameState?.gameOver && !showResult) {
      setShowResult(true);
      playSound(gameState.winner === 'player' ? 'victory' : 'defeat');
    }
  }, [gameState?.gameOver, showResult]);

  const refreshState = useCallback(() => {
    if (engine) setGameState(engine.getState());
  }, [engine]);

  const startDiceRoll = () => {
    setDiceRolling(true);
    playSound('cardPlay');
    let rollCount = 0;
    const rollInterval = setInterval(() => {
      setPlayerDice(Math.floor(Math.random() * 6));
      setEnemyDice(Math.floor(Math.random() * 6));
      rollCount++;
      if (rollCount >= 20) {
        clearInterval(rollInterval);
        const finalPlayer = Math.floor(Math.random() * 6) + 1;
        const finalEnemy = Math.floor(Math.random() * 6) + 1;
        setPlayerDice(finalPlayer - 1);
        setEnemyDice(finalEnemy - 1);
        const playerFirst = finalPlayer >= finalEnemy;
        setDiceResult(playerFirst ? 'player' : 'enemy');
        setTimeout(() => initializeBattle(playerFirst), 1500);
      }
    }, 100);
  };

  const initializeBattle = (playerFirst) => {
    if (enemy) {
      const newEngine = new BattleEngine(deck, enemy.deck, 100, enemy.hp, dragon);
      setEngine(newEngine);
      if (!playerFirst) newEngine.state.phase = 'enemy';
      setGameState(newEngine.getState());
      setBattleStarted(true);
      setShowDiceRoll(false);
      playSound('turnStart');
      if (!playerFirst) {
        setIsProcessing(true);
        setTimeout(() => runAITurn(newEngine), 1000);
      }
    }
  };

  const clearSelections = () => {
    setSelectedCard(null);
    setSelectedAttacker(null);
    setTargetingMode(null);
  };

  const handleCardSelect = (handIndex) => {
    if (!gameState || gameState.phase !== 'player' || gameState.gameOver || isProcessing) return;
    const cardId = gameState.player.hand[handIndex];
    const card = CARDS[cardId];
    if (selectedCard === handIndex) { clearSelections(); return; }

    // Check if we have enough energy
    if (card && gameState.player.energy < card.cost) {
      playSound('error');
      return;
    }

    setSelectedCard(handIndex);
    setSelectedAttacker(null);
    if (card) {
      if (card.type === 'spell') {
        // Spells that need a target creature
        const needsCreatureTarget = ['damage_18', 'damage_20', 'damage_30', 'damage_32', 'damage_35', 'damage_60', 'damage_70',
          'buff_10_10', 'debuff_10_10', 'silence', 'polymorph', 'banish', 'mind_control', 'copy'].includes(card.ability);
        const friendlyTarget = ['buff_10_10'].includes(card.ability);

        if (needsCreatureTarget) {
          setTargetingMode(friendlyTarget ? 'spell_friendly' : 'spell_enemy');
        } else {
          // Spell doesn't need a target - play immediately (e.g., draw cards, heal hero, damage hero)
          const result = engine.playCard('player', handIndex, null, null);
          if (result.success) {
            playSound('spell');
            clearSelections();
            refreshState();
          } else {
            playSound('error');
            clearSelections();
          }
        }
      } else if (card.type === 'equipment') {
        setTargetingMode('equipment');
      } else {
        setTargetingMode(null);
      }
    }
  };

  const handlePlayCard = (targetSlot = null, targetCardId = null) => {
    if (!engine || selectedCard === null) return;
    const cardId = gameState.player.hand[selectedCard];
    const card = CARDS[cardId];
    const result = engine.playCard('player', selectedCard, targetSlot, targetCardId);
    if (result.success) {
      if (card?.type === 'spell') playSound('spell');
      else if (card?.type === 'trap') playSound('trap');
      else playSound('cardPlay');
      clearSelections();
      refreshState();
    } else {
      playSound('error');
    }
  };

  const handleCreatureSelect = (instanceId, side) => {
    if (!gameState || gameState.gameOver || isProcessing) return;
    if (targetingMode && selectedCard !== null) {
      if ((targetingMode === 'spell_enemy' && side === 'enemy') ||
          (targetingMode === 'spell_friendly' && side === 'player') ||
          (targetingMode === 'equipment' && side === 'player')) {
        handlePlayCard(null, instanceId);
        return;
      }
    }
    if (side === 'player' && gameState.phase === 'player') {
      const creature = gameState.player.field.creatures.find(c => c.instanceId === instanceId);
      if (creature && creature.canAttack && !creature.hasAttacked) {
        setSelectedAttacker(instanceId);
        setSelectedCard(null);
        setTargetingMode(null);
      }
    } else if (side === 'enemy' && selectedAttacker) {
      const result = engine.attack(selectedAttacker, instanceId);
      if (result.success) {
        playSound('attack');
        setSelectedAttacker(null);
        refreshState();
      }
    }
  };

  const handleAttackHero = () => {
    if (!engine || !selectedAttacker) return;
    const result = engine.attack(selectedAttacker, null);
    if (result.success) {
      playSound('attack');
      playSound('damage');
      setSelectedAttacker(null);
      refreshState();
    }
  };

  const handleDragonAbility = () => {
    if (!engine || isProcessing) return;
    const result = engine.useDragonActiveAbility();
    if (result.success) refreshState();
  };

  // Mouse-based drag system for cards
  const handleCardMouseDown = (e, handIndex) => {
    if (!gameState || gameState.phase !== 'player' || gameState.gameOver || isProcessing) return;
    const cardId = gameState.player.hand[handIndex];
    const card = CARDS[cardId];
    if (!card || gameState.player.energy < card.cost) return;
    // Only allow dragging creatures and traps
    if (card.type !== 'creature' && card.type !== 'trap') return;

    e.preventDefault();
    clearSelections();

    // Get position relative to the scaled container
    const rect = battlefieldRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    setDraggingCard({ handIndex, card, cardId });
    setDragPosition({ x, y });
  };

  const handleMouseMove = useCallback((e) => {
    if (!draggingCard || !battlefieldRef.current) return;

    const rect = battlefieldRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / scale;
    const y = (e.clientY - rect.top) / scale;

    setDragPosition({ x, y });
  }, [draggingCard, scale]);

  const handleMouseUp = useCallback((e) => {
    if (!draggingCard) return;

    // Check if we're over a valid drop target
    if (dropTarget && engine) {
      const { handIndex, card } = draggingCard;
      const result = engine.playCard('player', handIndex, dropTarget.index, null);
      if (result.success) {
        if (card.type === 'trap') playSound('trap');
        else playSound('cardPlay');
        refreshState();
      } else {
        playSound('error');
      }
    }

    setDraggingCard(null);
    setDropTarget(null);
  }, [draggingCard, dropTarget, engine, refreshState]);

  // Add/remove global mouse listeners when dragging
  useEffect(() => {
    if (draggingCard) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [draggingCard, handleMouseMove, handleMouseUp]);

  const handleSlotMouseEnter = (slotType, slotIndex, isOccupied) => {
    if (!draggingCard) return;
    const card = draggingCard.card;
    let canDrop = false;
    if (slotType === 'creature' && card.type === 'creature' && !isOccupied) canDrop = true;
    if (slotType === 'trap' && card.type === 'trap' && !isOccupied) canDrop = true;
    if (canDrop) {
      setDropTarget({ type: slotType, index: slotIndex });
    }
  };

  const handleSlotMouseLeave = () => {
    setDropTarget(null);
  };

  const getCreaturesWithUnusedAttacks = () => {
    if (!gameState) return [];
    return gameState.player.field.creatures.filter(c => c && c.canAttack && !c.hasAttacked);
  };

  const handleEndTurn = (forceEnd = false) => {
    if (!engine || gameState.phase !== 'player' || gameState.gameOver || isProcessing) return;

    // Check for creatures that can still attack
    const unusedAttackers = getCreaturesWithUnusedAttacks();
    if (unusedAttackers.length > 0 && !forceEnd) {
      setShowAttackWarning(true);
      return;
    }

    setShowAttackWarning(false);
    setIsProcessing(true);
    engine.endTurn();
    clearSelections();
    refreshState();
    aiTimeoutRef.current = setTimeout(() => runAITurn(), 800);
  };

  const confirmEndTurn = () => {
    setShowAttackWarning(false);
    handleEndTurn(true);
  };

  const runAITurn = (engineInstance = null) => {
    const eng = engineInstance || engine;
    if (!eng) { setIsProcessing(false); return; }
    const state = eng.getState();
    if (state.phase !== 'enemy' || state.gameOver) { setIsProcessing(false); return; }
    const aiLevel = enemy?.aiLevel || 3;
    executeAITurn(eng, aiLevel, {
      onCardPlay: () => setGameState(eng.getState()),
      onAttack: () => setGameState(eng.getState()),
      onComplete: () => {
        setGameState(eng.getState());
        setIsProcessing(false);
        if (!eng.getState().gameOver) {
          playSound('turnStart');
          playSound('energyGain');
        }
      }
    });
  };

  const handleCloseResult = () => {
    const won = gameState?.winner === 'player';
    if (won) {
      addCoins(enemy.rewards.coins);
      addXP(enemy.rewards.xp);
      addDragonXP(25);
      const arenaOrder = ['training_dummy', 'forest_guardian', 'fire_mage', 'shadow_lord', 'storm_king', 'dragon_emperor', 'void_master'];
      const currentIndex = arenaOrder.indexOf(enemyId);
      if (currentIndex < arenaOrder.length - 1) unlockArena(arenaOrder[currentIndex + 1]);
    }
    endBattle(won, {});
    navigate('/');
  };

  const handleForfeit = () => {
    endBattle(false, {});
    navigate('/');
  };

  if (!enemy) {
    return (
      <div className="battle-screen">
        <div className="battle-loading">
          <p>Enemy not found</p>
          <Button variant="secondary" onClick={() => navigate('/')}>BACK TO HUB</Button>
        </div>
      </div>
    );
  }

  // Dice roll screen
  if (showDiceRoll) {
    return (
      <div className="battle-screen" style={{ '--arena-bg': `url(${arenaBackground})` }}>
        <div className="arena-backdrop" />
        <button className="back-home-btn" onClick={() => navigate('/')}>
          ← Back
        </button>
        <div className="dice-screen">
          <motion.div className="dice-container" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
            <h2 className="dice-title">WHO GOES FIRST?</h2>
            <div className="dice-matchup">
              <div className="dice-side">
                <div className="dice-portrait player">
                  <img src={currentAvatar.path} alt={playerName} onError={(e) => e.target.style.display = 'none'} />
                </div>
                <span className="dice-name">{playerName}</span>
                <motion.div className={`dice-value ${diceResult === 'player' ? 'winner' : ''}`}
                  animate={diceRolling ? { rotateX: [0, 360] } : {}}
                  transition={{ duration: 0.2, repeat: diceRolling ? Infinity : 0 }}>
                  {DICE_FACES[playerDice]}
                </motion.div>
              </div>
              <span className="dice-vs">VS</span>
              <div className="dice-side">
                <div className="dice-portrait enemy">
                  <img src={enemy.avatar} alt={enemy.name} onError={(e) => e.target.style.display = 'none'} />
                </div>
                <span className="dice-name">{enemy.name}</span>
                <motion.div className={`dice-value ${diceResult === 'enemy' ? 'winner' : ''}`}
                  animate={diceRolling ? { rotateX: [0, -360] } : {}}
                  transition={{ duration: 0.2, repeat: diceRolling ? Infinity : 0 }}>
                  {DICE_FACES[enemyDice]}
                </motion.div>
              </div>
            </div>
            {diceResult && (
              <motion.p className="dice-result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {diceResult === 'player' ? 'You go first!' : 'Enemy goes first!'}
              </motion.p>
            )}
            {!diceRolling && !diceResult && (
              <motion.button className="dice-btn" onClick={startDiceRoll} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                ROLL DICE
              </motion.button>
            )}
          </motion.div>
        </div>
      </div>
    );
  }

  if (!gameState) {
    return (
      <div className="battle-screen">
        <div className="battle-loading">
          <div className="spinner" />
          <p>Preparing Battle...</p>
        </div>
      </div>
    );
  }

  const isPlayerTurn = gameState.phase === 'player' && !isProcessing;
  const playerCreatures = gameState.player.field.creatures;
  const playerTraps = gameState.player.field.traps;
  const enemyCreatures = gameState.enemy.field.creatures;
  const enemyTraps = gameState.enemy.field.traps;
  const selectedCardData = selectedCard !== null ? CARDS[gameState.player.hand[selectedCard]] : null;
  const canUseDragonAbility = engine?.dragonCompanion?.canUseActiveAbility() && isPlayerTurn;

  return (
    <div className="battle-screen" style={{ '--arena-bg': `url(${arenaBackground})` }}>
      <div className="arena-backdrop" />

      {/* Forfeit/Home Button */}
      <button className="forfeit-btn" onClick={() => setShowForfeitConfirm(true)}>
        ✕ Forfeit
      </button>

      {/* Forfeit Confirmation Modal */}
      <Modal isOpen={showForfeitConfirm} onClose={() => setShowForfeitConfirm(false)} title="Forfeit Battle?" showCloseButton={false}>
        <div className="forfeit-content">
          <p>Are you sure you want to forfeit? This will count as a loss.</p>
          <div className="forfeit-actions">
            <Button variant="secondary" onClick={() => setShowForfeitConfirm(false)}>Continue Battle</Button>
            <Button variant="danger" onClick={handleForfeit}>Forfeit</Button>
          </div>
        </div>
      </Modal>

      {/* Unused Attacks Warning Modal */}
      <Modal isOpen={showAttackWarning} onClose={() => setShowAttackWarning(false)} title="Unused Attacks!" showCloseButton={false}>
        <div className="attack-warning-content">
          <div className="attack-warning-icon">⚔️</div>
          <p>You have creatures that can still attack!</p>
          <p className="attack-warning-hint">Click on a creature with the ⚔ icon, then click an enemy to attack.</p>
          <div className="attack-warning-actions">
            <Button variant="primary" onClick={() => setShowAttackWarning(false)}>Keep Fighting</Button>
            <Button variant="secondary" onClick={confirmEndTurn}>End Turn Anyway</Button>
          </div>
        </div>
      </Modal>

      {/* Targeting Overlay */}
      <AnimatePresence>
        {targetingMode && (
          <motion.div className="targeting-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="targeting-msg">
              {targetingMode === 'spell_enemy' && 'Select an enemy creature'}
              {targetingMode === 'spell_friendly' && 'Select a friendly creature'}
              {targetingMode === 'equipment' && 'Select a creature to equip'}
            </div>
            <button className="targeting-cancel" onClick={clearSelections}>Cancel</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Battle Layout */}
      <div className="battle-layout">

        {/* Enemy Hero Bar */}
        <div className="hero-bar enemy">
          <div className="hero-avatar">
            <img src={enemy.avatar} alt={enemy.name} onError={(e) => e.target.style.display = 'none'} />
          </div>
          <div className="hero-info">
            <span className="hero-name">{enemy.name}</span>
            <div className="hp-bar">
              <div className="hp-fill" style={{ width: `${Math.max(0, (gameState.enemy.hp / enemy.hp) * 100)}%` }} />
              <span className="hp-text">{gameState.enemy.hp} / {enemy.hp}</span>
            </div>
            <div className="hero-stats">
              <span className="stat energy">⚡ {gameState.enemy.energy}</span>
              <span className="stat cards">🃏 {gameState.enemy.hand.length}</span>
              <span className="stat deck">📚 {gameState.enemy.deck?.length || 0}</span>
            </div>
          </div>
          {selectedAttacker && (() => {
            // Yu-Gi-Oh style: Can only attack hero if no enemy creatures OR attacker is flying
            const selectedCreature = gameState.player.field.creatures.find(c => c?.instanceId === selectedAttacker);
            const attackerIsFlying = selectedCreature?.ability === 'flying' || selectedCreature?.equipment?.ability === 'flying_equip';
            const enemyHasCreatures = enemyCreatures.filter(c => c).length > 0;
            const enemyHasFlyingBlockers = enemyCreatures.filter(c =>
              c && (c.ability === 'flying' || c.equipment?.ability === 'flying_equip')
            ).length > 0;
            const canAttackHero = !enemyHasCreatures || (attackerIsFlying && !enemyHasFlyingBlockers);

            return canAttackHero ? (
              <motion.button className="attack-hero-btn" onClick={handleAttackHero}
                initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.05 }}>
                ⚔ ATTACK
              </motion.button>
            ) : null;
          })()}
        </div>

        {/* Battlefield */}
        <div className="battlefield" ref={battlefieldRef}>
          {/* Enemy Field */}
          <div className="field enemy-field">
            <span className="field-label">ENEMY FIELD</span>
            <div className="creature-row">
              {[0, 1, 2].map(i => (
                <div key={`ec-${i}`}
                  className={`slot creature-slot ${selectedAttacker && enemyCreatures[i] ? 'attackable' : ''} ${targetingMode === 'spell_enemy' && enemyCreatures[i] ? 'targetable' : ''}`}
                  onClick={() => enemyCreatures[i] && handleCreatureSelect(enemyCreatures[i].instanceId, 'enemy')}>
                  {enemyCreatures[i] ? (
                    <GameCard card={enemyCreatures[i]} size="normal"
                      currentHealth={enemyCreatures[i].currentHealth}
                      currentAttack={enemyCreatures[i].currentAttack}
                      statusEffects={enemyCreatures[i].statusEffects || []} />
                  ) : <div className="empty-slot">⬡</div>}
                </div>
              ))}
            </div>
            <div className="trap-row">
              {[0, 1, 2].map(i => (
                <div key={`et-${i}`} className="slot trap-slot">
                  {enemyTraps[i] ? (
                    <GameCard card={enemyTraps[i]} faceDown={enemyTraps[i].isFaceDown} size="small" />
                  ) : <div className="empty-slot small">◇</div>}
                </div>
              ))}
            </div>
          </div>

          {/* Center Divider with Turn Info */}
          <div className="turn-divider">
            <div className={`turn-indicator ${isPlayerTurn ? 'player' : 'enemy'}`}>
              <span className="turn-num">Turn {gameState.turn}</span>
              <span className="turn-who">{isPlayerTurn ? 'YOUR TURN' : 'ENEMY TURN'}</span>
            </div>
            {isPlayerTurn && !gameState.gameOver && (
              <div className="turn-actions">
                {canUseDragonAbility && (
                  <button className="action-btn dragon" onClick={handleDragonAbility}>🐉 Dragon</button>
                )}
                <button className="action-btn end-turn" onClick={handleEndTurn}>END TURN →</button>
              </div>
            )}
          </div>

          {/* Player Field - Now contains the hand! */}
          <div className="field player-field">
            <span className="field-label">YOUR FIELD</span>
            <div className="trap-row">
              {[0, 1, 2].map(i => {
                const trap = playerTraps[i];
                const isDropTarget = dropTarget?.type === 'trap' && dropTarget?.index === i;
                return (
                  <div key={`pt-${i}`}
                    className={`slot trap-slot ${selectedCardData?.type === 'trap' && !trap ? 'placeable' : ''} ${isDropTarget ? 'drop-target' : ''} ${draggingCard?.card.type === 'trap' && !trap ? 'can-drop' : ''}`}
                    onClick={() => selectedCard !== null && selectedCardData?.type === 'trap' && !trap && handlePlayCard(i)}
                    onMouseEnter={() => handleSlotMouseEnter('trap', i, !!trap)}
                    onMouseLeave={handleSlotMouseLeave}>
                    {trap ? (
                      <GameCard card={trap} size="small" currentHealth={trap.currentHealth} />
                    ) : <div className="empty-slot small">◇</div>}
                  </div>
                );
              })}
            </div>
            <div className="creature-row">
              {[0, 1, 2].map(i => {
                const creature = playerCreatures[i];
                const canAttack = creature && creature.canAttack && !creature.hasAttacked && isPlayerTurn;
                const isSelected = creature && selectedAttacker === creature?.instanceId;
                const isDropTarget = dropTarget?.type === 'creature' && dropTarget?.index === i;
                return (
                  <div key={`pc-${i}`}
                    className={`slot creature-slot ${selectedCardData?.type === 'creature' && !creature ? 'placeable' : ''} ${isSelected ? 'selected' : ''} ${targetingMode === 'spell_friendly' && creature ? 'targetable' : ''} ${targetingMode === 'equipment' && creature ? 'targetable' : ''} ${isDropTarget ? 'drop-target' : ''} ${draggingCard?.card.type === 'creature' && !creature ? 'can-drop' : ''} ${canAttack ? 'can-attack' : ''}`}
                    onClick={() => {
                      if (creature) handleCreatureSelect(creature.instanceId, 'player');
                      else if (selectedCard !== null && selectedCardData?.type === 'creature') handlePlayCard(i);
                    }}
                    onMouseEnter={() => handleSlotMouseEnter('creature', i, !!creature)}
                    onMouseLeave={handleSlotMouseLeave}>
                    {creature ? (
                      <>
                        <GameCard card={creature} size="normal"
                          currentHealth={creature.currentHealth}
                          currentAttack={creature.currentAttack}
                          statusEffects={creature.statusEffects || []}
                          canAttack={canAttack} />
                        {canAttack && (
                          <div className="attack-indicator" title="Click to attack!">
                            ⚔
                          </div>
                        )}
                      </>
                    ) : <div className="empty-slot">⬡</div>}
                  </div>
                );
              })}
            </div>

            {/* Integrated Hand Section */}
            <div className="hand-section">
              <div className="hand">
                {gameState.player.hand.map((cardId, index) => {
                  const card = CARDS[cardId];
                  const canPlay = isPlayerTurn && gameState.player.energy >= (card?.cost || 0);
                  const isDraggable = canPlay && (card?.type === 'creature' || card?.type === 'trap');
                  const isDragging = draggingCard?.handIndex === index;
                  return (
                    <motion.div key={`hand-${cardId}-${index}`}
                      className={`hand-card ${selectedCard === index ? 'selected' : ''} ${isDragging ? 'dragging' : ''} ${isDraggable ? 'draggable' : ''}`}
                      onClick={() => !isDragging && handleCardSelect(index)}
                      onMouseDown={(e) => isDraggable && handleCardMouseDown(e, index)}
                      whileHover={!isDragging ? { y: -24, scale: 1.12, rotate: 0, zIndex: 100 } : {}}
                      transition={{ type: 'spring', stiffness: 400, damping: 25 }}>
                      <GameCard cardId={cardId} size="normal" selected={selectedCard === index}
                        isPlayable={canPlay} disabled={!canPlay} inHand />
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Floating Dragged Card */}
          {draggingCard && (
            <div
              className="floating-drag-card"
              style={{
                left: dragPosition.x - 35,
                top: dragPosition.y - 49,
                pointerEvents: 'none'
              }}
            >
              <GameCard cardId={draggingCard.cardId} size="normal" />
            </div>
          )}
        </div>

        {/* Player Hero Bar */}
        <div className="hero-bar player">
          <div className="hero-avatar">
            <img src={currentAvatar.path} alt={playerName} onError={(e) => e.target.style.display = 'none'} />
          </div>
          <div className="hero-info">
            <span className="hero-name">{playerName}</span>
            <div className="hp-bar">
              <div className="hp-fill" style={{ width: `${Math.max(0, (gameState.player.hp / gameState.player.maxHp) * 100)}%` }} />
              <span className="hp-text">{gameState.player.hp} / {gameState.player.maxHp}</span>
            </div>
            <div className="hero-stats">
              <span className="stat energy">⚡ {gameState.player.energy}</span>
              <span className="stat deck">📚 {gameState.player.deck?.length || 0}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Result Modal */}
      <Modal isOpen={showResult} onClose={handleCloseResult}
        title={gameState?.winner === 'player' ? '⭐ VICTORY!' : '💀 DEFEAT'} showCloseButton={false}>
        <div className="result-content">
          <motion.div className={`result-icon ${gameState?.winner === 'player' ? 'victory' : ''}`}
            initial={{ scale: 0, rotate: -180 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring' }}>
            {gameState?.winner === 'player' ? '🏆' : '💀'}
          </motion.div>
          {gameState?.winner === 'player' ? (
            <>
              <p className="result-msg">You defeated {enemy.name}!</p>
              <div className="rewards">
                <motion.div className="reward" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                  <span className="reward-icon">🪙</span>
                  <span className="reward-val">+{enemy.rewards.coins}</span>
                  <span className="reward-label">Coins</span>
                </motion.div>
                <motion.div className="reward" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                  <span className="reward-icon">✨</span>
                  <span className="reward-val">+{enemy.rewards.xp}</span>
                  <span className="reward-label">XP</span>
                </motion.div>
              </div>
            </>
          ) : (
            <p className="result-msg">You were defeated by {enemy.name}.<br />Better luck next time!</p>
          )}
          <Button variant="primary" onClick={handleCloseResult}>CONTINUE</Button>
        </div>
      </Modal>
    </div>
  );
}

export default BattleScreen;
