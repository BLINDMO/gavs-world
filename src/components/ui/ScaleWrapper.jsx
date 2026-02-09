import React, { useState, useEffect, useContext, createContext } from 'react';

// Base resolution - the app is designed for this size
// Using 1280x720 (720p) so it scales UP on most modern displays
const BASE_WIDTH = 1280;
const BASE_HEIGHT = 720;

// Context to share scale factor with child components
const ScaleContext = createContext({ scale: 1, baseWidth: BASE_WIDTH, baseHeight: BASE_HEIGHT });

export const useScale = () => useContext(ScaleContext);

/**
 * ScaleWrapper - Ensures consistent app scaling across all devices
 * The app renders at a fixed resolution and scales to fit the viewport
 */
function ScaleWrapper({ children }) {
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const calculateScale = () => {
      const windowWidth = window.innerWidth;
      const windowHeight = window.innerHeight;

      // Calculate scale to fit while maintaining aspect ratio
      const scaleX = windowWidth / BASE_WIDTH;
      const scaleY = windowHeight / BASE_HEIGHT;

      // Use the smaller scale to ensure the entire app fits
      const newScale = Math.min(scaleX, scaleY);

      // Calculate offset to center the scaled content
      const scaledWidth = BASE_WIDTH * newScale;
      const scaledHeight = BASE_HEIGHT * newScale;
      const offsetX = (windowWidth - scaledWidth) / 2;
      const offsetY = (windowHeight - scaledHeight) / 2;

      setScale(newScale);
      setOffset({ x: offsetX, y: offsetY });
    };

    // Initial calculation
    calculateScale();

    // Recalculate on resize
    window.addEventListener('resize', calculateScale);

    return () => window.removeEventListener('resize', calculateScale);
  }, []);

  const wrapperStyle = {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: '#07070c',
    overflow: 'hidden',
  };

  const contentStyle = {
    position: 'absolute',
    top: `${offset.y}px`,
    left: `${offset.x}px`,
    width: `${BASE_WIDTH}px`,
    height: `${BASE_HEIGHT}px`,
    transform: `scale(${scale})`,
    transformOrigin: 'top left',
    overflow: 'hidden',
  };

  return (
    <ScaleContext.Provider value={{ scale, baseWidth: BASE_WIDTH, baseHeight: BASE_HEIGHT, offset }}>
      <div style={wrapperStyle}>
        <div style={contentStyle}>
          {children}
        </div>
      </div>
    </ScaleContext.Provider>
  );
}

export default ScaleWrapper;
export { BASE_WIDTH, BASE_HEIGHT, ScaleContext };
