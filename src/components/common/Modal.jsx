import React, { useEffect } from 'react';
import { X } from './Icons';

export default function Modal({ isOpen, onClose, title, subtitle, children, maxWidth = "max-w-xl" }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      {/* Soft translucent backdrop */}
      <div
        className="fixed inset-0 bg-sand-900/30 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={onClose}
      />

      {/* Modal Dialog Paper */}
      <div
        className={`relative w-full ${maxWidth} bg-canvas-elevated rounded-sheet border border-sand-200 shadow-editorial z-10 my-8 overflow-hidden animate-scale-in`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle decorative top bar */}
        <div className="h-1 bg-gradient-to-r from-sand-200 via-accent/40 to-sand-200" />

        {/* Modal Header */}
        <div className="px-7 pt-6 pb-4 flex items-start justify-between border-b border-sand-100">
          <div>
            <h3 className="font-display font-medium text-lg text-brown-deep tracking-tight">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-brown-muted mt-1 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-sand-500 hover:text-brown-deep hover:bg-sand-100 rounded-full transition-colors"
            title="إغلاق"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="px-7 py-6 max-h-[75vh] overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  );
}
