import React from 'react';
import { useGameStore } from '../../stores/gameStore';
import { useAppsStore } from '../../stores/appsStore';
import './TitleBar.css';

function TitleBar() {
  const { playerName, level, xp, xpToNextLevel, coins, dragon } = useGameStore();
  const {
    currentTrack,
    isPlaying,
    togglePlayPause,
    stopMusic,
    playNext,
    playPrevious,
    openMusicPlayer
  } = useAppsStore();

  const handleMinimize = () => {
    window.electronAPI?.minimize();
  };

  const handleMaximize = () => {
    window.electronAPI?.maximize();
  };

  const handleClose = () => {
    window.electronAPI?.close();
  };

  const xpPercent = (xp / xpToNextLevel) * 100;

  const dragonImages = {
    baby: '/assets/dragons/dragon_baby.png',
    young: '/assets/dragons/dragon_young.png',
    teen: '/assets/dragons/dragon_teen.png',
    adult: '/assets/dragons/dragon_adult.png'
  };

  return (
    <div className="title-bar">
      <div className="title-bar-drag">
        <div className="game-title">GAV'S WORLD</div>
      </div>

      <div className="title-bar-info">
        <div className="player-info">
          <div className="player-level">
            <span className="level-label">LVL</span>
            <span className="level-value">{level}</span>
          </div>
          <div className="player-xp">
            <div className="xp-bar-mini">
              <div className="xp-bar-fill-mini" style={{ width: `${xpPercent}%` }} />
            </div>
            <span className="xp-text">{xp}/{xpToNextLevel}</span>
          </div>
        </div>

        <div className="coins-display">
          <span className="coin-icon">C</span>
          <span className="coin-value">{coins.toLocaleString()}</span>
        </div>

        <div className="dragon-status">
          <img
            src={dragonImages[dragon.stage] || dragonImages.baby}
            alt={dragon.name}
            className="dragon-face-mini"
          />
          <span className="dragon-name">{dragon.name}</span>
        </div>

        {/* Music Mini Controls */}
        <div className={`music-mini-controls ${currentTrack ? 'active' : ''}`}>
          {currentTrack ? (
            <>
              <button className="music-mini-btn" onClick={playPrevious} title="Previous">
                ⏮
              </button>
              <button className="music-mini-btn play" onClick={togglePlayPause} title={isPlaying ? 'Pause' : 'Play'}>
                {isPlaying ? '⏸' : '▶'}
              </button>
              <button className="music-mini-btn" onClick={playNext} title="Next">
                ⏭
              </button>
              <div className="music-mini-info" onClick={openMusicPlayer} title="Open Music Player">
                <span className="music-mini-title">{currentTrack.title}</span>
                <span className="music-mini-artist">{currentTrack.artist}</span>
              </div>
              <button className="music-mini-btn stop" onClick={stopMusic} title="Stop">
                ✕
              </button>
            </>
          ) : (
            <button className="music-mini-btn open" onClick={openMusicPlayer} title="Open Music Player">
              🎵
            </button>
          )}
        </div>
      </div>

      <div className="window-controls">
        <button className="window-btn minimize" onClick={handleMinimize}>
          <span>-</span>
        </button>
        <button className="window-btn maximize" onClick={handleMaximize}>
          <span>[]</span>
        </button>
        <button className="window-btn close" onClick={handleClose}>
          <span>X</span>
        </button>
      </div>
    </div>
  );
}

export default TitleBar;
