import React from 'react';
import { motion } from 'framer-motion';
import './Button.css';

function Button({
  children,
  onClick,
  variant = 'primary', // 'primary', 'secondary', 'danger', 'ghost'
  size = 'medium', // 'small', 'medium', 'large'
  disabled = false,
  loading = false,
  icon = null,
  className = ''
}) {
  return (
    <motion.button
      className={`btn btn-${variant} btn-${size} ${disabled ? 'btn-disabled' : ''} ${className}`}
      onClick={disabled || loading ? undefined : onClick}
      whileHover={disabled ? {} : { scale: 1.02 }}
      whileTap={disabled ? {} : { scale: 0.98 }}
    >
      {loading ? (
        <span className="btn-loading">
          <span className="loading-spinner" />
        </span>
      ) : (
        <>
          {icon && <span className="btn-icon">{icon}</span>}
          <span className="btn-text">{children}</span>
        </>
      )}
    </motion.button>
  );
}

export default Button;
