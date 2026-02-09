import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Simple hash function for PIN (not cryptographically secure, but good for local app)
const hashPin = (pin) => {
  let hash = 0;
  for (let i = 0; i < pin.length; i++) {
    const char = pin.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return hash.toString(36);
};

const INITIAL_STATE = {
  // Journal
  journalPin: null, // Hashed PIN (null = not set up yet)
  journalEntries: [], // { id, date, title, content, mood }
  journalUnlocked: false, // Session state (not persisted)

  // Lists
  lists: [], // { id, name, color, items: [{ id, text, completed }], createdAt }

  // Video Favorites (Projector)
  videoFavorites: [], // { id, title, thumbnail, author, addedAt }

  // Music Favorites
  musicFavorites: [], // { id, title, artist, thumbnail, addedAt }

  // Music Playback State (session only, not persisted)
  currentTrack: null, // { id, title, artist, thumbnail }
  isPlaying: false,
  playlist: [],
  currentIndex: -1,
  musicPlayerOpen: false, // Full player modal open
};

export const useAppsStore = create(
  persist(
    (set, get) => ({
      ...INITIAL_STATE,
      journalUnlocked: false, // Always start locked

      // ============== JOURNAL PIN ==============
      isJournalSetUp: () => {
        const { journalPin } = get();
        return journalPin !== null;
      },

      setJournalPin: (pin) => {
        if (pin.length !== 4 || !/^\d{4}$/.test(pin)) return false;
        set({ journalPin: hashPin(pin), journalUnlocked: true });
        return true;
      },

      verifyJournalPin: (pin) => {
        const { journalPin } = get();
        if (hashPin(pin) === journalPin) {
          set({ journalUnlocked: true });
          return true;
        }
        return false;
      },

      lockJournal: () => set({ journalUnlocked: false }),

      isJournalUnlocked: () => get().journalUnlocked,

      // ============== JOURNAL ENTRIES ==============
      addJournalEntry: (title, content, mood = 'neutral') => {
        const { journalUnlocked } = get();
        if (!journalUnlocked) return null;

        const entry = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          date: new Date().toISOString(),
          title: title.trim() || 'Untitled',
          content,
          mood
        };

        set((state) => ({
          journalEntries: [entry, ...state.journalEntries]
        }));

        return entry;
      },

      updateJournalEntry: (id, updates) => {
        const { journalUnlocked } = get();
        if (!journalUnlocked) return false;

        set((state) => ({
          journalEntries: state.journalEntries.map(entry =>
            entry.id === id ? { ...entry, ...updates } : entry
          )
        }));
        return true;
      },

      deleteJournalEntry: (id) => {
        const { journalUnlocked } = get();
        if (!journalUnlocked) return false;

        set((state) => ({
          journalEntries: state.journalEntries.filter(entry => entry.id !== id)
        }));
        return true;
      },

      getJournalEntries: () => {
        const { journalUnlocked, journalEntries } = get();
        if (!journalUnlocked) return [];
        return journalEntries;
      },

      // ============== LISTS ==============
      createList: (name, color = '#4ea8de') => {
        const list = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          name: name.trim() || 'New List',
          color,
          items: [],
          createdAt: new Date().toISOString()
        };

        set((state) => ({
          lists: [...state.lists, list]
        }));

        return list;
      },

      updateList: (listId, updates) => {
        set((state) => ({
          lists: state.lists.map(list =>
            list.id === listId ? { ...list, ...updates } : list
          )
        }));
      },

      deleteList: (listId) => {
        set((state) => ({
          lists: state.lists.filter(list => list.id !== listId)
        }));
      },

      addListItem: (listId, text) => {
        const item = {
          id: Date.now().toString(36) + Math.random().toString(36).substr(2),
          text: text.trim(),
          completed: false,
          createdAt: new Date().toISOString()
        };

        set((state) => ({
          lists: state.lists.map(list =>
            list.id === listId
              ? { ...list, items: [...list.items, item] }
              : list
          )
        }));

        return item;
      },

      updateListItem: (listId, itemId, updates) => {
        set((state) => ({
          lists: state.lists.map(list =>
            list.id === listId
              ? {
                  ...list,
                  items: list.items.map(item =>
                    item.id === itemId ? { ...item, ...updates } : item
                  )
                }
              : list
          )
        }));
      },

      toggleListItem: (listId, itemId) => {
        set((state) => ({
          lists: state.lists.map(list =>
            list.id === listId
              ? {
                  ...list,
                  items: list.items.map(item =>
                    item.id === itemId ? { ...item, completed: !item.completed } : item
                  )
                }
              : list
          )
        }));
      },

      deleteListItem: (listId, itemId) => {
        set((state) => ({
          lists: state.lists.map(list =>
            list.id === listId
              ? { ...list, items: list.items.filter(item => item.id !== itemId) }
              : list
          )
        }));
      },

      reorderListItems: (listId, newItems) => {
        set((state) => ({
          lists: state.lists.map(list =>
            list.id === listId ? { ...list, items: newItems } : list
          )
        }));
      },

      getLists: () => get().lists,

      getList: (listId) => get().lists.find(l => l.id === listId),

      // ============== VIDEO FAVORITES ==============
      addVideoFavorite: (video) => {
        const { videoFavorites } = get();
        if (videoFavorites.some(v => v.id === video.id)) return false;

        set((state) => ({
          videoFavorites: [...state.videoFavorites, {
            ...video,
            addedAt: new Date().toISOString()
          }]
        }));
        return true;
      },

      removeVideoFavorite: (videoId) => {
        set((state) => ({
          videoFavorites: state.videoFavorites.filter(v => v.id !== videoId)
        }));
      },

      isVideoFavorite: (videoId) => {
        return get().videoFavorites.some(v => v.id === videoId);
      },

      getVideoFavorites: () => get().videoFavorites,

      // ============== MUSIC FAVORITES ==============
      addMusicFavorite: (track) => {
        const { musicFavorites } = get();
        if (musicFavorites.some(t => t.id === track.id)) return false;

        set((state) => ({
          musicFavorites: [...state.musicFavorites, {
            ...track,
            addedAt: new Date().toISOString()
          }]
        }));
        return true;
      },

      removeMusicFavorite: (trackId) => {
        set((state) => ({
          musicFavorites: state.musicFavorites.filter(t => t.id !== trackId)
        }));
      },

      isMusicFavorite: (trackId) => {
        return get().musicFavorites.some(t => t.id === trackId);
      },

      getMusicFavorites: () => get().musicFavorites,

      // ============== MUSIC PLAYBACK ==============
      playTrack: (track, playlist = null, index = -1) => {
        set({
          currentTrack: track,
          isPlaying: true,
          ...(playlist && { playlist, currentIndex: index })
        });
      },

      togglePlayPause: () => {
        set((state) => ({ isPlaying: !state.isPlaying }));
      },

      stopMusic: () => {
        set({
          currentTrack: null,
          isPlaying: false,
          playlist: [],
          currentIndex: -1
        });
      },

      playNext: () => {
        const { playlist, currentIndex } = get();
        if (playlist.length === 0) return;
        const nextIndex = (currentIndex + 1) % playlist.length;
        set({
          currentIndex: nextIndex,
          currentTrack: playlist[nextIndex],
          isPlaying: true
        });
      },

      playPrevious: () => {
        const { playlist, currentIndex } = get();
        if (playlist.length === 0) return;
        const prevIndex = currentIndex <= 0 ? playlist.length - 1 : currentIndex - 1;
        set({
          currentIndex: prevIndex,
          currentTrack: playlist[prevIndex],
          isPlaying: true
        });
      },

      openMusicPlayer: () => set({ musicPlayerOpen: true }),
      closeMusicPlayer: () => set({ musicPlayerOpen: false }),

      getMusicState: () => {
        const { currentTrack, isPlaying, playlist, currentIndex, musicPlayerOpen } = get();
        return { currentTrack, isPlaying, playlist, currentIndex, musicPlayerOpen };
      }
    }),
    {
      name: 'gavs-apps-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        journalPin: state.journalPin,
        journalEntries: state.journalEntries,
        lists: state.lists,
        videoFavorites: state.videoFavorites,
        musicFavorites: state.musicFavorites
      })
    }
  )
);

export default useAppsStore;
