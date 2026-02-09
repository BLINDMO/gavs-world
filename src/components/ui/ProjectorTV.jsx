import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './ProjectorTV.css';

function ProjectorTV({ isOpen, onClose }) {
  const [isPoweredOn, setIsPoweredOn] = useState(false);
  const [isBooting, setIsBooting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [searchError, setSearchError] = useState(null);
  const searchInputRef = useRef(null);

  const handlePowerToggle = () => {
    if (isPoweredOn) {
      // Turn off and roll up
      setIsPoweredOn(false);
      setSelectedVideo(null);
      setSearchResults([]);
      setSearchQuery('');
      // Close the projector after a brief delay
      setTimeout(() => {
        onClose();
      }, 500);
    } else {
      setIsBooting(true);
      setTimeout(() => {
        setIsBooting(false);
        setIsPoweredOn(true);
        setTimeout(() => searchInputRef.current?.focus(), 100);
      }, 3000);
    }
  };

  const searchYouTube = async (query) => {
    if (!query.trim()) return;

    setIsSearching(true);
    setSearchResults([]);
    setSearchError(null);

    try {
      const result = await window.electronAPI?.youtubeSearch(query);
      if (result?.success && result.data?.length > 0) {
        setSearchResults(result.data);
      } else {
        setSearchError(result?.error || 'No results found');
      }
    } catch (err) {
      setSearchError('Search failed');
    }

    setIsSearching(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    searchYouTube(searchQuery);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="projector-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Close button */}
        <button className="projector-close" onClick={onClose}>✕ Close Projector</button>

        {/* Screen rolling down animation - 5 seconds */}
        <motion.div
          className="projector-screen-container"
          initial={{ height: 0 }}
          animate={{ height: 'auto' }}
          exit={{ height: 0 }}
          transition={{ duration: 5, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {/* Screen mount bar */}
          <div className="projector-mount">
            <div className="mount-bar" />
            <div className="mount-detail" />
          </div>

          {/* The screen itself */}
          <motion.div
            className="projector-screen"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            exit={{ scaleY: 0 }}
            transition={{ duration: 4.5, delay: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
          >
            <div className={`projector-display ${isPoweredOn ? 'on' : ''}`}>
              {/* Off State */}
              {!isPoweredOn && !isBooting && (
                <div className="projector-off">
                  <div className="projector-off-text">PROJECTOR</div>
                  <div className="projector-power-hint">Press power to start</div>
                </div>
              )}

              {/* GavVision Boot Splash */}
              {isBooting && (
                <div className="gavvision-splash">
                  <div className="gavvision-bg-effects">
                    <div className="gavvision-grid" />
                    <div className="gavvision-scanlines" />
                    <div className="gavvision-glow" />
                  </div>
                  <div className="gavvision-content">
                    <div className="gavvision-logo-container">
                      <div className="gavvision-logo-ring" />
                      <div className="gavvision-logo-ring ring-2" />
                      <div className="gavvision-logo">
                        <span className="gavvision-icon">📺</span>
                      </div>
                    </div>
                    <div className="gavvision-title">
                      <span className="gavvision-text">GAV</span>
                      <span className="gavvision-text accent">VISION</span>
                    </div>
                    <div className="gavvision-tagline">ENTERTAINMENT SYSTEM</div>
                    <div className="gavvision-loader">
                      <div className="gavvision-loader-bar" />
                    </div>
                    <div className="gavvision-status">Initializing...</div>
                  </div>
                </div>
              )}

              {/* Content */}
              {isPoweredOn && !isBooting && (
                <div className="projector-content">
                  <AnimatePresence mode="wait">
                    {!selectedVideo ? (
                      <motion.div
                        key="search"
                        className="projector-search-view"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <form onSubmit={handleSearch} className="projector-search-form">
                          <input
                            ref={searchInputRef}
                            type="text"
                            placeholder="Search YouTube..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="projector-search-input"
                          />
                          <button type="submit" disabled={isSearching}>
                            {isSearching ? '...' : '🔍'}
                          </button>
                        </form>

                        <div className="projector-results">
                          {isSearching && <div className="projector-loading">Searching...</div>}
                          {searchError && <div className="projector-error">{searchError}</div>}

                          {!isSearching && searchResults.length === 0 && !searchError && (
                            <div className="projector-empty">
                              <span>▶</span>
                              <p>Search for videos</p>
                            </div>
                          )}

                          {searchResults.map((video) => (
                            <div
                              key={video.id}
                              className="projector-video-item"
                              onClick={() => setSelectedVideo(video)}
                            >
                              <img src={video.thumbnail} alt="" className="projector-thumb" />
                              <div className="projector-video-info">
                                <p className="projector-video-title">{video.title}</p>
                                <p className="projector-video-author">{video.author}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="player"
                        className="projector-player"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <button className="projector-back" onClick={() => setSelectedVideo(null)}>
                          ← Back
                        </button>
                        <iframe
                          src={`https://www.youtube.com/embed/${selectedVideo.id}?autoplay=1&rel=0&modestbranding=1`}
                          title={selectedVideo.title}
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="projector-iframe"
                        />
                        <div className="projector-now-playing">{selectedVideo.title}</div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Control bar */}
            <div className="projector-controls">
              <button
                className={`projector-power ${isPoweredOn || isBooting ? 'on' : ''}`}
                onClick={handlePowerToggle}
              >
                ⏻
              </button>
              <span className="projector-label">YouTube Projector</span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export default ProjectorTV;
