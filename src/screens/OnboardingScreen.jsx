import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, PLAYER_AVATARS } from '../stores/gameStore';
import { CARDS } from '../data/cards';
import GameCard from '../components/cards/GameCard';
import Button from '../components/ui/Button';
import './OnboardingScreen.css';

// Legendary creature IDs for starter deck
const LEGENDARY_CREATURES = [
  'c086', 'c087', 'c088', 'c089', 'c090', 'c091', 'c092', 'c093', 'c094', 'c095', 'c096', 'c097', 'c098'
];

// Base starter cards (39 cards)
const BASE_STARTER = [
  'c001', 'c001', 'c002', 'c003', 'c004', 'c005', 'c006', 'c007', 'c008', 'c009',
  'c010', 'c011', 'c012', 'c013', 'c014', 'c015', 'c016', 'c017', 'c018', 'c019',
  'c031', 'c032', 'c033', 'c034', 'c035', 'c036', 'c037', 'c038', 'c039',
  's001', 's002', 's006', 's015', 's017',
  't001', 't002', 't003', 't004', 't006'
];

function OnboardingScreen() {
  const navigate = useNavigate();
  const { completeOnboarding, setPlayerName, setPlayerAvatar } = useGameStore();

  const [step, setStep] = useState(1); // 1: welcome, 2: name, 3: dragon, 4: deck reveal, 5: complete
  const [playerName, setLocalPlayerName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(PLAYER_AVATARS[0]?.id || 'avatar_gav');
  const [dragonName, setDragonName] = useState('');
  const [starterDeck, setStarterDeck] = useState([]);
  const [selectedCard, setSelectedCard] = useState(null);
  const [legendaryCard, setLegendaryCard] = useState(null);
  const [revealedCount, setRevealedCount] = useState(0);

  const handleStartJourney = () => {
    setStep(2);
  };

  const handleSetProfile = () => {
    if (playerName.trim()) {
      setPlayerName(playerName.trim());
      setPlayerAvatar(selectedAvatar);
      setStep(3);
    }
  };

  const handleNameDragon = () => {
    if (dragonName.trim()) {
      // Generate the starter deck
      const randomLegendary = LEGENDARY_CREATURES[Math.floor(Math.random() * LEGENDARY_CREATURES.length)];
      const fullDeck = [...BASE_STARTER, randomLegendary];

      // Get unique cards for display
      const uniqueCardIds = [...new Set(fullDeck)];
      const deckCards = uniqueCardIds.map(id => CARDS[id]).filter(Boolean);

      setLegendaryCard(CARDS[randomLegendary]);
      setStarterDeck(deckCards);

      // Complete onboarding (this sets up the deck in the store)
      completeOnboarding(dragonName.trim());

      setStep(4);
    }
  };

  // Reveal cards one by one
  useEffect(() => {
    if (step === 4 && revealedCount < starterDeck.length) {
      const timer = setTimeout(() => {
        setRevealedCount(prev => prev + 1);
      }, 150);
      return () => clearTimeout(timer);
    }
  }, [step, revealedCount, starterDeck.length]);

  const handleComplete = () => {
    navigate('/');
  };

  const dragonImages = {
    baby: '/assets/dragon/dragon_baby_happy.png'
  };

  return (
    <div className="onboarding-screen">
      <div className="onboarding-bg" />
      <div className="onboarding-overlay" />

      <div className="onboarding-container">
        <AnimatePresence mode="wait">
          {/* Step 1: Welcome */}
          {step === 1 && (
            <motion.div
              key="welcome"
              className="onboarding-step welcome-step"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
            >
              <motion.h1
                className="welcome-title"
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                Welcome to
              </motion.h1>
              <motion.h2
                className="game-title"
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                GAV'S WORLD
              </motion.h2>
              <motion.p
                className="welcome-subtitle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                A Card Battle Adventure Awaits
              </motion.p>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                <Button variant="primary" onClick={handleStartJourney} className="start-btn">
                  Begin Your Journey
                </Button>
              </motion.div>
            </motion.div>
          )}

          {/* Step 2: Player Profile - Gav's Avatar */}
          {step === 2 && (
            <motion.div
              key="profile"
              className="onboarding-step profile-step"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <h2 className="step-title">Welcome, Hero!</h2>
              <p className="step-desc">This is your avatar in Gav's World</p>

              <motion.div
                className="avatar-showcase"
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', delay: 0.2, stiffness: 150 }}
              >
                <div className="avatar-glow-effect" />
                <img
                  src={PLAYER_AVATARS[0].path}
                  alt="Gav"
                  className="avatar-large"
                />
                <div className="avatar-details">
                  <span className="avatar-name-display">Gav</span>
                  <span className="avatar-class">Card Master</span>
                  <p className="avatar-bio">A young adventurer ready to battle, collect cards, and raise a dragon companion.</p>
                </div>
              </motion.div>

              <div className="profile-form">
                <label className="form-label">What should we call you?</label>
                <input
                  type="text"
                  className="name-input"
                  placeholder="Enter your name..."
                  value={playerName}
                  onChange={(e) => setLocalPlayerName(e.target.value)}
                  maxLength={20}
                  autoFocus
                />

                <Button
                  variant="primary"
                  onClick={handleSetProfile}
                  disabled={!playerName.trim()}
                  className="continue-btn"
                >
                  Continue
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Name Dragon */}
          {step === 3 && (
            <motion.div
              key="dragon"
              className="onboarding-step dragon-step"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <h2 className="step-title">Meet Your Dragon!</h2>
              <p className="step-desc">Every hero needs a companion</p>

              <motion.div
                className="dragon-preview"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.2 }}
              >
                <div className="dragon-glow-effect" />
                <img src={dragonImages.baby} alt="Your Dragon" className="dragon-img" />
              </motion.div>

              <div className="dragon-name-form">
                <label className="form-label">Name Your Dragon</label>
                <input
                  type="text"
                  className="name-input dragon-input"
                  placeholder="Enter dragon name..."
                  value={dragonName}
                  onChange={(e) => setDragonName(e.target.value)}
                  maxLength={15}
                  autoFocus
                />

                <Button
                  variant="primary"
                  onClick={handleNameDragon}
                  disabled={!dragonName.trim()}
                  className="continue-btn"
                >
                  Bond with {dragonName || 'Dragon'}
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 4: Starter Deck Reveal */}
          {step === 4 && (
            <motion.div
              key="deck"
              className="onboarding-step deck-step"
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
            >
              <h2 className="step-title">Your Starter Deck!</h2>
              <p className="step-desc">40 cards to begin your adventure - including a Legendary!</p>

              {/* Legendary highlight */}
              {legendaryCard && (
                <motion.div
                  className="legendary-highlight"
                  initial={{ scale: 0, rotate: -10 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', delay: 0.3, stiffness: 200 }}
                >
                  <div className="legendary-glow" />
                  <div className="legendary-card-wrapper" onClick={() => setSelectedCard(legendaryCard)}>
                    <GameCard card={legendaryCard} size="normal" />
                  </div>
                  <span className="legendary-label">Your Legendary!</span>
                </motion.div>
              )}

              {/* Card grid */}
              <div className="deck-cards-grid">
                {starterDeck.filter(c => c.id !== legendaryCard?.id).map((card, index) => (
                  <motion.div
                    key={card.id}
                    className="deck-card-item"
                    initial={{ opacity: 0, y: 20, scale: 0.8 }}
                    animate={index < revealedCount ? { opacity: 1, y: 0, scale: 1 } : {}}
                    transition={{ type: 'spring', stiffness: 300 }}
                    onClick={() => setSelectedCard(card)}
                  >
                    <GameCard card={card} size="small" />
                  </motion.div>
                ))}
              </div>

              <Button
                variant="primary"
                onClick={handleComplete}
                className="continue-btn"
                disabled={revealedCount < starterDeck.length - 1}
              >
                Enter Gav's World
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Card Detail Modal */}
        <AnimatePresence>
          {selectedCard && (
            <motion.div
              className="card-detail-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCard(null)}
            >
              <motion.div
                className="card-detail-modal"
                initial={{ scale: 0.5, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.5, y: 50 }}
                onClick={(e) => e.stopPropagation()}
              >
                <div className="card-detail-glow" style={{
                  background: selectedCard.rarity === 'legendary'
                    ? 'radial-gradient(circle, rgba(255, 200, 50, 0.4) 0%, transparent 70%)'
                    : selectedCard.rarity === 'rare'
                    ? 'radial-gradient(circle, rgba(168, 85, 247, 0.4) 0%, transparent 70%)'
                    : 'radial-gradient(circle, rgba(78, 168, 222, 0.3) 0%, transparent 70%)'
                }} />
                <GameCard card={selectedCard} size="large" />
                <div className="card-detail-info">
                  <h3 className="card-detail-name">{selectedCard.name}</h3>
                  <span className={`card-detail-rarity ${selectedCard.rarity}`}>{selectedCard.rarity}</span>
                  <p className="card-detail-desc">{selectedCard.abilityText || selectedCard.flavor}</p>
                  {selectedCard.attack > 0 && (
                    <div className="card-detail-stats">
                      <span className="stat attack">{selectedCard.attack} ATK</span>
                      <span className="stat health">{selectedCard.health} HP</span>
                    </div>
                  )}
                </div>
                <button className="close-detail" onClick={() => setSelectedCard(null)}>
                  Tap to close
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Progress dots */}
        <div className="progress-dots">
          {[1, 2, 3, 4].map(s => (
            <div key={s} className={`dot ${step >= s ? 'active' : ''}`} />
          ))}
        </div>
      </div>
    </div>
  );
}

export default OnboardingScreen;
