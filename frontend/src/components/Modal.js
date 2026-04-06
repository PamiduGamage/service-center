import React from 'react';
import { X } from 'lucide-react';

const Modal = ({ open, title, onClose, children, size = 'default', className = '', bodyClassName = '' }) => {
  // Support both controlled (open prop) and uncontrolled (conditional rendering) modes
  // If open is explicitly false, don't render
  if (open === false) return null;

  return (
    <div 
      className="modal-overlay" 
      role="dialog" 
      aria-modal="true" 
      aria-label={title} 
      onClick={onClose}
    >
      <div 
        className={`modal-box modal-box--${size} ${className}`.trim()}
        onClick={e => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <h3>{title}</h3>
          </div>
          <button 
            className="modal-close" 
            onClick={onClose} 
            aria-label="Close modal"
            title="Close"
          >
            <X size={20} />
          </button>
        </div>
        <div className={`modal-body ${bodyClassName}`.trim()}>
          {children}
        </div>
      </div>
    </div>
  );
};

export default Modal;
