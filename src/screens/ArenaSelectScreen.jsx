import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useGameStore } from '../stores/gameStore';
import { ENEMIES, DIFFICULTY_ORDER } from '../data/enemies';
import { initAudio, playSound } from '../utils/audioManager';
import Button from '../components/ui/Button';
import './ArenaSelectScreen.css';

function ArenaSelectScreen() {
  const navigate = useNavigate();
  const { unlockedArenas, isArenaUnlocked, stats } = useGameStore();

  const arenas = Object.values(ENEMIES);

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'tutorial': return '#6b7280';
      case 'easy': return '#22c55e';
      case 'medium': return '#f59e0b';
      case 'hard': return '#ef4444';
      case 'boss': return '#a855f7';
      default: return '#6b7280';
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0 }
  };

  return (
    <div className="arena-screen">
      <div className="arena-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          {'<'} BACK
        </button>
        <h1>SELECT ARENA</h1>
        <div className="arena-stats-panel">
          <div className="arena-stat-item">
            <span className="arena-stat-value wins">{stats.totalWins}</span>
            <span className="arena-stat-label">Wins</span>
          </div>
          <div className="arena-stat-item">
            <span className="arena-stat-value losses">{stats.totalGamesPlayed - stats.totalWins}</span>
            <span className="arena-stat-label">Losses</span>
          </div>
          <div className="arena-stat-item">
            <span className="arena-stat-value">{stats.totalGamesPlayed}</span>
            <span className="arena-stat-label">Games</span>
          </div>
          <div className="arena-stat-item">
            <span className="arena-stat-value streak">{stats.currentWinStreak}</span>
            <span className="arena-stat-label">Streak</span>
          </div>
          <div className="arena-stat-item">
            <span className="arena-stat-value rate">{stats.totalGamesPlayed > 0 ? Math.round((stats.totalWins / stats.totalGamesPlayed) * 100) : 0}%</span>
            <span className="arena-stat-label">Win Rate</span>
          </div>
        </div>
      </div>

      <motion.div
        className="arena-list"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {arenas.map((arena) => {
          const isUnlocked = isArenaUnlocked(arena.id);

          return (
            <motion.div
              key={arena.id}
              className={`arena-card ${isUnlocked ? '' : 'locked'}`}
              style={{ '--arena-color': getDifficultyColor(arena.difficulty) }}
              variants={itemVariants}
              onClick={() => {
                if (isUnlocked) {
                  initAudio();
                  playSound('click');
                  navigate(`/battle/${arena.id}`);
                } else {
                  playSound('error');
                }
              }}
            >
              <div className="arena-avatar">
                <span>{arena.name.charAt(0)}</span>
                {!isUnlocked && <div className="lock-overlay">?</div>}
              </div>

              <div className="arena-info">
                <h3 className="arena-name">{isUnlocked ? arena.name : '???'}</h3>
                <div className="arena-meta">
                  <span className="arena-difficulty">{arena.difficulty.toUpperCase()}</span>
                  <span className="arena-hp">{arena.hp} HP</span>
                </div>
                {isUnlocked && (
                  <p className="arena-description">{arena.description}</p>
                )}
              </div>

              <div className="arena-rewards">
                {isUnlocked ? (
                  <>
                    <div className="reward">
                      <span className="reward-value">+{arena.rewards.coins}</span>
                      <span className="reward-label">Coins</span>
                    </div>
                    <div className="reward">
                      <span className="reward-value">+{arena.rewards.xp}</span>
                      <span className="reward-label">XP</span>
                    </div>
                  </>
                ) : (
                  <div className="locked-message">
                    {arena.unlockRequirement
                      ? `Defeat ${ENEMIES[arena.unlockRequirement]?.name || 'previous boss'} to unlock`
                      : 'Complete earlier arenas to unlock'}
                  </div>
                )}
              </div>

              {isUnlocked && (
                <div className="arena-action">
                  <Button variant="primary" size="small">
                    BATTLE
                  </Button>
                </div>
              )}
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}

export default ArenaSelectScreen;
