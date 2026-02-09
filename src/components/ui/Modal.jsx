import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './Modal.css';

function Modal({
  isOpen,
  onClose,
  title,
  children,
  size = 'medium', // 'small', 'medium', 'large', 'fullscreen'
  showCloseButton = true
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="modal-overlay" onClick={onClose}>
          <motion.div
            className={`modal modal-${size}`}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2 }}
          >
            {title && (
              <div className="modal-header">
                <h2 className="modal-title">{title}</h2>
                {showCloseButton && (
                  <button className="modal-close" onClick={onClose}>
                    X
                  </button>
                )}
              </div>
            )}
            <div className="modal-content">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export default Modal;
