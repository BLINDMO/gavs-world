import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppsStore } from '../../stores/appsStore';
import './MusicPlayer.css';

function MusicPlayer() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);

  const {
    currentTrack,
    isPlaying,
    musicPlayerOpen,
    musicFavorites,
    playTrack,
    togglePlayPause,
    stopMusic,
    playNext,
    playPrevious,
    closeMusicPlayer,
    addMusicFavorite,
    removeMusicFavorite,
    isMusicFavorite
  } = useAppsStore();

  const searchMusic = async () => {
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setSearchResults([]);

    try {
      const result = await window.electronAPI?.musicSearch(searchQuery);
      if (result?.success && result.data) {
        setSearchResults(result.data);
      }
    } catch (err) {
      console.error('Music search error:', err);
    }

    setIsSearching(false);
  };

  const handlePlayTrack = (track, list = null, index = -1) => {
    playTrack(track, list, index);
  };

  const toggleFavorite = (track, e) => {
    e?.stopPropagation();
    if (isMusicFavorite(track.id)) {
      removeMusicFavorite(track.id);
    } else {
      addMusicFavorite(track);
    }
  };

  const handleClose = () => {
    closeMusicPlayer();
  };

  const handlePrevious = (e) => {
    e?.stopPropagation();
    playPrevious();
  };

  const handleNext = (e) => {
    e?.stopPropagation();
    playNext();
  };

  const handleTogglePlay = (e) => {
    e?.stopPropagation();
    togglePlayPause();
  };

  if (!musicPlayerOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="music-player-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
      >
        <motion.div
          className="music-player"
          initial={{ scale: 0.9, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.9, y: 50 }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="mp-header">
            <div className="mp-title-row">
              <span className="mp-icon">🎵</span>
              <span className="mp-title">GAV MUSIC</span>
            </div>
            <div className="mp-header-buttons">
              <button className="mp-close" onClick={handleClose}>✕</button>
            </div>
          </div>

          {/* Main Body - Side by Side Layout */}
          <div className="mp-body">
            {/* Left Panel - Now Playing */}
            <div className="mp-left-panel">
              {currentTrack ? (
                <div className="mp-now-playing">
                  {/* Album Art Display */}
                  <div className="mp-album-display">
                    <div className="mp-album-art-large">
                      <img src={currentTrack.thumbnail} alt={currentTrack.title} />
                      {isPlaying && <div className="mp-playing-indicator">♪</div>}
                    </div>
                  </div>

                  <div className="mp-track-info-centered">
                    <p className="mp-track-title">{currentTrack.title}</p>
                    <p className="mp-track-artist">{currentTrack.artist}</p>
                  </div>

                  {/* Playback Controls */}
                  <div className="mp-controls">
                    <button className="mp-ctrl-btn" onClick={handlePrevious} title="Previous">
                      ⏮
                    </button>
                    <button className="mp-ctrl-btn play-btn" onClick={handleTogglePlay}>
                      {isPlaying ? '⏸' : '▶'}
                    </button>
                    <button className="mp-ctrl-btn" onClick={handleNext} title="Next">
                      ⏭
                    </button>
                    <button
                      className={`mp-ctrl-btn fav-btn ${isMusicFavorite(currentTrack.id) ? 'favorited' : ''}`}
                      onClick={(e) => toggleFavorite(currentTrack, e)}
                    >
                      {isMusicFavorite(currentTrack.id) ? '❤️' : '🤍'}
                    </button>
                  </div>

                  {/* Volume Note */}
                  <div className="mp-volume-note">
                    Use system volume to adjust
                  </div>

                  {/* Stop Button */}
                  <div className="mp-close-options">
                    <button className="mp-option-btn stop" onClick={stopMusic}>
                      🔇 Stop Music
                    </button>
                  </div>
                </div>
              ) : (
                <div className="mp-no-track">
                  <div className="mp-no-track-icon">🎧</div>
                  <p>No track playing</p>
                  <span>Search and select a song</span>
                </div>
              )}
            </div>

            {/* Right Panel - Search & Playlist */}
            <div className="mp-right-panel">
              {/* Tab Buttons */}
              <div className="mp-tabs">
                <button
                  className={`mp-tab ${!showFavorites ? 'active' : ''}`}
                  onClick={() => setShowFavorites(false)}
                >
                  🔍 Search
                </button>
                <button
                  className={`mp-tab ${showFavorites ? 'active' : ''}`}
                  onClick={() => setShowFavorites(true)}
                >
                  ❤️ My Mix ({musicFavorites.length})
                </button>
              </div>

              {/* Search or Favorites */}
              {!showFavorites ? (
                <>
                  <div className="mp-search">
                    <input
                      type="text"
                      placeholder="Search artists, songs..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && searchMusic()}
                      className="mp-search-input"
                    />
                    <button
                      className="mp-search-btn"
                      onClick={searchMusic}
                      disabled={isSearching}
                    >
                      {isSearching ? '...' : '🔍'}
                    </button>
                  </div>

                  <div className="mp-results">
                    {isSearching && (
                      <div className="mp-loading">
                        <div className="mp-spinner" />
                        <span>Searching...</span>
                      </div>
                    )}

                    {!isSearching && searchResults.length === 0 && (
                      <div className="mp-empty">
                        <span className="mp-empty-icon">🎧</span>
                        <p>Search for music to play</p>
                      </div>
                    )}

                    {searchResults.map((track, index) => (
                      <div
                        key={track.id}
                        className={`mp-track-item ${currentTrack?.id === track.id ? 'active' : ''}`}
                        onClick={() => handlePlayTrack(track, searchResults, index)}
                      >
                        <div className="mp-track-item-icon">
                          {currentTrack?.id === track.id && isPlaying ? '🔊' : '🎵'}
                        </div>
                        <div className="mp-track-item-info">
                          <p className="mp-track-item-title">{track.title}</p>
                          <p className="mp-track-item-artist">{track.artist}</p>
                        </div>
                        <button
                          className={`mp-track-fav ${isMusicFavorite(track.id) ? 'favorited' : ''}`}
                          onClick={(e) => toggleFavorite(track, e)}
                        >
                          {isMusicFavorite(track.id) ? '❤️' : '🤍'}
                        </button>
                        <span className="mp-track-item-duration">{track.duration}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="mp-results">
                  {musicFavorites.length === 0 ? (
                    <div className="mp-empty">
                      <span className="mp-empty-icon">❤️</span>
                      <p>Your Mix is empty</p>
                      <span className="mp-empty-hint">Add songs with the heart button</span>
                    </div>
                  ) : (
                    musicFavorites.map((track, index) => (
                      <div
                        key={track.id}
                        className={`mp-track-item ${currentTrack?.id === track.id ? 'active' : ''}`}
                        onClick={() => handlePlayTrack(track, musicFavorites, index)}
                      >
                        <div className="mp-track-item-icon">
                          {currentTrack?.id === track.id && isPlaying ? '🔊' : '🎵'}
                        </div>
                        <div className="mp-track-item-info">
                          <p className="mp-track-item-title">{track.title}</p>
                          <p className="mp-track-item-artist">{track.artist}</p>
                        </div>
                        <button
                          className="mp-track-fav favorited"
                          onClick={(e) => toggleFavorite(track, e)}
                        >
                          ❤️
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Persistent Audio Player - renders the hidden iframe
export function PersistentAudioPlayer() {
  const { currentTrack, isPlaying } = useAppsStore();

  if (!currentTrack || !isPlaying) return null;

  return (
    <iframe
      src={`https://www.youtube.com/embed/${currentTrack.id}?autoplay=1&loop=1&playlist=${currentTrack.id}`}
      className="persistent-audio-iframe"
      allow="autoplay"
      title="Audio Player"
      style={{
        position: 'absolute',
        width: '1px',
        height: '1px',
        opacity: 0,
        pointerEvents: 'none'
      }}
    />
  );
}

export default MusicPlayer;
