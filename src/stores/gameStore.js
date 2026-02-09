import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { STARTER_DECK, getRandomCards, CARDS } from '../data/cards.js';

// Available player avatars
export const PLAYER_AVATARS = [
  { id: 'avatar_gav', name: 'Gav', path: '/assets/avatars/gav.png' },
  { id: 'avatar_warrior', name: 'Warrior', path: '/assets/avatars/avatar_warrior.png' },
  { id: 'avatar_mage', name: 'Mage', path: '/assets/avatars/avatar_mage.png' },
  { id: 'avatar_rogue', name: 'Rogue', path: '/assets/avatars/avatar_rogue.png' },
  { id: 'avatar_healer', name: 'Healer', path: '/assets/avatars/avatar_healer.png' },
  { id: 'avatar_knight', name: 'Knight', path: '/assets/avatars/avatar_knight.png' },
  { id: 'avatar_ranger', name: 'Ranger', path: '/assets/avatars/avatar_ranger.png' },
  { id: 'avatar_necromancer', name: 'Necromancer', path: '/assets/avatars/avatar_necromancer.png' },
  { id: 'avatar_druid', name: 'Druid', path: '/assets/avatars/avatar_druid.png' }
];

// Available room backgrounds
export const ROOM_BACKGROUNDS = [
  { id: 'default', name: 'Default Room', path: '/assets/backgrounds/arena_hub.png' },
  { id: 'cozy_gaming', name: 'Cozy Gaming Den', path: '/assets/backgrounds/room_cozy_gaming.png' },
  { id: 'wizard_study', name: 'Wizard Study', path: '/assets/backgrounds/room_wizard_study.png' },
  { id: 'space_station', name: 'Space Station', path: '/assets/backgrounds/room_space_station.png' },
  { id: 'dragon_lair', name: 'Dragon Lair', path: '/assets/backgrounds/room_dragon_lair.png' },
  { id: 'forest_treehouse', name: 'Forest Treehouse', path: '/assets/backgrounds/room_forest_treehouse.png' },
  { id: 'underwater_dome', name: 'Underwater Dome', path: '/assets/backgrounds/room_underwater_dome.png' },
  { id: 'steampunk_workshop', name: 'Steampunk Workshop', path: '/assets/backgrounds/room_steampunk_workshop.png' },
  { id: 'crystal_cave', name: 'Crystal Cave', path: '/assets/backgrounds/room_crystal_cave.png' },
  { id: 'japanese_shrine', name: 'Japanese Shrine', path: '/assets/backgrounds/room_japanese_shrine.png' },
  { id: 'cyberpunk_loft', name: 'Cyberpunk Loft', path: '/assets/backgrounds/room_cyberpunk_loft.png' }
];

// Ritual card IDs for the Ritual Master Pack
const RITUAL_CARD_IDS = [
  'ritual_shard_creation',
  'ritual_shard_power',
  'ritual_shard_knowledge',
  'ritual_shard_spirit',
  'ritual_ancestral_awakening'
];

// Mythical card IDs for the Mythical Pack
const MYTHICAL_CARD_IDS = [
  'mythical_chronos',
  'mythical_gaia',
  'mythical_void_emperor',
  'mythical_celestial_phoenix',
  'mythical_storm_sovereign',
  'mythical_abyss_dragon'
];

const INITIAL_STATE = {
  // First run flag
  hasCompletedOnboarding: false,
  pendingPacks: 0,

  // Special packs (cheat code rewards)
  pendingMythicalPacks: 0,
  pendingRitualPacks: 0,

  // Player info
  playerName: 'Gav',
  playerAvatar: 'avatar_gav', // Default avatar - Gav's cartoon avatar
  level: 1,
  xp: 0,
  xpToNextLevel: 100,
  coins: 2000, // Starting coins for new players

  // Room customization
  selectedBackground: 'default',

  // Card collection (cardId -> count)
  collection: {},

  // Holographic cards collection (cardId -> count of holo versions)
  holoCollection: {},

  // Current deck (array of card IDs, 40 cards)
  deck: [...STARTER_DECK],

  // Dragon companion
  dragon: {
    name: 'Ember',
    stage: 'baby', // baby, young, teen, adult
    mood: 'happy', // happy, neutral, sad
    xp: 0,
    level: 1,
    bondLevel: 1,
    lastFed: null,
    lastPlayed: null,
    xpToNextLevel: 100
  },

  // Battle state
  currentBattle: null,

  // Player stats
  stats: {
    totalWins: 0,
    totalLosses: 0,
    totalGamesPlayed: 0,
    cardsCollected: 0,
    coinsEarned: 0,
    coinsSpent: 0,
    packsOpened: 0,
    highestWinStreak: 0,
    currentWinStreak: 0
  },

  // Progression
  unlockedArenas: ['training_dummy', 'forest_guardian', 'fire_mage'],
  completedTutorial: false,
  lastWheelSpin: null,

  // Settings
  settings: {
    musicVolume: 0.7,
    sfxVolume: 0.8,
    animations: true
  }
};

// Initialize starter collection
const initCollection = () => {
  const collection = {};
  STARTER_DECK.forEach(cardId => {
    collection[cardId] = (collection[cardId] || 0) + 1;
  });
  return collection;
};

export const useGameStore = create(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,
      collection: initCollection(),

      // ============== COINS ==============
      addCoins: (amount) => set((state) => ({
        coins: state.coins + amount,
        stats: {
          ...state.stats,
          coinsEarned: state.stats.coinsEarned + amount
        }
      })),

      spendCoins: (amount) => {
        const { coins } = get();
        if (coins < amount) return false;
        set((state) => ({
          coins: state.coins - amount,
          stats: {
            ...state.stats,
            coinsSpent: state.stats.coinsSpent + amount
          }
        }));
        return true;
      },

      // ============== PLAYER PROFILE ==============
      setPlayerName: (name) => set({ playerName: name }),

      setPlayerAvatar: (avatarId) => set({ playerAvatar: avatarId }),

      getPlayerAvatar: () => {
        const { playerAvatar } = get();
        return PLAYER_AVATARS.find(a => a.id === playerAvatar) || PLAYER_AVATARS[0];
      },

      // ============== XP & LEVELING ==============
      addXP: (amount) => set((state) => {
        let newXP = state.xp + amount;
        let newLevel = state.level;
        let newXPToNext = state.xpToNextLevel;

        while (newXP >= newXPToNext) {
          newXP -= newXPToNext;
          newLevel++;
          newXPToNext = Math.floor(newXPToNext * 1.5);
        }

        return {
          xp: newXP,
          level: newLevel,
          xpToNextLevel: newXPToNext
        };
      }),

      // ============== COLLECTION ==============
      addCard: (cardId, count = 1) => set((state) => {
        const newCollection = { ...state.collection };
        newCollection[cardId] = (newCollection[cardId] || 0) + count;
        return {
          collection: newCollection,
          stats: {
            ...state.stats,
            cardsCollected: state.stats.cardsCollected + count
          }
        };
      }),

      addCards: (cardIds) => set((state) => {
        const newCollection = { ...state.collection };
        cardIds.forEach(cardId => {
          newCollection[cardId] = (newCollection[cardId] || 0) + 1;
        });
        return {
          collection: newCollection,
          stats: {
            ...state.stats,
            cardsCollected: state.stats.cardsCollected + cardIds.length,
            packsOpened: state.stats.packsOpened + 1
          }
        };
      }),

      getOwnedCount: (cardId) => {
        const { collection } = get();
        return collection[cardId] || 0;
      },

      // ============== DECK ==============
      setDeck: (newDeck) => set({ deck: newDeck }),

      addToDeck: (cardId) => set((state) => {
        if (state.deck.length >= 40) return state;
        const ownedCount = state.collection[cardId] || 0;
        const inDeckCount = state.deck.filter(id => id === cardId).length;
        if (inDeckCount >= ownedCount) return state;
        if (inDeckCount >= 3) return state; // Max 3 copies per card
        return { deck: [...state.deck, cardId] };
      }),

      removeFromDeck: (cardId) => set((state) => {
        const index = state.deck.indexOf(cardId);
        if (index === -1) return state;
        const newDeck = [...state.deck];
        newDeck.splice(index, 1);
        return { deck: newDeck };
      }),

      isDeckValid: () => {
        const { deck } = get();
        if (deck.length !== 40) return false;
        // Check max 3 copies of each card
        const counts = {};
        for (const cardId of deck) {
          counts[cardId] = (counts[cardId] || 0) + 1;
          if (counts[cardId] > 3) return false;
        }
        return true;
      },

      // ============== DRAGON ==============
      feedDragon: () => set((state) => {
        const now = Date.now();
        const lastFed = state.dragon.lastFed;
        // Can feed every 4 hours
        if (lastFed && now - lastFed < 4 * 60 * 60 * 1000) {
          return state;
        }

        const xpGain = 25;
        let newXP = state.dragon.xp + xpGain;
        let newLevel = state.dragon.level;
        let newXPToNext = state.dragon.xpToNextLevel;
        let newStage = state.dragon.stage;

        while (newXP >= newXPToNext) {
          newXP -= newXPToNext;
          newLevel++;
          newXPToNext = Math.floor(newXPToNext * 1.2);

          // Stage evolution
          if (newLevel >= 20 && newStage === 'teen') newStage = 'adult';
          else if (newLevel >= 10 && newStage === 'young') newStage = 'teen';
          else if (newLevel >= 5 && newStage === 'baby') newStage = 'young';
        }

        return {
          dragon: {
            ...state.dragon,
            xp: newXP,
            level: newLevel,
            xpToNextLevel: newXPToNext,
            stage: newStage,
            mood: 'happy',
            lastFed: now
          }
        };
      }),

      playWithDragon: () => set((state) => {
        const now = Date.now();
        const lastPlayed = state.dragon.lastPlayed;
        // Can play every 2 hours
        if (lastPlayed && now - lastPlayed < 2 * 60 * 60 * 1000) {
          return state;
        }

        const bondGain = 5;
        let newBondLevel = state.dragon.bondLevel + (bondGain / 100);
        if (newBondLevel > 10) newBondLevel = 10;

        return {
          dragon: {
            ...state.dragon,
            bondLevel: newBondLevel,
            mood: 'happy',
            lastPlayed: now
          }
        };
      }),

      addDragonXP: (amount) => set((state) => {
        let newXP = state.dragon.xp + amount;
        let newLevel = state.dragon.level;
        let newXPToNext = state.dragon.xpToNextLevel;
        let newStage = state.dragon.stage;

        while (newXP >= newXPToNext) {
          newXP -= newXPToNext;
          newLevel++;
          newXPToNext = Math.floor(newXPToNext * 1.2);

          if (newLevel >= 20 && newStage === 'teen') newStage = 'adult';
          else if (newLevel >= 10 && newStage === 'young') newStage = 'teen';
          else if (newLevel >= 5 && newStage === 'baby') newStage = 'young';
        }

        return {
          dragon: {
            ...state.dragon,
            xp: newXP,
            level: newLevel,
            xpToNextLevel: newXPToNext,
            stage: newStage
          }
        };
      }),

      setDragonName: (name) => set((state) => ({
        dragon: { ...state.dragon, name }
      })),

      updateDragonMood: () => set((state) => {
        const now = Date.now();
        const lastFed = state.dragon.lastFed;
        const lastPlayed = state.dragon.lastPlayed;

        let mood = 'happy';
        // Becomes neutral after 8 hours without interaction
        const hoursSinceFed = lastFed ? (now - lastFed) / (1000 * 60 * 60) : 999;
        const hoursSincePlayed = lastPlayed ? (now - lastPlayed) / (1000 * 60 * 60) : 999;

        if (hoursSinceFed > 24 || hoursSincePlayed > 24) {
          mood = 'sad';
        } else if (hoursSinceFed > 8 || hoursSincePlayed > 8) {
          mood = 'neutral';
        }

        if (mood !== state.dragon.mood) {
          return { dragon: { ...state.dragon, mood } };
        }
        return state;
      }),

      canFeedDragon: () => {
        const { dragon } = get();
        if (!dragon.lastFed) return true;
        return Date.now() - dragon.lastFed >= 4 * 60 * 60 * 1000;
      },

      canPlayWithDragon: () => {
        const { dragon } = get();
        if (!dragon.lastPlayed) return true;
        return Date.now() - dragon.lastPlayed >= 2 * 60 * 60 * 1000;
      },

      // ============== WHEEL ==============
      canSpinWheel: () => {
        const { lastWheelSpin } = get();
        if (!lastWheelSpin) return true;

        const now = new Date();
        const lastSpin = new Date(lastWheelSpin);
        const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const lastSpinMidnight = new Date(lastSpin.getFullYear(), lastSpin.getMonth(), lastSpin.getDate());

        return todayMidnight > lastSpinMidnight;
      },

      recordWheelSpin: () => set({ lastWheelSpin: Date.now() }),

      // ============== BATTLE ==============
      startBattle: (enemyId) => set({
        currentBattle: {
          enemyId,
          startTime: Date.now(),
          inProgress: true
        }
      }),

      endBattle: (won, rewards = {}) => set((state) => {
        const newStats = { ...state.stats };
        newStats.totalGamesPlayed++;

        if (won) {
          newStats.totalWins++;
          newStats.currentWinStreak++;
          if (newStats.currentWinStreak > newStats.highestWinStreak) {
            newStats.highestWinStreak = newStats.currentWinStreak;
          }
        } else {
          newStats.totalLosses++;
          newStats.currentWinStreak = 0;
        }

        return {
          currentBattle: null,
          stats: newStats
        };
      }),

      // ============== ARENAS ==============
      unlockArena: (arenaId) => set((state) => {
        if (state.unlockedArenas.includes(arenaId)) return state;
        return { unlockedArenas: [...state.unlockedArenas, arenaId] };
      }),

      isArenaUnlocked: (arenaId) => {
        const { unlockedArenas } = get();
        return unlockedArenas.includes(arenaId);
      },

      // ============== TUTORIAL ==============
      completeTutorial: () => set({ completedTutorial: true }),

      // ============== ONBOARDING ==============
      completeOnboarding: (dragonName) => set((state) => {
        // Generate starter deck with 1 legendary creature
        const legendaryCreatures = [
          'c086', 'c087', 'c088', 'c089', 'c090', 'c091', 'c092', 'c093', 'c094', 'c095', 'c096', 'c097', 'c098'
        ];
        const randomLegendary = legendaryCreatures[Math.floor(Math.random() * legendaryCreatures.length)];

        // Base starter cards (39 cards - commons and uncommons, no mythicals/rituals)
        const baseStarter = [
          'c001', 'c001', 'c002', 'c003', 'c004', 'c005', 'c006', 'c007', 'c008', 'c009',
          'c010', 'c011', 'c012', 'c013', 'c014', 'c015', 'c016', 'c017', 'c018', 'c019',
          'c031', 'c032', 'c033', 'c034', 'c035', 'c036', 'c037', 'c038', 'c039',
          's001', 's002', 's006', 's015', 's017',
          't001', 't002', 't003', 't004', 't006'
        ];

        // Add the random legendary to make 40 cards
        const starterDeck = [...baseStarter, randomLegendary];

        // Build collection from deck
        const newCollection = {};
        starterDeck.forEach(cardId => {
          newCollection[cardId] = (newCollection[cardId] || 0) + 1;
        });

        return {
          hasCompletedOnboarding: true,
          dragon: { ...state.dragon, name: dragonName },
          deck: starterDeck,
          collection: newCollection,
          coins: 2000,
          pendingPacks: 3 // 3 packs to open
        };
      }),

      claimOnboardingPack: () => set((state) => {
        if (!state.pendingPacks || state.pendingPacks <= 0) return state;
        return { pendingPacks: state.pendingPacks - 1 };
      }),

      // ============== SETTINGS ==============
      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),

      // ============== RESET ==============
      resetGame: () => {
        // Clear localStorage completely for fresh start
        localStorage.removeItem('gavs-world-storage');
        localStorage.removeItem('gavs-apps-storage');
        // Reset to initial state
        set({
          ...INITIAL_STATE,
          hasCompletedOnboarding: false,
          collection: {},
          deck: [],
          coins: 2000,
          pendingPacks: 0
        });
      },

      // ============== HOLOGRAPHIC CARDS ==============
      addHoloCard: (cardId) => set((state) => ({
        holoCollection: {
          ...state.holoCollection,
          [cardId]: (state.holoCollection[cardId] || 0) + 1
        }
      })),

      getHoloCount: (cardId) => {
        const { holoCollection } = get();
        return holoCollection[cardId] || 0;
      },

      hasHoloVersion: (cardId) => {
        const { holoCollection } = get();
        return (holoCollection[cardId] || 0) > 0;
      },

      // ============== PACK OPENING ==============
      openPack: (packType) => {
        const { coins, spendCoins, addCards, addHoloCard } = get();
        const packCosts = { common: 100, rare: 300, legendary: 1000 };
        const packSizes = { common: 3, rare: 5, legendary: 5 };
        const packWeights = {
          common: { common: 70, uncommon: 25, rare: 5, legendary: 0 },
          rare: { common: 40, uncommon: 35, rare: 20, legendary: 5 },
          legendary: { common: 20, uncommon: 30, rare: 35, legendary: 15 }
        };

        const cost = packCosts[packType];
        if (coins < cost) return null;

        if (!spendCoins(cost)) return null;

        const cards = getRandomCards(packSizes[packType], packWeights[packType]);

        // Check for holographic on legendary/mythical cards (30% chance)
        const cardsWithHolo = cards.map(card => {
          const isEligible = card.rarity === 'legendary' || card.rarity === 'mythical';
          const isHolo = isEligible && Math.random() < 0.3;
          if (isHolo) {
            addHoloCard(card.id);
          }
          return { ...card, isHolo };
        });

        addCards(cards.map(c => c.id));

        return cardsWithHolo;
      },

      // ============== BACKGROUND CUSTOMIZATION ==============
      setSelectedBackground: (backgroundId) => set({ selectedBackground: backgroundId }),

      getSelectedBackground: () => {
        const { selectedBackground } = get();
        return ROOM_BACKGROUNDS.find(bg => bg.id === selectedBackground) || ROOM_BACKGROUNDS[0];
      },

      // ============== CHEAT CODES ==============
      // Cheat: Add coins
      cheatAddCoins: (amount = 2000) => set((state) => ({
        coins: state.coins + amount
      })),

      // Cheat: Add mythical pack
      cheatAddMythicalPack: () => set((state) => ({
        pendingMythicalPacks: state.pendingMythicalPacks + 1
      })),

      // Cheat: Add ritual pack (gives all ritual cards)
      cheatAddRitualPack: () => set((state) => ({
        pendingRitualPacks: state.pendingRitualPacks + 1
      })),

      // ============== SPECIAL PACK OPENING ==============
      // Open Mythical Pack - guarantees a random mythical
      openMythicalPack: () => {
        const { pendingMythicalPacks, addCard, addCards, addHoloCard } = get();
        if (pendingMythicalPacks <= 0) return null;

        // Reduce pending count
        set((state) => ({ pendingMythicalPacks: state.pendingMythicalPacks - 1 }));

        // Get a random mythical
        const mythicalId = MYTHICAL_CARD_IDS[Math.floor(Math.random() * MYTHICAL_CARD_IDS.length)];
        const mythicalCard = CARDS[mythicalId];

        // Also get 4 other random cards (legendary/rare guaranteed)
        const bonusCards = getRandomCards(4, { common: 0, uncommon: 20, rare: 50, legendary: 30 });

        // Add all cards
        addCard(mythicalId, 1);
        addCards(bonusCards.map(c => c.id));

        // 50% chance for holo mythical
        const isHolo = Math.random() < 0.5;
        if (isHolo) {
          addHoloCard(mythicalId);
        }

        return [{ ...mythicalCard, isHolo }, ...bonusCards];
      },

      // Open Ritual Pack - gives ALL ritual cards
      openRitualPack: () => {
        const { pendingRitualPacks, addCard } = get();
        if (pendingRitualPacks <= 0) return null;

        // Reduce pending count
        set((state) => ({ pendingRitualPacks: state.pendingRitualPacks - 1 }));

        // Add all ritual cards
        const ritualCards = RITUAL_CARD_IDS.map(id => {
          addCard(id, 1);
          return CARDS[id];
        });

        return ritualCards;
      }
    }),
    {
      name: 'gavs-world-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        pendingPacks: state.pendingPacks,
        pendingMythicalPacks: state.pendingMythicalPacks,
        pendingRitualPacks: state.pendingRitualPacks,
        playerName: state.playerName,
        playerAvatar: state.playerAvatar,
        level: state.level,
        xp: state.xp,
        xpToNextLevel: state.xpToNextLevel,
        coins: state.coins,
        selectedBackground: state.selectedBackground,
        collection: state.collection,
        holoCollection: state.holoCollection,
        deck: state.deck,
        dragon: state.dragon,
        stats: state.stats,
        unlockedArenas: state.unlockedArenas,
        completedTutorial: state.completedTutorial,
        lastWheelSpin: state.lastWheelSpin,
        settings: state.settings
      })
    }
  )
);

export default useGameStore;
