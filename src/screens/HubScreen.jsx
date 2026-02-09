import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore, PLAYER_AVATARS, ROOM_BACKGROUNDS } from '../stores/gameStore';
import { useAppsStore } from '../stores/appsStore';
import { CARDS, getRandomCards } from '../data/cards';
import { initAudio, playSound } from '../utils/audioManager';
import { useScale } from '../components/ui/ScaleWrapper';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import TutorialOverlay from '../components/ui/TutorialOverlay';
import JournalApp from '../components/apps/JournalApp';
import ListMakerApp from '../components/apps/ListMakerApp';
import GameCard from '../components/cards/GameCard';
import ProjectorTV from '../components/ui/ProjectorTV';
import './HubScreen.css';

// Default positions for widgets
const getDefaultPositions = () => ({
  avatar: { x: 20, y: 20, w: 180, h: 280 },
  arenas: { x: 220, y: 100, w: 64, h: 64 },
  deck: { x: 300, y: 100, w: 64, h: 64 },
  collection: { x: 380, y: 100, w: 64, h: 64 },
  shop: { x: 220, y: 180, w: 64, h: 64 },
  dragonBtn: { x: 300, y: 180, w: 64, h: 64 },
  wheel: { x: 380, y: 180, w: 64, h: 64 },
  corkboard: { x: 480, y: 100, w: 240, h: 200 },
  projector: { x: 740, y: 100, w: 64, h: 64 },
  music: { x: 820, y: 100, w: 64, h: 64 },
  journal: { x: 740, y: 180, w: 64, h: 64 },
  lists: { x: 820, y: 180, w: 64, h: 64 },
  miniGame1: { x: 220, y: 260, w: 64, h: 64 },
  miniGame2: { x: 300, y: 260, w: 64, h: 64 },
  colors: { x: 900, y: 100, w: 50, h: 180 },
});

// Shadow container type
const SHADOW_CONTAINER_KEY = 'hub-shadow-containers-v1';

// Minimum sizes for each widget type
const MIN_SIZES = {
  avatar: { w: 120, h: 180 },
  corkboard: { w: 160, h: 120 },
  colors: { w: 40, h: 120 },
  shadow: { w: 80, h: 80 },
  default: { w: 48, h: 48 }
};

// Maximum sizes
const MAX_SIZES = {
  avatar: { w: 400, h: 500 },
  corkboard: { w: 500, h: 400 },
  colors: { w: 80, h: 300 },
  shadow: { w: 600, h: 500 },
  default: { w: 150, h: 150 }
};

// Snap threshold in pixels
const SNAP_THRESHOLD = 12;

// Cheat codes configuration
const CHEAT_CODES = {
  'givemecoins': { type: 'coins', message: 'CHEAT CODE ACCEPTED - 2000 COINS ADDED TO BALANCE' },
  'ineedmythicalpack': { type: 'mythical', message: 'CHEAT CODE ACCEPTED - MYTHICAL PACK ADDED TO REWARDS' },
  'ritualmethis': { type: 'ritual', message: 'CHEAT CODE ACCEPTED - RITUAL MASTER PACK ADDED TO REWARDS' }
};

function HubScreen() {
  const navigate = useNavigate();
  const { scale, baseWidth, baseHeight } = useScale();
  const {
    dragon, canSpinWheel, playerName, playerAvatar, level, coins,
    setPlayerName, setPlayerAvatar, completedTutorial, completeTutorial,
    pendingPacks, claimOnboardingPack, addCards,
    selectedBackground, setSelectedBackground,
    pendingMythicalPacks, pendingRitualPacks,
    cheatAddCoins, cheatAddMythicalPack, cheatAddRitualPack,
    openMythicalPack, openRitualPack
  } = useGameStore();
  const { lists, openMusicPlayer } = useAppsStore();

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showStatsPanel, setShowStatsPanel] = useState(false);
  const [showTutorial, setShowTutorial] = useState(!completedTutorial);
  const [editName, setEditName] = useState(playerName);
  const [activeApp, setActiveApp] = useState(null);
  const [showRewards, setShowRewards] = useState(false);
  const [currentPack, setCurrentPack] = useState(null);
  const [revealedCards, setRevealedCards] = useState([]);
  const [isRevealing, setIsRevealing] = useState(false);
  const [ambientLight, setAmbientLight] = useState('#9b5de5');
  const [projectorOpen, setProjectorOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showBackgroundChooser, setShowBackgroundChooser] = useState(false);
  const [cheatBuffer, setCheatBuffer] = useState('');
  const [showCheatPopup, setShowCheatPopup] = useState(null);

  // Free-form positions
  const [positions, setPositions] = useState(() => {
    const saved = localStorage.getItem('hub-positions-v8');
    if (saved) {
      try { return JSON.parse(saved); } catch { return getDefaultPositions(); }
    }
    return getDefaultPositions();
  });

  // Shadow backing containers
  const [shadowContainers, setShadowContainers] = useState(() => {
    const saved = localStorage.getItem(SHADOW_CONTAINER_KEY);
    if (saved) {
      try { return JSON.parse(saved); } catch { return []; }
    }
    return [];
  });

  // Dragging state
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);

  // Resizing state
  const [resizing, setResizing] = useState(null); // { id, handle }
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, w: 0, h: 0, posX: 0, posY: 0 });

  // Snap lines state
  const [snapLines, setSnapLines] = useState({ horizontal: [], vertical: [] });

  const currentAvatar = PLAYER_AVATARS.find(a => a.id === playerAvatar) || PLAYER_AVATARS[0];
  const wheelAvailable = canSpinWheel();

  useEffect(() => {
    const handleInteraction = () => {
      initAudio();
      document.removeEventListener('click', handleInteraction);
    };
    document.addEventListener('click', handleInteraction);
    return () => document.removeEventListener('click', handleInteraction);
  }, []);

  // Save positions when they change
  useEffect(() => {
    localStorage.setItem('hub-positions-v8', JSON.stringify(positions));
  }, [positions]);

  // Save shadow containers when they change
  useEffect(() => {
    localStorage.setItem(SHADOW_CONTAINER_KEY, JSON.stringify(shadowContainers));
  }, [shadowContainers]);

  // Cheat code listener
  useEffect(() => {
    const handleKeyPress = (e) => {
      // Ignore if typing in an input field
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

      // Add character to buffer
      const newBuffer = (cheatBuffer + e.key.toLowerCase()).slice(-20);
      setCheatBuffer(newBuffer);

      // Check for cheat codes
      for (const [code, config] of Object.entries(CHEAT_CODES)) {
        if (newBuffer.endsWith(code)) {
          // Execute cheat
          switch (config.type) {
            case 'coins':
              cheatAddCoins(2000);
              break;
            case 'mythical':
              cheatAddMythicalPack();
              break;
            case 'ritual':
              cheatAddRitualPack();
              break;
          }
          // Show popup
          setShowCheatPopup(config.message);
          setCheatBuffer('');
          playSound('reward');
          break;
        }
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [cheatBuffer, cheatAddCoins, cheatAddMythicalPack, cheatAddRitualPack]);

  // Get current background
  const currentBackground = ROOM_BACKGROUNDS.find(bg => bg.id === selectedBackground) || ROOM_BACKGROUNDS[0];

  // Calculate snap points from all widgets except the one being dragged/resized
  const getSnapPoints = (excludeId) => {
    const points = { horizontal: [], vertical: [] };
    Object.entries(positions).forEach(([id, pos]) => {
      if (id === excludeId) return;
      // Vertical snap lines (left, center, right edges)
      points.vertical.push(pos.x); // left edge
      points.vertical.push(pos.x + pos.w / 2); // center
      points.vertical.push(pos.x + pos.w); // right edge
      // Horizontal snap lines (top, center, bottom edges)
      points.horizontal.push(pos.y); // top edge
      points.horizontal.push(pos.y + pos.h / 2); // center
      points.horizontal.push(pos.y + pos.h); // bottom edge
    });
    return points;
  };

  // Find nearest snap position
  const findSnap = (value, snapPoints) => {
    for (const point of snapPoints) {
      if (Math.abs(value - point) <= SNAP_THRESHOLD) {
        return point;
      }
    }
    return null;
  };

  // Handle mouse move for dragging with snapping
  useEffect(() => {
    if (!dragging) return;

    const handleMouseMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      // Convert screen coordinates to app coordinates by dividing by scale
      let newX = (e.clientX - rect.left) / scale - dragOffset.x;
      let newY = (e.clientY - rect.top) / scale - dragOffset.y;

      // Check if dragging a shadow container
      if (dragging.startsWith('shadow:')) {
        const shadowId = dragging.replace('shadow:', '');
        const container = shadowContainers.find(c => c.id === shadowId);
        if (!container) return;

        // Use base dimensions for bounds (unscaled)
        const maxX = baseWidth - container.w;
        const maxY = baseHeight - container.h;
        newX = Math.max(0, Math.min(maxX, newX));
        newY = Math.max(0, Math.min(maxY, newY));

        updateShadowContainer(shadowId, { x: newX, y: newY });
        return;
      }

      const widget = positions[dragging];
      // Use base dimensions for bounds (unscaled)
      const maxX = baseWidth - widget.w;
      const maxY = baseHeight - widget.h;

      // Clamp to bounds first
      newX = Math.max(0, Math.min(maxX, newX));
      newY = Math.max(0, Math.min(maxY, newY));

      // Get snap points from other widgets
      const snapPoints = getSnapPoints(dragging);
      const activeSnapLines = { horizontal: [], vertical: [] };

      // Check snapping for left edge
      let snapLeft = findSnap(newX, snapPoints.vertical);
      if (snapLeft !== null) {
        newX = snapLeft;
        activeSnapLines.vertical.push(snapLeft);
      }
      // Check snapping for right edge
      let snapRight = findSnap(newX + widget.w, snapPoints.vertical);
      if (snapRight !== null && snapLeft === null) {
        newX = snapRight - widget.w;
        activeSnapLines.vertical.push(snapRight);
      }
      // Check snapping for center X
      let snapCenterX = findSnap(newX + widget.w / 2, snapPoints.vertical);
      if (snapCenterX !== null && snapLeft === null && snapRight === null) {
        newX = snapCenterX - widget.w / 2;
        activeSnapLines.vertical.push(snapCenterX);
      }

      // Check snapping for top edge
      let snapTop = findSnap(newY, snapPoints.horizontal);
      if (snapTop !== null) {
        newY = snapTop;
        activeSnapLines.horizontal.push(snapTop);
      }
      // Check snapping for bottom edge
      let snapBottom = findSnap(newY + widget.h, snapPoints.horizontal);
      if (snapBottom !== null && snapTop === null) {
        newY = snapBottom - widget.h;
        activeSnapLines.horizontal.push(snapBottom);
      }
      // Check snapping for center Y
      let snapCenterY = findSnap(newY + widget.h / 2, snapPoints.horizontal);
      if (snapCenterY !== null && snapTop === null && snapBottom === null) {
        newY = snapCenterY - widget.h / 2;
        activeSnapLines.horizontal.push(snapCenterY);
      }

      setSnapLines(activeSnapLines);

      setPositions(prev => ({
        ...prev,
        [dragging]: {
          ...prev[dragging],
          x: newX,
          y: newY
        }
      }));
    };

    const handleMouseUp = () => {
      setDragging(null);
      setSnapLines({ horizontal: [], vertical: [] });
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, dragOffset, positions, scale, baseWidth, baseHeight]);

  // Handle mouse move for resizing
  useEffect(() => {
    if (!resizing) return;

    const handleMouseMove = (e) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      // Convert screen coordinates to app coordinates by dividing by scale
      const mouseX = (e.clientX - rect.left) / scale;
      const mouseY = (e.clientY - rect.top) / scale;

      const deltaX = mouseX - resizeStart.x;
      const deltaY = mouseY - resizeStart.y;

      // Check if resizing a shadow container
      const isShadow = resizing.id.startsWith('shadow:');
      const sizeKey = isShadow ? 'shadow' : resizing.id;
      const minSize = MIN_SIZES[sizeKey] || MIN_SIZES.default;
      const maxSize = MAX_SIZES[sizeKey] || MAX_SIZES.default;

      let newW = resizeStart.w;
      let newH = resizeStart.h;
      let newX = resizeStart.posX;
      let newY = resizeStart.posY;

      // Handle different resize handles
      const handle = resizing.handle;

      if (handle.includes('e')) {
        newW = Math.max(minSize.w, Math.min(maxSize.w, resizeStart.w + deltaX));
      }
      if (handle.includes('w')) {
        const widthChange = Math.max(minSize.w, Math.min(maxSize.w, resizeStart.w - deltaX)) - resizeStart.w;
        newW = resizeStart.w + Math.abs(widthChange);
        newX = resizeStart.posX - (widthChange > 0 ? Math.abs(widthChange) : -Math.abs(deltaX));
        newW = Math.max(minSize.w, Math.min(maxSize.w, resizeStart.w - deltaX));
        newX = resizeStart.posX + resizeStart.w - newW;
      }
      if (handle.includes('s')) {
        newH = Math.max(minSize.h, Math.min(maxSize.h, resizeStart.h + deltaY));
      }
      if (handle.includes('n')) {
        newH = Math.max(minSize.h, Math.min(maxSize.h, resizeStart.h - deltaY));
        newY = resizeStart.posY + resizeStart.h - newH;
      }

      // Clamp position to container bounds (use base dimensions)
      newX = Math.max(0, Math.min(baseWidth - newW, newX));
      newY = Math.max(0, Math.min(baseHeight - newH, newY));

      if (isShadow) {
        const shadowId = resizing.id.replace('shadow:', '');
        updateShadowContainer(shadowId, { x: newX, y: newY, w: newW, h: newH });
      } else {
        setPositions(prev => ({
          ...prev,
          [resizing.id]: { x: newX, y: newY, w: newW, h: newH }
        }));
      }
    };

    const handleMouseUp = () => {
      setResizing(null);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [resizing, resizeStart, scale, baseWidth, baseHeight]);

  const startDrag = (id, e) => {
    if (!isEditing || resizing) return;
    e.preventDefault();
    const widget = positions[id];
    setDragOffset({
      x: e.nativeEvent.offsetX,
      y: e.nativeEvent.offsetY
    });
    setDragging(id);
  };

  const startResize = (id, handle, e) => {
    if (!isEditing) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current.getBoundingClientRect();
    const widget = positions[id];
    // Convert screen coordinates to app coordinates
    setResizeStart({
      x: (e.clientX - rect.left) / scale,
      y: (e.clientY - rect.top) / scale,
      w: widget.w,
      h: widget.h,
      posX: widget.x,
      posY: widget.y
    });
    setResizing({ id, handle });
  };

  // Resize handles component
  const ResizeHandles = ({ id }) => {
    if (!isEditing) return null;
    return (
      <>
        <div className="resize-handle resize-n" onMouseDown={(e) => startResize(id, 'n', e)} />
        <div className="resize-handle resize-s" onMouseDown={(e) => startResize(id, 's', e)} />
        <div className="resize-handle resize-e" onMouseDown={(e) => startResize(id, 'e', e)} />
        <div className="resize-handle resize-w" onMouseDown={(e) => startResize(id, 'w', e)} />
        <div className="resize-handle resize-ne" onMouseDown={(e) => startResize(id, 'ne', e)} />
        <div className="resize-handle resize-nw" onMouseDown={(e) => startResize(id, 'nw', e)} />
        <div className="resize-handle resize-se" onMouseDown={(e) => startResize(id, 'se', e)} />
        <div className="resize-handle resize-sw" onMouseDown={(e) => startResize(id, 'sw', e)} />
      </>
    );
  };

  const resetLayout = () => {
    const def = getDefaultPositions();
    setPositions(def);
    localStorage.setItem('hub-positions-v8', JSON.stringify(def));
  };

  // Add a new shadow container
  const addShadowContainer = () => {
    const newId = `shadow_${Date.now()}`;
    setShadowContainers(prev => [...prev, {
      id: newId,
      x: 100,
      y: 150,
      w: 200,
      h: 150,
      opacity: 0.6,
      blur: 20,
      color: '#000000',
      borderRadius: 16
    }]);
  };

  // Remove a shadow container
  const removeShadowContainer = (id) => {
    setShadowContainers(prev => prev.filter(c => c.id !== id));
  };

  // Update shadow container position/size
  const updateShadowContainer = (id, updates) => {
    setShadowContainers(prev => prev.map(c =>
      c.id === id ? { ...c, ...updates } : c
    ));
  };

  // Start drag for shadow container
  const startShadowDrag = (id, e) => {
    if (!isEditing || resizing) return;
    e.preventDefault();
    setDragOffset({
      x: e.nativeEvent.offsetX,
      y: e.nativeEvent.offsetY
    });
    setDragging(`shadow:${id}`);
  };

  // Start resize for shadow container
  const startShadowResize = (id, handle, e) => {
    if (!isEditing) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = containerRef.current.getBoundingClientRect();
    const container = shadowContainers.find(c => c.id === id);
    // Convert screen coordinates to app coordinates
    setResizeStart({
      x: (e.clientX - rect.left) / scale,
      y: (e.clientY - rect.top) / scale,
      w: container.w,
      h: container.h,
      posX: container.x,
      posY: container.y
    });
    setResizing({ id: `shadow:${id}`, handle });
  };

  const handleTutorialComplete = () => { completeTutorial(); setShowTutorial(false); };

  const handleOpenPack = () => {
    if (pendingPacks <= 0) return;
    const packCards = getRandomCards(5, { common: 40, uncommon: 35, rare: 20, legendary: 5 });
    setCurrentPack(packCards);
    setRevealedCards([]);
    setIsRevealing(true);
    playSound('cardPlay');
    packCards.forEach((card, index) => {
      setTimeout(() => {
        setRevealedCards(prev => [...prev, index]);
        if (index === packCards.length - 1) setIsRevealing(false);
      }, (index + 1) * 500);
    });
  };

  const handleClaimPack = () => {
    if (currentPack) { addCards(currentPack.map(c => c.id)); claimOnboardingPack(); playSound('reward'); }
    setCurrentPack(null);
    setRevealedCards([]);
    if (pendingPacks <= 1) setShowRewards(false);
  };

  // Dragon images with mood support
  const getDragonImage = (stage, mood) => {
    const moodName = mood || 'neutral';
    return `/assets/dragon/dragon_${stage}_${moodName}.png`;
  };

  const getRotation = (i) => [-3, 2, -2, 4][i] || 0;

  // Icon widget component
  const IconWidget = ({ id, icon, fallbackEmoji, onClick, notif, tooltip, hideLabel }) => {
    const pos = positions[id];
    return (
      <div
        className={`hub-icon ${isEditing ? 'editing' : ''} ${dragging === id ? 'dragging' : ''} ${resizing?.id === id ? 'resizing' : ''}`}
        style={{ left: pos.x, top: pos.y, width: pos.w, height: pos.h }}
        onMouseDown={(e) => startDrag(id, e)}
        onClick={() => !isEditing && onClick()}
        title={tooltip}
      >
        <img src={`/assets/hub-icons/${icon}`} alt="" onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
        <span className="icon-fallback" style={{ display: 'none' }}>{fallbackEmoji}</span>
        {notif && <span className="icon-notif" />}
        {!hideLabel && <span className="icon-label">{tooltip}</span>}
        <ResizeHandles id={id} />
      </div>
    );
  };

  return (
    <div className="hub-screen">
      <div className="hub-background" style={{ backgroundImage: `url('${currentBackground.path}')` }} />
      <div className="hub-overlay" />
      {ambientLight && <div className="ambient-light-overlay" style={{ background: `radial-gradient(ellipse 80% 60% at 50% 20%, ${ambientLight}25 0%, transparent 70%)` }} />}

      <div className="hub-container">
        <div className="hub-topbar">
          <div className="dragon-topbar" onClick={() => navigate('/dragon')}>
            <img src={getDragonImage(dragon.stage, dragon.mood)} alt="" className="dragon-topbar-img" />
            <div className="dragon-topbar-info">
              <span className="dragon-topbar-name">{dragon.name}</span>
              <span className="dragon-topbar-level">Lv.{dragon.level}</span>
            </div>
          </div>

          <div className="topbar-center">
            <button className="bg-chooser-btn" onClick={() => setShowBackgroundChooser(true)} title="Change Background">
              🖼️
            </button>
            <button className={`edit-layout-btn ${isEditing ? 'active' : ''}`} onClick={() => setIsEditing(!isEditing)}>
              {isEditing ? '✓ Done' : '✏️ Edit'}
            </button>
            {isEditing && (
              <>
                <button className="add-shadow-btn" onClick={addShadowContainer}>+ Shadow</button>
                <button className="reset-layout-btn" onClick={resetLayout}>↺ Reset</button>
              </>
            )}
          </div>

          <div className="topbar-right">
            {(pendingPacks > 0 || pendingMythicalPacks > 0 || pendingRitualPacks > 0) && (
              <div className="rewards-chest" onClick={() => setShowRewards(true)}>
                <span>🎁</span>
                <div className="chest-badge">{pendingPacks + pendingMythicalPacks + pendingRitualPacks}</div>
              </div>
            )}
            <div className="coin-badge">
              <span>🪙</span>
              <span className="coin-value">{coins.toLocaleString()}</span>
            </div>
          </div>
        </div>

        <div className={`hub-canvas ${isEditing ? 'editing' : ''}`} ref={containerRef}>
          {/* Snap Lines */}
          {snapLines.vertical.map((x, i) => (
            <div key={`v-${i}`} className="snap-line snap-line-vertical" style={{ left: x }} />
          ))}
          {snapLines.horizontal.map((y, i) => (
            <div key={`h-${i}`} className="snap-line snap-line-horizontal" style={{ top: y }} />
          ))}

          {/* Shadow Backing Containers - rendered first so they appear behind */}
          {shadowContainers.map(container => (
            <div
              key={container.id}
              className={`shadow-container ${isEditing ? 'editing' : ''} ${dragging === `shadow:${container.id}` ? 'dragging' : ''} ${resizing?.id === `shadow:${container.id}` ? 'resizing' : ''}`}
              style={{
                left: container.x,
                top: container.y,
                width: container.w,
                height: container.h,
                background: `${container.color}${Math.round(container.opacity * 255).toString(16).padStart(2, '0')}`,
                borderRadius: container.borderRadius,
                boxShadow: `0 4px ${container.blur}px rgba(0, 0, 0, 0.5)`
              }}
              onMouseDown={(e) => startShadowDrag(container.id, e)}
            >
              {isEditing && (
                <>
                  <button className="shadow-remove-btn" onClick={(e) => { e.stopPropagation(); removeShadowContainer(container.id); }}>×</button>
                  <div className="resize-handle resize-n" onMouseDown={(e) => startShadowResize(container.id, 'n', e)} />
                  <div className="resize-handle resize-s" onMouseDown={(e) => startShadowResize(container.id, 's', e)} />
                  <div className="resize-handle resize-e" onMouseDown={(e) => startShadowResize(container.id, 'e', e)} />
                  <div className="resize-handle resize-w" onMouseDown={(e) => startShadowResize(container.id, 'w', e)} />
                  <div className="resize-handle resize-ne" onMouseDown={(e) => startShadowResize(container.id, 'ne', e)} />
                  <div className="resize-handle resize-nw" onMouseDown={(e) => startShadowResize(container.id, 'nw', e)} />
                  <div className="resize-handle resize-se" onMouseDown={(e) => startShadowResize(container.id, 'se', e)} />
                  <div className="resize-handle resize-sw" onMouseDown={(e) => startShadowResize(container.id, 'sw', e)} />
                </>
              )}
            </div>
          ))}

          {/* Avatar Panel */}
          <div
            className={`avatar-panel ${isEditing ? 'editing' : ''} ${dragging === 'avatar' ? 'dragging' : ''} ${resizing?.id === 'avatar' ? 'resizing' : ''}`}
            style={{ left: positions.avatar?.x || 20, top: positions.avatar?.y || 20, width: positions.avatar?.w || 180, height: positions.avatar?.h || 280 }}
            onMouseDown={(e) => startDrag('avatar', e)}
            onClick={() => !isEditing && setShowStatsPanel(true)}
          >
            <div className="avatar-frame">
              <img src={currentAvatar.path} alt="" className="avatar-img" />
            </div>
            <span className="avatar-name">{playerName}</span>
            <span className="avatar-level">Level {level}</span>
            <div className="avatar-quick-stats">
              <span className="stat-item">🪙 {coins.toLocaleString()}</span>
              <span className="stat-item">🃏 {useGameStore.getState().collection?.length || 0}</span>
            </div>
            <ResizeHandles id="avatar" />
          </div>

          {/* Card Game Icons */}
          <IconWidget id="arenas" icon="hub_arenas.png" fallbackEmoji="⚔️" onClick={() => navigate('/arenas')} tooltip="Arenas" />
          <IconWidget id="deck" icon="hub_deck.png" fallbackEmoji="🃏" onClick={() => navigate('/deck')} tooltip="Deck" />
          <IconWidget id="collection" icon="hub_collection.png" fallbackEmoji="📚" onClick={() => navigate('/collection')} tooltip="Collection" />
          <IconWidget id="shop" icon="hub_shop.png" fallbackEmoji="🛒" onClick={() => navigate('/shop')} tooltip="Shop" />
          <IconWidget id="dragonBtn" icon="hub_dragon.png" fallbackEmoji="🐉" onClick={() => navigate('/dragon')} tooltip="Dragon" />
          <IconWidget id="wheel" icon="hub_wheel.png" fallbackEmoji="🎡" onClick={() => navigate('/wheel')} notif={wheelAvailable} tooltip="Daily Spin" />

          {/* Smart Home Icons */}
          <IconWidget id="projector" icon="hub_projector.png" fallbackEmoji="📽️" onClick={() => setProjectorOpen(true)} tooltip="Projector" />
          <IconWidget id="music" icon="hub_music.png" fallbackEmoji="🎵" onClick={openMusicPlayer} tooltip="Music" />
          <IconWidget id="journal" icon="hub_journal.png" fallbackEmoji="📔" onClick={() => setActiveApp('journal')} tooltip="Journal" />
          <IconWidget id="lists" icon="hub_lists.png" fallbackEmoji="📋" onClick={() => setActiveApp('lists')} tooltip="Lists" />

          {/* Mini Games */}
          <IconWidget id="miniGame1" icon="hub_slots.png" fallbackEmoji="🎰" onClick={() => {}} tooltip="Slots" />
          <IconWidget id="miniGame2" icon="hub_target.png" fallbackEmoji="🎯" onClick={() => {}} tooltip="Target" />

          {/* Color Picker - stays as panel */}
          <div
            className={`colors-panel ${isEditing ? 'editing' : ''} ${dragging === 'colors' ? 'dragging' : ''} ${resizing?.id === 'colors' ? 'resizing' : ''}`}
            style={{ left: positions.colors.x, top: positions.colors.y, width: positions.colors.w, height: positions.colors.h }}
            onMouseDown={(e) => startDrag('colors', e)}
          >
            {['#9b5de5', '#4ea8de', '#22c55e', '#f59e0b', '#ef4444', '#ec4899'].map(c => (
              <button key={c} className={`color-dot ${ambientLight === c ? 'active' : ''}`} style={{ background: c }} onClick={(e) => { e.stopPropagation(); if (!isEditing) setAmbientLight(c); }} />
            ))}
            <ResizeHandles id="colors" />
          </div>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {activeApp && (
          <motion.div className="app-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setActiveApp(null)}>
            <motion.div className="app-modal" initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} onClick={e => e.stopPropagation()}>
              {activeApp === 'journal' && <JournalApp onClose={() => setActiveApp(null)} />}
              {activeApp === 'lists' && <ListMakerApp onClose={() => setActiveApp(null)} />}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Modal isOpen={showProfileModal} onClose={() => setShowProfileModal(false)} title="Profile">
        <div className="profile-modal-content">
          <input type="text" className="profile-name-input" value={editName} onChange={e => setEditName(e.target.value)} maxLength={20} />
          <Button variant="primary" onClick={() => { if (editName.trim()) setPlayerName(editName.trim()); }}>Save</Button>
          <div className="avatar-grid">
            {PLAYER_AVATARS.map(a => (
              <div key={a.id} className={`avatar-option ${playerAvatar === a.id ? 'selected' : ''}`} onClick={() => setPlayerAvatar(a.id)}>
                <img src={a.path} alt="" />
              </div>
            ))}
          </div>
          <button
            className="dev-reset-btn"
            onClick={() => {
              if (confirm('Reset ALL data and restart as new user?')) {
                localStorage.clear();
                window.location.reload();
              }
            }}
          >
            DEV: Reset App
          </button>
        </div>
      </Modal>

      {/* Stats Panel Modal */}
      <AnimatePresence>
        {showStatsPanel && (
          <motion.div className="stats-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowStatsPanel(false)}>
            <motion.div className="stats-modal" initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()}>
              <button className="stats-close" onClick={() => setShowStatsPanel(false)}>✕</button>
              <div className="stats-header">
                <div className="stats-avatar-large">
                  <img src={currentAvatar.path} alt="" />
                </div>
                <div className="stats-title">
                  <h2>{playerName}</h2>
                  <span className="stats-subtitle">Level {level} Duelist</span>
                </div>
                <button className="edit-profile-btn" onClick={() => { setShowStatsPanel(false); setShowProfileModal(true); }}>✏️</button>
              </div>
              <div className="stats-grid">
                <div className="stat-box">
                  <span className="stat-icon">🪙</span>
                  <span className="stat-value">{coins.toLocaleString()}</span>
                  <span className="stat-label">Gold</span>
                </div>
                <div className="stat-box">
                  <span className="stat-icon">🃏</span>
                  <span className="stat-value">{useGameStore.getState().collection?.length || 0}</span>
                  <span className="stat-label">Cards</span>
                </div>
                <div className="stat-box">
                  <span className="stat-icon">⚔️</span>
                  <span className="stat-value">{useGameStore.getState().wins || 0}</span>
                  <span className="stat-label">Wins</span>
                </div>
                <div className="stat-box">
                  <span className="stat-icon">🐉</span>
                  <span className="stat-value">{dragon.level}</span>
                  <span className="stat-label">Dragon Lv</span>
                </div>
                <div className="stat-box">
                  <span className="stat-icon">🏆</span>
                  <span className="stat-value">{useGameStore.getState().highestArena || 1}</span>
                  <span className="stat-label">Arena</span>
                </div>
                <div className="stat-box">
                  <span className="stat-icon">📅</span>
                  <span className="stat-value">{useGameStore.getState().loginStreak || 1}</span>
                  <span className="stat-label">Streak</span>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showRewards && (
          <motion.div className="rewards-modal-overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !isRevealing && setShowRewards(false)}>
            <motion.div className="rewards-modal" onClick={e => e.stopPropagation()}>
              <button className="rewards-close" onClick={() => !isRevealing && setShowRewards(false)}>✕</button>
              <h2>Rewards!</h2>
              {!currentPack ? (
                <div className="rewards-ready">
                  <div className="pack-options">
                    {pendingPacks > 0 && (
                      <div className="pack-option" onClick={handleOpenPack}>
                        <div className="pack-image">🎁</div>
                        <span className="pack-label">Standard Pack</span>
                        <span className="pack-count">x{pendingPacks}</span>
                      </div>
                    )}
                    {pendingMythicalPacks > 0 && (
                      <div className="pack-option mythical-pack" onClick={() => {
                        const cards = openMythicalPack();
                        if (cards) {
                          setCurrentPack(cards);
                          setRevealedCards([]);
                          setIsRevealing(true);
                          playSound('cardPlay');
                          cards.forEach((_, index) => {
                            setTimeout(() => {
                              setRevealedCards(prev => [...prev, index]);
                              if (index === cards.length - 1) setIsRevealing(false);
                            }, (index + 1) * 500);
                          });
                        }
                      }}>
                        <div className="pack-image">✨</div>
                        <span className="pack-label">Mythical Pack</span>
                        <span className="pack-count">x{pendingMythicalPacks}</span>
                      </div>
                    )}
                    {pendingRitualPacks > 0 && (
                      <div className="pack-option ritual-pack" onClick={() => {
                        const cards = openRitualPack();
                        if (cards) {
                          setCurrentPack(cards);
                          setRevealedCards([]);
                          setIsRevealing(true);
                          playSound('cardPlay');
                          cards.forEach((_, index) => {
                            setTimeout(() => {
                              setRevealedCards(prev => [...prev, index]);
                              if (index === cards.length - 1) setIsRevealing(false);
                            }, (index + 1) * 500);
                          });
                        }
                      }}>
                        <div className="pack-image">🔮</div>
                        <span className="pack-label">Ritual Master Pack</span>
                        <span className="pack-count">x{pendingRitualPacks}</span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="pack-cards">
                  {currentPack.map((card, i) => (
                    <div key={i} className={`pack-card ${revealedCards.includes(i) ? 'revealed' : ''}`}>
                      {revealedCards.includes(i) ? <GameCard card={card} size="small" /> : <div className="pack-card-back">?</div>}
                    </div>
                  ))}
                </div>
              )}
              {currentPack && !isRevealing && <Button variant="secondary" onClick={handleClaimPack}>Claim</Button>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Chooser Modal */}
      <AnimatePresence>
        {showBackgroundChooser && (
          <motion.div
            className="bg-chooser-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowBackgroundChooser(false)}
          >
            <motion.div
              className="bg-chooser-modal"
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
            >
              <button className="bg-chooser-close" onClick={() => setShowBackgroundChooser(false)}>✕</button>
              <h2>Choose Your Room</h2>
              <div className="bg-chooser-grid">
                {ROOM_BACKGROUNDS.map(bg => (
                  <div
                    key={bg.id}
                    className={`bg-option ${selectedBackground === bg.id ? 'selected' : ''}`}
                    onClick={() => {
                      setSelectedBackground(bg.id);
                      playSound('cardPlay');
                    }}
                  >
                    <div className="bg-preview" style={{ backgroundImage: `url('${bg.path}')` }} />
                    <span className="bg-name">{bg.name}</span>
                    {selectedBackground === bg.id && <span className="bg-check">✓</span>}
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cheat Code Popup */}
      <AnimatePresence>
        {showCheatPopup && (
          <motion.div
            className="cheat-popup-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              className="cheat-popup"
              initial={{ scale: 0.5, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 10 }}
            >
              <div className="cheat-icon">🎮</div>
              <p className="cheat-message">{showCheatPopup}</p>
              <button className="cheat-ok-btn" onClick={() => setShowCheatPopup(null)}>OK</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <TutorialOverlay isOpen={showTutorial} onClose={() => setShowTutorial(false)} onComplete={handleTutorialComplete} />
      <ProjectorTV isOpen={projectorOpen} onClose={() => setProjectorOpen(false)} />
          </div>
  );
}

export default HubScreen;
