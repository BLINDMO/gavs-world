/**
 * Audio Manager - Simple SFX system for Gav's World
 * Uses Web Audio API for low-latency sound effects
 */

class AudioManager {
  constructor() {
    this.audioContext = null;
    this.sounds = {};
    this.masterVolume = 0.7;
    this.sfxVolume = 0.8;
    this.enabled = true;

    // Initialize on first user interaction (required by browsers)
    this.initialized = false;
  }

  init() {
    if (this.initialized) return;

    try {
      this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
      this.initialized = true;
      this.loadSounds();
    } catch (e) {
      console.warn('Web Audio API not supported:', e);
    }
  }

  loadSounds() {
    // Define sounds with their frequencies and durations for synthesized SFX
    this.soundDefs = {
      cardPlay: { type: 'sine', freq: 440, duration: 0.15, decay: 0.1 },
      cardDraw: { type: 'triangle', freq: 330, duration: 0.1, decay: 0.05 },
      attack: { type: 'sawtooth', freq: 150, duration: 0.2, decay: 0.15 },
      damage: { type: 'square', freq: 100, duration: 0.15, decay: 0.1 },
      heal: { type: 'sine', freq: 523, duration: 0.3, decay: 0.2, sweep: 659 },
      death: { type: 'sawtooth', freq: 200, duration: 0.4, decay: 0.3, sweep: 50 },
      spell: { type: 'sine', freq: 660, duration: 0.25, decay: 0.2, sweep: 880 },
      trap: { type: 'square', freq: 220, duration: 0.3, decay: 0.2 },
      victory: { type: 'sine', freq: 523, duration: 0.5, decay: 0.3, notes: [523, 659, 784] },
      defeat: { type: 'sine', freq: 294, duration: 0.6, decay: 0.4, sweep: 147 },
      click: { type: 'sine', freq: 800, duration: 0.05, decay: 0.03 },
      hover: { type: 'sine', freq: 600, duration: 0.03, decay: 0.02 },
      turnStart: { type: 'triangle', freq: 440, duration: 0.2, decay: 0.15 },
      energyGain: { type: 'sine', freq: 550, duration: 0.15, decay: 0.1 },
      error: { type: 'square', freq: 180, duration: 0.2, decay: 0.15 }
    };
  }

  play(soundName) {
    if (!this.enabled || !this.initialized || !this.audioContext) return;

    const def = this.soundDefs[soundName];
    if (!def) return;

    try {
      // Resume audio context if suspended (autoplay policy)
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }

      const now = this.audioContext.currentTime;

      // Create oscillator
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      oscillator.type = def.type;
      oscillator.frequency.setValueAtTime(def.freq, now);

      // Frequency sweep if defined
      if (def.sweep) {
        oscillator.frequency.exponentialRampToValueAtTime(def.sweep, now + def.duration);
      }

      // Multiple notes for victory fanfare
      if (def.notes) {
        def.notes.forEach((note, i) => {
          setTimeout(() => this.playNote(note, 0.15), i * 150);
        });
        return;
      }

      // Volume envelope
      const volume = this.masterVolume * this.sfxVolume;
      gainNode.gain.setValueAtTime(volume, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + def.duration);

      // Connect and play
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);
      oscillator.start(now);
      oscillator.stop(now + def.duration);
    } catch (e) {
      console.warn('Audio playback error:', e);
    }
  }

  playNote(freq, duration) {
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(freq, now);

    const volume = this.masterVolume * this.sfxVolume * 0.5;
    gainNode.gain.setValueAtTime(volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + duration);

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  setMasterVolume(vol) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
  }

  setSfxVolume(vol) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  setEnabled(enabled) {
    this.enabled = enabled;
  }
}

// Singleton instance
const audioManager = new AudioManager();

export default audioManager;

// Convenience functions
export const initAudio = () => audioManager.init();
export const playSound = (name) => audioManager.play(name);
export const setVolume = (vol) => audioManager.setMasterVolume(vol);
export const setSfxVolume = (vol) => audioManager.setSfxVolume(vol);
export const setAudioEnabled = (enabled) => audioManager.setEnabled(enabled);
