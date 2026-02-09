import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './SmartHomePanel.css';

function SmartHomePanel({ onLightChange, onProjectorToggle, onMusicToggle, projectorOpen, musicOpen }) {
  const [lightsOn, setLightsOn] = useState(true);
  const [lightColor, setLightColor] = useState('#9b5de5');
  const [showColorPicker, setShowColorPicker] = useState(false);

  const presetColors = [
    '#9b5de5', // Purple
    '#f72585', // Pink
    '#4cc9f0', // Cyan
    '#ff9e00', // Orange
    '#00f5d4', // Teal
    '#fee440', // Yellow
    '#ff6b6b', // Red
    '#ffffff', // White
  ];

  const handleLightToggle = () => {
    const newState = !lightsOn;
    setLightsOn(newState);
    onLightChange?.(newState ? lightColor : null);
  };

  const handleColorChange = (color) => {
    setLightColor(color);
    if (lightsOn) {
      onLightChange?.(color);
    }
  };

  return (
    <div className="smart-home-panel">
      <div className="panel-header">
        <span className="panel-icon">🏠</span>
        <span className="panel-title">Smart Home</span>
      </div>

      <div className="panel-controls">
        {/* Lights Control */}
        <div className="control-item">
          <div className="control-row" onClick={handleLightToggle}>
            <span className="control-icon">💡</span>
            <span className="control-label">Lights</span>
            <div className={`toggle-switch ${lightsOn ? 'on' : ''}`}>
              <div className="toggle-knob" />
            </div>
          </div>

          {lightsOn && (
            <motion.div
              className="color-picker-row"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
            >
              <div className="color-presets">
                {presetColors.map((color) => (
                  <button
                    key={color}
                    className={`color-preset ${lightColor === color ? 'active' : ''}`}
                    style={{ backgroundColor: color }}
                    onClick={(e) => { e.stopPropagation(); handleColorChange(color); }}
                  />
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Projector TV Control */}
        <div className="control-item">
          <div className="control-row" onClick={onProjectorToggle}>
            <span className="control-icon">📽️</span>
            <span className="control-label">Projector</span>
            <div className={`toggle-switch ${projectorOpen ? 'on' : ''}`}>
              <div className="toggle-knob" />
            </div>
          </div>
        </div>

        {/* Music Control */}
        <div className="control-item">
          <div className="control-row" onClick={onMusicToggle}>
            <span className="control-icon">🎵</span>
            <span className="control-label">Music</span>
            <div className={`toggle-switch ${musicOpen ? 'on' : ''}`}>
              <div className="toggle-knob" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SmartHomePanel;
