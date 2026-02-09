import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import ScaleWrapper from './components/ui/ScaleWrapper';
import TitleBar from './components/ui/TitleBar';
import SplashScreen from './components/ui/SplashScreen';
import MusicPlayer, { PersistentAudioPlayer } from './components/ui/MusicPlayer';
import HubScreen from './screens/HubScreen';
import BattleScreen from './screens/BattleScreen';
import DeckScreen from './screens/DeckScreen';
import CollectionScreen from './screens/CollectionScreen';
import DragonScreen from './screens/DragonScreen';
import ShopScreen from './screens/ShopScreen';
import ArenaSelectScreen from './screens/ArenaSelectScreen';
import DailyWheelScreen from './screens/DailyWheelScreen';
import OnboardingScreen from './screens/OnboardingScreen';
import { useGameStore } from './stores/gameStore';

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const updateDragonMood = useGameStore((state) => state.updateDragonMood);
  const hasCompletedOnboarding = useGameStore((state) => state.hasCompletedOnboarding);
  const resetGame = useGameStore((state) => state.resetGame);

  useEffect(() => {
    // Update dragon mood periodically
    updateDragonMood();
    const interval = setInterval(updateDragonMood, 60000); // Check every minute
    return () => clearInterval(interval);
  }, [updateDragonMood]);

  // Secret reset shortcut for testing (Ctrl+Shift+R)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'R') {
        e.preventDefault();
        if (confirm('Reset game and return to first-run experience?')) {
          resetGame();
          window.location.reload();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resetGame]);

  // Show splash screen on app start
  if (showSplash) {
    return (
      <ScaleWrapper>
        <SplashScreen onComplete={() => setShowSplash(false)} />
      </ScaleWrapper>
    );
  }

  // Show onboarding for first-time users
  if (!hasCompletedOnboarding) {
    return (
      <ScaleWrapper>
        <HashRouter>
          <OnboardingScreen />
        </HashRouter>
      </ScaleWrapper>
    );
  }

  return (
    <ScaleWrapper>
      <HashRouter>
        <div className="app-container">
          <TitleBar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<HubScreen />} />
              <Route path="/battle" element={<BattleScreen />} />
              <Route path="/battle/:enemyId" element={<BattleScreen />} />
              <Route path="/deck" element={<DeckScreen />} />
              <Route path="/collection" element={<CollectionScreen />} />
              <Route path="/dragon" element={<DragonScreen />} />
              <Route path="/shop" element={<ShopScreen />} />
              <Route path="/arenas" element={<ArenaSelectScreen />} />
              <Route path="/wheel" element={<DailyWheelScreen />} />
              <Route path="*" element={<HubScreen />} />
            </Routes>
          </main>
          {/* Persistent Music Player */}
          <PersistentAudioPlayer />
          <MusicPlayer />
        </div>
      </HashRouter>
    </ScaleWrapper>
  );
}

export default App;
