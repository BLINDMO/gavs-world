import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './SplashScreen.css';

// Particle system for epic background
function ParticleField({ count = 50 }) {
  const particles = useRef(
    Array.from({ length: count }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 1,
      speed: Math.random() * 0.5 + 0.2,
      delay: Math.random() * 5,
      opacity: Math.random() * 0.5 + 0.3
    }))
  ).current;

  return (
    <div className="particle-field">
      {particles.map(p => (
        <div
          key={p.id}
          className="particle"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
            animationDuration: `${10 / p.speed}s`,
            animationDelay: `${p.delay}s`
          }}
        />
      ))}
    </div>
  );
}

// Floating card effect
function FloatingCards() {
  const cards = [
    { id: 1, x: 10, y: 30, rotate: -15, delay: 0 },
    { id: 2, x: 85, y: 25, rotate: 20, delay: 0.5 },
    { id: 3, x: 15, y: 70, rotate: 10, delay: 1 },
    { id: 4, x: 80, y: 65, rotate: -25, delay: 1.5 },
    { id: 5, x: 50, y: 80, rotate: 5, delay: 2 }
  ];

  return (
    <div className="floating-cards">
      {cards.map(card => (
        <motion.div
          key={card.id}
          className="floating-card"
          initial={{ opacity: 0, y: 50, rotate: card.rotate - 10 }}
          animate={{
            opacity: [0, 0.6, 0.6, 0],
            y: [50, 0, -20, -50],
            rotate: [card.rotate - 10, card.rotate, card.rotate + 5, card.rotate]
          }}
          transition={{
            duration: 8,
            delay: card.delay,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          style={{ left: `${card.x}%`, top: `${card.y}%` }}
        />
      ))}
    </div>
  );
}

// Energy ring effect
function EnergyRings() {
  return (
    <div className="energy-rings">
      {[0, 1, 2].map(i => (
        <div
          key={i}
          className="energy-ring"
          style={{ animationDelay: `${i * 0.8}s` }}
        />
      ))}
    </div>
  );
}

function SplashScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('loading'); // loading, glitch, fadeout
  const [visible, setVisible] = useState(true);
  const [loadingText, setLoadingText] = useState('INITIALIZING');

  const loadingTexts = [
    'INITIALIZING',
    'LOADING ASSETS',
    'PREPARING DRAGONS',
    'SHUFFLING CARDS',
    'OPENING PORTALS',
    'READY'
  ];

  useEffect(() => {
    const duration = 4000;
    const interval = 40;
    const increment = 100 / (duration / interval);

    const timer = setInterval(() => {
      setProgress(prev => {
        const next = prev + increment;

        // Update loading text based on progress
        const textIndex = Math.min(
          Math.floor((next / 100) * loadingTexts.length),
          loadingTexts.length - 1
        );
        setLoadingText(loadingTexts[textIndex]);

        if (next >= 100) {
          clearInterval(timer);
          // Enter glitch phase
          setTimeout(() => setPhase('glitch'), 100);
          // Fadeout after glitch
          setTimeout(() => {
            setPhase('fadeout');
            setVisible(false);
            setTimeout(onComplete, 1500);
          }, 2500);
          return 100;
        }
        return next;
      });
    }, interval);

    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className={`splash-screen ${phase}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05 }}
          transition={{ duration: 1.5, ease: [0.4, 0, 0.2, 1] }}
        >
          {/* Background layers */}
          <div className="splash-background" />
          <div className="splash-vignette" />
          <div className="splash-gradient" />

          {/* Animated effects */}
          <ParticleField count={60} />
          <FloatingCards />
          <EnergyRings />

          {/* Glitch layers */}
          {phase === 'glitch' && (
            <>
              <div className="glitch-layer glitch-r" />
              <div className="glitch-layer glitch-g" />
              <div className="glitch-layer glitch-b" />
              <div className="scanlines" />
              <div className="noise-overlay" />
            </>
          )}

          {/* Main content */}
          <div className="splash-content">
            {/* Logo section */}
            <motion.div
              className="splash-logo-section"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
            >
              {/* Dragon silhouette */}
              <div className="dragon-silhouette" />

              {/* Title with glow */}
              <h1 className={`splash-title ${phase === 'glitch' ? 'glitch-text' : ''}`} data-text="GAV'S WORLD">
                <span className="title-glow">GAV'S WORLD</span>
                GAV'S WORLD
              </h1>

              {/* Subtitle */}
              <motion.p
                className="splash-tagline"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                ENTER THE REALM OF LEGENDS
              </motion.p>
            </motion.div>

            {/* Loading section */}
            <motion.div
              className="splash-loading-section"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              {/* Hexagonal progress indicator */}
              <div className="hex-progress">
                <svg viewBox="0 0 100 100" className="hex-svg">
                  <defs>
                    <linearGradient id="progressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#4ea8de" />
                      <stop offset="50%" stopColor="#9b5de5" />
                      <stop offset="100%" stopColor="#f472b6" />
                    </linearGradient>
                  </defs>
                  <polygon
                    className="hex-bg"
                    points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5"
                  />
                  <polygon
                    className="hex-progress-fill"
                    points="50,5 95,27.5 95,72.5 50,95 5,72.5 5,27.5"
                    style={{
                      strokeDashoffset: 300 - (progress / 100) * 300
                    }}
                  />
                </svg>
                <span className="hex-percent">{Math.round(progress)}%</span>
              </div>

              {/* Loading bar */}
              <div className="loading-bar-container">
                <div className="loading-bar-track">
                  <motion.div
                    className="loading-bar-fill"
                    style={{ width: `${progress}%` }}
                  />
                  <div className="loading-bar-shine" style={{ width: `${progress}%` }} />
                </div>
                <div className="loading-status">
                  <span className="status-text">{loadingText}</span>
                  <span className="status-dots">
                    {phase === 'loading' && '...'}
                    {phase === 'glitch' && '!!!'}
                  </span>
                </div>
              </div>
            </motion.div>

            {/* Footer */}
            <motion.div
              className="splash-footer"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              transition={{ delay: 1 }}
            >
              <span className="footer-brand">GAVVISION STUDIOS</span>
              <span className="footer-divider">|</span>
              <span className="footer-version">v1.0.0</span>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default SplashScreen;
