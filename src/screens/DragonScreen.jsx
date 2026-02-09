import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../stores/gameStore';
import { DRAGON_STAGES, DRAGON_ABILITIES } from '../game/dragonEvents';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import './DragonScreen.css';

function DragonScreen() {
  const navigate = useNavigate();
  const {
    dragon,
    feedDragon,
    playWithDragon,
    canFeedDragon,
    canPlayWithDragon,
    setDragonName
  } = useGameStore();

  const [showNameModal, setShowNameModal] = useState(false);
  const [newName, setNewName] = useState(dragon.name);
  const [actionMessage, setActionMessage] = useState(null);

  const stageInfo = DRAGON_STAGES[dragon.stage];
  const ability = DRAGON_ABILITIES[dragon.stage];
  const canFeed = canFeedDragon();
  const canPlay = canPlayWithDragon();

  const xpPercent = (dragon.xp / dragon.xpToNextLevel) * 100;

  const handleFeed = () => {
    if (canFeed) {
      feedDragon();
      setActionMessage(`${dragon.name} enjoyed the treat! +25 XP`);
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  const handlePlay = () => {
    if (canPlay) {
      playWithDragon();
      setActionMessage(`${dragon.name} had fun playing with you! +5 Bond`);
      setTimeout(() => setActionMessage(null), 3000);
    }
  };

  const handleSaveName = () => {
    if (newName.trim()) {
      setDragonName(newName.trim());
      setShowNameModal(false);
    }
  };

  const getNextEvolution = () => {
    if (dragon.stage === 'baby') return { stage: 'young', level: 5 };
    if (dragon.stage === 'young') return { stage: 'teen', level: 10 };
    if (dragon.stage === 'teen') return { stage: 'adult', level: 20 };
    return null;
  };

  const nextEvolution = getNextEvolution();

  return (
    <div className="dragon-screen">
      <div className="dragon-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          {'<'} BACK
        </button>
        <h1>DRAGON COMPANION</h1>
      </div>

      <div className="dragon-content">
        <motion.div
          className="dragon-display"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="dragon-image-area">
            <div className={`dragon-sprite mood-${dragon.mood}`}>
              <span className="dragon-stage-label">{dragon.stage.toUpperCase()}</span>
              <span className="dragon-mood-face">
                {dragon.mood === 'happy' ? ':D' : dragon.mood === 'sad' ? ':(' : ':|'}
              </span>
              <span className="dragon-placeholder-text">DRAGON</span>
            </div>
          </div>

          <div className="dragon-name-area">
            <h2 className="dragon-name" onClick={() => setShowNameModal(true)}>
              {dragon.name}
              <span className="edit-icon">*</span>
            </h2>
            <p className="dragon-stage-name">{stageInfo.name}</p>
          </div>
        </motion.div>

        <div className="dragon-info">
          <div className="dragon-stats">
            <div className="stat-card">
              <span className="stat-label">Level</span>
              <span className="stat-value">{dragon.level}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Bond</span>
              <span className="stat-value">{Math.floor(dragon.bondLevel)}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Mood</span>
              <span className={`stat-value mood-${dragon.mood}`}>{dragon.mood}</span>
            </div>
          </div>

          <div className="xp-section">
            <div className="xp-header">
              <span>Experience</span>
              <span>{dragon.xp}/{dragon.xpToNextLevel}</span>
            </div>
            <div className="xp-bar-large">
              <div className="xp-bar-fill" style={{ width: `${xpPercent}%` }} />
            </div>
          </div>

          {nextEvolution && (
            <div className="evolution-info">
              <span className="evolution-label">Next Evolution:</span>
              <span className="evolution-target">
                {DRAGON_STAGES[nextEvolution.stage].name} at Level {nextEvolution.level}
              </span>
            </div>
          )}

          <div className="ability-card">
            <h3>Battle Ability</h3>
            <div className="ability-name">{ability.name}</div>
            <p className="ability-description">{ability.description}</p>
          </div>

          <div className="dragon-actions">
            <Button
              variant="primary"
              onClick={handleFeed}
              disabled={!canFeed}
            >
              {canFeed ? 'FEED DRAGON' : 'Recently Fed'}
            </Button>
            <Button
              variant="secondary"
              onClick={handlePlay}
              disabled={!canPlay}
            >
              {canPlay ? 'PLAY' : 'Played Recently'}
            </Button>
          </div>

          {actionMessage && (
            <motion.div
              className="action-message"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              {actionMessage}
            </motion.div>
          )}
        </div>
      </div>

      {/* Rename Modal */}
      <Modal
        isOpen={showNameModal}
        onClose={() => setShowNameModal(false)}
        title="Rename Dragon"
        size="small"
      >
        <div className="rename-modal">
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            maxLength={20}
            placeholder="Enter name..."
          />
          <div className="modal-actions">
            <Button variant="secondary" onClick={() => setShowNameModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveName}>
              Save
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default DragonScreen;
