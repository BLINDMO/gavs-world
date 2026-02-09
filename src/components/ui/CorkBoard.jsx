import React from 'react';
import { motion } from 'framer-motion';
import { useAppsStore } from '../../stores/appsStore';
import './CorkBoard.css';

function CorkBoard({ onOpenLists }) {
  const { lists } = useAppsStore();

  // Show up to 4 lists as sticky notes
  const displayLists = lists.slice(0, 4);

  return (
    <div className="corkboard">
      <div className="corkboard-frame">
        <div className="corkboard-surface">
          {/* Title */}
          <div className="corkboard-title">
            <span className="pin">📌</span>
            <span>My Notes</span>
          </div>

          {/* Sticky Notes */}
          <div className="sticky-notes">
            {displayLists.length === 0 ? (
              <motion.div
                className="empty-note"
                whileHover={{ scale: 1.05, rotate: 2 }}
                onClick={onOpenLists}
              >
                <span className="empty-icon">📝</span>
                <p>No lists yet</p>
                <span className="empty-hint">Click to create</span>
              </motion.div>
            ) : (
              displayLists.map((list, i) => (
                <motion.div
                  key={list.id}
                  className={`sticky-note note-${i + 1}`}
                  style={{ '--note-color': list.color }}
                  initial={{ opacity: 0, scale: 0.8, rotate: -10 }}
                  animate={{ opacity: 1, scale: 1, rotate: getRotation(i) }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ scale: 1.08, rotate: 0, zIndex: 10 }}
                  onClick={onOpenLists}
                >
                  <div className="note-pin" />
                  <h4 className="note-title">{list.name}</h4>
                  <ul className="note-items">
                    {list.items.slice(0, 3).map(item => (
                      <li key={item.id} className="note-item">
                        <span className="check-box">☐</span>
                        <span className="item-text">{item.text}</span>
                      </li>
                    ))}
                    {list.items.length > 3 && (
                      <li className="note-more">+{list.items.length - 3} more...</li>
                    )}
                  </ul>
                </motion.div>
              ))
            )}
          </div>

          {/* View All button if there are more lists */}
          {lists.length > 4 && (
            <motion.button
              className="view-all-btn"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={onOpenLists}
            >
              View All ({lists.length} lists)
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
}

function getRotation(index) {
  const rotations = [-3, 2, -2, 4];
  return rotations[index] || 0;
}

export default CorkBoard;
