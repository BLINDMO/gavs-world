import React from 'react';
import './WidgetWrapper.css';

function WidgetWrapper({ children, title, icon, isEditing, onRemove }) {
  return (
    <div className={`widget-wrapper ${isEditing ? 'editing' : ''}`}>
      {isEditing && (
        <div className="widget-header">
          <span className="widget-drag-handle">⋮⋮</span>
          <span className="widget-title">{icon} {title}</span>
          {onRemove && (
            <button className="widget-remove" onClick={onRemove}>✕</button>
          )}
        </div>
      )}
      <div className="widget-content">
        {children}
      </div>
      {isEditing && (
        <div className="widget-resize-hint">↘</div>
      )}
    </div>
  );
}

export default WidgetWrapper;
