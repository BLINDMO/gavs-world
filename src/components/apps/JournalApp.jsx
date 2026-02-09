import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppsStore } from '../../stores/appsStore';
import './JournalApp.css';

const MOODS = [
  { id: 'happy', emoji: '😊', label: 'Happy' },
  { id: 'neutral', emoji: '😐', label: 'Neutral' },
  { id: 'sad', emoji: '😢', label: 'Sad' },
  { id: 'excited', emoji: '🤩', label: 'Excited' },
  { id: 'tired', emoji: '😴', label: 'Tired' },
  { id: 'angry', emoji: '😤', label: 'Angry' }
];

function JournalApp({ onClose }) {
  const {
    isJournalSetUp,
    setJournalPin,
    verifyJournalPin,
    lockJournal,
    isJournalUnlocked,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    getJournalEntries
  } = useAppsStore();

  const [view, setView] = useState('pin'); // pin, setup, entries, write, read
  const [pin, setPin] = useState(['', '', '', '']);
  const [pinError, setPinError] = useState('');
  const [confirmPin, setConfirmPin] = useState(['', '', '', '']);
  const [setupStep, setSetupStep] = useState(1); // 1 = enter, 2 = confirm

  const [entries, setEntries] = useState([]);
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [editMode, setEditMode] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newMood, setNewMood] = useState('neutral');

  const pinInputs = useRef([]);
  const confirmPinInputs = useRef([]);

  useEffect(() => {
    if (isJournalUnlocked()) {
      setView('entries');
      setEntries(getJournalEntries());
    } else if (isJournalSetUp()) {
      setView('pin');
    } else {
      setView('setup');
    }
  }, []);

  useEffect(() => {
    if (view === 'entries') {
      setEntries(getJournalEntries());
    }
  }, [view]);

  const handlePinChange = (index, value, isConfirm = false) => {
    if (!/^\d*$/.test(value)) return;

    const newPin = isConfirm ? [...confirmPin] : [...pin];
    newPin[index] = value.slice(-1);

    if (isConfirm) {
      setConfirmPin(newPin);
    } else {
      setPin(newPin);
    }

    setPinError('');

    // Auto-focus next input
    if (value && index < 3) {
      const inputs = isConfirm ? confirmPinInputs : pinInputs;
      inputs.current[index + 1]?.focus();
    }

    // Check if complete
    if (index === 3 && value) {
      const fullPin = newPin.join('');
      if (fullPin.length === 4) {
        if (view === 'pin') {
          // Verify PIN
          setTimeout(() => {
            if (verifyJournalPin(fullPin)) {
              setView('entries');
              setEntries(getJournalEntries());
            } else {
              setPinError('Incorrect PIN');
              setPin(['', '', '', '']);
              pinInputs.current[0]?.focus();
            }
          }, 200);
        } else if (view === 'setup') {
          if (setupStep === 1) {
            setSetupStep(2);
            setTimeout(() => confirmPinInputs.current[0]?.focus(), 100);
          } else {
            // Confirm PIN
            const originalPin = pin.join('');
            if (fullPin === originalPin) {
              if (setJournalPin(fullPin)) {
                setView('entries');
              }
            } else {
              setPinError('PINs do not match');
              setConfirmPin(['', '', '', '']);
              confirmPinInputs.current[0]?.focus();
            }
          }
        }
      }
    }
  };

  const handleKeyDown = (index, e, isConfirm = false) => {
    if (e.key === 'Backspace') {
      const currentPin = isConfirm ? confirmPin : pin;
      if (!currentPin[index] && index > 0) {
        const inputs = isConfirm ? confirmPinInputs : pinInputs;
        inputs.current[index - 1]?.focus();
      }
    }
  };

  const handleSaveEntry = () => {
    if (!newContent.trim()) return;

    if (editMode && selectedEntry) {
      updateJournalEntry(selectedEntry.id, {
        title: newTitle,
        content: newContent,
        mood: newMood
      });
    } else {
      addJournalEntry(newTitle, newContent, newMood);
    }

    setNewTitle('');
    setNewContent('');
    setNewMood('neutral');
    setEditMode(false);
    setSelectedEntry(null);
    setView('entries');
    setEntries(getJournalEntries());
  };

  const handleEditEntry = (entry) => {
    setSelectedEntry(entry);
    setNewTitle(entry.title);
    setNewContent(entry.content);
    setNewMood(entry.mood);
    setEditMode(true);
    setView('write');
  };

  const handleDeleteEntry = (id) => {
    if (confirm('Delete this entry?')) {
      deleteJournalEntry(id);
      setSelectedEntry(null);
      setView('entries');
      setEntries(getJournalEntries());
    }
  };

  const handleLock = () => {
    lockJournal();
    setPin(['', '', '', '']);
    setView('pin');
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getMoodEmoji = (moodId) => {
    return MOODS.find(m => m.id === moodId)?.emoji || '😐';
  };

  const renderPinInput = (isConfirm = false) => {
    const currentPin = isConfirm ? confirmPin : pin;
    const refs = isConfirm ? confirmPinInputs : pinInputs;

    return (
      <div className="pin-inputs">
        {[0, 1, 2, 3].map(i => (
          <input
            key={i}
            ref={el => refs.current[i] = el}
            type="password"
            inputMode="numeric"
            maxLength={1}
            value={currentPin[i]}
            onChange={(e) => handlePinChange(i, e.target.value, isConfirm)}
            onKeyDown={(e) => handleKeyDown(i, e, isConfirm)}
            className="pin-digit"
            autoFocus={i === 0 && !isConfirm}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="journal-app">
      <div className="journal-header">
        <button className="journal-back" onClick={view === 'entries' || view === 'pin' || view === 'setup' ? onClose : () => setView('entries')}>
          {view === 'entries' || view === 'pin' || view === 'setup' ? '✕' : '←'}
        </button>
        <h2>
          {view === 'pin' && 'Unlock Journal'}
          {view === 'setup' && 'Set Up Journal'}
          {view === 'entries' && 'My Journal'}
          {view === 'write' && (editMode ? 'Edit Entry' : 'New Entry')}
          {view === 'read' && 'Entry'}
        </h2>
        {view === 'entries' && (
          <button className="journal-lock" onClick={handleLock}>🔒</button>
        )}
      </div>

      <div className="journal-content">
        <AnimatePresence mode="wait">
          {/* PIN Entry */}
          {view === 'pin' && (
            <motion.div
              key="pin"
              className="pin-screen"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="pin-icon">📔</div>
              <p className="pin-prompt">Enter your 4-digit PIN</p>
              {renderPinInput()}
              {pinError && <p className="pin-error">{pinError}</p>}
            </motion.div>
          )}

          {/* PIN Setup */}
          {view === 'setup' && (
            <motion.div
              key="setup"
              className="pin-screen"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="pin-icon">🔐</div>
              {setupStep === 1 ? (
                <>
                  <p className="pin-prompt">Create a 4-digit PIN</p>
                  <p className="pin-subtext">This will protect your journal</p>
                  {renderPinInput()}
                </>
              ) : (
                <>
                  <p className="pin-prompt">Confirm your PIN</p>
                  {renderPinInput(true)}
                  {pinError && <p className="pin-error">{pinError}</p>}
                </>
              )}
            </motion.div>
          )}

          {/* Entries List */}
          {view === 'entries' && (
            <motion.div
              key="entries"
              className="entries-screen"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <button className="new-entry-btn" onClick={() => { setEditMode(false); setView('write'); }}>
                + New Entry
              </button>

              {entries.length === 0 ? (
                <div className="no-entries">
                  <span className="no-entries-icon">📝</span>
                  <p>No entries yet</p>
                  <p className="no-entries-hint">Start writing your thoughts!</p>
                </div>
              ) : (
                <div className="entries-list">
                  {entries.map((entry, i) => (
                    <motion.div
                      key={entry.id}
                      className="entry-card"
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.05 }}
                      onClick={() => { setSelectedEntry(entry); setView('read'); }}
                    >
                      <div className="entry-mood">{getMoodEmoji(entry.mood)}</div>
                      <div className="entry-info">
                        <h4 className="entry-title">{entry.title}</h4>
                        <p className="entry-date">{formatDate(entry.date)}</p>
                        <p className="entry-preview">{entry.content.slice(0, 60)}...</p>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Write Entry */}
          {view === 'write' && (
            <motion.div
              key="write"
              className="write-screen"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <input
                type="text"
                className="entry-title-input"
                placeholder="Entry title..."
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
              />

              <div className="mood-selector">
                {MOODS.map(mood => (
                  <button
                    key={mood.id}
                    className={`mood-btn ${newMood === mood.id ? 'active' : ''}`}
                    onClick={() => setNewMood(mood.id)}
                    title={mood.label}
                  >
                    {mood.emoji}
                  </button>
                ))}
              </div>

              <textarea
                className="entry-content-input"
                placeholder="Write your thoughts..."
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
              />

              <button
                className="save-entry-btn"
                onClick={handleSaveEntry}
                disabled={!newContent.trim()}
              >
                {editMode ? 'Update Entry' : 'Save Entry'}
              </button>
            </motion.div>
          )}

          {/* Read Entry */}
          {view === 'read' && selectedEntry && (
            <motion.div
              key="read"
              className="read-screen"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <div className="read-header">
                <span className="read-mood">{getMoodEmoji(selectedEntry.mood)}</span>
                <span className="read-date">{formatDate(selectedEntry.date)}</span>
              </div>
              <h3 className="read-title">{selectedEntry.title}</h3>
              <div className="read-content">{selectedEntry.content}</div>
              <div className="read-actions">
                <button className="edit-btn" onClick={() => handleEditEntry(selectedEntry)}>Edit</button>
                <button className="delete-btn" onClick={() => handleDeleteEntry(selectedEntry.id)}>Delete</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default JournalApp;
