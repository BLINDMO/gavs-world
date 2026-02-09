import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ModernTV.css';

function ModernTV() {
  const [isPoweredOn, setIsPoweredOn] = useState(false);
  const [isBooting, setIsBooting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [searchError, setSearchError] = useState(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const searchInputRef = useRef(null);

  const handlePowerToggle = () => {
    if (isPoweredOn) {
      // Power off with shrinking line effect
      setIsPoweredOn(false);
      setSelectedVideo(null);
      setSearchResults([]);
      setSearchQuery('');
    } else {
      // Power on with CRT boot animation + YouTube splash
      setIsBooting(true);
      // After 4 seconds of boot animation/splash, show main screen
      setTimeout(() => {
        setIsBooting(false);
        setIsPoweredOn(true);
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }, 4000);
    }
  };

  const searchYouTube = async (query) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchResults([]);
    setSearchError(null);

    try {
      const result = await window.electronAPI?.youtubeSearch(query);

      if (result?.success && result.data && result.data.length > 0) {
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

  const handleSearch = (e) => {
    e.preventDefault();
    searchYouTube(searchQuery);
  };

  const handleVideoSelect = (video) => setSelectedVideo(video);
  const handleBackToSearch = () => setSelectedVideo(null);
  const toggleExpand = () => setIsExpanded(!isExpanded);

  // Expanded fullscreen view
  if (isExpanded) {
    return (
      <div className="modern-tv-expanded-overlay">
        <motion.div
          className="modern-tv-expanded"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
        >
          <div className="modern-tv-expanded-header">
            <span className="expanded-title">
              {selectedVideo ? selectedVideo.title : 'YouTube'}
            </span>
            <button className="collapse-btn" onClick={toggleExpand}>
              Minimize
            </button>
          </div>
          <div className="modern-tv-expanded-content">
            {selectedVideo ? (
              <>
                <button className="back-btn" onClick={handleBackToSearch}>
                  ← Back
                </button>
                <iframe
                  src={`https://www.youtube.com/embed/${selectedVideo.id}?autoplay=1&rel=0&modestbranding=1`}
                  title={selectedVideo.title}
                  frameBorder="0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                  className="expanded-iframe"
                />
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
                  <button type="submit" disabled={isSearching}>
                    {isSearching ? '...' : 'Search'}
                  </button>
                </form>
                <div className="expanded-results">
                  {isSearching && <div className="loading">Searching...</div>}
                  {searchError && <div className="error-msg">{searchError}</div>}
                  {!isSearching && searchResults.length === 0 && !searchError && (
                    <div className="empty-state">Search for videos to watch</div>
                  )}
                  {searchResults.map((video) => (
                    <div
                      key={video.id}
                      className="expanded-video-item"
                      onClick={() => handleVideoSelect(video)}
                    >
                      <img src={video.thumbnail} alt={video.title} />
                      <div className="video-meta">
                        <p className="video-title">{video.title}</p>
                        <p className="video-author">{video.author}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="modern-tv">
      {/* TV Frame - sleek modern design */}
      <div className="modern-tv-frame">
        {/* Screen */}
        <div className={`modern-tv-screen ${isPoweredOn ? 'on' : ''} ${isBooting ? 'booting' : ''}`}>
          {/* Off state */}
          {!isPoweredOn && !isBooting && (
            <div className="screen-off">
              <div className="power-hint">Click power to turn on</div>
            </div>
          )}

          {/* Boot animation - CRT style with YouTube splash */}
          {isBooting && (
            <div className="screen-boot">
              <div className="boot-static" />
              <div className="boot-line" />
              <div className="boot-expand" />
              <div className="youtube-splash">
                <div className="yt-logo">
                  <div className="yt-play">▶</div>
                </div>
                <div className="yt-text">YouTube</div>
              </div>
            </div>
          )}

          {/* Content */}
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
                    <form onSubmit={handleSearch} className="search-form">
                      <input
                        ref={searchInputRef}
                        type="text"
                        placeholder="Search videos..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="search-input"
                      />
                      <button type="submit" className="search-btn" disabled={isSearching}>
                        {isSearching ? '...' : '🔍'}
                      </button>
                    </form>

                    <div className="results-area">
                      {isSearching && (
                        <div className="searching">
                          <div className="spinner" />
                          <span>Searching...</span>
                        </div>
                      )}

                      {!isSearching && searchResults.length === 0 && !searchError && (
                        <div className="empty-state">
                          <span className="yt-icon">▶</span>
                          <p>Search YouTube</p>
                        </div>
                      )}

                      {searchError && (
                        <div className="error-state">
                          <span>⚠️</span>
                          <p>{searchError}</p>
                        </div>
                      )}

                      {searchResults.length > 0 && (
                        <div className="results-list">
                          {searchResults.map((video) => (
                            <motion.div
                              key={video.id}
                              className="video-item"
                              onClick={() => handleVideoSelect(video)}
                              whileHover={{ backgroundColor: 'rgba(255,255,255,0.1)' }}
                            >
                              <img
                                src={video.thumbnail}
                                alt=""
                                className="video-thumb"
                              />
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
                    <button className="back-btn-inline" onClick={handleBackToSearch}>
                      ← Back
                    </button>
                    <iframe
                      src={`https://www.youtube.com/embed/${selectedVideo.id}?autoplay=1&rel=0&modestbranding=1`}
                      title={selectedVideo.title}
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      referrerPolicy="no-referrer-when-downgrade"
                      className="video-iframe"
                    />
                    <p className="now-playing">{selectedVideo.title}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Bottom bar with controls */}
        <div className="modern-tv-bar">
          <button
            className={`power-btn ${isPoweredOn || isBooting ? 'on' : ''}`}
            onClick={handlePowerToggle}
          >
            <span className="power-icon">⏻</span>
          </button>

          {isPoweredOn && (
            <button className="expand-btn" onClick={toggleExpand}>
              ⛶
            </button>
          )}

          <div className="brand-logo">YouTube TV</div>
        </div>
      </div>
    </div>
  );
}

export default ModernTV;
