import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './RetroTV.css';

function RetroTV() {
  const [isPoweredOn, setIsPoweredOn] = useState(false);
  const [isBooting, setIsBooting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [currentInstance, setCurrentInstance] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const searchInputRef = useRef(null);

  const handlePowerToggle = () => {
    if (isPoweredOn) {
      // Power off
      setIsPoweredOn(false);
      setSelectedVideo(null);
      setSearchResults([]);
      setSearchQuery('');
    } else {
      // Power on with boot animation
      setIsBooting(true);
      setTimeout(() => {
        setIsBooting(false);
        setIsPoweredOn(true);
        setTimeout(() => {
          searchInputRef.current?.focus();
        }, 100);
      }, 1500);
    }
  };

  const [searchError, setSearchError] = useState(null);

  const searchYouTube = async (query) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchResults([]);
    setSearchError(null);

    try {
      // Use IPC to search via main process (bypasses CSP)
      const result = await window.electronAPI?.youtubeSearch(query);

      if (result?.success && result.data && result.data.length > 0) {
        // Data is already in the correct format from main process
        setSearchResults(result.data);
        setIsSearching(false);
        return;
      }

      setSearchError(result?.error || 'No results found. Try a different search.');
    } catch (err) {
      console.error('YouTube search error:', err);
      setSearchError('Could not connect to YouTube. Please try again.');
    }

    setIsSearching(false);
  };

  const formatDuration = (seconds) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatViews = (views) => {
    if (!views) return '';
    if (views >= 1000000) return `${(views / 1000000).toFixed(1)}M views`;
    if (views >= 1000) return `${(views / 1000).toFixed(1)}K views`;
    return `${views} views`;
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchYouTube(searchQuery);
  };

  const handleVideoSelect = (video) => {
    setSelectedVideo(video);
  };

  const handleBackToSearch = () => {
    setSelectedVideo(null);
  };

  const toggleExpand = () => {
    setIsExpanded(!isExpanded);
  };

  // Render expanded fullscreen view
  if (isExpanded) {
    return (
      <div className="tv-expanded-overlay">
        <motion.div
          className="tv-expanded-container"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          <div className="tv-expanded-header">
            <span className="tv-expanded-title">
              {selectedVideo ? selectedVideo.title : 'YouTube TV'}
            </span>
            <button className="tv-collapse-btn" onClick={toggleExpand}>
              <span>Minimize</span>
            </button>
          </div>
          <div className="tv-expanded-screen">
            {selectedVideo ? (
              <>
                <button className="expanded-back-btn" onClick={handleBackToSearch}>
                  Back to Search
                </button>
                <div className="expanded-video-container">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${selectedVideo.id}?autoplay=1&rel=0`}
                    title={selectedVideo.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="expanded-video-iframe"
                  />
                </div>
              </>
            ) : (
              <div className="expanded-search-view">
                <form onSubmit={handleSearch} className="expanded-search-form">
                  <input
                    type="text"
                    placeholder="Search YouTube..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="expanded-search-input"
                  />
                  <button type="submit" className="expanded-search-btn" disabled={isSearching}>
                    {isSearching ? 'Searching...' : 'Search'}
                  </button>
                </form>
                <div className="expanded-results">
                  {isSearching && (
                    <div className="expanded-searching">
                      <div className="search-spinner" />
                      <span>Searching YouTube...</span>
                    </div>
                  )}
                  {!isSearching && searchResults.length === 0 && !searchError && (
                    <div className="expanded-no-results">
                      <span className="tv-logo">YouTube</span>
                      <p>Search for videos to watch</p>
                    </div>
                  )}
                  {searchError && (
                    <div className="expanded-no-results error">
                      <span className="tv-logo">⚠️</span>
                      <p>{searchError}</p>
                    </div>
                  )}
                  {searchResults.length > 0 && (
                    <div className="expanded-results-grid">
                      {searchResults.map((video) => (
                        <div
                          key={video.id}
                          className="expanded-video-card"
                          onClick={() => handleVideoSelect(video)}
                        >
                          <div className="expanded-video-thumb">
                            <img
                              src={video.thumbnail}
                              alt={video.title}
                              onError={(e) => e.target.src = '/assets/ui/video_placeholder.png'}
                            />
                            <span className="expanded-video-duration">{video.duration}</span>
                          </div>
                          <div className="expanded-video-info">
                            <p className="expanded-video-title">{video.title}</p>
                            <p className="expanded-video-author">{video.author}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="retro-tv">
      {/* TV Frame */}
      <div className="tv-frame">
        {/* Antenna */}
        <div className="tv-antenna">
          <div className="antenna-left" />
          <div className="antenna-right" />
          <div className="antenna-base" />
        </div>

        {/* Screen bezel */}
        <div className="tv-bezel">
          {/* CRT Screen */}
          <div className={`tv-screen ${isPoweredOn ? 'on' : ''} ${isBooting ? 'booting' : ''}`}>
            {/* Screen off state */}
            {!isPoweredOn && !isBooting && (
              <div className="screen-off">
                <div className="screen-reflection" />
              </div>
            )}

            {/* Boot animation */}
            {isBooting && (
              <div className="screen-boot">
                <div className="static-noise" />
                <div className="boot-line" />
              </div>
            )}

            {/* Screen on - content */}
            {isPoweredOn && !isBooting && (
              <div className="screen-content">
                <AnimatePresence mode="wait">
                  {!selectedVideo ? (
                    <motion.div
                      key="search"
                      className="search-view"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      {/* Search bar */}
                      <form onSubmit={handleSearch} className="tv-search-form">
                        <div className="tv-search-bar">
                          <span className="search-icon">🔍</span>
                          <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search YouTube..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="tv-search-input"
                          />
                          <button type="submit" className="tv-search-btn" disabled={isSearching}>
                            {isSearching ? '...' : 'Go'}
                          </button>
                        </div>
                      </form>

                      {/* Results */}
                      <div className="tv-results">
                        {isSearching && (
                          <div className="searching-indicator">
                            <div className="search-spinner" />
                            <span>Searching...</span>
                          </div>
                        )}

                        {!isSearching && searchResults.length === 0 && !searchError && (
                          <div className="no-results">
                            <span className="tv-logo">📺</span>
                            <p>Search for videos to watch!</p>
                          </div>
                        )}

                        {searchError && (
                          <div className="no-results error">
                            <span className="tv-logo">⚠️</span>
                            <p>{searchError}</p>
                          </div>
                        )}

                        {searchResults.length > 0 && (
                          <div className="results-grid">
                            {searchResults.map((video) => (
                              <motion.div
                                key={video.id}
                                className="video-card"
                                onClick={() => handleVideoSelect(video)}
                                whileHover={{ scale: 1.03 }}
                                whileTap={{ scale: 0.98 }}
                              >
                                <div className="video-thumb">
                                  <img
                                    src={video.thumbnail}
                                    alt={video.title}
                                    onError={(e) => e.target.src = '/assets/ui/video_placeholder.png'}
                                  />
                                  <span className="video-duration">{video.duration}</span>
                                </div>
                                <div className="video-info">
                                  <p className="video-title">{video.title}</p>
                                  <p className="video-author">{video.author}</p>
                                </div>
                              </motion.div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="player"
                      className="player-view"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                    >
                      <button className="back-btn-tv" onClick={handleBackToSearch}>
                        ← Back
                      </button>
                      <div className="video-player-container">
                        <iframe
                          src={`https://www.youtube-nocookie.com/embed/${selectedVideo.id}?autoplay=1&rel=0`}
                          title={selectedVideo.title}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="video-iframe"
                        />
                      </div>
                      <p className="now-playing-title">{selectedVideo.title}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Scanlines overlay */}
                <div className="scanlines" />
              </div>
            )}
          </div>
        </div>

        {/* TV Controls */}
        <div className="tv-controls">
          <button
            className={`power-btn ${isPoweredOn || isBooting ? 'on' : ''}`}
            onClick={handlePowerToggle}
          >
            <div className="power-led" />
            <span>⏻</span>
          </button>
          {isPoweredOn && (
            <button className="expand-btn" onClick={toggleExpand} title="Expand TV">
              <span>⛶</span>
            </button>
          )}
          <div className="control-knob volume-knob">
            <div className="knob-indicator" />
          </div>
          <div className="control-knob channel-knob">
            <div className="knob-indicator" />
          </div>
        </div>

        {/* Speaker grille */}
        <div className="tv-speaker">
          <div className="speaker-lines">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="speaker-line" />
            ))}
          </div>
        </div>
      </div>

      {/* TV Stand/Legs */}
      <div className="tv-legs">
        <div className="tv-leg left" />
        <div className="tv-leg right" />
      </div>
    </div>
  );
}

export default RetroTV;
