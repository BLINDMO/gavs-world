import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../stores/gameStore';
import { WHEEL_SEGMENTS, spinWheel, getTimeUntilNextSpin, getSegmentStartAngle, getSegmentAngle } from '../data/wheelRewards';
import { getRandomCards } from '../data/cards';
import Button from '../components/ui/Button';
import './DailyWheelScreen.css';

// Icons for different reward types
const RewardIcon = ({ type, value, isMega }) => {
  if (isMega) {
    return <span className="reward-emoji">👑</span>;
  }
  if (type === 'coins' || type === 'mega') {
    return <span className="reward-emoji">🪙</span>;
  } else if (type === 'dragon_xp') {
    return <span className="reward-emoji">🐉</span>;
  } else if (type === 'pack') {
    if (value === 'legendary') return <span className="reward-emoji">👑</span>;
    if (value === 'rare') return <span className="reward-emoji">💎</span>;
    return <span className="reward-emoji">📦</span>;
  }
  return null;
};

function DailyWheelScreen() {
  const navigate = useNavigate();
  const { canSpinWheel, recordWheelSpin, addCoins, addDragonXP, addCards, lastWheelSpin } = useGameStore();

  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [reward, setReward] = useState(null);
  const [showReward, setShowReward] = useState(false);
  const [timeUntilSpin, setTimeUntilSpin] = useState(null);

  const spinTimeoutRef = useRef(null);
  const timerRef = useRef(null);

  // Update countdown timer
  useEffect(() => {
    const updateTimer = () => {
      if (lastWheelSpin && !canSpinWheel()) {
        setTimeUntilSpin(getTimeUntilNextSpin(lastWheelSpin));
      } else {
        setTimeUntilSpin(null);
      }
    };

    updateTimer();
    timerRef.current = setInterval(updateTimer, 60000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [lastWheelSpin, canSpinWheel]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (spinTimeoutRef.current) {
        clearTimeout(spinTimeoutRef.current);
      }
    };
  }, []);

  const canSpin = canSpinWheel() && !isSpinning;

  const handleSpin = () => {
    if (!canSpin) return;

    setIsSpinning(true);

    // Get random reward
    const won = spinWheel();
    const segmentIndex = WHEEL_SEGMENTS.findIndex(s => s.id === won.id);

    // Calculate where the center of the winning segment is
    const segmentStartAngle = getSegmentStartAngle(segmentIndex);
    const segmentSpan = getSegmentAngle(segmentIndex);
    const segmentCenterAngle = segmentStartAngle + segmentSpan / 2;

    // The pointer is at the top (0 degrees). We need to rotate the wheel
    // so that the winning segment's center aligns with the pointer.
    // Since CSS rotation is clockwise, rotating by X moves things at angle 0 to angle X.
    // So to bring segment at angle A to the top (angle 0), we rotate by (360 - A).
    const fullSpins = (4 + Math.random() * 2) * 360;
    const newRotation = rotation + fullSpins + (360 - segmentCenterAngle);

    setRotation(newRotation);

    // Apply reward after spin
    spinTimeoutRef.current = setTimeout(() => {
      setIsSpinning(false);
      setReward(won);
      setShowReward(true);

      // Apply the reward
      switch (won.type) {
        case 'coins':
          addCoins(won.value);
          break;
        case 'mega':
          addCoins(won.value);
          break;
        case 'dragon_xp':
          addDragonXP(won.value);
          break;
        case 'pack': {
          const packSizes = { common: 3, rare: 5, legendary: 5 };
          const packWeights = {
            common: { common: 70, uncommon: 25, rare: 5, legendary: 0 },
            rare: { common: 40, uncommon: 35, rare: 20, legendary: 5 },
            legendary: { common: 20, uncommon: 30, rare: 35, legendary: 15 }
          };
          const cards = getRandomCards(packSizes[won.value], packWeights[won.value]);
          addCards(cards.map(c => c.id));
          break;
        }
      }

      recordWheelSpin();
    }, 5000);
  };

  const handleCloseReward = () => {
    setShowReward(false);
    setReward(null);
  };

  // Generate wheel segments as SVG paths with variable sizes
  const renderWheelSegments = () => {
    const centerX = 200;
    const centerY = 200;
    const radius = 180;
    const innerRadius = 45;

    return WHEEL_SEGMENTS.map((segment, index) => {
      const startAngleDeg = getSegmentStartAngle(index);
      const spanDeg = getSegmentAngle(index);
      const endAngleDeg = startAngleDeg + spanDeg;

      // Convert to radians, offset by -90 to start from top
      const startAngle = (startAngleDeg - 90) * (Math.PI / 180);
      const endAngle = (endAngleDeg - 90) * (Math.PI / 180);

      const x1 = centerX + radius * Math.cos(startAngle);
      const y1 = centerY + radius * Math.sin(startAngle);
      const x2 = centerX + radius * Math.cos(endAngle);
      const y2 = centerY + radius * Math.sin(endAngle);
      const x3 = centerX + innerRadius * Math.cos(endAngle);
      const y3 = centerY + innerRadius * Math.sin(endAngle);
      const x4 = centerX + innerRadius * Math.cos(startAngle);
      const y4 = centerY + innerRadius * Math.sin(startAngle);

      const largeArcFlag = spanDeg > 180 ? 1 : 0;

      const pathD = `
        M ${x1} ${y1}
        A ${radius} ${radius} 0 ${largeArcFlag} 1 ${x2} ${y2}
        L ${x3} ${y3}
        A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 0 ${x4} ${y4}
        Z
      `;

      // Calculate label position
      const midAngleDeg = startAngleDeg + spanDeg / 2;
      const midAngle = (midAngleDeg - 90) * (Math.PI / 180);
      const labelRadius = (radius + innerRadius) / 2 + 15;
      const labelX = centerX + labelRadius * Math.cos(midAngle);
      const labelY = centerY + labelRadius * Math.sin(midAngle);
      const labelRotation = midAngleDeg;

      // Icon position (closer to outer edge)
      const iconRadius = radius - 35;
      const iconX = centerX + iconRadius * Math.cos(midAngle);
      const iconY = centerY + iconRadius * Math.sin(midAngle);

      // Check if this is the mega prize for special styling
      const isMega = segment.isMega;

      return (
        <g key={segment.id}>
          {/* Mega prize glow effect */}
          {isMega && (
            <path
              d={pathD}
              fill="none"
              stroke="#FFD700"
              strokeWidth="4"
              filter="url(#megaGlow)"
              className="mega-segment-glow"
            />
          )}
          {/* Segment path */}
          <path
            d={pathD}
            fill={segment.color}
            stroke={isMega ? "#FFD700" : "rgba(0,0,0,0.3)"}
            strokeWidth={isMega ? 2 : 1}
            className={`wheel-segment-path ${isMega ? 'mega-segment' : ''}`}
          />
          {/* Segment highlight gradient */}
          <path
            d={pathD}
            fill={isMega ? "url(#megaGradient)" : "url(#segmentGradient)"}
            className="wheel-segment-highlight"
          />
          {/* Label text - only show if segment is wide enough */}
          {spanDeg > 20 && (
            <text
              x={labelX}
              y={labelY}
              textAnchor="middle"
              dominantBaseline="middle"
              transform={`rotate(${labelRotation}, ${labelX}, ${labelY})`}
              className={`wheel-segment-text ${isMega ? 'mega-text' : ''}`}
            >
              {segment.label}
            </text>
          )}
          {/* Icon - only show if segment is wide enough */}
          {spanDeg > 15 && (
            <text
              x={iconX}
              y={iconY}
              textAnchor="middle"
              dominantBaseline="middle"
              className={`wheel-segment-icon ${isMega ? 'mega-icon' : ''}`}
            >
              {segment.isMega && '⭐'}
              {!segment.isMega && segment.type === 'coins' && '🪙'}
              {!segment.isMega && segment.type === 'dragon_xp' && '🐉'}
              {!segment.isMega && segment.type === 'pack' && segment.value === 'legendary' && '👑'}
              {!segment.isMega && segment.type === 'pack' && segment.value === 'rare' && '💎'}
              {!segment.isMega && segment.type === 'pack' && segment.value === 'common' && '📦'}
            </text>
          )}
        </g>
      );
    });
  };

  // Generate decorative pegs around the wheel
  const renderPegs = () => {
    const pegs = [];
    const numPegs = 36;
    const centerX = 200;
    const centerY = 200;
    const pegRadius = 190;

    for (let i = 0; i < numPegs; i++) {
      const angle = (i * (360 / numPegs) - 90) * (Math.PI / 180);
      const x = centerX + pegRadius * Math.cos(angle);
      const y = centerY + pegRadius * Math.sin(angle);
      const isHighlight = i % 4 === 0;

      pegs.push(
        <circle
          key={i}
          cx={x}
          cy={y}
          r={isHighlight ? 6 : 4}
          className={`wheel-peg ${isHighlight ? 'highlight' : ''}`}
        />
      );
    }
    return pegs;
  };

  return (
    <div className="wheel-screen">
      <div className="wheel-bg-gradient" />

      <div className="wheel-header">
        <button className="back-btn" onClick={() => navigate('/')}>
          <span className="back-arrow">←</span>
          <span>Back</span>
        </button>
        <div className="wheel-title-section">
          <h1 className="wheel-title">Daily Spin</h1>
          <p className="wheel-subtitle">Try your luck once per day!</p>
        </div>
      </div>

      <div className="wheel-content">
        <div className="wheel-stage">
          {/* Outer glow ring */}
          <div className="wheel-outer-glow" />

          {/* Main wheel container */}
          <div className="wheel-container">
            {/* Pointer */}
            <div className="wheel-pointer-container">
              <div className="wheel-pointer">
                <div className="pointer-arrow" />
                <div className="pointer-base" />
              </div>
            </div>

            {/* Spinning wheel */}
            <motion.div
              className="wheel-spinner"
              animate={{ rotate: rotation }}
              transition={{
                duration: 5,
                ease: [0.2, 0.8, 0.2, 1]
              }}
            >
              <svg viewBox="0 0 400 400" className="wheel-svg">
                <defs>
                  <linearGradient id="segmentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.15)" />
                    <stop offset="50%" stopColor="rgba(255,255,255,0)" />
                    <stop offset="100%" stopColor="rgba(0,0,0,0.1)" />
                  </linearGradient>
                  <linearGradient id="megaGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
                    <stop offset="50%" stopColor="rgba(255,215,0,0.3)" />
                    <stop offset="100%" stopColor="rgba(255,200,0,0.2)" />
                  </linearGradient>
                  <filter id="wheelShadow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="4" stdDeviation="8" floodOpacity="0.4" />
                  </filter>
                  <filter id="megaGlow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(255,215,0,0.3)" />
                    <stop offset="100%" stopColor="rgba(255,215,0,0)" />
                  </radialGradient>
                </defs>

                {/* Wheel border/rim */}
                <circle cx="200" cy="200" r="195" className="wheel-rim" />

                {/* Segments */}
                <g filter="url(#wheelShadow)">
                  {renderWheelSegments()}
                </g>

                {/* Inner decorative ring */}
                <circle cx="200" cy="200" r="50" className="wheel-inner-ring" />

                {/* Center hub */}
                <circle cx="200" cy="200" r="42" className="wheel-hub" />
                <circle cx="200" cy="200" r="36" className="wheel-hub-inner" />
                <circle cx="200" cy="200" r="28" fill="url(#centerGlow)" />

                {/* Pegs */}
                {renderPegs()}
              </svg>
            </motion.div>
          </div>
        </div>

        {/* Action area */}
        <div className="wheel-actions">
          {canSpin ? (
            <motion.button
              className="spin-button"
              onClick={handleSpin}
              disabled={isSpinning}
              whileHover={{ scale: isSpinning ? 1 : 1.05 }}
              whileTap={{ scale: isSpinning ? 1 : 0.95 }}
            >
              <span className="spin-button-glow" />
              <span className="spin-button-text">
                {isSpinning ? 'Spinning...' : 'SPIN!'}
              </span>
            </motion.button>
          ) : (
            <div className="cooldown-display">
              <div className="cooldown-icon">⏰</div>
              <p className="cooldown-text">Come back tomorrow!</p>
              {timeUntilSpin && (
                <p className="cooldown-timer">
                  {timeUntilSpin.hours}h {timeUntilSpin.minutes}m remaining
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Reward Modal */}
      <AnimatePresence>
        {showReward && reward && (
          <motion.div
            className="reward-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleCloseReward}
          >
            <motion.div
              className={`reward-modal ${reward.isMega ? 'mega-reward' : ''}`}
              initial={{ scale: 0.5, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.5, y: 50 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="reward-modal-glow" style={{ background: `radial-gradient(circle, ${reward.color}40 0%, transparent 70%)` }} />

              {reward.isMega && (
                <div className="mega-celebration">
                  <span>✨</span>
                  <span>🎉</span>
                  <span>✨</span>
                </div>
              )}

              <div className={`reward-badge ${reward.isMega ? 'mega-badge' : ''}`} style={{ background: reward.color }}>
                <RewardIcon type={reward.type} value={reward.value} isMega={reward.isMega} />
              </div>

              <h2 className="reward-modal-title">{reward.isMega ? 'MEGA WIN!' : 'You Won!'}</h2>
              <h3 className={`reward-modal-prize ${reward.isMega ? 'mega-prize-text' : ''}`}>{reward.label}</h3>

              <p className="reward-modal-desc">
                {reward.type === 'coins' && `${reward.value} coins have been added to your account!`}
                {reward.type === 'mega' && `JACKPOT! ${reward.value} coins have been added!`}
                {reward.type === 'dragon_xp' && `Your dragon gained ${reward.value} XP!`}
                {reward.type === 'pack' && `A ${reward.value} card pack has been added to your inventory!`}
              </p>

              <Button variant="primary" onClick={handleCloseReward} className="reward-claim-btn">
                {reward.isMega ? 'AMAZING!' : 'Awesome!'}
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DailyWheelScreen;
